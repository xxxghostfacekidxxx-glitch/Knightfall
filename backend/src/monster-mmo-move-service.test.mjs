import test from "node:test";
import assert from "node:assert/strict";
import {normalizeMonsterMoveState,equipMonsterMove,resolveMonsterMove,restoreMonsterMovePp} from "./monster-mmo-move-service.mjs";

const creature=(overrides={})=>({id:"mossbit",name:"Mossbit",type:"grass",level:1,attack:3,hp:14,maxHp:14,...overrides});

test("server derives unlocked moves from species and level, never client unlock claims",()=>{
 const state=normalizeMonsterMoveState(creature({unlockedMoveIds:["tantrum"],equippedMoveIds:["tantrum"],movePpById:{tantrum:99}}));
 assert.deepEqual(state.unlockedMoveIds,["swipe","jab","rush","brace"]);
 assert.deepEqual(state.equippedMoveIds,["swipe","jab","rush","brace"]);
 assert.equal(Object.hasOwn(state.movePpById,"tantrum"),false);
 assert.equal(state.movePpById.swipe,30);
});

test("server preserves selected learned moves and clamps persistent PP",()=>{
 const state=normalizeMonsterMoveState(creature({level:15,equippedMoveIds:["overgrow","swipe","swipe","unknown"],movePpById:{overgrow:999,swipe:-4}}));
 assert.deepEqual(state.equippedMoveIds,["overgrow","swipe","jab","rush"]);
 assert.equal(state.movePpById.overgrow,10);
 assert.equal(state.movePpById.swipe,0);
});

test("server move-slot changes reject locked, duplicate and invalid selections",()=>{
 const base=normalizeMonsterMoveState(creature({level:15}));
 assert.match(equipMonsterMove(base,0,"tantrum").error,/not been learned/);
 assert.match(equipMonsterMove(base,4,"swipe").error,/Invalid move slot/);
 assert.match(equipMonsterMove(base,1,base.equippedMoveIds[0]).error,/already equipped/);
 const updated=equipMonsterMove(base,0,"overgrow");
 assert.equal(updated.creature.equippedMoveIds[0],"overgrow");
});

test("battle resolution verifies equipped move and persistent PP server-side",()=>{
 const attacker=normalizeMonsterMoveState(creature());
 const defender={type:"fire",hp:20};
 const rejected=resolveMonsterMove(attacker,defender,"tantrum",()=>1,()=>0.5);
 assert.match(rejected.error,/not equipped/);
 const result=resolveMonsterMove(attacker,defender,"swipe",()=>1,()=>0.5);
 assert.equal(result.missed,false);
 assert.equal(result.damage,4);
 assert.equal(result.creature.movePpById.swipe,29);
 assert.equal(defender.hp,20,"the service returns damage without mutating the battle object");
});

test("battle resolution enforces PP and accuracy without trusting client damage",()=>{
 const grass=normalizeMonsterMoveState(creature({level:15,equippedMoveIds:["overgrow","swipe","sprout","jab"],movePpById:{overgrow:0}}));
 const defender={type:"fire",hp:20};
 assert.match(resolveMonsterMove(grass,defender,"overgrow",()=>1,()=>0.5).error,/no PP/);
 const fire=normalizeMonsterMoveState(creature({id:"embercub",type:"fire",level:30,equippedMoveIds:["tantrum","swipe","ember","inferno"],movePpById:{tantrum:5}}));
 const miss=resolveMonsterMove(fire,defender,"tantrum",()=>1,()=>0.99);
 assert.equal(miss.missed,true);
 assert.equal(miss.damage,0);
 assert.equal(defender.hp,20);
 assert.equal(miss.creature.movePpById.tantrum,4);
});

test("restoration refills each learned move to its own PP limit",()=>{
 const state=restoreMonsterMovePp(creature({level:15,equippedMoveIds:["overgrow","swipe","jab","rush"],movePpById:{overgrow:0,swipe:1,jab:2,rush:3}}));
 assert.equal(state.movePpById.overgrow,10);
 assert.equal(state.movePpById.swipe,30);
 assert.equal(state.movePpById.jab,25);
 assert.equal(state.movePpById.rush,20);
});
