import test from "node:test";
import assert from "node:assert/strict";
import {mindResearch,searchMindResearch,relevantMindResearch,sharedScienceReferences} from "./mind-of-madness.mjs";
test("unique, secure canonical reference entries",()=>{assert.equal(new Set(mindResearch.map(x=>x.id)).size,mindResearch.length);for(const x of mindResearch){assert.equal(new URL(x.url).protocol,"https:");assert.ok(x.description&&x.source&&x.type);}});
test("search, category and no matches",()=>{assert.ok(searchMindResearch("double slit","Quantum physics").some(x=>x.id==="electron-double-slit"));assert.equal(searchMindResearch("double slit","Cosmology").length,0);assert.deepEqual(searchMindResearch("nonsensezz"),[]);});
test("relevant science is bounded and excludes military references",()=>{const r=relevantMindResearch("Explain the double-slit experiment");assert.ok(r.some(x=>x.id==="electron-double-slit"));assert.ok(r.length<=8&&r.every(x=>x.category!=="Military history"));assert.deepEqual(relevantMindResearch("ordinary greeting"),[]);});

test("hyphenated searches and shared science are safe",()=>{assert.ok(searchMindResearch("double-slit").some(x=>x.id==="electron-double-slit"));assert.ok(sharedScienceReferences.length>0);assert.ok(sharedScienceReferences.every(x=>x.category!=="Military history"));});
