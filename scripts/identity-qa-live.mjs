import { getQaFixtureCookies } from "./qa-oidc-session.mjs";
// Read-only live checks against the isolated QA Worker. No production account is used.
import assert from "node:assert/strict";
const API=process.env.KNIGHTFALL_QA_API_BASE_URL||"https://knightfall-api-qa.knightfall-450.workers.dev";
const cases=[
 ["/api/admin/overview","can_admin"],
 ["/api/moderation/reports?status=open","can_moderate"],
 ["/api/devil-tools/assets?limit=1","can_create"],
 ["/api/god/chaos/status","can_eye_of_chaos"],
 ["/api/god/theme/status","can_theme_forge"],
 ["/api/god/eye/status","can_eye_of_horus"],
 ["/api/vault/summary","can_private_vault"]
];
const fixtureCookies=await getQaFixtureCookies();
const fixtures=[
 {label:"Rogue Leader",username:"rogue_leader",role:"member",creator:false,premium:false},
 {label:"Ghost Squadron",username:"ghost_squadron",role:"member",creator:false,premium:true},
 {label:"Shadow Runner",username:"shadow_runner",role:"member",creator:true,premium:false},
 {label:"Night Stalker",username:"night_stalker",role:"moderator",creator:false,premium:false},
 {label:"Shadow Command",username:"shadow_command",role:"admin",creator:false,premium:false}
];
if(fixtures.some(c=>!fixtureCookies[c.username]))throw Error("QA Worker did not issue all five isolated fixture sessions.");
const req=(path,cookie,body)=>fetch(API+path,{method:body===undefined?"GET":"POST",redirect:"error",signal:AbortSignal.timeout(15000),headers:{Origin:"https://ash-fall.com",...(cookie?{Cookie:cookie}:{}),...(body===undefined?{}:{"content-type":"application/json"})},...(body===undefined?{}:{body:JSON.stringify(body)})});
const expected=(fixture,key)=>{
 if(key==="can_admin")return fixture.role==="admin";
 if(key==="can_moderate")return ["moderator","admin"].includes(fixture.role);
 if(key==="can_create")return fixture.role==="admin"||fixture.creator;
 if(key==="can_theme_forge")return fixture.role==="god";
 if(key==="can_eye_of_chaos")return ["admin","god"].includes(fixture.role);
 return false;
};
for(const [path] of cases){const r=await req(path);assert.ok([401,403].includes(r.status),"anonymous "+path+" HTTP "+r.status);await r.body?.cancel();}
for(const c of fixtures){
 let cookie=fixtureCookies[c.username];
 try{
  assert.ok(cookie,c.label+" session issued");
  const me=await req("/api/auth/me",cookie);assert.equal(me.status,200);const {user}=await me.json();
  assert.ok(user&&user.status==="active"&&user.role===c.role&&user.staff_access?.rank_code!=="inquisitor"&&user.staff_access?.can_handoff!==true,c.label+" verified QA identity");
  assert.equal(user.public_title==="Digital Creator",c.creator,c.label+" creator entitlement");
  for(const [path,key] of cases){
   const allowed=expected(c,key);assert.equal(user.staff_access?.[key],allowed,c.label+" capability "+key);
   const r=await req(path,cookie);assert.ok(allowed?r.status===200:[401,403].includes(r.status),c.label+" "+path+" HTTP "+r.status);await r.body?.cancel();console.log("PASS",c.label,key);
  }
 }finally{
  if(cookie){const logout=await req("/api/auth/logout",cookie,{});assert.equal(logout.status,200,c.label+" logout");await logout.body?.cancel();
   const me=await req("/api/auth/me",cookie);assert.equal(me.status,200);assert.ok((await me.json()).user===null,c.label+" session invalidated");}
 }
}
console.log("PASS five isolated QA logins, role boundaries, read-only routes, and logout.");
