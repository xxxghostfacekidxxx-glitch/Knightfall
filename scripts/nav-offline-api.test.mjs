import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";

const source=readFileSync("public/nav.js","utf8");
const match=source.match(/const cloudAccountAvailable = ([^;\n]+);/);
test("site navigation uses production APIs only on Ash-Fall's verified hosts",()=>{
 assert.ok(match,"Navigation must expose a domain gate for production account state");
 const testHost=hostname=>runInNewContext(match[1],{location:{hostname}}, {timeout:1000});
 for(const host of ["ash-fall.com","www.ash-fall.com","ASH-FALL.COM"])
  assert.equal(testHost(host),true,host);
 for(const host of ["127.0.0.1","localhost","localhost.localdomain","evilash-fall.com","ash-fall.com.evil.example","knightfall.pages.dev","",undefined])
  assert.equal(testHost(host),false,String(host));
});
test("account and settings bootstrap never make production network requests on localhost",async()=>{
 assert.match(source,/\(cloudAccountAvailable \? fetch\("https:\/\/api\.ash-fall\.com\/api\/site-settings(?:\?[^\"]*)?"/);
 const identity=source.match(/async function loadNavigationIdentity\(\) \{[\s\S]*?\n  \}/)?.[0];
 assert.ok(identity,"Extract the actual identity loader");
 let requests=0;
 const data=await runInNewContext(identity+"\nloadNavigationIdentity()",{cloudAccountAvailable:false,fetch(){requests++;throw Error("Offline preview accessed production");},setTimeout},{timeout:1000});
 assert.equal(data,null);
 assert.equal(requests,0);
 const verified={user:{status:"active",staff_access:{can_admin:true}}};
 const live=await runInNewContext(identity+"\nloadNavigationIdentity()",{cloudAccountAvailable:true,fetch:async(url,options)=>{assert.equal(url,"https://api.ash-fall.com/api/auth/me");assert.equal(options.credentials,"include");assert.equal(options.cache,"no-store");return {ok:true,status:200,json:async()=>verified};},setTimeout},{timeout:1000});
 assert.equal(live,verified);
 assert.match(source,/function refreshNotifications\(\) \{\s*if \(!cloudAccountAvailable\) return;/);
 assert.match(source,/Promise\.resolve\(null\)/);
});
test("Miss Chaos entry point hands off to its standalone owner-only deployment",()=>{
 const html=readFileSync("public/miss-chaos.html","utf8");
 assert.match(html,/name="robots" content="noindex,nofollow,noarchive"/);
 assert.match(html,/miss-chaos\.ash-fall\.com/);
 assert.match(html,/location\.replace\("https:\/\/miss-chaos\.ash-fall\.com\/"\)/);
 assert.match(html,/private workspace now lives behind owner-only sign-in/i);
 assert.doesNotMatch(html,/<script[^>]+src="\/nav\.js"|<script[^>]+src="\/miss-chaos\.js"/);
});

test("Miss Chaos presence does not repeat a shared guest identity lookup",()=>{
 const presence=readFileSync("public/miss-chaos-presence.js","utf8");
 assert.match(presence,/const hasSharedIdentity=initialIdentityUnused[\s\S]*?window\.KnightfallIdentity\?\.available===true[\s\S]*?typeof window\.KnightfallIdentity\?\.initial==="function"/);
 assert.match(presence,/d=hasSharedIdentity\?await shared:await request\("\/api\/auth\/me"\)/);
 assert.match(presence,/if\(!d&&!hasSharedIdentity\)d=await request\("\/api\/auth\/me"\)/);
 assert.doesNotMatch(presence,/if\(!d\)d=await request\("\/api\/auth\/me"\)/);
});

test("navigation keeps intentional shortcuts and grouped links while starting signed out",()=>{
 const markup = source.split("header.innerHTML = `")[1].split("`")[0];
 const nav = markup.split('<nav id="kf-primary-nav"')[1].split("</nav>")[0];
 const routes = [...nav.matchAll(/href="([^"]+)"/g)].map(match=>match[1]);
 // Handoff and GOD tools intentionally appear both as quick links and in their account/staff menus.
 // Everything else must remain unique.
 const seen=new Set(),repeated=[];
 for(const route of routes){if(seen.has(route))repeated.push(route);seen.add(route);}
 assert.deepEqual(repeated.sort(),["/ai-handoff.html","/eye-of-chaos.html"]);
 // Hidden account/staff groups are mounted for signed-in users.
 // Count only links available to a visitor who has not signed in.
 const signedOutMarkup=nav.replace(/<details\b[^>]*\bhidden\b[^>]*>[\s\S]*?<\/details>/g,"");
 const signedOutRoutes=[...signedOutMarkup.matchAll(/href="([^"]+)"/g)].map(match=>match[1]);
 assert.ok(signedOutRoutes.length<=18,"Avoid adding another oversized signed-out navigation menu");
 assert.match(nav,/class="kf-nav-group kf-profile-group" hidden/);
 assert.match(nav,/class="kf-nav-group kf-staff-group" hidden/);
 assert.match(nav,/class="kf-sign-in-link"|kf-sign-in-link" href="\/auth.html"/);
 assert.match(source,/if \(!accessAllowed\(user,"member"\)\) return;/);
});

test("consolidated navigation destinations exist, including deep links",()=>{
 const files = ["nav.js", "index.html", "account.html", "shops.html"];
 const disk = path=>readFileSync("public"+path,"utf8");
 for (const file of files) {
  for (const [,path,fragment] of disk("/"+file).matchAll(/href="(\/[^"#?\$]+)(?:#([^"]+))?"/g)) {
   const contents = disk(path === "/" ? "/index.html" : path);
   if (fragment) assert.ok(contents.includes('id="'+fragment+'"'),path+"#"+fragment);
  }
 }
 for (const file of ["chaos-cartridge.html"]) {
  const html = disk("/"+file);
  assert.match(html,/href="#game-shelf"/);
  assert.doesNotMatch(html,/href="Original Ash-Fall/);
 }
});


test("canonical home routes guests to login and authenticated members to profile while retired directories remain routed",()=>{
 const home=readFileSync("public/index.html","utf8");
 const nav=readFileSync("public/nav.js","utf8");
 const vault=readFileSync("public/arcade-vault.html","utf8");
 const redirects=readFileSync("public/_redirects","utf8");
 assert.match(home,/<title>Entering Knightfall<\/title>/);
 assert.match(home,/name="robots" content="noindex"/);
 assert.match(home,/const profile="\/profile\.html"/);
 assert.match(home,/const authParams=new URLSearchParams\(\{mode:incoming\.get\("mode"\)==="register"\?"register":"login",next:safeNext\}\)/);
 assert.match(home,/const login="\/auth\.html\?"\+authParams\.toString\(\)/);
 assert.match(home,/candidate\.origin===location\.origin/);
 assert.match(home,/api\/auth\/me/);
 assert.match(home,/location\.replace\(profile\)/);
 assert.match(home,/location\.replace\(login\)/);
 assert.match(home,/href="\/auth\.html\?mode=login&amp;next=%2Fprofile\.html"/);
 assert.match(nav,/document\.querySelector\("footer\.site-footer"\)/);
 assert.doesNotMatch(home,/class="site-footer"|id="ecosystem"/);
 assert.match(vault,/\/chaos-cartridge\.html/);
 for(const legacy of ["#vault-mines","#vault-breakout","#vault-snake"])
  assert.ok(vault.includes(legacy),"Legacy arcade bookmark lost: "+legacy);
 assert.match(redirects,/\/homepage\.html \/ 301/);
});


test("arcade directory keeps one browse action without invalid nested-node insertions",()=>{
 const page=readFileSync("public/chaos-cartridge.html","utf8");
 const script=readFileSync("public/arcade-catalog.js","utf8");
 const hero=page.match(/<section class="cartridge-hero">([\s\S]*?)<\/section>/)?.[1];
 assert.ok(hero,"Arcade hero must exist");
 assert.equal([...hero.matchAll(/<a\b[^>]*href="#game-shelf"/g)].length,1);
 assert.doesNotMatch(script,/hero\.insertBefore\(/,"Arcade catalog must not insert before a nested descendant");
});

test("one public arcade directory with safe redirects and no duplicate browse menu",()=>{
 const redirects=readFileSync("public/_redirects","utf8");
 const primary=readFileSync("public/chaos-cartridge.html","utf8");
 const stylesheet=readFileSync("public/section-directory.css","utf8");
 assert.match(redirects,/\/arcade-30-games\.html \/chaos-cartridge\.html 301/);
 assert.match(redirects,/\/arcade-card-board\.html \/chaos-cartridge\.html(?:\?collection=family#game-shelf)? 301/);
 assert.doesNotMatch(primary,/arcade-directory-links|href="\/arcade-card-board\.html"/);
 assert.doesNotMatch(stylesheet,/\.arcade-directory-links/);
 assert.match(primary,/href="\/arcade\/async-play\.html"/);
 assert.match(primary,/href="\/arcade\/arcade-license-guide\.html"/);
});


test('retired arcade category page routes through canonical Chaos Cartridge',()=>{
 const redirect=readFileSync('public/_redirects','utf8');
 assert.match(redirect,/\/arcade-card-board\.html \/chaos-cartridge\.html(?:\?collection=family#game-shelf)? 301/);
 assert.match(redirect,/\/arcade-30-games\.html \/chaos-cartridge\.html 301/);
 assert.doesNotMatch(readFileSync('public/chaos-cartridge.html','utf8'),/href="\/arcade-card-board\.html"/);
});


test("Chaosphere app chrome reuses shared navigation identity instead of issuing a duplicate auth read",()=>{
 const app=readFileSync("public/ruinwire-app.js","utf8");
 const page=readFileSync("public/messages.html","utf8");
 assert.match(app,/window\.KnightfallIdentity\?\.available===true\?window\.KnightfallIdentity\.initial\(\):null/);
 assert.match(app,/const session=identity\?Promise\.resolve\(identity\):/);
 assert.match(app,/fetch\("https:\/\/api\.ash-fall\.com\/api\/auth\/me"/,
  "Standalone legacy entry must retain a safe fallback");
 assert.match(page,/<script src="\/nav\.js">/);
 assert.match(app,/document\.addEventListener\("DOMContentLoaded",init/);
});


test("thread composer reuses the navigation identity request before loading categories",()=>{
 const page=readFileSync("public/create-thread.html","utf8");
 assert.match(page,/window\.KnightfallIdentity\?\.available===true\?window\.KnightfallIdentity\.initial\(\):null/);
 assert.match(page,/identity \? Promise\.resolve\(identity\) : api\("\/api\/auth\/me"\)/);
 assert.ok(page.indexOf('<script src="/nav.js" defer></script>')<page.indexOf('<script type="module">'),
  "Navigation bootstrap must be ordered before the deferred composer module");
});


test("page bootstraps reuse the shared navigation identity instead of repeating auth reads",()=>{
 const memoPage=readFileSync("public/memo-pad.html","utf8");
 const memoComms=readFileSync("public/memo-communications.js","utf8");
 assert.ok(memoPage.indexOf('src="/nav.js"')<memoPage.indexOf('src="/memo-communications.js'),"nav.js must initialize before deferred Memo Communications");
 assert.ok(memoPage.includes("/memo-communications.js?v=20261205-auth-reuse1"),"Changed deferred module must receive a fresh cache key");
 assert.ok(memoComms.includes("const identity=window.KnightfallIdentity?.available===true?window.KnightfallIdentity.initial():null;"));
 assert.ok(memoComms.includes("const result=identity?await identity:await request('/api/auth/me');"));
 for(const page of ["account.html","profile-edit.html","admin-privacy-assistance.html","chaos-lab.html","admin.html","devil-tools.html"]){
  const html=readFileSync("public/"+page,"utf8");
  assert.ok(html.includes('src="/nav.js"'),page+" must load shared navigation");
  assert.ok(html.includes('document.readyState==="loading"'),page+" must wait until deferred nav.js has initialized");
  assert.ok(html.includes("window.KnightfallIdentity?.available===true"),page+" must reuse shared identity only when the shared bootstrap is available");
 }
});


test("shared identity advertises whether the current host can use the bootstrap",()=>{
 const nav=readFileSync("public/nav.js","utf8");
 assert.ok(nav.includes("available:cloudAccountAvailable"),"local static previews must retain a direct API fallback");
 for(const page of ["account.html","profile-edit.html","admin-privacy-assistance.html","chaos-lab.html","admin.html","devil-tools.html","messages.html","ruinwire-app.js","create-thread.html","memo-communications.js","miss-chaos-presence.js","miss-chaos.js","die-ary.js","memo-pad.js","madhouse-topic.mjs","arcade-save.js","arcade-chat-bridge.js"]){
  const html=readFileSync("public/"+page,"utf8");
  assert.ok(html.includes("KnightfallIdentity?.available===true"),page+" must not treat an unavailable local bootstrap as a signed-out guest");
 }
});
