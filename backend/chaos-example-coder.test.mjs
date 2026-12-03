import test from "node:test";
import assert from "node:assert/strict";
import {checkExampleProgram,exampleCoderReply} from "./chaos-example-coder.mjs";
import {candidates,createExampleProbe,runProgram} from "./order100-code-synthesis.mjs";
import {ownerNativeChatReply} from "./chaos-owner-native-chat.mjs";
import {forgeCommand,forgeDownload} from "./chaos-independent-forge.mjs";

const command=exampleCoderReply("script from examples").answer.split("\n").find(line=>line.startsWith("script from examples:"));
const fixture=()=>JSON.parse(command.slice(command.indexOf(":")+1));
const ask=message=>ownerNativeChatReply({companionMode:"owner",message});
test("native help is runnable; source agrees with independent and novel checks",async()=>{
 const r=ask(command);
 assert.equal(r.externalInference,false);assert.equal(r.neuralGeneration,false);
 assert.equal(r.status,"verified-on-supplied-cases");assert.equal(r.total,3);assert.equal(r.passed,3);
 assert.equal(r.checked,844);
 // Only this repository-owned test executes emitted fixture code, not the server.
 const {solve}=await import("data:text/javascript,"+encodeURIComponent(r.source));
 for(const {input,output} of fixture().verify)assert.equal(solve(input),output);
 assert.equal(solve([34,1,-70]),-36);
 assert.throws(()=>solve([10001]),/Invalid input/);
});
test("hosted, photos, standalone, partner and standard modes never use the automatic owner route",()=>{
 for(const flags of [{companionMode:"standard"},{companionMode:"partner"},{hasImage:true},{standalone:true},{engine:"hosted"}])
  assert.equal(ownerNativeChatReply({message:command,companionMode:"owner",...flags}),null);
 assert.equal(ask("Can you explain JavaScript?"),null);
});
test("failed verification is reported without trying a different program or releasing code",()=>{
 const data=fixture();data.verify[2].output=14;
 const r=checkExampleProgram(data);
 assert.equal(r.status,"verification-failed");assert.equal(r.passed,2);assert.equal(r.source,undefined);
});
test("equivalent operations are allowed when all probes agree; conflicting survivors withhold code",()=>{
 const rows=(values,f)=>values.map(input=>({input,output:f(input)}));
 const r=checkExampleProgram({examples:rows([[5],[6],[7]],a=>a),verify:rows([[8],[9],[10]],a=>a)});
 assert.equal(r.status,"ambiguous");assert.equal(r.source,undefined);assert.ok(Array.isArray(r.counterexample));
 const x=checkExampleProgram({examples:rows([[-2,0,5],[7,-1,7],[0,-3,-3]],a=>a.map(n=>n*2)),verify:rows([[10000],[],[-4,2]],a=>a.map(n=>n*2))});
 assert.equal(x.status,"verified-on-supplied-cases");assert.equal(x.checked,2954);assert.match(x.source, /map/);
});
test("invalid, overlapping, oversized and unsupported inputs never yield code",()=>{
 const x=fixture();
 assert.equal(ask("script from examples: {").status,"invalid-input");
 assert.equal(ask("script from examples: "+'{"x":"'+ "x".repeat(3000)+'"}').status,"invalid-input");
 assert.throws(()=>checkExampleProgram({...x,verify:x.examples}),/overlap/);
 assert.throws(()=>checkExampleProgram({...x,examples:[...x.examples,x.examples[0]]}),/distinct/);
 assert.throws(()=>checkExampleProgram({...x,verify:x.verify.map(r=>({...r,output:[]}))}),/same output type/);
 assert.throws(()=>checkExampleProgram({...x,examples:x.examples.map(r=>({...r,eval:true}))}),/input array/);
 assert.throws(()=>checkExampleProgram({...x,examples:x.examples.map(r=>({...r,input:[-10001]}))}),/Invalid example/);
 const unsupported=checkExampleProgram({...x,examples:x.examples.map(r=>({...r,output:90000}))});
 assert.equal(unsupported.status,"no-match");assert.equal(unsupported.source,undefined);
});
test("only the explicit successful build stores the exact tested bytes, under the owner",async()=>{
 const records=new Map();let writes=0;
 const env={DB:{prepare(sql){return {bind(...params){return {
  async run(){
   writes++;
   if(sql.startsWith("INSERT")){
    const [id,owner,filename,data_base64,sha256,byte_count]=params;
    records.set(id,{owner,filename,data_base64,sha256,byte_count});
   }
   return {meta:{changes:1}};
  },
  async first(){const r=records.get(params[0]);return r?.owner===params[1]?r:null;}
 };}};}}};
 assert.equal((await forgeCommand(env,73,command)).status,"verified-on-supplied-cases");
 assert.equal((await forgeCommand(env,73,"build script from examples: {}")).artifact,undefined);
 assert.equal(writes,0);
 const output=await forgeCommand(env,73,"build "+command);
 assert.equal(output.externalInference,false);assert.equal(output.artifact.filename,"miss-chaos-example-script.mjs");
 assert.equal(await forgeDownload(env,74,output.artifact.id),null);
 assert.equal(await (await forgeDownload(env,73,output.artifact.id)).text(),ask(command).source);
});

test("cached first-row filter agrees with the typed interpreter across the full grammar",()=>{
 for(const input of [[],[-9,2,0,1,2],[10000,-10000,9999],[-6,-3,0,1,5]]){
  const fast=createExampleProbe(input);
  for(const kind of ["array","scalar"])for(const program of candidates(3,kind)){
   let expected;try{expected=runProgram(program,input);}catch{assert.equal(fast(program,null),false);continue;}
   assert.equal(fast(program,expected),true,program.join("|"));
   assert.equal(fast(program,Array.isArray(expected)?null:[]),false,program.join("|"));
  }
 }
});
