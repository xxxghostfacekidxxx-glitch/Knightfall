import test from "node:test";
import {readFileSync} from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
import {handleEyeOfHorus,eyeBrowseQuery,EYE_DATASETS} from "./eye-of-horus.js";

function setup(role="god"){
 const user=role==="guest"?null:{id:14,role,status:"active",is_lord_vader:role==="god"?1:0};
 const reads=[],writes=[];
 const env={DB:{prepare(sql){
   reads.push(sql);
   let bindings=[];
   return {
    bind(...args){bindings=args;return this;},
    async all(){return {results:[{id:5,user_id:23,body:"Stored deleted message",deleted_at:"2026-11-14"}]};},
    async first(){if(sql.includes("profile_photos WHERE id="))return {object_key:"photo/example",content_type:"image/png",size_bytes:4};return null;},
    async run(){writes.push({sql,bindings});return {meta:{changes:1}}}
   }
 }},PROFILE_MEDIA:{async get(){return {body:new Uint8Array([137,80,78,71]),size:4}}}};
 const deps={requireUser:async()=>user,json:(data,status=200,origin,headers={})=>new Response(JSON.stringify(data),{status,headers}),origin:"https://ash-fall.com"};
 function call(path,method="GET"){const req=new Request("https://api.ash-fall.com"+path,{method});return handleEyeOfHorus(req,env,new URL(req.url),deps)}
 return {call,reads,writes};
}
test("GOD alone can access private records, without second password or review reason",async()=>{
 for(const role of ["guest","member","moderator","admin"]){
  const f=setup(role);
  const r=await f.call("/api/god/eye/browse?category=direct_messages");
  assert.equal(r.status,role==="guest"?401:403,role);
  assert.equal(f.reads.length,0);
 }
 const god=setup();
 const r=await god.call("/api/god/eye/browse?category=direct_messages");
 assert.equal(r.status,200);
 const d=await r.json();assert.equal(d.items[0].body,"Stored deleted message");
 assert.equal(god.writes.length,0,"private reads must not write application audit logs");
 assert.match(r.headers.get("cache-control"),/no-store/);
});
test("GOD can enumerate datasets and view private photo without approval form",async()=>{
 const f=setup(),status=await f.call("/api/god/eye/status");
 assert.equal((await status.json()).god,true);
 assert.equal((await f.call("/api/god/eye/media/profile_photos/5")).status,200);
 assert.equal(f.writes.length,0);
 assert.equal((await f.call("/api/god/eye/media/profile_photos/whatever")).status,404);
});
test("browse query includes deleted records and has bound filters",()=>{
 const q=eyeBrowseQuery("direct_messages",25,10,23);
 assert.match(q.sql,/EXISTS\(SELECT 1 FROM conversation_members/);
 assert.doesNotMatch(q.sql,/m.deleted_at IS NULL/);
 assert.deepEqual(q.params,[23,25,10]);
 const m=eyeBrowseQuery("memo_mail",10,5,7);
 assert.deepEqual(m.params,[7,7,10,5]);
 for(const category of Object.keys(EYE_DATASETS)){
  assert.match(eyeBrowseQuery(category).sql,/LIMIT \? OFFSET \?$/);
 }
 assert.throws(()=>eyeBrowseQuery("users;DROP TABLE users"));
});
test("private browser rejects writes, arbitrary collections and malformed pagination",async()=>{
 const f=setup();
 assert.equal((await f.call("/api/god/eye/browse?category=bad")).status,400);
 assert.equal((await f.call("/api/god/eye/browse?category=direct_messages&limit=999")).status,400);
 assert.equal((await f.call("/api/god/eye/browse?category=direct_messages","POST")).status,405);
 assert.equal(f.writes.length,0);
});

test("founder roundtable is owner-only fictional editorial without database access",async()=>{for(const role of ["guest","member","admin","moderator"]){const f=setup(role);assert.equal((await f.call("/api/god/eye/roundtable")).status,role==="guest"?401:403);assert.equal(f.reads.length,0);}const f=setup(),r=await f.call("/api/god/eye/roundtable");assert.equal(r.status,200);assert.match(r.headers.get("cache-control"),/no-store/);const d=await r.json();assert.equal(d.kind,"authored-fiction");assert.equal(d.episodes.length,5);assert.ok(d.episodes.every(e=>new Set(e.turns.map(t=>t[0])).size===4));assert.equal(f.reads.length,0);assert.equal(f.writes.length,0);assert.equal((await f.call("/api/god/eye/roundtable","POST")).status,405);});

test('research dispatch rejects non-GOD before reading aggregates',async()=>{for(const role of ['guest','member','admin','moderator']){const f=setup(role);assert.equal((await f.call('/api/god/eye/roundtable/progress')).status,role==='guest'?401:403);assert.equal(f.reads.length,0);}});

test("GOD research progress coalesces and caches the shared aggregate snapshot",async()=>{
 const f=setup();
 const first=await f.call("/api/god/eye/roundtable/progress");
 assert.equal(first.status,200);
 const payload=await first.json();
 assert.equal(payload.kind,"research-aggregate");
 const firstReadCount=f.reads.length;
 assert.equal(firstReadCount,9);
 const second=await f.call("/api/god/eye/roundtable/progress");
 assert.equal(second.status,200);
 assert.equal(f.reads.length,firstReadCount,"second dashboard request must reuse the cached aggregate");
 assert.match(second.headers.get("cache-control"),/no-store/,"HTTP response remains private even though server-side aggregate data is cached");
});

test("Mind of Madness denies unauthenticated and non-owner sessions before returning research",async()=>{for(const role of ["guest","member","admin","moderator","god"]){const f=setup(role);const r=await f.call("/api/god/eye/tools/mind-of-madness?q=double%20slit");assert.equal(r.status,role==="guest"?401:403);}});

test("Osiris message archive is presented inside the GOD-only console and public library stays separate",()=>{
 const eyeHtml=readFileSync(new URL("../../public/eye-of-horus.html",import.meta.url),"utf8");
 const eyeJs=readFileSync(new URL("../../public/eye-of-horus.js",import.meta.url),"utf8");
 const publicHtml=readFileSync(new URL("../../public/library.html",import.meta.url),"utf8");
 const publicJs=readFileSync(new URL("../../public/library.js",import.meta.url),"utf8");
 assert.match(eyeHtml,/data-eye-view="messages">Message Archive/);
 assert.match(eyeHtml,/id="eye-message-library"/);
 assert.match(eyeJs,/if\(!data\.god\)throw Error\("GOD access required\."\)/);
 assert.match(eyeJs,/\/api\/admin\/conversations/);
 assert.match(eyeJs,/\/api\/admin\/messages/);
 assert.match(eyeJs,/eye-message-search/);
 assert.match(eyeJs,/eye-record-search/);
 assert.match(publicHtml,/<title>The Knightfall Library<\/title>/);
 assert.match(publicJs,/egyptian-civilization\.json/);
 assert.match(publicJs,/egyptian-mythology-archive\.json/);
 assert.match(publicHtml,/id="library-research-results"/);
 assert.match(publicHtml,/id="library-reader"/);
 assert.match(publicJs,/function loadResearchIndex/);
 assert.match(publicJs,/function openRecord/);
 assert.match(publicJs,/showModal\(\)/);
 assert.doesNotThrow(()=>new vm.Script(publicJs));
 assert.doesNotMatch(publicJs,/content\.append\(close\)/);
 assert.doesNotMatch(publicJs,/\/api\/admin\/(?:messages|conversations)/);
});


test("location consent audit includes prompt, grant, decline, and browser-denial outcomes for owner only",async()=>{
 const owner=setup();
 const response=await owner.call("/api/god/eye/location-audit");
 assert.equal(response.status,200);
 const payload=await response.json();
 assert.equal(payload.kind,"location-consent-audit");
 assert.equal(payload.chronological,true);
 assert.equal(payload.includes_policy_acceptance,true);
 assert.match(owner.reads[0],/event_type IN \\('auth\\.location_consent','auth\\.privileged_login_handshake','legal\\.policy_acceptance','legal\\.eula_acceptance'\\)/);
 assert.match(owner.reads[0],/outcome,details,event_hash/);
 assert.doesNotMatch(owner.reads[0],/outcome='permission_granted'/);
 for(const role of ["guest","member","moderator","admin"]){
  const denied=setup(role);
  const result=await denied.call("/api/god/eye/location-audit");
  assert.equal(result.status,role==="guest"?401:403,role);
  assert.equal(denied.reads.length,0);
 }
});
