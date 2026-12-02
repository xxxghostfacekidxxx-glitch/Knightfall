import test from "node:test";
import assert from "node:assert/strict";
import {researchCandidates,reviewedTrainingRecords} from "./export-mind-curriculum.mjs";
test("real catalog exports only public authored study candidates, all train-only",()=>{
 const rows=researchCandidates();assert.ok(rows.length>=31);assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
 assert.ok(rows.every(r=>r.split==="train"&&r.rights==="review-required"&&/^[a-f0-9]{64}$/.test(r.sha256)));
 assert.equal(rows.filter(r=>r.id.startsWith("sydney-")).every(r=>r.group==="sydney-incident"),true);
 assert.equal(reviewedTrainingRecords(rows,[]).length,0);
});
test("exact content pin and reviewer are required",()=>{
 const rows=researchCandidates(),r=rows[0],valid={id:r.id,sha256:r.sha256,rights:"original-project-authored",reviewedBy:"archive reviewer"};
 const [accepted]=reviewedTrainingRecords(rows,[valid]);assert.equal(accepted.rights,"original-project-authored");assert.equal(accepted.split,"train");assert.equal(accepted.answer,r.answer);
 for(const bad of [{...valid,sha256:"a".repeat(64)},{...valid,reviewedBy:""},{...valid,rights:"unknown"}])assert.throws(()=>reviewedTrainingRecords(rows,[bad]));
 assert.throws(()=>reviewedTrainingRecords(rows,[valid,valid]));
});
test("military references and duplicate IDs are excluded or rejected",()=>{
 const military={id:"military-test",category:"Military history",url:"https://example.org",description:"private collection"};
 assert.deepEqual(researchCandidates([military]),[]);
 const r={id:"public-test",title:"Public note",category:"Quantum physics",url:"https://example.org",description:"Authored study note."};
 assert.throws(()=>researchCandidates([r,r]));
});
