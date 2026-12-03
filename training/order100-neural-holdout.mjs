// Original research-only evaluation. Cases are not passed to the trainer.
import {createSynthesisSession,verifyProgram} from "../backend/order100-code-synthesis.mjs";
const pairs=[
 ["unique negatives in increasing order",a=>[...new Set(a.filter(n=>n<0))].sort((x,y)=>x-y)],
 ["minimum nonzero magnitude",a=>{const b=a.filter(n=>n!==0);return b.length?Math.min(...b.map(Math.abs)):null;}],
 ["sum of distinct even values",a=>[...new Set(a.filter(n=>n%2===0))].reduce((x,y)=>x+y,0)],
 ["last-occurrence order of distinct magnitudes",a=>[...new Set([...a].reverse().map(Math.abs))]],
 ["count distinct signed values",a=>new Set(a).size],
 ["descending increments of negative integers",a=>a.filter(n=>n<0).map(n=>n+1).sort((x,y)=>y-x)],
 ["interleave values with zero",a=>a.flatMap(n=>[n,0]),false],
 ["center each value around the first",a=>a.map(n=>n-a[0]),false]
];
const samples=[[],[-7,-3,-7,2,0,6],[3,1,3,3],[-4,-5,4,0,2,-8],[5,5,2,5,-5],[-2,0,2,2],[-6,-7,-8],[1,2,-3,8,7,-9]];
const probes=[[],[0,0,0],[9,-9,-3,3,-9,0],[-6,-4,-1,-6],[4,2,0,6,4,-2],[-17,-23,24,24],[-7,8,-7,0,3,3,4],[10000,-10000,0,9999,-9999]];
export function rankerHoldout(prior,{rank=null,budget=512}={}){
 const solve=createSynthesisSession(prior,{rank});
 return pairs.map(([name,oracle,supported=true])=>{
  const r=solve(samples.map(input=>({input,output:oracle(input)})),{budget});
  const checks=r.program?verifyProgram(r.program,probes.map(input=>({input,output:oracle(input)}))):[];
  return {name,supported,passed:checks.filter(c=>c.passed).length,total:probes.length,abstained:!r.program};
 });
}
