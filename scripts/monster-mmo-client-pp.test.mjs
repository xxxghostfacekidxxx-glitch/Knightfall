import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
const client=await readFile(new URL("../public/monster-mmo.js",import.meta.url),"utf8");
test("battle buttons show each equipped move's persistent PP and disable depleted slots",()=>{
 assert.match(client,/ensureLoadout\(save\.party\[0\]\)\.movePpById\[move\.id\]/);
 assert.match(client,/PP "\+pp/);
 assert.match(client,/pp!==null&&pp<=0/);
});
test("offline move PP follows each creature, spends by move ID and restores at camp",()=>{
 assert.match(client,/spendMove\(lead,chosen\.id\)/);
 assert.match(client,/extra\.moveMissed=result\.miss/);
 assert.match(client,/p\.movePpById\[id\]=MOVES\[id\]\.pp/);
 assert.match(client,/function ensureOfflineMovePp/);
});
test("offline move action still uses a slot index while online sends a move ID",()=>{
 assert.match(client,/action\("move",connected\?\{move_id:move\.id\}:\{index:Number\(b\.dataset\.moveSlot\),move_id:move\.id\}\)/);
});
test("missed moves show a miss instead of misleading damage",()=>{
 assert.match(client,/missed\?" · MISSED"/);
 assert.match(client,/damage:missed\?0:damage/);
});
