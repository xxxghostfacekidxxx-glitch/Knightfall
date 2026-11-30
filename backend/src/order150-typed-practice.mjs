import {synthesizeData,validateDataSynthesisInput} from "../chaos-forge-data-synthesis.mjs";
import {emitDataSource} from "../chaos-forge-data-source.mjs";
import {runData,decompileData} from "../chaos-forge-data.mjs";
const PREFIX="order150_typed:",END="order150_typed;",COURSE="order150-typed-v1";
const equal=(a,b)=>JSON.stringify(a,(_,x)=>x&&typeof x==="object"&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x)===JSON.stringify(b,(_,x)=>x&&typeof x==="object"&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x);
export function typedExercise(index,slot){
 if(!Number.isInteger(index)||index<0||index>=100||!Number.isSafeInteger(slot)||slot<0)throw Error("Invalid typed assignment");
 const k=1+(index+slot)%97,kind=(index+Math.floor(slot/100))%6;
 let inputType,outputType,training,validation,oracle;
 if(kind===0){inputType="text";outputType="texts";training=[" A B A ","X X Y"," Z "+k+" Z "];validation=[""," a a b ","c d c"," A a A "];oracle=x=>[...new Set(x.trim()?x.trim().split(/\s+/):[])];}
 else if(kind===1){inputType="records";outputType="number";training=[[{score:k},{score:2}],[{score:-3},{score:9}],[{score:4},{score:4},{score:1}]];validation=[[],[{score:-2}],[{score:3},{score:-5}],[{score:1},{score:1}]];oracle=x=>x.reduce((n,r)=>n+r.score,0);}
 else if(kind===2){inputType="record";outputType="text";training=[{label:"  A ",score:k},{label:" B B ",score:2},{label:" C",score:3}];validation=[{label:"",score:0},{label:"  x Y ",score:4},{label:"z ",score:3},{label:"  ",score:2}];oracle=x=>x.label.trim();}
 else if(kind===3){inputType="records";outputType="records";training=[[{score:k+4,label:"a"},{score:-1,label:"b"}],[{score:4,label:"b"},{score:2,label:"a"}],[{score:3,label:"c"},{score:1,label:"b"},{score:2,label:"a"}]];validation=[[],[{score:1,label:"z"}],[{score:3,label:"a"},{score:1,label:"b"}],[{score:2,label:"a"},{score:2,label:"b"},{score:0,label:"c"}]];oracle=x=>x.slice().sort((a,b)=>a.score-b.score);}
 else if(kind===4){inputType="record";outputType="boolean";training=[{active:true,score:k},{active:false,score:1},{active:true,score:0}];validation=[{active:false,score:-1},{active:true,score:3},{active:false,score:0},{active:true,score:1}];oracle=x=>!x.active;}
 else{inputType="numbers";outputType="text";training=[[k,2],[3,4],[-3,0,1]];validation=[[],[0],[-1,-2],[7,7,2]];oracle=x=>String(x.reduce((n,v)=>n+v,0));}
 const examples=training.map(v=>({values:[v],expected:oracle(v)}));
 return {kind,inputType,outputType,examples,validation:validation.map(v=>({values:[v],expected:oracle(v)}))};
}
export function runTypedExercise(index,slot){
 const e=typedExercise(index,slot),r=synthesizeData({inputType:e.inputType,outputType:e.outputType,examples:e.examples,maxDepth:3,budget:128});
 const cases=[...e.examples,...e.validation],passed=cases.filter(c=>{try{return r.program&&equal(runData(r.program,c.values),c.expected);}catch{return false;}}).length;
 return {course:COURSE,agent:"mc-"+String(index+1).padStart(2,"0"),slot,kind:e.kind,program:r.program,passed,tests:cases.length,verified:passed===cases.length,checked:r.checked,visited:r.visited};
}
export async function runTypedPractice(env,slot){
 if(!Number.isSafeInteger(slot)||slot<0)throw Error("Invalid typed slot");
 const control=await env.DB.prepare("SELECT k.enabled,e.paused FROM chaos_knowledge_66_control k JOIN eye_chaos_controls e ON e.id=1 WHERE k.id=1").first();
 if(Number(control?.enabled)!==1||Number(control?.paused)!==0)return {status:"paused",recorded:0};
 const index=slot%100,key=PREFIX+"mc-"+String(index+1).padStart(2,"0"),old=await env.DB.prepare("SELECT value FROM site_settings WHERE key=?").bind(key).first();
 try{if(JSON.parse(old?.value||"null")?.slot>=slot)return {status:"already-attempted",recorded:0};}catch{}
 const receipt=runTypedExercise(index,slot),at=new Date().toISOString();
 const out=await env.DB.prepare("INSERT INTO site_settings(key,value,updated_at) SELECT ?,?,? WHERE EXISTS(SELECT 1 FROM chaos_knowledge_66_control k JOIN eye_chaos_controls e ON e.id=1 WHERE k.id=1 AND k.enabled=1 AND e.paused=0) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at WHERE site_settings.value=?").bind(key,JSON.stringify(receipt),at,old?.value??"").run();
 return {status:out.meta?.changes===1?"recorded":"not-recorded",recorded:Number(out.meta?.changes||0),verified:receipt.verified};
}
export async function typedPracticeStatus(env){
 const r=await env.DB.prepare("SELECT count(*) AS attempted,coalesce(sum(json_extract(value,'$.verified')=1),0) AS verified,coalesce(sum(json_extract(value,'$.passed')),0) AS passed,coalesce(sum(json_extract(value,'$.tests')),0) AS tests,max(json_extract(value,'$.slot')) AS lastSlot FROM site_settings WHERE key>=? AND key<? AND json_valid(value) AND json_extract(value,'$.course')=?").bind(PREFIX,END,COURSE).first();
 return r||null;
}

 // Only original, bounded course programs may be reused. Rebuild and independently recheck every receipt.
export function verifyTypedReceipt(row){
 try{
  const r=JSON.parse(row.value);
  if(r.course!==COURSE||!/^mc-(?:0[1-9]|[1-9][0-9]|100)$/.test(r.agent)||row.key!==PREFIX+r.agent||!Number.isSafeInteger(r.slot)||r.slot<0||Number(r.agent.slice(3))-1!==r.slot%100||!r.program||r.program.steps?.length>3||r.program.fields?.length!==1)return null;
  const e=typedExercise(Number(r.agent.slice(3))-1,r.slot),program=decompileData(r.program).program;
  if(r.kind!==e.kind||program.fields[0].type!==e.inputType)return null;
  const cases=[...e.examples,...e.validation];
  if(!cases.every(c=>equal(runData(program,c.values),c.expected)))return null;
  return {agent:r.agent,slot:r.slot,inputType:e.inputType,outputType:e.outputType,program};
 }catch{return null;}
}
export async function reuseTypedPractice(env,input){
 const {all,holdout,maxDepth}=validateDataSynthesisInput(input);
 if(!holdout.length)throw Error("Supply at least one independent holdout example to reuse fleet solutions.");
 const rows=(await env.DB.prepare("SELECT key,value FROM site_settings WHERE key>=? AND key<? AND json_valid(value) AND json_extract(value,'$.course')=? ORDER BY updated_at DESC,key LIMIT 100").bind(PREFIX,END,COURSE).all()).results||[];
 const unique=new Map();
 for(const row of rows){const r=verifyTypedReceipt(row);if(!r||r.inputType!==input.inputType||r.outputType!==input.outputType||r.program.steps.length>maxDepth)continue;const key=JSON.stringify(r.program);if(!unique.has(key))unique.set(key,r);}
 const candidates=[...unique.values()].slice(0,32),matches=candidates.filter(r=>all.every(c=>{try{return equal(runData(r.program,c.values),c.expected);}catch{return false;}}));
 const match=matches[0];
 if(!match)return {status:"no-memory-match",checked:candidates.length,matching:0,source:null,holdout:holdout.length,externalInference:false,notice:"No verified fleet program matched these examples. Use synthesize data for a fresh search."};
 return {status:matches.length>1?"memory-ambiguous":"memory-example-match",checked:candidates.length,matching:matches.length,source:emitDataSource(match.program),teacher:match.agent,trainingSlot:match.slot,holdout:holdout.length,externalInference:false,notice:"Revalidated on course cases and your examples. Other programs may also match; no proof of uniqueness, execution of generated source, automatic artifact, or deployment."};
}
