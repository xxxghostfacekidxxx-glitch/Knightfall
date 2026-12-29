import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";

// Wrangler bundles the Worker’s JSON imports as modules.
const hooks = registerHooks({
  load(url, context, nextLoad) {
    if (url.startsWith("file:") && url.endsWith(".json")) {
      const content = readFileSync(new URL(url), "utf8");
      return { format: "module", shortCircuit: true, source: "export default " + JSON.stringify(JSON.parse(content)) };
    }
    return nextLoad(url, context);
  }
});
const { default: worker } = await import("./index.js");
hooks.deregister();

const godTarget = { id: 2, username: "god-fixture", role: "god", status: "active" };
const ownerTarget = { ...godTarget, username: "knightfall", role: "admin", is_lord_vader:1 };

function fixture(role, username = "staff-fixture", target = godTarget, isInquisitor = false, isGrandInquisitor = false) {
  const writes = [];
  const env = {
    RESEND_API_KEY: "unused-fixture",
    PASSWORD_RESET_FROM: "unused-fixture",
    SESSIONS: {
      async get(key) {
        return key === "session:fixture" ? { user_id: 1, expires_at: Date.now() + 60000, ...(role === "god" && username === "knightfall" ? { privileged_login_verified: true, privileged_login_track: "lord_vader" } : {}), ...(role === "admin" && isInquisitor ? { privileged_login_verified: true, privileged_login_track: isGrandInquisitor ? "grand_inquisitor" : "inquisitor" } : {}) } : null;
      },
      async delete() {},
      async list() { return { keys: [] }; }
    },
    DB: {
      async batch(statements) { for (const statement of statements) writes.push(statement.sql || "BATCH"); return statements.map(() => ({ success: true, meta: { changes: 1 } })); },
      prepare(sql) {
        const query = {
          sql,
          bind: () => query,
          async first() {
            if (sql.includes("member_bot_creator_privileges")) return { id: 1, role, username, status: "active", is_lord_vader: role === "god" && username === "knightfall" ? 1 : 0, is_inquisitor: isInquisitor ? 1 : 0, is_grand_inquisitor: isGrandInquisitor ? 1 : 0 };
            if (sql === "SELECT 1 FROM god_bot_accounts WHERE user_id=?") return null; // Human session fixture.
            if (sql === "SELECT balance FROM user_wallets WHERE user_id=?") return null;
            if (sql.includes("FROM users WHERE id=?")) return target;
            if (sql.includes("FROM site_settings")) return null;
            throw Error("Unexpected SQL: " + sql);
          },
          async all() {
            if (sql.startsWith("SELECT key,value FROM site_settings WHERE key IN (")) return {results:[]};
            if (sql.includes("FROM vault_folders")) return { results: [] };
            if (sql.includes("display_name LIKE")) return { results: [target, { id: 3, role: "member", username: "member-fixture" }] };
            throw Error("Unexpected SQL: " + sql);
          },
          async run() {
            if (!sql.startsWith("INSERT INTO security_events")) writes.push(sql);
            return {};
          }
        };
        return query;
      }
    }
  };
  function request(path, method = "GET", data = {}) {
    return worker.fetch(new Request("https://api.ash-fall.com" + path, {
      method,
      headers: { cookie: "knightfall_session=fixture", "content-type": "application/json" },
      body: method === "GET" ? undefined : JSON.stringify(data)
    }), env);
  }
  return { request, writes };
}

test("both staff roles can read public Chaos Lab settings and update public personality", async () => {
  for (const role of ["admin", "god", "moderator", "member"]) {
    const { request, writes } = fixture(role,role==="god"?"knightfall":"staff-fixture");
    const allowed = role === "admin" || role === "god";
    for (const path of ["/api/admin/chaos-personality", "/api/admin/chaos-behavior"]) {
      assert.equal((await request(path)).status, allowed ? 200 : 403, role + " " + path);
    }
    const save = await request("/api/admin/chaos-personality", "PATCH", { chaos_wit: 75 });
    assert.equal(save.status, allowed ? 200 : 403, role);
    assert.equal(writes.some(sql => sql.startsWith("INSERT INTO site_settings")), allowed, role);
    const rollback = await request("/api/admin/chaos-behavior/rollback", "POST", { version_id: "missing" });
    assert.equal(rollback.status, allowed ? 404 : 403, role);
  }
});

test("private lab and vault keep their Lord Vader identity gate", async () => {
  for (const [role, username, allowed] of [
    ["admin", "staff-fixture", false],
    ["admin", "knightfall", false], // Owner gate requires active GOD identity, not username.
    ["god", "god-fixture", false],
    ["god", "knightfall", true],
    ["member", "member-fixture", false]
  ]) {
    const { request } = fixture(role, username);
    const lab=await request("/api/admin/chaos-lab/config");
    const vault=await request("/api/vault/folders");
    if(allowed){assert.equal(lab.status,200,role+" lab");assert.equal(vault.status,200,role+" vault");}
    else {assert.ok([401,403].includes(lab.status),role+" lab denied");assert.ok([401,403].includes(vault.status),role+" vault denied");}
  }
});

test("ordinary admins cannot modify or recover owner and God accounts", async () => {
  for (const target of [godTarget, ownerTarget]) {
    const { request, writes } = fixture("admin", "staff-fixture", target);
    assert.equal((await request("/api/admin/users/2", "PATCH", { role: "member" })).status, 403);
    assert.equal((await request("/api/admin/users/2", "POST")).status, 403);
    assert.equal((await request("/api/admin/users/2/password-reset", "POST")).status, 403);
    assert.equal((await request("/api/moderation/users/2/password-reset", "POST")).status, 403);
    assert.deepEqual(writes, []);
    const result = await request("/api/moderation/users?q=fixture");
    assert.deepEqual((await result.json()).users.map(user => user.id), [3]);
  }
});

 test("unprivileged clients cannot self-promote through administrator user mutation", async () => {
 for (const role of ["member","moderator"]) {
  const {request,writes}=fixture(role);
  const response=await request("/api/admin/users/2","PATCH",{role:"god",is_admin:true});
  assert.equal(response.status,403,role);
  assert.deepEqual(writes,[]);
 }
});


test("only Lord Vader can activate the accepted partner as Inquisitor", async () => {
  const partnerTarget = { id: 2, username: "partner-fixture", role: "member", status: "active", is_inquisitor: 1, is_inquisitor_candidate:1 };
  const { request, writes } = fixture("admin", "staff-fixture", partnerTarget);
  const response = await request("/api/admin/users/2", "PATCH", { role: "admin" });
  assert.equal(response.status, 403);
  assert.deepEqual(writes, []);
});

test("Lord Vader is the sole GOD account and cannot delegate or demote GOD mode", async () => {
  const secondGodTarget = { id: 2, username: "second-god-fixture", role: "member", status: "active", is_inquisitor: 0 };
  const second = fixture("god", "knightfall", secondGodTarget);
  assert.equal((await second.request("/api/admin/users/2", "PATCH", { role: "god" })).status, 403);
  assert.deepEqual(second.writes, []);

  const selfTarget = { id: 1, username: "knightfall", role: "god", status: "active", is_inquisitor: 0, is_lord_vader: 1 };
  const self = fixture("god", "knightfall", selfTarget);
  assert.equal((await self.request("/api/admin/users/1", "PATCH", { role: "admin" })).status, 403);
  assert.deepEqual(self.writes, []);
});

test("a second GOD-role account cannot authenticate as Lord Vader",async()=>{
 const {request}=fixture("god","god-fixture");
 const me=await request("/api/auth/me");
 assert.equal((await me.json()).user,null);
 assert.ok([401,403].includes((await request("/api/admin/chaos-lab/config")).status));
 assert.ok([401,403].includes((await request("/api/vault/folders")).status));
});

test("Grand Inquisitor session is verified against the distinct owner-designated track",async()=>{
 const grand=fixture("admin","inquisitor",{id:1,username:"inquisitor",role:"admin",status:"active",is_lord_vader:0},true,true);
 const response=await grand.request("/api/auth/me");
 assert.equal(response.status,200);
 const data=await response.json();
 assert.equal(data.user.rank_name,"Grand Inquisitor");
 assert.equal(data.user.staff_access.track,"grand_inquisitor");
 assert.equal(data.user.staff_access.level,3.5);
 assert.equal(data.user.staff_access.can_eye_of_horus,false);
 assert.equal(data.user.staff_access.can_private_vault,false);
});
 
test("Inquisitor retains delegated admin work but cannot edit Lord Vader or protected rank accounts",async()=>{
 const memberTarget={id:3,username:"member-fixture",role:"member",status:"active",is_inquisitor:0};
 const inquisitor=fixture("admin","inquisitor",memberTarget,true);
 const update=await inquisitor.request("/api/admin/users/3","PATCH",{status:"suspended"});
 assert.equal(update.status,200);
 assert.ok(inquisitor.writes.some(sql=>sql.startsWith("UPDATE users")));
 for(const target of [godTarget,ownerTarget]){
  const protectedUser=fixture("admin","inquisitor",target,true);
  assert.equal((await protectedUser.request("/api/admin/users/2","PATCH",{status:"suspended"})).status,403);
  assert.deepEqual(protectedUser.writes,[]);
 }
});
