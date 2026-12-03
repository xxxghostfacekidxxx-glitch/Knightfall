// The owner-visible example coder searches the local typed grammar; input is data.
// Ranking is frozen from the 25 oracle-verified standalone research programs, rotation 0.
import {candidates,createExampleProbe,emitProgram,learnPrograms,runProgram,validateExamples} from "./order100-code-synthesis.mjs";

const prior=learnPrograms([
 ["even","sum"],["odd","square"],["positive","double"],["negative","abs"],
 ["nonzero","count"],["abs","ascending"],["unique","descending"],["increment","max"],
 ["negate","reverse"],["square","sum"],["double","positive"],["negate","positive"],
 ["descending","unique"],["odd","abs","sum"],["even","negate","ascending"],
 ["positive","square","min"],["negative","double","sum"],["abs","unique","max"],
 ["nonzero","increment","descending"],["reverse","unique","sum"],["square","unique","ascending"],
 ["odd","double","min"],["positive","negate","reverse"],["negative","square","max"],
 ["even","increment","count"],
]);
const spaces=new Map();
const probes=[[],[0],[0,0],[-5,-2],[-3,-3,2,0,1],[5,4,3,2,1],
 [10000,-10000,0],[1,1,2,2,3],[9,2,-6,-1,8,-6,3,0],[-31,20,55,-40,18]];
const LIMIT=3000;
const FENCE=String.fromCharCode(96).repeat(3);
const context={method:"chaos-example-coder-v1",route:"native-example-coder",externalInference:false,neuralGeneration:false};
const getValue=(program,input)=>{try{return runProgram(program,input);}catch{return undefined;}};
const equal=(a,b)=>Array.isArray(a)&&Array.isArray(b)?a.length===b.length&&a.every((x,i)=>x===b[i]):a===b;
const matches=(program,rows)=>rows.every(({input,output})=>equal(getValue(program,input),output));

export function checkExampleProgram(payload){
 if(!payload||Object.keys(payload).sort().join(",")!=="examples,verify")throw Error("Only examples and verify are supported.");
 for(const set of [payload.examples,payload.verify]){
  if(!Array.isArray(set)||set.some(row=>!row||Object.keys(row).sort().join(",")!=="input,output"))throw Error("Each case needs an input array and expected output.");
 }
 const examples=validateExamples(payload.examples),verify=validateExamples(payload.verify);
 const training=new Set(examples.map(row=>JSON.stringify(row.input)));
 if(training.size!==examples.length||new Set(verify.map(row=>JSON.stringify(row.input))).size!==verify.length)
  throw Error("Use distinct input arrays within each set.");
 if(verify.some(row=>training.has(JSON.stringify(row.input))))throw Error("Verification inputs must not overlap examples.");
 const arrayOutput=Array.isArray(examples[0].output);
 if([...examples,...verify].some(row=>Array.isArray(row.output)!==arrayOutput))throw Error("Use the same output type for every case.");
 const kind=arrayOutput?"array":"scalar";
 if(!spaces.has(kind))spaces.set(kind,candidates(3,kind,prior));
 // Strict nonempty output first: an empty demonstration rejects few candidates.
 const firstRow=examples.find(row=>row.input.length>1&&(!Array.isArray(row.output)||row.output.length))??examples[0];
 const remainder=examples.filter(row=>row!==firstRow),fastMatch=createExampleProbe(firstRow.input);
 const space=spaces.get(kind),unknown=new Set([...training,...verify.map(row=>JSON.stringify(row.input))]);
 const unused=probes.filter(input=>!unknown.has(JSON.stringify(input)));
 let first,checked=0,passed=0,comparisons=0,firstOutputs;
 const receipt=()=>({checked,passed,total:verify.length,probeCount:unused.length,comparisons});
 for(const program of space){
  checked++;
  if(!fastMatch(program,firstRow.output)||!matches(program,remainder))continue;
  if(!first){
   first=program;
   passed=verify.reduce((n,{input,output})=>n+Number(equal(getValue(first,input),output)),0);
   // Verification never selects a different winner.
   if(passed!==verify.length)return {...receipt(),status:"verification-failed"};
   firstOutputs=unused.map(input=>getValue(first,input));
  }else if(matches(program,verify)){
   comparisons++;
   if(!unused.length)return {...receipt(),status:"ambiguous"};
   for(let i=0;i<unused.length;i++){
    if(!equal(firstOutputs[i],getValue(program,unused[i])))return {...receipt(),status:"ambiguous",counterexample:unused[i]};
   }
  }
 }
 if(!first)return {...receipt(),status:"no-match"};
 return {...receipt(),status:"verified-on-supplied-cases",source:emitProgram(first)};
}

const demo='{"examples":[{"input":[1,2,4],"output":6},{"input":[3,-2,0],"output":-2},{"input":[-4,-4,3],"output":-8}],"verify":[{"input":[],"output":0},{"input":[2,2,1],"output":4},{"input":[7,8,-6],"output":2}]}';
export function exampleCoderReply(message){
 if(typeof message!=="string")return null;
 const text=message.trim(),prefix=/^script from examples\s*(?::|$)/i.exec(text);
 if(!prefix)return null;
 const body=text.slice(prefix[0].length).trim();
 const help="I can draft a JavaScript function for integer arrays. Give me 3–8 distinct examples and 3–8 separate checks. Try:\n\n"+FENCE+"text\nscript from examples: "+demo+"\n"+FENCE;
 if(!body)return {...context,status:"help",answer:help};
 if(text.length>LIMIT)return {...context,status:"invalid-input",answer:"Keep the entire command under "+LIMIT+" characters."};
 let payload;try{payload=JSON.parse(body);}catch{return {...context,status:"invalid-input",answer:"I couldn’t read that JSON. "+help};}
 let result;try{result=checkExampleProgram(payload);}catch(error){return {...context,status:"invalid-input",answer:String(error.message)};}
 const {source,...counts}=result;
 const summary=counts.passed+"/"+counts.total+" separate checks passed. Searched "+counts.checked+" candidate functions locally.";
 const answer=result.status==="ambiguous"
  ?"More than one matching function could behave differently on new inputs. No script released."+(result.counterexample?" Add the expected output for "+JSON.stringify(result.counterexample)+" as a demonstration and supply fresh checks.":" Supply more varied examples and checks.")
  :result.status==="verification-failed"?"The first function that fit the examples failed its independent check ("+counts.passed+"/"+counts.total+"). No script released. Add a demonstration that captures the missing rule and use fresh checks."
  :result.status==="no-match"?"No supported function matched the examples. I can combine up to three operations such as filter, sort, map, deduplicate, or reduce; I didn’t guess beyond that."
  :summary+" This isn’t a proof for every input. I didn’t execute or deploy the emitted JavaScript.\n\n"+FENCE+"javascript\n"+source+FENCE;
 return {...context,...counts,answer,...(source?{source}:{})};
}
