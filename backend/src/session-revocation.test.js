import test from "node:test";
import assert from "node:assert/strict";
import {revokeSessionsForUser} from "../backend/src/session-revocation.js";

test("password reset revokes matching sessions across every KV page",async()=>{
  const records=new Map([
    ["session:a",{user_id:7}],
    ["session:b",{user_id:8}],
    ["session:c",{user_id:7}]
  ]);
  const calls=[];
  const kv={
    async list(options){
      calls.push(options);
      if(!options.cursor)return {keys:[{name:"session:a"},{name:"session:b"}],list_complete:false,cursor:"page-2"};
      assert.equal(options.cursor,"page-2");
      return {keys:[{name:"session:c"}],list_complete:true};
    },
    async get(name){return records.get(name)||null;},
    async delete(name){records.delete(name);}
  };
  assert.equal(await revokeSessionsForUser(kv,7),2);
  assert.deepEqual([...records.keys()],["session:b"]);
  assert.equal(calls.length,2);
  assert.equal(calls[0].limit,1000);
  assert.equal(calls[1].cursor,"page-2");
});

test("session revocation rejects broken pagination instead of silently leaving sessions active",async()=>{
  const kv={
    async list(){return {keys:[],list_complete:false};},
    async get(){return null;},
    async delete(){}
  };
  await assert.rejects(()=>revokeSessionsForUser(kv,7),/no continuation cursor/);
});

test("session revocation validates its KV binding",async()=>{
  await assert.rejects(()=>revokeSessionsForUser({},7),/KV namespace is required/);
});
