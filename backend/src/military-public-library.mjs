import {collectArchiveOutcome,normalizeArchiveOutcome} from "./chaos-internet-archive.mjs";
const PREFIX="military_public:",END="military_public;",CAP=10000;
const topics=[
 ["military history","history"],["army correspondence","administration"],["military finance","finance"],["army education","education"],["army records management","administration"],["military transportation history","history"],["army leadership","leadership"],["military uniforms history","history"],["military chaplain history","history"],["army personnel administration","administration"],["military music history","history"],["army family readiness","wellbeing"]
];
const seeds=[
 ["army-publications","U.S. Army publications directory","https://www.army.mil/publications/","directory","Official Army publication index."],
 ["army-history","Army Center of Military History publications catalog","https://history.army.mil/Publications/Publications-Catalog/","history","Official historical books, monographs and pamphlets."],
 ["army-heritage","Army History and Heritage","https://history.army.mil/Publications/Publications-Catalog/Army-History-and-Heritage/","history","Public educational history."],
 ["army-logistics-history","United States Army Logistics, 1775–1992: An Anthology","https://history.army.mil/Publications/Publications-Catalog/United-States-Army-Logistics/","history","Historical anthology, not current operational guidance."],
 ["army-cmh-regulations","Army Center of Military History regulations","https://history.army.mil/Research/Army-Regulations/","administration","Official regulation directory."],
 ["army-writing","Army writing and correspondence resources (AR 25-50)","https://www.army.mil/cio","administration","Official correspondence and information management resources."],
 ["army-financial","Army Financial Readiness","https://www.armyresilience.army.mil/financial-readiness/","finance","Public financial education for soldiers and families."],
 ["army-rotc","Army ROTC document library","https://armyrotc.army.mil/document-library/","education","Official forms, policies and handbooks."],
 ["army-onboarding","HQDA onboarding resources","https://www.army.mil/hqdaonboarding","administration","Public civilian onboarding and education resources."],
 ["nara-declassified","National Archives military declassification reference","https://www.archives.gov/research/alic/reference/military/records-declassification.html","history","Official guide to declassified records; individual access varies."],
 ["nara-release","National Declassification Center release lists","https://www.archives.gov/declassification/ndc/release-lists","history","Official release lists; not all records digitized."],
 ["usace-history","Army Corps of Engineers history publications","https://www.usace.army.mil/About/History/Publications/","history","Official historical publications."]
].map(([id,title,url,category,note])=>({id,title,url,category,note,source:"official-public-index",rights:"public access link; reuse rights not inferred"}));
const blocked=/\b(?:classified|restricted|secret|confidential|cui|fouo|weapon|weapons|explosive|explosives|demolition|munition|munitions|sabotage|sniper|marksmanship|combat|tactics|tactical|interrogation|surveillance|intelligence operations|chemical warfare|biological warfare|nuclear warfare|unconventional warfare|improvised|booby trap|targeting|infiltration)\b/i;
const publicRights=/^https?:\/\/creativecommons\.org\/publicdomain\/(?:zero|mark)\/1\.0\/?$/i;
export function militaryAssignment(slot){if(!Number.isSafeInteger(slot)||slot<0||slot%4!==0)return null;const [query]=topics[Math.floor(slot/4)%topics.length];return {key:"military-public",query};}
export function militaryRecord(record,slot){
 const a=militaryAssignment(slot);if(!a||!record||!/^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/.test(record.id||"")||record.url!=="https://archive.org/details/"+record.id||!publicRights.test(record.declaredRights||""))return null;
 const title=String(record.title||"").trim().slice(0,180);if(!title||blocked.test(title+" "+record.id)||!/\b(?:army|military|soldier|soldiers|armed forces)\b/i.test(title))return null;
 const terms=a.query.split(" ").filter(w=>w!=="army"&&w!=="military");if(!terms.every(w=>title.toLowerCase().includes(w)))return null;
 return {id:record.id,title,url:record.url,category:topics[Math.floor(slot/4)%topics.length][1],source:"internet-archive",rights:"catalog-declared public domain or CC0; not independently verified",note:"Public bibliographic reference; no content ingested.",query:a.query,slot,declaredRights:record.declaredRights};
}
export async function collectMilitaryOutcome(slot,fetcher){const a=militaryAssignment(slot);return a?collectArchiveOutcome(a,fetcher):null;}
export function normalizeMilitaryOutcome(slot,outcome){const a=militaryAssignment(slot);if(!a)throw Error("Military collection not scheduled");return normalizeArchiveOutcome(a,outcome);}
export async function storeMilitaryLibrary(env,slot,remote=null,fetcher){
 const a=militaryAssignment(slot);if(!a)return {status:"not-due",added:0};
 const key="military_public_slot:"+slot;
 const ctl=await env.DB.prepare("SELECT k.enabled,e.paused,EXISTS(SELECT 1 FROM site_settings WHERE key=?) AS done FROM chaos_knowledge_66_control k JOIN eye_chaos_controls e ON e.id=1 WHERE k.id=1").bind(key).first();
 if(Number(ctl?.enabled)!==1||Number(ctl?.paused)!==0)return {status:"paused",added:0};
 if(Number(ctl.done)===1)return {status:"already-recorded",added:0};
 const outcome=remote?normalizeMilitaryOutcome(slot,remote):await collectMilitaryOutcome(slot,fetcher);
 if(outcome.status!=="complete")return {status:outcome.error,added:0};
 const count=await env.DB.prepare("SELECT count(*) AS n FROM site_settings WHERE key>=? AND key<?").bind(PREFIX,END).first();
 const records=outcome.records.map(r=>militaryRecord(r,slot)).filter(Boolean).slice(0,Math.max(0,CAP-Number(count?.n||0)));
 const now=new Date().toISOString(),sql="INSERT OR IGNORE INTO site_settings(key,value,updated_at) SELECT ?,?,? WHERE EXISTS(SELECT 1 FROM chaos_knowledge_66_control k JOIN eye_chaos_controls e ON e.id=1 WHERE k.id=1 AND k.enabled=1 AND e.paused=0)";
 const out=await env.DB.batch([...records.map(r=>env.DB.prepare(sql).bind(PREFIX+r.id,JSON.stringify({...r,retrievedAt:now}),now)),env.DB.prepare(sql).bind(key,"complete",now)]);
 return {status:"complete",added:out.slice(0,-1).reduce((n,r)=>n+Number(r.meta?.changes||0),0)};
}
export async function searchMilitaryLibrary(env,query="",offset=0){
 const term=String(query||"").trim().toLowerCase().slice(0,120);if(!Number.isSafeInteger(offset)||offset<0||offset>10000)throw Error("Invalid page");
 const matches=seeds.filter(r=>!term||[r.title,r.category,r.note].join(" ").toLowerCase().includes(term));
 const result=await env.DB.prepare("SELECT value FROM site_settings WHERE key>=? AND key<? AND json_valid(value) AND (?='' OR instr(lower(json_extract(value,'$.title')),?)>0 OR instr(lower(json_extract(value,'$.category')),?)>0) ORDER BY key LIMIT ? OFFSET ?").bind(PREFIX,END,term,term,term,21,Math.max(0,offset-matches.length)).all();
 const records=(result.results||[]).flatMap(x=>{try{const r=JSON.parse(x.value);const checked=militaryRecord({id:r.id,title:r.title,url:r.url,declaredRights:r.declaredRights},r.slot);return checked?[{...checked,retrievedAt:r.retrievedAt}]:[];}catch{return [];}});
 const combined=[...matches.slice(offset,offset+21),...records];return {items:combined.slice(0,20),hasMore:combined.length>20,offset,capacity:CAP,mode:"public reference catalog; not full-text or declassification verification"};
}
