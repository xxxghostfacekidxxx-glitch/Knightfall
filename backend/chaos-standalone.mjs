// Fixed private service binding; never calls env.AI or a user-provided URL.
export async function standaloneChaosReply(env,question){
 if(typeof question!=="string"||!question.trim()||new TextEncoder().encode(question).length>140)throw new Error("Standalone preview accepts up to 140 UTF-8 bytes.");
 const binding=env.CHAOS_LOCAL;
 if(!binding||typeof binding.fetch!=="function")throw new Error("Knightfall local inference service is not configured.");
 const pin=env.CHAOS_LOCAL_CHECKPOINT_SHA256;
 if(typeof pin!=="string"||!/^[a-f0-9]{64}$/.test(pin))throw new Error("Standalone checkpoint is not pinned.");
 const model=env.CHAOS_LOCAL_MODEL??"chaos-core-007";
 if(!["chaos-core-007","chaos-core-008","chaos-core-009"].includes(model))throw new Error("Unknown standalone model.");
 const tokenpin=env.CHAOS_LOCAL_TOKENIZER_SHA256;
 if(model!=="chaos-core-007"&&(typeof tokenpin!=="string"||!/^[a-f0-9]{64}$/.test(tokenpin)))throw new Error("Standalone tokenizer is not pinned.");
 const payload={prompt:question,checkpoint:pin,...(model!=="chaos-core-007"?{tokenizer:tokenpin}:{})};
 const response=await binding.fetch(new Request("https://chaos-local.internal/generate",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(payload)}));
 if(!response.ok)throw new Error("Standalone inference unavailable.");
 const data=await response.json();
 if(data.checkpoint!==pin||data.externalInference!==false||typeof data.response!=="string"||!data.response.trim()||data.response.length>2000||(model!=="chaos-core-007"&&(data.model!==model||data.tokenizer!==tokenpin)))throw new Error("Invalid standalone inference response.");
 return {answer:data.response,method:model,checkpoint:pin,experimental:true};
}
