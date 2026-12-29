import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
const ownerPage=read("public/miss-chaos.html");
const partnerPage=read("public/samantha-chaos.html");
const chatbots=read("public/chatbots.html");
const nav=read("public/nav.js");
const presence=read("public/miss-chaos-presence.js");
const companion=read("backend/src/chaos-companion.mjs");
const backend=read("backend/src/index.js");

test("legacy private owner route remains separate while public directory offers Standard Miss Chaos",()=>{
 assert.match(ownerPage,/noindex,nofollow,noarchive/);
 assert.match(ownerPage,/https:\/\/miss-chaos\.ash-fall\.com\//);
 assert.match(ownerPage,/location\.replace/);
 assert.doesNotMatch(ownerPage,/id="chat-form"|miss-chaos\.js|chaos-radar/);
 assert.match(chatbots,/PUBLIC KNIGHTFALL COMPANION/);
 assert.match(chatbots,/Public · Member account required/);
 assert.match(chatbots,/Lord Vader's private workspace/);
});

test("Inquisitor command desk remains separate and contains no Miss Chaos chat client",()=>{
 assert.match(partnerPage,/Inquisitor · Project Command Desk/);
 assert.match(partnerPage,/Between the Flames/);
 assert.match(partnerPage,/Lord Vader's private Miss Chaos workspace/);
 assert.doesNotMatch(partnerPage,/id="chat-form"|id="message-input"|miss-chaos\.js|miss-chaos-radar\.js/);
 assert.match(partnerPage,/samantha-chaos\.js/);
});

test("public Standard mode is restored while the separate owner workspace remains owner-only",()=>{
 assert.match(companion,/requested==="standard"\)return "standard"/);
 assert.match(companion,/return requested==="standard"\?"standard":null/);
 assert.match(companion,/export function companionModeList\(_scope\)\{\s*return \[\];/);
 assert.doesNotMatch(companion,/id:"owner"/);
 assert.match(companion,/chat:"https:\/\/miss-chaos\.ash-fall\.com\//);
 assert.doesNotMatch(companion,/id:"admin"|id:"partner"/);
 assert.match(companion,/workspace_storage:"separate_private_worker"/);
 assert.match(backend,/chaosWorkspaceStatus\(env,user,body\.companion\|\|"standard"\)/);
});

test("Knightfall navigation restores the public floating Miss Chaos assistant without loading it on the Inquisitor desk",()=>{
 assert.match(nav,/miss-chaos-presence\.js/);
 assert.match(nav,/samantha-chaos\.html/);
 assert.match(presence,/full_chat:"\/chatbots\.html#miss-chaos"/);
});
