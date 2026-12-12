/* Only negotiate protected retry with an upgraded API and database. */
(function(root){
"use strict";
let capabilityPromise=null,capabilityUntil=0;
function probe(api){if(!capabilityPromise||Date.now()>=capabilityUntil){capabilityUntil=Date.now()+60000;capabilityPromise=Promise.resolve().then(()=>api("/api/messages/send-capabilities")).then(data=>{const supported=data?.keyed_send===true;capabilityUntil=Date.now()+(supported?300000:30000);return supported;}).catch(()=>{capabilityUntil=Date.now()+5000;return false;});}return capabilityPromise;}
const pendingSends=new Map();
async function send(api,path,payload){
 if(!root.crypto?.randomUUID||!await probe(api))return api(path,{method:"POST",body:JSON.stringify(payload)});
 const signature=path+"\n"+JSON.stringify(payload);
 let body=pendingSends.get(signature);
 if(!body){
  body=JSON.stringify({...payload,client_message_id:root.crypto.randomUUID()});
  pendingSends.set(signature,body);
  if(pendingSends.size>100)pendingSends.delete(pendingSends.keys().next().value);
 }
 try{
  const result=await api(path,{method:"POST",body});
  pendingSends.delete(signature);
  return result;
 }catch(error){
  if(error?.status&&error.status<500){pendingSends.delete(signature);throw error;}
  try{
   const result=await api(path,{method:"POST",body});
   pendingSends.delete(signature);
   return result;
  }catch(retryError){
   if(retryError?.status&&retryError.status<500)pendingSends.delete(signature);
   throw retryError;
  }
 }
}
root.ChaosphereSend=Object.freeze({send});
})(globalThis);
