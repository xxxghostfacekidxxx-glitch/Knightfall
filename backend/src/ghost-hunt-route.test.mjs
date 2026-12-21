import test from "node:test";
import assert from "node:assert/strict";
import {handleEyeToolReview} from "./eye-tool-review.mjs";

const respond=(body,status=200)=>Response.json(body,{status});
const owner={id:7,status:"active",role:"god",is_lord_vader:1};
function env(invitedBy=7){return {DB:{prepare(sql){assert.match(sql,/SELECT invited_by FROM ai_handoff_partner WHERE slot=1/);return {first:async()=>({invited_by:invitedBy})};}}};}
const base="https://api.ash-fall.com/api/god/eye/tools/ghost-hunt";

test("Ghost Hunt capabilities are visible only to the verified Lord Vader owner",async()=>{
 const url=new URL(base);
 const denied=await handleEyeToolReview(new Request(url),env(),url,{id:8,status:"active",role:"admin"},respond);
 assert.equal(denied.status,403);
 const allowed=await handleEyeToolReview(new Request(url),env(),url,owner,respond);
 assert.equal(allowed.status,200);
 const body=await allowed.json();
 assert.equal(body.capabilities.visibility,"Lord-Vader-only");
 assert.equal(body.capabilities.externalDisclosure,true);
 assert.match(body.capabilities.externalDisclosureDetails,/DuckDuckGo/);
 assert.equal(body.capabilities.integrations.agencyLocationFeed.available,false);
});

test("evidence-reference endpoint validates an official URL and never stores it",async()=>{
 const url=new URL(base+"/evidence-reference");
 const request=new Request(url,{method:"POST",headers:{origin:"https://ash-fall.com","content-type":"application/json"},body:JSON.stringify({sourceUrl:"https://iowacourts.gov/public-records?case=example",sourceType:"court-record",observedAt:"2026-12-09T09:00:00-06:00"})});
 const response=await handleEyeToolReview(request,env(),url,owner,respond);
 assert.equal(response.status,200);
 const body=await response.json();
 assert.equal(body.stored,false);
 assert.equal(body.evidence.verification,"unverified");
 assert.equal(body.integrity.algorithm,"SHA-256");
 assert.match(body.integrity.digest,/^[a-f0-9]{64}$/);
 assert.equal(body.integrity.stored,false);
 assert.equal(body.evidence.sourceUrl,"https://iowacourts.gov/public-records");
 assert.match(body.notice,/not been stored/);
});

test("evidence-reference rejects cross-origin writes and nonofficial sources",async()=>{
 const cross=new URL(base+"/evidence-reference");
 const badOrigin=new Request(cross,{method:"POST",headers:{origin:"https://evil.example","content-type":"application/json"},body:"{}"});
 assert.equal((await handleEyeToolReview(badOrigin,env(),cross,owner,respond)).status,403);
 const badSource=new Request(cross,{method:"POST",headers:{origin:"https://ash-fall.com","content-type":"application/json"},body:JSON.stringify({sourceUrl:"https://example.com/person",sourceType:"court-record",observedAt:"2026-12-09"})});
 assert.equal((await handleEyeToolReview(badSource,env(),cross,owner,respond)).status,400);
});

test("public search endpoint is owner-gated, same-site, and returns discovery leads",async()=>{
 const url=new URL(base+"/search");
 const body={query:"Polk County Iowa",scope:"agency"};
 const denied=await handleEyeToolReview(new Request(url,{method:"POST",headers:{origin:"https://ash-fall.com","content-type":"application/json"},body:JSON.stringify(body)}),env(),url,{id:8,status:"active",role:"admin"},respond);
 assert.equal(denied.status,403);
 const blocked=await handleEyeToolReview(new Request(url,{method:"POST",headers:{origin:"https://evil.example","content-type":"application/json"},body:JSON.stringify(body)}),env(),url,owner,respond);
 assert.equal(blocked.status,403);
 const fixture='<div class="result results_links"><a class="result__a" href="https://polkcountyiowa.gov/">Polk County</a><a class="result__snippet">Official county site.</a></div>';
 const response=await handleEyeToolReview(new Request(url,{method:"POST",headers:{origin:"https://ash-fall.com","content-type":"application/json"},body:JSON.stringify(body)}),env(),url,owner,respond,{fetcher:async()=>new Response(fixture)});
 assert.equal(response.status,200);
 const result=await response.json();
 assert.equal(result.results[0].domain,"polkcountyiowa.gov");
 assert.equal(result.results[0].verification,"unverified");
});

test("Ghost Hunt rejects unauthenticated, inactive, and non-GOD sessions",async()=>{
 const url=new URL(base);
 for(const user of [null,{id:7,status:"inactive",role:"god",is_lord_vader:1},{id:7,status:"active",role:"admin"}]){
  const response=await handleEyeToolReview(new Request(url),env(),url,user,respond);
  assert.equal(response.status,403);
  assert.match((await response.json()).error,/Verified Lord Vader owner access required/);
 }
});

test("Ghost Hunt rejects a GOD account that does not match the authorized owner record",async()=>{
 const url=new URL(base);
 const response=await handleEyeToolReview(new Request(url),env(99),url,owner,respond);
 assert.equal(response.status,403);
 assert.match((await response.json()).error,/Verified Lord Vader owner access required/);
});
