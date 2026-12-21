import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {canReviewTools,handleEyeToolReview} from "../backend/src/eye-tool-review.mjs";
const owner={id:7,role:"god",status:"active",is_lord_vader:1};
function fixture(user=owner,partner={invited_by:7}){
 const saved=new Map();let requests=0,writes=0;
 const env={DB:{prepare(sql){return {bind(...args){this.args=args;return this;},async first(){return sql.includes("ai_handoff_partner")?partner:saved.has(this.args?.[0])?{value:saved.get(this.args[0])}:null;},async all(){return{results:sql.includes("learner_key")?[{agent_key:"mc-01",learned:2,teachers:1}]:[{agent_key:"mc-01",completed:3,failed:1,discoveries:4}]};},async run(){writes++;saved.set(this.args[0],this.args[1]);}};}}};
 const fetcher=async(url,opts)=>{requests++;assert.ok(["https://api.github.com/repos/example/project","https://api.github.com/repos/tree-sitter/tree-sitter"].includes(url));assert.equal(opts.credentials,"omit");return {ok:true,json:async()=>({full_name:url.endsWith("/tree-sitter/tree-sitter")?"tree-sitter/tree-sitter":"example/project",private:false,license:{spdx_id:"MIT"}})};};
 const respond=(data,status=200)=>({status,data});
 const call=(suffix="",opts={})=>{const url=new URL("https://api.ash-fall.com/api/god/eye/tools"+suffix);return handleEyeToolReview(new Request(url,opts),env,url,user,respond,{fetcher});};
 const decision=(value,origin="https://ash-fall.com")=>call("/alien-eyes/decision",{method:"POST",headers:{origin,"content-type":"application/json"},body:JSON.stringify({decision:value})});
 return {call,decision,counts:()=>({requests,writes})};
}
test("verified active owner only, including another GOD identity",async()=>{for(const u of [null,{id:7,role:"admin",status:"active",is_inquisitor:1},{id:8,role:"god",status:"active",is_lord_vader:0},{...owner,status:"suspended"}]){const f=fixture(u);assert.equal((await f.call()).status,403);assert.deepEqual(f.counts(),{requests:0,writes:0});}assert.equal(canReviewTools(owner,null),false);assert.equal(canReviewTools(owner,{invited_by:7}),true);});
test("authorized Lord Vader by default and no distribution escalation",async()=>{const f=fixture();assert.equal((await f.call()).data.tools[0].decision,"lord_vader");assert.equal((await f.decision("public")).status,400);const t=(await f.call()).data.tools[0];assert.equal(t.decision,"lord_vader");assert.equal(t.execution,"owner-only");assert.equal((await f.decision("inquisitor")).status,400);assert.equal((await f.decision("scrapped")).status,200);assert.equal((await f.call("/alien-eyes/inspect?repository=example/project")).status,403);assert.equal(f.counts().requests,0);});
test("reject cross-origin writes, invalid decisions and malformed project inputs",async()=>{const f=fixture();assert.equal((await f.decision("public","https://evil.example")).status,403);assert.equal((await f.decision("unknown")).status,400);assert.equal((await f.call("/alien-eyes/inspect?repository=bad")).status,400);assert.deepEqual(f.counts(),{requests:0,writes:0});const r=await f.call("/alien-eyes/inspect?repository=example/project");assert.equal(r.status,200);assert.equal(r.data.report.license,"MIT");assert.equal(f.counts().requests,1);});

test("six research candidates authorized, not falsely installed, and disable decisions isolated",async()=>{const f=fixture();let r=await f.call();assert.equal(r.data.tools.length,7);assert.ok(r.data.tools.every(t=>t.decision==="lord_vader"));const req={method:"POST",headers:{origin:"https://ash-fall.com","content-type":"application/json"},body:JSON.stringify({decision:"scrapped"})};assert.equal((await f.call("/tree-sitter/decision",req)).status,200);r=await f.call();assert.equal(r.data.tools.find(t=>t.id==="tree-sitter").decision,"scrapped");assert.equal(r.data.tools.find(t=>t.id==="alien-eyes").decision,"lord_vader");assert.equal(r.data.tools.find(t=>t.id==="tree-sitter").execution,"not installed");assert.equal((await f.call("/unknown/decision",req)).status,404);});

test("candidate readiness is owner-only and disabled tools cannot fetch",async()=>{const f=fixture();const result=await f.call("/tree-sitter/inspect");assert.equal(result.status,200);assert.equal(result.data.execution,"not installed");const denied=fixture({...owner,id:8});assert.equal((await denied.call("/tree-sitter/inspect")).status,403);assert.equal(denied.counts().requests,0);});

test("owner-only learning ledger separates 100 research identities from neural weight updates",async()=>{const f=fixture();const r=await f.call("/learning");assert.equal(r.status,200);assert.equal(r.data.agents.length,100);assert.equal(r.data.agents.find(a=>a.key==="mc-01").learned,2);assert.equal(r.data.agents.find(a=>a.key==="mc-02").learned,0);assert.equal(r.data.modelWeightsUpdated,false);assert.equal((await fixture({...owner,id:8}).call("/learning")).status,403);});

test("trained format inference stays owner-only and validates origin and payload",async()=>{const req={method:"POST",headers:{origin:"https://ash-fall.com","content-type":"application/json"},body:JSON.stringify({text:"The cobalt sample contains 450 items."})};const f=fixture();const result=await f.call("/format-classify",req);assert.equal(result.status,200);assert.equal(result.data.label,"plain");assert.equal(result.data.checkpoint,"order66-peer-002");assert.equal((await fixture({...owner,id:8}).call("/format-classify",req)).status,403);assert.equal((await f.call("/format-classify",{...req,headers:{...req.headers,origin:"https://evil.invalid"}})).status,403);});

test("agent curriculum route requires exact owner and a registered identity",async()=>{const f=fixture();assert.equal((await f.call("/learning/mc-01")).status,200);assert.equal((await f.call("/learning/mc-100")).status,200);assert.equal((await f.call("/learning/mc-101")).status,404);assert.equal((await fixture({...owner,id:8}).call("/learning/mc-01")).status,403);});

test("independent local language model only accepts authorized owner requests",async()=>{const req={method:"POST",headers:{origin:"https://ash-fall.com","content-type":"application/json"},body:JSON.stringify({prompt:"we learn",seed:66})};const f=fixture();const result=await f.call("/local-model",req);assert.equal(result.status,200);assert.equal(result.data.externalInference,false);assert.equal(result.data.model,"miss-chaos-context-003");assert.equal(result.data.modelId,"chaos-core-003");assert.equal(result.data.productionReady,false);assert.equal(f.counts().requests,0);assert.equal((await fixture({...owner,id:8}).call("/local-model",req)).status,403);assert.equal((await f.call("/local-model",{...req,headers:{...req.headers,origin:"https://evil.invalid"}})).status,403);});

test("owner selects specialist model through the existing permissioned endpoint",async()=>{const f=fixture();const req={method:"POST",headers:{origin:"https://ash-fall.com","content-type":"application/json"},body:JSON.stringify({prompt:"a compiler",model:"miss-chaos-specialist-002",seed:42})};const result=await f.call("/local-model",req);assert.equal(result.status,200);assert.equal(result.data.architecture.parameters,16954);assert.equal(result.data.externalInference,false);assert.equal(f.counts().requests,0);});

test("Chaos Core catalog and named model execution stay Lord-Vader-only",async()=>{const f=fixture();const catalog=await f.call("/local-model");assert.equal(catalog.status,200);assert.equal(catalog.data.family,"Chaos Core");assert.equal(catalog.data.productionReplacement,false);assert.equal(catalog.data.models.length,5);assert.equal((await fixture({...owner,id:8}).call("/local-model")).status,403);const run=await f.call("/local-model",{method:"POST",headers:{origin:"https://ash-fall.com","content-type":"application/json"},body:JSON.stringify({model:"chaos-core-003",prompt:"a compiler"})});assert.equal(run.status,200);assert.equal(run.data.modelId,"chaos-core-003");assert.deepEqual(f.counts(),{requests:0,writes:0});});

test("Chaos Core 004 uses original attention weights through verified owner endpoint",async()=>{const f=fixture();const req={method:"POST",headers:{origin:"https://ash-fall.com","content-type":"application/json"},body:JSON.stringify({prompt:"what is a compiler",model:"chaos-core-004",seed:66})};const r=await f.call("/local-model",req);assert.equal(r.status,200);assert.equal(r.data.modelId,"chaos-core-004");assert.equal(r.data.architecture.context,32);assert.equal(r.data.externalInference,false);assert.equal(r.data.productionReady,false);assert.deepEqual(f.counts(),{requests:0,writes:0});assert.equal((await fixture({...owner,id:8}).call("/local-model",req)).status,403);});

test("Chaos Core 005 original BPE generation remains owner-only and explicitly experimental",async()=>{const f=fixture();const req={method:"POST",headers:{origin:"https://ash-fall.com","content-type":"application/json"},body:JSON.stringify({prompt:"Write a JavaScript function to double x.",model:"chaos-core-005",seed:66})};const r=await f.call("/local-model",req);assert.equal(r.status,200);assert.equal(r.data.modelId,"chaos-core-005");assert.equal(r.data.architecture.parameters,132130);assert.equal(r.data.externalInference,false);assert.equal(r.data.productionReady,false);assert.deepEqual(f.counts(),{requests:0,writes:0});assert.equal((await fixture({...owner,id:8}).call("/local-model",req)).status,403);});

test("native workbench runs actual local operations only for verified Lord Vader",async()=>{
 const opts=(id,input,origin="https://ash-fall.com")=>({method:"POST",headers:{origin,"content-type":"application/json"},body:JSON.stringify({id,input})});
 const f=fixture(),catalog=await f.call("/native");assert.equal(catalog.data.capabilities.length,6);assert.ok(catalog.data.capabilities.every(x=>x.available&&!x.upstreamInstalled));
 for(const [id,input,check] of [["tree-sitter","export const x=1;",r=>r.valid&&r.counts.ExportNamedDeclaration===1],["pyright",JSON.stringify({fields:["x"],source:"def solve(x):\n    return x*x"}),r=>r.translated.fields[0]==="x"],["tokenizers","Chaos 𓂀",r=>r.roundTrip&&r.decoded==="Chaos 𓂀"],["wasmtime","0061736d01000000",r=>r.valid],["lm-evaluation-harness",'{"index":0}',r=>r.total===4],["llama-cpp",'{"prompt":"we learn","seed":66}',r=>r.experimental===true]]){
  const response=await f.call("/native",opts(id,input));assert.equal(response.status,200,id+":"+JSON.stringify(response.data));assert.equal(response.data.upstreamInstalled,false);
  assert.ok(id==="llama-cpp"?response.data.result.productionReady===false:check(response.data.result),id);
 }
 assert.equal((await f.call("/native",opts("wasmtime","0061736d01000000","https://evil.example"))).status,403);
 assert.equal((await fixture({...owner,id:8}).call("/native",opts("tree-sitter","const x=1"))).status,403);
 assert.equal(f.counts().requests,0);
 const disabled=await f.call("/wasmtime/decision",{method:"POST",headers:{origin:"https://ash-fall.com","content-type":"application/json"},body:JSON.stringify({decision:"scrapped"})});assert.equal(disabled.status,200);assert.equal((await f.call("/native",opts("wasmtime","0061736d01000000"))).status,403);
});

test("registered upstream readiness falls back only to the matching timestamped cached report",async()=>{
 const report={project:"tree-sitter/tree-sitter",checkedAt:"2026-11-28T00:00:00.000Z",license:"MIT"},env={DB:{prepare(sql){return{bind(){return this;},async first(){return sql.includes("ai_handoff_partner")?{invited_by:7}:null;},async all(){return {results:[{value:JSON.stringify(report)}]};}};}}};
 const call=async suffix=>{const url=new URL("https://api.ash-fall.com/api/god/eye/tools"+suffix);return handleEyeToolReview(new Request(url),env,url,owner,(data,status=200)=>({data,status}),{fetcher:async()=>{throw Error("upstream unreachable");}})};
 const matched=await call("/tree-sitter/inspect");assert.equal(matched.status,200);assert.equal(matched.data.cached,true);assert.equal(matched.data.report.checkedAt,report.checkedAt);assert.match(matched.data.notice,/Cached metadata/);
 assert.equal((await call("/pyright/inspect")).status,502);
 const direct=await call("/alien-eyes/inspect?repository=tree-sitter/tree-sitter&detail=full");assert.equal(direct.data.cached,true);
});


test("Lord Vader can retrieve the private human-history catalog while every other identity is denied",async()=>{
 const f=fixture();
 const result=await f.call("/mind-of-madness?q=brainwashing&category=Lord%20Vader%20Personal%20Archive");
 assert.equal(result.status,200);
 assert.ok(result.data.items.some(row=>row.id==="human-brainwashing-review"));
 assert.ok(result.data.items.every(row=>row.category==="Lord Vader Personal Archive"));
 assert.equal(result.data.mode,"curated study references and AI intelligence; summaries and links, not full text");
 const html=readFileSync(new URL("../public/eye-of-horus.html",import.meta.url),"utf8");
 assert.match(html,/<option value="Lord Vader Personal Archive">Lord Vader Personal Archive · private<\/option>/);
 const history=readFileSync(new URL("../docs/MIND-OF-MADNESS-HUMAN-HISTORY-COLLECTIONS.md",import.meta.url),"utf8");
 const eras=["Late nineteenth century","Early twentieth century","1933–1945","1945–1991","1991–2001","2001–present"].map(label=>history.indexOf("#### "+label));
 assert.ok(eras.every(index=>index>=0));
 assert.deepEqual(eras,[...eras].sort((a,b)=>a-b),"atrocity atlas must remain chronological by era");

 assert.deepEqual(f.counts(),{requests:0,writes:0});
 for(const [user,partner] of [
  [{id:8,role:"god",status:"active"},{invited_by:7}],
  [{id:7,role:"admin",status:"active"},{invited_by:7}],
  [{id:7,role:"moderator",status:"active"},{invited_by:7}],
  [null,{invited_by:7}]
 ]){
  const denied=fixture(user,partner);
  assert.equal((await denied.call("/mind-of-madness?q=brainwashing&category=Lord%20Vader%20Personal%20Archive")).status,403);
  assert.deepEqual(denied.counts(),{requests:0,writes:0});
 }
});
