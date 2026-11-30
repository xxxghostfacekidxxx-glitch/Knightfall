import {codingKnowledge} from "./order100-coding-practice.mjs";
import {codingBenchmark,COURSE_VERSION} from "../order100-code-curriculum.mjs";
import {emptyPrior,OP_NAMES} from "../order100-code-synthesis.mjs";
// Private bounded statistical program-synthesis checkpoint; not general neural weights.
// No downloaded code, private messages, external inference or permission changes.
const KEY="order100_learning_checkpoint_v1",SCHEMA="order100-learning-v1",BENCH="order100-holdout-v1-512";
export const CHECKPOINT_INTERVAL_SLOTS=20;
const ops=new Set(OP_NAMES);
const integer=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
export function normalizeLearningPrior(prior){
 if(prior?.schema!=="order100-code-prior-v1"||!integer(prior.samples,0,1000)||!prior.counts||typeof prior.counts!=="object"||Array.isArray(prior.counts))return null;
 const entries=Object.entries(prior.counts);if(entries.length>(ops.size+1)*ops.size)return null;
 let starts=0;const counts={};
 for(const [k,v] of entries.sort(([a],[b])=>a.localeCompare(b))){
  const [a,b,...rest]=k.split(">");if(rest.length||!(a==="START"||ops.has(a))||!ops.has(b)||!integer(v,1,prior.samples))return null;
  if(a==="START")starts+=v;counts[k]=v;
 }
 return starts===prior.samples?{schema:"order100-code-prior-v1",samples:prior.samples,counts}:null;
}
export function benchmarkVector(result){
 if(!Array.isArray(result?.rows)||result.rows.length!==6)throw Error("Invalid benchmark");
 return result.rows.map((r,i)=>{
  if(r.task!==i+1||!integer(r.validationPassed,0,7)||r.validationTests!==7||r.solved!==(r.validationPassed===7))throw Error("Invalid benchmark task");
  return r.validationPassed;
 });
}
const validVector=v=>Array.isArray(v)&&v.length===6&&v.every(x=>integer(x,0,7));
const score=v=>({solved:v.filter(x=>x===7).length,passed:v.reduce((a,b)=>a+b,0),tasks:6,cases:42});
export function promotionDecision(active,candidate){
 if(!active||!candidate||!validVector(active.vector)||!validVector(candidate.vector))throw Error("Invalid comparison");
 if(candidate.vector.some((n,i)=>n<active.vector[i]))return "regression-rejected";
 if(candidate.vector.some((n,i)=>n>active.vector[i]))return "improved";
 if(candidate.prior.samples>active.prior.samples)return "equivalent-more-evidence";
 return "unchanged";
}
function normalizeCheckpoint(c){
 const prior=normalizeLearningPrior(c?.prior);
 if(!prior||!validVector(c.vector)||!integer(c.slot,0,Number.MAX_SAFE_INTEGER))return null;
 return {slot:c.slot,prior,vector:c.vector.slice(),learners:integer(c.learners,0,100)?c.learners:0,teachers:integer(c.teachers,0,100)?c.teachers:0};
}
function decode(row){
 if(!row)return null;
 try{const x=JSON.parse(row.value);if(x.schema!==SCHEMA||x.benchmark!==BENCH||x.course!==COURSE_VERSION||!integer(x.lastSlot,0,Number.MAX_SAFE_INTEGER))return null;
  const active=normalizeCheckpoint(x.active),previous=normalizeCheckpoint(x.previous);
  if(!active||active.slot>x.lastSlot)return null;
  return {schema:SCHEMA,benchmark:BENCH,course:COURSE_VERSION,lastSlot:x.lastSlot,active,previous:previous&&previous.slot<=active.slot?previous:null,lastDecision:String(x.lastDecision||"unknown").slice(0,80),candidateVector:validVector(x.candidateVector)?x.candidateVector:null,baselineVector:validVector(x.baselineVector)?x.baselineVector:null,at:String(x.at||"").slice(0,40)};
 }catch{return null;}
}
async function readRow(env){return env.DB.prepare("SELECT value FROM site_settings WHERE key=?").bind(KEY).first();}
export async function activeLearningPrior(env){
 const state=decode(await readRow(env));
 return state?{prior:state.active.prior,verifiedLearners:state.active.learners,distinctTeachers:state.active.teachers,checkpointSlot:state.active.slot,method:"validated coding checkpoint"}:{prior:emptyPrior(),verifiedLearners:0,distinctTeachers:0,checkpointSlot:null,method:"untrained baseline"};
}
export async function learningCheckpointStatus(env){
 const s=decode(await readRow(env));if(!s)return null;
 return {benchmark:BENCH,course:COURSE_VERSION,lastSlot:s.lastSlot,activeSlot:s.active.slot,previousSlot:s.previous?.slot??null,decision:s.lastDecision,activeSamples:s.active.prior.samples,learners:s.active.learners,teachers:s.active.teachers,active:score(s.active.vector),baseline:s.baselineVector?score(s.baselineVector):null,candidate:s.candidateVector?score(s.candidateVector):null,at:s.at};
}
export async function advanceLearningCheckpoint(env,slot,{knowledge=codingKnowledge,evaluate=p=>codingBenchmark(p,{budget:512})}={}){
 if(!integer(slot,0,Number.MAX_SAFE_INTEGER))throw Error("Invalid learning slot");
 // At most once per full fleet rotation; no evaluation during older-slot recovery.
 if(slot%CHECKPOINT_INTERVAL_SLOTS!==19)return {status:"not-due"};
 const row=await readRow(env),old=decode(row);
 if(row&&!old)return {status:"invalid-checkpoint"};
 if(old&&old.lastSlot>=slot)return {status:"already-evaluated"};
 const control=await env.DB.prepare("SELECT k.enabled,e.paused FROM chaos_knowledge_66_control k JOIN eye_chaos_controls e ON e.id=1 WHERE k.id=1").first();
 if(Number(control?.enabled)!==1||Number(control?.paused)!==0)return {status:"paused"};
 const k=await knowledge(env),prior=normalizeLearningPrior(k.prior);
 if(!prior||!prior.samples)return {status:"no-verified-samples"};
 const baselineVector=old?.baselineVector||benchmarkVector(evaluate(emptyPrior()));
 const baseline={slot:0,prior:emptyPrior(),vector:baselineVector,learners:0,teachers:0};
 const active=old?.active||baseline;
 const candidate={slot,prior,vector:JSON.stringify(prior)===JSON.stringify(active.prior)?active.vector:benchmarkVector(evaluate(prior)),learners:integer(k.verifiedLearners,0,100)?k.verifiedLearners:0,teachers:integer(k.distinctTeachers,0,100)?k.distinctTeachers:0};
 const decision=promotionDecision(active,candidate);
 const promote=decision==="improved"||decision==="equivalent-more-evidence";
 const next={schema:SCHEMA,benchmark:BENCH,course:COURSE_VERSION,lastSlot:slot,active:promote?candidate:active,previous:promote?active:old?.previous||null,lastDecision:decision,candidateVector:candidate.vector,baselineVector,at:new Date().toISOString()};
 // Single compare-and-swap, with the existing pause guard. Never overwrite a concurrent checkpoint.
 const write=await env.DB.prepare("INSERT INTO site_settings(key,value,updated_at) SELECT ?,?,? WHERE EXISTS(SELECT 1 FROM chaos_knowledge_66_control k JOIN eye_chaos_controls e ON e.id=1 WHERE k.id=1 AND k.enabled=1 AND e.paused=0) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at WHERE site_settings.value=?").bind(KEY,JSON.stringify(next),next.at,row?.value??"").run();
 if(Number(write.meta?.changes||0)!==1)return {status:"not-recorded"};
 return {status:decision,activeSamples:next.active.prior.samples,active:score(next.active.vector),candidate:score(candidate.vector)};
}
