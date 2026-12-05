(()=>{const API="https://api.ash-fall.com";const status=document.getElementById("arcade-account-status");let signedInUser=null,accountEpoch=0;const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));async function request(path,options={}){const r=await fetch(API+path,{credentials:"include",cache:"no-store",...options,headers:{"content-type":"application/json",...(options.headers||{})}});const data=await r.json().catch(()=>({}));if(!r.ok){const error=new Error(data.error||"Arcade service unavailable.");error.status=r.status;error.data=data;throw error;}return data;}async function sharedInitialIdentity(){if(window.KnightfallIdentity?.available===true&&window.KnightfallIdentity?.initial)return window.KnightfallIdentity.initial();const pending=request("/api/auth/me");window.KnightfallIdentity=Object.freeze({initial:()=>pending,available:true});return pending;}async function refreshUser(force=true){try{const d=force?await request("/api/auth/me"):await sharedInitialIdentity();const previous=String(signedInUser?.id??"");signedInUser=d?.user||null;if(previous!==String(signedInUser?.id??"")){accountEpoch++;revisions.clear();}if(status)status.innerHTML=signedInUser?'Signed in as <strong>'+esc(signedInUser.display_name||signedInUser.username)+'</strong> · scores and saves sync to your account.':'<a href="/auth.html?next='+encodeURIComponent(location.pathname+location.hash)+'">Sign in</a> to save scores and game progress across devices.';if(signedInUser){const ids={"ashes-void-shooter":"void-best","graveyard-shift":"run-best","cursed-circuit":"cir-best","dumpster-dive":"dump-best","not-dead-yet":"best","pong-no-return":"pbest"};const targets=Object.entries(ids).map(([gameKey,id])=>({gameKey,element:document.getElementById(id)})).filter(x=>x.element);if(targets.length){try{const scores=await request("/api/arcade/scores?mine_only=1");const elements=new Map(targets.map(x=>[x.gameKey,x.element]));(scores.mine||[]).forEach(row=>{const el=elements.get(row.game_key);if(!el)return;const cloud=Number(row.best_score);if(!Number.isFinite(cloud)||cloud<0)return;const local=Number.parseInt(el.textContent,10);el.textContent=String(Math.max(Number.isFinite(local)?local:0,cloud));});}catch{}}}}catch{if(signedInUser)accountEpoch++;signedInUser=null;revisions.clear();if(status)status.textContent="Arcade account sync is temporarily unavailable. Your current game still works.";}}const revisions=new Map();const revisionKey=(gameKey,saveKey)=>JSON.stringify([signedInUser?.id,gameKey,saveKey]);// Do not carry a read or a revision into a different signed-in session.
function requireSameAccount(epoch){if(!signedInUser||accountEpoch!==epoch)throw new Error("Your account changed. Reload the game before syncing.");}
async function loadProgress(gameKey,saveKey="autosave"){
 if(!signedInUser)throw new Error("Sign in to load progress across devices.");
 const epoch=accountEpoch,key=revisionKey(gameKey,saveKey);
 const d=await request("/api/arcade/progress?game="+encodeURIComponent(gameKey)+"&save_key="+encodeURIComponent(saveKey));
 requireSameAccount(epoch);
 const row=(d.saves||[]).find(s=>s.save_key===saveKey);
 if(row&&(!row.save_data||typeof row.save_data!=="object"||Array.isArray(row.save_data))){
  revisions.set(key,-1);throw new Error("Existing cloud save has an unsupported format.");
 }
 revisions.set(key,row?Number(row.revision||1):0);return row?row.save_data:null;
}
async function saveProgress(gameKey,saveData,saveKey="autosave",schemaVersion=1,expectedRevision){
 if(!signedInUser)throw new Error("Sign in to save progress across devices.");
 const epoch=accountEpoch,key=revisionKey(gameKey,saveKey);
 if(!Number.isSafeInteger(expectedRevision)||expectedRevision<0){
  if(revisions.has(key)){
   expectedRevision=revisions.get(key);
   if(expectedRevision<0)throw new Error("Cloud save conflict: reload progress before saving again.");
  }else{
   const d=await request("/api/arcade/progress?game="+encodeURIComponent(gameKey)+"&save_key="+encodeURIComponent(saveKey));
   requireSameAccount(epoch);
   const row=(d.saves||[]).find(s=>s.save_key===saveKey);
   if(row)throw new Error("Restore existing cloud progress before saving.");
   expectedRevision=0;revisions.set(key,expectedRevision);
  }
 }
 const body={game_key:gameKey,save_key:saveKey,schema_version:schemaVersion,save_data:saveData,expected_revision:expectedRevision,expected_user_id:Number(signedInUser.id)};
 try{
  const result=await request("/api/arcade/progress",{method:"PUT",body:JSON.stringify(body)});
  requireSameAccount(epoch);
  revisions.set(key,Number(result.revision||expectedRevision+1));return result;
 }catch(error){
  if(error.status===409&&accountEpoch===epoch)revisions.set(key,-1);
  throw error;
 }
}
async function recordScore(gameKey,score,progress={},options={}){
 if(!signedInUser){
  if(status)status.innerHTML='<a href="/auth.html?next='+encodeURIComponent(location.pathname+location.hash)+'">Sign in</a> to save this score and join the leaderboard.';
  return {saved:false};
 }
 const normalized=Math.max(0,Math.floor(Number(score)||0)),epoch=accountEpoch;
 let result;
 try{result=await request("/api/arcade/scores",{method:"POST",body:JSON.stringify({game_key:gameKey,score:normalized})});}
 catch(error){if(status)status.textContent="Score could not sync: "+error.message;return {saved:false,error:error.message};}
 let progressSaved=false;
 // Old cached cabinet bridges did not distinguish restored saves from rejected ones.
 const progressPaused=options.saveGameProgress===false||
  (progress.source==="account-bridge"&&options.saveGameProgress!==true);
 if(!progressPaused){
  try{
   requireSameAccount(epoch);
   if(!revisions.has(revisionKey(gameKey,"autosave")))throw new Error("Restore progress before updating autosave.");
   await saveProgress(gameKey,{...progress,lastScore:normalized,lastPlayedAt:new Date().toISOString()},"autosave",1);
   progressSaved=true;
  }catch{}
 }
 if(status&&accountEpoch===epoch)status.textContent=progressPaused?"Score saved to the leaderboard. Cloud progress was left unchanged.":
  progressSaved?"Score saved to your account. Best score: "+result.score.best_score+".":
  "Score saved to the leaderboard, but game progress could not sync. Best score: "+result.score.best_score+".";
 return {saved:true,progressSaved,...result};
}
const recordScoreOnly=(gameKey,score)=>recordScore(gameKey,score,{}, {saveGameProgress:false});
window.AshFallArcade={request,loadProgress,saveProgress,recordScore,recordScoreOnly,refreshUser,get user(){return signedInUser;}};window.AshFallArcade.ready=refreshUser(false);
function installHostedGameIssueReport(){
  if(!/^\/arcade\/hosted\//.test(location.pathname))return;
  if(document.querySelector('script[src*="arcade-account-bridge.js"]'))return;
  if(document.querySelector('a[href*="github.com/xxxghostfacekidxxx-glitch/Knightfall/issues/new"],#report,[data-report-issue]'))return;
  const gameTitle=(document.title||"Arcade game").replace(/\s*[|·-]\s*(Chaos Cartridge|Ash-Fall).*$/i,"").trim()||"Arcade game";
  const report=document.createElement("a");
  report.className="af-hosted-game-report";
  report.href="https://github.com/xxxghostfacekidxxx-glitch/Knightfall/issues/new?title="+encodeURIComponent("Arcade issue: "+gameTitle)+"&body="+encodeURIComponent("Game: "+gameTitle+"\nPage: "+location.href+"\n\nWhat happened?\n\nSteps to reproduce:\n\nDevice/browser (optional): "+navigator.userAgent);
  report.target="_blank";
  report.rel="noopener noreferrer";
  report.textContent="Report game issue ↗";
  report.setAttribute("aria-label","Report a problem with "+gameTitle+" on GitHub");
  const style=document.createElement("style");
  style.textContent=".af-hosted-game-report{position:fixed;right:max(12px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));z-index:9997;display:inline-flex;align-items:center;justify-content:center;max-width:calc(100vw - 24px);padding:.72rem .95rem;border:1px solid #ff5edb70;border-radius:999px;background:linear-gradient(120deg,#191323f5,#0d1716f5);box-shadow:0 6px 24px #0009;color:#c7a77c!important;font:850 .78rem/1.2 system-ui,sans-serif;text-decoration:none!important;letter-spacing:.01em}.af-hosted-game-report:hover,.af-hosted-game-report:focus-visible{border-color:#c7a77c;background:#151d19;outline:2px solid #c7a77c;outline-offset:2px}@media(max-width:480px){.af-hosted-game-report{right:10px;bottom:max(10px,env(safe-area-inset-bottom));padding:.65rem .8rem;font-size:.72rem}}@media(prefers-reduced-motion:reduce){.af-hosted-game-report{transition:none}}";
  document.head.appendChild(style);
  document.body.appendChild(report);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",installHostedGameIssueReport,{once:true});else installHostedGameIssueReport();
})();