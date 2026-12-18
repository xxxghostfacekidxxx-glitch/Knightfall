import test from "node:test";
import assert from "node:assert/strict";
import {resolveCompanionMode} from "./src/chaos-companion.mjs";

function envFor(invite={user_id:42,invited_by:1,status:"accepted"}){
 return {DB:{prepare(sql){return {async first(){return sql.includes("ai_handoff_partner")?invite:null;}}}}};
}

test("standard mode is available to every authenticated account without granting private tiers",async()=>{
 const env=envFor();
 for(const user of [{id:42,role:"member"},{id:77,role:"admin"},{id:1,role:"god"}])
  assert.equal(await resolveCompanionMode(env,user,"standard"),"standard");
 assert.equal(await resolveCompanionMode(env,null,"standard"),null);
});

test("administrator mode requires a live administrator role",async()=>{
 const env=envFor();
 assert.equal(await resolveCompanionMode(env,{id:77,role:"admin"},"admin"),"admin");
 assert.equal(await resolveCompanionMode(env,{id:42,role:"member"},"admin"),null);
 assert.equal(await resolveCompanionMode(env,{id:1,role:"god"},"admin"),null);
});

test("Isis mode requires both accepted invitation and active administrator role",async()=>{
 const env=envFor();
 assert.equal(await resolveCompanionMode(env,{id:42,role:"admin"},"partner"),"partner");
 assert.equal(await resolveCompanionMode(env,{id:42,role:"member"},"partner"),null);
 assert.equal(await resolveCompanionMode(env,{id:77,role:"admin"},"partner"),null);
 assert.equal(await resolveCompanionMode(envFor({user_id:42,invited_by:1,status:"pending"}),{id:42,role:"admin"},"partner"),null);
 assert.equal(await resolveCompanionMode(envFor({user_id:42,invited_by:1,status:"revoked"}),{id:42,role:"admin"},"partner"),null);
});

test("Osiris mode requires the recorded GOD owner relationship",async()=>{
 const env=envFor();
 assert.equal(await resolveCompanionMode(env,{id:1,role:"god"},"owner"),"owner");
 assert.equal(await resolveCompanionMode(env,{id:99,role:"god"},"owner"),null);
 assert.equal(await resolveCompanionMode(env,{id:1,role:"admin"},"owner"),null);
});

test("unknown modes and invitation lookup failures fail closed",async()=>{
 assert.equal(await resolveCompanionMode(envFor(),{id:42,role:"admin"},"god"),null);
 assert.equal(await resolveCompanionMode({DB:{prepare(){throw Error("offline")}}},{id:42,role:"admin"},"partner"),null);
});
