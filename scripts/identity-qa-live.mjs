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
const fixtures=[
 {label:"Rogue Leader",env:"ROGUE_LEADER",role:"member",creator:false,premium:false},
 {label:"Ghost Squadron",env:"GHOST_SQUADRON",role:"member",creator:false,premium:true},
 {label:"Shadow Runner",env:"SHADOW_RUNNER",role:"member",creator:true,premium:false},
 {label:"Night Stalker",env:"NIGHT_STALKER",role:"moderator",creator:false,premium:false},
 {label:"Shadow Command",env:"SHADOW_COMMAND",role:"admin",creator:false,premium:false}
].map(x=>({...x,username:process.env["QA_"+x.env+"_USERNAME"],password:process.env["QA_"+x.env+"_PASSWORD"]}));
if(fixtures.some(c=>!c.username||!c.password)){console.error("NOT RUN: QA_ROGUE_LEADER_*, QA_GHOST_SQUADRON_*, QA_SHADOW_RUNNER_*, QA_NIGHT_STALKER_* and QA_SHADOW_COMMAND_* secrets are required.");process.exit(2)}
if(new Set(fixtures.map(c=>c.username.trim().toLowerCase())).size!==fixtures.length||fixtures.some(c=>["knightfall","knightfallsamantha","rogue_leader","ghost_squadron","shadow_runner","night_stalker","shadow_command"].includes(c.username.trim().toLowerCase())===false&&c.username.trim().toLowerCase().includes("knightfall")))throw Error("Distinct staging fixture usernames required; owner and partner identities are forbidden.");
const req=(path,cookie,body)=>fetch(API+path,{method:body===undefined?"GET":"POST",redirect:"error",signal:AbortSignal.timeout(15000),headers:{Origin:"https://ash-fall.com",...(cookie?{Cookie:cookie}:{}),...(body===undefined?{}:{"content-type":"application/json"})},...(body===undefined?{}:{body:JSON.stringify(body)})});
const expected=(fixture,key)=>{
 if(key==="can_admin")return fixture.role==="admin";
 if(key==="can_moderate")return ["moderator","admin"].includes(fixture.role);
 if(key==="can_create")return fixture.role==="admin"||fixture.creator;
 if(key==="can_theme_forge"||key==="can_eye_of_chaos")return fixture.role==="admin";
 return false;
};
for(const [path] of cases){const r=await req(path);assert.ok([401,403].includes(r.status),"anonymous "+path+" HTTP "+r.status);await r.body?.cancel();}
for(const c of fixtures){
 let cookie;
 try{
  const login=await req("/api/auth/login",null,{identifier:c.username,password:c.password});
  assert.equal(login.status,200,c.label+" login status");cookie=login.headers.get("set-cookie")?.split(";")[0];assert.ok(cookie,c.label+" session issued");await login.body?.cancel();
  const me=await req("/api/auth/me",cookie);assert.equal(me.status,200);const {user}=await me.json();
  assert.ok(user&&user.status==="active"&&user.role===c.role&&user.staff_access?.rank_code!=="isis"&&user.staff_access?.can_handoff!==true,c.label+" verified QA identity");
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
