import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";

const sw=readFileSync(new URL("../public/sw.js",import.meta.url),"utf8");
const messages=readFileSync(new URL("../public/messages.html",import.meta.url),"utf8");
const bubbles=readFileSync(new URL("../public/chat-bubbles.js",import.meta.url),"utf8");
const navigation=readFileSync(new URL("../public/nav.js",import.meta.url),"utf8");
const notifications=readFileSync(new URL("../public/notifications.html",import.meta.url),"utf8");
const backend=readFileSync(new URL("../backend/src/index.js",import.meta.url),"utf8");
for(const source of [sw,bubbles,navigation])new vm.Script(source);
const inline=[...messages.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]).filter(Boolean).pop();
new vm.Script(inline);

function harness({noTextAction=false,sendOk=true,keyed=false,receipt={id:73},retryStatus=0,windows=[],existing=[]}={}){
  const listeners={},shown=[],fetchCalls=[],opened=[];
  const context={self:{
    location:{origin:"https://ash-fall.com"},crypto:{randomUUID:()=>"11111111-1111-4111-8111-111111111111"},
    addEventListener(name,handler){listeners[name]=handler;},
    registration:{async getNotifications(){return existing;},async showNotification(title,options){
      shown.push({title,options});
      if(noTextAction&&options.actions?.[0]?.type==="text")throw Error("unsupported");
    }},
    clients:{async matchAll(){return windows;},async openWindow(url){opened.push(url);return {url};}}
  },URL,caches:{},console,fetch:async(url,options)=>{
    fetchCalls.push({url,options});if(url.endsWith("/send-capabilities"))return {ok:true,status:200,json:async()=>({keyed_send:keyed})};
    if(options.method==="PATCH")return {ok:true,status:200,json:async()=>({ok:true})};
    if(retryStatus&&fetchCalls.filter(x=>x.options.method==="POST").length===1)return {ok:false,status:retryStatus,json:async()=>({error:"temporary"})};
    return {ok:sendOk,status:sendOk?201:403,json:async()=>receipt};
  }};
  vm.runInNewContext(sw,context);
  async function push(url="/messages.html?conversation=42",notificationId,body="Message received"){
    let pending;listeners.push({data:{json(){return {title:"New message",body,url,notification_id:notificationId};}},waitUntil(p){pending=p;}});
    await pending;
  }
  async function click({url="/messages.html?conversation=42",action="",reply,notificationId}={}){
    let pending;listeners.notificationclick({action,reply,notification:{data:{url,notificationId},close(){}},waitUntil(p){pending=p;}});
    await pending;
  }
  async function closeHandled(data){
    let pending;listeners.message({data:{type:"KF_CLOSE_HANDLED_NOTIFICATIONS",...data},waitUntil(p){pending=p;}});
    if(pending)await pending;
  }
  return {push,click,shown,opened,fetchCalls,closeHandled};
}

test("message push offers an Android text reply and preserves conversation ID",async()=>{
  const h=harness(),preview="🙂".repeat(179)+"…";
  await h.push(undefined,undefined,preview);
  assert.equal(h.shown.length,1);
  assert.equal(h.shown[0].options.body,preview);
  assert.equal(h.shown[0].options.data.conversationId,42);
  assert.equal(h.shown[0].options.actions[0].type,"text");
});
test("legacy maintenance push links are repaired when received and when tapped",async()=>{
  const h=harness();
  await h.push("/maintenance?conversation=92",321);
  assert.equal(h.shown[0].options.data.url,"/messages.html?conversation=92");
  assert.equal(h.shown[0].options.data.conversationId,92);
  await h.click({url:"/maintenance?conversation=92",notificationId:321});
  assert.equal(h.opened[0],"https://ash-fall.com/messages.html?conversation=92");
});

test("unsupported Android inline action downgrades to a Reply button",async()=>{
  const h=harness({noTextAction:true});await h.push();
  assert.equal(h.shown.length,2);
  assert.equal(h.shown[1].options.actions[0].action,"reply");
  assert.equal(h.shown[1].options.actions[0].type,undefined);
});
test("tap reuses an existing inbox and opens the correct conversation",async()=>{
  let navigated="",focused=false;
  const chat={url:"https://ash-fall.com/messages.html?conversation=1",
    async navigate(url){navigated=url;return {focus:async()=>{focused=true;}};},
    async focus(){focused=true;}};
  const h=harness({windows:[chat]});await h.click();
  assert.equal(navigated,"https://ash-fall.com/messages.html?conversation=42");
  assert.equal(focused,true);assert.equal(h.opened.length,0);
});
test("inline reply uses the existing authenticated message endpoint",async()=>{
  const h=harness();await h.click({action:"reply",reply:"Hello from the alert"});
  assert.equal(h.fetchCalls.length,2);
  assert.ok(h.fetchCalls[0].url.endsWith("/send-capabilities"));
  assert.equal(h.fetchCalls[1].url,"https://api.ash-fall.com/api/messages/conversations/42");
  assert.equal(h.fetchCalls[1].options.credentials,"include");
  assert.equal(JSON.parse(h.fetchCalls[1].options.body).body,"Hello from the alert");
  assert.equal(h.opened.length,0);
});
test("failed reply is not reported as sent, button reply opens composer",async()=>{
  const h=harness({sendOk:false});await h.click({action:"reply",reply:"Unsent"});
  assert.equal(h.shown[0].title,"Reply not sent");
  assert.equal(h.opened[0],"https://ash-fall.com/messages.html?conversation=42&reply=1");
  const j=harness();await j.click({action:"reply"});
  assert.equal(j.fetchCalls.length,0);
  assert.equal(j.opened[0],"https://ash-fall.com/messages.html?conversation=42&reply=1");
});
test("other notification types have no reply action",async()=>{
  const h=harness();await h.push("/notifications.html");
  assert.equal(h.shown[0].options.actions,undefined);
});
test("chat bubbles use canonical inbox routes and escape untrusted messages through textContent",()=>{
  assert.match(messages,/KF_OPEN_CONVERSATION/);
  assert.match(messages,/function followNotificationConversation/);
  assert.match(bubbles,/\/api\/messages\/conversations/);
  assert.match(bubbles,/textContent=/);
  assert.match(navigation,/dataset\.userId=String\(user\.id\)/);
});

test("push tap acknowledges its exact notification record",async()=>{
  const h=harness();await h.push("/messages.html?conversation=42",123);
  assert.equal(h.shown[0].options.data.notificationId,123);
  await h.click({notificationId:123});
  assert.equal(h.fetchCalls.length,1);
  assert.equal(h.fetchCalls[0].url,"https://api.ash-fall.com/api/notifications/123");
  assert.equal(h.fetchCalls[0].options.method,"PATCH");
  assert.equal(h.fetchCalls[0].options.credentials,"include");
  assert.equal(h.opened[0],"https://ash-fall.com/messages.html?conversation=42");
});
test("invalid notification IDs cannot trigger read updates",async()=>{
  const h=harness();await h.click({notificationId:"0"});
  assert.equal(h.fetchCalls.length,0);
});

test("notification link awaits read receipt before navigating; badge listens for updates",()=>{
  assert.match(notifications,/if\(event\.target\.closest\("a\.notice-link"\)\)event\.preventDefault\(\)/);
  assert.match(notifications,/await api\("\/api\/notifications\/"\+item\.dataset\.notice,\{method:"PATCH"\}\)/);
  assert.match(notifications,/announceReadChange\(\)/);
  assert.match(navigation,/window\.addEventListener\("kf:notifications-changed", refreshNotifications\)/);
  assert.match(navigation,/requestVersion!==notificationRefreshVersion/);
  assert.match(bubbles,/window\.dispatchEvent\(new Event\("kf:notifications-changed"\)\)/);
  assert.match(messages,/const hadUnread=Number\(c\.unread_count\)>0/);
});
test("notification list refreshes promptly when another tab or message opens an alert",()=>{
  assert.match(notifications,/window\.addEventListener\("storage",event=>/);
  assert.match(notifications,/event\.key==="kf:notifications-changed"/);
  assert.match(notifications,/event\.data\?\.type==="KF_NOTIFICATIONS_CHANGED"/);
  assert.match(notifications,/window\.addEventListener\("kf:notifications-changed",refreshReadState\)/);
  assert.ok(notifications.includes('if(document.visibilityState!=="visible")return;'));
  assert.ok(notifications.includes("readRefreshTimer=setTimeout(()=>void load(),250)"));
});
test("opening a conversation only clears existing alerts for the signed-in member",()=>{
  assert.match(backend,/UPDATE notifications SET read_at=\? WHERE user_id=\? AND target_type='conversation' AND target_id=\? AND kind IN \('message','mention'\) AND read_at IS NULL AND created_at<=\?/);
  assert.match(backend,/\.bind\(openedAt,user\.id,conversationId,openedAt\)\.run\(\)/);
  assert.match(backend,/notification\.id=Number\(inserted\.meta\?\.last_row_id\)/);
});

test("handled alerts close only matching system notifications; clear-all closes remaining",async()=>{
 const active=[123,124,125].map((notificationId,i)=>({
   data:{notificationId,conversationId:i===2?52:41},closed:false,
   close(){this.closed=true;}
 }));
 const h=harness({existing:active});
 await h.closeHandled({notificationId:123});
 assert.deepEqual(active.map(n=>n.closed),[true,false,false]);
 await h.closeHandled({conversationId:52});
 assert.deepEqual(active.map(n=>n.closed),[true,false,true]);
 await h.closeHandled({all:true});
 assert.ok(active.every(n=>n.closed));
});
test("acknowledging browser alerts also requests cleanup of Android banners",()=>{
 assert.match(notifications,/closeHandledPush\(\{notificationId:Number\(item\.dataset\.notice\)\}\)/);
 assert.match(notifications,/closeHandledPush\(\{all:true\}\)/);
 assert.match(messages,/if\(!beforeMessageId\)closeConversationPushNotices\(id\)/);
});

test("native keyed reply retries with identical payload then acknowledges exact alert",async()=>{const h=harness({keyed:true,retryStatus:503});await h.click({action:"reply",reply:"Retry me",notificationId:123});const sends=h.fetchCalls.filter(x=>x.options.method==="POST");assert.equal(sends.length,2);assert.equal(sends[0].options.body,sends[1].options.body);assert.ok(JSON.parse(sends[0].options.body).client_message_id);assert.equal(h.fetchCalls.at(-1).options.method,"PATCH");assert.equal(h.opened.length,0);});
test("HTTP success without a durable message ID does not acknowledge alert",async()=>{const h=harness({receipt:{ok:true}});await h.click({action:"reply",reply:"Lost",notificationId:123});assert.equal(h.shown[0].title,"Reply not sent");assert.equal(h.fetchCalls.filter(x=>x.options.method==="PATCH").length,0);});
