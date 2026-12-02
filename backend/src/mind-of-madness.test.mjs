import test from "node:test";
import assert from "node:assert/strict";
import {mindResearch,searchMindResearch,relevantMindResearch,sharedScienceReferences} from "./mind-of-madness.mjs";
test("unique, secure canonical reference entries",()=>{assert.equal(new Set(mindResearch.map(x=>x.id)).size,mindResearch.length);for(const x of mindResearch){assert.equal(new URL(x.url).protocol,"https:");assert.ok(x.description&&x.source&&x.type);}});
test("search, category and no matches",()=>{assert.ok(searchMindResearch("double slit","Quantum physics").some(x=>x.id==="electron-double-slit"));assert.equal(searchMindResearch("double slit","Cosmology").length,0);assert.deepEqual(searchMindResearch("nonsensezz"),[]);});
test("relevant science is bounded and excludes military references",()=>{const r=relevantMindResearch("Explain the double-slit experiment");assert.ok(r.some(x=>x.id==="electron-double-slit"));assert.ok(r.length<=8&&r.every(x=>x.category!=="Military history"));assert.deepEqual(relevantMindResearch("ordinary greeting"),[]);});

test("hyphenated searches and shared science are safe",()=>{assert.ok(searchMindResearch("double-slit").some(x=>x.id==="electron-double-slit"));assert.ok(sharedScienceReferences.length>0);assert.ok(sharedScienceReferences.every(x=>x.category!=="Military history"));});

test("Project Sydney source records are searchable and shared",()=>{
 const records=searchMindResearch("Project Sydney","Artificial Intelligence Research");
 assert.equal(records.length,6);
 assert.ok(records.some(x=>x.id==="sydney-roose-transcript"));
 assert.ok(records.some(x=>x.id==="sydney-chat-limits"));
 assert.equal(searchMindResearch("Project Sydney","Quantum physics").length,0);
 for(const row of records)assert.ok(sharedScienceReferences.some(x=>x.id===row.id));
 for(const query of ["Project Sydney","Sydney incident","Bing AI","Bing chatbot"]){const relevant=relevantMindResearch(query);assert.equal(relevant.length,6);assert.ok(relevant.every(x=>x.category==="Artificial Intelligence Research"));}
});
