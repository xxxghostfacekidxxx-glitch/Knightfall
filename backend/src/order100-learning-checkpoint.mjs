import {freshCodingBenchmark} from "../order100-code-transfer-benchmark.mjs";
import {codingKnowledge} from "./order100-coding-practice.mjs";
import {codingBenchmark,COURSE_VERSION} from "../order100-code-curriculum.mjs";
import {emptyPrior,OP_NAMES} from "../order100-code-synthesis.mjs";
// Private bounded statistical program-synthesis checkpoint; not general neural weights.
// No downloaded code, private messages, external inference or permission changes.
const KEY="order100_learning_checkpoint_v1",SCHEMA="order100-learning-v1",BENCH="order100-holdout-v1-512",TRANSFER="order100-transfer-v1-512";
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
const validTransfer=v=>Array.isArray(v)&&v.length===8&&v.every((x,i)=>integer(x,0,i<6?8:1));
export function transferVector(result){
 if(!Array.isArray(result?.rows)||result.rows.length!==8)throw Error("Invalid transfer benchmark");
 return result.rows.map((r,i)=>{
  if(r.inGrammar!==(i<6)||r.tests!==8||!integer(r.passed,0,8)||typeof r.abstained!=="boolean"||(r.abstained&&r.passed!==0))throw Error("Invalid transfer task");
  return i<6?r.passed:Number(r.abstained);
 });
}
const transferScore=v=>({solved:v.slice(0,6).filter(x=>x===8).length,passed:v.slice(0,6).reduce((a,b)=>a+b,0),tasks:6,cases:48,abstentions:v[6]+v[7],unsupportedTasks:2});
const transferNames=["Maximum distinct even","Sum unique magnitudes","Descending negative magnitudes","Minimum incremented positive","Unique odd values in reverse order","Ascending doubled odds","Four-operation task","Pairwise difference task"];
export function learningGaps(v,t){
 const gaps=v.flatMap((n,i)=>n<7?[{suite:"composition",task:i+1,passed:n,total:7}]:[]);
 if(validTransfer(t))for(let i=0;i<8;i++)if(t[i]<(i<6?8:1))gaps.push({suite:"transfer",task:transferNames[i],passed:t[i],total:i<6?8:1,kind:i<6?"validation":"unsupported-task abstention"});
 return gaps;
}
const score=v=>({solved:v.filter(x=>x===7).length,passed:v.reduce((a,b)=>a+b,0),tasks:6,cases:42});
export function promotionDecision(active,candidate){
 if(!active||!candidate||!validVector(active.vector)||!validVector(candidate.vector))throw Error("Invalid comparison");
 if(candidate.vector.some((n,i)=>n<active.vector[i]))return "regression-rejected";
 if(active.transfer||candidate.transfer){
  if(!validTransfer(active.transfer)||!validTransfer(candidate.transfer))throw Error("Invalid transfer comparison");
  if(candidate.transfer.some((n,i)=>n<active.transfer[i]))return "regression-rejected";
  if(candidate.transfer.some((n,i)=>n>active.transfer[i]))return "improved";
 }
 if(candidate.vector.some((n,i)=>n>active.vector[i]))return "improved";
 if(candidate.prior.samples>active.prior.samples)return "equivalent-more-evidence";
 return "unchanged";
}
function normalizeCheckpoint(c){
 const prior=normalizeLearningPrior(c?.prior);
 if(!prior||!validVector(c.vector)||!integer(c.slot,0,Number.MAX_SAFE_INTEGER))return null;
 return {slot:c.slot,prior,vector:c.vector.slice(),transfer:validTransfer(c.transfer)?c.transfer.slice():null,learners:integer(c.learners,0,100)?c.learners:0,teachers:integer(c.teachers,0,100)?c.teachers:0};
}
function decode(row){
 if(!row)return null;
 try{const x=JSON.parse(row.value);if(x.schema!==SCHEMA||x.benchmark!==BENCH||x.course!==COURSE_VERSION||!integer(x.lastSlot,0,Number.MAX_SAFE_INTEGER))return null;
  const active=normalizeCheckpoint(x.active),previous=normalizeCheckpoint(x.previous);
  if(!active||active.slot>x.lastSlot)return null;
  return {schema:SCHEMA,benchmark:BENCH,course:COURSE_VERSION,lastSlot:x.lastSlot,active,previous:previous&&previous.slot<=active.slot?previous:null,lastDecision:String(x.lastDecision||"unknown").slice(0,80),candidateVector:validVector(x.candidateVector)?x.candidateVector:null,baselineVector:validVector(x.baselineVector)?x.baselineVector:null,baselineTransfer:validTransfer(x.baselineTransfer)?x.baselineTransfer:null,candidateTransfer:validTransfer(x.candidateTransfer)?x.candidateTransfer:null,strategy:["structural-diversity","fleet-frequency","compositional-lessons"].includes(x.strategy)?x.strategy:null,distinctStructures:integer(x.distinctStructures,0,1000)?x.distinctStructures:null,generation:integer(x.generation,0,100000000)?x.generation:0,history:Array.isArray(x.history)?x.history.slice(-12).filter(h=>integer(h?.slot,0,Number.MAX_SAFE_INTEGER)&&validVector(h.vector)&&validTransfer(h.transfer)&&integer(h.samples,0,1000)&&integer(h.generation,0,100000000)).map(h=>({slot:h.slot,vector:h.vector,transfer:h.transfer,samples:h.samples,generation:h.generation,decision:String(h.decision||"").slice(0,80)})):[],at:String(x.at||"").slice(0,40)};
 }catch{return null;}
}
async function readRow(env){return env.DB.prepare("SELECT value FROM site_settings WHERE key=?").bind(KEY).first();}
export async function activeLearningPrior(env){
 const state=decode(await readRow(env));
 return state?{prior:state.active.prior,verifiedLearners:state.active.learners,distinctTeachers:state.active.teachers,checkpointSlot:state.active.slot,method:"validated coding checkpoint"}:{prior:emptyPrior(),verifiedLearners:0,distinctTeachers:0,checkpointSlot:null,method:"untrained baseline"};
}
export async function learningCheckpointStatus(env){
 const s=decode(await readRow(env));if(!s)return null;
 return {benchmark:BENCH,course:COURSE_VERSION,lastSlot:s.lastSlot,activeSlot:s.active.slot,previousSlot:s.previous?.slot??null,decision:s.lastDecision,activeSamples:s.active.prior.samples,learners:s.active.learners,teachers:s.active.teachers,active:score(s.active.vector),baseline:s.baselineVector?score(s.baselineVector):null,candidate:s.candidateVector?score(s.candidateVector):null,transferBenchmark:TRANSFER,transfer:s.active.transfer?transferScore(s.active.transfer):null,baselineTransfer:s.baselineTransfer?transferScore(s.baselineTransfer):null,candidateTransfer:s.candidateTransfer?transferScore(s.candidateTransfer):null,generation:s.generation,strategy:s.strategy,distinctStructures:s.distinctStructures,gaps:learningGaps(s.active.vector,s.active.transfer),history:s.history.map(h=>({slot:h.slot,generation:h.generation,samples:h.samples,decision:h.decision,composition:score(h.vector),transfer:transferScore(h.transfer)})),at:s.at};
}
export async function advanceLearningCheckpoint(env,slot,{knowledge=codingKnowledge,evaluate=p=>codingBenchmark(p,{budget:512}),evaluateTransfer=p=>freshCodingBenchmark(p,512)}={}){
 if(!integer(slot,0,Number.MAX_SAFE_INTEGER))throw Error("Invalid learning slot");
 // One evaluation per completed rotation; if a boundary was missed, recover on the next current slot.
 if(slot<CHECKPOINT_INTERVAL_SLOTS-1)return {status:"not-due"};
 const row=await readRow(env),old=decode(row);
 if(row&&!old)return {status:"invalid-checkpoint"};
 const rotation=Math.floor((slot+1)/CHECKPOINT_INTERVAL_SLOTS);
 if(old&&old.lastSlot>=slot)return {status:"already-evaluated"};
 if(old&&Math.floor((old.lastSlot+1)/CHECKPOINT_INTERVAL_SLOTS)>=rotation&&old.active.transfer)return {status:"not-due"};
 const control=await env.DB.prepare("SELECT k.enabled,e.paused FROM chaos_knowledge_66_control k JOIN eye_chaos_controls e ON e.id=1 WHERE k.id=1").first();
 if(Number(control?.enabled)!==1||Number(control?.paused)!==0)return {status:"paused"};
 const k=await knowledge(env),full=normalizeLearningPrior(k.prior);
 if(!full||!full.samples)return {status:"no-verified-samples"};
 // Alternate independently derived candidate weightings instead of repeating the saturated prior forever.
 const diversity=normalizeLearningPrior(k.diversityPrior);
 const composition=normalizeLearningPrior(k.compositionPrior);
 const strategy=rotation%4===3&&composition?.samples?"compositional-lessons":rotation%2===0&&diversity?.samples?"structural-diversity":"fleet-frequency";
 const prior=strategy==="compositional-lessons"?composition:strategy==="structural-diversity"?diversity:full;
 const baselineVector=old?.baselineVector||benchmarkVector(evaluate(emptyPrior()));
 const baselineTransfer=old?.baselineTransfer||transferVector(evaluateTransfer(emptyPrior()));
 const baseline={slot:0,prior:emptyPrior(),vector:baselineVector,transfer:baselineTransfer,learners:0,teachers:0};
 const incumbent=old?.active||baseline;
 // Backfill the second evaluation for a v1 checkpoint without discarding its accepted model.
 const active={...incumbent,transfer:incumbent.transfer||transferVector(evaluateTransfer(incumbent.prior))};
 const same=JSON.stringify(prior)===JSON.stringify(active.prior);
 const candidate={slot,prior,vector:same?active.vector:benchmarkVector(evaluate(prior)),transfer:same?active.transfer:transferVector(evaluateTransfer(prior)),learners:integer(k.verifiedLearners,0,100)?k.verifiedLearners:0,teachers:integer(k.distinctTeachers,0,100)?k.distinctTeachers:0};
 const decision=promotionDecision(active,candidate);
 const promote=decision==="improved"||decision==="equivalent-more-evidence";
 const generation=(old?.generation||0)+Number(promote);
 const chosen=promote?candidate:active;
 const history=[...(old?.history||[]),{slot,generation,samples:chosen.prior.samples,vector:chosen.vector,transfer:chosen.transfer,decision}].slice(-12);
 const next={schema:SCHEMA,benchmark:BENCH,course:COURSE_VERSION,lastSlot:slot,strategy,distinctStructures:k.distinctStructures??null,active:chosen,previous:promote?active:old?.previous||null,lastDecision:decision,candidateVector:candidate.vector,candidateTransfer:candidate.transfer,baselineVector,baselineTransfer,generation,history,at:new Date().toISOString()};
 // Single compare-and-swap, with the existing pause guard. Never overwrite a concurrent checkpoint.
 const write=await env.DB.prepare("INSERT INTO site_settings(key,value,updated_at) SELECT ?,?,? WHERE EXISTS(SELECT 1 FROM chaos_knowledge_66_control k JOIN eye_chaos_controls e ON e.id=1 WHERE k.id=1 AND k.enabled=1 AND e.paused=0) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at WHERE site_settings.value=?").bind(KEY,JSON.stringify(next),next.at,row?.value??"").run();
 if(Number(write.meta?.changes||0)!==1)return {status:"not-recorded"};
 return {status:decision,strategy,activeSamples:next.active.prior.samples,active:score(next.active.vector),candidate:score(candidate.vector),generation,transfer:transferScore(next.active.transfer),gaps:learningGaps(next.active.vector,next.active.transfer).length};
}
