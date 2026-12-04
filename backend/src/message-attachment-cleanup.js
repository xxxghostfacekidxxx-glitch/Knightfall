export const PENDING_ATTACHMENT_TTL_MS=7*24*60*60*1000;
export const PENDING_ATTACHMENT_CLEANUP_LIMIT=50;

/**
 * Remove abandoned uploads only after their D1 row proves they were never
 * attached to a message. R2 deletion is idempotent, so a failed D1 delete is
 * safely retried by the next scheduled run.
 */
export async function cleanupPendingMessageAttachments(db,bucket,now=Date.now()){
 if(!db||!bucket||typeof bucket.delete!=="function")return {scanned:0,removed:0,failed:0,skipped:true};
 const timestamp=typeof now==="string"?Date.parse(now):Number(now);
 if(!Number.isFinite(timestamp))throw new TypeError("A valid cleanup timestamp is required");
 const cutoff=new Date(timestamp-PENDING_ATTACHMENT_TTL_MS).toISOString();
 const {results=[]}=await db.prepare(
  "SELECT id,object_key FROM message_attachments WHERE message_id IS NULL AND created_at<? ORDER BY created_at,id LIMIT ?"
 ).bind(cutoff,PENDING_ATTACHMENT_CLEANUP_LIMIT).all();
 let removed=0,failed=0;
 for(const row of results){
  try{
   await bucket.delete(row.object_key);
   const result=await db.prepare(
    "DELETE FROM message_attachments WHERE id=? AND message_id IS NULL"
   ).bind(row.id).run();
   if(Number(result.meta?.changes||0)===1)removed++;
  }catch(error){
   failed++;
   console.warn("pending_message_attachment_cleanup_failed",Number(row.id),String(error));
  }
 }
 return {scanned:results.length,removed,failed,skipped:false};
}
