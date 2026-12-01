// Shared archive references, not replicated model weights or independently corroborated facts.
const keyPattern=/^mc-(?:0[1-9]|[1-9][0-9]|100)$/;
export const SHARED_LESSON_LIMIT=2;
export const SHARED_LESSON_SQL="WITH recent AS MATERIALIZED (SELECT entity_id,agent_key,division,review_status,reviewed_at FROM chaos_knowledge_candidates WHERE review_status=\'approved\' ORDER BY retrieved_at DESC,entity_id DESC LIMIT 32) INSERT OR IGNORE INTO chaos_knowledge_lessons(learner_key,entity_id,teacher_key,received_at) SELECT ?,c.entity_id,c.agent_key,? FROM recent c WHERE c.review_status='approved' AND (c.agent_key LIKE 'mc-%' OR c.agent_key='manual-curation') AND c.agent_key<>? AND NOT EXISTS(SELECT 1 FROM chaos_knowledge_lessons l WHERE l.learner_key=? AND l.entity_id=c.entity_id) AND EXISTS(SELECT 1 FROM chaos_knowledge_66_control k JOIN eye_chaos_controls e ON e.id=1 WHERE k.id=1 AND k.enabled=1 AND e.paused=0) ORDER BY CASE WHEN c.division=? THEN 0 ELSE 1 END,c.reviewed_at DESC,c.entity_id LIMIT ?";
export function sharedLessonStatement(env,a,now){
 if(!keyPattern.test(a?.key)||typeof a.division!=="string"||a.division.length>120)throw Error("Invalid knowledge learner");
 return env.DB.prepare(SHARED_LESSON_SQL).bind(a.key,now,a.key,a.key,a.division,SHARED_LESSON_LIMIT);
}
export async function broadcastKnowledge(env,assignments,now=new Date().toISOString()){
 if(!Array.isArray(assignments)||assignments.length<1||assignments.length>10||new Set(assignments.map(a=>a?.key)).size!==assignments.length)throw Error("Provide 1–10 unique assigned specialists");
 const result=await env.DB.batch(assignments.map(a=>sharedLessonStatement(env,a,now)));
 return {learners:assignments.length,added:result.reduce((n,r)=>n+Number(r.meta?.changes||0),0)};
}
export async function sharedKnowledgeCoverage(env){
 const [library,links]=await Promise.all([
 env.DB.prepare("SELECT count(*) AS approved FROM chaos_knowledge_candidates WHERE review_status='approved' AND (agent_key LIKE 'mc-%' OR agent_key='manual-curation')").first(),
 env.DB.prepare("SELECT l.learner_key,count(*) AS n FROM chaos_knowledge_lessons l JOIN chaos_knowledge_candidates c ON c.entity_id=l.entity_id WHERE c.review_status='approved' AND (c.agent_key LIKE 'mc-%' OR c.agent_key='manual-curation') AND l.learner_key<>c.agent_key GROUP BY l.learner_key LIMIT 100").all()
 ]);
 const valid=(links.results||[]).filter(x=>keyPattern.test(x.learner_key)),byKey=new Map(valid.map(x=>[x.learner_key,Number(x.n||0)])),counts=Array.from({length:100},(_,i)=>byKey.get("mc-"+String(i+1).padStart(2,"0"))||0);
 return {approved:Number(library?.approved||0),learners:counts.filter(n=>n>0).length,links:counts.reduce((n,x)=>n+x,0),min:Math.min(...counts),max:Math.max(...counts),mode:"shared reference links; not demonstrated mastery"};
}
export async function specialistKnowledge(env,key){
 if(!keyPattern.test(key))throw Error("Unknown specialist");
 const r=await env.DB.prepare("WITH recent AS MATERIALIZED (SELECT entity_id,title,description,agent_key,reviewed_by,reviewed_at,review_status FROM chaos_knowledge_candidates WHERE review_status='approved' ORDER BY retrieved_at DESC,entity_id DESC LIMIT 32) SELECT c.entity_id,c.title,c.description,c.agent_key,c.reviewed_by,COALESCE(l.received_at,c.reviewed_at) AS received_at FROM recent c LEFT JOIN chaos_knowledge_lessons l ON l.learner_key=? AND l.entity_id=c.entity_id WHERE c.review_status='approved' AND c.agent_key<>? AND (c.agent_key LIKE 'mc-%' OR c.agent_key='manual-curation') ORDER BY c.reviewed_at DESC,c.entity_id LIMIT 8").bind(key,key).all();
 return (r.results||[]).filter(x=>/^Q[1-9][0-9]{0,14}$/.test(x.entity_id)).map(x=>({id:x.entity_id,title:String(x.title).slice(0,150),description:String(x.description).slice(0,300),teacher:x.agent_key,reviewer:x.reviewed_by??null,url:"https://www.wikidata.org/wiki/"+x.entity_id,receivedAt:x.received_at}));
}
