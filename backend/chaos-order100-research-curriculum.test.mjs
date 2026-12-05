import test from "node:test";
import assert from "node:assert/strict";
import {peerCurriculum} from "./chaos-order100-council.mjs";
import {RESEARCH_FLEET} from "./src/chaos-knowledge-fleet.mjs";
import {sharedScienceReferences} from "./src/mind-of-madness.mjs";

test("all 100 research specialists receive three distinct cited AI studies",()=>{
 const studies=sharedScienceReferences.filter(x=>x.category==="Artificial Intelligence Research");
 assert.ok(studies.length>=3);
 const assigned=new Set();
 for(const specialist of RESEARCH_FLEET){
  const packet=peerCurriculum(specialist.key);
  assert.equal(packet.agent,specialist.key);
  assert.equal(packet.research.length,3);
  assert.equal(packet.researchCount,3);
  assert.equal(packet.researchMethod,"curated source-backed references; retrieval context only, not neural weight updates");
  assert.equal(new Set(packet.research.map(x=>x.id)).size,3);
  for(const item of packet.research){
   assert.ok(studies.some(x=>x.id===item.id));
   assert.match(item.url,/^https:\/\//);
   assert.equal(item.role,"reference-only");
   assert.ok(item.summary.length>40);
   assigned.add(item.id);
  }
 }
 assert.equal(assigned.size,studies.length,"the 100-agent rotation should cover every AI study");
});

test("research curriculum is stable, scoped to AI research and rejects unknown agents",()=>{
 const a=peerCurriculum("mc-01"),b=peerCurriculum("mc-01");
 assert.deepEqual(a.research,b.research);
 assert.ok(a.research.every(x=>x.type&&x.source&&x.url));
 assert.throws(()=>peerCurriculum("mc-101"),/Unknown specialist/);
});
