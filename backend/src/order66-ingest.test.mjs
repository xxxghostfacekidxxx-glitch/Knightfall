import test from "node:test";import assert from "node:assert/strict";import {assignments,RESEARCH_SLOT_MS,RESEARCH_LEASE_TIMEOUT_MS} from "./chaos-knowledge-fleet.mjs";import {DISCIPLINE_START_SLOT} from "./order150-disciplines.mjs";import {normalizeResearchUpload,ingestResearch,researchPreflight,validResearchSlot,hourlyResearchSlot,RESEARCH_REPLAY_SLOTS} from "./order66-ingest.mjs";
const now=Date.now(),hour=Math.floor(now/300000);const payload={runId:42,sha:"a".repeat(40),hour,results:assignments(hour*300000).map(a=>({key:a.key,source:a.source,records:[],primaryFailure:null,error:null}))};
test("hourly fallback targets the same canonical slot as the Worker run",()=>{
 const hourStart=Math.floor(now/3600000)*3600000;
 assert.equal(hourlyResearchSlot(hourStart+42*60000),Math.floor(hourStart/RESEARCH_SLOT_MS));
 assert.equal(hourlyResearchSlot(hourStart+58*60000),Math.floor(hourStart/RESEARCH_SLOT_MS));
 assert.equal(hourlyResearchSlot(hourStart+60*60000),Math.floor((hourStart+3600000)/RESEARCH_SLOT_MS));
});
test("preflight blocks fallback when account-wide Worker request reserve is reached",async()=>{
 const testNow=now+10*60*1000,sqls=[];
 const env={CLOUDFLARE_ACCOUNT_ID:"fixture-account",CLOUDFLARE_ANALYTICS_TOKEN:"fixture",DB:{prepare(sql){sqls.push(sql);throw Error("D1 must not be touched when the Worker reserve is reached");}}};
 const fetcher=async(_url,options)=>{
  const query=JSON.parse(options.body).query;
  const data=query.includes("d1AnalyticsAdaptiveGroups")
   ?{viewer:{accounts:[{d1AnalyticsAdaptiveGroups:[{sum:{rowsRead:0,rowsWritten:0}}]}]}}
   :{viewer:{accounts:[{workersInvocationsAdaptive:[{sum:{requests:50000,errors:0,subrequests:0}}]}]}};
  return new Response(JSON.stringify({data}),{status:200,headers:{"content-type":"application/json"}});
 };
 const out=await researchPreflight({env,token:"fixture",hour:Math.floor(testNow/RESEARCH_SLOT_MS),runId:42,sha:"a".repeat(40),now:testNow,verify:async()=>true,fetcher});
 assert.equal(out.result.collect,false);
 assert.equal(out.result.reason,"worker_budget_reserve");
 assert.equal(sqls.length,0);
});
test("exact current scheduled identities and canonicalized sources",()=>{const p=structuredClone(payload);const a=p.results[0];a.records=a.source==="wikidata"?[{id:"Q42",title:"Compiler",description:"Sample",url:"https://evil.invalid"}]:a.source==="github"?[{title:"example/project",license:"MIT",url:"https://evil.invalid"}]:a.source==="gitlab"?[{id:"gitlab:5",title:"example/project",url:"https://evil.invalid"}]:[{title:"example",url:"https://evil.invalid"}];const out=normalizeResearchUpload(p,now);assert.equal(out.results.size,5);assert.doesNotMatch(JSON.stringify([...out.results.values()]),/evil.invalid/);assert.throws(()=>normalizeResearchUpload({...p,hour:hour-RESEARCH_REPLAY_SLOTS},now));p.results[0].source="private";assert.throws(()=>normalizeResearchUpload(p,now));});
test("allowlisted transport diagnostics survive intake while raw error text is rejected",()=>{
 const p=structuredClone(payload);
 p.results[0].primaryFailure="econnreset";
 p.results[0].error="econnreset";
 assert.equal(normalizeResearchUpload(p,now).results.size,5);
 p.results[0].error="fetch failed: private upstream URL";
 assert.throws(()=>normalizeResearchUpload(p,now),/Invalid diagnostic/);
});
test("invalid CI identity never touches database",async()=>{const out=await ingestResearch({env:{DB:{prepare(){throw Error("unexpected write")}}},body:JSON.stringify(payload),token:"invalid",now,verify:async()=>false});assert.equal(out.status,401);});

test("runner query mismatch is rejected",()=>{const p=structuredClone(payload);p.results[0].query="different task";assert.throws(()=>normalizeResearchUpload(p,now),/query mismatch/);});

test("preflight checks identity before database and skips already accepted, paused or completed slots",async()=>{const args={token:"fixture",hour,runId:42,sha:"a".repeat(40),now};assert.equal((await researchPreflight({...args,verify:async()=>false,env:{DB:{prepare(){throw Error("unexpected read")}}}})).status,401);for(const [state,rows,reason] of [[{enabled:1,paused:0,accepted:1},[],"already-accepted"],[{enabled:1,paused:0,accepted:1},[{status:"failed",n:2}],"failed-slot-replay"],[{enabled:1,paused:0,accepted:1},[{status:"running",started_at:new Date(now-RESEARCH_LEASE_TIMEOUT_MS-1000).toISOString(),n:1}],"failed-slot-replay"],[{enabled:1,paused:1,accepted:0},[],"paused"],[{enabled:1,paused:0,accepted:0},Array.from({length:5},(_,i)=>({status:"complete",started_at:new Date(now-i*1000).toISOString(),n:1})),"worker-complete"],[{enabled:1,paused:0,accepted:0},[],"slot-open"]]){const env={DB:{prepare(){return{bind(){return this;},async first(){return state;},async all(){return {results:rows};}};}}};const out=await researchPreflight({...args,env,verify:async()=>true});assert.equal(out.result.reason,reason);assert.equal(out.result.collect,["slot-open","failed-slot-replay"].includes(reason));}});

test("four-day-old stale verification slots remain inside the bounded recovery horizon",()=>{
 const fourDaysOld=hour-4*24*12;
 assert.equal(validResearchSlot(fourDaysOld,now),true);
 assert.equal(validResearchSlot(hour-RESEARCH_REPLAY_SLOTS-1,now),false);
});

test("bounded replay permits exact recent assignments but rejects future and expired slots",()=>{
 const recent=hour-2,p={...payload,hour:recent,results:assignments(recent*300000).map(a=>({key:a.key,query:a.query,source:a.source,records:[]}))};
 assert.equal(normalizeResearchUpload(p,now).results.size,5);assert.equal(validResearchSlot(hour+1,now),false);assert.equal(validResearchSlot(hour-RESEARCH_REPLAY_SLOTS,now),false);assert.throws(()=>normalizeResearchUpload({...p,hour:hour-RESEARCH_REPLAY_SLOTS},now),/Stale slot/);
});
test("preflight offers only bounded failed history and never races a running Worker",async()=>{
 const sqls=[];const env={DB:{prepare(sql){sqls.push(sql);return{bind(){return this;},async first(){return {enabled:1,paused:0,accepted:0};},async all(){return {results:sql.includes("HAVING")?[{hour:hour-3},{hour:hour-2}]:[{status:"running",n:1}]};}};}}};
 const r=await researchPreflight({env,token:"fixture",hour,runId:42,sha:"a".repeat(40),now,verify:async()=>true});assert.equal(r.result.collect,false);assert.equal(r.result.reason,"worker-running");assert.deepEqual(r.result.backlog,[hour-3,hour-2]);assert.ok(sqls.some(x=>x.includes("NOT EXISTS")&&x.includes("OR EXISTS")&&x.includes("f.status='failed'")&&x.includes("LIMIT ?")));
});
import {archiveAssignment} from "./chaos-internet-archive.mjs";
test("authenticated archive upload is schedule-bound",()=>{const a=archiveAssignment(assignments(hour*300000)),archive={key:a.key,query:a.query,status:"complete",records:[{id:"compiler",title:"Compiler",url:"https://evil.invalid"}],error:null};const out=normalizeResearchUpload({...payload,archive},now);assert.equal(out.archive.records[0].url,"https://archive.org/details/compiler");assert.throws(()=>normalizeResearchUpload({...payload,archive:{...archive,query:"other"}},now));});

test("replay prioritizes multidisciplinary misses with the same four-slot cap",async()=>{let params;const env={DB:{prepare(sql){return{bind(...args){if(sql.includes("HAVING")){assert.match(sql,/ORDER BY CASE WHEN SUM\(CASE WHEN r\.status='running' AND r\.started_at<=\? THEN 1 ELSE 0 END\)>0 THEN 0 ELSE 1 END,CASE WHEN r\.hour>=\? THEN 0 ELSE 1 END,r\.hour LIMIT \?/);params=args;}return this;},async first(){return {enabled:1,paused:0,accepted:0};},async all(){return {results:[]};}};}}};await researchPreflight({env,token:"fixture",hour,runId:42,sha:"a".repeat(40),now,verify:async()=>true});assert.deepEqual(params,[hour-RESEARCH_REPLAY_SLOTS+2,hour-1,new Date(now-RESEARCH_LEASE_TIMEOUT_MS).toISOString(),new Date(now-RESEARCH_LEASE_TIMEOUT_MS).toISOString(),new Date(now-RESEARCH_LEASE_TIMEOUT_MS).toISOString(),new Date(now-RESEARCH_LEASE_TIMEOUT_MS).toISOString(),DISCIPLINE_START_SLOT,4]);});

import {normalizeCompositionBatch,storeCompositionBatch,compositionEvidence,runLocalComposition} from "./order150-composition-practice.mjs";
import {solveCompositionAssignment} from "../order100-code-curriculum.mjs";import {createSynthesisSession} from "../order100-code-synthesis.mjs";
test("authenticated composition practice verifies scheduled learners and ignores claimed scores",async()=>{const a=assignments(hour*300000),solve=createSynthesisSession(),batch=a.map(x=>({...solveCompositionAssignment(x.key,hour,solve),verified:true,passed:999}));const receipts=normalizeCompositionBatch(batch,a,hour);assert.equal(receipts.length,5);assert.ok(receipts.every(r=>r.tests===15&&r.passed<=15));assert.throws(()=>normalizeCompositionBatch([batch[0],...batch.slice(0,4)],a,hour));assert.throws(()=>normalizeCompositionBatch([{...batch[0],slot:hour-1},...batch.slice(1)],a,hour));const invalid=normalizeCompositionBatch([{...batch[0],program:null},...batch.slice(1)],a,hour);assert.equal(invalid[0].verified,false);const env={DB:{prepare(sql){assert.match(sql,/e.paused=0/);assert.match(sql,/json_extract\(excluded.value/);return {bind(...args){return args;}};},async batch(rows){return rows.map(()=>({meta:{changes:1}}));}}};assert.equal((await storeCompositionBatch(env,receipts)).recorded,5);const read={DB:{prepare(){return{bind(){return this;},async all(){return{results:[{key:"order150_composition:"+receipts[0].agent,value:JSON.stringify({...receipts[0],program:null,verified:true})}]};}};}}};assert.equal((await compositionEvidence(read))[0].verified,false);});

test("local composition works without network, skips already verified learners and respects pause",async()=>{
 const a=assignments(hour*300000),stored=new Map();let paused=0,solves=0;
 const env={DB:{prepare(sql){return{bind(...args){this.args=args;return this;},async first(){return{enabled:1,paused};},async all(){return{results:[...stored].filter(([k])=>this.args.includes(k)).map(([key,value])=>({key,value}))};}};},async batch(rows){return rows.map(r=>{const [k,v]=r.args;stored.set(k,v);return{meta:{changes:1}};});}}};
 const options={createSession(){const solve=createSynthesisSession();return(...args)=>{solves++;return solve(...args);};}};
 const first=await runLocalComposition(env,a,hour,options);assert.equal(first.recorded,5);assert.equal(first.verified,5);assert.equal(solves,5);assert.ok([...stored.values()].every(v=>JSON.parse(v).origin==="worker"));
 assert.equal((await runLocalComposition(env,a,hour,options)).status,"already-verified");assert.equal(solves,5);
 paused=1;assert.equal((await runLocalComposition(env,a,hour,options)).status,"paused");assert.equal(solves,5);
 await assert.rejects(runLocalComposition(env,a.slice(1),hour,options),/Invalid local/);
});

import {runTypedExercise,runTypedPractice,verifyTypedReceipt,reuseTypedPractice} from "./order150-typed-practice.mjs";
test("typed specialists reconstruct record, text, boolean and numeric transformations without seeing validation inputs",()=>{
 const rows=Array.from({length:6},(_,i)=>runTypedExercise(i,0));assert.equal(new Set(rows.map(r=>r.kind)).size,6);
 assert.ok(rows.every(r=>r.verified&&r.passed===7&&r.checked<=128&&r.visited<=4096),JSON.stringify(rows.map(r=>({kind:r.kind,passed:r.passed}))));
});
test("typed practice has one guarded compact receipt per learner and skips paused or duplicate slots",async()=>{
 let paused=0,value=null,writes=0;const env={DB:{prepare(sql){return{bind(...a){this.a=a;return this;},async first(){return sql.includes("site_settings")?(value?{value}:null):{enabled:1,paused};},async run(){assert.match(sql,/e.paused=0/);assert.match(sql,/site_settings.value=\?/);value=this.a[1];writes++;return{meta:{changes:1}};}};}}};
 assert.equal((await runTypedPractice(env,0)).recorded,1);assert.equal((await runTypedPractice(env,0)).status,"already-attempted");paused=1;assert.equal((await runTypedPractice(env,1)).status,"paused");assert.equal(writes,1);
});

test("fleet typed reuse rechecks stored programs and independent owner examples, rejects forged evidence",async()=>{
 const receipt=runTypedExercise(0,0),key="order150_typed:mc-01",row={key,value:JSON.stringify(receipt)};
 assert.ok(verifyTypedReceipt(row));assert.equal(verifyTypedReceipt({...row,value:JSON.stringify({...receipt,program:null,verified:true})}),null);
 const env={DB:{prepare(sql){assert.match(sql,/LIMIT 100/);return{bind(){return this;},async all(){return{results:[row,row,{...row,key:"order150_typed:mc-02"}]};}};}}};
 const input={inputType:"text",outputType:"texts",examples:[{values:["a a b"],expected:["a","b"]},{values:[" x y x "],expected:["x","y"]},{values:["c"],expected:["c"]}],holdout:[{values:["z z q z"],expected:["z","q"]}]};
 const result=await reuseTypedPractice(env,input);assert.equal(result.status,"memory-example-match");assert.equal(result.checked,1);assert.equal(result.teacher,"mc-01");assert.match(result.source,/uniqueTexts/);
 assert.equal((await reuseTypedPractice(env,{...input,holdout:[{values:["z z q z"],expected:["q","z"]}]})).status,"no-memory-match");
 await assert.rejects(reuseTypedPractice(env,{...input,holdout:[]}),/holdout/);
});


test("preflight replays abandoned leases but leaves fresh Worker claims alone",async()=>{const args={token:"fixture",hour,runId:42,sha:"a".repeat(40),now};for(const [startedAt,reason,collect] of [[new Date(now-RESEARCH_LEASE_TIMEOUT_MS-1000).toISOString(),"stale-lease-recovery",true],[new Date(now-1000).toISOString(),"worker-running",false]]){let calls=0;const env={DB:{prepare(sql){return{bind(){return this;},async first(){return{enabled:1,paused:0,accepted:0};},async all(){calls++;return calls===1?{results:[]}:{results:[{status:"running",started_at:startedAt,n:1}]};}};}}};const out=await researchPreflight({...args,env,verify:async()=>true});assert.equal(out.result.reason,reason);assert.equal(out.result.collect,collect);}});
