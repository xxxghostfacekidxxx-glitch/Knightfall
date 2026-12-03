import test from "node:test";
import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import {candidates} from "../backend/order100-code-synthesis.mjs";
import {trainRanker,neuralOrder} from "../training/order100-neural-rank.mjs";
import {compareRankers,runResearch,researchLessons} from "./miss-chaos-coding-research.mjs";
import {standaloneCode} from "./miss-chaos-standalone-coder.mjs";

const score=a=>a.filter(n=>n%2===0).reduce((s,n)=>s+n,0);
const demos=[[],[0,0],[-7,-2,-2],[1,3,5],[-4,4,3,-3,0,2],[5,1,5,4,-5,2],[8,8,0,-6,-6],[-5,6,4,-1,3]];
const checks=[[0],[-3,3,3,0],[-1,-9,-4],[2,2,1,7,1],[10,-10,0,7,2,7],[-1,1,-1,1],[-8,-8,4,-2,9,3]];
const fixtures=(f=score)=>({examples:demos.map(input=>({input,output:f(input)})),verify:checks.map(input=>({input,output:f(input)}))});
function cli(input){
 return spawnSync(process.execPath,[fileURLToPath(new URL("./miss-chaos-standalone-coder.mjs",import.meta.url))],{input,encoding:"utf8",timeout:5000});
}
test("standalone CLI emits a script only after independent numeric cases pass",()=>{
 const r=cli(JSON.stringify(fixtures()));
 assert.equal(r.status,0,r.stderr);
 const body=JSON.parse(r.stdout);
 assert.equal(body.status,"verified-on-supplied-cases");
 assert.equal(body.passed,7);
 assert.equal(body.externalInference,false);
 assert.match(body.source,/filter.*% 2/);
 assert.match(body.source,/reduce/);
});
test("failed verification and unsupported requests never emit source",()=>{
 const a=fixtures();a.verify[1].output+=1;
 const wrong=standaloneCode(a);
 assert.equal(wrong.status,"verification-failed");assert.equal(wrong.source,undefined);
 const unsupported=cli(JSON.stringify(fixtures(()=>504)));
 assert.equal(unsupported.status,2);
 assert.equal(JSON.parse(unsupported.stdout).source,undefined);
});
test("ambiguous example matches withhold code and request a distinguishing case",()=>{
 const ambiguous={examples:[{input:[5],output:[5]},{input:[6],output:[6]},{input:[7],output:[7]}],
  verify:[{input:[8],output:[8]},{input:[9],output:[9]},{input:[10],output:[10]}]};
 const r=standaloneCode(ambiguous);
 assert.equal(r.status,"ambiguous");assert.equal(r.source,undefined);assert.ok(Array.isArray(r.counterexample));
});
test("rejects overlap, added keys, mixed outputs and oversized payloads",()=>{
 const examples=fixtures();
 assert.throws(()=>standaloneCode({...examples,verify:examples.examples}),/not overlap/);
 assert.throws(()=>standaloneCode({...examples,code:"untrusted"}),/separate/);
 examples.verify[0].output=[];
 assert.throws(()=>standaloneCode(examples),/types/);
 assert.equal(cli(" ".repeat(32769)).status,1);
});
test("ranker learns locally, deduplicates, and cannot introduce or omit operations",()=>{
 const {distinct}=researchLessons(0),m=trainRanker([...distinct,distinct[0]]);
 assert.equal(m.training.programs,distinct.length);
 assert.ok(m.training.finalLoss<m.training.initialLoss);
 assert.deepEqual(m,trainRanker(distinct));
 const s=candidates(2,"scalar"),n=neuralOrder(m)(s,"scalar");
 assert.deepEqual(n.map(p=>p.join()).sort(),s.map(p=>p.join()).sort());
 m.W[0][0]=Infinity;
 assert.throws(()=>neuralOrder(m),/Invalid/);
});
test("research gate uses per-task improvements and rejects lost abstentions",()=>{
 const x={name:"supported",supported:true,total:8,passed:7,abstained:false};
 const y={name:"unsupported",supported:false,total:8,passed:0,abstained:true};
 assert.equal(compareRankers([x,y],[{...x,passed:8},y]).status,"improved-candidate");
 assert.equal(compareRankers([x,y],[{...x,passed:8},{...y,abstained:false}]).status,"regression-rejected");
 assert.equal(compareRankers([x,y],[x,y]).status,"no-gain");
});
test("release evidence uses all three suites, but never promotes live",()=>{
 const r=runResearch(0);
 assert.equal(r.baseline.length,22);
 assert.equal(r.candidate.length,22);
 assert.equal(r.coverage.verifiedPeerExchanges,100);
 assert.equal(r.gate.livePromotion,false);
 assert.equal(r.externalInference,false);
 assert.match(r.weightsSha256,/^[0-9a-f]{64}$/);
});
