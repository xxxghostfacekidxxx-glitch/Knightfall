import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
const publicPage=read("public/miss-chaos.html");
const partnerPage=read("public/samantha-chaos.html");
const chatbots=read("public/chatbots.html");
const nav=read("public/nav.js");
const presence=read("public/miss-chaos-presence.js");
const companion=read("backend/src/chaos-companion.mjs");
const backend=read("backend/src/index.js");

test("public Miss Chaos full chat is restored while Lord Vader's separate workspace remains isolated",()=>{
 assert.match(publicPage,/<title>Miss Chaos \| Knightfall<\/title>/);
 assert.match(publicPage,/id="chat-form"/);
 assert.match(publicPage,/id="chat-messages"/);
 assert.match(publicPage,/src="\/miss-chaos\.js/);
 assert.doesNotMatch(publicPage,/https:\/\/miss-chaos\.ash-fall\.com/);
 assert.match(chatbots,/PUBLIC KNIGHTFALL COMPANION/);
 assert.match(chatbots,/Public · Member account required/);
 assert.match(chatbots,/Lord Vader's private workspace/);
 assert.match(chatbots,/href="\/miss-chaos\.html"/);
});

test("Inquisitor command desk remains separate and contains no Miss Chaos chat client",()=>{
 assert.match(partnerPage,/Inquisitor · Project Command Desk/);
 assert.match(partnerPage,/Between the Flames/);
 assert.match(partnerPage,/Lord Vader's private Miss Chaos workspace/);
 assert.doesNotMatch(partnerPage,/id="chat-form"|id="message-input"|miss-chaos\.js|miss-chaos-radar\.js/);
 assert.match(partnerPage,/samantha-chaos\.js/);
});

test("public Knightfall API serves only member-scoped Standard chat and leaves private modes on the separate Worker",()=>{
 assert.match(companion,/return requested==="standard"\?"standard":null/);
 assert.match(companion,/export function companionModeList\(_scope\)\{\s*return \[\];/);
 assert.doesNotMatch(companion,/id:"owner"|id:"admin"|id:"partner"/);
 assert.match(companion,/chat:"https:\/\/miss-chaos\.ash-fall\.com\//);
 assert.match(backend,/chaosWorkspaceStatus\(env,user,body\.companion\|\|"standard"\)/);
});

test("Knightfall navigation restores the public floating Miss Chaos assistant without loading it on the Inquisitor desk",()=>{
 assert.match(nav,/miss-chaos-presence\.js/);
 assert.match(nav,/samantha-chaos\.html/);
 assert.match(presence,/full_chat:"\/miss-chaos\.html"/);
});
