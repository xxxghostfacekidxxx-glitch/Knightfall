import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";

const worker=await readFile(new URL("../backend/src/index.mmo-staging.js",import.meta.url),"utf8");
const service=await readFile(new URL("../backend/src/monster-mmo-move-service.mjs",import.meta.url),"utf8");
const client=await readFile(new URL("../public/monster-mmo.js",import.meta.url),"utf8");

test("online cloud saves persist server-normalized four-slot move loadouts",()=>{
 assert.match(worker,/party\.push\(normalizeMonsterMoveState\(/);
 assert.match(worker,/save\.party=save\.party\.map\(member=>normalizeMonsterMoveState\(member,member\)\)/);
 assert.match(service,/unlockedMoveIds:available/);
 assert.match(service,/equippedMoveIds:equipped/);
 assert.match(service,/movePpById/);
});

test("online move-slot changes are validated against learned moves and duplicate slots",()=>{
 assert.match(worker,/action==="equip-move"/);
 assert.match(worker,/equipMonsterMove\(save\.party\[partyIndex\],slot,body\.move_id/);
 assert.match(service,/state\.unlockedMoveIds\.includes\(moveId\)/);
 assert.match(service,/already equipped in another slot/);
});

test("online battle accepts move IDs, not client-selected indices or move statistics",()=>{
 assert.match(worker,/resolveMonsterMove\(lead,battle,body\.move_id,typeMultiplier\)/);
 assert.match(service,/state\.equippedMoveIds\.includes\(moveId\)/);
 assert.match(service,/state\.movePpById\[moveId\]--/);
 assert.match(service,/move\.accuracy/);
 assert.doesNotMatch(worker,/action==="move"\?body\.index/);
});

test("move PP persists across battles and restores at camp",()=>{
 assert.match(worker,/restoreMonsterMovePp\(\{\.\.\.member,hp:member\.maxHp,status:null,energy:0\},member\)/);
 assert.match(worker,/party:save\.party\.slice\(0,6\)/);
 assert.match(service,/MOVES\[id\]\.pp/);
});

test("the online UI edits move slots through the server and battles with move IDs",()=>{
 assert.match(client,/action\("equip-move",\{party_index:i,slot,move_id:select\.value\}\)/);
 assert.match(client,/action\("move",connected\?\{move_id:move\.id\}/);
 assert.match(client,/const move=offlineLoadoutMoves\(save\.party\[0\]\)\[index\]/);
});

test("legacy basic actions retain their own server-owned encounter PP",()=>{
 assert.match(worker,/battle\.movePp\[index\]<=0/);
 assert.match(worker,/chosenMove&&chosenMove\.index>=0\)battle\.movePp\[chosenMove\.index\]--/);
});
