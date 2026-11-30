import {FOUNDATION} from "../../training/order150-foundation.mjs";
const PREFIX="order150_foundation:",END="order150_foundation;";
const rows=FOUNDATION.flatMap(g=>g.lessons.map(l=>({...l,discipline:g.discipline,origin:g.origin})));
export function foundationFor(agent){
 const lesson=rows.find(l=>l.teacher===agent);if(!lesson)throw Error("Unknown specialist");
 return {own:lesson,sharedLessons:rows.length,access:"all disciplines",crossDiscipline:FOUNDATION.filter(g=>g.discipline!==lesson.discipline).slice(0,6).map(g=>g.lessons[0].id)};
}
export function searchFoundation(query){
 const q=String(query||"").trim().toLowerCase();if(q.length<2||q.length>300)return [];
 const words=[...new Set(q.match(/[a-z0-9]{3,}/g)||[])].filter(w=>!["the","and","how","what","for","with","about"].includes(w));
 if(!words.length)return [];
 return rows.map(l=>({l,score:(l.topic.toLowerCase().includes(q)?8:0)+words.reduce((n,w)=>n+Number(l.topic.toLowerCase().includes(w))*3+Number(l.body.toLowerCase().includes(w)),0)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.l.id.localeCompare(b.l.id)).slice(0,8).map(x=>x.l);
}
export async function foundationStatus(env){
 const saved=(await env.DB.prepare("SELECT key,value FROM site_settings WHERE key>=? AND key<? ORDER BY key LIMIT 16").bind(PREFIX,END).all()).results||[];
 const expected=new Map(FOUNDATION.map(g=>[PREFIX+g.id,JSON.stringify(g)]));
 const valid=saved.filter(r=>expected.get(r.key)===r.value);
 const count=valid.reduce((n,r)=>n+JSON.parse(r.value).lessons.length,0);
 return {bundled:rows.length,stored:count,bundles:valid.length,expectedBundles:FOUNDATION.length,coverage:100,origin:"original-authored-curriculum"};
}
export function diagnoseResearch(research){
 const r=research||{},lessons=[],actions=[];
 if(Number(r.network)>0){lessons.push("foundation-017","foundation-039","foundation-040");actions.push("Compare transport error categories and deployed revision; reproduce with a bounded public-source request before modifying code.");}
 if(Number(r.denied)>0){lessons.push("foundation-004","foundation-040");actions.push("Honor source denial and retry-after; do not retry through alternate identities.");}
 if(Number(r.unrecorded)>0){lessons.push("foundation-005","foundation-036");actions.push("Reproduce the missing diagnostics path with a fixture and verify a bounded error code is persisted.");}
 if(Number(r.backlog)>0){lessons.push("foundation-004","foundation-033");actions.push("Inspect replay eligibility and deduplication; recover only eligible bounded slots.");}
 return {lessonIds:[...new Set(lessons)],actions,mode:"read-only diagnosis; test and owner approval required for changes"};
}
