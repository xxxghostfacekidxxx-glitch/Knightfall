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
const curatedDocuments=[
  [
    "cmh-study-guide",
    "Guide to the Study and Use of Military History",
    "https://history.army.mil/Publications/Publications-Catalog/Guide-to-the-Study-and-Use-of-Military-History/",
    "education",
    "Bibliographic essays, institutional history and methods of historical scholarship.",
    "U.S. Army Center of Military History",
    "CMH Pub 70-3",
    null,
    "Book"
  ],
  [
    "cmh-transportation-history",
    "Spearhead of Logistics: A History of the United States Army Transportation Corps",
    "https://history.army.mil/Publications/Publications-Catalog/Spearhead-of-Logistics/",
    "history",
    "Historical study of the Transportation Corps and its institutional development.",
    "U.S. Army Center of Military History",
    "CMH Pub 69-7-1",
    null,
    "Historical book"
  ],
  [
    "cmh-science-board",
    "The Army Science Board: A History of Army-Civilian Collaboration in Science",
    "https://history.army.mil/Publications/Publications-Catalog/The-Army-Science-Board/",
    "history",
    "History of institutional collaboration between scientists and the Army.",
    "U.S. Army Center of Military History",
    "CMH Pub 70-134-1",
    null,
    "Historical book"
  ],
  [
    "army-ig-writing",
    "DAIG Correspondence and Reports Guide",
    "https://ig.army.mil/IG-SCHOOL-RESOURCES/Resources-for-Correspondence-and-Reports/",
    "administration",
    "Official guide landing page for clear report writing and correspondence.",
    "Department of the Army Inspector General",
    null,
    "2025-08",
    "Guide"
  ],
  [
    "army-civilian-handbook",
    "New Army Civilian Professional Handbook",
    "https://civilians.army.mil/Home/NewArmyCivilian",
    "administration",
    "Official onboarding portal lists the civilian employee handbook and benefit guide.",
    "Army Civilian Career Management Activity",
    null,
    null,
    "Handbook landing page"
  ],
  [
    "army-civilian-recruiting-onboard",
    "USAREC Civilian Onboarding Guide",
    "https://recruiting.army.mil/usarec-onboarding/",
    "administration",
    "Employee orientation and administrative onboarding checklists.",
    "U.S. Army Recruiting Command",
    null,
    null,
    "Guide"
  ],
  [
    "army-leadership-development",
    "Interactive Leader Development Guide",
    "https://usacac.army.mil/Organizations/CAC-Transformation-Integration-Directorate/Center-for-the-Army-Profession-and-Leadership-CAPL/Developing-Leaders/Interactive-Leader-Development-Guide",
    "leadership",
    "Professional leadership education, feedback, mentorship and organizational development.",
    "U.S. Army Combined Arms Center",
    null,
    null,
    "Guide"
  ],
  [
    "naval-history-bibliography",
    "Publications by Naval History and Heritage Command and its Predecessors: A Bibliography",
    "https://www.history.navy.mil/research/library/bibliographies-and-research-guides/bibliographies/naval-history-and-heritage-command/publications-by-the-naval-history-and-heritage-command-and-its-predecessors-a-bibliography.html",
    "history",
    "Bibliographic record of official naval historical publications.",
    "Naval History and Heritage Command",
    null,
    null,
    "Bibliography"
  ],
  [
    "coast-guard-documents",
    "Coast Guard Historic Documents",
    "https://www.history.uscg.mil/Historic-Documents/",
    "history",
    "Historical documents and reports from the Coast Guard and predecessor agencies.",
    "U.S. Coast Guard Historian's Office",
    null,
    null,
    "Archive index"
  ],
  [
    "military-family-guides",
    "Military Family Readiness Policy: MilLife Guides",
    "https://www.militaryonesource.mil/programs/military-family-readiness-policy/millife-guides/",
    "wellbeing",
    "Guides to family support and readiness services.",
    "Military OneSource",
    null,
    null,
    "Guide collection"
  ],
  [
    "military-family-policy",
    "Military Family Readiness policy references",
    "https://www.militaryonesource.mil/leaders-service-providers/sp-l-moving/department-of-war-policies-moving/",
    "administration",
    "Official policy index includes the August 2021 military family readiness instruction.",
    "Military OneSource",
    "DoDI 1342.22",
    "2021-08-05",
    "Policy landing page"
  ],
  [
    "military-finance-guide",
    "Personal Money Management Resources",
    "https://www.militaryonesource.mil/leaders-service-providers/money-management/",
    "finance",
    "Financial education, counseling, and official policy references for service families.",
    "Military OneSource",
    null,
    null,
    "Resource guide"
  ],
  [
    "military-heat-illness",
    "Heat Illness Resources",
    "https://ph.health.mil/topics/discond/hipss/Pages/Heat-Illness-Resources.aspx",
    "public health",
    "Public health education and prevention resources for heat-related illness.",
    "Defense Centers for Public Health - Aberdeen",
    null,
    null,
    "Resource guide"
  ]
].map(([id,title,url,category,note,publisher,publicationId,edition,documentType])=>({id,title,url,category,note,publisher,publicationId,edition,documentType,source:'official-public-index',rights:'public access link; reuse rights not inferred',checkedOn:'2026-12-01'}));
curatedDocuments.push(...[["army-civilian-timeline","Army Civilian Professional Onboarding Timeline","https://civilians.army.mil/pdfs/First%20Year.pdf","administration","Official first-year employee orientation timeline.","Army Civilian Career Management Activity",null,null,"Timeline"],["army-civilian-sponsor","Army Civilian Onboarding Program: Sponsor's Guide","https://www.usainscom.army.mil/Portals/132/Files/G1%20Onboarding/Sponsor%20Guide%20to%20Onboarding.pdf?ver=hdG6D8Vi96uyRSprPwod5A%3D%3D","administration","Public employee sponsorship and onboarding guidance.","U.S. Army",null,null,"Guide"],["army-usarec-checklist","USAREC Civilian Onboarding Checklist","https://recruiting.army.mil/Portals/15/Documents/Forms%20and%20Pubs/Onboarding/1-USAREC_Onboarding_Checklist_Downloadable_17Jul23.pdf?ver=JQnKeqO-Vx2ju5HxBsEwdA%3D%3D","administration","Public civilian employee orientation checklist.","U.S. Army Recruiting Command",null,"2023-07-17","Checklist"]].map(([id,title,url,category,note,publisher,publicationId,edition,documentType])=>({id,title,url,category,note,publisher,publicationId,edition,documentType,source:'official-public-index',rights:'public access link; reuse rights not inferred',checkedOn:'2026-12-01'})));
seeds.push(...curatedDocuments.filter(r=>!seeds.some(s=>s.id===r.id||s.url===r.url)));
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
 const matches=seeds.filter(r=>!term||[r.title,r.category,r.note,r.publisher,r.publicationId,r.edition,r.documentType].join(" ").toLowerCase().includes(term));
 if(matches.length>offset+20)return {items:matches.slice(offset,offset+20),hasMore:true,offset,capacity:CAP,mode:"public reference catalog; not full-text or declassification verification"};
 const result=await env.DB.prepare("SELECT value FROM site_settings WHERE key>=? AND key<? AND json_valid(value) AND (?='' OR instr(lower(json_extract(value,'$.title')),?)>0 OR instr(lower(json_extract(value,'$.category')),?)>0) ORDER BY key LIMIT ? OFFSET ?").bind(PREFIX,END,term,term,term,21,Math.max(0,offset-matches.length)).all();
 const records=(result.results||[]).flatMap(x=>{try{const r=JSON.parse(x.value);const checked=militaryRecord({id:r.id,title:r.title,url:r.url,declaredRights:r.declaredRights},r.slot);return checked?[{...checked,retrievedAt:r.retrievedAt}]:[];}catch{return [];}});
 const combined=[...matches.slice(offset,offset+21),...records];return {items:combined.slice(0,20),hasMore:combined.length>20,offset,capacity:CAP,mode:"public reference catalog; not full-text or declassification verification"};
}
