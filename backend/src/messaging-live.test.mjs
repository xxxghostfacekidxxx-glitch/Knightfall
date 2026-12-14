import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {
 MessageLiveRoom,handleMessageLive,publishMessageLive,notifyConversationLive,readCursorAdvanced,typingPresenceTransition,typingLeaseNeedsRefresh
} from "./messaging-live.js";

const json=(value,status=200)=>new Response(JSON.stringify(value),{status});
const origins=new Set(["https://ash-fall.com","https://www.ash-fall.com"]);
function liveSetup({auth=true,origin="https://ash-fall.com",binding=true}={}){
 const calls=[];
 const env={MESSAGE_LIVE:binding?{
  getByName(name){calls.push({name});return {
   async fetch(request,options){
    calls.push({url:typeof request==="string"?request:request.url,
      headers:typeof request!=="string"?Object.fromEntries(request.headers):options?.headers,
      payload:options?.body});
    return typeof request==="string"?new Response(null,{status:204}):{status:101,webSocket:{}};
   }
  }}
 }:undefined};
 async function connect(){
  const request=new Request("https://api.ash-fall.com/api/messages/live",{
   headers:{Upgrade:"websocket",Origin:origin,Cookie:"knightfall_session=secret"}
  });
  const result=await handleMessageLive(request,env,new URL(request.url),{
   json,origin,allowedOrigins:origins,rateLimit:async()=>true,
   getUser:async()=>auth?{id:42}:null
  });
  return result;
 }
 return {connect,env,calls};
}
test("WebSocket handshake checks origin and session before touching Durable Objects",async()=>{
 const bad=liveSetup({origin:"https://attacker.example"});
 assert.equal((await bad.connect()).status,403);assert.equal(bad.calls.length,0);
 const anon=liveSetup({auth:false});
 assert.equal((await anon.connect()).status,401);assert.equal(anon.calls.length,0);
 const absent=liveSetup({binding:false});
 assert.equal((await absent.connect()).status,503);
});
test("authenticated WebSocket is bound to that member and does not forward cookies",async()=>{
 const h=liveSetup();
 const result=await h.connect();
 assert.equal(result.status,101);
 assert.equal(h.calls[0].name,"member:42");
 assert.equal(h.calls[1].url,"https://message-live.internal/connect");
 assert.equal(h.calls[1].headers.cookie,undefined);
 assert.equal(h.calls[1].headers.upgrade,"websocket");
});
test("Chaosphere call WebSocket requires an authenticated conversation member and uses a private room",async()=>{
 const calls=[];
 const env={
  MESSAGE_LIVE:{getByName(name){calls.push({name});return{async fetch(request){calls.push({url:request.url,headers:Object.fromEntries(request.headers)});return{status:101,webSocket:{}};}}}},
  DB:{
   prepare(sql){
    assert.match(sql,/conversation_members/);
    return {bind(conversationId,userId){
     assert.equal(conversationId,77);assert.equal(userId,42);
     return {async first(){return {ok:1};}};
    }};
   }
  }
 };
 const request=new Request("https://api.ash-fall.com/api/chaosphere/calls?conversation_id=77",{headers:{Upgrade:"websocket",Origin:"https://ash-fall.com",Cookie:"knightfall_session=secret"}});
 const response=await handleMessageLive(request,env,new URL(request.url),{
  json,origin:"https://ash-fall.com",allowedOrigins:origins,rateLimit:async()=>true,getUser:async()=>({id:42})
 });
 assert.equal(response.status,101);
 assert.equal(calls[0].name,"call:77");
 assert.equal(calls[1].url,"https://chaosphere-call.internal/call/connect?user_id=42");
 assert.equal(calls[1].headers.cookie,undefined);
});
test("Chaosphere Durable Object relays only bounded call signaling between authenticated room sockets",()=>{
 const sentA=[],sentB=[];
 const socketA={deserializeAttachment:()=>({room:"call",userId:1}),send:data=>sentA.push(JSON.parse(data))};
 const socketB={deserializeAttachment:()=>({room:"call",userId:2}),send:data=>sentB.push(JSON.parse(data))};
 const object=new MessageLiveRoom({getWebSockets:()=>[socketA,socketB]});
 object.webSocketMessage(socketA,JSON.stringify({type:"offer",payload:{to:2,description:{type:"offer",sdp:"v=0"}}}));
 assert.equal(sentA.length,0);
 assert.equal(sentB.length,1);
 assert.deepEqual(sentB[0],{type:"signal",from:1,signal:"offer",payload:{to:2,description:{type:"offer",sdp:"v=0"}}});
 object.webSocketMessage(socketA,JSON.stringify({type:"admin",payload:{}}));
 assert.equal(sentB.length,1);
});
test("publication fans out only event identifiers, dedupes members, and never a message body",async()=>{
 const h=liveSetup();const pending=[];
 publishMessageLive({waitUntil:p=>pending.push(p)},h.env,[42,42,56],
  {kind:"message",action:"created",conversationId:10,messageId:999,body:"private payload"});
 await Promise.all(pending);
 assert.equal(h.calls.filter(x=>x.name).length,2);
 const posts=h.calls.filter(x=>x.payload);
 assert.equal(posts.length,2);
 for(const post of posts){
  const payload=JSON.parse(post.payload);
  assert.deepEqual(payload,{type:"message-event",kind:"message",action:"created",conversationId:10,messageId:999});
  assert.equal(JSON.stringify(payload).includes("private payload"),false);
 }
});
test("invalid events are dropped before entering the realtime fanout",()=>{
 const h=liveSetup();
 publishMessageLive({waitUntil:()=>{throw Error("should not happen");}},h.env,[42],
  {kind:"message",action:"created",conversationId:-7,messageId:1});
 assert.equal(h.calls.length,0);
});
test("Durable Object relays internal events but ignores untrusted client broadcasts",async()=>{
 const output=[];
 const clients=[{send:data=>output.push(data)},{send:data=>output.push(data)}];
 const object=new MessageLiveRoom({getWebSockets:()=>clients});
 const publish=new Request("https://message-live.internal/publish",{
  method:"POST",body:JSON.stringify({kind:"message",action:"edited",conversationId:7,messageId:14})
 });
 const response=await object.fetch(publish);
 assert.equal(response.status,204);
 assert.equal(output.length,2);
 assert.equal(JSON.parse(output[0]).kind,"message");
 object.webSocketMessage(clients[0],JSON.stringify({type:"message-event",body:"spoof"}));
 assert.equal(output.length,2);
 assert.equal((await object.fetch(new Request("https://message-live.internal/missing"))).status,404);
});
test("conversation-wide live events obtain recipient IDs from authenticated D1 membership",async()=>{
 const events=[],pend=[];
 const env={
  DB:{prepare(sql){assert.match(sql,/SELECT user_id FROM conversation_members WHERE conversation_id=\? AND user_id<>\?/);return{
   bind(id,excluded){assert.equal(id,77);assert.equal(excluded,0);return {async all(){return{results:[{user_id:1},{user_id:2}]}}}}
  }}},
  MESSAGE_LIVE:{getByName(name){return {async fetch(_url,opts){events.push({name,data:JSON.parse(opts.body)});return new Response(null,{status:204});}}}}
 };
 notifyConversationLive({waitUntil:p=>pend.push(p)},env,77,"reaction",18,"changed");
 await Promise.all(pend);
 assert.equal(events.length,2);
 assert.equal(events[0].data.conversationId,77);
});
test("typing presence publishes only to the other conversation members",async()=>{
 const events=[],pending=[];
 const env={DB:{prepare(sql){assert.match(sql,/SELECT user_id FROM conversation_members WHERE conversation_id=\? AND user_id<>\?/);return{bind(id,excluded){assert.deepEqual([id,excluded],[77,42]);return{async all(){return{results:[{user_id:56}]}}}}}}},MESSAGE_LIVE:{getByName(name){return{async fetch(_url,opts){events.push({name,data:JSON.parse(opts.body)});return new Response(null,{status:204});}}}}};
 notifyConversationLive({waitUntil:p=>pending.push(p)},env,77,"typing",0,"started",42);
 await Promise.all(pending);
 assert.deepEqual(events.map(x=>x.name),["member:56"]);
 assert.equal(events[0].data.kind,"typing");
});

test("Worker config contains a SQLite-backed hibernating Durable Object class",()=>{
 const config=JSON.parse(readFileSync(new URL("../wrangler.jsonc",import.meta.url),"utf8"));
 assert.deepEqual(config.durable_objects.bindings[0],
   {name:"MESSAGE_LIVE",class_name:"MessageLiveRoom"});
 assert.ok(config.migrations.some(m=>m.new_sqlite_classes?.includes("MessageLiveRoom")));
 const code=readFileSync(new URL("./index.js",import.meta.url),"utf8");
 assert.match(code,/export \{ MessageLiveRoom \} from "\.\/messaging-live\.js"/);
 assert.match(code,/publishMessageLive\(ctx,env/);
 assert.match(code,/notifyConversationLive\(ctx,env/);
});

test("read receipts publish when the monotonic message ID cursor advances",()=>{
 const worker=readFileSync(new URL("./index.js",import.meta.url),"utf8");
 assert.ok(worker.includes('const membershipReadCursor=hasReadCursor?",last_read_message_id":""'));
 assert.ok(worker.includes('"SELECT conversation_id,last_read_at"+membershipReadCursor+",joined_after_message_id FROM conversation_members WHERE conversation_id=? AND user_id=?"'));
 assert.match(worker,/readCursorAdvanced\(\{hasReadCursor,readMessageId,previousReadId:membership\.last_read_message_id,previousReadAt:membership\.last_read_at,readThrough\}\)/);
 assert.match(worker,/if\(cursorAdvanced\)notifyConversationLive\(ctx,env,conversationId,"read",readMessageId,"changed"\)/);
 assert.equal(readCursorAdvanced({hasReadCursor:true,readMessageId:12,previousReadId:11,previousReadAt:"2026-12-04T12:00:00.000Z",readThrough:"2026-12-04T12:00:00.000Z"}),true,"same timestamp must not hide an advancing message ID");
 assert.equal(readCursorAdvanced({hasReadCursor:true,readMessageId:11,previousReadId:11,previousReadAt:null,readThrough:"2026-12-04T12:01:00.000Z"}),false,"same message ID must not republish");
 assert.equal(readCursorAdvanced({hasReadCursor:false,readMessageId:12,previousReadAt:"2026-12-04T12:00:00.000Z",readThrough:"2026-12-04T12:01:00.000Z"}),true,"legacy schema falls back to timestamp");
 assert.equal(readCursorAdvanced({hasReadCursor:false,readMessageId:12,previousReadAt:"2026-12-04T12:01:00.000Z",readThrough:"2026-12-04T12:00:00.000Z"}),false,"legacy cursor never moves backwards");
});

test("typing heartbeats renew presence without rebroadcasting unchanged state",()=>{
 const now=new Date("2026-12-11T22:00:00.000Z");
 const activeUntil="2026-12-11T22:00:12.000Z";
 const expiredUntil="2026-12-11T21:59:59.000Z";
 assert.equal(typingPresenceTransition(null,true,now),"started");
 assert.equal(typingPresenceTransition(activeUntil,true,now),null,"active heartbeat is silent");
 assert.equal(typingPresenceTransition(activeUntil,false,now),"stopped");
 assert.equal(typingPresenceTransition(expiredUntil,false,now),"stopped","stop clears a possibly stale indicator after an expired lease");
 assert.equal(typingPresenceTransition(null,false,now),null,"an absent lease needs no stop event");
 assert.equal(typingPresenceTransition(expiredUntil,true,now),"started","typing after an expired lease is a new transition");
 const worker=readFileSync(new URL("./index.js",import.meta.url),"utf8");
 assert.ok(worker.includes("SELECT conversation_id,typing_until FROM conversation_members WHERE conversation_id=? AND user_id=?"));
 assert.match(worker,/if\(action\)notifyConversationLive\(ctx,env,conversationId,"typing",0,action,user\.id\)/);
});
test("typing lease writes are skipped while a fresh lease already exists",()=>{
 const now=new Date("2026-12-14T12:00:00.000Z");
 assert.equal(typingLeaseNeedsRefresh(null,true,now),true,"first typing signal creates a lease");
 assert.equal(typingLeaseNeedsRefresh("2026-12-14T12:00:12.000Z",true,now),false,"fresh lease avoids a redundant write");
 assert.equal(typingLeaseNeedsRefresh("2026-12-14T12:00:06.000Z",true,now),true,"lease renews at the six-second safety boundary");
 assert.equal(typingLeaseNeedsRefresh("2026-12-14T11:59:59.000Z",true,now),true,"expired lease is restored");
 assert.equal(typingLeaseNeedsRefresh("2026-12-14T12:00:12.000Z",false,now),true,"stop clears an existing lease");
 assert.equal(typingLeaseNeedsRefresh(null,false,now),false,"duplicate stop avoids a database write");
 const worker=readFileSync(new URL("./index.js",import.meta.url),"utf8");
 assert.match(worker,/if\(typingLeaseNeedsRefresh\(membership\.typing_until,typing,now\)\)await env\.DB\.prepare/);
});

test("typing indicators use a low-chatter heartbeat with an expiry safety window",()=>{
 const worker=readFileSync(new URL("./index.js",import.meta.url),"utf8");
 const page=readFileSync(new URL("../../public/messages.html",import.meta.url),"utf8");
 assert.ok(worker.includes("new Date(now.getTime()+12000).toISOString()"),"server lease must outlive the client heartbeat");
 assert.ok(page.includes("Date.now()-lastTypingSentAt>6000"),"client heartbeat should avoid excessively frequent D1 writes");
 assert.ok(page.includes("typingHandle=setTimeout(()=>{clearTimeout(typingStartHandle);typingStartHandle=null;sendTypingState(false)},6500)"),"idle typing state must still stop promptly");
});
