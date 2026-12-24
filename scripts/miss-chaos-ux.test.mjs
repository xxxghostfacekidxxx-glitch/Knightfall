import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const html=readFileSync(new URL("../public/miss-chaos.html",import.meta.url),"utf8");

test("retired Miss Chaos page gives a clear standalone destination",()=>{
 assert.match(html,/<title>Miss Chaos · Private Workspace<\/title>/);
 assert.match(html,/<h1>Miss Chaos has moved\.<\/h1>/);
 assert.match(html,/Her private workspace now lives behind owner-only sign-in\./);
 assert.match(html,/https:\/\/miss-chaos\.ash-fall\.com\//);
});

test("legacy route is private-by-default and contains no embedded assistant controls",()=>{
 assert.match(html,/noindex,nofollow,noarchive/);
 assert.match(html,/no-referrer/);
 assert.doesNotMatch(html,/miss-chaos\.js|export-chat|memory-search|advanced-starters/);
});
