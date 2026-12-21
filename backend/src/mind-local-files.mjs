// Private originals supplied by Lord Vader; no external fetching or public object URLs.
export const MAX_MIND_FILE=10*1024*1024;
const origins=new Set(["https://ash-fall.com","https://www.ash-fall.com"]);
export function mindFileKey(owner,scope,id){
 if(!Number.isSafeInteger(Number(owner))||Number(owner)<1||!["research","military-curated","military-archive"].includes(scope)||! /^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/.test(id))return null;
 return "mind-of-madness/"+Number(owner)+"/"+scope+"/"+id+".pdf";
}
export async function handleMindFile(request,env,user,scope,id,respond){
 const key=mindFileKey(user.id,scope,id);if(!key)return respond({error:"Invalid document."},400);
 if(!env.VAULT)return respond({error:"Private document storage unavailable."},503);
 const origin=request.headers.get("origin");
 if(request.method==="GET"){
  const officialIds=new Set(["army-ig-writing","army-civilian-timeline","army-civilian-sponsor","army-usarec-checklist"]);
  const object=await env.VAULT.get(key)||(scope==="military-curated"&&officialIds.has(id)?await env.VAULT.get("mind-of-madness/official/military-curated/"+id+".pdf"):null);if(!object)return respond({error:"No local original has been imported for this record."},404);
  const headers=new Headers({"Content-Type":"application/pdf","Content-Disposition":'attachment; filename="'+id+'.pdf"',"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex, nofollow"});
  if(origins.has(origin)){headers.set("Access-Control-Allow-Origin",origin);headers.set("Access-Control-Allow-Credentials","true");headers.set("Vary","Origin");}
  return new Response(object.body,{headers});
 }
 if(request.method!=="POST")return respond({error:"Unsupported method."},405);
 if(!origins.has(origin)||request.headers.get("content-type")!=="application/pdf")return respond({error:"Same-site PDF upload required."},403);
 if(Number(request.headers.get("content-length"))>MAX_MIND_FILE)return respond({error:"PDF exceeds 10 MiB."},413);
 const reader=request.body?.getReader();if(!reader)return respond({error:"PDF required."},400);
 const parts=[];let size=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_MIND_FILE){await reader.cancel();return respond({error:"PDF exceeds 10 MiB."},413);}parts.push(value);}}finally{reader.releaseLock();}
 const bytes=new Uint8Array(size);let at=0;for(const p of parts){bytes.set(p,at);at+=p.length;}
 if(size<5||String.fromCharCode(...bytes.subarray(0,5))!=="%PDF-")return respond({error:"Invalid PDF signature."},400);
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join("");
 const stored=await env.VAULT.put(key,bytes,{httpMetadata:{contentType:"application/pdf"},customMetadata:{sha256:digest,importedAt:new Date().toISOString(),source:"owner-provided; rights declared by owner"},onlyIf:{etagDoesNotMatch:"*"}});
 if(!stored)return respond({error:"An original is already stored for this record."},409);
 return respond({stored:true,size,sha256:digest});
}
