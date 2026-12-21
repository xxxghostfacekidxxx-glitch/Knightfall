import test from "node:test";
import assert from "node:assert/strict";
import {resolveCompanionMode,chaosWorkspaceStatus} from "./src/chaos-companion.mjs";

function envFor(invite={user_id:42,invited_by:1,status:"accepted"}){
 return {DB:{prepare(sql){return {async first(){return sql.includes("ai_handoff_partner")?invite:null;}}}}};
}

test("standard mode is available to every authenticated account without granting private tiers",async()=>{
 const env=envFor();
 for(const user of [{id:42,role:"member",status:"active"},{id:77,role:"admin",status:"active",is_inquisitor:1},{id:1,role:"god",status:"active",is_lord_vader:1}])
  assert.equal(await resolveCompanionMode(env,user,"standard"),"standard");
 assert.equal(await resolveCompanionMode(env,null,"standard"),null);
});

test("administrator mode requires a live administrator role",async()=>{
 const env=envFor();
 assert.equal(await resolveCompanionMode(env,{id:77,role:"admin",status:"active"},"admin"),"admin");
 assert.equal(await resolveCompanionMode(env,{id:42,role:"member",status:"active"},"admin"),null);
 assert.equal(await resolveCompanionMode(env,{id:1,role:"god",status:"active",is_lord_vader:1},"admin"),null);
});

test("Inquisitor mode requires both accepted invitation and active administrator role",async()=>{
 const env=envFor();
 assert.equal(await resolveCompanionMode(env,{id:42,role:"admin",status:"active"},"partner"),"partner");
 assert.equal(await resolveCompanionMode(env,{id:42,role:"member",status:"active"},"partner"),null);
 assert.equal(await resolveCompanionMode(env,{id:77,role:"admin",status:"active"},"partner"),null);
 assert.equal(await resolveCompanionMode(envFor({user_id:42,invited_by:1,status:"pending"}),{id:42,role:"admin",status:"active"},"partner"),null);
 assert.equal(await resolveCompanionMode(envFor({user_id:42,invited_by:1,status:"revoked"}),{id:42,role:"admin",status:"active"},"partner"),null);
});

test("Osiris mode requires the recorded GOD owner relationship",async()=>{
 const env=envFor();
 assert.equal(await resolveCompanionMode(env,{id:1,role:"god",status:"active",is_lord_vader:1},"owner"),"owner");
 assert.equal(await resolveCompanionMode(env,{id:99,role:"god",status:"active",is_lord_vader:0},"owner"),null);
 assert.equal(await resolveCompanionMode(env,{id:1,role:"admin",status:"active"},"owner"),null);
});

test("unknown modes and invitation lookup failures fail closed",async()=>{
 assert.equal(await resolveCompanionMode(envFor(),{id:42,role:"admin",status:"active"},"god"),null);
 assert.equal(await resolveCompanionMode({DB:{prepare(){throw Error("offline")}}},{id:42,role:"admin",status:"active"},"partner"),null);
});

function readyEnv(invite={user_id:42,invited_by:1,status:"accepted"}){
 return {DB:{prepare(sql){return {
  async first(){return sql.includes("ai_handoff_partner")?invite:null;},
  async all(){return {results:sql.includes("PRAGMA table_info")?[{name:"companion_mode"}]:[]};}
 };}}};
}

test("private workspaces fail closed until both storage columns are migrated",async()=>{
 const user={id:42,role:"admin",status:"active"};
 const pending=await chaosWorkspaceStatus(envFor(),user,"partner");
 assert.equal(pending.ok,false);
 assert.equal(pending.status,503);
 assert.equal(pending.migration_required,true);
 const standard=await chaosWorkspaceStatus(envFor(),{id:99,role:"member",status:"active"},"standard");
 assert.equal(standard.ok,true);
 assert.equal(standard.mode,"standard");
 assert.equal(standard.scope_filter,false);
});

test("workspace status enables private modes only after both D1 columns exist",async()=>{
 const env=readyEnv();
 const partner=await chaosWorkspaceStatus(env,{id:42,role:"admin",status:"active"},"partner");
 assert.equal(partner.ok,true);
 assert.equal(partner.mode,"partner");
 assert.equal(partner.scope_filter,true);
 const owner=await chaosWorkspaceStatus(env,{id:1,role:"god",status:"active",is_lord_vader:1},"owner");
 assert.equal(owner.ok,true);
 assert.equal(owner.mode,"owner");
 assert.equal(owner.scope_filter,true);
 const intruder=await chaosWorkspaceStatus(env,{id:99,role:"member",status:"active"},"owner");
 assert.equal(intruder.ok,false);
 assert.equal(intruder.status,403);
});

test("a partially applied workspace schema pauses even Standard access instead of risking mixed storage",async()=>{
 const env={DB:{prepare(sql){return {
  async first(){return {user_id:42,invited_by:1,status:"accepted"};},
  async all(){return {results:sql.includes("chaos_conversations")?[{name:"companion_mode"}]:[]};}
 };}}};
 const result=await chaosWorkspaceStatus(env,{id:99,role:"member",status:"active"},"standard");
 assert.equal(result.ok,false);
 assert.equal(result.status,503);
 assert.equal(result.migration_required,true);
});
