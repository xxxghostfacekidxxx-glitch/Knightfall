import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { allowsEmailOnlyRequest, registrationMode, reserveEmailOnlyCapacity } from "./registration-policy.js";

const now = Date.parse("2026-12-03T17:00:00Z");
const base = {RESEND_API_KEY:"fixture",PASSWORD_RESET_FROM:"Knightfall <accounts@example.test>"};
const fallback = {...base, EMAIL_REGISTRATION_FALLBACK_UNTIL:"2026-12-10T16:00:00Z"};
const req = new Request("https://api.ash-fall.com/api/auth/register",{headers:{"Origin":"https://ash-fall.com","CF-Connecting-IP":"192.0.2.4"}});

test("email continuity is explicit, production-only, time-limited, and requires a configured sender", () => {
  assert.equal(registrationMode(base, req, now), "unavailable");
  assert.equal(registrationMode({...fallback, RESEND_API_KEY:""}, req, now), "unavailable");
  assert.equal(registrationMode({...fallback, EMAIL_REGISTRATION_FALLBACK_UNTIL:"invalid"}, req, now), "unavailable");
  assert.equal(registrationMode(fallback, req, now), "email_only");
  assert.equal(registrationMode(fallback, req, Date.parse(fallback.EMAIL_REGISTRATION_FALLBACK_UNTIL)), "unavailable");
  assert.equal(registrationMode(fallback, new Request("https://knightfall-api.workers.dev/api/auth/register"), now), "unavailable");
});

test("a partially configured widget stays closed and a complete widget supersedes email continuity", () => {
  assert.equal(registrationMode({...fallback, TURNSTILE_SITE_KEY:"fixture"}, req, now), "unavailable");
  assert.equal(registrationMode({...fallback, TURNSTILE_SECRET_KEY:"fixture"}, req, now), "unavailable");
  assert.equal(registrationMode({...fallback, TURNSTILE_SITE_KEY:"fixture", TURNSTILE_SECRET_KEY:"fixture"}, req, now), "turnstile");
});

test("continuity requires the exact first-party origin and Cloudflare connecting IP", () => {
  assert.equal(allowsEmailOnlyRequest(req), true);
  assert.equal(allowsEmailOnlyRequest(new Request(req.url, {headers:{"Origin":"https://www.ash-fall.com","CF-Connecting-IP":"192.0.2.4"}})), true);
  assert.equal(allowsEmailOnlyRequest(new Request(req.url, {headers:{"Origin":"https://ash-fall.com.example.test","CF-Connecting-IP":"192.0.2.4"}})), false);
  assert.equal(allowsEmailOnlyRequest(new Request(req.url, {headers:{"Origin":"https://ash-fall.com","X-Forwarded-For":"192.0.2.4"}})), false);
});

test("D1 caps sends per IP and across addresses, including concurrent requests", async () => {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync(new URL("../migrations/0152_request_rate_limits.sql", import.meta.url),"utf8"));
  const d1 = {prepare:sql=>({bind:(...params)=>({first:async()=>db.prepare(sql).get(...params)})})};
  const same = await Promise.all(Array.from({length:9},()=>reserveEmailOnlyCapacity(d1,"192.0.2.1")));
  assert.equal(same.filter(Boolean).length,2);
  const distributed = await Promise.all(Array.from({length:36},(_,i)=>reserveEmailOnlyCapacity(d1,"192.0.2."+(i+2))));
  assert.equal(distributed.filter(Boolean).length,28);
  assert.equal(db.prepare("SELECT count FROM request_rate_limits WHERE bucket_key='rate:signup-continuity:day'").get().count,30);
  db.prepare("UPDATE request_rate_limits SET count=100 WHERE bucket_key='rate:signup-continuity:day'").run();
  db.prepare("DELETE FROM request_rate_limits WHERE bucket_key='rate:signup-continuity:hour'").run();
  assert.equal(await reserveEmailOnlyCapacity(d1, "192.0.2.99"),false);
  assert.equal(await reserveEmailOnlyCapacity(null, "192.0.2.99"),false);
  db.close();
});
