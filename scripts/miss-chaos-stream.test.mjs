import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const html=readFileSync(new URL("../public/miss-chaos.html",import.meta.url),"utf8");

test("Knightfall Miss Chaos route serves the public account-bound companion",()=>{
 assert.ok(html.includes("<title>Miss Chaos | Knightfall</title>"));
 for(const id of ["chat-form","message-input","chat-messages","conversation-list","chaos-reference-photo","chaos-reference-input"])
  assert.ok(html.includes('id="'+id+'"'),"Missing public chat control: "+id);
 assert.equal(html.includes('http-equiv="refresh"'),false,"Public chat must not redirect to the private host");
 assert.equal(html.includes("location.replace"),false,"Public chat must not redirect to the private host");
});

test("public Miss Chaos keeps private owner workspace on its separate host",()=>{
 assert.equal(html.includes("https://miss-chaos.ash-fall.com/"),false);
 assert.ok(html.includes('id="chat-form"'));
 assert.ok(html.includes('id="memory-form"'));
});
