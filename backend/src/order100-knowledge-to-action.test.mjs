import test from "node:test";
import assert from "node:assert/strict";
import {selectResearchSpecialists,buildKnowledgeBrief} from "./order100-knowledge-to-action.mjs";

const fleet=[
 {key:"mc-01",name:"Axiom",division:"archive",divisionName:"The Obsidian Archive",topics:["philosophy","ethics"]},
 {key:"mc-18",name:"Circuit",division:"engineering",divisionName:"The Iron Crucible",topics:["electrical engineering","electronics"]},
 {key:"mc-20",name:"Synapse",division:"science",divisionName:"The Null Observatory",topics:["cognitive science","neuroscience"]},
 {key:"mc-23",name:"Forge",division:"engineering",divisionName:"The Iron Crucible",topics:["compiler","build systems"]}
];

test("specialist routing selects topical matches and never invents a fallback",()=>{
 const selected=selectResearchSpecialists("electrical engineering circuit design",fleet);
 assert.equal(selected[0].key,"mc-18");
 assert.deepEqual(selectResearchSpecialists("zzqvxx",fleet),[]);
});

test("knowledge brief separates verified experience from metadata and exposes evidence gaps",()=>{
 const brief=buildKnowledgeBrief({
  query:"electrical engineering circuit design",
  agents:[{key:"mc-18",name:"Circuit",division:"engineering",matchScore:3}],
  references:[{title:"Circuit\u0001 design handbook",description:"Electrical engineering reference",url:"https://example.org/circuits",decision:"reference-only",verified:true}],
  livePapers:[{title:"Neural circuit learning",description:"Circuit design methods",url:"https://arxiv.org/abs/2601.12345",verified:true}],
  experiencesByAgent:{"mc-18":[{task_text:"Circuit design",approach:"Tested topology",outcome:"Passed bench test",quality:92,verified:true}]}
 });
 assert.equal(brief.evidenceCounts.verifiedExperiences,1);
 assert.equal(brief.evidence.find(x=>x.kind==="screened-reference").verified,false);
 assert.doesNotMatch(brief.evidence.find(x=>x.kind==="screened-reference").title,/[\u0000-\u001f\u007f]/);
 assert.equal(brief.evidence.find(x=>x.kind==="live-paper-metadata").verified,false);
 assert.equal(brief.evidenceCounts.screenedReferences,1);
 assert.equal(brief.evidenceCounts.livePaperMetadata,1);
 assert.ok(brief.gaps.some(x=>x.includes("citation metadata only")));
 assert.match(brief.mode,/not autonomous factual verification/);
 assert.equal(brief.actionProtocol.stages.length,8);
 assert.match(brief.actionProtocol.completionRule,/plan is not an action/);
 assert.match(brief.actionProtocol.safety,/role boundaries/);
});

test("programming language routes to relevant engineering specialists",()=>{
 const selected=selectResearchSpecialists("programming and software debugging",fleet);
 assert.ok(selected.some(x=>x.key==="mc-23"));
});
