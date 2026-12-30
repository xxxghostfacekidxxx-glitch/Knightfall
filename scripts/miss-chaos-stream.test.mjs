import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const html=readFileSync(new URL("../public/miss-chaos.html",import.meta.url),"utf8");

test("Knightfall Miss Chaos route serves the public account-bound companion",()=>{
 assert.match(html,/<title>Miss Chaos \\| Knightfall<\\/title>/);
 assert.match(html,/id="chat-form"/);
 assert.match(html,/id="message-input"/);
 assert.match(html,/id="chat-messages"/);
 assert.match(html,/id="conversation-list"/);
 assert.match(html,/id="chaos-reference-photo"/);
 assert.match(html,/id="chaos-reference-input"/);
 assert.doesNotMatch(html,/http-equiv="refresh"|location\\.replace\\("https:\\/\\/miss-chaos\\.ash-fall\\.com/);
});

test("public Miss Chaos keeps private owner workspace on its separate host",()=>{
 assert.doesNotMatch(html,/https:\\/\\/miss-chaos\\.ash-fall\\.com/);
 assert.match(html,/id="chat-form"/);
 assert.match(html,/id="memory-form"/);
});
