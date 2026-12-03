import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../public/auth.html", import.meta.url), "utf8");


test("login does not start signup security; switching into register loads it once", () => {
  assert.match(html, /if \(registering\) void prepareRegistration\(\)/);
  assert.match(html, /if \(registerForm\.hidden\) return;[\s\S]*?if \(configRequest\) return configRequest/);
  assert.match(html, /if \(siteKey\) await loadChallengeScript\(\)/);
});
test("register remains unavailable until config and any required challenge are ready", () => {
  assert.match(html, /registerButton\.disabled = signupBusy \|\| !configReady \|\| Boolean\(siteKey && !token\)/);
  assert.match(html, /if \(isRegister && \(!configReady \|\| \(siteKey && !token\)\)\)/);
  assert.match(html, /id="register-security-retry"/);
  assert.match(html, /if \(!response\.ok\) throw Error\("Security check unavailable."\)/);
});
test("one widget is mounted with an explicit registration action and one-time token", () => {
  assert.match(html, /widget !== null \|\| registerForm\.hidden/);
  assert.match(html, /sitekey:siteKey,action:"register"/);
  assert.match(html, /turnstile_token: token/);
  assert.match(html, /turnstile\?\.reset\(widget\)/);
  for(const name of ["expired-callback","timeout-callback","error-callback"]) assert.ok(html.includes(name));
});
