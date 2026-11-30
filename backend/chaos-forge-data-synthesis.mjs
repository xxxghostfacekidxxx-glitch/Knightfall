// Example-guided search over a finite, typed unary pipeline grammar.
// Reports ambiguity instead of treating matching examples as a proof of intent.
import {compileData,runData,verifyData,emitDataModule} from "./chaos-forge-data.mjs";
import {emitDataSource} from "./chaos-forge-data-source.mjs";
const grammar={
 text:[["trim","text"],["lower","text"],["upper","text"],["words","texts"],["length","number"],["parseNumber","number"]],
 texts:[["uniqueTexts","texts"],["reverseTexts","texts"],["countTexts","number"],["join","text"," "],["join","text",","]],
 numbers:[["filterPositive","numbers"],["uniqueNumbers","numbers"],["sort","numbers"],["sum","number"],["mean","number"],["countNumbers","number"]],
 number:[["toText","text"],["negNumber","number"]],
 record:[["recordKeys","texts"]],
 records:[["countRecords","number"]],
 boolean:[["notBoolean","boolean"]]
};
const probes={text:[" A b A ","Hello WORLD","", "2.5","one two one"],texts:[["b","a","b"],[],["a","b"],["","x"]],numbers:[[3,-2,3,1],[],[-1,-2],[4,1,2]],number:[0,-2,3.5],boolean:[true,false],record:[{b:2,a:"x"},{}],records:[[],[{value:2,label:"x"},{value:1,label:"y"}]]};
const comparable=v=>JSON.stringify(v,(_,x)=>x&&typeof x==="object"&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x);
const eq=(a,b)=>comparable(a)===comparable(b);
export function validateDataSynthesisInput(input){
 if(!input||!Object.hasOwn(grammar,input.inputType)||!Object.hasOwn(grammar,input.outputType)||!Array.isArray(input.examples)||input.examples.length<3||input.examples.length>8||!Array.isArray(input.holdout??[])||(input.holdout??[]).length>8)throw Error("Provide input/output types, 3–8 examples and optional independent holdout.");
 const examples=input.examples,holdout=input.holdout??[],all=[...examples,...holdout];
 if(all.some(e=>!e||!Array.isArray(e.values)||e.values.length!==1||!Object.hasOwn(e,"expected")))throw Error("One input and expected output per example required.");
 if(new Set(examples.map(e=>JSON.stringify(e.values))).size<3)throw Error("Three distinct examples required.");
 if(holdout.some(e=>examples.some(x=>eq(x.values,e.values))))throw Error("Holdout inputs must be distinct from training examples.");
 const maxDepth=input.maxDepth??3,budget=input.budget??256;
 if(!Number.isInteger(maxDepth)||maxDepth<1||maxDepth>4||!Number.isInteger(budget)||budget<1||budget>512)throw Error("Depth 1–4 and budget 1–512 required.");
 const fields=[{name:"value",type:input.inputType}];
 // Validate input types even for a no-match search.
 const identity=compileData({fields,steps:[],result:"value"});
 const outputIdentity=compileData({fields:[{name:"value",type:input.outputType}],steps:[],result:"value"});
 for(const e of all){runData(identity,e.values);runData(outputIdentity,[e.expected]);}
 return {examples,holdout,all,maxDepth,budget,fields};
}
export function synthesizeData(input){
 const {examples,holdout,all,maxDepth,budget,fields}=validateDataSynthesisInput(input);
 // Infer only common, consistently typed keys from the training inputs; never inspect holdout answers.
 const records=input.inputType==="record"?examples.map(e=>e.values[0]):input.inputType==="records"?examples.flatMap(e=>e.values[0]):[];
 const columns=records.length?Object.keys(records[0]).sort().filter(k=>records.every(r=>Object.hasOwn(r,k)&&typeof r[k]===typeof records[0][k])).slice(0,4):[];
 const edges={...grammar,record:[...grammar.record],records:[...grammar.records]};
 for(const k of columns){const type=typeof records[0][k];if(type==="number"){edges.record.push(["getNumber","number",k]);edges.records.push(["columnNumbers","numbers",k],["sortRecordsNumber","records",k]);}else if(type==="string"){edges.record.push(["getText","text",k]);edges.records.push(["columnTexts","texts",k]);}else if(type==="boolean")edges.record.push(["getBoolean","boolean",k]);}
 let visited=0,checked=0,pruned=0,queue=[{type:input.inputType,steps:[],last:"value"}],matches=[],fitCount=0;
 while(queue.length&&checked<budget&&visited<4096){
  visited++;
  const node=queue.shift(),spec={fields,steps:node.steps,result:node.last};
  if(node.type===input.outputType){
   checked++;let program;
   try{program=compileData(spec);if(examples.every(e=>eq(runData(program,e.values),e.expected))){fitCount++;if(holdout.every(e=>eq(runData(program,e.values),e.expected)))matches.push({program,spec});}}catch{pruned++;}
  }
  if(node.steps.length<maxDepth)for(const [op,type,extra] of edges[node.type]){const name="step_"+(node.steps.length+1);queue.push({type,last:name,steps:[...node.steps,{name,op,args:[{ref:node.last},...(extra===undefined?[]:[extra])]}]});}
 }
 const chosen=matches[0],alternate=matches.slice(1,24);let counterexample=null;
 if(chosen)for(const v of probes[input.inputType]){if(all.some(e=>eq(e.values,[v])))continue;let expected;try{expected=runData(chosen.program,[v]);}catch{continue;}for(const a of alternate){try{const other=runData(a.program,[v]);if(!eq(expected,other)){counterexample={values:[v],candidate:expected,alternative:other};break;}}catch{}}if(counterexample)break;}
 const exhausted=queue.length===0;
 return {checked,visited,pruned,fitCount,matching:matches.length,exhausted,holdout:holdout.length,status:!chosen?(exhausted?"no-match-in-grammar":"no-match-in-budget"):matches.length>1?"ambiguous":exhausted?"single-match-in-grammar":"budget-limited-match",source:chosen?emitDataSource(chosen.program):null,program:chosen?.program??null,counterexample,externalInference:false,notice:"Finite unary grammar only. Matching examples are not a proof of general correctness. Ambiguous or budget-limited candidates are not approved builds."};
}
