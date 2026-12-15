import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
const backend=read("backend/src/index.js");
const profile=read("public/profile.js");

test("profile API exposes only the viewer's relationship state",()=>{
 assert.match(backend,/friendRelationship=me\?await env\.DB\.prepare\("SELECT id,requester_id,addressee_id,status FROM friend_requests/);
 assert.match(backend,/friend_status:friendRelationship\?\.status\|\|"none"/);
 assert.match(backend,/friend_request_direction:friendRelationship\?\.status==="pending"/);
 assert.match(backend,/is_blocked_by:isBlockedBy/);
});

test("profile connection control supports request, accept, cancel, and accepted states",()=>{
 assert.match(profile,/u\.friend_status==="accepted"\?"Friends ✓"/);
 assert.match(profile,/u\.friend_request_direction==="incoming"/);
 assert.match(profile,/method:"PATCH",body:JSON\.stringify\(\{action:"accept"\}\)/);
 assert.match(profile,/method:"DELETE"/);
 assert.match(profile,/friendButton\.textContent=u\.friend_status==="accepted"\?"Friends ✓":"Cancel request"/);
});

test("blocked relationships cannot initiate profile follow or messaging",()=>{
 assert.match(profile,/friendButton\.disabled=!!u\.is_blocked\|\|!!u\.is_blocked_by/);
 assert.match(profile,/f\.disabled=!!u\.is_blocked\|\|!!u\.is_blocked_by/);
 assert.match(profile,/if\(message\)message\.disabled=u\.is_blocked\|\|u\.is_blocked_by/);
 assert.doesNotThrow(()=>new vm.Script(profile,{filename:"profile.js"}));
});
