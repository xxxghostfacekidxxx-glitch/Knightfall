import test from "node:test";
import assert from "node:assert/strict";
import {createReadCache} from "./short-lived-read-cache.mjs";

test("short-lived read cache coalesces concurrent loads and reuses fresh snapshots",async()=>{
 let now=1000,calls=0,release;
 const cache=createReadCache(15000,()=>now);
 const load=()=>{calls++;return new Promise(resolve=>{release=()=>resolve({count:calls});});};
 const first=cache(load),second=cache(load);
 await Promise.resolve();
 assert.equal(calls,1);
 release();
 assert.deepEqual(await first,{count:1});
 assert.deepEqual(await second,{count:1});
 assert.deepEqual(await cache(load),{count:1});
 assert.equal(calls,1);
 now+=15001;
 const refreshed=await cache(async()=>{calls++;return {count:calls};});
 assert.deepEqual(refreshed,{count:2});
 assert.equal(calls,2);
});

test("failed reads are not cached and the next request can recover",async()=>{
 const cache=createReadCache(1000,()=>0);
 await assert.rejects(cache(async()=>{throw Error("temporary");}),/temporary/);
 assert.equal(await cache(async()=>"recovered"),"recovered");
});
