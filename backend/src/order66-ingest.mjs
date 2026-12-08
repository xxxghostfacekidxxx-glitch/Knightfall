import {normalizeCompositionBatch,storeCompositionBatch} from "./order150-composition-practice.mjs";
import {DISCIPLINE_START_SLOT} from "./order150-disciplines.mjs";
import {normalizeMilitaryOutcome} from "./military-public-library.mjs";
import {archiveAssignment,normalizeArchiveOutcome} from "./chaos-internet-archive.mjs";
import {assignments,normalizeCandidates,toolCandidates,runKnowledgeResearch,RESEARCH_SLOT_MS,RESEARCH_BATCH_SIZE,RESEARCH_LEASE_TIMEOUT_MS} from "./chaos-knowledge-fleet.mjs";
import {readD1Traffic,d1BackgroundPolicy,readWorkerTraffic,workerBackgroundPolicy} from "./quota-telemetry.js";
import {verifyGitHubAuditToken} from "./developer-audit-oidc.js";
const failure=/^(?:http_[45][0-9]{2}|timeout|fetch_or_runtime_type_error|type_error_no_cause|econnreset|econnrefused|enotfound|eai_again|etimedout|und_err_connect_timeout|und_err_socket|cert_has_expired|unable_to_verify_leaf_signature|response_limit|invalid_source|request_or_storage_error)$/;
// Recover missed runner slots without unbounded replay or accepting arbitrary assignments.
// Seven-day bounded replay window: stale leases older than the former six-hour window must remain recoverable.
export const RESEARCH_REPLAY_SLOTS=2016, RESEARCH_BACKLOG_PER_RUN=4;
export function validResearchSlot(hour,now){const current=Math.floor(now/RESEARCH_SLOT_MS);return Number.isSafeInteger(hour)&&hour>=0&&hour<=current&&hour>=current-RESEARCH_REPLAY_SLOTS+1;}
export function hourlyResearchSlot(now=Date.now()){const current=Math.floor(now/RESEARCH_SLOT_MS);return Math.floor(current/12)*12;}
function failureValue(x){if(x==null)return null;if(typeof x!=="string"||!failure.test(x))throw Error("Invalid diagnostic");return x;}
export function normalizeResearchUpload(payload,now=Date.now()){
 if(!payload||!Number.isSafeInteger(payload.runId)||payload.runId<1||!/^\d{1,12}$/.test(String(payload.hour))||!Number.isSafeInteger(payload.hour)||! /^[a-f0-9]{40}$/.test(payload.sha||""))throw Error("Invalid provenance");
 if(!validResearchSlot(payload.hour,now))throw Error("Stale slot");
 const expected=assignments(payload.hour*RESEARCH_SLOT_MS);if(!Array.isArray(payload.results)||payload.results.length!==expected.length)throw Error("Invalid assignments");
 const results=new Map();for(const a of expected){const x=payload.results.find(x=>x?.key===a.key);if(!x||!Array.isArray(x.records)||x.records.length>3||!(x.source===a.source||(a.source==="wikidata"&&a.allowToolFallback!==false&&x.source==="npm")))throw Error("Invalid source");
 if(x.query!==undefined&&x.query!==a.query)throw Error("Assignment query mismatch");
 const primaryFailure=failureValue(x.primaryFailure),error=failureValue(x.error);let records=[];
 if(x.source==="wikidata")records=normalizeCandidates({search:x.records.map(y=>({id:y?.id,label:y?.title,description:y?.description}))});
 else if(x.source==="github")records=toolCandidates("github",{items:x.records.map(y=>({full_name:y?.title,private:false,license:{spdx_id:y?.license},default_branch:y?.version}))});
 else if(x.source==="gitlab")records=toolCandidates("gitlab",x.records.map(y=>({id:Number(String(y?.id||"").replace(/^gitlab:/,"")),visibility:"public",path_with_namespace:y?.title,license:{key:y?.license},default_branch:y?.version})));
 else records=toolCandidates("npm",{objects:x.records.map(y=>({package:{name:y?.title,license:y?.license,version:y?.version}}))});
 if(error&&records.length)throw Error("Failed source cannot contain records");
 results.set(a.key,{source:x.source,primaryFailure,error,records});}
 const archive=payload.archive==null?null:normalizeArchiveOutcome(archiveAssignment(expected),payload.archive);
 const military=payload.military==null?null:normalizeMilitaryOutcome(payload.hour,payload.military);
 const composition=normalizeCompositionBatch(payload.composition,expected,payload.hour);
 return {runId:payload.runId,sha:payload.sha,hour:payload.hour,results,archive,military,composition};
}
export async function ingestResearch({env,body,token,now=Date.now(),verify=verifyGitHubAuditToken}){
 let payload;try{payload=normalizeResearchUpload(JSON.parse(body),now);}catch{return {status:400};}
 if(!await verify({token,runId:payload.runId,sha:payload.sha,now,purpose:"order66"}))return {status:401};
 if(!d1BackgroundPolicy(await readD1Traffic(env,now),Boolean(env.CLOUDFLARE_ACCOUNT_ID)).allow)return {status:503,result:{reason:"d1_budget_reserve"}};
 const key="order66_ingest:"+payload.hour,stamp=new Date(now).toISOString();
 const marker=JSON.stringify({runId:payload.runId,sha:payload.sha,state:"running"});
 const claim=await env.DB.prepare("INSERT OR IGNORE INTO site_settings(key,value,updated_at) SELECT ?,?,? WHERE EXISTS(SELECT 1 FROM chaos_knowledge_66_control k JOIN eye_chaos_controls e ON e.id=1 WHERE k.id=1 AND k.enabled=1 AND e.paused=0)").bind(key,marker,stamp).run();
 if(claim.meta?.changes!==1){
  const existing=await env.DB.prepare("SELECT value,updated_at FROM site_settings WHERE key=?").bind(key).first();
  const cutoff=new Date(now-RESEARCH_LEASE_TIMEOUT_MS).toISOString();
  const state=await env.DB.prepare("SELECT SUM(CASE WHEN status='failed' THEN 1 ELSE 0 END) AS failed,SUM(CASE WHEN status='running' AND started_at<=? THEN 1 ELSE 0 END) AS stale,SUM(CASE WHEN status='running' AND started_at>? THEN 1 ELSE 0 END) AS active FROM chaos_knowledge_runs WHERE hour=?").bind(cutoff,cutoff,payload.hour).first();
  if(!existing||Number(state?.failed||0)+Number(state?.stale||0)<1||Number(state?.active||0)>0)return {status:409};
  const replay=await env.DB.prepare("UPDATE site_settings SET value=?,updated_at=? WHERE key=? AND value=? AND updated_at=?").bind(marker,stamp,key,existing.value,existing.updated_at).run();
  if(replay.meta?.changes!==1)return {status:409};
 }
 const composition=await storeCompositionBatch(env,payload.composition).catch(()=>({recorded:0,verified:0,status:"unavailable"}));
 const result=await runKnowledgeResearch(env,payload.hour*RESEARCH_SLOT_MS,{retryFailed:true,collector:async a=>payload.results.get(a.key),archiveOutcome:payload.archive,militaryOutcome:payload.military});
 return {status:200,result:{...result,composition}};
}

// The runner checks the shared budget BEFORE making upstream requests. No writes or data disclosure.
export async function researchPreflight({env,token,hour,runId,sha,now=Date.now(),verify=verifyGitHubAuditToken,fetcher=fetch}){
 const current=Math.floor(now/RESEARCH_SLOT_MS);
 if(!validResearchSlot(hour,now)||!Number.isSafeInteger(runId)||runId<1||! /^[a-f0-9]{40}$/.test(sha||""))return {status:400};
 if(!await verify({token,runId,sha,now,purpose:"order66"}))return {status:401};
 const [d1Usage,workerUsage]=await Promise.all([readD1Traffic(env,now,fetcher),readWorkerTraffic(env,now,fetcher)]);
 if(!d1BackgroundPolicy(d1Usage,Boolean(env.CLOUDFLARE_ACCOUNT_ID)).allow)return {status:200,result:{collect:false,reason:"d1_budget_reserve",backlog:[]}};
 if(!workerBackgroundPolicy(workerUsage,Boolean(env.CLOUDFLARE_ACCOUNT_ID)).allow)return {status:200,result:{collect:false,reason:"worker_budget_reserve",backlog:[]}};
 const state=await env.DB.prepare("SELECT k.enabled,e.paused,EXISTS(SELECT 1 FROM site_settings WHERE key=?) AS accepted FROM chaos_knowledge_66_control k JOIN eye_chaos_controls e ON e.id=1 WHERE k.id=1").bind("order66_ingest:"+hour).first();
 if(!state||Number(state.enabled)!==1||Number(state.paused)!==0)return {status:200,result:{collect:false,reason:"paused"}};
 // Replay failed slots and leases abandoned by terminated Workers. Never
 // replay while a newer, healthy Worker still owns any assignment in that slot.
 const leaseCutoff=new Date(now-RESEARCH_LEASE_TIMEOUT_MS).toISOString();
 const backlog=hour===current?((await env.DB.prepare("SELECT r.hour FROM chaos_knowledge_runs r WHERE r.hour BETWEEN ? AND ? AND (NOT EXISTS(SELECT 1 FROM site_settings s WHERE s.key='order66_ingest:'||r.hour) OR EXISTS(SELECT 1 FROM chaos_knowledge_runs f WHERE f.hour=r.hour AND (f.status='failed' OR (f.status='running' AND f.started_at<=?)))) GROUP BY r.hour HAVING (SUM(CASE WHEN r.status='failed' THEN 1 ELSE 0 END)>0 OR SUM(CASE WHEN r.status='running' AND r.started_at<=? THEN 1 ELSE 0 END)>0) AND SUM(CASE WHEN r.status='running' AND r.started_at>? THEN 1 ELSE 0 END)=0 ORDER BY CASE WHEN SUM(CASE WHEN r.status='running' AND r.started_at<=? THEN 1 ELSE 0 END)>0 THEN 0 ELSE 1 END,CASE WHEN r.hour>=? THEN 0 ELSE 1 END,r.hour LIMIT ?").bind(current-RESEARCH_REPLAY_SLOTS+2,current-1,leaseCutoff,leaseCutoff,leaseCutoff,leaseCutoff,DISCIPLINE_START_SLOT,RESEARCH_BACKLOG_PER_RUN).all()).results||[]).map(x=>x.hour).filter(x=>validResearchSlot(x,now)&&x<current):[];
 const rows=(await env.DB.prepare("SELECT status,started_at,count(*) AS n FROM chaos_knowledge_runs WHERE hour=? GROUP BY status,started_at").bind(hour).all()).results||[];
 const failedAssignments=rows.filter(x=>x.status==="failed").reduce((total,x)=>total+Number(x.n||0),0);
 const staleAssignments=rows.filter(x=>x.status==="running"&&Date.parse(x.started_at||"")<=now-RESEARCH_LEASE_TIMEOUT_MS).reduce((total,x)=>total+Number(x.n||0),0);
 const retryableAssignments=failedAssignments+staleAssignments;
 const freshWorker=rows.some(x=>x.status==="running"&&(!Number.isFinite(Date.parse(x.started_at||""))||Date.parse(x.started_at)>now-RESEARCH_LEASE_TIMEOUT_MS));
 if(Number(state.accepted)===1&&retryableAssignments===0)return {status:200,result:{collect:false,reason:"already-accepted",backlog}};
 if(retryableAssignments===0&&rows.filter(x=>x.status==="complete").reduce((total,x)=>total+Number(x.n||0),0)>=RESEARCH_BATCH_SIZE)return {status:200,result:{collect:false,reason:"worker-complete",backlog}};
 if(freshWorker)return {status:200,result:{collect:false,reason:"worker-running",backlog}};
 return {status:200,result:{collect:true,reason:failedAssignments>0||Number(state.accepted)===1?"failed-slot-replay":staleAssignments>0?"stale-lease-recovery":"slot-open",backlog}};
}
