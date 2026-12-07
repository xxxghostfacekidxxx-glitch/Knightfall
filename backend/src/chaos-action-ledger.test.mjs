import test from "node:test";
import assert from "node:assert/strict";
import {recordToolOutcome,trackAgentHandlers,readToolHistory} from "./chaos-action-ledger.mjs";
function fixture(){
 const writes=[];
 const DB={prepare(sql){return{bind(...values){writes.push({sql,values});return this;},async run(){return{meta:{changes:1}};}}}};
 return {env:{DB},writes};
}
test("records tool outcome metadata without prompt, arguments or result payload",async()=>{
 const {env,writes}=fixture();
 const result=await recordToolOutcome(env,{actorId:42,companionMode:"owner",toolName:"research.wikipedia",status:"success",resultClass:"object"});
 assert.equal(result.recorded,1);
 assert.equal(writes.length,2);
 assert.deepEqual(writes[0].values.slice(1,6),[42,"owner","research.wikipedia","success","object"]);
 assert.doesNotMatch(writes[0].sql,/prompt|arguments|payload/i);
});
test("rejects invalid identity, tool name and status without writing",async()=>{
 const {env,writes}=fixture();
 assert.equal((await recordToolOutcome(env,{actorId:0,toolName:"user.notes"})).recorded,0);
 assert.equal((await recordToolOutcome(env,{actorId:42,toolName:"DROP TABLE"})).recorded,0);
 assert.equal((await recordToolOutcome(env,{actorId:42,toolName:"user.notes",status:"complete"})).recorded,0);
 assert.equal(writes.length,0);
});
test("tracked handlers distinguish success, unavailable and failure without storing payloads",async()=>{
 const {env,writes}=fixture();
 const handlers=trackAgentHandlers(env,{id:73,companionMode:"admin"},{
  "research.books":async()=>({results:[{title:"private payload must not be stored"}]}),
  "research.papers":async()=>({available:false}),
  "utility.calculate":async()=>{throw Error("private error must not be stored");}
 });
 const success=await handlers["research.books"]({});
 assert.equal(success.results.length,1);
 const unavailable=await handlers["research.papers"]({});
 assert.equal(unavailable.available,false);
 await assert.rejects(handlers["utility.calculate"]({}),/private error/);
 const inserts=writes.filter(x=>x.sql.startsWith("INSERT"));
 assert.deepEqual(inserts.map(x=>x.values[4]),["success","unavailable","failed"]);
 assert.ok(inserts.every(x=>!JSON.stringify(x.values).includes("private payload")));
 assert.ok(inserts.every(x=>!JSON.stringify(x.values).includes("private error")));
});
test("guest or unbound handlers do not create member activity records",async()=>{
 const {env,writes}=fixture();
 const handlers=trackAgentHandlers(env,{id:null}, {"research.books":async()=>({results:[]})});
 await handlers["research.books"]({});
 assert.equal(writes.length,0);
});

test("tool history returns only metadata for the requested signed-in actor",async()=>{
 const calls=[];
 const env={DB:{prepare(sql){return{bind(...values){calls.push({sql,values});return this;},async all(){return{results:[{tool_name:"research.books",status:"success",result_class:"object",created_at:"2026-12-07T22:00:00Z"}]};}};}}};
 const result=await readToolHistory(env,73,{limit:10});
 assert.equal(result.available,true);
 assert.equal(result.results[0].tool,"research.books");
 assert.equal(result.results[0].status,"success");
 assert.deepEqual(calls[0].values,[73,10]);
 assert.match(calls[0].sql,/WHERE actor_id=\?/);
});
