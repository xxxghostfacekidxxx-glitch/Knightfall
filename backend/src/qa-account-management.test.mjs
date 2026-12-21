import test from "node:test";
import assert from "node:assert/strict";
import {handleQaAccountManagement,QA_FIXTURES} from "./qa-account-management.js";
import {botAccessPolicy} from "./bot-creator-access.js";

const origin="https://ash-fall.com";
const json=(body,status=200)=>({body,status});
const request=(method="GET")=>new Request("https://api.ash-fall.com/api/admin/qa-accounts",{method});
const actor=(role,extra={})=>({id:7,role,status:"active",...(role==="god"?{is_lord_vader:1}:{}),...extra});

test("the five QA fixtures preserve the approved names and distinct permissions",()=>{
 assert.deepEqual(QA_FIXTURES.map(x=>[x.display_name,x.role,x.tier,x.bot_slots]),[
  ["Rogue Leader","member","free",5],
  ["Ghost Squadron","member","premium",10],
  ["Shadow Runner","member","creator",null],
  ["Night Stalker","moderator","moderator",null],
  ["Shadow Command","admin","administrator",null]
 ]);
 assert.equal(QA_FIXTURES.some(x=>/isis|osiris/i.test(x.username)),false);
});

test("only active Lord Vader or verified Inquisitor can reach QA account management",async()=>{
 for(const user of [actor("admin"),actor("moderator"),actor("member",{public_title:"Digital Creator"}),actor("god",{status:"suspended"}),actor("admin",{is_inquisitor:1,status:"suspended"})]){
  const result=await handleQaAccountManagement(request(),{},{pathname:"/api/admin/qa-accounts"},{getUser:async()=>user,json,origin});
  assert.equal(result.status,403);
 }
 for(const user of [actor("god"),actor("admin",{is_inquisitor:1})]){
  const result=await handleQaAccountManagement(request(),{},{pathname:"/api/admin/qa-accounts"},{getUser:async()=>user,json,origin});
  assert.equal(result.status,503);
 }
});

test("bulk provisioning writes only to the isolated QA binding and returns credentials once",async()=>{
 const calls=[],statements=[];
 const db={
  prepare(sql){const entry={sql,args:[]};calls.push(entry);return {bind(...args){entry.args=args;return this;},async first(){return sql.includes("COUNT(*)")?{total:0}:null;}};},
  async batch(items){statements.push(...items);return items.map(()=>({success:true}));}
 };
 const passwords=["a".repeat(48),"b".repeat(48),"c".repeat(48),"d".repeat(48),"e".repeat(48)];
 let index=0;let audited=false;
 const result=await handleQaAccountManagement(request("POST"),{QA_DB:db},{pathname:"/api/admin/qa-accounts/provision"},{getUser:async()=>actor("god"),json,origin,hashPassword:async p=>"PBKDF2:"+p,randomToken:()=>passwords[index++],audit:async()=>{audited=true;}});
 assert.equal(result.status,201);
 assert.equal(result.body.accounts.length,5);
 assert.equal(result.body.one_time_credentials,true);
 assert.equal(result.body.accounts[0].password,passwords[0]);
 assert.equal(statements.length,12);
 assert.equal(calls.filter(x=>x.sql.includes("INSERT INTO qa_test_accounts")).length,5);
 assert.equal(calls.filter(x=>x.sql.includes("INSERT INTO users")).length,5);
 assert.equal(audited,true);
});

test("the isolated QA Worker may use its explicitly flagged DB binding",async()=>{
 let queried=false;
 const db={prepare(sql){assert.match(sql,/FROM qa_test_accounts/);return {async all(){queried=true;return {results:[]};}};}};
 const result=await handleQaAccountManagement(request(),{DB:db,QA_ENVIRONMENT:"true"},{pathname:"/api/admin/qa-accounts"},{getUser:async()=>actor("god"),json,origin});
 assert.equal(result.status,200);
 assert.equal(queried,true);
});

test("management routes never silently fall back to the production DB",async()=>{
 const result=await handleQaAccountManagement(request("POST"),{DB:{prepare(){throw new Error("production DB must not be used");}}},{pathname:"/api/admin/qa-accounts/provision"},{getUser:async()=>actor("god"),json,origin});
 assert.equal(result.status,503);
});


test("QA fixture entitlements enforce the actual five and ten bot-slot limits",()=>{
 assert.equal(botAccessPolicy({role:"member",status:"active"},0,null,false).limit,5);
 assert.equal(botAccessPolicy({role:"member",status:"active"},0,null,true).limit,10);
 const creator=botAccessPolicy({role:"member",status:"active"},0,{title:"Digital Creator",unlimited_slots:1,advanced_builder:1},false);
 assert.equal(creator.limit,null);
 assert.equal(creator.advanced_builder,true);
 assert.equal(botAccessPolicy({role:"moderator",status:"active"}).limit,null);
 assert.equal(botAccessPolicy({role:"admin",status:"active"}).limit,null);
});


test("restricted console is served only after server-side Lord Vader or verified Inquisitor authorization",async()=>{
 const denied=await handleQaAccountManagement(request(),{QA_DB:{}},{pathname:"/api/admin/qa-accounts/console"},{getUser:async()=>actor("admin"),json,origin});
 assert.equal(denied.status,403);
 const allowed=await handleQaAccountManagement(request(),{QA_DB:{}},{pathname:"/api/admin/qa-accounts/console"},{getUser:async()=>actor("god"),json,origin});
 assert.equal(allowed.status,200);
 assert.match(allowed.headers.get("content-type"),/text\/html/);
 const html=await allowed.text();
 assert.match(html,/Create all five approved QA accounts/);
 assert.match(html,/credentials:"same-origin"/);
 assert.match(allowed.headers.get("cache-control"),/private, no-store/);
 assert.match(html,/cache:"no-store"/);
});

test("Lord Vader and verified Inquisitor can mint short-lived scoped QA agent sessions",async()=>{
 const store=new Map(),calls=[];
 const sessions={async put(k,v,opts){store.set(k,{value:JSON.parse(v),opts});},async get(k){return store.get(k)?.value||null;},async list({prefix}){return {keys:[...store.keys()].filter(k=>k.startsWith(prefix)).map(name=>({name}))};},async delete(k){store.delete(k);}};
 const req=new Request("https://api.ash-fall.com/api/admin/qa-sessions",{method:"POST",headers:{Cookie:"knightfall_session=browser-session","content-type":"application/json"},body:JSON.stringify({label:"Inquisitor QA GPT",expires_in_seconds:7200})});
 const tokens=["a".repeat(24),"b".repeat(64)];let n=0;
 const result=await handleQaAccountManagement(req,{SESSIONS:sessions},{pathname:"/api/admin/qa-sessions"},{getUser:async()=>actor("admin",{is_inquisitor:1,username:"inquisitor"}),json,origin,randomToken:()=>tokens[n++],audit:async(...args)=>calls.push(args)});
 assert.equal(result.status,201);
 assert.equal(result.body.session.actor,"inquisitor");
 assert.equal(result.body.session.scope,"qa:accounts");
 assert.equal(result.body.session.expires_in_seconds,7200);
 assert.equal(result.body.access_token,"b".repeat(64));
 assert.equal(store.get("qa-agent-session:"+"b".repeat(64)).value.user_id,7);
 assert.equal(calls.length,1);
});

test("QA agent sessions cannot be minted without a browser-authenticated owner session",async()=>{
 const req=new Request("https://api.ash-fall.com/api/admin/qa-sessions",{method:"POST"});
 const result=await handleQaAccountManagement(req,{SESSIONS:{}},{pathname:"/api/admin/qa-sessions"},{getUser:async()=>actor("god"),json,origin});
 assert.equal(result.status,401);
});


test("GitHub OIDC broker issues only short-lived sessions for all five active isolated fixtures",async()=>{
 const rows=QA_FIXTURES.map((fixture,index)=>({username:fixture.username,role:fixture.role,id:index+101,status:"active"}));
 const writes=[],store={async put(key,value,options){writes.push({key,value:JSON.parse(value),options});}};
 const db={prepare(sql){assert.match(sql,/qa_test_accounts/);return {async all(){return {results:rows};}};}};
 let tokenCounter=0;
 const result=await handleQaAccountManagement(new Request("https://qa/api/qa-audit/sessions",{method:"POST",headers:{Authorization:"Bearer "+"x".repeat(120)}}),{DB:db,SESSIONS:store,QA_ENVIRONMENT:"true"},{pathname:"/api/qa-audit/sessions"},{getUser:async()=>null,json,origin,randomToken:()=>String(++tokenCounter).padStart(64,"0"),verifyWorkflowToken:async()=>({repository:"xxxghostfacekidxxx-glitch/Knightfall",workflow_ref:"trusted"})});
 assert.equal(result.status,200);
 assert.equal(result.body.scope,"isolated-qa-fixtures");
 assert.equal(Object.keys(result.body.sessions).length,5);
 assert.equal(writes.length,5);
 assert.ok(writes.every(x=>x.key.startsWith("session:")&&x.options.expirationTtl===600));
 assert.equal(writes[0].value.user_id,101);
 assert.equal(writes[0].value.expires_at>Date.now(),true);
});

test("OIDC broker refuses production and incomplete, inactive, or role-altered fixtures",async()=>{
 const request=new Request("https://qa/api/qa-audit/sessions",{method:"POST",headers:{Authorization:"Bearer "+"x".repeat(120)}});
 const noProd=await handleQaAccountManagement(request,{DB:{},SESSIONS:{}},{pathname:"/api/qa-audit/sessions"},{getUser:async()=>null,json,origin,verifyWorkflowToken:async()=>({})});
 assert.equal(noProd.status,404);
 const rows=QA_FIXTURES.map((fixture,index)=>({username:fixture.username,role:fixture.role,id:index+1,status:"active"}));
 rows[0]={...rows[0],role:"admin"};
 const db={prepare(){return {async all(){return {results:rows};}};}};
 const invalid=await handleQaAccountManagement(request,{DB:db,SESSIONS:{put:async()=>{}},QA_ENVIRONMENT:"true"},{pathname:"/api/qa-audit/sessions"},{getUser:async()=>null,json,origin,verifyWorkflowToken:async()=>({})});
 assert.equal(invalid.status,503);
});


test("ownership-only OIDC cleanup removes only marked, deleted QA fixtures",async()=>{
 const rows=QA_FIXTURES.map((fixture,index)=>({username:fixture.username,role:fixture.role,id:index+101,status:"active"}));
 const statements=[];
 const db={prepare(sql){return {sql,args:[],bind(...args){this.args=args;return this;},async all(){
   if(this.sql.includes("qa_test_accounts"))return {results:rows};
   if(this.sql.includes("SELECT id FROM threads WHERE category_id"))return {results:[{id:11},{id:12}]};
   return {results:[]};
  },async first(){
   if(this.sql.includes("FROM threads WHERE id=?"))return {id:this.args[0],user_id:101,title:"Ownership audit",deleted_at:"2026-12-07T00:00:00.000Z"};
   if(this.sql.includes("FROM categories WHERE id=?"))return {id:22,name:"Ownership Audit 123"};
   if(this.sql.includes("COUNT(*) AS count FROM threads"))return {count:0};
   if(this.sql.includes("FROM die_ary_entries WHERE id=?"))return {id:33,user_id:101,title:"Ownership audit 123",deleted_at:"2026-12-07T00:00:00.000Z"};
   return null;
  },async run(){statements.push({sql:this.sql,args:this.args});return {meta:{changes:1}};}};}};
 const request=new Request("https://qa/api/qa-audit/cleanup",{method:"POST",headers:{Authorization:"Bearer "+"x".repeat(120),"content-type":"application/json"},body:JSON.stringify({thread_id:11,category_id:22,diary_id:33})});
 const result=await handleQaAccountManagement(request,{DB:db,SESSIONS:{},QA_ENVIRONMENT:"true"},{pathname:"/api/qa-audit/cleanup"},{getUser:async()=>null,json,origin,verifyWorkflowToken:async()=>({workflow_ref:"xxxghostfacekidxxx-glitch/Knightfall/.github/workflows/ownership-audit.yml@refs/heads/main"})});
 assert.equal(result.status,200);
 assert.deepEqual(result.body.cleaned,{posts:2,threads:2,categories:1,diary_entries:1});
 assert.equal(statements.filter(x=>x.sql.startsWith("DELETE FROM posts")).length,2);
 assert.equal(statements.filter(x=>x.sql.startsWith("DELETE FROM threads")).length,2);
 assert.ok(statements.some(x=>x.sql.startsWith("DELETE FROM categories")));
 assert.ok(statements.some(x=>x.sql.startsWith("DELETE FROM die_ary_entries")));
});

test("QA cleanup rejects non-ownership workflows and non-QA environments",async()=>{
 const request=new Request("https://qa/api/qa-audit/cleanup",{method:"POST",headers:{Authorization:"Bearer "+"x".repeat(120),"content-type":"application/json"},body:"{}"});
 const noProd=await handleQaAccountManagement(request,{DB:{},SESSIONS:{}},{pathname:"/api/qa-audit/cleanup"},{getUser:async()=>null,json,origin,verifyWorkflowToken:async()=>({})});
 assert.equal(noProd.status,404);
 const rejected=await handleQaAccountManagement(request,{DB:{prepare(){throw new Error("database must not be queried");}},SESSIONS:{},QA_ENVIRONMENT:"true"},{pathname:"/api/qa-audit/cleanup"},{getUser:async()=>null,json,origin,verifyWorkflowToken:async()=>({workflow_ref:"xxxghostfacekidxxx-glitch/Knightfall/.github/workflows/authorization-audit.yml@refs/heads/main"})});
 assert.equal(rejected.status,403);
});
