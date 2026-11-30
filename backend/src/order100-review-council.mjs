// Ten dedicated deterministic review roles. Not ten independent LLMs or factual corroborators.
// Persist compact, source-bound review records, never executable instructions or user data.
const PREFIX="order100_review:",END="order100_review;";
export const REVIEW_CAP=65000;
export const RESEARCH_CAPS=Object.freeze({knowledge:25000,software:25000,archive:15000});
export const REVIEWERS=Object.freeze([
 ["rv-01","Sentinel","Source identity"],["rv-02","Canon","Canonical URL"],["rv-03","Lexicon","Field completeness"],["rv-04","Compass","Topic relevance"],["rv-05","Covenant","Rights classification"],["rv-06","Cipher","Instruction and markup screening"],["rv-07","Chronicle","Retrieval provenance"],["rv-08","Index","Deduplication key"],["rv-09","Forge","Version and evidence scope"],["rv-10","Custodian","Memory disposition"]
].map(([id,name,role])=>Object.freeze({id,name,role})));
const str=(x,n)=>typeof x==="string"?x.trim().slice(0,n):"";
const agent=/^mc-(?:0[1-9]|[1-9][0-9]|100)$/;
const stop=new Set(["the","and","for","with","from","this","that","what","how","can","you","use","about","into","are"]);
const words=x=>new Set((String(x||"").toLowerCase().match(/[a-z0-9]{3,}/g)||[]).filter(w=>!stop.has(w)));
const unsafe=x=>/<\/?(?:script|iframe|object|system|assistant|tool)\b|ignore (?:all |any )?(?:previous|prior|above) instructions|[\u0000-\u0008\u000b\u000c\u000e-\u001f]/i.test(x);
const allowedLicenses=new Set(["MIT","Apache-2.0","BSD-2-Clause","BSD-3-Clause","ISC","0BSD","MPL-2.0","CC0-1.0","Unlicense"]);
export function reviewRecord(r){
 const source=str(r?.source,20),id=str(r?.id,210),title=str(r?.title,200),description=str(r?.description,300),query=str(r?.query,120),license=str(r?.license,200)||"unknown",version=str(r?.version,100)||"unknown",researcher=str(r?.agent,80),retrievedAt=str(r?.at,40);
 let canonical=null;
 if(source==="wikidata"&&/^Q[1-9][0-9]{0,14}$/.test(id))canonical="https://www.wikidata.org/wiki/"+id;
 if(source==="archive"&&/^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/.test(id))canonical="https://archive.org/details/"+id;
 const safePath=title.split("/").every(p=>p!=="."&&p!=="..");
 if(safePath&&source==="github"&&id==="github:"+title&&/^[-\w.]+\/[-\w.]+$/.test(title))canonical="https://github.com/"+title;
 if(safePath&&source==="gitlab"&&/^gitlab:[1-9][0-9]*$/.test(id)&&/^[-\w.]+(?:\/[-\w.]+)+$/.test(title))canonical="https://gitlab.com/"+title;
 if(safePath&&source==="npm"&&id==="npm:"+title&&/^(?:@[a-z0-9._-]+\/)?[a-z0-9._-]+$/.test(title))canonical="https://www.npmjs.com/package/"+encodeURIComponent(title).replace(/%2F/gi,"/");
 const q=words(query),relevance=[...words(title+" "+description)].some(w=>q.has(w));
 const rights=source==="wikidata"?license==="CC0-1.0":source==="archive"?false:allowedLicenses.has(license);
 const provenance=agent.test(researcher)||researcher==="manual-curation";
 const checks=[canonical?"pass":"fail",canonical&&r.url===canonical?"pass":"fail",title&&(source!=="wikidata"||description)?"pass":"fail",relevance?"pass":"warn",rights?"pass":"warn",unsafe([title,description,query,license,version].join(" "))?"fail":"pass",provenance&&Number.isFinite(Date.parse(retrievedAt))?"pass":"fail",canonical?"pass":"fail",source==="archive"||source==="wikidata"||version!=="unknown"?"pass":"warn"];
 const decision=checks.includes("fail")?"quarantined":checks.includes("warn")?"reference-only":"review-ready";
 // Review-ready is not human approval, license verification, or factual verification.
 checks.push(decision==="quarantined"?"fail":decision==="reference-only"?"warn":"pass");
 return {schema:"order100-review-v1",key:PREFIX+source+":"+id,source,id,title,description,query,license,version,researcher,retrievedAt,url:canonical,decision,checks:REVIEWERS.map((x,i)=>({id:x.id,result:checks[i]})),kind:"untrusted-public-metadata"};
}
const guard="EXISTS(SELECT 1 FROM chaos_knowledge_66_control k JOIN eye_chaos_controls e ON e.id=1 WHERE k.id=1 AND k.enabled=1 AND e.paused=0)";
const INSERT="INSERT OR IGNORE INTO site_settings(key,value,updated_at) SELECT ?,?,? WHERE "+guard;
const rows=x=>x?.results||[];
const sourceRange=(source)=>[PREFIX+source+":",PREFIX+source+";"];
export async function runReviewCouncil(env,now=new Date().toISOString()){
 const control=await env.DB.prepare("SELECT k.enabled,e.paused FROM chaos_knowledge_66_control k JOIN eye_chaos_controls e ON e.id=1 WHERE k.id=1").first();
 if(Number(control?.enabled)!==1||Number(control?.paused)!==0)return {status:"paused",reviewed:0};
 const [capacity,k,t,a,arch]=await Promise.all([
  env.DB.prepare("SELECT count(*) AS n FROM site_settings WHERE key>=? AND key<?").bind(PREFIX,END).first(),
  env.DB.prepare("SELECT 'wikidata' AS source,c.entity_id AS id,c.title,c.description,c.query,c.license,c.agent_key AS agent,c.retrieved_at AS at,c.source_url AS url FROM chaos_knowledge_candidates c WHERE NOT EXISTS(SELECT 1 FROM site_settings s WHERE s.key='order100_review:wikidata:'||c.entity_id) ORDER BY c.retrieved_at,c.entity_id LIMIT 15").all(),
  env.DB.prepare("SELECT t.source,t.tool_id AS id,t.title,t.query,t.declared_license AS license,t.version_hint AS version,t.agent_key AS agent,t.retrieved_at AS at,t.source_url AS url FROM chaos_knowledge_tools t WHERE NOT EXISTS(SELECT 1 FROM site_settings s WHERE s.key='order100_review:'||t.source||':'||t.tool_id) ORDER BY t.retrieved_at,t.tool_id LIMIT 15").all(),
  env.DB.prepare("SELECT 'archive' AS source,json_extract(j.value,'$.id') AS id,json_extract(j.value,'$.title') AS title,json_extract(j.value,'$.creator') AS description,COALESCE(json_extract(s.value,'$.referenceQuery'),json_extract(s.value,'$.query')) AS query,json_extract(j.value,'$.declaredRights') AS license,json_extract(s.value,'$.agent') AS agent,COALESCE(json_extract(s.value,'$.referenceAt'),json_extract(s.value,'$.at')) AS at,json_extract(j.value,'$.url') AS url FROM site_settings s JOIN json_each(CASE WHEN json_valid(s.value) THEN s.value ELSE '{}' END,'$.records') j WHERE s.key GLOB 'order100_archive:mc-*' AND NOT EXISTS(SELECT 1 FROM site_settings r WHERE r.key='order100_review:archive:'||json_extract(j.value,'$.id')) ORDER BY s.updated_at,j.key LIMIT 15").all(),
  env.DB.prepare("SELECT count(*) AS n FROM site_settings WHERE key>=? AND key<?").bind(...sourceRange("archive")).first()
 ]);
 let remaining=Math.max(0,REVIEW_CAP-Number(capacity?.n||0)),archiveRemaining=Math.max(0,RESEARCH_CAPS.archive-Number(arch?.n||0));
 const unique=new Map();
 for(const row of [...rows(k),...rows(t),...rows(a)]){
  const r=reviewRecord(row);
  if(!r.id||!["wikidata","github","gitlab","npm","archive"].includes(r.source)||unique.has(r.key)||remaining<=0)continue;
  if(r.source==="archive"){if(archiveRemaining<=0)continue;archiveRemaining--;}
  unique.set(r.key,r);remaining--;
 }
 const records=[...unique.values()];if(!records.length)return {status:"idle",reviewed:0};
 const result=await env.DB.batch(records.map(r=>env.DB.prepare(INSERT).bind(r.key,JSON.stringify(r),now)));
 return {status:"complete",reviewed:result.reduce((n,r)=>n+Number(r.meta?.changes||0),0),reviewers:REVIEWERS.length};
}
export async function reviewCouncilStatus(env){
 const r=await env.DB.prepare("SELECT json_extract(value,'$.decision') AS decision,count(*) AS n,sum(length(CAST(value AS BLOB))) AS bytes FROM site_settings WHERE key>=? AND key<? AND json_valid(value) GROUP BY 1").bind(PREFIX,END).all();
 return {reviewers:REVIEWERS,capacity:REVIEW_CAP,sourceCaps:RESEARCH_CAPS,records:rows(r).reduce((n,x)=>n+Number(x.n||0),0),payloadBytes:rows(r).reduce((n,x)=>n+Number(x.bytes||0),0),decisions:rows(r),mode:"Archive Council automatically admits screened CC0 public metadata; factual corroboration is separate; software approvals remain manual"};
}
export async function curatedReferences(env,query){
 const term=str(query,120).toLowerCase();if(term.length<3||/[%_\r\n]/.test(term))return [];
 const tokens=[...words(term)].slice(0,6);if(!tokens.length)return [];
 const r=await env.DB.prepare("SELECT value FROM site_settings s WHERE key>=? AND key<? AND json_valid(value) AND json_extract(value,'$.decision') IN ('review-ready','reference-only') AND NOT EXISTS(SELECT 1 FROM chaos_knowledge_candidates c WHERE c.entity_id=json_extract(s.value,'$.id') AND json_extract(s.value,'$.source')='wikidata' AND c.review_status='rejected') AND NOT EXISTS(SELECT 1 FROM chaos_knowledge_tools t WHERE t.tool_id=json_extract(s.value,'$.id') AND t.review_status='rejected') AND (instr(lower(json_extract(value,'$.title')),?)>0 OR instr(lower(json_extract(value,'$.query')),?)>0 OR instr(?,lower(json_extract(value,'$.query')))>0 OR "+tokens.map(()=>"(instr(lower(json_extract(value,'$.title')),?)>0 OR instr(lower(json_extract(value,'$.query')),?)>0)").join(" OR ")+") ORDER BY updated_at DESC,key LIMIT 32").bind(PREFIX,END,term,term,term,...tokens.flatMap(w=>[w,w])).all();
 return rows(r).flatMap(x=>{try{const v=JSON.parse(x.value);const checked=reviewRecord({source:v.source,id:v.id,title:v.title,description:v.description,query:v.query,license:v.license,version:v.version,agent:v.researcher,at:v.retrievedAt,url:v.url});const combined=words(checked.title+" "+checked.query);const relevance=tokens.filter(w=>combined.has(w)).length;return checked.decision==="quarantined"||!relevance?[]:[{source:checked.source,title:checked.title,url:checked.url,query:checked.query,license:checked.license,decision:checked.decision,retrievedAt:checked.retrievedAt,relevance}];}catch{return [];}}).sort((a,b)=>b.relevance-a.relevance||Number(b.decision==="review-ready")-Number(a.decision==="review-ready")||a.url.localeCompare(b.url)).slice(0,8);
}

export const KNOWLEDGE_AUTO_REVIEWER="archive-council-v1";
export function knowledgeDisposition(raw){
 const r=reviewRecord(raw);
 if(raw?.source!=="wikidata")return {decision:"not-knowledge",review:r};
 // Relevance is advisory for a shared multidisciplinary archive. All other checks must pass.
 // Reject altered/truncated input and scan the original fields, not merely the displayed prefix.
 const exact=raw.id===r.id&&raw.title===r.title&&raw.description===r.description&&raw.query===r.query&&raw.license===r.license&&raw.agent===r.researcher&&raw.at===r.retrievedAt;
 const safe=exact&&!unsafe([raw.title,raw.description,raw.query].join(" "))&&r.checks.slice(0,9).every((x,i)=>i===3||x.result==="pass");
 return {decision:safe?"approved":"rejected",review:r};
}
export async function admitKnowledge(env,now=new Date().toISOString(),limit=15){
 if(!Number.isInteger(limit)||limit<1||limit>50)throw Error("Invalid admission limit");
 const control=await env.DB.prepare("SELECT k.enabled,e.paused FROM chaos_knowledge_66_control k JOIN eye_chaos_controls e ON e.id=1 WHERE k.id=1").first();
 if(Number(control?.enabled)!==1||Number(control?.paused)!==0)return {status:"paused",approved:0,rejected:0,examined:0};
 const pending=rows(await env.DB.prepare("SELECT 'wikidata' AS source,entity_id AS id,title,description,query,license,agent_key AS agent,retrieved_at AS at,source_url AS url FROM chaos_knowledge_candidates WHERE review_status='pending' ORDER BY retrieved_at,entity_id LIMIT ?").bind(limit).all());
 if(!pending.length)return {status:"idle",approved:0,rejected:0,examined:0};
 const statements=[],decisions=[];
 for(const raw of pending){
  const {decision,review}=knowledgeDisposition(raw);if(decision==="not-knowledge")continue;
  // Persist the disposition on the original row only if the complete screened snapshot still matches.
  // Software tables are never written by this function. A previous human decision remains intact.
  const sql="UPDATE chaos_knowledge_candidates SET review_status=?,reviewed_by=?,reviewed_at=? WHERE review_status='pending' AND entity_id=? AND title=? AND description=? AND query=? AND license=? AND agent_key=? AND retrieved_at=? AND source_url=? AND "+guard;
  statements.push(env.DB.prepare(sql).bind(decision,KNOWLEDGE_AUTO_REVIEWER,now,raw.id,raw.title,raw.description,raw.query,raw.license,raw.agent,raw.at,raw.url));decisions.push(decision);
 }
 if(!statements.length)return {status:"idle",approved:0,rejected:0,examined:pending.length};
 const result=await env.DB.batch(statements);
 return {status:"complete",examined:pending.length,approved:result.reduce((n,r,i)=>n+Number(decisions[i]==="approved"&&r.meta?.changes===1),0),rejected:result.reduce((n,r,i)=>n+Number(decisions[i]==="rejected"&&r.meta?.changes===1),0)};
}
