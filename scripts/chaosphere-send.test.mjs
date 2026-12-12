import test from "node:test";import assert from "node:assert/strict";import vm from "node:vm";import {readFileSync} from "node:fs";
const source=readFileSync(new URL("../public/chaosphere-send.js",import.meta.url),"utf8");
function harness(clock=Date,store=new Map()){let uuid=0;const sessionStorage={getItem:key=>store.get(key)||null,setItem:(key,value)=>store.set(key,value)};const ctx=vm.createContext({Date:clock,sessionStorage,crypto:{randomUUID:()=> "12345678-1234-1234-1234-"+String(++uuid).padStart(12,"0")}});vm.runInContext(source,ctx);return ctx.ChaosphereSend;}
test("protected send retries once using the identical token and payload",async()=>{const calls=[];let n=0;const api=async(path,opts)=>{if(!opts)return {keyed_send:true};calls.push(opts.body);if(++n===1)throw Error("connection lost");return {id:42};};assert.equal((await harness().send(api,"/send",{body:"hello",attachment_ids:[]})).id,42);assert.equal(calls.length,2);assert.equal(calls[0],calls[1]);});
test("older API never automatically retries an unprotected send",async()=>{let n=0;const api=async(path,opts)=>{if(!opts)return {keyed_send:false};n++;throw Error("connection lost");};await assert.rejects(harness().send(api,"/send",{body:"hello"}));assert.equal(n,1);});
test("client errors never retry",async()=>{let n=0;const api=async(path,opts)=>{if(!opts)return {keyed_send:true};n++;throw Object.assign(Error("blocked"),{status:403});};await assert.rejects(harness().send(api,"/send",{body:"hello"}));assert.equal(n,1);});

test("failed capability probe expires and later enables protected sending",async()=>{let time=0,probes=0;const payloads=[];const sender=harness({now:()=>time});const api=async(path,opts)=>{if(!opts){if(++probes===1)throw Error("offline");return {keyed_send:true};}payloads.push(JSON.parse(opts.body));return {id:1};};await sender.send(api,"/send",{body:"first"});time=6000;await sender.send(api,"/send",{body:"second"});assert.equal(probes,2);assert.equal(payloads[0].client_message_id,undefined);assert.ok(payloads[1].client_message_id);});

test("uncertain failures reuse the same idempotency key on a later retry",async()=>{
 const calls=[];let attempts=0;const sender=harness();
 const api=async(path,opts)=>{if(!opts)return {keyed_send:true};calls.push(opts.body);if(++attempts<3)throw Error("connection lost");return {id:42};};
 await assert.rejects(sender.send(api,"/send",{body:"hello"}));
 assert.equal(calls.length,2);
 assert.equal((await sender.send(api,"/send",{body:"hello"})).id,42);
 assert.equal(calls.length,3);
 assert.equal(calls[0],calls[1]);
 assert.equal(calls[1],calls[2]);
});
test("successful sends release their key so intentional identical messages remain distinct",async()=>{
 const calls=[],sender=harness();
 const api=async(path,opts)=>{if(!opts)return {keyed_send:true};calls.push(JSON.parse(opts.body).client_message_id);return {id:calls.length};};
 await sender.send(api,"/send",{body:"same text"});
 await sender.send(api,"/send",{body:"same text"});
 assert.equal(calls.length,2);
 assert.notEqual(calls[0],calls[1]);
});

test("uncertain send key survives a page reload and is released after confirmation",async()=>{
 const store=new Map(),calls=[];
 const first=harness(Date,store);
 const offline=async(path,opts)=>{if(!opts)return {keyed_send:true};calls.push(opts.body);throw Error("connection lost");};
 await assert.rejects(first.send(offline,"/send",{body:"durable retry"}));
 assert.ok(store.has("kf-chaosphere-pending-sends-v1"));
 const second=harness(Date,store);
 const online=async(path,opts)=>{if(!opts)return {keyed_send:true};calls.push(opts.body);return {id:77};};
 assert.equal((await second.send(online,"/send",{body:"durable retry"})).id,77);
 assert.equal(calls[0],calls[1]);
 assert.deepEqual(JSON.parse(store.get("kf-chaosphere-pending-sends-v1")),[]);
});

test("retry keys are isolated between signed-in accounts",async()=>{
 const store=new Map(),calls=[],first=harness(Date,store);
 const api=async(path,opts)=>{if(!opts)return {keyed_send:true};calls.push(JSON.parse(opts.body).client_message_id);throw Error("connection lost");};
 await assert.rejects(first.send(api,"/send",{body:"same" },"account-a"));
 await assert.rejects(first.send(api,"/send",{body:"same" },"account-b"));
 assert.equal(calls.length,4);
 assert.equal(calls[0],calls[1]);
 assert.equal(calls[2],calls[3]);
 assert.notEqual(calls[0],calls[2]);
});

test("expired retry records generate a fresh key instead of reviving stale sends",async()=>{
 let time=1000;const store=new Map(),calls=[],clock={now:()=>time};
 const first=harness(clock,store);
 const fail=async(path,opts)=>{if(!opts)return {keyed_send:true};calls.push(JSON.parse(opts.body).client_message_id);throw Error("offline");};
 await assert.rejects(first.send(fail,"/send",{body:"stale"},"acct"));
 time+=86400001;
 const second=harness(clock,store);
 await assert.rejects(second.send(fail,"/send",{body:"stale"},"acct"));
 assert.equal(calls.length,4);
 assert.notEqual(calls[0],calls[2]);
});
