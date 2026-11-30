// Evidence-derived, nonexecuting repair briefs. No repository writes, network requests or approval.
export function repairProposals(research={},catalog={},learning=null){
 const r=research||{},c=catalog||{},out=[];
 const add=(id,title,evidence,action,verify,lessonIds)=>out.push({id,title,evidence,action,verify,lessonIds,state:"proposed; verification required",requiresOwnerApproval:true});
 if(Number(r.network)>0)add("transport","Research transport failures",Number(r.network)+" transport errors","Compare native and authenticated fallback results for the same slot; isolate provider-wide failures before changing the collector.","Reproduce with injected TypeError and successful response fixtures; compare live same-slot outcomes.","foundation-017 foundation-041 foundation-045".split(" "));
 if(Number(r.unrecorded)>0)add("diagnostics","Missing failure diagnostics",Number(r.unrecorded)+" failures without diagnostics","Inspect failure paths and ensure a compact error code is written even when discovery fails.","Fixture must reproduce a failed assignment and confirm its diagnostic record.","foundation-005 foundation-041".split(" "));
 if(Number(c.pendingKnowledge)>0)add("archive","Knowledge admission backlog",Number(c.pendingKnowledge)+" pending knowledge records","Run bounded automatic screening; never modify software approval rows.","Compare pending and approved knowledge counts and verify unchanged program approvals.","foundation-003 foundation-038".split(" "));
 if(learning?.decision==="regression-rejected")add("checkpoint","Learning candidate regressed","Generation "+(learning.generation??"unknown")+" retained","Inspect task-level gaps, generate separate training examples and compare both existing holdout suites.","Require no per-task regression and preserve incumbent on rejection.","foundation-023 foundation-028".split(" "));
 return out;
}
