export const PENDING_ATTACHMENT_TTL_MS=7*24*60*60*1000;
export const PENDING_ATTACHMENT_CLEANUP_LEASE_MS=15*60*1000;
export const PENDING_ATTACHMENT_CLEANUP_LIMIT=50;

/**
 * Claim abandoned pending uploads before deleting R2 objects. The claim is a
 * lease: message sends cannot attach a claimed upload, and crashed cleanup
 * runs become eligible again after the lease expires.
 */
export async function cleanupPendingMessageAttachments(db,bucket,now=Date.now()){
 if(!db||!bucket||typeof bucket.delete!=="function")return {scanned:0,removed:0,failed:0,skipped:true};
 const timestamp=typeof now==="string"?Date.parse(now):Number(now);
 if(!Number.isFinite(timestamp))throw new TypeError("A valid cleanup timestamp is required");
 const nowIso=new Date(timestamp).toISOString();
 const cutoff=new Date(timestamp-PENDING_ATTACHMENT_TTL_MS).toISOString();
 const leaseCutoff=new Date(timestamp-PENDING_ATTACHMENT_CLEANUP_LEASE_MS).toISOString();
 const {results=[]}=await db.prepare(
  "UPDATE message_attachments SET cleanup_started_at=? WHERE id IN ("+
  "SELECT id FROM message_attachments WHERE message_id IS NULL AND created_at<? "+
  "AND (cleanup_started_at IS NULL OR cleanup_started_at<?) ORDER BY created_at,id LIMIT ?) "+
  "AND message_id IS NULL AND (cleanup_started_at IS NULL OR cleanup_started_at<?) "+
  "RETURNING id,object_key"
 ).bind(nowIso,cutoff,leaseCutoff,PENDING_ATTACHMENT_CLEANUP_LIMIT,leaseCutoff).all();
 let removed=0,failed=0;
 for(const row of results){
  try{
   await bucket.delete(row.object_key);
  }catch(error){
   failed++;
   try{await db.prepare("UPDATE message_attachments SET cleanup_started_at=NULL WHERE id=? AND message_id IS NULL AND cleanup_started_at=?").bind(row.id,nowIso).run();}catch{}
   console.warn("pending_message_attachment_cleanup_failed",Number(row.id),String(error));
   continue;
  }
  try{
   const result=await db.prepare(
    "DELETE FROM message_attachments WHERE id=? AND message_id IS NULL AND cleanup_started_at=?"
   ).bind(row.id,nowIso).run();
   if(Number(result.meta?.changes||0)===1)removed++;
   else failed++;
  }catch(error){
   failed++;
   // Keep the lease. A later run retries the idempotent R2 delete after expiry.
   console.warn("pending_message_attachment_metadata_cleanup_failed",Number(row.id),String(error));
  }
 }
 return {scanned:results.length,removed,failed,skipped:false};
}
