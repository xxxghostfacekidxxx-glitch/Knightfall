import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {Script,runInNewContext} from "node:vm";
const html=readFileSync(new URL("../public/messages.html",import.meta.url),"utf8");
const extras=readFileSync(new URL("../public/chaosphere-extras.js",import.meta.url),"utf8");
const themes=readFileSync(new URL("../public/chaosphere-themes.js",import.meta.url),"utf8");
const inline=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(x=>x[1]).find(source=>source.includes("const conversationDrafts=new Map();")&&source.includes("async function startDirectMessage("));
test("inbox script remains valid JavaScript",()=>assert.doesNotThrow(()=>new Script(inline)));
test("unchanged message pages do not rebuild the entire DOM on each refresh",()=>{
 assert.match(inline,/function messageFingerprint\(messages\)/);
 assert.match(inline,/latestRenderedFingerprint===messageFingerprint\(incoming\)/);
 assert.match(inline,/updateDeliveryStatus\(\);return/);
 assert.match(inline,/data-created-at/);
});

test("message refresh patches only changed rows and binary-inserts new rows from one DOM snapshot",()=>{
 assert.match(inline,/function patchMessages\(messages\)/);
 const start=inline.indexOf("function patchMessages(messages){");
 const end=inline.indexOf("const messageMetadataRefreshes=new Map();",start);
 assert.ok(start>=0&&end>start,"incremental transcript patcher is present");
 const patch=inline.slice(start,end);
 for(const fragment of [
  'const orderedArticles=[...box.querySelectorAll("article[data-message]")]',
  'current&&current.dataset.renderKey===key',
  'current.replaceWith(node)',
  'while(low<high)',
  'box.insertBefore(node,orderedArticles[low]||null)',
  'orderedArticles.splice(low,0,node)',
  'incomingIds.size?Math.min(...incomingIds):Infinity'
 ])assert.ok(patch.includes(fragment),"transcript patcher includes "+fragment);
 assert.ok(!patch.includes('querySelectorAll("[data-message]").find'),"new rows do not trigger repeated full transcript searches");
 assert.match(inline,/patchMessages\(incoming\)/);
 assert.doesNotMatch(inline,/renderMessages\(incoming,false,false\)/);
});
test("bookmark refreshes avoid rewriting controls whose state is unchanged",()=>{
 const start=inline.indexOf("function updateBookmarkButtons()");
 const end=inline.indexOf("function drawBookmarks()",start);
 assert.ok(start>=0&&end>start,"bookmark updater is present");
 const source=inline.slice(start,end);
 assert.match(source,/if\(b\.textContent!==label\)b\.textContent=label/);
 assert.match(source,/if\(b\.getAttribute\("aria-pressed"\)!==pressed\)b\.setAttribute/);
});
test("stable transcript refreshes preserve date separators and unread marker nodes",()=>{
 const start=inline.indexOf("let transcriptDecorationKey=null;");
 const end=inline.indexOf("function updateScrollLatest()",start);
 assert.ok(start>=0&&end>start,"transcript decoration helpers are present");
 const source=inline.slice(start,end);
 assert.match(source,/key===transcriptDecorationKey\)return/);
 assert.match(source,/article\.dataset\.senderId/);
 assert.match(source,/article\.dataset\.createdAt/);
 assert.match(source,/existing&&existing\.nextElementSibling===hit\)return/);
 assert.match(source,/existing\?\.remove\(\)/);
});
test("transcript decoration cache is invalidated when rendered message nodes are replaced",()=>{
 assert.match(inline,/if\(!append\)\{transcriptDecorationKey=null;/);
 const start=inline.indexOf("function patchMessages(messages){");
 const end=inline.indexOf("const messageMetadataRefreshes=new Map();",start);
 const patch=inline.slice(start,end);
 assert.match(patch,/let transcriptChanged=false/);
 assert.match(patch,/current\.replaceWith\(node\);transcriptChanged=true/);
 assert.match(patch,/box\.insertBefore\(node,orderedArticles\[low\]\|\|null\);transcriptChanged=true/);
 assert.match(patch,/if\(transcriptChanged\)transcriptDecorationKey=null/);
});
test("reaction and attachment metadata responses cannot update a switched or replaced transcript",()=>{
 for(const [name,startText,endText] of [
  ["reactions","async function performRefreshReactions","function refreshReactions()"],
  ["attachments","async function performRefreshAttachments","function refreshAttachments()"]
 ]){
  const start=inline.indexOf(startText),end=inline.indexOf(endText,start);
  assert.ok(start>=0&&end>start,name+" refresh implementation is present");
  const source=inline.slice(start,end);
  assert.match(source,/token=conversationLoadToken/,name+" captures the conversation load epoch");
  assert.match(source,/token!==conversationLoadToken/,name+" rejects stale responses");
  assert.match(source,/!article\.isConnected/,name+" checks node connectivity");
  assert.match(source,/contains\(article\)/,name+" verifies the article still belongs to the active transcript");
 }
});
test("unchanged inbox snapshots do not rebuild the conversation list during fallback refresh",()=>{
 assert.match(inline,/function inboxFingerprint\(items\)/);
 assert.match(inline,/const fingerprint=inboxFingerprint\(conversations\),inboxChanged=fingerprint!==lastInboxFingerprint/);
 assert.match(inline,/if\(inboxChanged\)drawConversations\(\)/);
 const loader=inline.slice(inline.indexOf("async function loadConversations"),inline.indexOf("async function refreshGameInvitesForConversation"));
 assert.doesNotMatch(loader,/maybeNotifyUnread\(\);drawConversations\(\)/);
});
test("message read status can change without rerendering or resetting scroll",()=>{
 assert.match(inline,/function updateDeliveryStatus\(\)/);
 assert.match(inline,/other_last_read_message_id/);
 assert.match(inline,/other_last_read_at/);
 assert.match(inline,/label\.textContent=seen\?"Seen":"Sent"/);
});
const scheduler=inline.slice(inline.indexOf("const DISCONNECTED_REFRESH_MS"),inline.indexOf("function scheduleLiveInboxUpdate"));
test("live connections make one heartbeat per minute instead of five, while fallback stays responsive",async()=>{
 let now=100000,reads=0,history=0;
 const document={hidden:false},live={connected:true};
 const gate=runInNewContext(scheduler+"\n({refreshLiveInbox})",{
  document,window:{KnightfallLive:live},Date:{now:()=>now},currentUser:{id:7},currentId:8,
  loadConversations:async()=>{reads++},refreshCurrent:async()=>{history++},updatePresenceLabel:()=>{}
 });
 await gate.refreshLiveInbox({urgent:true});
 for(let sec=12;sec<=60;sec+=12){now=100000+sec*1000;await gate.refreshLiveInbox();}
 assert.deepEqual([reads,history],[2,2],"Only one idle request pair after the starting sync");
 live.connected=false;now+=12000;await gate.refreshLiveInbox();
 assert.deepEqual([reads,history],[3,3],"Disconnected clients keep their 12-second catch-up");
 document.hidden=true;now+=12000;await gate.refreshLiveInbox({urgent:true});
 assert.deepEqual([reads,history],[3,3],"Hidden pages do not send urgent or periodic refreshes");
});
test("events during a refresh get one trailing update and never overlap",async()=>{
 let release,reads=0,history=0;
 const gate=runInNewContext(scheduler+"\n({refreshLiveInbox})",{
  document:{hidden:false},window:{KnightfallLive:{connected:true}},currentUser:{id:1},currentId:8,
  loadConversations:()=>{reads++;return reads===1?new Promise(done=>{release=done}):Promise.resolve()},
  refreshCurrent:async()=>{history++},updatePresenceLabel:()=>{}
 });
 const first=gate.refreshLiveInbox({urgent:true});
 gate.refreshLiveInbox({urgent:true});gate.refreshLiveInbox({urgent:true});
 assert.equal(reads,1);release();await first;await new Promise(done=>setImmediate(done));
 assert.deepEqual([reads,history],[2,2]);
});

test("live message events refresh only affected data and read receipts avoid transcript polling",()=>{
 const scheduler=inline.slice(inline.indexOf("let liveInboxDelay=0"),inline.indexOf("function startMessageLive()"));
 assert.match(scheduler,/let liveInboxEvents=new Map\(\),liveInboxNeedsResync=false,liveEventRefreshInFlight=false,liveEventRefreshAgain=false/);assert.match(scheduler,/function queueLiveInboxEvent\(event\)/);assert.match(scheduler,/liveInboxEvents\.set\(key,event\)/);assert.match(scheduler,/const events=\[\.\.\.liveInboxEvents\.values\(\)\];liveInboxEvents\.clear\(\)/);assert.match(scheduler,/if\(liveEventRefreshInFlight\)\{liveEventRefreshAgain=true;return;\}/);assert.match(scheduler,/if\(needsResync\|\|!events\.length\|\|events\.some\(item=>item\.kind==="membership"\)\)/);assert.match(scheduler,/scheduleLiveInboxUpdate\(\{resync:false\}\)/);assert.match(scheduler,/if\(liveEventRefreshAgain\)\{liveEventRefreshAgain=false;scheduleLiveInboxUpdate\(\{resync:false\}\);\}/);
 assert.match(scheduler,/events\.some\(item=>item\.kind==="membership"\)/);
 assert.match(scheduler,/const refreshThread=messages\.some\(item=>Number\(item\.conversationId\)===Number\(currentId\)\)/);
 assert.match(scheduler,/if\(refreshThread&&currentId\)await refreshCurrent\(\)/);
 assert.match(scheduler,/item\.kind!=="read"\|\|Number\(item\.conversationId\)!==Number\(currentId\)/);
 assert.match(scheduler,/conversation\.other_last_read_message_id=Math\.max/);
 assert.match(scheduler,/scheduleLiveInboxUpdate\(event\)/);
});
test("overlapping transcript refreshes collapse into one trailing authoritative read",async()=>{
 const start=inline.indexOf("let currentRefreshInFlight=null,currentRefreshAgain=false;");
 const end=inline.indexOf('$("#composer").onsubmit=',start);
 assert.ok(start>=0&&end>start,"transcript refresh coordinator is present");
 const source=inline.slice(start,end)+"\n({refreshCurrent})";
 let releaseFirst,active=0,maxActive=0;
 const requested=[];
 const gate=runInNewContext(source,{
  currentId:7,loading:false,loadingOlder:false,historyPinnedConversationId:null,Number,
  performRefreshCurrent:async()=>{
   requested.push(7);
   active++;maxActive=Math.max(maxActive,active);
   if(requested.length===1)return new Promise(resolve=>{releaseFirst=()=>{active--;resolve()};});
   active--;return;
  }
 });
 const pending=gate.refreshCurrent();
 gate.refreshCurrent();gate.refreshCurrent();
 assert.equal(requested.length,1,"duplicate refresh triggers do not start parallel history requests");
 releaseFirst();
 await pending;
 assert.equal(requested.length,2,"all overlapping triggers are represented by one trailing read");
 assert.equal(maxActive,1,"transcript requests never overlap");
});

test("a trailing transcript refresh follows the newly selected conversation",async()=>{
 const start=inline.indexOf("let currentRefreshInFlight=null,currentRefreshAgain=false;");
 const end=inline.indexOf('$("#composer").onsubmit=',start);
 const source=inline.slice(start,end)+"\n({refreshCurrent})";
 let releaseFirst,requested=[],currentId=7;
 const gate=runInNewContext(source,{
  get currentId(){return currentId;},loading:false,loadingOlder:false,historyPinnedConversationId:null,Number,
  performRefreshCurrent:async()=>{
   requested.push(currentId);
   if(requested.length===1)return new Promise(resolve=>{releaseFirst=resolve;});
  }
 });
 const pending=gate.refreshCurrent();
 currentId=9;gate.refreshCurrent();
 releaseFirst();await pending;
 assert.deepEqual(requested,[7,9],"the trailing read targets the current conversation, not a stale selection");
});

test("admin archive only refreshes on demand, not every fallback polling interval",()=>{
 assert.doesNotMatch(scheduler,/await archive\(\)/);
 assert.match(inline,/function archive\(\)/);
});
test("composer keystrokes reuse cached DOM nodes and a single trimmed draft value",()=>{const input=inline.slice(inline.indexOf('const composerField=$("#body")'),inline.indexOf('document.querySelectorAll("[data-inbox-filter]")'));assert.match(input,/const composerField=\$\("#body"\),characterCount=\$\("#character-count"\),conversationList=\$\("#conversations"\),draftCount=\$\("#cs-draft-count"\)/);assert.match(input,/bodyText=body\.trim\(\),hasText=bodyText\.length>0/);const handler=input.slice(input.indexOf('composerField.addEventListener("input"'));assert.doesNotMatch(handler,/f\.value\.toLocaleString|\$\("#body"\)|\$\("#character-count"\)|\$\("#conversations"\)|\$\("#cs-draft-count"\)/);assert.match(input,/if\(!composerVisualFrame\)composerVisualFrame=requestAnimationFrame\(\(\)=>\{/);assert.match(input,/characterCount\.textContent=composerField\.value\.length\+" \/ 4,000"/);});
test("composer keystrokes defer session storage and inbox preview work",()=>{
 const input=inline.slice(inline.indexOf('const composerField=$("#body")'),inline.indexOf('document.querySelectorAll("[data-inbox-filter]")'));
 assert.match(input,/draftWorkHandle=setTimeout\(/);
 assert.match(input,/draftWorkHandle=null;\s*persistConversationDrafts\(\);/);
 assert.equal((input.match(/draftWorkHandle=setTimeout\(/g)||[]).length,1,"one debounced task handles both persistence and preview");
 assert.doesNotMatch(input,/draftPersistHandle|draftPreviewHandle/);
 assert.doesNotMatch(input,/rememberConversationDraft\(currentId,f\.value\)/);
 assert.doesNotMatch(input,/drawConversations\(\);else if\(hadDraft\)/);
  assert.doesNotMatch(input,/drawConversations\(\)/,"Typing must not rebuild the entire inbox list");
  assert.match(input,/preview\.replaceChildren\(marker,document\.createTextNode/,"Draft preview should update only its own row");
 assert.match(input,/if\(!composerVisualFrame\)composerVisualFrame=requestAnimationFrame/);
 assert.match(input,/if\(!nativeComposerSizing\)\{f\.style\.height="auto"/);
});
test("composer uses native intrinsic sizing with a coalesced fallback for older browsers",()=>{const css=readFileSync(new URL("../public/messages.css",import.meta.url),"utf8");assert.match(inline,/nativeComposerSizing=window\.CSS\?\.supports\?\.\("field-sizing","content"\)/);assert.match(inline,/if\(!composerVisualFrame\)composerVisualFrame=requestAnimationFrame/);assert.match(inline,/if\(!nativeComposerSizing\)\{f\.style\.height="auto";f\.style\.height=Math\.min\(f\.scrollHeight,180\)\+"px";\}/);assert.match(css,/@supports \(field-sizing:content\)/);assert.match(css,/field-sizing:content/);});
test("debounced typing heartbeat timestamps its first send to avoid an immediate duplicate",()=>{assert.match(inline,/lastTypingSentAt=Date\.now\(\);sendTypingState\(true\)/);});
test("typing start is briefly debounced and canceled when the draft is cleared",()=>{assert.match(inline,/typingStartHandle=setTimeout\([\s\S]*?\},300\)/);assert.match(inline,/clearTimeout\(typingStartHandle\);typingStartHandle=null;clearTimeout\(typingHandle\);sendTypingState\(false\)/);});
test("typing stop requests are deduplicated per conversation",()=>{
 assert.match(inline,/typingStateByConversation=new Map\(\)/);
 assert.match(inline,/!active&&typingStateByConversation\.get\(id\)!==true/);
});
test("typing heartbeats are throttled to reduce writes and realtime fanout",()=>{ assert.match(inline,/Date\.now\(\)-lastTypingSentAt>6000/);
});
test("history result stubs survive the 100-item inbox list limit",()=>{
 assert.match(inline,/fromSearch:true/);
 assert.match(inline,/c\.fromSearch===true/);
});

test("live composer preview rendering is debounced so markdown work never runs on every keystroke",()=>{assert.match(extras,/const renderPreview=\(\)=>/);assert.match(extras,/previewUpdateHandle=setTimeout\(\(\)=>\{previewUpdateHandle=null;renderPreview\(\);\},180\)/);assert.match(extras,/body\.addEventListener\("input",schedulePreviewUpdate\)/);assert.doesNotMatch(extras,/body\.addEventListener\("input",renderPreview\)/);assert.match(extras,/previewToggle\?\.addEventListener\("click",[\s\S]*?renderPreview\(\)/);assert.match(extras,/composer\.addEventListener\("submit",\(\)=>\{clearTimeout\(previewUpdateHandle\);previewUpdateHandle=null/);});

test("roaming mascot yields CPU while the composer is focused and idles at 20fps",()=>{assert.match(themes,/composerFocused=false/);assert.match(themes,/composer\?\.addEventListener\("focusin",\(\)=>\{composerFocused=true;updateMotion\(\)\}\)/);assert.match(themes,/composer\?\.addEventListener\("focusout",event=>\{if\(!composer\.contains\(event\.relatedTarget\)\)\{composerFocused=false;updateMotion\(\)\}\}\)/);assert.match(themes,/!motion\.matches&&!composerFocused/);assert.match(themes,/motion\.matches\|\|composerFocused/);assert.match(themes,/time-last<50/);});

test("composer uses native intrinsic sizing when supported and one coalesced visual frame",()=>{
 assert.match(inline,/CSS\?\.supports\?\.\("field-sizing","content"\)/);
 assert.match(inline,/let composerVisualFrame=0/);
 assert.match(inline,/if\(!nativeComposerSizing\)\{f\.style\.height="auto"/);
 assert.doesNotMatch(inline,/composerResizeFrame|characterCountFrame/);
});

test("failed attachment uploads remain visible and can be retried without losing the file",()=>{assert.match(inline,/const attachmentDrafts=new Map\(\),attachmentFailures=new Map\(\)/);assert.match(inline,/data-retry-upload=/);assert.match(inline,/prepareAttachment\(item\.file\)/);assert.match(inline,/Upload retry failed:/);assert.match(inline,/attachmentFailures\.get\(id\)\?\.length/);});

test("mobile viewport events coalesce layout reads and CSS writes into one animation frame",()=>{
 assert.match(inline,/let messagesViewportFrame=0/);
 assert.match(inline,/function scheduleMessagesViewportSync\(\)[\s\S]*?if\(messagesViewportFrame\)return/);
 assert.match(inline,/messagesViewportFrame=requestAnimationFrame\(\(\)=>\{messagesViewportFrame=0;syncMessagesViewport\(\);\}\)/);
 const viewport=inline.slice(inline.indexOf("let messagesViewportFrame=0"),inline.indexOf('window.addEventListener("beforeunload"'));
 assert.match(viewport,/window\.addEventListener\("resize",scheduleMessagesViewportSync/);
 assert.match(viewport,/window\.addEventListener\("scroll",scheduleMessagesViewportSync/);
 assert.match(viewport,/window\.visualViewport\?\.addEventListener\("resize",scheduleMessagesViewportSync/);
 assert.match(viewport,/window\.visualViewport\?\.addEventListener\("scroll",scheduleMessagesViewportSync/);
 assert.match(viewport,/new ResizeObserver\(scheduleMessagesViewportSync\)/);
 assert.doesNotMatch(viewport,/addEventListener\("(?:resize|scroll)",syncMessagesViewport/);
});

test("typing state writes serialize and collapse rapid start-stop changes per conversation",async()=>{
 const start=inline.indexOf("const typingStateByConversation=new Map()");
 const end=inline.indexOf("async function refreshTyping()",start);
 assert.ok(start>=0&&end>start,"typing state controller must remain independently testable");
 const source=inline.slice(start,end)+"\n({sendTypingState,typingStateByConversation,typingRequestsByConversation})";
 const {runInNewContext}=await import("node:vm");
 let releaseFirst,active=0,maxActive=0;
 const sent=[];
 const gate=runInNewContext(source,{
  currentId:41,
  api:async(_path,options)=>{
   active++;maxActive=Math.max(maxActive,active);
   const typing=JSON.parse(options.body).typing;sent.push(typing);
   if(sent.length===1)return new Promise(resolve=>{releaseFirst=()=>{active--;resolve({})};});
   active--;return {};
  }
 });
 const pending=gate.sendTypingState(true,41);
 gate.sendTypingState(false,41);
 assert.deepEqual(sent,[true],"only the in-flight start is sent immediately");
 releaseFirst();
 await pending;
 assert.deepEqual(sent,[true,false],"the latest stop is sent once after the in-flight start");
 assert.equal(maxActive,1,"typing writes for one conversation never overlap");
 assert.equal(gate.typingStateByConversation.get(41),false);
 assert.equal(gate.typingRequestsByConversation.size,0);
 assert.equal(gate.sendTypingState(false,41),undefined,"duplicate stop requests are ignored");
});

test("typing indicator refreshes coalesce concurrent live events into one trailing request",async()=>{
 const start=inline.indexOf("const typingRefreshesByConversation=new Map()");
 const end=inline.indexOf('const composerField=$("#body")',start);
 assert.ok(start>=0&&end>start,"typing refresh controller must remain independently testable");
 const source=inline.slice(start,end)+"\n({refreshTyping,typingRefreshesByConversation})";
 let releaseFirst,active=0,maxActive=0,calls=0;
 const indicator={textContent:"",hidden:true};
 const gate=runInNewContext(source,{
  currentId:19,conversationLoadToken:4,document:{hidden:false},
  $:()=>indicator,
  api:async()=>{
   calls++;active++;maxActive=Math.max(maxActive,active);
   if(calls===1)return new Promise(resolve=>{releaseFirst=()=>{active--;resolve({typing:[{username:"friend"}]})};});
   active--;return {typing:[]};
  }
 });
 const pending=gate.refreshTyping();
 gate.refreshTyping();gate.refreshTyping();
 assert.equal(calls,1,"overlapping typing events do not start parallel reads");
 releaseFirst();
 await pending;
 assert.equal(calls,2,"events during the first read trigger exactly one trailing refresh");
 assert.equal(maxActive,1,"typing indicator reads remain serialized");
 assert.equal(indicator.hidden,true,"the trailing empty state clears the indicator");
 assert.equal(gate.typingRefreshesByConversation.size,0);
});
