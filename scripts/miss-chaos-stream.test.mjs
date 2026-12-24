import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const html=readFileSync(new URL("../public/miss-chaos.html",import.meta.url),"utf8");

test("legacy Miss Chaos route redirects directly to the standalone private workspace",()=>{
 assert.match(html,/<meta http-equiv="refresh" content="0;url=https:\/\/miss-chaos\.ash-fall\.com\/">);
 assert.match(html,/location\.replace\("https:\/\/miss-chaos\.ash-fall\.com\/"\)/);
 assert.match(html,/<a href="https:\/\/miss-chaos\.ash-fall\.com\/">Continue to the private workspace<\/a>/);
});

test("legacy route does not embed the private assistant or load its retired client bundle",()=>{
 assert.match(html,/<meta name="robots" content="noindex,nofollow,noarchive">/);
 assert.match(html,/<meta name="referrer" content="no-referrer">/);
 assert.doesNotMatch(html,/<script[^>]+src=/i);
 assert.doesNotMatch(html,/id="memory-search"|id="export-chat"|id="chat-messages"/);
});
