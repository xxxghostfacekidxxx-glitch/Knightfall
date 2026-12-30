import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");

test("public Knightfall Miss Chaos page provides the standard member chat",()=>{
 const html=read("public/miss-chaos.html");
 assert.match(html,/chat-form/);
 assert.match(html,/message-input/);
 assert.match(html,/miss-chaos\.js/);
 assert.match(html,/mc-history-panel/);
 assert.doesNotMatch(html,/admin-chaos-archive|chaos-textract\.html/);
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
 assert.match(read("public/realm-theme-engine.css"),/knightfallthemeengine@[a-f0-9]+\/src\/compat\/knightfall-public\/realm-theme-engine\.css/);
 assert.match(read("public/assets/knightfall/miss-chaos/bubblegum-realm.svg"),/<svg/);
 assert.match(read("public/miss-chaos.css"),/knightfallthemeengine@[a-f0-9]+\/src\/compat\/knightfall-public\/miss-chaos\.css/);
});

test("persona guidance remains available to the standalone app without making the old Knightfall page public",()=>{
 const voice=read("backend/chaos-voice.mjs");
 assert.match(voice,/Match the user's energy/);
 assert.match(voice,/do not turn it into a task intake form/);
 assert.match(voice,/Never make someone earn kindness/);
});
