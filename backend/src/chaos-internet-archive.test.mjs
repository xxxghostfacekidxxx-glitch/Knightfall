import test from "node:test";
import assert from "node:assert/strict";
import {archiveAssignment,archiveRecords,discoverArchive,collectArchiveSnapshot,cachedArchiveReferences} from "./chaos-internet-archive.mjs";
const doc={identifier:"compiler-book",title:"Compiler Construction",mediatype:"texts",creator:"Author"};
test("one extra archive specialist per slot covers 100 specialists in 100 slots",()=>{
 const agents=new Set();for(let hour=0;hour<100;hour++){const batch=Array.from({length:5},(_,i)=>({hour,key:"mc-"+String((hour*5+i)%100+1).padStart(2,"0")}));agents.add(archiveAssignment(batch).key);}assert.equal(agents.size,100);
});
test("metadata only, canonical URLs, restricted items and invalid IDs excluded",()=>{
 const records=archiveRecords({response:{docs:[{...doc,url:"https://evil.invalid"},{...doc,identifier:"../evil"},{...doc,identifier:"locked","access-restricted-item":"true"}]}});
 assert.equal(records.length,1);assert.equal(records[0].url,"https://archive.org/details/compiler-book");assert.equal(records[0].declaredRights,"unknown");assert.equal(records[0].kind,"bibliographic-reference-only");
});
test("fixed host, limited results, rejects query injection and oversize response",async()=>{
 const r=await discoverArchive("compiler construction",async(url,opts)=>{const u=new URL(url);assert.equal(u.origin,"https://archive.org");assert.equal(u.pathname,"/advancedsearch.php");assert.equal(u.searchParams.get("rows"),"3");assert.equal(opts.redirect,"error");return new Response(JSON.stringify({response:{docs:[doc]}}));});assert.equal(r.length,1);
 await assert.rejects(discoverArchive("foo OR *:*",()=>{throw Error("should not fetch")}),/invalid archive query/);
 await assert.rejects(discoverArchive("compiler",async()=>new Response("x".repeat(32001))),/response limit/);
});
test("paused and already collected slots do not fetch",async()=>{
 let calls=0;const fetcher=async()=>{calls++;throw Error("unexpected fetch")};
 const env={DB:{prepare(sql){return{bind(){return this},async first(){return sql.includes("site_settings")?null:{enabled:1,paused:1}}}}}};
 assert.equal((await collectArchiveSnapshot(env,{key:"mc-01",hour:1,query:"compiler"},fetcher)).status,"paused");assert.equal(calls,0);
});
test("cached context reconstructs links and returns only relevant references",async()=>{
 const value=JSON.stringify({agent:"mc-01",slot:1,status:"complete",query:"compiler",at:"2026-11-30",records:[{id:"compiler-book",title:"Compiler Construction",url:"https://evil.invalid"}]});
 const env={DB:{prepare(){return{async all(){return{results:[{key:"order100_archive:mc-01",value}]}}}}}};
 assert.equal((await cachedArchiveReferences(env,"compiler"))[0].url,"https://archive.org/details/compiler-book");assert.deepEqual(await cachedArchiveReferences(env,"biology"),[]);
});
