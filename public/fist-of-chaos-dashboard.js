(()=>{"use strict";
if(window.KnightfallFistOfChaos)return;
// Both consoles use the same real research API; permissions are supplied only after server verification.
window.KnightfallFistOfChaos=Object.freeze({mount({api,state,showRoster=true,onMutation=async()=>{}}){
const $=id=>document.getElementById(id);
const node=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=String(text);return el;};
const fmtTime=value=>{const t=new Date(value);return Number.isFinite(t.getTime())?t.toLocaleString():"Unknown";};
let pending=null;
function loadKnowledge(){if(pending)return pending;pending=readKnowledge().finally(()=>{pending=null;});return pending;}
async function refreshAfterWrite(){if(pending)await pending;await Promise.all([loadKnowledge(),onMutation()]);}
async function readKnowledge(){
 const status=$("knowledge-status"),totals=$("knowledge-totals"),candidates=$("knowledge-candidates"),runs=$("knowledge-runs");
 const refresh=$("knowledge-refresh");refresh.disabled=true;status.textContent="Reading archive evidence…";
 try{const d=await api("/knowledge");totals.replaceChildren();candidates.replaceChildren();runs.replaceChildren();
 const roster=$("knowledge-roster"),tools=$("knowledge-tools");roster.replaceChildren();tools.replaceChildren();for(const r of (showRoster?d.divisions||[]:[])){const card=node("article","chaos-agent");card.dataset.search=[r.key,r.name,r.divisionName,...r.topics].join(" ").toLowerCase();card.append(node("h3","",r.name),node("p","",r.divisionName),node("p","",r.topics.join(" · ")));roster.append(card);}for(const t of d.tools||[]){const card=node("article","chaos-mission");card.append(node("h3","",t.title),node("p","",t.source+" · declared license: "+t.declared_license+" · "+t.review_status),node("p","",t.source_url));if(state.canApprove&&t.review_status==="pending"){for(const decision of ["approved","rejected"]){const b=node("button","",decision==="approved"?"Approve for evaluation":"Reject");b.type="button";b.addEventListener("click",async()=>{if(!confirm("Record tool review? This never installs or executes software."))return;b.disabled=true;try{await api("/knowledge/tools/review","POST",{tool_id:t.tool_id,decision});await refreshAfterWrite();}catch(e){status.textContent=e.message;b.disabled=false;}});card.append(b);}}tools.append(card);}if(!(d.tools||[]).length)tools.append(node("p","chaos-empty","No tool discoveries yet."));
 filterKnowledgeRoster();status.textContent=(d.active?"Collection enabled":"Collection paused")+" · "+d.roster+" Fist of Chaos specialists · "+d.cron+" UTC · "+d.training;
 const health=d.health||{},outcomes=health.outcomes||[],complete=outcomes.find(x=>x.status==="complete"),failed=outcomes.find(x=>x.status==="failed"),total=outcomes.reduce((n,x)=>n+Number(x.count||0),0);
 const metrics=[["Completed research (24h)",complete?.count??0],["Failed research (24h)",failed?.count??0],["Completion rate (24h)",total?Math.round(Number(complete?.count||0)*100/total)+"%":"No runs"],["Successful specialists (24h)",complete?.agents??0],["Verified coding specialists",health.verifiedSpecialists],["Verified coding practice records",health.verifiedPractice],["Verified peer exchanges",health.peerExchanges],["Distinct coding teachers",health.distinctTeachers],["Reviewed peer lessons",d.lessons],["Assignments/hour (capacity)",d.assignmentsPerHour],["Full fleet rotation (minutes)",d.rotationMinutes],["Peer lessons/assignment (maximum)",d.peerLessonsPerAssignment]];
 for(const key of ["pending","approved","rejected"]){metrics.push(["Knowledge "+key,d.totals.find(x=>x.review_status===key)?.count??0],["Software "+key,(d.toolTotals||[]).find(x=>x.review_status===key)?.count??0]);}
 for(const [label,value] of metrics){const card=node("article","chaos-card");card.append(node("strong","",value??"Unavailable"),node("p","",label));totals.append(card);}
 for(const r of d.candidates){const card=node("article","chaos-mission");card.append(node("h3","",r.title),node("p","",r.description),node("p","",r.agent_key+" · "+r.license));const a=node("a","","Inspect source");a.href="https://www.wikidata.org/wiki/"+encodeURIComponent(r.entity_id);a.target="_blank";a.rel="noopener noreferrer";card.append(a);if(state.canApprove){for(const decision of ["approved","rejected"]){const b=node("button","",decision==="approved"?"Approve candidate":"Reject candidate");b.type="button";b.addEventListener("click",async()=>{if(!confirm(decision==="approved"?"Confirm you inspected the source and approve this metadata for training review?":"Reject this candidate?"))return;b.disabled=true;try{await api("/knowledge/review","POST",{entity_id:r.entity_id,decision});await refreshAfterWrite();}catch(e){status.textContent=e.message;b.disabled=false;}});card.append(b);}}candidates.append(card);}
 if(!d.candidates.length)candidates.append(node("p","chaos-empty","No pending candidates."));
 for(const r of d.latest){const card=node("article","chaos-mission");card.append(node("strong","",r.agent_key+" · "+r.status),node("p","",r.query+" · "+r.found+" new candidates · "+fmtTime(r.started_at)+(r.source_used?" · "+r.source_used:"")+(r.primary_failure?" · primary: "+r.primary_failure:"")+(r.error_code?" · error: "+r.error_code:"")));runs.append(card);}
 if(!d.latest.length)runs.append(node("p","chaos-empty","No recorded runs. Scheduler execution not yet verified."));
 }catch(e){status.textContent=e.message;}finally{refresh.disabled=false;}
}
function filterKnowledgeRoster(){const q=$("knowledge-roster-filter").value.trim().toLowerCase();for(const card of $("knowledge-roster").children)card.hidden=!!q&&!card.dataset.search.includes(q);}
$("knowledge-roster-filter").addEventListener("input",filterKnowledgeRoster);
$("knowledge-refresh")?.addEventListener("click",loadKnowledge);
$("knowledge-run")?.addEventListener("click",async()=>{if(!state.canGod)return;const b=$("knowledge-run");b.disabled=true;try{const result=await api("/knowledge/run","POST",{});await refreshAfterWrite();$("knowledge-status").textContent+=" · Manual batch: "+(result.completed??0)+" completed, "+(result.failed??0)+" failed.";}catch(e){$("knowledge-status").textContent=e.message;}finally{b.disabled=false;}});
$("knowledge-export")?.addEventListener("click",async()=>{if(!state.canGod)return;try{const data=await api("/knowledge/export"),url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));const a=node("a");a.href=url;a.download="miss-chaos-reviewed-cc0.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch(e){$("knowledge-status").textContent=e.message;}});

return Object.freeze({refresh:loadKnowledge});
}});
})();
