import test from "node:test";
import assert from "node:assert/strict";
import {canReviewTools,handleEyeToolReview} from "./eye-tool-review.mjs";

const respond=(body,status=200)=>Response.json(body,{status});
const request=()=>new Request("https://api.ash-fall.com/api/god/eye/tools/mind-of-madness?category=Osiris%20Personal%20Archive&q=Jonestown",{method:"GET"});
function env(invitedBy){
 return {DB:{prepare(sql){
  assert.match(sql,/SELECT invited_by FROM ai_handoff_partner WHERE slot=1/);
  return {first:async()=>({invited_by:invitedBy})};
 }}};
}

test("Eye of Horus research access requires active Osiris and the paired GPT identity",()=>{
 const partner={invited_by:7};
 assert.equal(canReviewTools({id:7,status:"active",role:"god"},partner),true);
 assert.equal(canReviewTools({id:7,status:"active",role:"admin"},partner),false);
 assert.equal(canReviewTools({id:7,status:"inactive",role:"god"},partner),false);
 assert.equal(canReviewTools({id:8,status:"active",role:"god"},partner),false);
 assert.equal(canReviewTools({id:7,status:"active",role:"god"},{invited_by:8}),false);
});

test("Mind of Madness catalog route denies non-Osiris and serves private records only to Osiris",async()=>{
 const url=new URL(request().url);
 const denied=await handleEyeToolReview(request(),env(7),url,{id:8,status:"active",role:"admin"},respond);
 assert.equal(denied.status,403);
 const allowed=await handleEyeToolReview(request(),env(7),url,{id:7,status:"active",role:"god"},respond);
 assert.equal(allowed.status,200);
 const body=await allowed.json();
 assert.ok(body.items.some(row=>row.id==="human-case-jonestown"));
 assert.ok(body.items.every(row=>row.category==="Osiris Personal Archive"));
});
