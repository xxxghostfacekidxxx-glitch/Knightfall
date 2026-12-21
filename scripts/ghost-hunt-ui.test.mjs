import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";

const client=await readFile(new URL("../public/ghost-hunt.js",import.meta.url),"utf8");
const renderer=await readFile(new URL("../public/ghost-hunt-report.mjs",import.meta.url),"utf8");
const page=await readFile(new URL("../public/ghost-hunt.html",import.meta.url),"utf8");

test("validated Ghost Hunt references are added to the in-memory report source list",()=>{
 assert.match(client,/if\(!data\.evidence\|\|!data\.integrity\?\.digest\)throw Error/);
 assert.match(client,/const source=\{\.\.\.data\.evidence,integrity:data\.integrity\}/);
 assert.match(client,/reportSources\.some\(item=>item\.integrity\?\.digest===source\.integrity\.digest\)/);
 assert.match(client,/reportSources\.push\(source\)/);
 assert.match(client,/renderSources\(\)/);
 assert.match(client,/sources:reportSources/);
});

test("the report draft remains tab-local and can be cleared without server persistence",()=>{
 assert.match(client,/reportSources\.length=0/);
 assert.match(client,/Draft cleared from this tab/);
 assert.match(client,/stored:false|not been stored|not saved/);
 assert.match(renderer,/SHA-256 metadata fingerprint/);
});

test("Ghost Hunt exposes bounded public-source discovery and report capture",()=>{
 assert.match(page,/id="ghost-search-form"/);
 assert.match(page,/value="self-search"/);
 assert.match(page,/value="organization"/);
 assert.match(page,/value="business"/);
 assert.match(page,/value="agency"/);
 assert.match(page,/value="public-project"/);
 assert.match(client,/call\("\/search"/);
 assert.match(client,/reportSources\.push\(\{sourceUrl:item\.url/);
 assert.match(client,/unverified · search lead/);
 assert.match(client,/searchExcerpt:item\.snippet/);
 assert.match(renderer,/Search-engine excerpt/);
});

test("Eye of Horus exposes Ghost Hunt to verified Lord Vader even if the separate tool registry fails",async()=>{
 const eyePage=await readFile(new URL("../public/eye-of-horus.html",import.meta.url),"utf8");
 const eyeClient=await readFile(new URL("../public/eye-of-horus.js",import.meta.url),"utf8");
 assert.match(eyePage,/<a href="\/ghost-hunt\.html" data-eye-verified-owner hidden>Ghost Hunt<\/a>/);
 assert.match(eyeClient,/for\(const b of document\.querySelectorAll\("\[data-eye-verified-owner\]"\)\)b\.hidden=!verifiedOwner/);
 assert.doesNotMatch(eyePage,/<a href="\/ghost-hunt\.html" data-eye-owner hidden>/);
});
