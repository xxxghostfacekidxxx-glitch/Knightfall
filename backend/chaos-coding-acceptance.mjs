// Benchmark of a bounded numeric subset, not a general coding or model certification.
// Candidate source is parsed and lowered into Forge Logic; it is never eval'ed.
import {parse} from "acorn";
import {translateControlJavaScript} from "./chaos-forge-javascript-control.mjs";
import {translatePython} from "./chaos-forge-python.mjs";
import {compileLogic,runLogic} from "./chaos-forge-logic.mjs";

const tasks = [
 {id:"stock-reorder-js",language:"javascript",fields:["stock","target"],
  goal:"Return the number of units to order to reach target; never order a negative quantity.",
  tests:[[[3,10],7],[[12,10],0],[[10,10],0],[[0,40],40],[[65,2],0]]},
 {id:"metering-js",language:"javascript",fields:["n","rate"],
  goal:"Accumulate rate for each integer i starting at 0 while i is strictly less than numeric n; return zero for an empty sequence.",
  tests:[[[0,3],0],[[3,2],6],[[-4,9],0],[[2.25,3],9],[[0.01,8],8],[[1000,1],1000]]},
 {id:"shift-remainder-js",language:"javascript",fields:["offset","length"],
  goal:"Return the JavaScript signed remainder of offset divided by positive length; do not normalize negative remainders.",
  tests:[[[17,5],2],[[-17,5],-2],[[0,5],0],[[3,5],3],[[-1,2],-1]]},
 {id:"weighted-squares-py",language:"python",fields:["n","weight"],
  goal:"Return the sum of weight times i squared for each i from 0 through n-1, for integer n from 0 to 1000.",
  tests:[[[0,5],0],[[1,7],0],[[4,2],28],[[6,-1],-55],[[9,3],612]]},
 {id:"discount-threshold-py",language:"python",fields:["amount","threshold","rate"],
  goal:"Apply the fractional discount rate only at or above the threshold. Return the final amount.",
  tests:[[[80,100,0.25],80],[[100,100,0.25],75],[[120,100,0.25],90],[[40,20,0.5],20],[[40,20,0],40]]},
 {id:"rate-balance-py",language:"python",fields:["balance","payment"],
  goal:"Subtract payment at most once without returning a negative balance. Payment and balance are nonnegative.",
  tests:[[[13,7],6],[[13,15],0],[[13,13],0],[[0,4],0],[[99,0],99]]},
];
const MAX_SOURCE=10000;

export function codingTasks(){
 return tasks.map(({tests,...item})=>({
  id:item.id,language:item.language,
  prompt:"Write a single synchronous "+item.language+" numeric function named solve("+item.fields.join(", ")+"). "+
   item.goal+" Use named numeric variables, arithmetic, and simple braced JS or indented Python control flow. "+
   "No imports, method calls, or I/O. Return only the source."
 }));
}

export function scoreCodingCandidates(candidates){
 if(!candidates||typeof candidates!=="object"||Array.isArray(candidates))throw Error("Expected an object keyed by task ID");
 if(Object.keys(candidates).some(key=>!tasks.some(task=>task.id===key)))throw Error("Unknown task ID");
 const results=tasks.map(task=>{
  const row={id:task.id,cases:task.tests.length,passed:0,status:"missing"};
  if(!Object.hasOwn(candidates,task.id))return row;
  const source=candidates[task.id];
  if(typeof source!=="string"||!source.trim()||source.length>MAX_SOURCE)return {...row,status:"invalid-source"};
  let program;
  try{
   const javascript=task.language==="javascript";
   if(javascript){
    const [top]=parse(source,{ecmaVersion:"latest",sourceType:"module"}).body;
    const fn=top?.type==="ExportNamedDeclaration"||top?.type==="ExportDefaultDeclaration"?top.declaration:top;
    if(fn?.id?.name!=="solve")return {...row,status:"wrong-entry"};
   }else if(!/^def solve\(/m.test(source))return {...row,status:"wrong-entry"};
   const translate=javascript?translateControlJavaScript:translatePython;
   program=compileLogic(translate({source,fields:task.fields}));
  }catch{return {...row,status:"outside-subset"};}
  for(const [inputs,expected] of task.tests){
   try{if(runLogic(program,inputs)===expected)row.passed++;}catch{}
  }
  return {...row,status:row.passed===row.cases?"pass":"wrong"};
 });
 return {scope:"Six authored numeric JavaScript/Python tasks scored in bounded Forge Logic; no model or live chat called.",tasksPassed:results.filter(row=>row.status==="pass").length,
  tasks:results.length,casesPassed:results.reduce((n,row)=>n+row.passed,0),cases:results.reduce((n,row)=>n+row.cases,0),results};
}
