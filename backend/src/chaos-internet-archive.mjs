// Fixed public bibliographic discovery. Never downloads books, executable files or private records.
const PREFIX="order100_archive:";
const AGENT=/^mc-(?:0[1-9]|[1-9][0-9]|100)$/;
const ID=/^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/;
const text=(v,n)=>typeof v==="string"?v.trim().slice(0,n):"";
export function archiveAssignment(batch){
 if(!Array.isArray(batch)||batch.length!==5)return null;
 const slot=batch[0]?.hour;
 if(!Number.isSafeInteger(slot)||slot<0)return null;
 return batch[Math.floor(slot/20)%5];
}
export function archiveRecords(payload){
 if(!Array.isArray(payload?.response?.docs))throw Error("invalid archive response");
 return payload.response.docs.slice(0,3).flatMap(d=>{
  if(!d||!ID.test(d.identifier||"")||d.mediatype!=="texts"||d["access-restricted-item"]===true||d["access-restricted-item"]==="true"||d["access-restricted-item"]===1)return [];
  const title=text(d.title,180);if(!title)return [];
  return [{id:d.identifier,title,url:"https://archive.org/details/"+d.identifier,creator:text(Array.isArray(d.creator)?d.creator[0]:d.creator,120),date:text(d.date,32),declaredRights:text(Array.isArray(d.licenseurl)?d.licenseurl[0]:d.licenseurl,200)||"unknown",kind:"bibliographic-reference-only"}];
 });
}
export async function discoverArchive(query,fetcher=globalThis.fetch){
 if(typeof query!=="string"||! /^[A-Za-z0-9][A-Za-z0-9 .-]{1,119}$/.test(query))throw Error("invalid archive query");
 const u=new URL("https://archive.org/advancedsearch.php");
 u.searchParams.set("q",'"'+query+'" AND mediatype:texts AND -access-restricted-item:true');
 for(const f of ["identifier","title","creator","date","licenseurl","mediatype","access-restricted-item"])u.searchParams.append("fl[]",f);
 u.searchParams.set("rows","3");u.searchParams.set("output","json");
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),7000);
 try{
  const res=await fetcher(u.href,{redirect:"error",signal:ctl.signal,headers:{accept:"application/json","user-agent":"KnightfallKnowledge/2.0 (https://ash-fall.com)"}});
  if(!res.ok)throw Object.assign(Error("archive HTTP error"),{status:res.status});
  if(!res.body)throw Error("empty archive response");
  const reader=res.body.getReader(),decoder=new TextDecoder();let size=0,s="";
  try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>32000){await reader.cancel();throw Error("archive response limit");}s+=decoder.decode(value,{stream:true});}return archiveRecords(JSON.parse(s+decoder.decode()));}finally{reader.releaseLock();}
 }finally{clearTimeout(timer);}
}
function parseSnapshot(row){
 try{
  const d=JSON.parse(row.value);
  if(!AGENT.test(d.agent)||row.key!==PREFIX+d.agent||!Number.isSafeInteger(d.slot)||!["complete","failed"].includes(d.status)||!Array.isArray(d.records))return null;
  const records=d.records.slice(0,3).flatMap(r=>ID.test(r?.id||"")&&text(r.title,180)?[{id:r.id,title:text(r.title,180),url:"https://archive.org/details/"+r.id,creator:text(r.creator,120),date:text(r.date,32),declaredRights:text(r.declaredRights,200)||"unknown",kind:"bibliographic-reference-only"}]:[]);
  return {agent:d.agent,slot:d.slot,status:d.status,query:text(d.query,120),at:text(d.at,40),error:text(d.error,60)||null,referenceAt:text(d.referenceAt,40)||text(d.at,40),referenceQuery:text(d.referenceQuery,120)||text(d.query,120),records};
 }catch{return null;}
}
export async function collectArchiveOutcome(a,fetcher=globalThis.fetch){
 try{return {key:a.key,query:a.query,status:"complete",records:await discoverArchive(a.query,fetcher),error:null};}
 catch(e){return {key:a.key,query:a.query,status:"failed",records:[],error:Number.isInteger(e?.status)&&e.status>=400&&e.status<=599?"http_"+e.status:e?.name==="AbortError"?"timeout":"source-unavailable"};}
}
export function normalizeArchiveOutcome(a,x){
 if(!a||!x||x.key!==a.key||x.query!==a.query||!["complete","failed"].includes(x.status)||!Array.isArray(x.records)||x.records.length>3)throw Error("Invalid archive assignment");
 if(x.status==="failed"){
  if(x.records.length||! /^(http_[45][0-9]{2}|timeout|source-unavailable)$/.test(x.error||""))throw Error("Invalid archive failure");
  return {key:a.key,query:a.query,status:"failed",records:[],error:x.error};
 }
 if(x.error!=null)throw Error("Unexpected archive error");
 const records=archiveRecords({response:{docs:x.records.map(r=>({identifier:r?.id,title:r?.title,creator:r?.creator,date:r?.date,licenseurl:r?.declaredRights,mediatype:"texts"}))}});
 if(records.length!==x.records.length)throw Error("Invalid archive record");
 return {key:a.key,query:a.query,status:"complete",records,error:null};
}
export async function collectArchiveSnapshot(env,a,fetcher=globalThis.fetch,remote=null){
 if(!a||!AGENT.test(a.key)||!Number.isSafeInteger(a.hour)||a.hour<0)return null;
 const key=PREFIX+a.key;
 const prior=await env.DB.prepare("SELECT key,value FROM site_settings WHERE key=?").bind(key).first();
 const previous=prior?parseSnapshot(prior):null;
 if(previous&&(previous.slot>a.hour||previous.slot===a.hour&&(previous.status==="complete"||remote?.status!=="complete")))return {status:"already-recorded",count:0};
 // Respect the existing fleet switch before network and again atomically at write time.
 const control=await env.DB.prepare("SELECT k.enabled,e.paused FROM chaos_knowledge_66_control k JOIN eye_chaos_controls e ON e.id=1 WHERE k.id=1").first();
 if(Number(control?.enabled)!==1||Number(control?.paused)!==0)return {status:"paused",count:0};
 const outcome=remote?normalizeArchiveOutcome(a,remote):await collectArchiveOutcome(a,fetcher);
 const d={agent:a.key,slot:a.hour,query:a.query,at:new Date().toISOString(),status:outcome.status,records:outcome.records,error:outcome.error};
 // Preserve last successful bibliography across outages without pretending it is fresh.
 if(outcome.status==="failed"&&previous?.records.length){d.records=previous.records;d.referenceAt=previous.referenceAt||previous.at;d.referenceQuery=previous.referenceQuery||previous.query;}
 else {d.referenceAt=d.at;d.referenceQuery=d.query;}
 const out=await env.DB.prepare("INSERT INTO site_settings(key,value,updated_at) SELECT ?,?,? WHERE EXISTS(SELECT 1 FROM chaos_knowledge_66_control k JOIN eye_chaos_controls e ON e.id=1 WHERE k.id=1 AND k.enabled=1 AND e.paused=0) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at WHERE site_settings.value=?").bind(key,JSON.stringify(d),d.at,prior?.value??"").run();
 return {status:Number(out.meta?.changes||0)===1?d.status:"not-recorded",count:d.records.length};
}
export async function archiveSnapshots(env){
 const rows=(await env.DB.prepare("SELECT key,value FROM site_settings WHERE key GLOB 'order100_archive:mc-*' ORDER BY updated_at DESC LIMIT 100").all()).results||[];
 return rows.map(parseSnapshot).filter(Boolean);
}
export async function archiveStatus(env){
 const rows=await archiveSnapshots(env);
 return {specialists:rows.length,successful:rows.filter(r=>r.status==="complete").length,failed:rows.filter(r=>r.status==="failed").length,referenceCount:rows.reduce((n,r)=>n+r.records.length,0),latest:rows.slice(0,5),mode:"public catalog metadata only; no training rights inferred"};
}
export async function cachedArchiveReferences(env,query){
 const term=text(query,120).toLowerCase();if(term.length<3)return [];
 const rows=await archiveSnapshots(env),seen=new Set(),out=[];
 for(const d of rows)for(const r of d.records){
  const topic=d.referenceQuery.toLowerCase(),title=r.title.toLowerCase();
  const tokens=term.match(/[a-z0-9]{4,}/g)||[];if(!(term.includes(topic)||topic.includes(term)||title.includes(term)||tokens.some(w=>topic.split(/[^a-z0-9]+/).includes(w)||title.split(/[^a-z0-9]+/).includes(w)))||seen.has(r.id))continue;
  seen.add(r.id);out.push({...r,topic:d.referenceQuery,agent:d.agent,retrievedAt:d.referenceAt});
  if(out.length===5)return out;
 }
 return out;
}
