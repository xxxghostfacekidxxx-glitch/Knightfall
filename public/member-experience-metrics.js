/* Admin-only aggregate member experience report. No member-level data is rendered. */
(()=>{"use strict";
const API="https://api.ash-fall.com";
const $=id=>document.getElementById(id);
const text=(node,value)=>{if(node)node.textContent=String(value??"")};
const number=value=>value===null||value===undefined?"Suppressed (<5)":Number(value).toLocaleString();
function metricCard(label,entry,detail){
 const card=document.createElement("article");card.className="member-retention-card";
 const title=document.createElement("span");title.textContent=label;
 const value=document.createElement("strong");value.textContent=number(entry?.value);
 const note=document.createElement("small");note.textContent=entry?.suppressed?"Hidden to protect small groups":detail;
 card.append(title,value,note);return card;
}
function suppressReturnBucket(bucket){
 if(!bucket||bucket.suppressed)return true;
 const eligible=Number(bucket.eligible),returned=Number(bucket.returned);
 if(!Number.isSafeInteger(eligible)||!Number.isSafeInteger(returned)||eligible<5||returned<0||returned>eligible)return true;
 const notReturned=eligible-returned;
 return returned<5||notReturned<5;
}
function returnLabel(bucket){
 if(suppressReturnBucket(bucket))return "Suppressed (<5 in a cell)";
 return bucket.returned+" / "+bucket.eligible+" · "+bucket.rate_percent+"%";
}
function cohortRow(cohort){
 const row=document.createElement("tr");
 const week=document.createElement("th");week.scope="row";week.textContent=cohort.cohort_week;
 const seven=document.createElement("td");seven.textContent=returnLabel(cohort.seven_plus_day_return);
 const thirty=document.createElement("td");thirty.textContent=returnLabel(cohort.thirty_plus_day_return);
 row.append(week,seven,thirty);return row;
}
async function load(){
 const status=$("member-experience-metrics-status"),summary=$("member-experience-metrics-summary"),tbody=$("member-experience-cohorts"),button=$("refresh-member-experience-metrics"),caveat=$("member-experience-metrics-caveat");
 if(!status||!summary||!tbody)return;
 button.disabled=true;text(status,"Reading aggregate member signals…");summary.replaceChildren();tbody.replaceChildren();text(caveat,"");
 try{
  const response=await fetch(API+"/api/admin/member-experience-metrics",{credentials:"include",cache:"no-store"});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw Error(data.error||"Request failed ("+response.status+").");
  const m=data.overview||{};
  const cards=[
   metricCard("New member accounts · 30 days",m.registrations_30d,"New member-role account records"),
   metricCard("Members seen · 7 days",m.members_seen_7d,"Active accounts with a recent activity ping"),
   metricCard("Members seen · 30 days",m.members_seen_30d,"Active accounts with an activity ping in the last 30 days"),
   metricCard("Public community contributors · 7 days",m.public_community_contributors_7d,"Distinct members with public posts or forum activity"),
   metricCard("Accepted friend connections · 7 days",m.accepted_friend_connections_7d,"Accepted connection records"),
   metricCard("Active group joins · 7 days",m.active_group_joins_7d,"Active memberships created recently")
  ];
  const returns=data.retention||{};
  const seven=returns.seven_plus_day_return,thirty=returns.thirty_plus_day_return;
  for(const [label,bucket] of [["7+ day return signal",seven],["30+ day return signal",thirty]]){
   const card=document.createElement("article");card.className="member-retention-card";
   const title=document.createElement("span");title.textContent=label;
   const value=document.createElement("strong");value.textContent=suppressReturnBucket(bucket)?"Suppressed (<5)":String(bucket.rate_percent)+"%";
   const note=document.createElement("small");note.textContent=suppressReturnBucket(bucket)?"Small return cells are hidden":bucket.returned+" of "+bucket.eligible+" eligible accounts";
   card.append(title,value,note);cards.push(card);
  }
  summary.replaceChildren(...cards);
  const cohorts=Array.isArray(data.cohorts)?data.cohorts:[];
  if(!cohorts.length){const row=document.createElement("tr"),cell=document.createElement("td");cell.colSpan=3;cell.textContent="No cohort is large enough to display yet.";row.append(cell);tbody.append(row)}
  else tbody.replaceChildren(...cohorts.map(cohortRow));
  const caveats=Array.isArray(data.interpretation?.caveats)?data.interpretation.caveats:[];
  text(caveat,caveats.join(" "));
  text(status,"Source: "+data.source+" · Updated "+new Date(data.generated_at).toLocaleString()+" · Small groups below "+number(data.minimum_group_size)+" are suppressed.");
 }catch(error){
  text(status,"Member experience report unavailable: "+error.message);
  summary.replaceChildren();tbody.replaceChildren();
  const row=document.createElement("tr"),cell=document.createElement("td");cell.colSpan=3;cell.textContent="No verified cohort data available.";row.append(cell);tbody.append(row);
 }finally{button.disabled=false}
}
$("refresh-member-experience-metrics")?.addEventListener("click",load);
window.KnightfallMemberExperienceMetrics=Object.freeze({load});
})();
