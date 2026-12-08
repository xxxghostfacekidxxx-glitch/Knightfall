import test from "node:test";
import assert from "node:assert/strict";
import {createKnowledgeActionProposal} from "./order100-knowledge-action-proposal.mjs";

const sha="a".repeat(40),path="public/chaos-crucible-core.mjs";
const reference={kind:"screened-reference",title:"Compiler architecture",description:"A compiler transforms source into target representation.",url:"https://www.wikidata.org/wiki/Q42",decision:"review-ready",verified:false,source:"CC0-1.0"};
const source={available:true,branch:"main",commit_sha:sha,long_lines_omitted:false,start_line:1,total_lines:1,lines:[{number:1,text:"export const value = 1;"}]};
function fixture(overrides={}){
 const writes=[];
 const env={DB:{prepare(sql){return{sql,bind(...args){this.args=args;return this;}}},async batch(rows){writes.push(...rows);return rows.map(()=>({meta:{changes:1}}));}}};
 return {env,writes,options:{
  readSource:async()=>source,
  inspect:async input=>({...input,syntax_status:"passed"}),
  getReferences:async()=>[reference],
  getPrivateResearch:()=>[],
  getExperiences:async()=>[],
  getLivePapers:async()=>[],
  generate:async()=>JSON.stringify({candidate:"export const value = 2;\n",summary:"Improve the deterministic project value calculation."}),
  ...overrides
 }};
}
test("knowledge action creates a pending full-file proposal with evidence and no approval or deployment",async()=>{
 const f=fixture();
 const result=await createKnowledgeActionProposal(f.env,{ownerId:1,query:"Improve compiler software engineering workflow",target:path},f.options);
 assert.equal(result.status,"pending");
 assert.equal(result.approved,false);
 assert.equal(result.integrated,false);
 assert.equal(result.deployed,false);
 assert.equal(result.modelWeightsUpdated,false);
 assert.equal(result.evidence_items,1);
 assert.equal(result.source_sha,sha);
 assert.equal(f.writes.length,2);
 assert.match(f.writes[0].sql,/INSERT INTO chaos_dev_reviews/);
 assert.match(f.writes[1].sql,/INSERT INTO chaos_dev_review_events/);
 assert.equal(f.writes[1].args[2],"submitted");
});
test("knowledge action refuses to invent a code proposal without screened or verified evidence",async()=>{
 const f=fixture({getReferences:async()=>[],getExperiences:async()=>[]});
 await assert.rejects(createKnowledgeActionProposal(f.env,{ownerId:1,query:"Improve compiler software engineering workflow",target:path},f.options),/No relevant screened source/);
 assert.equal(f.writes.length,0);
});
test("knowledge action rejects non-allowlisted targets before source access",async()=>{
 let reads=0;const f=fixture({readSource:async()=>{reads++;return source;}});
 await assert.rejects(createKnowledgeActionProposal(f.env,{ownerId:1,query:"Improve compiler software engineering workflow",target:"backend/src/index.js"},f.options),/pinned isolated test recipe/);
 assert.equal(reads,0);
});
test("knowledge action requires an owner identity and a substantive objective",async()=>{
 const f=fixture();
 await assert.rejects(createKnowledgeActionProposal(f.env,{ownerId:0,query:"Improve compiler software engineering workflow",target:path},f.options),/owner identity/);
 await assert.rejects(createKnowledgeActionProposal(f.env,{ownerId:1,query:"tiny",target:path},f.options),/concrete coding objective/);
 assert.equal(f.writes.length,0);
});
