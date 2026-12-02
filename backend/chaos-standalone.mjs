// Fixed first-party service bindings only. No hosted inference or user-selected URL.
import {chaosCalculate,chaosConvert,chaosWordCount} from "./chaos-utilities.mjs";
import {nativeReasoningReply} from "./chaos-native-reasoning.mjs";
import {researchReply} from "./chaos-local-research.mjs";
import {localModelReply} from "./miss-chaos-local-model.mjs";
const models=new Set(["chaos-core-007","chaos-core-008","chaos-core-009","chaos-core-010","chaos-core-011","chaos-core-012","chaos-core-013"]);
const pinned=v=>typeof v==="string"&&/^[a-f0-9]{64}$/.test(v);
class Unavailable extends Error {}
const transient=new Set([408,502,503,504]);
function configuration(env,backup=false){
 const binding=backup?env.CHAOS_LOCAL_BACKUP:env.CHAOS_LOCAL;
 if(!binding)return null;
 if(typeof binding.fetch!=="function")throw Error("Invalid standalone service binding.");
 const model=backup?env.CHAOS_LOCAL_BACKUP_MODEL:env.CHAOS_LOCAL_MODEL??"chaos-core-007";
 const pin=backup?env.CHAOS_LOCAL_BACKUP_CHECKPOINT_SHA256:env.CHAOS_LOCAL_CHECKPOINT_SHA256;
 const tokenpin=backup?env.CHAOS_LOCAL_BACKUP_TOKENIZER_SHA256:env.CHAOS_LOCAL_TOKENIZER_SHA256;
 if(!models.has(model))throw Error("Unknown standalone model.");
 if(!pinned(pin))throw Error("Standalone checkpoint is not pinned.");
 if(model!=="chaos-core-007"&&!pinned(tokenpin))throw Error("Standalone tokenizer is not pinned.");
 return {binding,model,pin,tokenpin,backup};
}
async function attempt(service,question){
 const {binding,model,pin,tokenpin,backup}=service;
 const payload={prompt:question,checkpoint:pin,...(model!=="chaos-core-007"?{tokenizer:tokenpin}:{})};
 const controller=new AbortController();let timer;
 try{
  const work=(async()=>{
   let response;
   try{response=await binding.fetch(new Request("https://chaos-local.internal/generate",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(payload),signal:controller.signal}));}
   catch{throw new Unavailable("Standalone inference transport unavailable.");}
   if(!response.ok){
    if(transient.has(response.status))throw new Unavailable("Standalone inference unavailable.");
    throw Error("Standalone inference rejected the request.");
   }
   // A corrupt or unauthenticated answer never triggers a fallback.
   const reader=response.body?.getReader();if(!reader)throw Error("Invalid standalone inference response.");
   const decoder=new TextDecoder("utf-8",{fatal:true});let text="",size=0;
   try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>16384){await reader.cancel();throw Error("Standalone response exceeds limit.");}text+=decoder.decode(value,{stream:true});}text+=decoder.decode();}
   finally{reader.releaseLock();}
   const data=JSON.parse(text);
   if(data?.checkpoint!==pin||data.externalInference!==false||typeof data.response!=="string"||!data.response.trim()||data.response.length>2000||(model!=="chaos-core-007"&&(data.model!==model||data.tokenizer!==tokenpin)))throw Error("Invalid standalone inference response.");
   return {answer:data.response,method:model,checkpoint:pin,experimental:true,fallback:backup,route:backup?"backup":"primary",externalInference:false};
  })();
  const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(new Unavailable("Standalone inference timed out."));},8000);});
  return await Promise.race([work,timeout]);
 }finally{clearTimeout(timer);}
}
// Deliberately non-generative: only explicit requests handled by existing local utilities.
// Never turn an arbitrary question into a fabricated answer.
function recovery(question){
 let m,result,answer;
 if((m=question.match(/^calculate\s*:\s*([0-9+*/().%\s-]+)$/i))){result=chaosCalculate({expression:m[1]});answer=result.expression+" = "+result.result;}
 else if((m=question.match(/^word count\s*:\s*([\s\S]+)$/i))){result=chaosWordCount({text:m[1]});answer=result.words+" words; "+result.characters+" characters; "+result.lines+" lines.";}
 else if((m=question.match(/^convert\s+(-?\d+(?:\.\d+)?)\s+([a-z0-9]+)\s+to\s+([a-z0-9]+)$/i))){result=chaosConvert({value:Number(m[1]),from:m[2].toLowerCase(),to:m[3].toLowerCase()});answer=result.value+" "+result.from+" = "+result.result+" "+result.to;}
 else if(/^recovery help$/i.test(question))answer="Local recovery commands: calculate: (2+3)*4; word count: text; convert 10 in to cm. For coding and evidence tools, select Independent Core separately.";
 else return null;
 return {answer:"[Local recovery; no neural inference] "+answer,method:"chaos-local-recovery",checkpoint:null,experimental:true,fallback:true,route:"recovery",externalInference:false};
}
export async function standaloneChaosReply(env,question){
 if(typeof question!=="string"||!question.trim())throw Error("Standalone preview requires a prompt.");
 const bytes=new TextEncoder().encode(question).length;
 if(bytes>896)throw Error("Standalone preview accepts at most 896 UTF-8 bytes.");
 const computed=nativeReasoningReply(question);if(computed)return computed;
 // Explicit public study-reference requests are not inference and never touch the service bindings.
 if(bytes<=140){const reference=researchReply(question);if(reference)return reference;}
 // Validate all configured routes before sending any prompt, even if primary is healthy.
 const primary=configuration(env),backup=configuration(env,true);
 if(primary&&backup&&primary.binding===backup.binding)throw Error("Standalone backup must use a separate binding.");
 const services=[primary,backup].filter(Boolean);
 const limit=services.length&&services.every(s=>s.model==="chaos-core-013")?896:140;
 if(bytes>limit)throw Error(`Standalone preview accepts up to ${limit} UTF-8 bytes for the configured routes.`);
 for(const service of [primary,backup]){
  if(!service)continue;
  try{return await attempt(service,question);}catch(error){if(!(error instanceof Unavailable))throw error;}
 }
 if(env.CHAOS_LOCAL_RECOVERY==="enabled"){
  const result=recovery(question);if(result)return result;
  const explicit=question.match(/^generate local\s*:\s*([\s\S]+)$/i);
  if(explicit){const r=localModelReply(explicit[1],66,"chaos-core-005");return {answer:"[Experimental bundled Core 005; unverified generation] "+(r.text||"[end of sequence]"),method:r.modelId,checkpoint:null,experimental:true,fallback:true,route:"bundled-original",externalInference:false};}
 }
 throw Error("Knightfall local inference service is unavailable. No external AI was called.");
}
