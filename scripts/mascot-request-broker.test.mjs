import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
const source=readFileSync(new URL("../public/mascot-request-broker.js",import.meta.url),"utf8");
test("Sanctuary GETs coalesce, expire on mutation and stay in page memory",async()=>{
 const handlers=new Map(),win={addEventListener(){}},doc={hidden:false,addEventListener:(k,fn)=>handlers.set(k,fn)};
 let calls=0;runInNewContext(source,{window:win,document:doc,fetch:async()=>{calls++;return{ok:true,json:async()=>({calls})}}});
 const b=win.KnightfallPetReads,p="/api/mascot-pets/me";
 const result=await Promise.all([b.get(p),b.get(p),b.get(p)]);assert.equal(calls,1);assert.ok(result.every(x=>x.calls===1));
 await b.get(p);assert.equal(calls,1);handlers.get("sanctuary-changed")();await b.get(p);assert.equal(calls,2);
 b.clear();await b.get(p);assert.equal(calls,3);
 await assert.rejects(()=>b.get("/api/mascot-pets/adopt"));
});
test("a hidden secondary panel does not fetch until visible",async()=>{
 let callback,fetches=0;
 const doc={hidden:false,addEventListener(){}},win={addEventListener(){}};
 class Observer{constructor(fn){callback=fn}observe(){}}
 runInNewContext(source,{window:win,document:doc,IntersectionObserver:Observer,fetch:async()=>{throw Error("unexpected request")}});
 const schedule=win.KnightfallPetReads.visiblePanel({},async()=>{fetches++});
 schedule();assert.equal(fetches,0);callback([{isIntersecting:true}]);await Promise.resolve();assert.equal(fetches,1);
 callback([{isIntersecting:false}]);schedule();await Promise.resolve();assert.equal(fetches,1);
 callback([{isIntersecting:true}]);await Promise.resolve();assert.equal(fetches,2);
});