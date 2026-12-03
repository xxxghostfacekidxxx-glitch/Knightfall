import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import {readFileSync} from "node:fs";

const code=readFileSync(new URL("../public/message-live.js",import.meta.url),"utf8");
const inbox=readFileSync(new URL("../public/messages.html",import.meta.url),"utf8");
const heads=readFileSync(new URL("../public/chat-bubbles.js",import.meta.url),"utf8");
const navigation=readFileSync(new URL("../public/nav.js",import.meta.url),"utf8");
new vm.Script(code);

function harness(){
 const sockets=[],listeners={},pageListeners={},events=[],timers=new Map();let timerId=0;
 class Socket {
  static CONNECTING=0;static OPEN=1;static CLOSING=2;static CLOSED=3;
  constructor(url){this.url=url;this.readyState=0;sockets.push(this);}
  open(){this.readyState=1;this.onopen?.();}
  sendEvent(data){this.onmessage?.({data:JSON.stringify(data)});}
  close(){this.readyState=3;this.onclose?.();}
 }
 const context=vm.createContext({
   window:{addEventListener:(name,fn)=>{listeners[name]=fn}},
   document:{hidden:false,addEventListener:(name,fn)=>{pageListeners[name]=fn}},
   navigator:{onLine:true},WebSocket:Socket,
   console,JSON,Number,Math,
   setTimeout:(fn,ms)=>{timers.set(++timerId,{fn,ms});return timerId;},clearTimeout:id=>timers.delete(id)
 });
 vm.runInContext(code,context);
 return {api:context.window.KnightfallLive,sockets,events,context,listeners,pageListeners,timers};
}
test("one shared WebSocket serves multiple subscribers",()=>{
 const h=harness();
 h.api.subscribe(event=>h.events.push(event));
 h.api.subscribe(event=>h.events.push(event));
 assert.equal(h.sockets.length,1);
 assert.equal(h.sockets[0].url,"wss://api.ash-fall.com/api/messages/live");
 h.sockets[0].open();
 assert.equal(h.api.connected,true);
 assert.equal(h.events.filter(e=>e.connected===true).length,2);
});
test("socket forwards only validated identifiers and ignores malformed messages",()=>{
 const h=harness();h.api.subscribe(event=>h.events.push(event));
 const socket=h.sockets[0];socket.open();
 socket.sendEvent({type:"message-event",kind:"message",action:"created",conversationId:17,messageId:9});
 socket.sendEvent({type:"message-event",kind:"other",conversationId:17});
 socket.sendEvent({type:"message-event",kind:"message",conversationId:-4});
 assert.equal(h.events.filter(x=>x.type==="message-event").length,1);
 assert.equal(h.events.find(x=>x.type==="message-event").conversationId,17);
});
test("background tabs close their WebSocket; visible tabs reconnect",()=>{
 const h=harness();h.api.subscribe(()=>{});h.sockets[0].open();
 h.context.document.hidden=true;
 h.pageListeners.visibilitychange();
 assert.equal(h.api.connected,false);
 assert.equal(h.sockets[0].readyState,3);
 h.context.document.hidden=false;
 h.pageListeners.visibilitychange();
 assert.equal(h.sockets.length,2);
});
test("full inbox uses WebSocket on change with a periodic HTTP fallback",()=>{
 assert.match(inbox,/message-live\.js\?v=/);
 assert.match(inbox,/window\.KnightfallLive/);
 assert.match(inbox,/pollHandle=setInterval\(\(\)=>\{void refreshLiveInbox\(\)\},DISCONNECTED_REFRESH_MS\)/);
 assert.match(inbox,/DISCONNECTED_REFRESH_MS=12000,CONNECTED_REFRESH_MS=60000/);
 assert.match(inbox,/connected&&Date.now\(\)-lastLiveRefresh<CONNECTED_REFRESH_MS/);
 assert.match(inbox,/if\(!window\.KnightfallLive\?\.connected\)refreshTyping/);
 assert.match(inbox,/message-live-state/);
});
test("floating heads use the same signal and retain polling as a fallback when live",()=>{
 assert.match(heads,/window\.KnightfallLive\.subscribe/);
 assert.match(heads,/if\(!document\.hidden\)\{bindLive\(\);void tick\(\)/);
 assert.match(navigation,/message-live\.js\?v=/);
});

test("stalled handshake closes socket and schedules a reconnect",()=>{const h=harness();h.api.subscribe(()=>{});const watchdog=[...h.timers.values()].find(x=>x.ms===12000);assert.ok(watchdog);watchdog.fn();assert.equal(h.sockets[0].readyState,3);const retry=[...h.timers.values()].find(x=>x.ms<12000);assert.ok(retry);retry.fn();assert.equal(h.sockets.length,2);});
test("socket error recovers without waiting for close event",()=>{const h=harness();h.api.subscribe(()=>{});h.sockets[0].open();h.sockets[0].onerror();assert.equal(h.api.connected,false);assert.equal(h.sockets[0].readyState,3);assert.ok(h.timers.size);});
