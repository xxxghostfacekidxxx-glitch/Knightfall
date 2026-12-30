import {MOVES,learnset} from "../../public/monster-mmo-moves.js";
import {normalizeMoveSlots} from "../../public/monster-mmo-move-contract.js";

export function normalizeMonsterMoveState(creature,previous=creature){
 const available=learnset(creature);
 const selected=Array.isArray(creature?.equippedMoveIds)?creature.equippedMoveIds:previous?.equippedMoveIds;
 const equipped=normalizeMoveSlots(available,selected);
 const oldPp=previous?.movePpById&&typeof previous.movePpById==="object"&&!Array.isArray(previous.movePpById)?previous.movePpById:{};
 const movePpById=Object.fromEntries(available.map(id=>{
  const raw=oldPp[id],value=Number(raw);
  return [id,Number.isInteger(value)?Math.max(0,Math.min(MOVES[id].pp,value)):MOVES[id].pp];
 }));
 return {...creature,unlockedMoveIds:available,equippedMoveIds:equipped,movePpById};
}

export function equipMonsterMove(creature,slot,moveId,previous=creature){
 const state=normalizeMonsterMoveState(creature,previous);
 if(!Number.isInteger(slot)||slot<0||slot>3)return {error:"Invalid move slot."};
 if(typeof moveId!=="string"||!state.unlockedMoveIds.includes(moveId))return {error:"That move has not been learned."};
 if(state.equippedMoveIds.some((id,index)=>index!==slot&&id===moveId))return {error:"That move is already equipped in another slot."};
 state.equippedMoveIds[slot]=moveId;
 return {creature:state};
}

export function resolveMonsterMove(creature,defender,moveId,typeMultiplier=()=>1,rng=Math.random){
 const state=normalizeMonsterMoveState(creature,creature);
 if(typeof moveId!=="string"||!state.equippedMoveIds.includes(moveId)||!MOVES[moveId])return {error:"Move is not equipped."};
 if(state.movePpById[moveId]<=0)return {error:"That move has no PP remaining."};
 const move=MOVES[moveId];
 state.movePpById[moveId]--;
 const missed=rng()*100>=move.accuracy;
 const multiplier=move.type==="normal"?1:typeMultiplier(move.type,defender.type);
 const damage=missed?0:Math.max(1,Math.round((state.attack+2)*move.power/55*multiplier));
 defender.hp=Math.max(0,defender.hp-damage);
 return {creature:state,move,missed,damage,multiplier};
}

export function restoreMonsterMovePp(creature,previous=creature){
 const state=normalizeMonsterMoveState(creature,previous);
 for(const id of state.unlockedMoveIds)state.movePpById[id]=MOVES[id].pp;
 return state;
}
