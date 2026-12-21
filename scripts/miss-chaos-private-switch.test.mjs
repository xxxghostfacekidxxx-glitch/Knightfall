import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {Script} from "node:vm";
const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
const floating=read("public/miss-chaos-presence.js");
const css=read("public/miss-chaos-presence.css");
const nav=read("public/nav.js");
const chat=read("public/miss-chaos.js");
const backend=read("backend/src/index.js");
const companion=read("backend/src/chaos-companion.mjs");
const ownerPage=read("public/miss-chaos.html");
const partnerPage=read("public/samantha-chaos.html");

test("floating assistant script and switcher are syntactically valid, accessible and available sitewide",()=>{
 assert.doesNotThrow(()=>new Script(floating));
 assert.match(floating,/id="mc-companion-mode"/);
 assert.match(floating,/id="mc-private-switch"/);
 assert.match(floating,/privateToggle\.addEventListener\("click"/);
 assert.match(floating,/privateToggle\.hidden=!privateMode/);
 assert.match(floating,/aria-label="Miss Chaos assistant workspace"/);
 assert.match(floating,/id="mc-companion-label"[^>]*hidden/);
 assert.match(floating,/modeSelect\.addEventListener\("change"/);
 assert.match(floating,/modeLabel\.hidden=availableModes\.length<2/);
 assert.match(css,/\.mc-companion-control select/);
 assert.match(nav,/miss-chaos-presence\.js\?v=20\d{6}-[a-z0-9-]+/);
 assert.match(floating,/miss-chaos-presence\.css\?v=20\d{6}-[a-z0-9-]+/);
});

test("session-owned mode discovery controls the private choices and always fails closed",()=>{
 assert.match(floating,/request\("\/api\/auth\/me"\)/);
 assert.match(floating,/request\("\/api\/chaos\/modes"\)/);
 assert.match(floating,/availableModes=\[\{id:"standard"/);
 assert.match(floating,/\.filter\(m=>\["owner","partner","admin"\]\.includes\(m\.id\)/);
 assert.match(companion,/companionModeList\(scope\)/);
 assert.match(companion,/scope\?\.accepted&&scope\.role==="owner"/);
 assert.match(companion,/scope\?\.accepted&&scope\.role==="partner"/);
 assert.match(companion,/scope\?\.role==="admin"/);
 assert.match(companion,/role==="admin"\)return \{role:"admin"/);
 assert.match(backend,/const workspace=await chaosWorkspaceStatus\(env,user,body\.companion\|\|"standard"\)/);
 assert.match(backend,/const companionMode=workspace\.mode,workspaceScoped=workspace\.scope_filter/);
 assert.match(companion,/mode==="admin"&&user\.role==="admin"&&\(scope\.role==="admin"\|\|scope\.role==="partner"\)/);
 assert.match(companion,/cache-control","private, no-store"/);
 assert.match(companion,/mode==="owner"&&user\.role==="god"&&scope\.role==="owner"&&scope\.royal_rank==="lord_vader"/);
 assert.match(companion,/mode==="partner"&&user\.role==="admin"&&scope\.role==="partner"&&scope\.royal_rank==="inquisitor"/);
});

test("switching does not mix account or mode conversation pointers and respects busy chat",()=>{
 assert.match(floating,/missChaosPresenceConversation:/);
 assert.match(floating,/mode==="standard"\?"":":"\+mode/);
 assert.match(floating,/missChaosPresenceDraft:/);
 assert.match(floating,/if\(busy\|\|!availableModes\.some/);
 assert.match(floating,/modeSelect\.disabled=true;privateToggle\.disabled=true;chatPhoto\?\.setBusy\(true\);input\.value=""/);
 assert.match(floating,/key\(userId,assistantMode\)/);
 assert.match(floating,/sessionStorage\.setItem\(modeStorage\(userId\),assistantMode\)/);
 assert.match(floating,/selected!==assistantMode\|\|id!==conversationId/);
 assert.match(floating,/companion:assistantMode==="standard"\?undefined:assistantMode/);
 assert.match(floating,/ensureAccount\(true\)/);
 assert.match(floating,/void ensureAccount\(true\)\.catch/);
});

test("full private chat requests use backend-authorized roles and account-bound pages",()=>{
 assert.match(chat,/const adminCompanion = !partnerCompanion && requestedCompanion === "admin"/);
 assert.match(chat,/const ownerCompanion = !partnerCompanion/);
 assert.match(chat,/request\("\/api\/chaos\/companion"\)/);
 assert.match(chat,/adminCompanion\&\&\(!\["admin","partner"\]\.includes\(scope\.role\)\|\|me\.user\.role!=="admin"\)/);
 assert.match(chat,/companion:companionVariant/);
 const version=ownerPage.match(/miss-chaos\.js\?v=(20\d{6}-[a-z0-9-]+)/)?.[1];
 assert.ok(version,"versioned full chat script");
 assert.ok(partnerPage.includes("miss-chaos.js?v="+version),"shared renderer revisions must agree");
 assert.match(partnerPage,/data-chaos-companion="partner"/);
 assert.doesNotMatch(companion,/role:\s*body\./);
});

// Exercise the actual floating chat transport, not just a source-string match.
test("floating stream handles fragmented CRLF and refuses incomplete replies", async () => {
  const src=read("public/miss-chaos-presence.js");
  const start=src.indexOf("  async function streamReply("),end=src.indexOf("  let accountPending=",start);
  assert.ok(start>=0&&end>start);
  const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
  const invoke=new AsyncFunction("fetch","request","API","TextDecoder","payload","onDelta",src.slice(start,end)+"\nreturn streamReply(payload,onDelta);");
  const encoder=new TextEncoder();
  const response=parts=>new Response(new ReadableStream({start(controller){for(const part of parts)controller.enqueue(encoder.encode(part));controller.close();}}));
  const changes=[];let calls=0;
  const result=await invoke(async (url,options)=>{calls++;assert.equal(options.credentials,"include");assert.equal(JSON.parse(options.body).stream,true);return response(['event: delta\r','\ndata: {"text":"Hi"}\r\n\r','\nevent: delta\ndata: {"text":"!"}\n\nevent: done\ndata: {}\n\n']);},()=>assert.fail("unexpected retry"),"https://api.example.test",TextDecoder,{},partial=>changes.push(partial));
  assert.equal(result.reply,"Hi!");assert.deepEqual(changes,["Hi","Hi!"]);assert.equal(calls,1);
  await assert.rejects(invoke(async()=>response(['event: delta\ndata: {"text":"partial"}\n\n']),()=>assert.fail("unexpected retry"),"https://api.example.test",TextDecoder,{},()=>{}),/saved reply/);
});
