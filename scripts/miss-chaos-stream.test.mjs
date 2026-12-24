import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const html=readFileSync(new URL("../public/miss-chaos.html",import.meta.url),"utf8");

test("legacy Miss Chaos route redirects directly to the standalone private workspace",()=>{
 assert.ok(html.includes('<meta http-equiv="refresh" content="0;url=https://miss-chaos.ash-fall.com/">'));
 assert.ok(html.includes('location.replace("https://miss-chaos.ash-fall.com/")'));
 assert.ok(html.includes('<a href="https://miss-chaos.ash-fall.com/">Continue to the private workspace</a>'));
});

test("legacy route does not embed the private assistant or load its retired client bundle",()=>{
 assert.ok(html.includes('<meta name="robots" content="noindex,nofollow,noarchive">'));
 assert.ok(html.includes('<meta name="referrer" content="no-referrer">'));
 assert.doesNotMatch(html,/<script[^>]+src=/i);
 for(const retiredId of ['id="memory-search"','id="export-chat"','id="chat-messages"']) assert.ok(!html.includes(retiredId));
});
