import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readdirSync,readFileSync} from "node:fs";
import vm from "node:vm";

const read=name=>readFileSync(new URL("../public/"+name,import.meta.url),"utf8");
const nav=read("nav.js");
const start=nav.indexOf("  async function loadNavigationIdentity()");
const end=nav.indexOf("  // Avoid running decorative ticker",start);

async function openBootstrap(sequence,live=true){
 let calls=0;
 const window={};
 vm.runInNewContext(nav.slice(start,end),{
  cloudAccountAvailable:live,window,setTimeout:f=>f(),
  async fetch(url,options){
   assert.match(url,/\/api\/auth\/me$/);
   assert.equal(options.cache,"no-store");
   assert.equal(options.credentials,"include");
   const value=sequence[calls++];
   if(value instanceof Error)throw value;
   assert.notEqual(value,undefined,"unexpected network call");
   return {ok:true,status:200,json:async()=>value};
  }
 });
 const [first,second]=[window.KnightfallIdentity.initial(),window.KnightfallIdentity.initial()];
 assert.equal(first,second,"header and page share one initialization");
 return {calls:()=>calls,result:await first};
}
test("guest navigation uses one identity request, not three",async()=>{
 const guest={user:null,session_pending:false};
 const r=await openBootstrap([guest]);
 assert.equal(r.result,guest);assert.equal(r.calls(),1);
});
test("a potentially propagating session still gets retries and active verified roles",async()=>{
 const member={user:{status:"active",staff_access:{can_admin:false}}};
 const r=await openBootstrap([{user:null,session_pending:true},new Error("temporary failure"),member]);
 assert.equal(r.result,member);assert.equal(r.calls(),3);
 const local=await openBootstrap([],false);
 assert.equal(local.result,null);assert.equal(local.calls(),0);
});
test("auth bootstrap reuse does not create a persistent identity cache",()=>{
 assert.doesNotMatch(nav.slice(start,end),/localStorage|sessionStorage/);
 for(const f of ["messages.html","miss-chaos.js","profile.js"]){
  const source=read(f);
  assert.match(source,/KnightfallIdentity/);
  assert.match(source,/available===true/);
  assert.match(source,/\.initial\(\)/);
 }
 assert.match(nav,/available:cloudAccountAvailable/);
 assert.match(nav,/const scheduleActivityPing=/);\n assert.match(nav,/activityTimer=setTimeout/);
 assert.doesNotMatch(read("messages.html"),/\/api\/activity\/ping|sendActivityPing/);
});
test("pet renderer and style assets use one cache key for their actual contents",()=>{
 const pages=readdirSync(new URL("../public/",import.meta.url)).filter(x=>x.endsWith(".html"));
 for(const file of ["mascot-renderer.js","mascot-visuals.css","mascot-cartoon.css"]){
  const hash=createHash("sha256").update(readFileSync(new URL("../public/"+file,import.meta.url))).digest("hex").slice(0,16);
  const pairs=pages.flatMap(x=>[...read(x).matchAll(new RegExp("/"+file.replace(".","\\.")+"\\?v=([^\\s\"']+)","g"))].map(m=>m[1]));
  assert.ok(pairs.length>1,file);
  assert.deepEqual([...new Set(pairs)],[hash],file);
 }
});
