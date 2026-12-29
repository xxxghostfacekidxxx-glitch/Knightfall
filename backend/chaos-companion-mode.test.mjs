import test from "node:test";
import assert from "node:assert/strict";
import {resolveCompanionMode,chaosWorkspaceStatus} from "./src/chaos-companion.mjs";

function envFor(invite={user_id:42,invited_by:1,status:"accepted"},ownerId=1){
 return {DB:{prepare(sql){return {async first(){
  if(sql.includes("ai_handoff_partner"))return invite;
  if(sql.includes("site_settings"))return ownerId?{value:String(ownerId)}:null;
  return null;
 }};}}};
}

// Public restoration regression: standard accounts stay member-scoped; elevated workspaces stay isolated.
// The suite also verifies that legacy records remain scoped when migrations arrive.
// Theme Engine bridges are the source of truth for shared UI styling.
// Release regression includes the public member-facing hub and floating companion.
test("Standard Miss Chaos is available to active members while private modes remain owner-only",async()=>{
 const env=envFor();
 const member={id:99,role:"member",status:"active"};
 const admin={id:77,role:"admin",status:"active"};
 const inquisitor={id:42,role:"admin",status:"active"};
 const owner={id:1,role:"god",status:"active"};
 for(const user of [member,admin,inquisitor,owner]){
  assert.equal(await resolveCompanionMode(env,user,"standard"),"standard");
  assert.equal(await resolveCompanionMode(env,user,"admin"),null);
  assert.equal(await resolveCompanionMode(env,user,"partner"),null);
 }
 assert.equal(await resolveCompanionMode(env,owner,"owner"),"owner");
 assert.equal(await resolveCompanionMode(env,{id:99,role:"god",status:"active"},"owner"),null);
 assert.equal(await resolveCompanionMode(env,null,"owner"),null);
});

test("unknown modes and invitation lookup failures fail closed",async()=>{
 assert.equal(await resolveCompanionMode(envFor(),{id:42,role:"admin",status:"active"},"god"),null);
 assert.equal(await resolveCompanionMode({DB:{prepare(){throw Error("offline");}}},{id:1,role:"god",status:"active"},"owner"),null);
});

function schemaEnv({invite={user_id:42,invited_by:1,status:"accepted"},ownerId=1,schema=false}={}){
 return {DB:{prepare(sql){return {
  async first(){
   if(sql.includes("ai_handoff_partner"))return invite;
   if(sql.includes("site_settings"))return ownerId?{value:String(ownerId)}:null;
   return null;
  },
  async all(){
   if(!sql.startsWith("PRAGMA table_info"))return {results:[]};
   if(schema===true)return {results:[{name:"companion_mode"}]};
   if(schema==="partial"&&sql.includes("chaos_conversations"))return {results:[{name:"companion_mode"}]};
   return {results:[]};
  }
 };}}};
}

test("public Standard chat preserves account scope before and after the additive migration",async()=>{
 const member={id:99,role:"member",status:"active"};
 const legacy=await chaosWorkspaceStatus(schemaEnv(),member,"standard");
 assert.equal(legacy.ok,true);
 assert.equal(legacy.mode,"standard");
 assert.equal(legacy.scope_filter,false);
 const migrated=await chaosWorkspaceStatus(schemaEnv({schema:true}),member,"standard");
 assert.equal(migrated.ok,true);
 assert.equal(migrated.scope_filter,true);
 const partial=await chaosWorkspaceStatus(schemaEnv({schema:"partial"}),member,"standard");
 assert.equal(partial.ok,false);
 assert.equal(partial.status,503);
});

test("Lord Vader workspace stays fail-closed until both private storage columns exist",async()=>{
 const owner={id:1,role:"god",status:"active"};
 const pending=await chaosWorkspaceStatus(schemaEnv(),owner,"owner");
 assert.equal(pending.ok,false);
 assert.equal(pending.status,503);
 assert.equal(pending.migration_required,true);
 const ready=await chaosWorkspaceStatus(schemaEnv({schema:true}),owner,"owner");
 assert.equal(ready.ok,true);
 assert.equal(ready.mode,"owner");
 assert.equal(ready.scope_filter,true);
 const partial=await chaosWorkspaceStatus(schemaEnv({schema:"partial"}),owner,"owner");
 assert.equal(partial.ok,false);
 assert.equal(partial.status,503);
 assert.equal(partial.migration_required,true);
});

test("Inquisitor partner cannot enter Lord Vader Miss Chaos workspace",async()=>{
 const env=schemaEnv({schema:true});
 const partner={id:42,role:"admin",status:"active"};
 const result=await chaosWorkspaceStatus(env,partner,"partner");
 assert.equal(result.ok,false);
 assert.equal(result.status,403);
 const intruder=await chaosWorkspaceStatus(env,{id:99,role:"member",status:"active"},"owner");
 assert.equal(intruder.ok,false);
 assert.equal(intruder.status,403);
});
