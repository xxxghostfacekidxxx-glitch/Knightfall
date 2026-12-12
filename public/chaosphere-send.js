/* Only negotiate protected retry with an upgraded API and database. */
(function(root){
"use strict";
let capabilityPromise=null,capabilityUntil=0;
function probe(api){if(!capabilityPromise||Date.now()>=capabilityUntil){capabilityUntil=Date.now()+60000;capabilityPromise=Promise.resolve().then(()=>api("/api/messages/send-capabilities")).then(data=>{const supported=data?.keyed_send===true;capabilityUntil=Date.now()+(supported?300000:30000);return supported;}).catch(()=>{capabilityUntil=Date.now()+5000;return false;});}return capabilityPromise;}
const pendingSends=new Map();
const storageKey="kf-chaosphere-pending-sends-v1";
function restorePendingSends(){
 try{
  const rows=JSON.parse(root.sessionStorage?.getItem(storageKey)||"[]");
  if(Array.isArray(rows))for(const row of rows.slice(-50)){
   if(!Array.isArray(row)||typeof row[0]!=="string"||row[0].length>=12000||typeof row[1]!=="string"||row[1].length>=100)continue;
   const expiresAt=Number(row[2]);
   if(Number.isFinite(expiresAt)&&expiresAt>Date.now())pendingSends.set(row[0],{body:row[1],expiresAt});
  }
 }catch{}
}
function persistPendingSends(){
 try{root.sessionStorage?.setItem(storageKey,JSON.stringify([...pendingSends.entries()].slice(-50).map(([signature,entry])=>[signature,entry.body,entry.expiresAt])));}catch{}
}
function releasePending(signature){pendingSends.delete(signature);persistPendingSends();}
restorePendingSends();
async function send(api,path,payload,scope=""){
 if(!root.crypto?.randomUUID||!await probe(api))return api(path,{method:"POST",body:JSON.stringify(payload)});
 const signature=String(scope)+"\n"+path+"\n"+JSON.stringify(payload);
 const existing=pendingSends.get(signature);
 let body=existing&&existing.expiresAt>Date.now()?existing.body:null;
 if(!body){
  body=JSON.stringify({...payload,client_message_id:root.crypto.randomUUID()});
  pendingSends.set(signature,{body,expiresAt:Date.now()+86400000});
  if(pendingSends.size>50)pendingSends.delete(pendingSends.keys().next().value);
  persistPendingSends();
 }
 try{
  const result=await api(path,{method:"POST",body});
  releasePending(signature);
  return result;
 }catch(error){
  if(error?.status&&error.status<500){releasePending(signature);throw error;}
  try{
   const result=await api(path,{method:"POST",body});
   releasePending(signature);
   return result;
  }catch(retryError){
   if(retryError?.status&&retryError.status<500)releasePending(signature);
   throw retryError;
  }
 }
}
root.ChaosphereSend=Object.freeze({send});
})(globalThis);
