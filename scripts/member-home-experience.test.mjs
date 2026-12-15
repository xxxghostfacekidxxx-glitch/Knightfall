import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";

const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
const html=read("public/member-home.html");
const js=read("public/member-home.js");
const css=read("public/member-home.css");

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

test("first-session checklist is resumable and dismissible without blocking access",()=>{
 assert.match(js,/kf:member-home-checklist:v1/);
 assert.match(js,/kf:member-home-checklist-hidden:v1/);
 assert.match(js,/localStorage\.setItem/);
 assert.match(js,/member-home-hide-checklist/);
 assert.match(html,/href="\/profile-edit\.html"/);
 assert.match(html,/href="\/members\.html"/);
 assert.match(html,/href="\/community\.html"/);
 assert.match(html,/href="\/social\.html"/);
});

test("member-home static anchors have unique destinations and button navigation is bound safely",()=>{
 const anchors=[...html.matchAll(/<a\\b[^>]*href="([^"]+)"/g)].map(match=>match[1]);
 const duplicates=anchors.filter((href,index)=>anchors.indexOf(href)!==index);
 assert.deepEqual(duplicates,[]);
 assert.match(html,/data-member-home-nav="\\/social\\.html"/);
 assert.match(js,/function bindLocalNavButtons/);
 assert.match(js,/target\.startsWith\("\/"\)&&!target\.startsWith\("\/\/"\)/);
});

test("member home script parses and the layout supports narrow screens and reduced motion",()=>{
 assert.doesNotThrow(()=>new vm.Script(js,{filename:"member-home.js"}));
 assert.match(css,/@media\(max-width:760px\)/);
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
 assert.match(css,/focus-visible/);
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
