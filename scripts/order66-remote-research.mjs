import {solveCompositionAssignment} from "../backend/order100-code-curriculum.mjs";
import {createSynthesisSession} from "../backend/order100-code-synthesis.mjs";
import {RESEARCH_REPLAY_SLOTS,RESEARCH_BACKLOG_PER_RUN} from "../backend/src/order66-ingest.mjs";
import {collectMilitaryOutcome} from "../backend/src/military-public-library.mjs";
import {archiveAssignment,collectArchiveOutcome} from "../backend/src/chaos-internet-archive.mjs";
// Only predetermined public software research; no Cloudflare credentials or SQL access.
import {assignments,collectAssignment,RESEARCH_SLOT_MS} from "../backend/src/chaos-knowledge-fleet.mjs";
import {hourlyResearchSlot} from "../backend/src/order66-ingest.mjs";
import {verifyGitHubAuditToken} from "../backend/src/developer-audit-oidc.js";
// Emit only a fixed allowlisted transport code. Never log URLs, headers, response bodies,
// credentials, request payloads, or arbitrary exception messages.
const SAFE_TRANSPORT_CODES=new Set(["ECONNRESET","ECONNREFUSED","ENOTFOUND","EAI_AGAIN","ETIMEDOUT","UND_ERR_CONNECT_TIMEOUT","UND_ERR_SOCKET","CERT_HAS_EXPIRED","UNABLE_TO_VERIFY_LEAF_SIGNATURE"]);
function reportTransportFailure(error){
 const raw=String(error?.cause?.code||"").toUpperCase();
 const code=SAFE_TRANSPORT_CODES.has(raw)?raw:error?.name==="TypeError"?"TYPE_ERROR_NO_CAUSE":"OTHER";
 console.error("source_transport_diagnostic:"+code);
}
const diagnosticFetch=(...args)=>fetch(...args).catch(error=>{reportTransportFailure(error);throw error;});
const endpoint="https://api.ash-fall.com/api/internal/order66-research",hour=hourlyResearchSlot(Date.now()),runId=Number(process.env.GITHUB_RUN_ID),sha=process.env.GITHUB_SHA;
if(process.env.GITHUB_REF!=="refs/heads/main"||!Number.isSafeInteger(runId)||runId<1||! /^[a-f0-9]{40}$/.test(sha||""))throw Error("Invalid CI identity");
const issue=new URL(process.env.ACTIONS_ID_TOKEN_REQUEST_URL);issue.searchParams.set("audience",endpoint);
const response=await fetch(issue,{headers:{authorization:"Bearer "+process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN},redirect:"error",signal:AbortSignal.timeout(10000)});if(!response.ok)throw Error("OIDC issue failed: "+response.status);
const token=(await response.json()).value;if(typeof token!=="string"||!token)throw Error("OIDC unavailable");
const claims=JSON.parse(Buffer.from(token.split(".")[1],"base64url").toString("utf8"));const repo=process.env.GITHUB_REPOSITORY;console.log("OIDC expected checks (booleans only): "+JSON.stringify({audience:claims.aud===endpoint,issuer:claims.iss==="https://token.actions.githubusercontent.com",repository:claims.repository===repo,repositoryId:String(claims.repository_id)==="1301740258",workflow:claims.workflow_ref===repo+"/.github/workflows/order66-research-fallback.yml@refs/heads/main",ref:claims.ref==="refs/heads/main",subject:["repo:"+repo+":ref:refs/heads/main","repo:xxxghostfacekidxxx-glitch@252952996/Knightfall@1301740258:ref:refs/heads/main"].includes(claims.sub),event:["push","workflow_dispatch","schedule","workflow_run"].includes(claims.event_name),run:String(claims.run_id)===String(runId),sha:claims.sha===sha,localSignature:await verifyGitHubAuditToken({token,runId,sha,purpose:"order66"})}));
async function preflight(slot){
 const response=await fetch(endpoint+"?"+new URLSearchParams({hour:String(slot),runId:String(runId),sha}),{headers:{authorization:"Bearer "+token},redirect:"error",signal:AbortSignal.timeout(15000)});
 if(!response.ok)throw Error("Research preflight rejected: HTTP "+response.status);return response.json();
}
async function collectSlot(slot,plan){
 if(plan.collect!==true){console.log("No source requests needed for slot "+slot+": "+String(plan.reason));return null;}
 const batch=assignments(slot*RESEARCH_SLOT_MS);
 const [results,archive,military]=await Promise.all([Promise.all(batch.map(async a=>({key:a.key,query:a.query,...await collectAssignment(a,diagnosticFetch)}))),collectArchiveOutcome(archiveAssignment(batch)),collectMilitaryOutcome(slot)]);
 const solve=createSynthesisSession(),composition=batch.map(a=>solveCompositionAssignment(a.key,slot,solve));
 const body=JSON.stringify({hour:slot,runId,sha,results,archive,military,composition});if(Buffer.byteLength(body)>16384)throw Error("Upload too large");
 const upload=await fetch(endpoint,{method:"POST",headers:{authorization:"Bearer "+token,"content-type":"application/json"},body,redirect:"error",signal:AbortSignal.timeout(25000)});
 if(upload.status===409){console.log("Research paused or already accepted for slot "+slot);return null;}
 if(!upload.ok)throw Error("Research upload rejected: HTTP "+upload.status);
 const outcome=await upload.json();console.log(JSON.stringify({slot,collected:results.map(x=>({key:x.key,source:x.source,count:x.records.length,error:x.error||null})),archive:{key:archive.key,status:archive.status,count:archive.records.length,error:archive.error},outcome}));return outcome;
}
const plan=await preflight(hour),slots=[hour,...new Set((Array.isArray(plan.backlog)?plan.backlog:[]).filter(x=>Number.isSafeInteger(x)&&x<hour&&x>=hour-RESEARCH_REPLAY_SLOTS+2).slice(0,RESEARCH_BACKLOG_PER_RUN))];
let completed=0,failed=0,currentOutcome=null;
for(const slot of slots){try{const outcome=await collectSlot(slot,slot===hour?plan:await preflight(slot));if(slot===hour)currentOutcome=outcome;completed+=Number(outcome?.completed||0);failed+=Number(outcome?.failed||0);}catch(error){failed++;console.error("Slot "+slot+" failed: "+String(error.message).slice(0,160));}}
console.log(JSON.stringify({slots:slots.length,completed,failed,currentSlot:hour,currentCompleted:currentOutcome?.completed??null,currentFailed:currentOutcome?.failed??null}));if(currentOutcome&&Number(currentOutcome.failed)>0)console.warn("::warning::Current research slot has failed assignments; replay successes do not establish current-slot health.");if(failed>0&&completed===0)process.exitCode=1;
