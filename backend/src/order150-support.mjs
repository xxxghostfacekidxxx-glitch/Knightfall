import {foundationStatus,diagnoseResearch} from "./order150-foundation.mjs";
import {readArcadeDivision,bundledArcadeDivision} from "./chaos-arcade-division.mjs";
import {repairProposals} from "./order150-repair-proposals.mjs";
import {planCollectiveTasks} from "./order160-task-planner.mjs";
// Forty support roles, executing bounded deterministic audits, not independent neural models.
// Each division shares one evidence read per slot; each role produces a distinct measured receipt.
const groups=[
 ["Neural Architects","na",["Composition coverage","Transfer coverage","Training sample count","Generation progress","Unsupported task abstention","Distinct structures","Learning gap count","Checkpoint freshness","Peer teacher coverage","Peer learner coverage"]],
 ["Infrastructure Legion","il",["Research completion rate","Network error count","Catalog occupancy","Military archive count","Latest research slot"]],
 ["Reapers","rp",["Failed assignments","Unrecorded error diagnostics","HTTP denials","Stalled assignments","Recovery backlog"]],
 ["Sentinels","sn",["Quarantined references","Reference-only records","Pending software reviews","Rejected software records","Approved evidence records"]],
 ["Archivists","ar",["Knowledge records","Software records","Review records","Archive specialist snapshots","Military collection slots"]],
 ["Crucible","cr",["Composition cases remaining","Transfer cases remaining","Unsupported cases remaining","Unsuccessful researchers","Checkpoint regression decision","Successful assignments","Completed coding peers","Reviewed knowledge pending","Review backlog","Checkpoint age in slots"]]
];
export const SUPPORT_ROSTER=Object.freeze(groups.flatMap(([division,prefix,roles])=>roles.map((role,i)=>Object.freeze({id:prefix+"-"+String(i+1).padStart(2,"0"),division,role}))));
const KEY="order150_support_v1", num=x=>Number.isFinite(Number(x))?Number(x):0;
export function supportReceipts(data,slot){
 const {research:r={},catalog:c={},learning:l=null}=data;
 const total=num(r.complete)+num(r.failed)+num(r.running),pct=total?Math.round(num(r.complete)*100/total):null;
 const score=l?.active?.passed??null,transfer=l?.transfer?.passed??null,abstain=l?.transfer?.abstentions??null;
 const age=l?.lastSlot==null?null:Math.max(0,slot-l.lastSlot);
 const values=[score,transfer,l?.activeSamples??null,l?.generation??null,abstain,l?.distinctStructures??null,l?.gaps?.length??null,age,l?.teachers??null,l?.learners??null,pct,r.network??null,c.knowledge==null||c.software==null?null:num(c.knowledge)+num(c.software),c.military??null,r.latest??null,r.failed??null,r.unrecorded??null,r.denied??null,r.running??null,r.backlog??null,c.quarantined??null,c.referenceOnly??null,c.pendingSoftware??null,c.rejectedSoftware??null,c.approved??null,c.knowledge??null,c.software??null,c.reviews??null,c.archive??null,c.militarySlots??null,score==null?null:42-score,transfer==null?null:48-transfer,abstain==null?null:2-abstain,r.agents==null?null:100-num(r.agents),l?.decision??null,r.complete??null,c.peers??null,c.pendingKnowledge??null,c.reviews==null||c.knowledge==null||c.software==null?null:c.reviewBacklog??Math.max(0,num(c.knowledge)+num(c.software)-num(c.reviews)),age];
 const alerts={ "il-01":v=>v<80,"il-02":v=>v>0,"rp-01":v=>v>0,"rp-02":v=>v>0,"rp-03":v=>v>0,"rp-04":v=>v>0,"rp-05":v=>v>0,"sn-01":v=>v>0,"cr-01":v=>v>0,"cr-02":v=>v>0,"cr-03":v=>v>0,"cr-04":v=>v>0,"cr-05":v=>v==="regression-rejected","cr-09":v=>v>0,"cr-10":v=>v>40,"na-08":v=>v>40};
 return SUPPORT_ROSTER.map((role,i)=>({...role,slot,value:values[i]??null,status:values[i]==null?"unavailable":alerts[role.id]?.(values[i])?"needs-attention":"measured"}));
}
export async function runSupportCycle(env,slot,learning,{fetcher=fetch,now=Date.now()}={}){
 // Expensive whole-library audits run hourly; research assignments keep their normal cadence.
 const window=Math.floor(slot/12),prior=await env.DB.prepare("SELECT value FROM site_settings WHERE key=?").bind(KEY).first();
 let old=null;try{old=JSON.parse(prior?.value||"null");}catch{}
 if(Number.isSafeInteger(old?.slot)&&Math.floor(old.slot/12)>=window)return {status:"already-measured"};
 // Concurrent fleet invocations used to race past the report check and each run the same
 // whole-library scans. One immutable lease key per hourly window makes the audit single-flight.
 const leaseKey=KEY+"_lease:"+window,leaseAt=new Date(now).toISOString();
 const lease=await env.DB.prepare("INSERT OR IGNORE INTO site_settings(key,value,updated_at) SELECT ?,?,? WHERE EXISTS(SELECT 1 FROM chaos_knowledge_66_control k JOIN eye_chaos_controls e ON e.id=1 WHERE k.id=1 AND k.enabled=1 AND e.paused=0)").bind(leaseKey,JSON.stringify({window,slot,started_at:leaseAt}),leaseAt).run().catch(()=>null);
 if(Number(lease?.meta?.changes)!==1)return {status:"busy"};
 if(typeof learning==="function")learning=await learning();
 const [research,catalog,arcade]=await Promise.all([
 env.DB.prepare("SELECT SUM(r.status='complete') complete,SUM(r.status='failed') failed,SUM(r.status='running') running,COUNT(DISTINCT CASE WHEN r.status='complete' THEN r.agent_key END) agents,SUM(r.status='failed' AND d.error_code='fetch_or_runtime_type_error') network,SUM(r.status='failed' AND d.error_code IS NULL) unrecorded,SUM(r.status='failed' AND d.error_code IN ('http_401','http_403','http_429')) denied,MAX(r.hour) latest,COUNT(DISTINCT CASE WHEN r.status='failed' AND s.key IS NULL THEN r.hour END) backlog FROM chaos_knowledge_runs r LEFT JOIN chaos_knowledge_run_diagnostics d ON r.hour=d.hour AND r.agent_key=d.agent_key LEFT JOIN site_settings s ON s.key='order66_ingest:'||r.hour WHERE r.hour BETWEEN ? AND ?").bind(slot-287,slot).first(),
 env.DB.prepare("WITH knowledge AS MATERIALIZED (SELECT count(*) AS knowledge,count(CASE WHEN c.review_status='approved' THEN 1 END) AS approved,count(CASE WHEN c.review_status='pending' THEN 1 END) AS pendingKnowledge,count(CASE WHEN NOT EXISTS(SELECT 1 FROM site_settings r WHERE r.key='order100_review:wikidata:'||c.entity_id) THEN 1 END) AS backlog FROM chaos_knowledge_candidates c), software AS MATERIALIZED (SELECT count(*) AS software,count(CASE WHEN t.review_status='pending' THEN 1 END) AS pendingSoftware,count(CASE WHEN t.review_status='rejected' THEN 1 END) AS rejectedSoftware,count(CASE WHEN NOT EXISTS(SELECT 1 FROM site_settings r WHERE r.key='order100_review:'||t.source||':'||t.tool_id) THEN 1 END) AS backlog FROM chaos_knowledge_tools t), reviews AS MATERIALIZED (SELECT count(*) AS reviews,count(CASE WHEN json_valid(value) THEN CASE WHEN json_extract(value,'$.decision')='quarantined' THEN 1 END END) AS quarantined,count(CASE WHEN json_valid(value) THEN CASE WHEN json_extract(value,'$.decision')='reference-only' THEN 1 END END) AS referenceOnly FROM site_settings WHERE key>='order100_review:' AND key<'order100_review;') SELECT k.knowledge,t.software,k.approved,k.pendingKnowledge,k.backlog+t.backlog AS reviewBacklog,t.pendingSoftware,t.rejectedSoftware,(SELECT peer_history_count FROM chaos_knowledge_metrics WHERE id=1) AS peers,r.reviews,r.quarantined,r.referenceOnly,(SELECT count(*) FROM site_settings WHERE key>='order100_archive:mc-' AND key<'order100_archive:mc.') AS archive,(SELECT count(*) FROM site_settings WHERE key>='military_public:' AND key<'military_public;') AS military,(SELECT count(*) FROM site_settings WHERE key>='military_public_slot:' AND key<'military_public_slot;') AS militarySlots FROM knowledge k CROSS JOIN software t CROSS JOIN reviews r").first(),
 readArcadeDivision({fetcher,now,previous:old?.arcade}).catch(()=>bundledArcadeDivision(now))
 ]);
 const foundation=await foundationStatus(env).catch(()=>null),diagnosis=diagnoseResearch(research),repairs=repairProposals(research,catalog,learning);
 const receipts=supportReceipts({research,catalog,learning},slot),at=new Date().toISOString(),report={schema:"order150-support-v1",window,slot,at,receipts,arcade,foundation,diagnosis,repairs,tasks:planCollectiveTasks(receipts,arcade,old?.tasks||[])};
 const out=await env.DB.prepare("INSERT INTO site_settings(key,value,updated_at) SELECT ?,?,? WHERE EXISTS(SELECT 1 FROM chaos_knowledge_66_control k JOIN eye_chaos_controls e ON e.id=1 WHERE k.id=1 AND k.enabled=1 AND e.paused=0) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at WHERE site_settings.value=?").bind(KEY,JSON.stringify(report),at,prior?.value??"").run();
 return {status:out.meta?.changes===1?"measured":"not-recorded",roles:receipts.length,attention:receipts.filter(x=>x.status==="needs-attention").length,arcade:arcade.report?.sourceRunId??null,proposals:report.tasks.length};
}
export function supportFreshness(report,now=Date.now()){
 if(!Number.isSafeInteger(report?.slot)||report.slot<0)return "unavailable";
 const current=Math.floor(now/300000);if(report.slot>current)return "unavailable";
 return current-report.slot>=24?"stale":"current";
}
export async function supportStatus(env){
 const row=await env.DB.prepare("SELECT value FROM site_settings WHERE key=?").bind(KEY).first();
 let report=null;try{const r=JSON.parse(row?.value||"null");if(r?.schema==="order150-support-v1"&&Array.isArray(r.receipts))report=r;}catch{}
 return {roster:SUPPORT_ROSTER,report,freshness:supportFreshness(report),arcade:report?.arcade||bundledArcadeDivision(),tasks:report?.tasks||[],mode:"bounded deterministic monitoring and advisory receipts; no autonomous code writes or neural training"};
}
