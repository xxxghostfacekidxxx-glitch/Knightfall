// Fixed private service binding; never calls env.AI or a user-provided URL.
export async function standaloneChaosReply(env,question){
 if(typeof question!=="string"||!question.trim()||new TextEncoder().encode(question).length>140)throw new Error("Standalone preview accepts up to 140 UTF-8 bytes.");
 const binding=env.CHAOS_LOCAL;
 if(!binding||typeof binding.fetch!=="function")throw new Error("Knightfall local inference service is not configured.");
 const pin=env.CHAOS_LOCAL_CHECKPOINT_SHA256;
 if(typeof pin!=="string"||!/^[a-f0-9]{64}$/.test(pin))throw new Error("Standalone checkpoint is not pinned.");
 const response=await binding.fetch(new Request("https://chaos-local.internal/generate",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({prompt:question,checkpoint:pin})}));
 if(!response.ok)throw new Error("Standalone inference unavailable.");
 const data=await response.json();
 if(data.checkpoint!==pin||data.externalInference!==false||typeof data.response!=="string"||!data.response.trim()||data.response.length>2000)throw new Error("Invalid standalone inference response.");
 return {answer:data.response,method:"chaos-core-007",checkpoint:pin,experimental:true};
}
