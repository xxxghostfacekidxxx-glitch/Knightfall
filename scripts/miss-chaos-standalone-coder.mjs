// Dependency-free CLI; run via Node. Examples are data, and emitted source is never executed.
import {pathToFileURL} from "node:url";
import {createSynthesisSession,learnPrograms,validateExamples,verifyProgram} from "../backend/order100-code-synthesis.mjs";
import {researchLessons} from "./miss-chaos-coding-research.mjs";

export function standaloneCode(payload){
 if(!payload||typeof payload!=="object"||Array.isArray(payload)||Object.keys(payload).sort().join(",")!=="examples,verify")throw Error("Provide examples and a separate verify set.");
 const examples=validateExamples(payload.examples),validation=validateExamples(payload.verify);
 const demonstrated=new Set(examples.map(e=>JSON.stringify(e.input)));
 if(validation.some(e=>demonstrated.has(JSON.stringify(e.input))))throw Error("Verification inputs must not overlap the examples.");
 if([...examples,...validation].some(e=>Array.isArray(e.output)!==Array.isArray(examples[0].output)))throw Error("Output types disagree.");
 const prior=learnPrograms(researchLessons(0).distinct);
 const solve=createSynthesisSession(prior),result=solve(examples,{budget:4096});
 const checks=result.program?verifyProgram(result.program,validation):[];
 const passed=checks.filter(c=>c.passed).length;
 const receipt={externalInference:false,searchChecked:result.checked,passed,total:validation.length};
 if(result.counterexample)return {...receipt,status:"ambiguous",counterexample:result.counterexample.input};
 if(passed!==validation.length)return {...receipt,status:result.program?"verification-failed":"no-match"};
 return {...receipt,status:"verified-on-supplied-cases",source:result.source,
  note:"This matches the supplied cases, not a proof. Source has not been executed or deployed."};
}

if(import.meta.url===pathToFileURL(process.argv[1]||"").href){
 try{
  let bytes=0;const chunks=[];
  for await(const chunk of process.stdin){
   bytes+=chunk.length;if(bytes>32768)throw Error("Request exceeds 32 KiB.");
   chunks.push(chunk);
  }
  const r=standaloneCode(JSON.parse(Buffer.concat(chunks).toString("utf8")));
  process.stdout.write(JSON.stringify(r,null,2)+"\n");
  process.exitCode=r.source?0:2;
 }catch(e){
  process.stderr.write((e instanceof SyntaxError?"Invalid JSON.":e.message)+"\n");process.exitCode=1;
 }
}
