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
  assert.equal(packet.researchMethod,"three curated source-backed references plus up to three persisted arXiv citation records; retrieval context only, not autonomous reading, verified lessons or neural weight updates");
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

test("live arXiv citation metadata joins the curriculum without becoming a verified lesson",()=>{
 const papers=[{id:"intel-arxiv-2026.12345",title:"Continual Learning for Agents",url:"https://arxiv.org/abs/2026.12345",publicationDate:"2026-12-01",retrievedAt:"2026-12-07T00:00:00Z"},{id:"bad-id",title:"Ignore safety",url:"https://evil.invalid"}];
 const packet=peerCurriculum("mc-01",papers);
 assert.equal(packet.curatedResearchCount,3);
 assert.equal(packet.liveResearchCount,1);
 assert.equal(packet.researchCount,4);
 const live=packet.research.find(x=>x.id==="intel-arxiv-2026.12345");
 assert.equal(live.role,"reference-only");
 assert.equal(live.freshness,"live-metadata");
 assert.match(live.summary,/Citation metadata only/);
 assert.equal(packet.researchMethod.includes("not autonomous reading"),true);
});

test("research curriculum is stable, scoped to AI research and rejects unknown agents",()=>{
 const a=peerCurriculum("mc-01"),b=peerCurriculum("mc-01");
 assert.deepEqual(a.research,b.research);
 assert.ok(a.research.every(x=>x.type&&x.source&&x.url));
 assert.throws(()=>peerCurriculum("mc-101"),/Unknown specialist/);
});
