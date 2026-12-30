import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const html=readFileSync(new URL("../public/miss-chaos.html",import.meta.url),"utf8");

test("public Miss Chaos full chat is restored inside Knightfall",()=>{
 assert.match(html,/<title>Miss Chaos \| Knightfall<\/title>/);
 assert.match(html,/id="chat-messages"/);
 assert.match(html,/id="chat-form"/);
 assert.match(html,/id="message-input"/);
 assert.match(html,/src="\/miss-chaos\.js/);
 assert.doesNotMatch(html,/miss-chaos\.ash-fall\.com/);
});

test("public full chat keeps account-bound conversations and excludes owner-only archive controls",()=>{
 assert.match(html,/Account-bound conversations/);
 assert.match(html,/Your chats stay attached to your account/);
 assert.doesNotMatch(html,/admin-chaos-archive|admin-chaos-search/);
});
