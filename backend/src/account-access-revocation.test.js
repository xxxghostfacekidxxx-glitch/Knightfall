import test from "node:test";
import assert from "node:assert/strict";
import {revokeAccountAccess,restoreAccountAccess} from "./account-access-revocation.js";

function fakeDb({push=2,bridge=1,locked=1,restored=1,failPush=false}={}){
 const calls=[];
 return {
  calls,
  prepare(sql){return {bind(...values){return {async run(){
   calls.push({sql,values});
   if(failPush&&sql.startsWith("DELETE FROM push_subscriptions"))throw new Error("D1 unavailable");
   const changes=sql.startsWith("UPDATE users SET status='deletion_pending'")?locked:
    sql.startsWith("DELETE FROM push_subscriptions")?push:
    sql.startsWith("UPDATE ai_handoff_bridge_keys")?bridge:
    sql.startsWith("UPDATE users SET status='active'")?restored:0;
   return {meta:{changes}};
  }}}}}
 };
}
function fakeSessions(records){
 const deleted=[];
 return {deleted,async list(){return {keys:[...records].map(name=>({name})),list_complete:true};},
  async get(name){return {user_id:9};},async delete(name){deleted.push(name);}};
}

test("starting deletion processing locks the account and revokes every access channel",async()=>{
 const db=fakeDb(),sessions=fakeSessions(["session:a","session:b"]);
 const result=await revokeAccountAccess(db,sessions,9);
 assert.deepEqual(result,{account_locked:true,sessions_revoked:2,push_subscriptions_removed:2,ai_bridge_keys_revoked:1});
 assert.match(db.calls[0].sql,/status='deletion_pending'/);
 assert.match(db.calls[1].sql,/DELETE FROM push_subscriptions WHERE user_id=\?/);
 assert.match(db.calls[2].sql,/UPDATE ai_handoff_bridge_keys SET revoked_at=CURRENT_TIMESTAMP/);
 assert.deepEqual(sessions.deleted,["session:a","session:b"]);
});

test("failed D1 revocation leaves account locked and still attempts independent token revocation",async()=>{
 const db=fakeDb({failPush:true}),sessions=fakeSessions(["session:a"]);
 await assert.rejects(()=>revokeAccountAccess(db,sessions,9),/D1 unavailable/);
 assert.match(db.calls[0].sql,/status='deletion_pending'/);
 assert.deepEqual(sessions.deleted,["session:a"]);
 assert.equal(db.calls.some(x=>x.sql.startsWith("UPDATE ai_handoff_bridge_keys")),true);
});

test("rejection restores only accounts locked by this deletion workflow",async()=>{
 const db=fakeDb({restored:1});
 assert.equal(await restoreAccountAccess(db,9),true);
 assert.match(db.calls[0].sql,/status='active'.*status='deletion_pending'/);
 const untouched=fakeDb({restored:0});
 assert.equal(await restoreAccountAccess(untouched,9),false);
});

test("account revocation rejects invalid account identifiers",async()=>{
 await assert.rejects(()=>revokeAccountAccess(fakeDb(),fakeSessions([]),0),/valid account user ID/);
 await assert.rejects(()=>restoreAccountAccess(fakeDb(),-1),/valid account user ID/);
});
