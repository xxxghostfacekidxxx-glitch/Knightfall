import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { authDestination } from "../public/auth-destination.mjs";

test("sign-in returns visitors to their original local page, query and anchor", () => {
  for (const route of [
    "/thread.html?id=123#reply-form",
    "/create-thread.html?category_id=5",
    "/cinder-shop.html#orders-heading",
    "/arcade/async-play.html",
    "/memo-pad?tab=inbox"
  ]) assert.equal(authDestination(route), route);
  assert.equal(authDestination("https://ash-fall.com/chaos-cartridge.html"), "/chaos-cartridge.html");
});

test("retired homepage routes resolve to the signed-in member profile", () => {
  assert.equal(authDestination(null), "/profile.html");
  assert.equal(authDestination("/"), "/profile.html");
  assert.equal(authDestination("/homepage.html?source=legacy#ecosystem"), "/profile.html?source=legacy");
  assert.equal(authDestination("/index.html?next=/vault.html&mode=register"), "/profile.html");
  assert.equal(authDestination("/welcome.html"), "/profile.html");
});

test("sign-in rejects external URLs and avoids redirects back into itself", () => {
  for (const route of [
    null, "", "//outside.example", "https://ash-fall.com.outside.example/",
    "/\\outside.example", "javascript:alert(1)", "/auth.html?next=/auth.html",
    "https://user@ash-fall.com/", "/%2f%2foutside.example"
  ]) assert.equal(authDestination(route), "/profile.html", route);
});

test("the site root is a login gateway and auth forms remain on the auth page", () => {
  const read = name => readFileSync(new URL("../public/" + name, import.meta.url), "utf8");
  const root = read("index.html");
  const legacy = read("homepage.html");
  const auth = read("auth.html");
  assert.match(root, /location\.replace\("\/auth\.html\?" \+ params\.toString\(\)\)/);
  assert.match(root, /next: "\/profile\.html"/);
  assert.doesNotMatch(root, /id="ecosystem"|kf-realm-atlas|home-activity-list/);
  assert.doesNotMatch(root + legacy, /id="(?:login-panel|register-panel)"/);
  assert.match(legacy, /location\.replace\("\/" \+ location\.search \+ location\.hash\)/);
  assert.doesNotMatch(auth, /nav\.js|kf-header/);
  assert.match(auth, /class="entry-brand"/);
  assert.match(auth, /class="entry-card"/);
  assert.match(auth, /prefers-reduced-motion/);
  assert.match(auth, /id="login-panel"/);
  assert.match(auth, /id="register-panel"/);
  assert.match(auth, /href="\/reset-password\.html"/);
});
