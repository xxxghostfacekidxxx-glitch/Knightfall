import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";

const client=await readFile(new URL("../public/ghost-hunt.js",import.meta.url),"utf8");
const renderer=await readFile(new URL("../public/ghost-hunt-report.mjs",import.meta.url),"utf8");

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
