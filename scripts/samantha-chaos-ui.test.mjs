import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=path=>readFileSync(new URL(path,import.meta.url),"utf8");
const html=read("../public/samantha-chaos.html");
const js=read("../public/samantha-chaos.js");
const chat=read("../public/miss-chaos.js");
const backend=read("../backend/src/index.js");
const companion=read("../backend/src/chaos-companion.mjs");

test("Inquisitor command desk is account-gated and does not load Lord Vader's Miss Chaos chat",()=>{
 assert.match(html,/id="samantha-companion-gate"/);
 assert.match(html,/id="samantha-companion-desk"[^>]*hidden/);
 assert.match(html,/Inquisitor · Project Command Desk/);
 assert.match(html,/data-chaos-companion="partner"/);
 assert.match(html,/id="samantha-admin-tools"[^>]*hidden/);
 assert.match(html,/href="\/eye-of-chaos.html"/);
 assert.match(html,/href="\/theme-crew.html"/);
 assert.doesNotMatch(html,/id="samantha-private-chat"|id="chat-form"|id="message-input"|miss-chaos\.js|miss-chaos-radar\.js/);
 assert.match(js,/me\.staff_role==="admin"/);
 assert.match(js,/permissions\.can_eye_of_chaos===true/);
 assert.match(js,/permissions\.can_approve_drafts/);
 assert.match(js,/permissions\.can_theme_publish/);
 assert.match(js,/me\.role!=="partner"/);
 assert.match(js,/\/api\/chaos\/companion/);
 assert.doesNotMatch(js,/samantha-private-chat|chat\.hidden/);
 assert.match(companion,/companion:"Inquisitor Project Desk"/);
 assert.match(companion,/private_chats:scope\.role==="owner"/);
 assert.match(companion,/private_memories:scope\.role==="owner"/);
 assert.match(companion,/scope\.role==="partner"\?"Your Inquisitor command desk is separate/);
 assert.match(backend,/const workspace=await chaosWorkspaceStatus\(env,user,body\.companion\|\|"standard"\)/);
 assert.match(backend,/if\(body\.companion!==undefined&&body\.companion!=="owner"\)/);
});

test("Inquisitor board and bot-fleet actions remain explicit, signed-in and review-before-share",()=>{
 assert.match(js,/credentials:"include"/);
 assert.match(js,/\/api\/ai-handoff\/tasks/);
 assert.match(js,/\/api\/ai-handoff\/notes/);
 assert.match(js,/\/api\/public-bots\//);
 assert.match(js,/\/api\/chaos\/fleet\/partner-chat/);
 assert.match(js,/selected\.private_share/);
 assert.match(js,/allowedBots\.find/);
 assert.match(js,/set\(botReply,/);
 assert.match(js,/noteInput\.value/);
 assert.doesNotMatch(js,/innerHTML\s*=/);
 assert.doesNotMatch(js,/localStorage|sessionStorage/);
 assert.doesNotMatch(js,/eval\s*\(/);
 assert.match(chat,/const API = "https:\/\/api\.ash-fall\.com"/);
});
