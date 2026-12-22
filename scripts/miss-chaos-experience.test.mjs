import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");

test("legacy Knightfall Miss Chaos URL contains no public chat or memory interface",()=>{
 const html=read("public/miss-chaos.html");
 assert.match(html,/noindex,nofollow,noarchive/);
 assert.match(html,/https:\/\/miss-chaos\.ash-fall\.com\//);
 assert.match(html,/location\.replace/);
 assert.doesNotMatch(html,/chat-form|message-input|memory-form|chaos-radar|miss-chaos\.js/);
});

test("Inquisitor command desk has no Lord Vader chat client or private-memory controls",()=>{
 const html=read("public/samantha-chaos.html");
 const js=read("public/samantha-chaos.js");
 assert.match(html,/Inquisitor · Project Command Desk/);
 assert.match(html,/Between the Flames/);
 assert.doesNotMatch(html,/chat-form|message-input|memory-form|miss-chaos\.js|miss-chaos-radar\.js/);
 assert.match(js,/Inquisitor command desk/);
 assert.doesNotMatch(js,/samantha-private-chat|chat\.hidden/);
});

test("Knightfall theme assets remain available to their separate public profile and realm tools",()=>{
 for(const path of ["public/miss-chaos-realm.html","public/profile-edit.html","public/miss-chaos-presence.js"]){
  const source=read(path);
  assert.ok(source.includes('value="bubblegum-havoc"'),path);
  assert.ok(source.includes('"obsidian","bubblegum-havoc","hellfire"'),path);
 }
 assert.match(read("public/realm-theme-engine.css"),/data-mc-theme="bubblegum-havoc"/);
 assert.match(read("public/assets/knightfall/miss-chaos/bubblegum-realm.svg"),/<svg/);
 assert.match(read("public/miss-chaos.css"),/\.chaos-shell/);
});

test("persona guidance remains available to the standalone app without making the old Knightfall page public",()=>{
 const voice=read("backend/chaos-voice.mjs");
 assert.match(voice,/Match the user's energy/);
 assert.match(voice,/do not turn it into a task intake form/);
 assert.match(voice,/Never make someone earn kindness/);
});
