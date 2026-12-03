import {codingTasks,scoreCodingCandidates} from "./chaos-coding-acceptance.mjs";
import {translateControlJavaScript} from "./chaos-forge-javascript-control.mjs";
import {translatePython} from "./chaos-forge-python.mjs";
import {compileLogic,runLogic} from "./chaos-forge-logic.mjs";

const MAX_TEXT=3000;
const tasks=codingTasks();
const byId=new Map(tasks.map(task=>[task.id,task]));
const names=/^[a-z][a-z0-9_]{0,23}$/;
const finite=value=>typeof value==="number"&&Number.isFinite(value);
const record=value=>value!==null&&typeof value==="object"&&!Array.isArray(value);

function reply(answer,status){
 return {answer,status,method:"bounded-script-check-v1",route:"script-check",
         externalInference:false,neuralGeneration:false};
}

function checkNumeric(text){
 let spec;
 try{
  spec=JSON.parse(text);
  if(!record(spec)||Object.keys(spec).length!==4||
     !["javascript","python"].includes(spec.language)||
     typeof spec.source!=="string"||!spec.source.trim()||spec.source.length>2400||
     !Array.isArray(spec.fields)||spec.fields.length<1||spec.fields.length>12||
     !spec.fields.every(n=>typeof n==="string"&&names.test(n))||
     new Set(spec.fields).size!==spec.fields.length||
     !Array.isArray(spec.examples)||spec.examples.length<3||spec.examples.length>12)throw Error();
  const distinct=new Set();
  for(const row of spec.examples){
   if(!record(row)||Object.keys(row).length!==2||
      !Array.isArray(row.values)||row.values.length!==spec.fields.length||
      !row.values.every(finite)||!finite(row.expected))throw Error();
   const key=JSON.stringify(row.values);
   if(distinct.has(key))throw Error();
   distinct.add(key);
  }
 }catch{return reply("Use JSON with language, source, fields, and 3–12 distinct examples. Each example needs numeric values and expected.","invalid-input");}
 let program;
 try{
  const translate=spec.language==="python"?translatePython:translateControlJavaScript;
  program=compileLogic(translate(spec));
 }catch{return reply("Could not check this source in the numeric Forge subset. Use one numeric function with no imports, I/O or external calls.","outside-subset");}
 const checks=spec.examples.map(({values,expected})=>{
  try{
   const actual=runLogic(program,values);
   return {status:actual===expected?"pass":"wrong",actual,expected};
  }catch{return {status:"runtime-limit",expected};}
 });
 const failed=checks.findIndex(row=>row.status!=="pass");
 const passed=checks.filter(row=>row.status==="pass").length;
 const first=checks[failed];
 const diagnostic=failed<0?"":first.status==="wrong"?
  " First mismatch at example "+(failed+1)+": expected "+first.expected+", got "+first.actual+".":
  " Example "+(failed+1)+" exceeded a runtime limit or produced a nonfinite value.";
 return reply(passed+"/"+checks.length+" examples passed in the bounded Forge interpreter."+diagnostic+
  " No native code was run, and nothing was deployed.",failed<0?"pass":first.status);
}

export function scriptCheckReply(message){
 if(typeof message!=="string")return null;
 const text=message.trim();
 if(/^script drills[?!.]?$/i.test(text))return reply(
  "Scripting drills: "+tasks.map(task=>task.id).join(", ")+
  ". Use `script drill: <id>` for a prompt or `grade script: <id>` followed by a new line and its source.","catalog");
 const drill=/^script drill\s*:\s*([a-z0-9-]{1,40})$/i.exec(text);
 if(drill){
  const task=byId.get(drill[1].toLowerCase());
  return task?reply(task.prompt+"\n\nTo check a reply, paste it unedited after `grade script: "+task.id+
   "` on the next line.","prompt"):reply("Unknown drill. Type `script drills`.","invalid-input");
 }
 const prefix=/^(grade script|check numeric script)\s*:/i.exec(text);
 if(!prefix)return null;
 if(text.length>MAX_TEXT)return reply("Keep the complete request under "+MAX_TEXT+" characters.","invalid-input");
 const body=text.slice(prefix[0].length).trim();
 if(prefix[1].toLowerCase()==="check numeric script")return checkNumeric(body);
 const submission=/^([a-z0-9-]{1,40})\r?\n([\s\S]+)$/i.exec(body);
 if(!submission||!byId.has(submission[1].toLowerCase()))return reply(
  "Use `grade script: <id>` and paste the source on a new line. Type `script drills` for IDs.","invalid-input");
 const task=byId.get(submission[1].toLowerCase());
 let source=submission[2].trim();
 const fence=/^```(?:javascript|js|python|py)?\r?\n([\s\S]+)\r?\n```$/i.exec(source);
 if(fence)source=fence[1];
 const row=scoreCodingCandidates({[task.id]:source}).results.find(result=>result.id===task.id);
 return reply(task.id+": "+row.passed+"/"+row.cases+" checks passed ("+row.status+"). "+
  "This scores only the submitted function against the public drill. No native code was run.",row.status);
}
