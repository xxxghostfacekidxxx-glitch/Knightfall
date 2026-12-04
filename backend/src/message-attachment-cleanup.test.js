import test from "node:test";
import assert from "node:assert/strict";
import {cleanupPendingMessageAttachments,PENDING_ATTACHMENT_TTL_MS,PENDING_ATTACHMENT_CLEANUP_LIMIT} from "./message-attachment-cleanup.js";

function mockDb(rows,{failDeleteIds=[]}={}){
 const remaining=new Map(rows.map(row=>[row.id,{...row}]));
 const calls=[];
 return {remaining,calls,prepare(sql){return {bind(...values){return {
  async all(){calls.push({sql,values});return {results:[...remaining.values()].filter(row=>row.message_id==null&&row.created_at<values[0]).sort((a,b)=>a.created_at.localeCompare(b.created_at)||a.id-b.id).slice(0,values[1]).map(({id,object_key})=>({id,object_key}))};},
  async run(){calls.push({sql,values});const id=values[0];if(failDeleteIds.includes(id))throw new Error("D1 unavailable");const row=remaining.get(id);if(row&&row.message_id==null){remaining.delete(id);return {meta:{changes:1}};}return {meta:{changes:0}};}
 };}}}};
}
function mockBucket(failKeys=[]){const deleted=[];return {deleted,async delete(key){if(failKeys.includes(key))throw new Error("R2 unavailable");deleted.push(key);}};}

test("cleans only abandoned pending uploads older than seven days",async()=>{
 const now="2026-12-04T12:00:00.000Z",old=new Date(Date.parse(now)-PENDING_ATTACHMENT_TTL_MS-1000).toISOString();
 const fresh=new Date(Date.parse(now)-PENDING_ATTACHMENT_TTL_MS+1000).toISOString();
 const db=mockDb([{id:1,object_key:"old-a",created_at:old,message_id:null},{id:2,object_key:"fresh",created_at:fresh,message_id:null},{id:3,object_key:"sent",created_at:old,message_id:88}]);
 const bucket=mockBucket();
 const result=await cleanupPendingMessageAttachments(db,bucket,now);
 assert.deepEqual(result,{scanned:1,removed:1,failed:0,skipped:false});
 assert.deepEqual(bucket.deleted,["old-a"]);
 assert.deepEqual([...db.remaining.keys()],[2,3]);
 assert.equal(db.calls[0].values[0],new Date(Date.parse(now)-PENDING_ATTACHMENT_TTL_MS).toISOString());
 assert.equal(db.calls[0].values[1],PENDING_ATTACHMENT_CLEANUP_LIMIT);
});

test("failed R2 deletion preserves its D1 row and continues with later uploads",async()=>{
 const now="2026-12-04T12:00:00.000Z",old=new Date(Date.parse(now)-PENDING_ATTACHMENT_TTL_MS-1000).toISOString();
 const db=mockDb([{id:1,object_key:"bad",created_at:old,message_id:null},{id:2,object_key:"good",created_at:old,message_id:null}]);
 const bucket=mockBucket(["bad"]);
 const result=await cleanupPendingMessageAttachments(db,bucket,now);
 assert.deepEqual(result,{scanned:2,removed:1,failed:1,skipped:false});
 assert.deepEqual([...db.remaining.keys()],[1]);
 assert.deepEqual(bucket.deleted,["good"]);
});

test("missing R2 binding skips cleanup without deleting metadata",async()=>{
 const db=mockDb([{id:1,object_key:"old",created_at:"2020-01-01T00:00:00.000Z",message_id:null}]);
 assert.deepEqual(await cleanupPendingMessageAttachments(db,null,"2026-12-04T12:00:00.000Z"),{scanned:0,removed:0,failed:0,skipped:true});
 assert.equal(db.remaining.size,1);
});

test("D1 row deletion failure is retried safely after idempotent R2 deletion",async()=>{
 const now="2026-12-04T12:00:00.000Z",old=new Date(Date.parse(now)-PENDING_ATTACHMENT_TTL_MS-1000).toISOString();
 const db=mockDb([{id:1,object_key:"retry",created_at:old,message_id:null}],{failDeleteIds:[1]});
 const bucket=mockBucket();
 const first=await cleanupPendingMessageAttachments(db,bucket,now);
 assert.deepEqual(first,{scanned:1,removed:0,failed:1,skipped:false});
 assert.deepEqual(bucket.deleted,["retry"]);
 assert.equal(db.remaining.size,1);
});
