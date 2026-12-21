import test from "node:test";
import assert from "node:assert/strict";
import {canReviewTools,handleEyeToolReview} from "./eye-tool-review.mjs";

const respond=(body,status=200)=>Response.json(body,{status});
const request=()=>new Request("https://api.ash-fall.com/api/god/eye/tools/mind-of-madness?category=Lord Vader%20Personal%20Archive&q=Jonestown",{method:"GET"});
function env(invitedBy){
 return {DB:{prepare(sql){
  assert.match(sql,/SELECT invited_by FROM ai_handoff_partner WHERE slot=1/);
  return {first:async()=>({invited_by:invitedBy})};
 }}};
}

test("Eye of Horus research access requires active Lord Vader and the paired GPT identity",()=>{
 const partner={invited_by:7};
 assert.equal(canReviewTools({id:7,status:"active",role:"god",is_lord_vader:1},partner),true);
 assert.equal(canReviewTools({id:7,status:"active",role:"admin"},partner),false);
 assert.equal(canReviewTools({id:7,status:"inactive",role:"god",is_lord_vader:1},partner),false);
 assert.equal(canReviewTools({id:8,status:"active",role:"god",is_lord_vader:0},partner),false);
 assert.equal(canReviewTools({id:7,status:"active",role:"god",is_lord_vader:0},{invited_by:8}),false);
});

test("Mind of Madness catalog route denies non-Lord Vader and serves private records only to Lord Vader",async()=>{
 const url=new URL(request().url);
 const denied=await handleEyeToolReview(request(),env(7),url,{id:8,status:"active",role:"admin"},respond);
 assert.equal(denied.status,403);
 const allowed=await handleEyeToolReview(request(),env(7),url,{id:7,status:"active",role:"god",is_lord_vader:1},respond);
 assert.equal(allowed.status,200);
 const body=await allowed.json();
 assert.ok(body.items.some(row=>row.id==="human-case-jonestown"));
 assert.ok(body.items.every(row=>row.category==="Lord Vader Personal Archive"));
});


test("Miss Chaos owner-context retrieval returns bounded private citations and never shares them",async()=>{
 const url=new URL("https://api.ash-fall.com/api/god/eye/tools/mind-of-madness/lord-vader-context?q=mafia%20pentiti%20witness%20protection&agent=miss-chaos");
 const req=new Request(url);
 const denied=await handleEyeToolReview(req,env(7),url,{id:8,status:"active",role:"admin"},respond);
 assert.equal(denied.status,403);
 const allowed=await handleEyeToolReview(req,env(7),url,{id:7,status:"active",role:"god",is_lord_vader:1},respond);
 assert.equal(allowed.status,200);
 const body=await allowed.json();
 assert.equal(body.visibility,"Lord-Vader-only");
 assert.equal(body.agent,"miss-chaos");
 assert.ok(body.items.length>0&&body.items.length<=8);
 assert.ok(body.items.every(row=>row.category==="Lord Vader Personal Archive"));
 assert.ok(body.items.every(row=>typeof row.source_category==="string"&&row.source_category.length>0));
 assert.ok(body.items.some(row=>row.id==="human-mafia-pentitismo-social-life"));
 assert.equal(body.modelWeightsUpdated,false);
 assert.match(body.notice,/not added to shared specialist learning/);
});

test("Miss Chaos owner-context retrieval rejects unknown specialists and empty questions",async()=>{
 const owner={id:7,status:"active",role:"god",is_lord_vader:1};
 const empty=new URL("https://api.ash-fall.com/api/god/eye/tools/mind-of-madness/lord-vader-context");
 const badAgent=new URL("https://api.ash-fall.com/api/god/eye/tools/mind-of-madness/lord-vader-context?q=genocide&agent=rogue");
 assert.equal((await handleEyeToolReview(new Request(empty),env(7),empty,owner,respond)).status,400);
 assert.equal((await handleEyeToolReview(new Request(badAgent),env(7),badAgent,owner,respond)).status,400);
});


test("legacy osiris-context URL remains owner-gated during route migration",async()=>{
 const url=new URL("https://api.ash-fall.com/api/god/eye/tools/mind-of-madness/osiris-context?q=mafia&agent=miss-chaos");
 const denied=await handleEyeToolReview(new Request(url),env(7),url,{id:8,status:"active",role:"admin"},respond);
 assert.equal(denied.status,403);
});
