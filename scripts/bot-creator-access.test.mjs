import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { botAccessPolicy } from "../backend/src/bot-creator-access.js";
const normal=botAccessPolicy({role:"member",status:"active"});
assert.deepEqual([normal.limit,normal.unlimited,normal.advanced_builder,normal.tier],[5,false,false,"member"]);
assert.equal(botAccessPolicy({role:"member",status:"active"},3).limit,8);
assert.equal(botAccessPolicy({role:"member",status:"active"},0,null,true).limit,10);
assert.equal(botAccessPolicy({role:"member",status:"active"},2,null,true).limit,12);
for(const role of ["god","admin","moderator"]){
 const policy=botAccessPolicy(role==="god"?{role,status:"active",is_lord_vader:1}:{role,status:"active"});
 assert.deepEqual([policy.limit,policy.unlimited,policy.advanced_builder,policy.tier],[null,true,role!=="moderator","staff"]);
 if(role==="god")assert.equal(policy.title,"Lord Vader");
}
const creator=botAccessPolicy({role:"member",status:"active"},0,{title:"Digital Creator",unlimited_slots:1,advanced_builder:1});
assert.deepEqual([creator.limit,creator.unlimited,creator.advanced_builder,creator.title],[null,true,true,"Digital Creator"]);
assert.equal(botAccessPolicy({role:"member",status:"active",public_title:"Digital Creator"}).unlimited,true);
assert.equal(botAccessPolicy({role:"moderator",public_title:"Digital Creator"},0,{advanced_builder:1}).advanced_builder,false);
assert.equal(botAccessPolicy({role:"member",status:"active"},0,{title:"Custom"}).advanced_builder,false);
console.log("Bot access policy verified.");
const migration=readFileSync(new URL("../backend/migrations/0130_home_activity_and_bot_tiers.sql",import.meta.url),"utf8");
const backend=readFileSync(new URL("../backend/src/index.js",import.meta.url),"utf8");
const studio=readFileSync(new URL("../public/personal-bots.html",import.meta.url),"utf8");
const client=readFileSync(new URL("../public/bot-creator-pro.js",import.meta.url),"utf8");
const foundry=readFileSync(new URL("../public/devil-tools.html",import.meta.url),"utf8");
const home=readFileSync(new URL("../public/index.html",import.meta.url),"utf8");
const memberHome=readFileSync(new URL("../public/member-home.html",import.meta.url),"utf8");
assert.match(migration,/CREATE TABLE IF NOT EXISTS member_premium_memberships/);
assert.match(migration,/CREATE TRIGGER personal_bots_owner_limit/);
assert.match(migration,/CREATE TRIGGER site_activity_posts_staff_guard/);
assert.match(migration,/SET title='Digital Creator'/);
assert.match(backend,/SELECT title,unlimited_slots,advanced_builder FROM member_bot_creator_privileges WHERE user_id=/);
assert.match(backend,/member_premium_memberships/);
assert.match(backend,/if\(cap!==null&&Number\(count\?\.count\|\|0\)>=cap\)/);
assert.match(studio,/id="bot-pro-studio"[^>]*hidden/);
assert.match(client,/d\.advanced_builder!==true/);
assert.match(backend,/AS public_title/);
assert.match(foundry,/id="bot-forge" data-workspace hidden/);
assert.doesNotMatch(home,/id="home-activity-composer"/,"The login-first root gateway must not contain the retired public homepage composer.");
assert.match(memberHome,/member-home-feed-title|member-home-activity-count/,"Authenticated member home retains the community activity feed.");
console.log("Server rules, database trigger, homepage and Foundry integration verified.");

for(const role of ["member","god","admin","moderator"]){
 const denied=botAccessPolicy({role,status:"suspended"},100,{unlimited_slots:1,advanced_builder:1},true);
 assert.deepEqual([denied.limit,denied.unlimited,denied.advanced_builder],[0,false,false]);
}

test("bot slot entitlements require a verified active staff identity",()=>{
 assert.equal(botAccessPolicy({role:"god",status:"active",is_lord_vader:1}).limit,null);
 assert.equal(botAccessPolicy({role:"admin",status:"active",is_inquisitor:1}).limit,null);
 assert.equal(botAccessPolicy({role:"god",status:"active",is_lord_vader:0}).limit,5);
 assert.equal(botAccessPolicy({role:"god",status:"active",is_lord_vader:1}).advanced_builder,true);
});
