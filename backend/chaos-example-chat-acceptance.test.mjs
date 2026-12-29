import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { exampleCoderReply } from "./chaos-example-coder.mjs";

// Match Wrangler's handling of JSON imports without replacing the Worker or its routes.
const hook = registerHooks({
  load(url, context, nextLoad) {
    if (url.startsWith("file:") && url.endsWith(".json")) {
      return { format:"module", shortCircuit:true, source:"export default "+readFileSync(new URL(url),"utf8") };
    }
    return nextLoad(url,context);
  }
});
let worker;
try { ({default:worker} = await import("./src/index.js")); }
finally { hook.deregister(); }

const origin = "https://ash-fall.com";
const command = exampleCoderReply("script from examples").answer.split("\n").find(line=>line.startsWith("script from examples:"));
const build = "independent: build "+command;
const migrations = ["0009_miss_chaos.sql","0010_chaos_memory.sql","0011_chaos_soft_delete.sql","0152_request_rate_limits.sql","20261128_chaos_forge_artifacts.sql","20261218_chaos_workspace_isolation.sql"];

function fixture(t) {
  const db = new DatabaseSync(":memory:");
  t.after(()=>db.close());
  db.exec(`
    CREATE TABLE users(id INTEGER PRIMARY KEY, username TEXT, role TEXT, status TEXT);
    INSERT INTO users VALUES (1,'lord-vader-fixture','god','active'),(2,'inquisitor-fixture','admin','active');
    CREATE TABLE ai_handoff_partner(slot INTEGER, user_id INTEGER, invited_by INTEGER, status TEXT);
    INSERT INTO ai_handoff_partner VALUES (1,2,1,'accepted');
    CREATE TABLE site_settings(key TEXT PRIMARY KEY,value TEXT);
  `);
  for (const file of migrations) db.exec(readFileSync(new URL("./migrations/"+file,import.meta.url),"utf8"));
  let inferenceCalls=0;
  function prepare(sql) {
    function bind(...args) {
      if (sql.includes("member_bot_creator_privileges") && sql.includes("FROM users WHERE id = ?")) {
        return {first:async()=>{
          const user=db.prepare("SELECT * FROM users WHERE id=?").get(args[0]);
          if(!user)return null;
          const partner=db.prepare("SELECT user_id,invited_by,status FROM ai_handoff_partner WHERE slot=1").get();
          return {...user,public_title:null,
            is_lord_vader:Number(partner?.invited_by)===Number(user.id)?1:0,
            is_inquisitor:partner?.status==="accepted"&&Number(partner.user_id)===Number(user.id)?1:0,
            handoff_invited:partner?.status==="pending"&&Number(partner.user_id)===Number(user.id)?1:0};
        }};
      }
      const stmt=db.prepare(sql);
      return {first:async()=>stmt.get(...args)??null,all:async()=>({results:stmt.all(...args)}),
        async run(){return {meta:stmt.run(...args)};}};
    }
    return {...bind(),bind};
  }
  const env={
    SESSIONS:{async get(key){const user_id={"session:owner":1,"session:partner":2}[key];return user_id?{user_id,expires_at:Date.now()+60000,...(user_id===1?{privileged_login_verified:true,privileged_login_track:"lord_vader"}:user_id===2?{privileged_login_verified:true,privileged_login_track:"inquisitor"}:{})}:null;}},
    DB:{prepare,async batch(queries){
      db.exec("BEGIN");
      try {const results=[]; for (const query of queries) results.push(await query.run()); db.exec("COMMIT");return results;}
      catch(error){db.exec("ROLLBACK");throw error;}
    }},
    AI:{async run(){inferenceCalls++;throw Error("Acceptance commands must not call hosted inference.");}}
  };
  function request(path,{session="owner",body}={}) {
    const headers={origin,"content-type":"application/json"};
    if(session) headers.cookie="knightfall_session="+session;
    return worker.fetch(new Request(new URL(path,"https://api.ash-fall.com"),{
      method:body===undefined?"GET":"POST",headers,body:body===undefined?undefined:JSON.stringify(body)
    }),env);
  }
  const chat=(message,options={},session="owner")=>request("/api/chaos/chat",{session,body:{message,companion:"owner",stream:true,...options}});
  const artifacts=()=>db.prepare("SELECT count(*) AS n FROM chaos_forge_artifacts").get().n;
  return {request,chat,artifacts,db,inferenceCalls:()=>inferenceCalls};
}

test("public Knightfall API refuses private owner chat and keeps the owner workspace on its separate Worker",async t=>{
  const f=fixture(t);
  const denied=await f.chat(command);
  assert.equal(denied.status,403);
  assert.equal(f.artifacts(),0);
  assert.equal(f.inferenceCalls(),0);

  const catalog=await f.request("/api/chaos/modes");
  assert.equal(catalog.status,200);
  const data=await catalog.json();
  assert.deepEqual(data.modes,[]);
  assert.equal(data.private_modes_available,false);
  assert.equal(data.workspace_storage,"separate_private_worker");

  const history=await f.request("/api/chaos/conversations/00000000-0000-0000-0000-000000000000/messages?companion_mode=owner");
  assert.equal(history.status,403);
  const memories=await f.request("/api/chaos/memories?companion_mode=owner");
  assert.equal(memories.status,403);
});
