import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
const source=read("backend/src/index.js");
const settings=source.slice(source.indexOf("async function getSettings(env, keys)"),source.indexOf("function slugify(value)"));
const auth=source.match(/async function getUser\(request, env\) \{[^\n]+\}/)?.[0];
const accountRead=source.match(/async function readAuthenticatedAccount\(env,userId\) \{[^\n]+\}/)?.[0];
test("public settings preserve defaults and explicit empty values in one bound database read",async()=>{
 const getSettings=new Function("SETTING_DEFAULTS",settings+";return getSettings")({maintenance_mode:"false",site_name:"Knightfall",ticker_lord_vader:"fallback"});
 let queries=0;
 const env={DB:{prepare(sql){
  queries++;assert.equal(sql,"SELECT key,value FROM site_settings WHERE key IN (?,?,?,?)");
  return {bind(...args){assert.deepEqual(args,["maintenance_mode","site_name","ticker_lord_vader","ticker_inquisitor"]);return this},
   all:async()=>({results:[{key:"site_name",value:"Ash-Fall"},{key:"ticker_lord_vader",value:""}]})};
 }}};
 assert.deepEqual(await getSettings(env,["maintenance_mode","site_name","ticker_lord_vader","ticker_inquisitor"]),{maintenance_mode:"false",site_name:"Ash-Fall",ticker_lord_vader:"",ticker_inquisitor:null});
 assert.deepEqual(await getSettings(env,[]),{});assert.equal(queries,1);
});
test("authentication uses one account query without allowing suspended or service identities",async()=>{
 let queries=0,deletes=[],account={id:7,status:"active",role:"member"},bot=false,session=true;
 const env={DB:{prepare(sql){
  queries++;assert.match(sql,/NOT EXISTS\(SELECT 1 FROM god_bot_accounts WHERE user_id=users.id\)/);
  return {bind(id){assert.equal(id,7);return this},first:async()=>bot?null:account};
 }},SESSIONS:{delete:async key=>deletes.push(key)}};
 const readAccount=new Function("staffCapabilities",accountRead+";return readAuthenticatedAccount")(()=>({rank_name:"Member"}));
 const getUser=new Function("getSession","getCookie","readAuthenticatedAccount","staffCapabilities","SESSION_COOKIE",auth+";return getUser")(async()=>session?{user_id:7,...(account.role==="god"&&account.is_lord_vader===1?{privileged_login_verified:true,privileged_login_track:"lord_vader"}:{})}:null,()=>"fixture",readAccount,()=>({rank_name:"Member"}),"session");
 assert.equal((await getUser({},env)).rank_name,"Member");assert.equal(queries,1);
 bot=true;assert.equal(await getUser({},env),null);assert.equal(deletes.length,1);
 bot=false;account={...account,status:"suspended"};assert.equal(await getUser({},env),null);assert.equal(deletes.length,2);
 account={id:7,status:"active",role:"god",is_lord_vader:0};assert.equal(await getUser({},env),null,"a second GOD-role account must not authenticate");assert.equal(deletes.length,3);
 account={id:7,status:"active",role:"god",is_lord_vader:1};assert.equal((await getUser({},env)).rank_name,"Member","the owner identity remains authenticated");
 session=false;assert.equal(await getUser({},env),null);assert.equal(queries,5);
});
test("optional floating chat tools are gated by panel visibility and coalesce refreshes",()=>{
 const chat=read("public/chat-bubbles.js");
 assert.match(chat,/if\(optionalToolsPending\)return optionalToolsPending/);
 assert.match(chat,/optionalToolsPending=Promise.allSettled\(jobs\)/);
 assert.match(chat,/if\(state.visible\)\{\s*void loadOptionalChatTools\(\)/);
 assert.match(chat,/if\(!window.ChaosphereSend\)import\(/);
});
test("lunar header skips hidden documents and does not repaint an unchanged phase",()=>{
 const moon=read("public/moon-widget.mjs");
 assert.match(moon,/if\(document.hidden\|\|pending\|\|Date.now\(\)-lastRefresh<55_000\)return/);
 assert.match(moon,/if\(index===lastIndex\)return/);
 assert.match(moon,/window\.requestIdleCallback\(\(\)=>\{void refresh\(\);schedule\(\);?\}/);
 assert.doesNotMatch(moon,/lunarSnapshot\(/);
});


test("shared runtime avoids unchanged geometry and theme storage writes",()=>{
 const dock=read("public/miss-chaos-dock.js"),theme=read("public/theme-crew-runtime.js");
 assert.match(dock,/root\.style\.getPropertyValue\(name\)!==value/);
 assert.match(dock,/obstacleCache=null/);
 assert.match(dock,/!el\.isConnected/);
 assert.match(theme,/localStorage\.getItem\(LIVE_CACHE\)!==serialized/);
 assert.match(theme,/signal:controller\.signal/);
 assert.match(theme,/finally\{clearTimeout\(timeout\)\}/);
});
test("Eye private artwork ignores stale refreshes and failed views can retry",()=>{
 const eye=read("public/eye-of-horus.js");
 assert.match(eye,/if\(version!==artworkVersion\)return/);
 assert.match(eye,/loaded\.delete\("art"\)/);
 assert.match(eye,/loaded\.delete\("forge"\)/);
});

test("Eye request metrics stay local and shared reads have bounded timeouts",()=>{
 const eye=read("public/eye-of-horus.js");
 assert.match(eye,/const pendingReads=new Map/);
 assert.match(eye,/if\(!read\)pendingReads\.clear\(\)/);
 assert.match(eye,/setTimeout\(\(\)=>controller\.abort\(\),20000\)/);
 assert.match(eye,/requestStats\.active--/);
});
test("floating chat polling suspends while hidden or offline",()=>{
 const chat=read("public/chat-bubbles.js");
 assert.match(chat,/if\(document\.hidden\)stopPolling\(\);else startPolling\(\)/);
 assert.match(chat,/addEventListener\("offline",stopPolling\)/);
 assert.match(chat,/addEventListener\("online",startPolling\)/);
});
test("unchanged quiet task refresh does not rebuild the board",()=>{
 const handoff=read("public/ai-handoff.js");
 assert.match(handoff,/if\(needsRender\)render\(\)/);
});

test("shared navigation suspends periodic notification and activity work in background tabs",()=>{
 const nav=read("public/nav.js");
 assert.match(nav,/function scheduleNotificationRefresh\(\)/);
 assert.match(nav,/const scheduleActivityPing=\(\)=>/);
 assert.match(nav,/if\(!memberAuthenticated\|\|document\.hidden\|\|navigator\.onLine===false\)return/);
 assert.match(nav,/if\(notificationTimer\)clearTimeout\(notificationTimer\)/);
 assert.match(nav,/if\(activityTimer\)clearTimeout\(activityTimer\)/);
 assert.doesNotMatch(nav,/setInterval\(refreshNotifications,\s*45000\)/);
 assert.doesNotMatch(nav,/setInterval\(pingActivity,\s*120000\)/);
});

test("floating dock scopes class mutation observation to modal candidates",()=>{
 const dock=read("public/miss-chaos-dock.js");
 assert.match(dock,/const modalClassSelector='dialog,\[role="dialog"\],\[aria-modal\],\[data-overlay-blocking\]'/);
 assert.match(dock,/modalClasses\.observe\(node,\{attributes:true,attributeFilter:\['class'\]\}\)/);
 assert.match(dock,/observer\.observe\(document\.body,\{childList:true,subtree:true,attributes:true,attributeFilter:\['open','hidden','aria-modal','aria-hidden','data-overlay-blocking'\]\}\)/);
 assert.doesNotMatch(dock,/attributeFilter:\['open','hidden','aria-modal','aria-hidden','class','data-overlay-blocking'\]/);
 assert.match(dock,/if\(cacheInvalidated\)obstacleCache=null/);
 assert.match(dock,/if\(removedModal\)rebuildModalObservers\(\)/);
});

test("shared theme and lunar header polling suspend timers in hidden documents",()=>{
 const theme=read("public/theme-crew-runtime.js"),moon=read("public/moon-widget.mjs");
 assert.match(theme,/const scheduleRefresh=\(\)=>/);
 assert.match(theme,/document\.visibilityState==="hidden"\)\{if\(refreshTimer\)clearTimeout\(refreshTimer\)/);
 assert.doesNotMatch(theme,/window\.setInterval\(\(\)=>refresh\(\)/);
 assert.match(moon,/const schedule=\(\)=>/);
 assert.match(moon,/if\(disposed\|\|document\.hidden\)return/);
 assert.doesNotMatch(moon,/setInterval\(refresh,60_000\)/);
});

test("pet and lunar pages stop recurring UI timers while hidden",()=>{
 const moonology=read("public/moonology.mjs"),room=read("public/mascot-room.js");
 const pets=read("public/mascot-pets.js"),deck=read("public/mascot-sanctuary-deck.js");
 assert.match(moonology,/const scheduleSkyRefresh=\(\)=>/);
 assert.match(moonology,/if\(document\.hidden\)stopSkyRefresh\(\)/);
 assert.doesNotMatch(moonology,/setInterval\(updateSky/);
 assert.match(room,/function scheduleCareRefresh\(\)/);
 assert.match(room,/if\(document\.hidden\)stopCareRefresh\(\)/);
 assert.doesNotMatch(room,/setInterval\(\(\)=>\{if\(!document\.hidden&&selected&&!visitor\)/);
 assert.match(pets,/function scheduleCareRefresh\(\)/);
 assert.match(pets,/if\(document\.hidden\)stopCareRefresh\(\)/);
 assert.doesNotMatch(pets,/setInterval\(\(\)=>\{if\(!document\.hidden\)/);
 assert.match(deck,/function scheduleOverviewRefresh\(\)/);
 assert.match(deck,/if\(document\.hidden\)stopOverviewRefresh\(\)/);
 assert.doesNotMatch(deck,/setInterval\(\(\)=>\{if\(!document\.hidden\)overview/);
});

test("memo communications poll only the active foreground pane",()=>{
 const memo=read("public/memo-communications.js");
 assert.match(memo,/function scheduleChatPoll\(\)/);
 assert.match(memo,/function scheduleMailPoll\(\)/);
 assert.match(memo,/if\(!alive\(\)\)return/);
 assert.match(memo,/document\.addEventListener\('visibilitychange',syncPollers\)/);
 assert.doesNotMatch(memo,/chatTimer=setInterval/);
 assert.doesNotMatch(memo,/mailTimer=setInterval/);
});

test("memo and async arcade refresh loops are foreground-only one-shot timers",()=>{
 const memo=read("public/memo-communications.js"),arcade=read("public/arcade/async-play.js");
 assert.match(memo,/function scheduleChatPoll\(\)/);
 assert.match(memo,/function scheduleMailPoll\(\)/);
 assert.match(memo,/window\.addEventListener\('pagehide',stopPollers\)/);
 assert.doesNotMatch(memo,/chatTimer=setInterval|mailTimer=setInterval/);
 assert.match(arcade,/function scheduleMatchRefresh\(\)/);
 assert.match(arcade,/if\(document\.hidden\)stopMatchRefresh\(\)/);
 assert.match(arcade,/window\.addEventListener\('pagehide',stopMatchRefresh\)/);
 assert.doesNotMatch(arcade,/setInterval\(\(\)=>\{if\(!document\.hidden\)refreshMatches/);
});

test("pet and sanctuary UI avoid rebuilding or rewriting unchanged controls",()=>{
 const pets=read("public/mascot-pets.js"),room=read("public/mascot-room.js"),deck=read("public/mascot-sanctuary-deck.js");
 assert.match(deck,/overviewFingerprint/);
 assert.match(deck,/if\(signature===overviewFingerprint\)return/);
 assert.match(pets,/if\(b\.disabled!==disabled\)b\.disabled=disabled/);
 assert.match(room,/if\(button\.disabled!==disabled\)button\.disabled=disabled/);
});
