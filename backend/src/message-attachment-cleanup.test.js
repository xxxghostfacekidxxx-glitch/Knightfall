import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {cleanupPendingMessageAttachments,PENDING_ATTACHMENT_TTL_MS,PENDING_ATTACHMENT_CLEANUP_LEASE_MS,PENDING_ATTACHMENT_CLEANUP_LIMIT} from "./message-attachment-cleanup.js";

function mockDb(rows,{failDeleteIds=[]}={}){
 const remaining=new Map(rows.map(row=>[row.id,{cleanup_started_at:null,...row}]));
 const calls=[];
 return {remaining,calls,prepare(sql){return {bind(...values){return {
  async all(){
   calls.push({sql,values});
   const [claim,cutoff,leaseCutoff,limit]=values;
   const eligible=[...remaining.values()].filter(row=>row.message_id==null&&row.created_at<cutoff&&(!row.cleanup_started_at||row.cleanup_started_at<leaseCutoff)).sort((a,b)=>a.created_at.localeCompare(b.created_at)||a.id-b.id).slice(0,limit);
   for(const row of eligible)row.cleanup_started_at=claim;
   return {results:eligible.map(({id,object_key})=>({id,object_key}))};
  },
  async run(){
   calls.push({sql,values});
   const row=remaining.get(values[0]);
   if(sql.startsWith("DELETE FROM message_attachments")){
    if(failDeleteIds.includes(values[0]))throw new Error("D1 unavailable");
    if(row&&row.message_id==null&&row.cleanup_started_at===values[1]){remaining.delete(values[0]);return {meta:{changes:1}};}
    return {meta:{changes:0}};
   }
   if(sql.startsWith("UPDATE message_attachments SET cleanup_started_at=NULL")){
    if(row&&row.message_id==null&&row.cleanup_started_at===values[1])row.cleanup_started_at=null;
    return {meta:{changes:1}};
   }
   throw new Error("Unexpected SQL: "+sql);
  }
 };}}}};
}
function mockBucket(failKeys=[]){const deleted=[];return {deleted,async delete(key){if(failKeys.includes(key))throw new Error("R2 unavailable");deleted.push(key);}};}

test("claims and cleans only abandoned pending uploads older than seven days",async()=>{
 const now="2026-12-04T12:00:00.000Z",old=new Date(Date.parse(now)-PENDING_ATTACHMENT_TTL_MS-1000).toISOString();
 const fresh=new Date(Date.parse(now)-PENDING_ATTACHMENT_TTL_MS+1000).toISOString();
 const db=mockDb([{id:1,object_key:"old-a",created_at:old,message_id:null},{id:2,object_key:"fresh",created_at:fresh,message_id:null},{id:3,object_key:"sent",created_at:old,message_id:88}]);
 const bucket=mockBucket();
 const result=await cleanupPendingMessageAttachments(db,bucket,now);
 assert.deepEqual(result,{scanned:1,removed:1,failed:0,skipped:false});
 assert.deepEqual(bucket.deleted,["old-a"]);
 assert.deepEqual([...db.remaining.keys()],[2,3]);
 assert.equal(db.calls[0].values[0],now);
 assert.equal(db.calls[0].values[1],new Date(Date.parse(now)-PENDING_ATTACHMENT_TTL_MS).toISOString());
 assert.equal(db.calls[0].values[2],new Date(Date.parse(now)-PENDING_ATTACHMENT_CLEANUP_LEASE_MS).toISOString());
 assert.equal(db.calls[0].values[3],PENDING_ATTACHMENT_CLEANUP_LIMIT);
});

test("failed R2 deletion releases its lease and continues with later uploads",async()=>{
 const now="2026-12-04T12:00:00.000Z",old=new Date(Date.parse(now)-PENDING_ATTACHMENT_TTL_MS-1000).toISOString();
 const db=mockDb([{id:1,object_key:"bad",created_at:old,message_id:null},{id:2,object_key:"good",created_at:old,message_id:null}]);
 const bucket=mockBucket(["bad"]);
 const result=await cleanupPendingMessageAttachments(db,bucket,now);
 assert.deepEqual(result,{scanned:2,removed:1,failed:1,skipped:false});
 assert.deepEqual([...db.remaining.keys()],[1]);
 assert.equal(db.remaining.get(1).cleanup_started_at,null);
 assert.deepEqual(bucket.deleted,["good"]);
});

test("expired cleanup leases are reclaimed after a worker crash",async()=>{
 const now="2026-12-04T12:00:00.000Z",old=new Date(Date.parse(now)-PENDING_ATTACHMENT_TTL_MS-1000).toISOString();
 const stale=new Date(Date.parse(now)-PENDING_ATTACHMENT_CLEANUP_LEASE_MS-1000).toISOString();
 const db=mockDb([{id:1,object_key:"retry",created_at:old,message_id:null,cleanup_started_at:stale}]);
 const bucket=mockBucket();
 const result=await cleanupPendingMessageAttachments(db,bucket,now);
 assert.deepEqual(result,{scanned:1,removed:1,failed:0,skipped:false});
 assert.deepEqual(bucket.deleted,["retry"]);
});

test("missing R2 binding skips cleanup without deleting metadata",async()=>{
 const db=mockDb([{id:1,object_key:"old",created_at:"2020-01-01T00:00:00.000Z",message_id:null}]);
 assert.deepEqual(await cleanupPendingMessageAttachments(db,null,"2026-12-04T12:00:00.000Z"),{scanned:0,removed:0,failed:0,skipped:true});
 assert.equal(db.remaining.size,1);
});

test("D1 metadata failure leaves an expiring claim for safe retry",async()=>{
 const now="2026-12-04T12:00:00.000Z",old=new Date(Date.parse(now)-PENDING_ATTACHMENT_TTL_MS-1000).toISOString();
 const db=mockDb([{id:1,object_key:"retry",created_at:old,message_id:null}],{failDeleteIds:[1]});
 const bucket=mockBucket();
 const first=await cleanupPendingMessageAttachments(db,bucket,now);
 assert.deepEqual(first,{scanned:1,removed:0,failed:1,skipped:false});
 assert.deepEqual(bucket.deleted,["retry"]);
 assert.equal(db.remaining.get(1).cleanup_started_at,now);
});

test("message send paths cannot attach a cleanup-claimed upload or race cleanup",()=>{
 const worker=readFileSync(new URL("./index.js",import.meta.url),"utf8");
 const keyed=readFileSync(new URL("./message-idempotency.js",import.meta.url),"utf8");
 assert.match(worker,/cleanup_started_at IS NULL/);
 assert.match(worker,/await env\\.DB\\.batch\\(\\[insert,attach\\]\\)/);
 assert.match(worker,/SET message_id=last_insert_rowid\\(\\).*changes\\(\\)=1/);
 assert.match(worker,/SELECT COUNT\\(\\*\\) FROM message_attachments[\\s\\S]*?cleanupGuard/);
 assert.ok(keyed.includes('const cleanupGuard=cleanupClaim?" AND cleanup_started_at IS NULL":""'));
 assert.ok(keyed.includes('message_id IS NULL"+cleanupGuard'));
 assert.match(readFileSync(new URL("../migrations/0220_message_attachment_cleanup_claim.sql",import.meta.url),"utf8"),/cleanup_started_at TEXT/);
});
