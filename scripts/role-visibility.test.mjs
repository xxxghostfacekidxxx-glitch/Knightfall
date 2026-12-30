import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {staffCapabilities} from "../backend/src/staff-capabilities.js";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const nav=read("public/nav.js"),admin=read("public/admin.html"),companion=read("backend/src/chaos-companion.mjs");
const allowed=new Function("user","key",nav.slice(nav.indexOf("  const accessAllowed="),nav.indexOf("  const applyAccess="))+";return accessAllowed(user,key)");
const matrix=[
 ["member",{role:"member"},[]],
 ["creator",{role:"member",public_title:"Digital Creator"},["can_create"]],
 ["moderator",{role:"moderator"},["can_moderate"]],
 ["administrator",{role:"admin"},["can_create","can_moderate","can_admin","can_eye_of_chaos"]],
 ["Inquisitor",{role:"admin",is_inquisitor:1},["can_create","can_moderate","can_admin","can_theme_forge","can_eye_of_chaos","can_publish_theme","can_handoff","can_read_handoff","can_delegate_approval","can_development_lead","can_manage_handoff"]],
 ["Grand Inquisitor",{role:"admin",is_inquisitor:1,is_grand_inquisitor:1},["can_create","can_moderate","can_admin","can_theme_forge","can_eye_of_chaos","can_publish_theme","can_handoff","can_read_handoff","can_delegate_approval","can_development_lead","can_manage_handoff"]],
 ["Lord Vader",{role:"god",is_lord_vader:1},["can_create","can_moderate","can_admin","can_theme_forge","can_eye_of_chaos","can_publish_theme","can_handoff","can_read_handoff","can_delegate_approval","can_eye_of_horus","can_private_vault","can_owner_mailbox","can_manage_handoff"]],
 ["pending invite",{role:"member",handoff_invited:1},["can_handoff"]],
 ["accepted member",{role:"member",is_inquisitor:1},[]],
 ["revoked partner",{role:"member",username:"knightfallsamantha"},[]],
 ["owner-lookalike",{role:"admin",username:"knightfall"},["can_create","can_moderate","can_admin","can_eye_of_chaos"]]
];
const keys=[...new Set(matrix.flatMap(row=>row[2]))];
for(const [name,attrs,permissions] of matrix)test(name+" visibility agrees with the Worker",()=>{
 const user={status:"active",...attrs};user.staff_access=staffCapabilities(user);
 for(const key of keys)assert.equal(allowed(user,key),permissions.includes(key),key);
 assert.equal(allowed(user,"member"),true);
});
test("private companion explicitly receives the verified Inquisitor development-lead capability",()=>{
 assert.match(companion,/can_development_lead:delegated/);
 assert.match(companion,/can_manage_handoff:base\.can_eye_of_horus\|\|delegated/);
 assert.match(companion,/scope\.accepted===true&&scope\.role===\"partner\"/);
});
test("unknown or expired sessions and role-only payloads cannot reveal privileged links",()=>{
 for(const key of keys){assert.equal(allowed(null,key),false);assert.equal(allowed({status:"active",role:"god"},key),false);assert.equal(allowed({status:"suspended",staff_access:{[key]:true}},key),false);}
 assert.equal(allowed({status:"active",staff_access:{can_create:"true"}},"can_create"),false);
});
test("admin search and direct tab requests cannot reactivate owner-only tabs",()=>{
 const fn=admin.match(/function allowedAdminTab\(tab\)\{[^\n]+\}/)[0];
 for(const owner of [false,true]){
  const gate=new Function("canManageOwner","canManageQaAccounts",fn+";return allowedAdminTab")(owner,false);
  assert.equal(gate({hasAttribute:k=>k==="data-god-vault-tab"}),owner);
  assert.equal(gate({hasAttribute:()=>false}),true);assert.equal(gate(null),false);
 }
 assert.match(admin,/if\(!allowedAdminTab\(tab\)\)return false/);
 assert.match(admin,/if \(!allowedAdminTab\(tab\)\) return/);
 assert.match(admin,/canManageOwner\?\[deletedVault\(\)\]:\[\]/);
});
test("accepted Inquisitor partnership is resolved into the authenticated QA-button capability",()=>{
 const source=read("backend/src/index.js");
 assert.match(source,/ai_handoff_partner ap WHERE ap\.slot=1 AND ap\.status='accepted' AND ap\.user_id=users\.id\) AS is_inquisitor/);
 assert.match(source,/site_settings gi WHERE gi\.key='grand_inquisitor_user_id'/);
 assert.match(source,/staff_access:access/);
 assert.match(source,/AS is_lord_vader/);
 assert.match(source,/if\(user\.role===\"god\"&&Number\(user\.is_lord_vader\)!==1\)return null/);
 const inquisitor=staffCapabilities({status:"active",role:"admin",is_inquisitor:1});
 assert.equal(inquisitor.can_manage_qa_accounts,true);
});


test("public member directory and profile APIs expose the Grand Inquisitor rank projection",()=>{
 const source=read("backend/src/index.js"),members=read("public/members.js"),profile=read("public/profile.js");
 const membersStart=source.indexOf('if(url.pathname==="/api/members"&&request.method==="GET"){');
 const profileStart=source.indexOf('const userMatch=url.pathname.match');
 const profileEnd=source.indexOf('const messageSummary=',profileStart);
 assert.ok(membersStart>=0&&profileStart>membersStart&&profileEnd>profileStart);
 assert.match(source.slice(membersStart,profileStart),/AS is_grand_inquisitor/,"member directory API must return the owner-granted tier");
 assert.match(source.slice(profileStart,profileEnd),/AS is_grand_inquisitor/,"public profile API must return the owner-granted tier");
 assert.match(members,/Number\(user\.is_grand_inquisitor\)\s*===\s*1/,"member cards must render the Grand Inquisitor title");
 assert.match(profile,/Number\(u\.is_grand_inquisitor\)===1/,"public profile badge must render the Grand Inquisitor title");
});

test("verified Inquisitor receives the same QA Accounts button as Lord Vader",()=>{
 const inquisitor=staffCapabilities({status:"active",role:"admin",is_inquisitor:1});
 const fn=admin.match(/function allowedAdminTab\(tab\)\{[^\n]+\}/)[0];
 const gate=new Function("canManageOwner","canManageQaAccounts",fn+";return allowedAdminTab");
 const qaTab={hasAttribute:key=>key==="data-qa-account-tab"};
 assert.equal(inquisitor.can_manage_qa_accounts,true);
 assert.equal(gate(false,inquisitor.can_manage_qa_accounts)(qaTab),true);
 assert.match(admin,/canManageQaAccounts = rights\.can_manage_qa_accounts===true/);
 assert.match(admin,/data-qa-account-tab\],\[data-qa-account-panel\]/);
});

test("restricted cards and links start hidden, including dynamically generated artwork links",()=>{
 assert.match(read("public/chatbots.html"),/data-kf-access="can_create" hidden/);
 assert.match(read("public/knightfall-art-theme-showcase.js"),/a\.dataset\.kfAccess="can_create";a\.hidden=true/);
 assert.match(read("public/devil-tools.html"),/rights\.can_create!==true/);
 assert.ok(/@import url\("https:\/\/cdn\.jsdelivr\.net\/gh\/xxxghostfacekidxxx-glitch\/knightfallthemeengine@/.test(read("public/theme.css"))||/\[data-kf-access\]\[hidden\]/.test(read("public/theme.css")),"protected navigation styles must be owned by Theme Engine source or its bridge");
 assert.doesNotMatch(nav,/username[^\n]*=== "knightfallsamantha"/);
});

test("login and session refresh share the verified account projection",()=>{
 const source=read("backend/src/index.js");
 assert.match(source,/async function readAuthenticatedAccount\(env,userId\)/);
 assert.match(source,/readAuthenticatedAccount\(env,session\.user_id\)/);
 assert.match(source,/safeUser=await readAuthenticatedAccount\(env,user\.id\)/);
});
test("navigation retries temporary session failures without trusting unverified roles",async()=>{
 const source=nav.slice(nav.indexOf("  async function loadNavigationIdentity()"),nav.indexOf("  const initialIdentity=loadNavigationIdentity();"));
 const owner={status:"active",role:"god",is_lord_vader:1,staff_access:staffCapabilities({status:"active",role:"god",is_lord_vader:1})};
 const run=async(responses,live=true)=>{
  let calls=0;
  const fakeFetch=async()=>{const value=responses[calls++];if(value instanceof Error)throw value;return {status:value.status,ok:value.status===200,json:async()=>value.data};};
  const load=new Function("cloudAccountAvailable","fetch","setTimeout",source+";return loadNavigationIdentity;")(live,fakeFetch,fn=>fn());
  return {data:await load(),calls};
 };
 assert.deepEqual(await run([{status:503},{status:200,data:{user:null}},{status:200,data:{user:owner}}]),{data:{user:owner},calls:3});
 assert.deepEqual(await run([{status:200,data:{user:{status:"active",role:"god"}}},{status:403}]),{data:null,calls:2});
 assert.deepEqual(await run([],false),{data:null,calls:0});
});


test("account page fallback preserves Grand Inquisitor designation",()=>{
 const account=read("public/account.html");
 assert.match(account,/is_grand_inquisitor\) === 1 \? "Grand Inquisitor · Partial Owner"/);
});
test("member directory resolves verified owner and delegated partner identities",()=>{
 const directory=read("public/members.html");
 assert.match(directory,/members\.js\?v=20261229-rank-projection1/);
 const source=read("backend/src/index.js"),members=read("public/members.js");
 const start=source.indexOf('if(url.pathname==="/api/discover"&&request.method==="GET")');
 const end=source.indexOf("const messageSummary=",start);
 const discover=source.slice(start,end);
 assert.ok(discover.includes("site_settings lv WHERE lv.key='lord_vader_user_id' AND lv.value=CAST(u.id AS TEXT)) AS is_lord_vader"));
 assert.ok(discover.includes("site_settings gi WHERE gi.key='grand_inquisitor_user_id' AND gi.value=CAST(u.id AS TEXT)) AS is_grand_inquisitor"));
 const begin=members.indexOf("function memberTitle(user) {");
 const finish=members.indexOf("function memberCard(user)",begin);
 assert.ok(begin>=0&&finish>begin);
 const title=new Function(members.slice(begin,finish)+";return memberTitle")();
 assert.equal(title({role:"god",is_lord_vader:1}),"Lord Vader");
 assert.equal(title({role:"god",is_lord_vader:0}),"Unverified GOD · blocked");
 assert.equal(title({role:"admin",is_inquisitor:1,is_grand_inquisitor:1}),"Grand Inquisitor · Partial Owner");
 assert.equal(title({role:"admin",is_inquisitor:1}),"Inquisitor");
 assert.equal(title({role:"member",public_title:"Digital Creator"}),"Digital Creator");
});
test("Grand Inquisitor is above Inquisitor but remains below Lord Vader",()=>{
 const grand=staffCapabilities({status:"active",role:"admin",is_inquisitor:1,is_grand_inquisitor:1});
 const inquisitor=staffCapabilities({status:"active",role:"admin",is_inquisitor:1});
 const lord=staffCapabilities({status:"active",role:"god",is_lord_vader:1});
 assert.equal(grand.rank_code,"grand_inquisitor");assert.equal(grand.rank_name,"Grand Inquisitor");
 assert.ok(grand.level>inquisitor.level&&grand.level<lord.level);
 assert.equal(grand.can_eye_of_horus,false);assert.equal(grand.can_private_vault,false);assert.equal(grand.can_owner_mailbox,false);
 assert.equal(staffCapabilities({status:"active",role:"member",is_inquisitor:1,is_grand_inquisitor:1}).rank_code,"member");
 assert.equal(staffCapabilities({status:"active",role:"admin",is_grand_inquisitor:1}).rank_code,"admin");
});

test("accepted partner without active administrator status is not an Inquisitor and cannot access the shared board",()=>{
 const member=staffCapabilities({status:"active",role:"member",is_inquisitor:1});
 assert.equal(member.rank_code,"member");assert.equal(member.can_handoff,false);assert.equal(member.can_read_handoff,false);assert.equal(member.can_manage_handoff,false);
});

test("QA account management is exclusive to active Lord Vader and verified Inquisitor",()=>{
 const cases=[
  ["Lord Vader",{role:"god",is_lord_vader:1},true],
  ["verified Inquisitor",{role:"admin",is_inquisitor:1},true],
  ["ordinary administrator",{role:"admin"},false],
  ["administrator with lookalike username",{role:"admin",username:"knightfall"},false],
  ["moderator",{role:"moderator"},false],
  ["digital creator",{role:"member",public_title:"Digital Creator"},false],
  ["member",{role:"member"},false],
  ["suspended Lord Vader",{role:"god",status:"suspended"},false],
  ["suspended Inquisitor",{role:"admin",is_inquisitor:1,status:"suspended"},false]
 ];
 for(const [name,attrs,expected] of cases){
  const user={status:"active",...attrs};
  assert.equal(staffCapabilities(user).can_manage_qa_accounts,expected,name);
 }
});


test("QA account manager tab is separately hidden from every role except Lord Vader and verified Inquisitor",()=>{
 const fn=admin.match(/function allowedAdminTab\(tab\)\{[^\n]+\}/)[0];
 const gate=new Function("canManageOwner","canManageQaAccounts",fn+";return allowedAdminTab");
 const tab={hasAttribute:key=>key==="data-qa-account-tab"};
 assert.equal(gate(false,false)(tab),false);
 assert.equal(gate(true,false)(tab),false);
 assert.equal(gate(false,true)(tab),true);
 assert.match(admin,/data-qa-account-tab hidden/);
 assert.match(admin,/canManageQaAccounts = rights\.can_manage_qa_accounts===true/);
 assert.match(admin,/data-qa-account-panel hidden/);
 assert.match(admin,/\/api\/admin\/qa-accounts\/provision/);
});


test("only the owner recorded as the collaboration inviter can retain GOD authentication",()=>{
 const source=read("backend/src/index.js");
 assert.match(source,/ap\.slot=1 AND ap\.invited_by=users\.id\) OR EXISTS\(SELECT 1 FROM site_settings lv WHERE lv\.key='lord_vader_user_id'/);
 assert.match(source,/user\.role===\"god\"&&Number\(user\.is_lord_vader\)!==1\)return null/);
 const nonOwnerGod={status:"active",role:"god",is_lord_vader:0};
 const caps=staffCapabilities(nonOwnerGod);
 assert.equal(caps.can_eye_of_horus,false);
 assert.equal(caps.can_private_vault,false);
 assert.equal(caps.can_owner_mailbox,false);
 assert.equal(caps.can_theme_forge,false);
});

test("legacy is_isis data cannot grant rank or leadership ticker write access",()=>{
 const caps=staffCapabilities({status:"active",role:"admin",is_isis:1});
 assert.equal(caps.track,"admin");
 assert.equal(caps.can_theme_forge,false);
 assert.equal(caps.can_publish_theme,false);
 const source=read("backend/src/index.js");
 assert.match(source,/staff_access.*track==="inquisitor".*ticker_inquisitor/);
 assert.match(source,/Open the authenticated Knightfall ticker editor/);
 assert.match(source,/rateLimit\(env,request,"leadership-ticker-edit"/);
 assert.match(source,/leadership_ticker\.update/);
 assert.doesNotMatch(source,/Number\(user\?\.is_inquisitor\)===1\?"ticker_inquisitor"/);
});

test("member appearance controls stay profile-scoped and cannot write shared CSS or Theme Crew state",()=>{
 const source=read("backend/src/index.js");
 const start=source.indexOf('if(url.pathname==="/api/profile"&&request.method==="PUT")');
 const end=source.indexOf('if(url.pathname==="/api/threads"&&request.method==="GET")',start);
 assert.ok(start>=0&&end>start,"profile update route remains bounded");
 const profileRoute=source.slice(start,end);
 assert.match(profileRoute,/profile_theme:\[body\.profile_theme,24\]/);
 assert.match(profileRoute,/UPDATE users SET[\s\S]*WHERE id=\?/);
 assert.match(profileRoute,/\["ember","midnight","toxic","bubblegum"/);
 assert.doesNotMatch(profileRoute,/theme_crew|site_settings|cssText|insertRule|body\.css/);
 const eye=read("public/eye-of-chaos.html");
 assert.match(eye,/data-kf-access="can_theme_forge" hidden/);
 const theme=read("backend/src/theme-crew.js");
 assert.match(theme,/canAccessEyeOfHorus\(user\)\|\|await acceptedAdminPartner\(env,user\)/);
 assert.match(theme,/Unknown Theme Crew operation/);
 assert.doesNotMatch(theme,/data\.css|body\.css|cssText|insertRule/);
});

test("private consoles and owner mailbox UI require explicit owner capabilities",()=>{
 const lab=read("public/chaos-lab.html");
 assert.match(lab,/rights\.can_eye_of_horus===true/);
 assert.doesNotMatch(lab,/username === "knightfall"/);
 assert.match(lab,/rights\.can_admin!==true/);
 const messages=read("public/messages.html");
 assert.match(messages,/staff_access\?\.can_owner_mailbox===true/);
 const admin=read("public/admin.html");
 assert.match(admin,/el\.hidden=!owner/);
 assert.match(admin,/const owner=rights\.can_eye_of_horus===true/);
});


test("Lord Vader identity is persisted separately from the revocable partner row",()=>{
 const source=read("backend/src/index.js"),migration=read("backend/migrations/20261221_lord_vader_identity.sql");
 const companion=read("backend/src/chaos-companion.mjs"),bridge=read("backend/src/ai-handoff-bridge.js");
 assert.match(source,/site_settings lv WHERE lv\.key='lord_vader_user_id'/);
 assert.match(migration,/INSERT OR IGNORE INTO site_settings/);
 assert.match(migration,/FROM ai_handoff_partner[\s\S]*invited_by IS NOT NULL/);
 assert.match(companion,/ownerId===Number\(user\.id\)/);
 assert.match(bridge,/ownerId===Number\(user\.id\)/);
});

test("ordinary admins cannot promote, reset, revoke, or edit a pending Inquisitor invitee",()=>{
 const source=read("backend/src/index.js"),admin=read("public/admin.html");
 assert.match(source,/AS is_inquisitor_candidate[\s\S]*FROM users WHERE id=\?/);
 assert.match(source,/Number\(target\.is_inquisitor_candidate\)===1&&target\.role!==\"admin\"&&!chaosOwner\(user\)/);
 assert.match(source,/Number\(user\?\.is_inquisitor_candidate\)===1/);
 assert.match(admin,/Number\(user\.is_inquisitor_candidate\)===1/);
});

test("owner-only and delegated staff surfaces use canonical capability checks",()=>{
 const stages=read("backend/src/chaos-repository-stages.mjs");
 assert.match(stages,/canAccessEyeOfHorus\(user\)/);
 const home=read("backend/src/home-activity-feed.js");
 assert.match(home,/staffCapabilities\(user\)/);
 const downloads=read("backend/src/admin-game-downloads.js");
 assert.match(downloads,/staffCapabilities\(user\)\.can_admin!==true/);
 const profile=read("public/profile.js");
 assert.match(profile,/staff_access\?\.can_eye_of_horus===true/);
 const admin=read("public/admin.html");
 assert.match(admin,/canManageOwner/);
});

test("Grand Inquisitor appointment is owner-only, identity-bound, partnership-gated and never grants GOD powers",()=>{
 const source=read("backend/src/index.js"),bridge=read("backend/src/ai-handoff-bridge.js"),profile=read("public/profile.js"),members=read("public/members.js"),handoff=read("backend/src/ai-handoff.js"),handoffPage=read("public/ai-handoff.js");
 const start=source.indexOf('if(url.pathname==="/api/god/grand-inquisitor/restore"&&request.method==="POST")');
 const end=source.indexOf('if(url.pathname==="/api/site-settings"&&request.method==="GET")',start);
 assert.ok(start>=0&&end>start,"owner-only appointment route is present");
 const route=source.slice(start,end);
 assert.match(route,/actor\?\.staff_access\?\.can_eye_of_horus!==true/);
 assert.match(route,/lower\(email\)=lower\(\?\)/);
 assert.match(route,/knightfall\.samantha@gmail\.com/);
 assert.match(route,/partner\?\.status!=="accepted"/);
 assert.match(route,/UPDATE users SET role='admin'/);
 assert.match(route,/grand_inquisitor_user_id/);
 assert.match(route,/verified\?\.staff_access\?\.track!=="grand_inquisitor"/);
 assert.doesNotMatch(route,/role='god'|can_eye_of_horus=true/);
 assert.match(bridge,/AS is_grand_inquisitor/);
 assert.match(bridge,/is_grand_inquisitor:Number\(connection\.is_grand_inquisitor\)===1\?1:0/);
 assert.match(profile,/Number\(u\.is_grand_inquisitor\)===1\?"Grand Inquisitor"/);
 assert.match(source,/AS is_grand_inquisitor,u\.bio/);
 assert.match(members,/Grand Inquisitor · Partial Owner/);
 assert.match(handoff,/rights\.can_development_lead===true/);
 assert.match(handoffPage,/SAMANTHA\x27S CURRENT ACCESS STATUS — ACTIVE/);
});

test("Lord Vader Command exposes the Grand Inquisitor appointment only for Samantha and uses the owner route",()=>{
 const admin=read("public/admin.html"),source=read("backend/src/index.js");
 assert.match(admin,/value="grand_inquisitor"/);
 assert.match(admin,/canManageOwner&&String\(x\.email\|\|""\)\.toLowerCase\(\)==="knightfall\.samantha@gmail\.com"&&Number\(x\.is_inquisitor\)===1/);
 assert.match(admin,/e\.value==="grand_inquisitor"[\s\S]*api\("\/api\/god\/grand-inquisitor\/restore"/);
 assert.match(source,/inquisitorAssignment&&!chaosOwner\(user\)/);
 assert.match(source,/Number\(target\.is_inquisitor\)!==1/);
 assert.match(source,/grand_inquisitor_user_id/);
});

test("Grand Inquisitor private dashboard is identity-gated and exposes shared collaboration links",()=>{
 const dashboard=read("public/inquisitor-dashboard.html");
 assert.match(dashboard,/knightfall\.samantha@gmail\.com/);
 assert.match(dashboard,/access\.track!=="grand_inquisitor"/);
 assert.match(dashboard,/access\.can_manage_handoff!==true/);
 assert.match(dashboard,/href="\/ai-handoff\.html"/);
 assert.match(dashboard,/href="\/theme-crew\.html"/);
 assert.match(dashboard,/Miss Chaos is Lord Vader-only/);
});

test("Grand Inquisitor appointment control is only exposed to the Lord Vader dashboard session",()=>{
 const admin=read("public/admin.html"),source=read("backend/src/index.js");
 assert.match(admin,/id="restore-grand-inquisitor" data-god-only hidden/);
 assert.match(admin,/api\("\/api\/god\/grand-inquisitor\/restore"/);
 assert.match(source,/if\(actor\?\.staff_access\?\.can_eye_of_horus!==true\)/);
 assert.match(source,/staff\.grand_inquisitor\.appoint/);
});
