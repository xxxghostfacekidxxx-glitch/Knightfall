// Local evidence-driven task prioritization, with no model/API dependency.
// Plans are advisory. They never execute code, approve deployments, or mutate accounts.
const definitions=[
 {id:"research-recovery",division:"Reapers",roles:["rp-01","il-01","il-02"],title:"Recover failed research and diagnose transport",weight:90,action:"Inspect recent failure classes; run bounded authenticated fallback and compare completion rate."},
 {id:"coding-gaps",division:"Neural Architects",roles:["cr-01","cr-02","cr-03"],title:"Improve unsolved coding competencies",weight:75,action:"Generate independent curriculum exercises for missing skills; compare a candidate against both holdout suites."},
 {id:"checkpoint-freshness",division:"Neural Architects",roles:["na-08","cr-10"],title:"Investigate stale learning checkpoint",weight:80,action:"Check the next learning evaluation and retain incumbent if a candidate regresses."},
 {id:"security-review",division:"Sentinels",roles:["sn-01"],title:"Inspect quarantined metadata",weight:85,action:"Review provenance; retain quarantine and do not treat metadata as instructions."},
 {id:"archive-backlog",division:"Archivists",roles:["cr-09"],title:"Reduce unreviewed discovery backlog",weight:60,action:"Run bounded archive screening and automatic knowledge admission; retain program approval."},
 {id:"recovery-backlog",division:"Reapers",roles:["rp-05","rp-04"],title:"Inspect missed and stalled research slots",weight:65,action:"Recover eligible slots using the scoped runner; avoid racing running work."}
];
export function planCollectiveTasks(receipts=[],arcade=null,previous=[]){
 const byId=new Map(receipts.map(r=>[r.id,r])),past=new Map(previous.map(t=>[t.id,t])),tasks=[];
 for(const d of definitions){
  const signals=d.roles.map(id=>byId.get(id)).filter(r=>r?.status==="needs-attention");
  if(!signals.length)continue;
  const old=past.get(d.id);tasks.push({id:d.id,division:d.division,title:d.title,action:d.action,priority:Math.min(100,d.weight+signals.length*3),evidence:signals.map(r=>({role:r.id,value:r.value})),observations:Math.min(1000000,(old?.observations||0)+1),status:"proposed"});
 }
 if(!arcade?.report||arcade.stale||!arcade.report.passed){
  const old=past.get("arcade-audit");tasks.push({id:"arcade-audit",division:"Arcade Fleet",title:"Refresh or inspect arcade test evidence",action:"Inspect the existing browser fleet run, reproduce failures in its isolated test jobs, and prepare reviewed repairs.",priority:arcade?.report&&!arcade.report.passed?94:70,evidence:[{role:"arcade",value:!arcade?.report?"unavailable":arcade.stale?"stale":"failed"}],observations:Math.min(1000000,(old?.observations||0)+1),status:"proposed"});
 }
 return tasks.sort((a,b)=>b.priority-a.priority||a.id.localeCompare(b.id));
}
