(()=>{'use strict';
const tag=document.currentScript;if(!tag)return;
const gameId=tag.dataset.gameId;if(!gameId)return;
const mode=tag.dataset.scoreMode||'score';
const scoreSelector=tag.dataset.scoreSelector||'#score,#score-val,#scoreLabel,#points,#playerScore,.score-big,.score,#moves,#wave';
const overSelector=tag.dataset.overSelector||'#game-over,#gameOver,#gameover,#over-overlay,#overOverlay,.game-over,.gameover,[data-game-over="true"],[data-state="over"],.overlay,.modal,[role="dialog"],#status,#message,#winMessage,#timer';
const shellCss=document.createElement('style');shellCss.textContent='.af-arcade-nav{position:sticky;top:0;z-index:9998;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;max-width:1240px;margin:0 auto 12px;padding:10px clamp(12px,3vw,22px);background:linear-gradient(110deg,#111522f5,#1a1022f5);border:1px solid #ff5edb42;border-top:2px solid #ff5edb;border-radius:0 0 12px 12px;box-shadow:0 8px 28px #0005;font:800 12px/1.3 system-ui,sans-serif}.af-arcade-nav .af-arcade-brand{color:#ff5edb;letter-spacing:.14em;text-decoration:none}.af-arcade-nav .af-arcade-links{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.af-arcade-nav a{color:#c6ff45;text-decoration:none}.af-arcade-nav a:hover{text-decoration:underline}.af-arcade-nav .af-arcade-current{color:#aeb9cb;font-weight:650;max-width:45vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}@media(max-width:560px){.af-arcade-nav{padding:8px 10px;gap:6px}.af-arcade-nav .af-arcade-current{display:none}.af-arcade-nav .af-arcade-links{gap:9px}}:fullscreen .af-arcade-nav{display:none}';document.head.appendChild(shellCss);
const nav=document.createElement('nav');nav.className='af-arcade-nav';nav.setAttribute('aria-label','Ash-Fall arcade navigation');
const brand=document.createElement('a');brand.className='af-arcade-brand';brand.href='/';brand.textContent='ASH-FALL';
const links=document.createElement('div');links.className='af-arcade-links';
const current=document.createElement('span');current.className='af-arcade-current';current.textContent=(document.title||'Arcade Game').replace(/\s*[|·-]\s*(Chaos Cartridge|Ash-Fall).*$/i,'');
const shelf=document.createElement('a');shelf.href='/chaos-cartridge.html';shelf.textContent='Chaos Cartridge';
const licenses=document.createElement('a');licenses.href='/arcade/arcade-license-guide.html';licenses.textContent='Licenses';
const report=document.createElement('a');report.className='af-report';report.textContent='Report issue';report.target='_blank';report.rel='noopener noreferrer';
const reportTitle=(document.title||'Arcade game').replace(/\s*[|·-]\s*(Chaos Cartridge|Ash-Fall).*$/i,'').trim()||'Arcade game';
const reportBody='Game: '+reportTitle+'\nPage: '+location.href+'\n\nWhat happened?\n\nSteps to reproduce:\n\nDevice/browser (optional): '+navigator.userAgent;
report.href='https://github.com/xxxghostfacekidxxx-glitch/Knightfall/issues/new?title='+encodeURIComponent('Arcade issue: '+reportTitle)+'&body='+encodeURIComponent(reportBody);
report.setAttribute('aria-label','Report a problem with '+reportTitle+' on GitHub');
links.append(current,shelf,licenses,report);nav.append(brand,links);
if(document.body&&!document.querySelector('.af-arcade-nav'))document.body.insertBefore(nav,document.body.firstChild);
const status=document.createElement('p');status.className='af-account-bridge-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.textContent='Checking account score sync…';
const css=document.createElement('style');css.textContent='.af-account-bridge-status{max-width:760px;margin:10px auto;padding:9px 12px;border:1px solid #ffffff24;border-radius:10px;background:#101521;color:#aeb9cb;font:12px/1.5 system-ui,sans-serif;text-align:center}.af-account-bridge-status a{color:#a8ff48;font-weight:800}.af-arcade-nav .af-report{color:#ff5edb}';document.head.appendChild(css);document.body.appendChild(status);
const signIn=()=>{status.textContent='Sign in to sync this game score across devices. ';const a=document.createElement('a');a.href='/auth.html?next='+encodeURIComponent(location.pathname);a.textContent='Sign in';status.appendChild(a)};
const visible=el=>{if(!el)return false;const st=getComputedStyle(el),r=el.getBoundingClientRect();return st.display!=='none'&&st.visibility!=='hidden'&&Number(st.opacity||1)>0&&r.width>0&&r.height>0};
function stateSnapshot(){for(const fn of [window.exportSaveState,window.getSaveState,window.serializeGameState,window.__st,window.getGameState,window.getState])if(typeof fn==='function'){try{const v=fn();if(v&&typeof v==='object'){const json=JSON.stringify(v);if(json&&json.length<=30000)return JSON.parse(json)}}catch(e){}}return null}
function restoreSaveState(saved){if(!saved||typeof saved!=='object')return false;const payload=saved.serialized&&typeof saved.serialized==='object'?saved.serialized:(saved.gameState&&typeof saved.gameState==='object'?saved.gameState:null);if(!payload)return false;for(const fn of [window.importSaveState,window.restoreSaveState,window.loadSaveState,window.deserializeGameState,window.setGameState])if(typeof fn==='function'){try{if(fn(payload)!==false)return true}catch(e){}}return false}
let lastAutosaveAt=0,autosaveBusy=false,cloudReady=false,cloudOwner=null,restoreOwner=null;
async function autosave(score){if(!cloudReady||autosaveBusy||Date.now()-lastAutosaveAt<14000)return;lastAutosaveAt=Date.now();autosaveBusy=true;try{const api=await getApi();if(api.ready)await api.ready;if(typeof api.refreshUser!=='function')return;await api.refreshUser();if(!api.user||String(api.user.id)!==cloudOwner){cloudReady=false;return}if(typeof api.saveProgress!=='function')return;const state=stateSnapshot();if(state===null)return;const data={schema:1,game:gameId,score:Math.max(0,Math.floor(Number(score)||runPeak||0)),bestScore:Math.max(0,Math.floor(Number(runPeak)||0)),source:'account-bridge-autosave',savedAt:new Date().toISOString(),serialized:state};await api.saveProgress(gameId,data,'autosave',1)}catch(e){}finally{autosaveBusy=false}}
function parseNumber(el){if(!el)return null;const raw=String(('value'in el&&el.value)||el.innerText||el.textContent||'').replace(/,/g,'');const m=raw.match(/-?\d+(?:\.\d+)?/);if(!m)return null;const n=Number(m[0]);return Number.isFinite(n)?Math.floor(n):null}
function readScore(state){if(typeof window.isGameActive==='function'){try{if(!window.isGameActive())return null}catch(e){}}if(state){for(const k of ['score','points','currentScore','scoreValue','pointsEarned'])if(typeof state[k]==='number'&&Number.isFinite(state[k]))return Math.max(0,Math.floor(state[k]))}if(mode==='completion')return null;let el=null;try{el=document.querySelector(scoreSelector)}catch(e){}let n=parseNumber(el);if(n===null)return null;if(mode==='moves')return n>0?Math.max(1,100000-n*100):null;if(mode==='wave'){try{if(typeof window.isGameActive==='function'&&!window.isGameActive())return null}catch(e){}return n>0?Math.max(1,n*100):null;}return Math.max(0,n)}
function stateOver(state){if(typeof window.isGameOver==='function'){try{if(window.isGameOver())return true}catch(e){}}if(!state)return false;if(state.gameOver===true||state.over===true||state.finished===true||state.completed===true||state.solved===true||state.won===true)return true;const v=String(state.phase||state.status||state.state||'').toLowerCase();return ['over','gameover','game-over','won','lost','finished','complete','completed','solved'].includes(v)}
function overlayOver(){let nodes=[];try{nodes=document.querySelectorAll(overSelector)}catch(e){return false}const rx=/game\s*over|you lose|you died|try again|victory|you win|level complete|round over|time.?s up|defeat|failed|finished|completed|well done|winner|solved|game ended|out of lives|no lives|game complete|run ended|congratulations|all levels|board cleared|out of guesses/i;for(const el of nodes){if(!visible(el))continue;const text=String(el.innerText||el.textContent||'').trim();if(rx.test(text)&&!/how to play|instructions|ready to start|press start/i.test(text))return true}return false}
let active=false,submitted=false,runPeak=0,lastScore=0,graceUntil=0,apiPromise=null;
function getApi(){if(window.AshFallArcade)return Promise.resolve(window.AshFallArcade);if(apiPromise)return apiPromise;apiPromise=new Promise((resolve,reject)=>{let el=[...document.scripts].find(x=>x.src.includes('/arcade-save.js'));if(el){el.addEventListener('load',()=>window.AshFallArcade?resolve(window.AshFallArcade):reject(new Error('Account helper did not initialize')),{once:true});el.addEventListener('error',reject,{once:true});setTimeout(()=>window.AshFallArcade?resolve(window.AshFallArcade):reject(new Error('Account helper timed out')),5000)}else{el=document.createElement('script');el.src='/arcade-save.js';el.onload=()=>window.AshFallArcade?resolve(window.AshFallArcade):reject(new Error('Account helper did not initialize'));el.onerror=reject;document.head.appendChild(el)}});return apiPromise}
function begin(){active=true;submitted=false;runPeak=0;lastScore=0;graceUntil=Date.now()+1400}
async function finish(score,reason){
 if(submitted)return;
 const finalScore=Math.max(0,Math.floor(Number.isFinite(Number(score))?Number(score):runPeak));
 submitted=true;active=false;
 try{
  const api=await getApi();
  if(api.ready)await api.ready;
  if(!api.user){signIn();return}
  if(typeof api.refreshUser!=='function'){status.textContent='Could not verify the account. This run stays local.';return}
  const owner=String(api.user.id);
  await api.refreshUser();
  if(!api.user){signIn();return}
  if(String(api.user.id)!==owner||(restoreOwner!==null&&restoreOwner!==owner)){
   cloudReady=false;
   status.textContent='Account changed. This run stays local; reload to sync.';
   return;
  }
  const maySaveProgress=cloudReady&&cloudOwner===owner;
  const progress={score:finalScore,bestScore:Math.max(finalScore,runPeak),source:'account-bridge',reason,completionOnly:mode==='completion',savedAt:new Date().toISOString()};
  // Finishing a run may still post a score, but cannot replace a save we failed to load or apply.
  if(maySaveProgress){const state=stateSnapshot();if(state!==null)progress.serialized=state;}
  const mayWriteSave=maySaveProgress&&!!progress.serialized;
  // An older cached helper would silently ignore a new options argument.
  // Require the separate score-only method before syncing without progress.
  if(!mayWriteSave&&typeof api.recordScoreOnly!=='function'){
   status.textContent='Cloud progress was left unchanged. Reload before syncing this score.';
   return;
  }
  const result=await (mayWriteSave?api.recordScore(gameId,finalScore,progress,{saveGameProgress:true}):api.recordScoreOnly(gameId,finalScore));
  status.textContent=result?.saved?
   result.progressSaved===false||!mayWriteSave?'Score saved to the leaderboard. Cloud progress was left unchanged.':'Score saved to your Ash-Fall account leaderboard.':
   'Run ended; account score sync did not complete.';
 }catch(e){status.textContent='Local play still works; account score sync is unavailable.'}
}
document.addEventListener('ashfall:arcade-started',event=>{
 if(event.detail?.gameId===gameId)begin();
});
document.addEventListener('ashfall:arcade-finished',event=>{
 const detail=event.detail||{};
 if(detail.gameId!==gameId)return;
 const finalScore=Number(detail.score);
 if(!Number.isFinite(finalScore)||finalScore<0)return;
 runPeak=Math.max(runPeak,finalScore);
 finish(finalScore,'original-game-finished');
});
const startSelector='#start,#btn-start,#btnStart,#startBtn,#btn-again,#btn-restart,#restart,#restartBtn,.start-button,[data-action="start"]';
document.addEventListener('click',e=>{if(e.target&&e.target.closest&&e.target.closest(startSelector))begin()});document.addEventListener('keydown',e=>{if(!active&&!document.querySelector(startSelector)&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','Enter','w','a','s','d','W','A','S','D'].includes(e.key))begin()});
document.addEventListener('pointerdown',e=>{if(e.target&&e.target.closest&&e.target.closest('canvas,svg,.board,.game-board,.keyboard,#keyboard,#grid,[data-game-surface]')){if(!overlayOver()&&!active)begin()}});
function sample(){const state=stateSnapshot(),score=readScore(state);if(typeof window.isGameActive==='function'){try{if(window.isGameActive()&&!active&&!submitted){active=true;runPeak=score===null?0:score}}catch(e){}}if(score!==null&&score>0){if(!active&&!submitted){active=true;runPeak=score}runPeak=Math.max(runPeak,score)}if(active&&(stateOver(state)||overlayOver())){finish(score!==null?Math.max(runPeak,score):runPeak,stateOver(state)?'state-complete':'overlay-complete');lastScore=score===null?lastScore:score;return}if(active&&mode!=='moves'&&score===0&&lastScore>0&&Date.now()>graceUntil){finish(lastScore,'score-reset');runPeak=0;active=false;submitted=true;lastScore=0;return}if(score!==null)lastScore=score;if(active&&Date.now()-lastAutosaveAt>=15000)autosave(score!==null?Math.max(runPeak,score):runPeak)}
getApi().then(async api=>{if(api.ready)await api.ready;if(api.user){try{const owner=restoreOwner=String(api.user.id);const saved=await api.loadProgress(gameId);if(typeof api.refreshUser!=='function'){status.textContent='Could not verify the account. Cloud progress was left unchanged.';return}await api.refreshUser();if(!api.user){signIn();return}if(String(api.user.id)!==owner){status.textContent='Account changed. Reload to sync this game.';return}const restored=restoreSaveState(saved);cloudOwner=owner;cloudReady=saved==null||restored;status.textContent='Signed in. Account leaderboard enabled.'+(saved&&saved.bestScore?' Account best: '+Number(saved.bestScore).toLocaleString()+'.':'')+(restored?' Cloud save restored.':cloudReady?'':' Cloud autosave paused: existing save could not be restored.')}catch{status.textContent='Signed in. Account leaderboard enabled; cloud save details unavailable.'}}else signIn()}).catch(()=>{status.textContent='Account service unavailable; local play still works.'});
setInterval(sample,350);
})();
