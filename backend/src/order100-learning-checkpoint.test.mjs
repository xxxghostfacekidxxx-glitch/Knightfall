import test from "node:test";
import assert from "node:assert/strict";
import {normalizeLearningPrior,promotionDecision,advanceLearningCheckpoint,activeLearningPrior,learningCheckpointStatus,transferVector,learningGaps} from "./order100-learning-checkpoint.mjs";
import {learnPrograms,emptyPrior} from "../order100-code-synthesis.mjs";
import {peerRound,codingBenchmark} from "../order100-code-curriculum.mjs";
const trained=learnPrograms([["even","sum"],["odd","square"]]),extra=learnPrograms([["abs","ascending"]],trained);
const transferReport=v=>({rows:v.map((n,i)=>({inGrammar:i<6,tests:8,passed:i<6?n:0,abstained:i>=6?Boolean(n):false}))});
const report=v=>({rows:v.map((n,i)=>({task:i+1,validationPassed:n,validationTests:7,solved:n===7}))});
function db(){let value=null,paused=false,writes=0;return {get value(){return value},get writes(){return writes},pause(){paused=true},env:{DB:{prepare(sql){let a;return{bind(...args){a=args;return this},async first(){return sql.includes("site_settings")?(value===null?null:{value}):{enabled:1,paused:Number(paused)}},async run(){assert.match(sql,/e.paused=0/);assert.match(sql,/site_settings.value=\?/);if(paused||a[3]!== (value??""))return{meta:{changes:0}};value=a[1];writes++;return{meta:{changes:1}}}}}}}};}
test("validates statistical model schema, operation names and sample accounting",()=>{
 assert.deepEqual(normalizeLearningPrior(trained)?.samples,2);
 assert.equal(normalizeLearningPrior({...trained,counts:{"START>evil":2}}),null);
 assert.equal(normalizeLearningPrior({...trained,samples:999}),null);
});
test("regression gate evaluates each task rather than aggregate score",()=>{
 const active={prior:trained,vector:[7,0,7,0,0,0]},regressed={prior:extra,vector:[0,7,7,7,7,7]};
 assert.equal(promotionDecision(active,regressed),"regression-rejected");
 assert.equal(promotionDecision(active,{prior:extra,vector:active.vector}),"equivalent-more-evidence");
});
test("persistent checkpoints preserve active and previous models on rejection and pause",async()=>{
 const d=db();let p=trained,v=[7,7,0,0,0,0];
 const args={knowledge:async()=>({prior:p,verifiedLearners:2,distinctTeachers:2}),evaluate:prior=>report(prior.samples?v:[7,0,0,0,0,0]),evaluateTransfer:()=>transferReport([8,0,0,0,0,0,1,1])};
 assert.equal((await advanceLearningCheckpoint(d.env,18,args)).status,"not-due");
 assert.equal((await advanceLearningCheckpoint(d.env,19,args)).status,"improved");
 assert.equal((await activeLearningPrior(d.env)).prior.samples,2);
 p=extra;v=[7,0,7,7,7,7];
 assert.equal((await advanceLearningCheckpoint(d.env,39,args)).status,"regression-rejected");
 assert.equal((await activeLearningPrior(d.env)).prior.samples,2);
 v=[7,7,7,0,0,0];assert.equal((await advanceLearningCheckpoint(d.env,59,args)).status,"improved");
 assert.equal((await learningCheckpointStatus(d.env)).previousSlot,19);
 assert.equal((await activeLearningPrior(d.env)).prior.samples,3);
 assert.equal((await advanceLearningCheckpoint(d.env,59,args)).status,"already-evaluated");d.pause();
 assert.equal((await advanceLearningCheckpoint(d.env,79,args)).status,"paused");assert.equal(d.writes,3);
});
test("actual fixed holdout emits valid six-task scores for baseline and 100-specialist prior",()=>{
 const d=peerRound(0);const a=codingBenchmark(emptyPrior()),b=codingBenchmark(d.prior);
 assert.equal(d.accepted,100);assert.equal(a.validationTests,42);assert.equal(b.validationTests,42);
 assert.ok(b.solved>=a.solved);
});

test("second suite rejects a regression even if composition improves",()=>{
 const active={prior:trained,vector:[7,0,0,0,0,0],transfer:[8,8,0,0,0,0,1,1]};
 const candidate={prior:extra,vector:[7,7,7,0,0,0],transfer:[8,0,8,8,8,8,1,1]};
 assert.equal(promotionDecision(active,candidate),"regression-rejected");
 assert.equal(promotionDecision(active,{...candidate,transfer:[8,8,8,0,0,0,0,1]}),"regression-rejected");
 assert.equal(learningGaps(active.vector,active.transfer).length,9);
 assert.deepEqual(transferVector(transferReport(active.transfer)),active.transfer);
});
test("missed rotation boundary recovers without repeated evaluation; generation history is retained",async()=>{
 const d=db(),args={knowledge:async()=>({prior:trained,verifiedLearners:2,distinctTeachers:2}),evaluate:p=>report(p.samples?[7,7,0,0,0,0]:[7,0,0,0,0,0]),evaluateTransfer:()=>transferReport([8,0,0,0,0,0,1,1])};
 assert.equal((await advanceLearningCheckpoint(d.env,23,args)).status,"improved");
 assert.equal((await advanceLearningCheckpoint(d.env,24,args)).status,"not-due");
 assert.equal((await advanceLearningCheckpoint(d.env,42,args)).status,"unchanged");
 const s=await learningCheckpointStatus(d.env);assert.equal(s.generation,1);assert.equal(s.history.length,2);assert.equal(s.transfer.cases,48);
});

test("rotation explores diversity weighting without bypassing regression gate",async()=>{const d=db();const args={knowledge:async()=>({prior:extra,diversityPrior:trained,distinctStructures:2,verifiedLearners:2,distinctTeachers:2}),evaluate:p=>report(p.samples===3?[7,7,0,0,0,0]:p.samples===2?[7,7,7,0,0,0]:[7,0,0,0,0,0]),evaluateTransfer:()=>transferReport([8,0,0,0,0,0,1,1])};assert.equal((await advanceLearningCheckpoint(d.env,19,args)).strategy,"fleet-frequency");const result=await advanceLearningCheckpoint(d.env,39,args);assert.equal(result.strategy,"structural-diversity");assert.equal(result.status,"improved");assert.equal((await learningCheckpointStatus(d.env)).distinctStructures,2);});

 test("transfer evidence cannot claim passing cases while abstaining",()=>{const result=transferReport([8,0,0,0,0,0,1,1]);result.rows[6].passed=1;assert.throws(()=>transferVector(result),/Invalid transfer task/);});
 test("status exposes rejected candidate transfer separately from active scores",async()=>{const d=db();let p=trained,t=[8,0,0,0,0,0,1,1];const args={knowledge:async()=>({prior:p}),evaluate:prior=>report(prior.samples?[7,7,0,0,0,0]:[7,0,0,0,0,0]),evaluateTransfer:prior=>transferReport(prior.samples?t:[0,0,0,0,0,0,1,1])};assert.equal((await advanceLearningCheckpoint(d.env,19,args)).status,"improved");p=extra;t=[0,8,8,0,0,0,1,1];assert.equal((await advanceLearningCheckpoint(d.env,39,args)).status,"regression-rejected");const s=await learningCheckpointStatus(d.env);assert.equal(s.transfer.passed,8);assert.equal(s.candidateTransfer.passed,16);assert.equal(s.decision,"regression-rejected");});

test("third rotation evaluates composition lessons without bypassing per-task gate",async()=>{const d=db();let prior=trained;const args={knowledge:async()=>({prior,compositionPrior:extra}),evaluate:p=>report(p.samples===3?[7,0,7,7,7,7]:p.samples?[7,7,0,0,0,0]:[7,0,0,0,0,0]),evaluateTransfer:()=>transferReport([8,0,0,0,0,0,1,1])};await advanceLearningCheckpoint(d.env,19,args);const c=await advanceLearningCheckpoint(d.env,59,args);assert.equal(c.strategy,"compositional-lessons");assert.equal(c.status,"regression-rejected");assert.equal((await activeLearningPrior(d.env)).prior.samples,2);});
