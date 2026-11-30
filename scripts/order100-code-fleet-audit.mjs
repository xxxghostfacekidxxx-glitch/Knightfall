// Original 100-specialist release audit. Runs offline, no credentials, user data or third-party code.
import {writeFileSync} from "node:fs";
import {createSynthesisSession,emitProgram} from "../backend/order100-code-synthesis.mjs";
import {compositionExercise,solveCompositionAssignment,verifyCompositionAssignment} from "../backend/order100-code-curriculum.mjs";
import {runTypedExercise,typedExercise,verifyTypedReceipt} from "../backend/src/order150-typed-practice.mjs";
import {compileData,runData,emitDataModule} from "../backend/chaos-forge-data.mjs";
import {emitDataSource,parseDataSource} from "../backend/chaos-forge-data-source.mjs";
import {MISSIONS} from "../backend/src/order150-disciplines.mjs";
import {isDeepStrictEqual} from "node:util";
const dest=process.argv[2];if(!dest)throw Error("Specify a report output path");
const solve=createSynthesisSession(),rows=[];
const load=async source=>(await import("data:text/javascript;base64,"+Buffer.from(source).toString("base64"))).solve;
const verify=(fn,cases,typed=false)=>cases.reduce((n,c)=>{try{return n+Number(isDeepStrictEqual(typed?fn(...c.values):fn(c.input),typed?c.expected:c.output));}catch{return n;}},0);
for(let i=0;i<100;i++){
 const agent="mc-"+String(i+1).padStart(2,"0"),row={agent,discipline:MISSIONS[i].discipline,composition:0,typed:0,source:0,roundtrip:0,expected:44,errors:[]};
 try{
  const slot=Math.floor(i/5),e=compositionExercise(agent,slot),answer=solveCompositionAssignment(agent,slot,solve),r=verifyCompositionAssignment(agent,slot,answer.program);
  row.composition=r.passed;
  if(r.program){const fn=await load(emitProgram(r.program));row.source+=verify(fn,[...e.training,...e.validation]);}
  const te=typedExercise(i,i),tr=runTypedExercise(i,i);row.typed=tr.passed;
  if(tr.program){
   const receipt=verifyTypedReceipt({key:"order150_typed:"+agent,value:JSON.stringify(tr)});
   if(!receipt)row.errors.push("typed receipt verification");
   const rebuild=compileData(parseDataSource(emitDataSource(tr.program)));
   const cases=[...te.examples,...te.validation];row.roundtrip=verify((...a)=>runData(rebuild,a),cases,true);
   row.source+=verify(await load(emitDataModule(rebuild)),cases,true);
  }
 }catch(e){row.errors.push(String(e.message||e).slice(0,160));}
 row.passed=row.composition+row.typed+row.source+row.roundtrip;row.expected=51;
 row.ok=row.passed===row.expected&&row.errors.length===0;rows.push(row);
}
const summary={specialists:rows.length,verified:rows.filter(r=>r.ok).length,passed:rows.reduce((n,r)=>n+r.passed,0),total:rows.reduce((n,r)=>n+r.expected,0),disciplines:[],failures:rows.filter(r=>!r.ok).map(r=>({agent:r.agent,passed:r.passed,expected:r.expected,errors:r.errors})),scope:"100 parameterized local specialist test jobs; not separate inference models or broad software correctness"};
for(const discipline of new Set(rows.map(r=>r.discipline))){const group=rows.filter(r=>r.discipline===discipline);summary.disciplines.push({discipline,specialists:group.length,verified:group.filter(r=>r.ok).length,passed:group.reduce((n,r)=>n+r.passed,0),total:group.reduce((n,r)=>n+r.expected,0)});}
writeFileSync(dest,JSON.stringify({summary,rows},null,2),{flag:"wx"});console.log(JSON.stringify(summary));if(summary.verified!==100)process.exitCode=1;
