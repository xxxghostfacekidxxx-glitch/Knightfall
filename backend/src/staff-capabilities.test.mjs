import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {staffCapabilities,canAccessCreatorFoundry,canAccessModeration,canAccessEyeOfChaos,canAccessEyeOfHorus,canAccessOwnerMailbox,initialCindersBalance,privilegedSessionMetadata} from "./staff-capabilities.js";
import {botAccessPolicy} from "./bot-creator-access.js";

test("privileged sign-ins receive a session marker bound to the current rank",()=>{
 const lordVader=staffCapabilities({role:"god",status:"active",is_lord_vader:1});
 const grand=staffCapabilities({role:"admin",status:"active",is_inquisitor:1,is_grand_inquisitor:1});
 const inquisitor=staffCapabilities({role:"admin",status:"active",is_inquisitor:1});
 const admin=staffCapabilities({role:"admin",status:"active"});
 assert.deepEqual(privilegedSessionMetadata({staff_access:lordVader}),{privileged_login_verified:true,privileged_login_track:"lord_vader"});
 assert.deepEqual(privilegedSessionMetadata({staff_access:grand}),{privileged_login_verified:true,privileged_login_track:"grand_inquisitor"});
 assert.deepEqual(privilegedSessionMetadata({staff_access:inquisitor}),{privileged_login_verified:true,privileged_login_track:"inquisitor"});
 assert.deepEqual(privilegedSessionMetadata({staff_access:admin}),{});
 assert.deepEqual(privilegedSessionMetadata({staff_access:{level:3}}),{},"privileged marker requires a concrete current track");
});
test("Level 1 has two mutually exclusive job tracks at identical rank",()=>{
 const mod={role:"moderator",status:"active"};
 const creator={role:"member",public_title:"Digital Creator",status:"active"};
 const m=staffCapabilities(mod),c=staffCapabilities(creator);
 assert.equal(m.level,1);assert.equal(c.level,1);
 assert.equal(m.track,"moderation");assert.equal(c.track,"creation");
 assert.equal(m.can_moderate,true);assert.equal(m.can_create,false);
 assert.equal(c.can_moderate,false);assert.equal(c.can_create,true);
 assert.equal(canAccessCreatorFoundry(mod),false);
 assert.equal(canAccessModeration(creator),false);
 assert.equal(canAccessEyeOfHorus(mod),false);
 assert.equal(canAccessEyeOfHorus(creator),false);
});
test("Administrator inherits both tracks, God inherits both plus Eye of Horus",()=>{
 const admin=staffCapabilities({role:"admin",status:"active"});
 const god=staffCapabilities({role:"god",status:"active",is_lord_vader:1});
 assert.equal(admin.level,2);assert.equal(god.level,4);
 for(const cap of ["can_create","can_moderate","unlimited_bots","advanced_bot_builder"]) {
  assert.equal(admin[cap],true);assert.equal(god[cap],true);
 }
 assert.equal(admin.can_eye_of_chaos,true);
 assert.equal(god.can_eye_of_chaos,true);
 assert.equal(canAccessEyeOfChaos({role:"moderator",status:"active"}),false);
 assert.equal(canAccessEyeOfChaos({role:"member",public_title:"Digital Creator",status:"active"}),false);
 assert.equal(canAccessEyeOfChaos({role:"admin",status:"active"}),true);
 assert.equal(admin.can_eye_of_horus,false);
 assert.equal(god.can_eye_of_horus,true);
 assert.equal(staffCapabilities({role:"member",status:"active"}).level,0);
});
test("Lord Vader is the sole GOD rank and Inquisitor is the DB-verified accepted admin partner",()=>{
 const lordVader=staffCapabilities({role:"god",status:"active",username:"knightfall",is_lord_vader:1});
 const grandInquisitor=staffCapabilities({role:"admin",status:"active",is_inquisitor:1,is_grand_inquisitor:1,username:"knightfallsamantha"});
 const inquisitor=staffCapabilities({role:"admin",status:"active",is_inquisitor:1,username:"another-inquisitor"});
 const ordinaryAdmin=staffCapabilities({role:"admin",status:"active",is_inquisitor:0});
 assert.deepEqual([lordVader.level,grandInquisitor.level,inquisitor.level,ordinaryAdmin.level],[4,3.5,3,2]);
 assert.deepEqual([lordVader.rank_name,grandInquisitor.rank_name,inquisitor.rank_name,ordinaryAdmin.rank_name],["Lord Vader","Grand Inquisitor","Inquisitor","Administrator"]);
 assert.deepEqual([lordVader.rank_code,grandInquisitor.rank_code,inquisitor.rank_code,ordinaryAdmin.rank_code],["lord_vader","grand_inquisitor","inquisitor","admin"]);
 assert.equal(grandInquisitor.is_grand_inquisitor,true);
 assert.equal(inquisitor.is_grand_inquisitor,false);
 assert.equal(grandInquisitor.can_eye_of_chaos,true);
 assert.equal(inquisitor.can_eye_of_chaos,true);
 assert.equal(lordVader.can_theme_forge,true);assert.equal(inquisitor.can_theme_forge,true);
 assert.equal(lordVader.can_publish_theme,true);assert.equal(inquisitor.can_publish_theme,true);
 assert.equal(ordinaryAdmin.can_theme_forge,false);assert.equal(ordinaryAdmin.can_publish_theme,false);
 assert.equal(grandInquisitor.can_eye_of_horus,false);
 assert.equal(inquisitor.can_eye_of_horus,false);
 assert.equal(grandInquisitor.can_delegate_approval,true);
 assert.equal(inquisitor.can_delegate_approval,true);
 assert.equal(staffCapabilities({role:"admin",status:"active",is_grand_inquisitor:1}).rank_code,"admin","Grand Inquisitor flag without accepted Inquisitor partnership must not elevate");
 const legacyProjection=staffCapabilities({status:"active",role:"admin",is_isis:1});
 assert.equal(legacyProjection.rank_code,"admin","legacy Isis projection must not grant Inquisitor authority");assert.equal(legacyProjection.can_publish_theme,false);
 assert.equal(lordVader.can_eye_of_horus,true);
 const impostorGod=staffCapabilities({role:"god",status:"active",is_lord_vader:0});
 assert.equal(impostorGod.can_eye_of_horus,false);assert.equal(impostorGod.can_owner_mailbox,false);assert.equal(impostorGod.can_theme_forge,false);
 assert.equal(ordinaryAdmin.can_delegate_approval,false);
 for(const fake of [{role:"member",status:"active",is_inquisitor:1},{role:"moderator",status:"active",is_inquisitor:1},{role:"admin",status:"active",public_title:"Inquisitor"}]){
   assert.notEqual(staffCapabilities(fake).rank_name,"Inquisitor");
   assert.equal(staffCapabilities(fake).can_eye_of_horus,false);
 }
});
test("a stray creator title must never elevate a moderator into Creator Foundry",()=>{
 const fake={role:"moderator",status:"active",public_title:"Digital Creator"};
 assert.equal(staffCapabilities(fake).can_create,false);
 assert.equal(botAccessPolicy(fake,0,{title:"Digital Creator",unlimited_slots:1,advanced_builder:1}).advanced_builder,false);
 assert.equal(botAccessPolicy(fake).unlimited,true);
 assert.equal(botAccessPolicy({role:"member",status:"active",public_title:"Digital Creator"}).advanced_builder,true);
});


test("Admin User Command lists Creator as a separately selectable member track",()=>{
 const dashboard=readFileSync(new URL("../../public/admin.html",import.meta.url),"utf8");
 const api=readFileSync(new URL("./index.js",import.meta.url),"utf8");
 assert.match(dashboard,/<option value="creator"/);
 assert.match(dashboard,/x\.role==="member"&&x\.public_title==="Digital Creator"/);
 assert.match(dashboard,/const change=e\.dataset\.role\?\{role:e\.value\}:\{status:e\.value\}/);
 assert.match(api,/const roles=\["member","creator","moderator","admin","god","inquisitor","grand_inquisitor"\]/);
 assert.match(api,/const databaseRole=body\.role==="creator"\?"member":inquisitorAssignment\?"admin":body\.role\?\?null/);
 assert.match(api,/INSERT INTO member_bot_creator_privileges \(user_id,title,unlimited_slots,advanced_builder\)/);
 assert.match(api,/ON CONFLICT\(user_id\) DO UPDATE SET title='Digital Creator',unlimited_slots=1,advanced_builder=1/);
 assert.match(api,/DELETE FROM member_bot_creator_privileges WHERE user_id=\? AND title='Digital Creator'/);
 assert.match(api,/await env\.DB\.batch\(updates\)/);
 assert.ok(api.includes("AS public_title,EXISTS(SELECT 1 FROM ai_handoff_partner"));
 assert.equal(staffCapabilities({role:"member",public_title:"Digital Creator",status:"active"}).track,"creation");
 assert.equal(staffCapabilities({role:"member",public_title:"Digital Creator"}).can_moderate,false);
 assert.equal(staffCapabilities({role:"member"}).can_create,false);
});

test("Private mailbox capability is restricted to an active GOD account",()=>{
 const roles=[
  [{role:"god",status:"active",is_lord_vader:1},true],
  [{role:"god",status:"suspended"},false],
  [{role:"admin",status:"active",is_inquisitor:1},false],
  [{role:"admin",status:"active"},false],
  [{role:"moderator",status:"active"},false],
  [{role:"member",status:"active",public_title:"Digital Creator"},false],
  [null,false]
 ];
 for(const [user,allowed] of roles)assert.equal(canAccessOwnerMailbox(user),allowed,JSON.stringify(user));
});

test("suspended and deleted identities lose every capability even if their old role remains",()=>{
 for(const status of ["suspended","deleted","pending"]){
  for(const user of [
   {role:"god",status},{role:"admin",is_inquisitor:1,status},
   {role:"moderator",status},{role:"member",public_title:"Digital Creator",status}
  ]){
   const caps=staffCapabilities(user);
   assert.equal(caps.level,0,JSON.stringify(user));
   assert.equal(caps.can_moderate,false,JSON.stringify(user));
   assert.equal(caps.can_create,false,JSON.stringify(user));
   assert.equal(caps.can_eye_of_chaos,false,JSON.stringify(user));
   assert.equal(caps.can_delegate_approval,false,JSON.stringify(user));
  }
 }
});

test("suspended bot creators cannot inherit stale slot or advanced-builder grants",()=>{
 const grant={title:"Digital Creator",unlimited_slots:1,advanced_builder:1};
 for(const status of ["suspended","deleted"]){
  const policy=botAccessPolicy({role:"member",public_title:"Digital Creator",status},0,grant);
  assert.equal(policy.unlimited,false,status);
  assert.equal(policy.limit,0,status); // Inactive accounts have zero creation slots.
  assert.equal(policy.advanced_builder,false,status);
 }
});

test("starting Cinders balances follow verified rank rather than username or raw GOD labels",()=>{
 assert.equal(initialCindersBalance({role:"god",status:"active",is_lord_vader:1}),1000000);
 assert.equal(initialCindersBalance({role:"admin",status:"active",is_inquisitor:1}),1000000);
 assert.equal(initialCindersBalance({role:"admin",status:"active"}),1000000);
 assert.equal(initialCindersBalance({role:"moderator",status:"active"}),1000000);
 assert.equal(initialCindersBalance({role:"member",public_title:"Digital Creator",status:"active"}),2000);
 assert.equal(initialCindersBalance({role:"god",status:"active",is_lord_vader:0}),2000);
 assert.equal(initialCindersBalance({role:"member",username:"knightfall",status:"active"}),2000);
});
