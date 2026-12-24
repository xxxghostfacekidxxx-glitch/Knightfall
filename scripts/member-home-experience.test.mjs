import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";

const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
const html=read("public/member-home.html");
const js=read("public/member-home.js");
const css=read("public/member-home.css");
const browserSmoke=read("scripts/member-home-browser-smoke.mjs");
const runtimeWorkflow=read(".github/workflows/smoke-test.yml");

test("member home exposes personalized panels without leaking them to guests",()=>{
 assert.match(html,/id="member-home-personal"[^>]*hidden/);
 assert.match(html,/id="member-home-onboarding"[^>]*hidden/);
 assert.match(js,/document\.querySelectorAll\("\.member-home-personal"\)\.forEach\(section=>section\.hidden=true\)/);
 assert.match(js,/identity\.status!=="active"/);
});

test("member home uses existing authenticated APIs for real counts and discovery",()=>{
 assert.match(js,/\/api\/notifications\?unread=true&limit=1/);
 assert.match(js,/Number\(data\.unread_count\)\|\|0/);
 assert.match(js,/\/api\/social\/activity\?limit=5/);
 assert.match(js,/\/api\/social\/groups/);
 assert.match(js,/credentials:"include",cache:"no-store"/);
});

test("member activity and group content are rendered as text, not injected markup",()=>{
 assert.match(js,/createElement\(tag\)/);
 assert.match(js,/node\.textContent=String\(value\)/);
 assert.match(js,/root\.append\(article\)/);
 assert.doesNotMatch(js,/\.innerHTML\s*=/);
 assert.doesNotMatch(js,/insertAdjacentHTML/);
});

test("first-session checklist saves per member, restores after reload, and covers core destinations",()=>{
 assert.match(js,/kf:member-home-checklist:v1/);
 assert.match(js,/kf:member-home-checklist-hidden:v1/);
 assert.match(js,/localStorage\.setItem/);
 assert.match(js,/member-home-hide-checklist/);
 assert.match(js,/async function checklistState\(\)/);
 assert.match(js,/await waitForNode\(\"member-home-onboarding\"\)/);
 assert.match(js,/await checklistState\(\)/);
 assert.match(js,/document\.readyState===\"loading\"/);
 assert.match(js,/DOMContentLoaded/);
 assert.match(js,/const ensureRestoreButton=\(\)=>/);
 assert.match(js,/if\(hidden\)ensureRestoreButton\(\)/);
 assert.match(js,/safeStore\.set\(HIDE_KEY\(\),\"0\"\)/);
 assert.match(js,/done\+\" of \"\+checks\.length\+\" steps checked\"/);
 assert.match(html,/href="\/account\.html"/,"Profile editing and personal tools are consolidated in Your Account");
 assert.match(html,/href="\/members\.html"/);
 assert.match(html,/href="\/community\.html"/);
 assert.match(html,/href="\/social\.html"/);
 assert.match(html,/data-member-home-nav="\/messages\.html"/);
 assert.match(html,/data-member-home-nav="\/chaos-cartridge\.html"/);
 assert.match(html,/value="conversation"/);
 assert.match(html,/value="arcade"/);
 assert.match(html,/0 of 6 steps checked/);
 assert.match(html,/Progress is saved on this device/);
 assert.match(html,/class="member-home-checklist-item"/);
 const checklistLabels=[...html.matchAll(/<label\b[^>]*>([\s\S]*?)<\/label>/g)];
 assert.equal(checklistLabels.length,6);
 assert.ok(checklistLabels.every(([,contents])=>!contents.includes("<button")));
});

test("member home browser acceptance covers authenticated member, guest privacy, checklist recovery and group discovery",()=>{
 assert.match(browserSmoke,/for\(const width of \[390,1440\]\)/);
 assert.match(browserSmoke,/member-home-show-checklist/);
 assert.match(browserSmoke,/member-home-group-title/);
 assert.match(browserSmoke,/api\/social\/groups\/42\/join/);
 assert.match(browserSmoke,/guest cannot see personalized panels/);
 assert.match(runtimeWorkflow,/scripts\/member-home-browser-smoke\.mjs/);
});

test("member-home static anchors have unique destinations and button navigation is bound safely",()=>{
 const anchors=html.split("<a ").slice(1).map(part=>part.match(/href="([^"]+)"/)?.[1]).filter(Boolean);
 const duplicates=anchors.filter((route,index)=>anchors.indexOf(route)!==index).sort();
 assert.deepEqual(duplicates,["/chaos-cartridge.html"],"Only the canonical arcade portal may appear twice");
 assert.ok(html.includes('data-member-home-nav="/social.html"'));
 assert.match(js,/function bindLocalNavButtons/);
 assert.ok(js.includes('target.startsWith("/")&&!target.startsWith("//")'));
});

test("member home script parses and the layout supports narrow screens and reduced motion",()=>{
 assert.doesNotThrow(()=>new vm.Script(js,{filename:"member-home.js"}));
 assert.match(css,/@media\(max-width:760px\)/);
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
 assert.match(css,/focus-visible/);
});

test("member-home group cards link directly to the existing group detail page",()=>{
 assert.match(js,/group\.id\?make\("a","member-home-group-title"/);
 assert.match(js,/title\.href="\/group\.html\?id="\+encodeURIComponent\(group\.id\)/);
 assert.match(html,/href="\/social\.html"/);
 assert.match(js,/membership==="active"/);
 assert.match(js,/membership==="pending"/);
});

test("group discovery exposes membership state and blocks banned-member rejoin",()=>{
 const backend=read("backend/src/index.js");
 assert.match(backend,/AS membership_status FROM social_groups/);
 assert.match(backend,/membership\?\.status==="banned"/);
 assert.match(backend,/You cannot rejoin this group/);
 assert.match(backend,/social-group-join",20,300,user\.id/);
 assert.match(backend,/already_member:true/);
 assert.ok(js.includes('request("/api/social/groups/"+encodeURIComponent(group.id)+"/join"'));
 assert.match(js,/group\.membership_status=result\.status/);
 assert.match(js,/membership==="active"/);
 assert.match(js,/membership==="pending"/);
});
