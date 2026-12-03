import {codingTasks,scoreCodingCandidates} from "./chaos-coding-acceptance.mjs";

const tasks=new Map(codingTasks().map(task=>[task.id,task]));
const FENCE=String.fromCharCode(96).repeat(3);
const MAX_REPLY=2600;

export function scriptLabIntent(message) {
 if(typeof message!=="string"||!/^\s*script lab\s*(?::|$)/i.test(message))return null;
 const match=/^\s*script lab\s*:\s*([a-z0-9-]{1,40})\s*$/i.exec(message);
 return {task:match?tasks.get(match[1].toLowerCase())??null:null};
}

function envelope(response,stream,scriptCheck){
 if(!stream)return {response,scriptCheck};
 const encoder=new TextEncoder();
 return new ReadableStream({start(controller){
  controller.enqueue(encoder.encode("data: "+JSON.stringify({response})+"\n\ndata: [DONE]\n\n"));
  controller.close();
 }});
}

export async function runScriptLab({ai,model,intent,stream=false}) {
 const finish=(text,status,counts={})=>envelope(text,stream,{status,...counts,scope:"authored numeric drill"});
 const task=intent.task;
 if(!task)return finish("Choose a drill with `script drills`, then send `script lab: <id>`.","invalid-input");
 let raw;
 try{
  // Only the public task goes to the configured model. No chat history,
  // memory, account data, tools, test cases, or correct answers are passed.
  raw=(await ai.run(model,{
   messages:[{role:"system",content:"Return exactly one function as source. No prose, imports, tools, disk, network, or external calls. Use only named numeric variables and ordinary numeric control flow."},
             {role:"user",content:task.prompt}],
   temperature:0.1,max_tokens:450
  }))?.response;
 }catch{return finish("The model did not return a draft. Nothing was scored or published.","unavailable");}
 if(typeof raw!=="string"||!raw.trim()||raw.length>MAX_REPLY)
  return finish("The model did not produce a usable draft within the limit.","invalid-source");
 let source=raw.trim();
 const wrapped=new RegExp("^"+FENCE+"(?:javascript|js|python|py)?\\r?\\n([\\s\\S]+)\\r?\\n"+FENCE+"$","i").exec(source);
 if(wrapped)source=wrapped[1].trim();
 if(source.includes(FENCE)||/[^\x09\x0A\x0D\x20-\x7E]/.test(source))
  return finish("The model did not return one plain function. No code was released.","invalid-source");
 const checked=scoreCodingCandidates({[task.id]:source}).results.find(row=>row.id===task.id);
 const counts={passed:checked.passed,cases:checked.cases};
 if(checked.status!=="pass")return finish(
  "Draft withheld: "+checked.passed+"/"+checked.cases+" checks passed ("+checked.status+"). "+
  "This tests a bounded numeric subset; nothing was run natively or deployed.",checked.status,counts);
 return finish("Checked "+task.id+": "+checked.passed+"/"+checked.cases+" cases passed. "+
  "This covers the drill, not all valid inputs. Nothing was run natively or deployed.\n\n"+
  FENCE+task.language+"\n"+source+"\n"+FENCE,"pass",counts);
}
