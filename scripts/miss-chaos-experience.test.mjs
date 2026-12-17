import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("character-first chat keeps account controls, privacy and existing tools",()=>{
 const html=read("public/miss-chaos.html"),js=read("public/miss-chaos.js");
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(ids.length,new Set(ids).size);
 for(const id of ["mc-history-panel","mc-history-toggle","chat-messages","message-input","send-button","memory-form","chaos-radar-open","admin-chaos-archive"])assert.ok(ids.includes(id),id);
 assert.match(html,/aria-controls="mc-history-panel" aria-expanded="false"/);
 for(const id of ["talk","create","laugh","help"])assert.ok(html.includes('data-mc-starter="'+id+'"'));
 assert.match(js,/setHistory\(false\)/);
 assert.match(js,/mc-tool-drawer/);
 assert.match(html,/mc-privacy-disclosure/);
 assert.match(html,/Authorized administrators may review conversations/);
 assert.match(js,/portrait\.alt=""/);
 assert.match(js,/if \(role === "user"\) text\.textContent = content/);
});
test("Bubblegum Havoc uses consistent selectable theme key and separate artwork",()=>{
 for(const path of ["public/miss-chaos.html","public/miss-chaos-realm.html","public/profile-edit.html","public/miss-chaos-presence.js"]){
  const source=read(path);assert.ok(source.includes('value="bubblegum-havoc"'),path);assert.ok(source.includes('"obsidian","bubblegum-havoc","hellfire"'),path);
 }
 assert.match(read("public/realm-theme-engine.css"),/data-mc-theme="bubblegum-havoc"/);
 assert.match(read("public/assets/knightfall/miss-chaos/bubblegum-realm.svg"),/<svg/);
 assert.doesNotMatch(read("public/miss-chaos-presence.js"),/miss-chaos-experience\.css|chaos-glitch\.css/);
 assert.match(read("public/miss-chaos.html"),/miss-chaos-experience\.css/);
 const css=read("public/miss-chaos-experience.css");assert.match(css,/prefers-reduced-motion/);assert.match(css,/min-height:0;height:0/);
});
test("persona guidance supports casual conversation without compulsory task intake",()=>{
 const voice=read("backend/chaos-voice.mjs");
 assert.match(voice,/Match the user's energy/);
 assert.match(voice,/do not turn it into a task intake form/);
 assert.match(voice,/Never make someone earn kindness/);
});

test("second-wave chat controls, expressions and safe formatted replies",()=>{
 const html=read("public/miss-chaos.html"),js=read("public/miss-chaos.js");
 assert.match(html,/id="mc-jump-latest"/);assert.match(html,/id="mc-focus-toggle"/);
 assert.match(js,/const follow=nearBottom\(\)/);assert.match(js,/setStreaming\(false\)/);
 assert.match(js,/KnightfallChaosFormat\.render/);
 for(const state of ["ready","thinking","playful"])assert.match(read("public/assets/knightfall/miss-chaos/expression-"+state+".svg"),/<svg/);
 const ctx={};new Function("globalThis",read("public/miss-chaos-chat-format.js"))(ctx);
 const api=ctx.KnightfallChaosFormat;
 assert.equal(api.blocks("Open https://ash-fall.com/members.html")[0].text,"Open https://ash-fall.com/members.html");
 assert.equal(api.safeUrl("https://ash-fall.com/miss-chaos.html"),"https://ash-fall.com/miss-chaos.html");
 assert.equal(api.safeUrl("/members.html"),"https://ash-fall.com/members.html");
 assert.equal(api.safeUrl("/profile.html?username=ember"),"https://ash-fall.com/profile.html?username=ember");
 assert.equal(api.safeUrl("/profile.html?username=ember&role=god"),null);
 assert.equal(api.safeUrl("/admin.html"),null);
 assert.equal(api.safeUrl("https://ash-fall.com/unknown.html"),null);
 assert.equal(api.safeUrl("javascript:alert(1)"),null);
 for(const url of ["javascript:alert(1)","https://evil.example","https://ash-fall.com.evil.example","https://user@ash-fall.com"])assert.equal(api.safeUrl(url),null);
 const fence=String.fromCharCode(96).repeat(3);
 const blocks=api.blocks("# Heading\n\n- One\n- Two\n\n"+fence+"js\n<script>alert(1)</script>\n"+fence);
 assert.deepEqual(blocks.map(b=>b.type),["heading","ul","code"]);
 assert.equal(blocks[2].text,"<script>alert(1)</script>");
});

test("follow-up and study actions stage drafts without silent submission",()=>{const html=read("public/miss-chaos.html"),js=read("public/miss-chaos.js");for(const id of ["study","explore"])assert.ok(html.includes('data-mc-starter="'+id+'"'));assert.match(js,/function stageDraft/);assert.match(js,/Your newer draft is unchanged/);assert.match(js,/Copy attempted message/);assert.match(js,/mc-follow-up/);});

test("canonical Miss Chaos portrait and six-point launcher remain independent of all theme recipes",()=>{
 const source=read("public/miss-chaos-presence.js");
 const mark=read("public/assets/knightfall/miss-chaos/hex-sigil.svg");
 assert.match(source,/const AVATAR = "\/assets\/miss-chaos\/miss-chaos-avatar\.svg\?v=20261027c"/);
 assert.match(mark,/M32 7 L11 46 L53 18 L32 57 L11 18 L53 46 Z/);
 assert.equal((mark.match(/<path\b/g)||[]).length,1);
 assert.doesNotMatch(mark,/<filter\b|<animate\b/);
 assert.doesNotMatch(source,/themeArt\[theme\]/);
});


test("full chat composer defers fallback measurement and uses native content sizing",()=>{
 const js=read("public/miss-chaos.js"),css=read("public/miss-chaos-experience.css");
 const start=js.indexOf('input.addEventListener("input",()=>{');
 const end=js.indexOf('\n  input.addEventListener("keydown"',start);
 assert.ok(start>=0&&end>start,"composer input handler exists");
 const handler=js.slice(start,end);
 assert.match(handler,/scheduleFullChatResize\(\)/);
 assert.doesNotMatch(handler,/scrollHeight/);
 assert.match(js,/CSS\?\.supports\?\.\("field-sizing","content"\)/);
 assert.match(js,/requestAnimationFrame\(\(\)=>\{/);
 assert.match(css,/body\.chaos-page:not\(\.samantha-chaos-page\) #message-input\{field-sizing:content/);
});
