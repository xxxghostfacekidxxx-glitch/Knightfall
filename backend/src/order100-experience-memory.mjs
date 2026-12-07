// Bounded episodic memory: task, approach, observed outcome and verifiable evidence.
// Retrieval is advisory context; only independently verified records are reusable lessons.
const keyPattern=/^mc-(?:0[1-9]|[1-9][0-9]|100)$/;
const clean=(v,n)=>String(v??"").replace(/[\u0000-\u001f\u007f]/g," ").trim().slice(0,n);
const aliases={programming:["coding","software","compiler","testing"],programmer:["coding","software","compiler"],software:["coding","programming","engineering"],code:["coding","programming","software"],developer:["coding","programming","software"],debugging:["testing","code","software"],algorithm:["coding","programming","logic"],algorithms:["coding","programming","logic"]};
const tokens=s=>{const out=new Set((String(s||"").toLowerCase().match(/[a-z0-9]{3,}/g)||[]).filter(x=>!["the","and","for","with","from","that","this","was","were","has","have"].includes(x)));for(const t of [...out])for(const alias of aliases[t]||[])out.add(alias);return out;};
export async function recordExperience(env,entry){
 if(!keyPattern.test(entry?.agentKey)||!entry?.eventKey||!/^[-a-z0-9:._]{8,180}$/i.test(entry.eventKey))return {recorded:0};
 const task=clean(entry.task,1200),approach=clean(entry.approach,1200),outcome=clean(entry.outcome,1200);
 if(!task||!approach||!outcome)return {recorded:0};
 // A caller flag alone is never proof. The only current promotion contract is the
 // independent teacher + learner oracle receipt emitted by coding practice.
 const proof=entry.evidence&&typeof entry.evidence==="object"?entry.evidence:{};
 const verified=entry.verified===true&&proof.verified===true&&proof.ownVerified===true&&proof.tests===7&&proof.passed===7&&keyPattern.test(proof.teacher||"")&&proof.teacher!==entry.agentKey&&typeof proof.course==="string"&&proof.course.length>0&&Number.isSafeInteger(proof.slot)&&proof.slot>=0;
 const quality=verified?Math.max(70,Math.min(100,Number.isSafeInteger(entry.quality)?entry.quality:80)):0;
 const evidence=JSON.stringify(entry.evidence??{}).slice(0,6000),createdAt=clean(entry.createdAt||new Date().toISOString(),40);
 const r=await env.DB.prepare("INSERT OR IGNORE INTO chaos_order100_experiences(agent_key,event_key,task_text,approach,outcome,evidence_json,verified,quality,created_at) SELECT ?,?,?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM chaos_knowledge_66_control k JOIN eye_chaos_controls e ON e.id=1 WHERE k.id=1 AND k.enabled=1 AND e.paused=0)").bind(entry.agentKey,clean(entry.eventKey,180),task,approach,outcome,evidence,Number(verified),quality,createdAt).run();
 await env.DB.prepare("DELETE FROM chaos_order100_experiences WHERE agent_key=? AND id NOT IN (SELECT id FROM chaos_order100_experiences WHERE agent_key=? ORDER BY created_at DESC,id DESC LIMIT 30)").bind(entry.agentKey,entry.agentKey).run();
 return {recorded:Number(r.meta?.changes||0),verified,quality};
}
export async function retrieveExperiences(env,agentKey,query,{limit=5}={}){
 if(!keyPattern.test(agentKey))throw Error("Unknown specialist");
 const rows=(await env.DB.prepare("SELECT task_text,approach,outcome,evidence_json,verified,quality,created_at FROM chaos_order100_experiences WHERE agent_key=? AND verified=1 ORDER BY quality DESC,created_at DESC LIMIT 30").bind(agentKey).all()).results||[];
 const q=tokens(query),ranked=rows.map(row=>{const body=row.task_text+" "+row.approach+" "+row.outcome,terms=tokens(body);let score=0;for(const t of q)if(terms.has(t))score++;return {...row,score};}).filter(x=>!q.size||x.score>0).sort((a,b)=>b.score-a.score||b.quality-a.quality||String(b.created_at).localeCompare(String(a.created_at))).slice(0,Math.max(1,Math.min(8,limit)));
 return ranked.map(({evidence_json,...row})=>{let evidence={};try{evidence=JSON.parse(evidence_json||"{}");}catch{}return {...row,evidence,reuse:"verified-experience; validate against the current task before applying"};});
}
export async function experienceMemoryStatus(env){
 const row=await env.DB.prepare("SELECT COUNT(*) AS total,SUM(verified) AS verified,COUNT(DISTINCT agent_key) AS specialists,MAX(created_at) AS latest FROM chaos_order100_experiences").first();
 return {total:Number(row?.total||0),verified:Number(row?.verified||0),specialists:Number(row?.specialists||0),latest:row?.latest||null,perSpecialistLimit:30,mode:"verified episodic retrieval; no neural weight updates"};
}
