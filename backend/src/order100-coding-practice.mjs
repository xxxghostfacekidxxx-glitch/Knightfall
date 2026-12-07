import {compositionEvidence} from "./order150-composition-practice.mjs";
import {practicePeer,exerciseFor,COURSE_VERSION,verifiedCompositionLessons} from "../order100-code-curriculum.mjs";
import {learnPrograms,validateProgram,verifyProgram,emptyPrior} from "../order100-code-synthesis.mjs";
import {recordExperience} from "./order100-experience-memory.mjs";
// Verified coding outcomes become retrievable episodes; failures remain unverified.
export async function recordCodingPractice(env,a){
 const key=String(a.key||"");if(!/^mc-(?:0[1-9]|[1-9][0-9]|100)$/.test(key)||!Number.isSafeInteger(a.hour)||a.hour<0)throw Error("Invalid practice assignment");
 // A course round rotates each specialist through 99 peers; no dependency on source collection.
 const rows=(await env.DB.prepare("SELECT learner_key AS agent_key,teacher_key,first_slot AS slot,receipt_json FROM chaos_coding_peer_history WHERE course=? AND learner_key=? AND first_slot<? ORDER BY first_slot DESC,teacher_key LIMIT 99").bind(COURSE_VERSION,key,a.hour).all().catch(()=>({results:[]}))).results||[];
 const history=rows.map(validReceipt).filter(r=>r&&r.learner===key&&r.slot<a.hour);
 const result=practicePeer(Number(key.slice(3))-1,Math.floor(a.hour/20),history.map(r=>r.program));
 const row={course:COURSE_VERSION,slot:a.hour,...result},stamp=new Date().toISOString();
 const r=await env.DB.prepare("INSERT INTO chaos_coding_practice(agent_key,course,slot,teacher_key,verified,receipt_json,updated_at) SELECT ?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM chaos_knowledge_66_control k JOIN eye_chaos_controls e ON e.id=1 WHERE k.id=1 AND k.enabled=1 AND e.paused=0) ON CONFLICT(agent_key,course) DO UPDATE SET slot=excluded.slot,teacher_key=excluded.teacher_key,verified=excluded.verified,receipt_json=excluded.receipt_json,updated_at=excluded.updated_at WHERE excluded.slot>chaos_coding_practice.slot").bind(key,COURSE_VERSION,a.hour,result.teacher,Number(result.verified),JSON.stringify(row),stamp).run();
 let taught=0;
 if(result.verified){const h=await env.DB.prepare("INSERT OR IGNORE INTO chaos_coding_peer_history(course,learner_key,teacher_key,first_slot,receipt_json,learned_at) SELECT ?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM chaos_knowledge_66_control k JOIN eye_chaos_controls e ON e.id=1 WHERE k.id=1 AND k.enabled=1 AND e.paused=0)").bind(COURSE_VERSION,key,result.teacher,a.hour,JSON.stringify(row),stamp).run();taught=Number(h.meta?.changes||0);}
 const experience=await recordExperience(env,{agentKey:key,eventKey:"coding:"+COURSE_VERSION+":"+key+":"+a.hour,task:"Complete assigned peer coding exercise and independent specialist validation",approach:"Use rotating peer curriculum and validate generated programs against teacher and learner oracle cases",outcome:result.verified?"All seven validation cases passed for both peer and learner exercises.":"Coding exercise did not pass every required validation case.",verified:result.verified,quality:result.verified?95:0,createdAt:stamp,evidence:{teacher:result.teacher,tests:result.tests,passed:result.passed,ownVerified:result.ownVerified,verified:result.verified,course:COURSE_VERSION,slot:a.hour}}).catch(()=>({recorded:0,unavailable:true}));
 return {recorded:Number(r.meta?.changes||0),verified:result.verified,taught,experience};
}
export async function backfillCodingPracticeExperiences(env,{limit=100}={}){
 const cap=Math.max(1,Math.min(250,Number.isSafeInteger(limit)?limit:100));
 const rows=(await env.DB.prepare("SELECT p.agent_key,p.course,p.slot,p.teacher_key,p.receipt_json FROM chaos_coding_practice p WHERE p.course=? AND p.verified=1 AND NOT EXISTS(SELECT 1 FROM chaos_order100_experiences e WHERE e.event_key='coding:'||p.course||':'||p.agent_key||':'||p.slot) ORDER BY p.updated_at ASC,p.agent_key LIMIT ?").bind(COURSE_VERSION,cap).all()).results||[];
 let recorded=0,verified=0,failed=0;
 for(const row of rows){
  const receipt=validReceipt({agent_key:row.agent_key,teacher_key:row.teacher_key,first_slot:row.slot,receipt_json:row.receipt_json});
  if(!receipt){failed++;continue;}
  try{
   const result=await recordExperience(env,{agentKey:row.agent_key,eventKey:"coding:"+row.course+":"+row.agent_key+":"+row.slot,task:"Complete assigned peer coding exercise and independent specialist validation",approach:"Use rotating peer curriculum and validate generated programs against teacher and learner oracle cases",outcome:"All seven validation cases passed for both peer and learner exercises.",verified:true,quality:95,createdAt:new Date().toISOString(),evidence:{teacher:receipt.teacher,tests:receipt.tests,passed:receipt.passed,ownVerified:receipt.ownVerified,verified:receipt.verified,course:receipt.course,slot:receipt.slot}});
   recorded+=Number(result.recorded||0);verified+=Number(result.verified===true);
  }catch{failed++;}
 }
 return {scanned:rows.length,recorded,verified,failed};
}

function validReceipt(row){
 try{const r=JSON.parse(row.receipt_json);if(r.course!==COURSE_VERSION||r.learner!==row.agent_key||r.teacher!==row.teacher_key||r.teacher===r.learner||r.slot!==row.slot||!r.verified||!r.ownVerified||r.tests!==7||r.passed!==r.tests)return null;
 if(!/^mc-(?:0[1-9]|[1-9][0-9]|100)$/.test(r.learner)||!/^mc-(?:0[1-9]|[1-9][0-9]|100)$/.test(r.teacher))return null;
 const own=exerciseFor(Number(r.learner.slice(3))-1),teacher=exerciseFor(Number(r.teacher.slice(3))-1),program=validateProgram(r.program),ownProgram=validateProgram(r.ownProgram);
 if(!verifyProgram(program,teacher.validation).every(x=>x.passed)||!verifyProgram(ownProgram,own.validation).every(x=>x.passed))return null;
 return {...r,program,ownProgram};}catch{return null;}
}
async function computeCodingKnowledge(env){
 // Read independent evidence queries concurrently. Prefer recent distinct programs
 // and round-robin learner ranks so a capped sample does not freeze on early receipts.
 const [latest,history,counts,advanced]=await Promise.all([
  env.DB.prepare("SELECT agent_key,teacher_key,slot,receipt_json FROM chaos_coding_practice WHERE course=? AND verified=1 ORDER BY agent_key LIMIT 100").bind(COURSE_VERSION).all(),
  env.DB.prepare("SELECT p.agent_key, (SELECT json_group_array(json_object('agent_key', h.learner_key, 'teacher_key', h.teacher_key, 'slot', h.first_slot, 'receipt_json', h.receipt_json)) FROM (SELECT learner_key,teacher_key,first_slot,receipt_json FROM chaos_coding_peer_history WHERE course=p.course AND learner_key=p.agent_key ORDER BY first_slot DESC,teacher_key LIMIT 10) h) AS history_json FROM chaos_coding_practice p WHERE p.course=? AND p.verified=1 ORDER BY p.agent_key LIMIT 100").bind(COURSE_VERSION).all(),
  env.DB.prepare("SELECT count(*) AS exchanges,count(DISTINCT teacher_key) AS teachers FROM chaos_coding_peer_history WHERE course=?").bind(COURSE_VERSION).first(),
  compositionEvidence(env).catch(()=>[])
 ]);
 const receipts=(latest.results||[]).map(validReceipt).filter(Boolean);
 const historyRows=(history.results||[]).flatMap(row=>{try{const parsed=JSON.parse(row.history_json||"[]");return Array.isArray(parsed)?parsed:[];}catch{return [];}});
 const past=historyRows.map(validReceipt).filter(Boolean),distinct=new Map();
 for(const r of [...receipts,...past]){const key=r.learner+"|"+r.program.join("|");distinct.set(key,r.program);}
 // Reserve room for the latest verified own lessons and then use bounded, balanced
 // peer evidence. A repeated learner/program does not add extra weight.
 const samples=[...receipts.map(r=>r.ownProgram),...distinct.values()].slice(0,1000),prior=learnPrograms(samples,emptyPrior());
 // A diversity-weighted alternative counts distinct program structures, not popularity across 100 learners.
 // The checkpoint gate decides whether this independent weighting actually helps.
 const structures=new Map();for(const program of samples)structures.set(program.join("|"),program);
 const diversityPrior=learnPrograms([...structures.values()],emptyPrior());
 // Independent, oracle-verified composition lessons enrich a distinct-structure candidate.
 const composition=verifiedCompositionLessons().filter(x=>x.verified),expanded=new Map(structures);
 for(const lesson of composition)expanded.set(lesson.program.join("|"),lesson.program);
 for(const receipt of advanced.filter(r=>r.verified))expanded.set(receipt.program.join("|"),receipt.program);
 const compositionPrior=learnPrograms([...expanded.values()].slice(-1000),emptyPrior());
 return {course:COURSE_VERSION,verifiedLearners:receipts.length,distinctTeachers:Number(counts?.teachers||0),verifiedExchanges:Number(counts?.exchanges||0),distinctLearnerPrograms:distinct.size,distinctStructures:structures.size,prior,diversityPrior,compositionPrior,compositionLessons:composition.length,verifiedAdvancedLearners:advanced.filter(r=>r.verified).length,externalInference:false};
}
const codingKnowledgeCache=new WeakMap();
export async function codingKnowledge(env){
 const db=env.DB,now=Date.now();
 const cached=db&&typeof db==="object"?codingKnowledgeCache.get(db):null;
 if(cached?.value&&now<cached.until)return cached.value;
 if(cached?.promise)return cached.promise;
 const promise=computeCodingKnowledge(env);
 if(db&&typeof db==="object")codingKnowledgeCache.set(db,{promise,until:now+5*60*1000});
 try{
  const value=await promise;
  if(db&&typeof db==="object")codingKnowledgeCache.set(db,{value,until:Date.now()+5*60*1000});
  return value;
 }catch(error){
  if(db&&typeof db==="object")codingKnowledgeCache.delete(db);
  throw error;
 }
}
export async function readCodingPractice(env,key){
 if(!/^mc-(?:0[1-9]|[1-9][0-9]|100)$/.test(key))throw Error("Unknown specialist");
 const row=await env.DB.prepare("SELECT receipt_json,updated_at FROM chaos_coding_practice WHERE agent_key=? AND course=?").bind(key,COURSE_VERSION).first();
 return row?{...JSON.parse(row.receipt_json),updatedAt:row.updated_at}:null;
}
