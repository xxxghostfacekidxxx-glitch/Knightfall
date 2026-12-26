import test from "node:test";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
globalThis.crypto ??= webcrypto;
import { recordSecurityEvent, listSecurityEvents } from "./security-events.js";

test("security telemetry stores server-observed connection context without credentials", async () => {
  let inserted = null;
  const env = { DB: { prepare(sql) {
    return { bind(...args) { this.args = args; return this; }, async run() { inserted = this.args; return { meta: { changes: 1 } }; } };
  } } } };
  const request = new Request("https://api.ash-fall.com/api/auth/login", {
    method: "POST",
    headers: {
      "CF-Connecting-IP": "203.0.113.10",
      "CF-IPCountry": "US",
      "CF-Ray": "abc123-MSP",
      "User-Agent": "TestBrowser/1.0"
    },
    body: JSON.stringify({ identifier: "private-user", password: "never-store-this" })
  });
  await recordSecurityEvent(env, request, { eventType: "auth.login", outcome: "failure" });
  assert.ok(inserted);
  assert.equal(inserted[0], "auth.login");
  assert.equal(inserted[1], "failure");
  assert.equal(inserted[2], null);
  assert.equal(inserted[3], "203.0.113.10");
  assert.equal(inserted[4], "TestBrowser/1.0");
  assert.equal(inserted[5], "/api/auth/login");
  const details = JSON.parse(inserted[6]);
  assert.equal(details.connection.http_method, "POST");
  assert.equal(details.connection.ip_country_hint, "US");
  assert.equal(details.connection.cloudflare_ray_id, "abc123-MSP");
  assert.equal(inserted[6].includes("private-user"), false);
  assert.equal(inserted[6].includes("never-store-this"), false);
  assert.match(inserted[7], /^[a-f0-9]{64}$/);
  assert.ok(Number.isFinite(Date.parse(inserted[8])));
});

test("owner event listing is bounded and ordered by the SQL query", async () => {
  let args, sql;
  const env = { DB: { prepare(value) {
    sql = value;
    return { bind(...values) { args = values; return this; }, async all() { return { results: [{ id: 1 }] }; } };
  } } };
  assert.deepEqual(await listSecurityEvents(env, 10000), [{ id: 1 }]);
  assert.match(sql, /ORDER BY id DESC LIMIT \?/);
  assert.deepEqual(args, [100]);
});
