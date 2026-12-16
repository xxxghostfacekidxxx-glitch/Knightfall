(()=>{"use strict";
const API="https://api.ash-fall.com";
const $=id=>document.getElementById(id);
const text=(node,value)=>{if(node)node.textContent=String(value??"")};
const make=(tag,className,value)=>{const node=document.createElement(tag);if(className)node.className=className;if(value!==undefined)node.textContent=String(value);return node};
const safeStore={get(key){try{return localStorage.getItem(key)}catch{return null}},set(key,value){try{localStorage.setItem(key,value)}catch{} }};
const CHECK_KEY=()=>"kf:member-home-checklist:v1:"+String(identity?.username||"member").toLowerCase();
const HIDE_KEY=()=>"kf:member-home-checklist-hidden:v1:"+String(identity?.username||"member").toLowerCase();
let identity=null,refreshing=false,achievementSyncAttempted=false;
function guestView(){
 text($("member-home-status"),"You're viewing the public preview.");
 text($("member-home-intro"),"Sign in to make this your personal starting point, then find your people, conversations and favorite corners of Knightfall.");
 document.querySelectorAll(".member-home-personal").forEach(section=>section.hidden=true);
 const actions=document.querySelector(".member-home-hero-actions");
 if(actions){actions.replaceChildren();const sign=make("a","member-home-button primary","Sign in to Knightfall");sign.href="/auth.html?next=%2Fmember-home.html";const explore=make("a","member-home-button","Explore the arcade");explore.href="/chaos-cartridge.html";actions.append(sign,explore)}
}
function formatDate(value){
 if(!value)return "";
 const date=new Date(String(value).replace(" ","T")+(String(value).includes("Z")||/[+-]\d\d:\d\d$/.test(String(value))?"":"Z"));
 return Number.isFinite(date.getTime())?date.toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short"}):"Recently";
}
function renderActivity(items){
 const root=$("member-home-feed");root.replaceChildren();
 const valid=Array.isArray(items)?items.slice(0,5):[];
 text($("member-home-activity-count"),valid.length?String(valid.length):"—");
 if(!valid.length){root.append(make("p","member-home-empty","No public community posts to show yet. Start the first conversation."));return}
 for(const item of valid){
  const article=make("article","member-home-feed-item");
  const meta=make("div","member-home-feed-meta");
  const author=make("strong","",item.display_name||item.username||"Knightfall member");
  const handle=make("span","",item.username?"@"+item.username:"");
  const time=make("time","",formatDate(item.created_at));if(item.created_at)time.dateTime=String(item.created_at);
  meta.append(author,handle,time);
  article.append(meta,make("p","",item.body||""));
  root.append(article);
 }
}
function renderGroups(groups){
 const root=$("member-home-groups");root.replaceChildren();
 const valid=Array.isArray(groups)?groups.slice(0,4):[];
 if(!valid.length){root.append(make("p","member-home-empty","No public groups are listed yet. Visit Groups & Activity to explore."));return}
 for(const group of valid){
  const card=make("article","member-home-group");
  const title=group.id?make("a","member-home-group-title",group.name||"Interest group"):make("strong","",group.name||"Interest group");
  if(group.id)title.href="/group.html?id="+encodeURIComponent(group.id);
  const description=make("span","",group.description||"A place to meet people with shared interests.");
  const meta=make("small","",String(Number(group.member_count)||0)+" members");
  const footer=make("div","member-home-group-footer");
  const feedback=make("small","member-home-group-feedback","");
  feedback.setAttribute("role","status");
  const membership=String(group.membership_status||"");
  if(membership==="active")text(feedback,"You're a member");
  else if(membership==="pending")text(feedback,"Your request is pending");
  else if(membership==="banned")text(feedback,"Access restricted");
  else if(group.visibility==="invite"||group.join_policy==="invite")text(feedback,"Invite only");
  else{
   const label=group.join_policy==="approval"?"Request to join":"Join group";
   const button=make("button","member-home-join",label);button.type="button";
   button.addEventListener("click",async()=>{
    if(!group.id||button.disabled)return;
    button.disabled=true;button.textContent=group.join_policy==="approval"?"Sending request…":"Joining…";
    try{
     const result=await request("/api/social/groups/"+encodeURIComponent(group.id)+"/join",{method:"POST"});
     group.membership_status=result.status||"pending";
     text(feedback,group.membership_status==="active"?"You're a member":"Your request is pending");
     button.remove();
    }catch(error){button.disabled=false;button.textContent=label;text(feedback,error.message)}
   });
   footer.append(button);
  }
  footer.append(feedback);
  card.append(title,description,meta,footer);root.append(card);
 }
}
function waitForNode(id,timeoutMs=2500){
 const current=$(id);if(current)return Promise.resolve(current);
 return new Promise(resolve=>{
  const observer=new MutationObserver(()=>{
   const found=$(id);
   if(found){observer.disconnect();clearTimeout(timer);resolve(found)}
  });
  observer.observe(document.documentElement,{childList:true,subtree:true});
  const timer=setTimeout(()=>{observer.disconnect();resolve(null)},timeoutMs);
 });
}
async function checklistState(){
 let saved={};try{saved=JSON.parse(safeStore.get(CHECK_KEY())||"{}")}catch{}
 const panel=await waitForNode("member-home-onboarding");
 const hide=await waitForNode("member-home-hide-checklist");
 if(!panel||!hide)throw Error("Member-home onboarding controls did not mount before checklist initialization (readyState: "+document.readyState+").");
 const checks=[...document.querySelectorAll("#member-home-checklist input[type=checkbox]")];
 for(const input of checks)input.checked=saved[input.value]===true;
 const update=()=>{
  const state={};for(const input of checks)state[input.value]=input.checked;
  safeStore.set(CHECK_KEY(),JSON.stringify(state));
  const done=checks.filter(input=>input.checked).length;
  text($("#member-home-checklist-progress"),done+" of "+checks.length+" steps checked");
 };
 checks.forEach(input=>input.addEventListener("change",update));update();
 const hidden=safeStore.get(HIDE_KEY())==="1";
 const ensureRestoreButton=()=>{
  let restore=$("#member-home-show-checklist");
  if(restore)return restore;
  restore=make("button","member-home-text-button","Show first-steps checklist");
  restore.id="member-home-show-checklist";restore.type="button";
  restore.setAttribute("aria-controls","member-home-onboarding");
  panel.after(restore);
  restore.addEventListener("click",()=>{panel.hidden=false;safeStore.set(HIDE_KEY(),"0");restore.remove()});
  return restore;
 };
 panel.hidden=hidden;
 if(hidden)ensureRestoreButton();
 hide.addEventListener("click",()=>{panel.hidden=true;safeStore.set(HIDE_KEY(),"1");ensureRestoreButton()});
}
async function request(path,options={}){
 const response=await fetch(API+path,{credentials:"include",cache:"no-store",...options});
 const data=await response.json().catch(()=>({}));
 if(!response.ok){const error=Error(data.error||"Request failed ("+response.status+").");error.status=response.status;throw error}
 return data;
}

function renderAchievements(payload){
 const section=$("member-home-achievements"),root=$("member-home-achievement-grid");
 if(!section||!root)return;
 section.hidden=false;root.replaceChildren();
 const achievements=Array.isArray(payload?.achievements)?payload.achievements:[];
 const earned=Math.max(0,Number(payload?.earned_count)||0),total=Math.max(0,Number(payload?.total_count)||achievements.length);
 text($("member-home-achievement-count"),earned+" / "+total);
 text($("member-home-achievements-status"),Number(payload?.newly_earned)>0?"You earned "+Number(payload.newly_earned)+" new milestone"+(Number(payload.newly_earned)===1?"!":"s!"):"Your progress is up to date.");
 if(!achievements.length){root.append(make("p","member-home-empty","Your milestones will appear here when progress is available."));return}
 for(const achievement of achievements){
  const card=make("article","member-home-achievement"+(achievement.unlocked?" is-earned":""));
  const top=make("div","member-home-achievement-top");
  top.append(make("span","member-home-achievement-category",achievement.category||"Milestone"),make("span","member-home-achievement-state",achievement.unlocked?"Earned":"In progress"));
  const heading=make("h3","",achievement.title||"Member milestone");
  const description=make("p","",achievement.description||"Keep participating in Knightfall.");
  const current=Math.max(0,Number(achievement.current)||0),target=Math.max(1,Number(achievement.target)||1);
  const progress=make("div","member-home-achievement-progress-label",Math.min(current,target)+" / "+target+" completed");
  const track=make("div","member-home-achievement-track");
  track.setAttribute("role","progressbar");track.setAttribute("aria-valuemin","0");track.setAttribute("aria-valuemax",String(target));track.setAttribute("aria-valuenow",String(Math.min(current,target)));track.setAttribute("aria-label",(achievement.title||"Milestone")+" progress");
  const fill=make("span","member-home-achievement-fill");fill.style.width=Math.max(0,Math.min(100,Number(achievement.progress_percent)||0))+"%";track.append(fill);
  card.append(top,heading,description,progress,track);
  if(achievement.unlocked&&achievement.earned_at)card.append(make("small","member-home-achievement-earned","Earned "+formatDate(achievement.earned_at)));
  root.append(card);
 }
}
async function refreshAchievements(sync=false){
 const status=$("member-home-achievements-status"),root=$("member-home-achievement-grid"),section=$("member-home-achievements");
 if(!identity||!section)return;
 const shouldSync=sync;
 if(shouldSync)achievementSyncAttempted=true;
 text(status,"Checking your milestones…");
 try{
  const data=await request(shouldSync?"/api/member/achievements/sync":"/api/member/achievements",shouldSync?{method:"POST"}:{});
  renderAchievements(data);
 }catch(error){
  if(shouldSync&&error.status===429){
   try{
    const saved=await request("/api/member/achievements");
    renderAchievements(saved);
    text(status,"Showing saved milestones. New progress can sync after the refresh limit resets.");
    return;
   }catch{}
  }
  section.hidden=false;root.replaceChildren();
  text(status,"Milestones are temporarily unavailable: "+error.message);
 }
}

async function loadPanels(){
 if(refreshing||!identity)return;
 refreshing=true;
 const refresh=$("member-home-refresh");refresh.disabled=true;text($("member-home-refresh-status"),"Refreshing your Knightfall pulse…");
 const jobs=[
  request("/api/notifications?unread=true&limit=1").then(data=>{text($("member-home-unread"),Number(data.unread_count)||0)}).catch(error=>{text($("member-home-unread"),"—");text($("member-home-refresh-status"),"Alerts unavailable: "+error.message)}),
  request("/api/social/activity?limit=5").then(data=>{renderActivity(data.activities);text($("member-home-feed-status"),data.activities?.length?"Latest public community posts.":"No public posts available yet.")}).catch(error=>{text($("member-home-feed-status"),"Community feed unavailable: "+error.message);$("member-home-feed").replaceChildren(make("p","member-home-empty","Open Groups & Activity to try again."));text($("member-home-activity-count"),"—")}),
  request("/api/social/groups").then(data=>{renderGroups(data.groups);text($("member-home-groups-status"),data.groups?.length?"A few spaces worth exploring.":"No public groups available yet.")}).catch(error=>{text($("member-home-groups-status"),"Group discovery unavailable: "+error.message);$("member-home-groups").replaceChildren(make("p","member-home-empty","Open Groups & Activity to try again."))}),
  refreshAchievements(!achievementSyncAttempted)
 ];
 await Promise.allSettled(jobs);
 if($("member-home-refresh-status").textContent==="Refreshing your Knightfall pulse…")text($("member-home-refresh-status"),"Your updates are current.");
 refreshing=false;refresh.disabled=false;
}
function bindLocalNavButtons(){
 document.querySelectorAll("[data-member-home-nav]").forEach(button=>button.addEventListener("click",()=>{
  const target=button.dataset.memberHomeNav;
  if(typeof target==="string"&&target.startsWith("/")&&!target.startsWith("//"))window.location.assign(target);
 }));
}
async function start(){
 bindLocalNavButtons();
 let startupPhase="identity";
 try{
  const data=window.KnightfallIdentity?.initial?await window.KnightfallIdentity.initial():await request("/api/auth/me");
  identity=data?.user||null;
  if(!identity||identity.status!=="active"){guestView();return}
  startupPhase="member-home visibility";
  const name=String(identity.display_name||identity.username||"member").trim().slice(0,80);
  text($("member-home-status"),"Signed in as @"+String(identity.username||"member").trim().slice(0,40));
  text($("member-home-intro"),"Welcome back, "+name+". Your people, conversations, games and creative spaces are one step away.");
  document.querySelectorAll(".member-home-personal").forEach(section=>section.hidden=false);
  startupPhase="checklist";
  await checklistState();
  startupPhase="event bindings";
  $("member-home-achievements-refresh")?.addEventListener("click",()=>refreshAchievements(true));
  $("member-home-refresh").addEventListener("click",loadPanels);
  startupPhase="member panels";
  await loadPanels();
 }catch(error){
  if(window.__KF_MEMBER_HOME_TEST__===true)console.error("[member-home startup]",startupPhase,error?.stack||error?.message||String(error));
  text($("member-home-status"),"Your member home is ready.");
  text($("member-home-intro"),"Your account details are temporarily unavailable. You can still explore Knightfall while we reconnect.");
  text($("member-home-refresh-status"),"Member data could not be loaded: "+error.message);
 }
}
if(document.readyState==="loading"){
 document.addEventListener("DOMContentLoaded",()=>{void start()},{once:true});
}else{
 void start();
}
})();