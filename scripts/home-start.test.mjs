import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";

const read=name=>readFileSync("public/"+name,"utf8");
const html=read("index.html");
const redirects=read("_redirects");
const nav=read("nav.js");
const sw=read("sw.js");
const authStyles=readFileSync(new URL("../theme-engine/src/compat/knightfall-public/inline/auth-inline-01.css", import.meta.url), "utf8");

test("Knightfall root is a session-aware entry point, not a public homepage",()=>{
  assert.match(html,/<title>Entering Knightfall<\/title>/);
  assert.match(html,/fetch\("https:\/\/api\.ash-fall\.com\/api\/auth\/me"/);
  assert.match(html,/if\(data\?\.user\)\{location\.replace\(profile\);return;\}/);
  assert.match(html,/const delays=\[0,600,1800\]/);
  assert.match(html,/response\.status===401\|\|response\.status===403/);
  assert.match(html,/data\?\.session_pending===false/);
  assert.match(html,/const profile="\/profile\.html"/);
  assert.match(html,/const authParams=new URLSearchParams\(\{mode:incoming\.get\("mode"\)==="register"\?"register":"login",next:safeNext\}\)/);
  assert.match(html,/const login="\/auth\.html\?"\+authParams\.toString\(\)/);
  assert.match(html,/candidate\.origin===location\.origin/);
  assert.match(html,/serviceWorker\.register\("\/sw\.js"\)/);
  assert.match(sw,/const CACHE_NAME = "knightfall-shell-v\d+";/);
  assert.match(sw,/const freshEntry=url\.pathname===\"\/\"\|\|url\.pathname===\"\/index\.html\"\|\|url\.pathname===\"\/auth\.html\"/);
  assert.match(sw,/new Request\(request,\{cache:\"no-store\"\}\)/);
  assert.doesNotMatch(html,/id="start-here"|kf-realm-atlas|home-activity-list|Explore for free/);
  assert.doesNotMatch(html,/nav\\.js|kf-header/,"The root gateway must not mount the sitewide navigation.");
  assert.match(html,/href="\/auth\.html\?mode=login&amp;next=%2Fprofile\.html"/);
  assert.match(nav,/href="\/profile\.html">My Profile</);
  assert.doesNotMatch(nav,/My Knightfall Home/);
});

test("legacy landing and welcome URLs permanently return to the entry gateway",()=>{
  for(const route of ["/homepage","/homepage.html","/landing","/landing.html","/welcome","/welcome.html","/homepage/","/landing/","/welcome/"])
    assert.match(redirects,new RegExp("^"+route.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+" \\/ 301$","m"),route);
  assert.ok(existsSync("public/auth.html"));
  assert.ok(existsSync("public/profile.html"));
  assert.match(read("homepage.html"),/location\.replace\("\/" \+ location\.search \+ location\.hash\)/);
});

test("the standalone login page retains account creation, password recovery and mobile support",()=>{
  const auth=read("auth.html");
  assert.match(auth,/id="login-panel"/);
  assert.match(auth,/id="register-panel"/);
  assert.match(auth,/href="\/reset-password\.html"/);
  assert.match(auth,/href="\/user-agreement\.html"/);
  assert.match(auth,/data-theme-engine-inline/);
  assert.match(authStyles,/@media\(max-width:520px\)/);
  assert.match(authStyles,/prefers-reduced-motion/);
});

test("profile entry resolves the signed-in member when no username is supplied",()=>{
  const profile=read("profile.js");
  assert.match(profile,/const shared=window\.KnightfallIdentity/);
  assert.match(profile,/shared\?\.available===true&&typeof shared\.initial==="function"/);
  assert.match(profile,/return api\("\/api\/auth\/me"\)/);
  assert.match(profile,/if\(!targetUsername\)/);
  assert.match(profile,/targetUsername=session\.user\.username/);
  assert.match(profile,/url\.searchParams\.set\("username",targetUsername\)/);
  assert.match(profile,/const ownProfile=!!me\.user&&String\(me\.user\.id\)===String\(d\.user\.id\)/);
  assert.match(profile,/if\(primaryError\.status===401\|\|primaryError\.status===403\|\|primaryError\.status===404\)throw primaryError/);
  assert.match(profile,/Your Account &amp; Profile Tools/);
});
