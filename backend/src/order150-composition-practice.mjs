import {COMPOSITION_COURSE,verifyCompositionAssignment} from "../order100-code-curriculum.mjs";
const PREFIX="order150_composition:",END="order150_composition;";
export function normalizeCompositionBatch(batch,assignments,slot){
 if(batch==null)return [];
 if(!Array.isArray(batch)||batch.length!==assignments.length)throw Error("Invalid composition batch");
 const byKey=new Map(batch.map(x=>[x?.agent,x]));if(byKey.size!==assignments.length)throw Error("Duplicate learner");
 return assignments.map(a=>{const r=byKey.get(a.key);if(!r||r.slot!==slot)throw Error("Invalid composition identity");return verifyCompositionAssignment(a.key,slot,r.program);});
}
export async function storeCompositionBatch(env,receipts,at=new Date().toISOString()){
 if(!receipts.length)return {recorded:0,verified:0};
 const sql="INSERT INTO site_settings(key,value,updated_at) SELECT ?,?,? WHERE EXISTS(SELECT 1 FROM chaos_knowledge_66_control k JOIN eye_chaos_controls e ON e.id=1 WHERE k.id=1 AND k.enabled=1 AND e.paused=0) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at WHERE json_extract(excluded.value,'$.slot')>json_extract(site_settings.value,'$.slot')";
 const out=await env.DB.batch(receipts.map(r=>env.DB.prepare(sql).bind(PREFIX+r.agent,JSON.stringify(r),at)));
 return {recorded:out.reduce((n,r)=>n+Number(r.meta?.changes||0),0),verified:out.reduce((n,r,i)=>n+Number(r.meta?.changes===1&&receipts[i].verified),0)};
}
export async function compositionEvidence(env){
 const rows=(await env.DB.prepare("SELECT key,value FROM site_settings WHERE key>=? AND key<? ORDER BY key LIMIT 100").bind(PREFIX,END).all()).results||[];
 return rows.flatMap(row=>{try{const r=JSON.parse(row.value);if(r.course!==COMPOSITION_COURSE||row.key!==PREFIX+r.agent)return [];return [verifyCompositionAssignment(r.agent,r.slot,r.program)];}catch{return [];}});
}
export async function compositionStatus(env){
 const rows=await compositionEvidence(env);
 return {attempted:rows.length,verified:rows.filter(r=>r.verified).length,passed:rows.reduce((n,r)=>n+r.passed,0),tests:rows.reduce((n,r)=>n+r.tests,0),lastSlot:rows.length?Math.max(...rows.map(r=>r.slot)):null};
}
