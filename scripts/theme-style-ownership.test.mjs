import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,readdirSync} from "node:fs";
import {join} from "node:path";
import {fileURLToPath} from "node:url";

const publicDir=fileURLToPath(new URL("../public/",import.meta.url));
const read=file=>readFileSync(join(publicDir,file),"utf8");
const ordered=[
 "design-system.css",
 "visual-refresh.css",
 "knightfall-section-foundations.css",
 "knightfall-gothic-chrome.css",
 "knightfall-illustrated-realms.css",
 "knightfall-unified-theme.css",
 "theme-crew.css",
 "knightfall-requiem.css",
 "realm-theme-engine.css",
 "global-design-controls.css",
 "egyptian-eclipse-theme.css",
 "knightfall-art-theme-variables.css",
 "knightfall-art-theme-template.css",
 "celestial-theme-presets.css"
];
const important=css=>(css.match(/!important\b/g)||[]).length;

test("one canonical, ordered CSS owner for shared chrome, realm recipes and staff editor",()=>{
 const root=read("theme.css");
 const imports=root.split("\n").filter(line=>line.trim().startsWith("@import url(")).map(line=>{const marker='url("',start=line.indexOf(marker)+marker.length,end=line.indexOf('"',start);if(start<marker.length||end<0)throw Error("invalid theme import declaration");const path=line.slice(start,end).split("?")[0];return path.startsWith("/")?path.slice(1):path;});
 assert.deepEqual(imports,ordered,"Shared CSS imports must stay single and in reviewed order");
 assert.equal(new Set(imports).size,imports.length);
 assert.match(read("theme-crew.css"),/data-kf-theme="blood_moon"/);
 assert.doesNotMatch(read("theme-crew.css"),/\.theme-crew-(?:panel|header|choice|workspace|presets)\s*\{/,
  "Preset recipes cannot own staff dashboard layouts");
 const staff=read("theme-crew-dashboard.css");
 const global=read("global-design-controls.css");
 assert.doesNotMatch(global,/\.theme-crew-/, "Shared controls cannot style the staff editor");
 assert.match(staff,/\.theme-crew-global-controls\{/);
 for(const token of [".theme-crew-header",".theme-crew-panel",".theme-crew-choice",".theme-crew-workspace"])
  assert.ok(staff.includes(token),"Staff CSS needs "+token);
 assert.doesNotMatch(staff,/data-kf-theme="(?:cathedral|blood_moon|verdant_crypt|iron_eclipse|royal_abyss)"/,
  "Staff UI CSS may not choose a sitewide palette");
});

test("no top-level page duplicates theme.css or directly loads its internal layers",()=>{
 const internal=new Set(ordered);
 for(const name of readdirSync(publicDir).filter(name=>name.endsWith(".html"))){
  const html=read(name);
  const links=[...html.matchAll(/<link\b[^>]*\brel=["']stylesheet["'][^>]*>/gi)];
  const urls=links.map(m=>m[0].match(/\bhref=["']([^"']+)/i)?.[1]).filter(Boolean);
  const cssNames=urls.filter(href=>href.startsWith("/")&&!href.startsWith("//"))
   .map(href=>href.split(/[?#]/)[0].slice(1));
  const rootCount=cssNames.filter(x=>x==="theme.css").length;
  assert.ok(rootCount<=1,name+" includes multiple theme.css links");
  if(!rootCount)continue;
  for(const nameOfImport of cssNames.filter(x=>internal.has(x)))
   assert.fail(name+" directly imports "+nameOfImport+" AND theme.css");
 }
});

test("Chaosphere has one realm package entry with ordered, cached theme modules",()=>{
 const html=read("messages.html"),root=read("chaosphere-realm.css"),sw=read("sw.js");
 assert.match(html,/<link rel="stylesheet" href="\/chaosphere-realm\.css\?/);
 for(const old of ["chaosphere-polish.css","chaosphere-neon.css","chaosphere-next.css","chaosphere-themes.css","chaosphere-ascendant.css"])
  assert.doesNotMatch(html,new RegExp("<link[^>]+"+old.replaceAll(".","\\.")),
   "Messages page must not load overlapping package layers individually");
 const imports=[...root.matchAll(/@import\s+url\(["']?\/([^"'?)]+)(?:\?[^)"']*)?["']?\);/g)].map(x=>x[1]);
 assert.deepEqual(imports,["chaosphere-polish.css","chaosphere-neon.css","chaosphere-next.css","chaosphere-themes.css","chaosphere-ascendant.css"]);
 for(const file of ["chaosphere-realm.css",...imports,"chaosphere-palette.css"])
  assert.ok(sw.includes('"/'+file+'"'),"Offline shell must cache "+file);
});
test("new global and realm architecture does not grow fresh forced overrides",()=>{
 const global=read("global-design-controls.css"),realm=read("realm-theme-engine.css");
 assert.equal(important(global),0,"Global controls should use ordinary scoped declarations");
 assert.equal(important(realm),0,"Realm boundaries should not become a new important war");
 assert.equal(important(read("egyptian-eclipse-theme.css")),0,"Egyptian Eclipse must not create forced override debt");
 assert.equal(important(read("knightfall-art-theme-variables.css")),0,"Generated themes must use proper scoped tokens");
 assert.equal(important(read("knightfall-art-theme-template.css")),0,"Art theme template cannot add forced overrides");
 assert.ok(important(read("theme-crew.css"))<=28,"Approved preset specificity must not grow");
 assert.ok(important(read("theme-crew-dashboard.css"))<=2,"Staff CSS should avoid forced declarations");
 assert.ok(important(read("knightfall-section-foundations.css"))<=14,"Foundation forced styles may only shrink");
 assert.ok(important(read("knightfall-gothic-chrome.css"))<=157,"Gothic overrides may only shrink");
 assert.ok(important(read("knightfall-illustrated-realms.css"))<=67,"Illustration overrides may only shrink");
 assert.ok(important(read("knightfall-unified-theme.css"))<=231,"Cathedral legacy sheet may only shrink");
 assert.ok(["knightfall-section-foundations.css","knightfall-gothic-chrome.css","knightfall-illustrated-realms.css","knightfall-unified-theme.css"].reduce((sum,file)=>sum+important(read(file)),0)<=468,"Combined legacy override total may only shrink");
 assert.ok(important(read("knightfall-requiem.css"))<=132,"Black Sun layer may only shrink");
 for(const text of [global,realm]){
  assert.doesNotMatch(text,/\bcanvas\s*\{/);
  assert.match(text,/:not\(\.profile-custom-theme\)/);
  assert.match(text,/:not\(\.kf-gameplay-page\)/);
 }
});

test("shared art-hero chrome and scrollbar paint each have one owner",()=>{
 const visual=read("visual-refresh.css");
 const gothic=read("knightfall-gothic-chrome.css");
 const illustrated=read("knightfall-illustrated-realms.css");
 const cathedral=read("knightfall-unified-theme.css");
 assert.ok(!visual.includes("scrollbar-color:"));
 assert.ok(!gothic.includes("scrollbar-color:"));
 assert.ok(cathedral.includes("html{scrollbar-color:#8f657a #0b0e15}"));
 assert.ok(illustrated.includes("position:relative!important;isolation:isolate;overflow:hidden"));
 assert.ok(!illustrated.includes("border-radius:20px!important;min-height:clamp(210px"));
 assert.ok(illustrated.includes("background-color:#171820!important;background-repeat:no-repeat!important"));
 assert.ok(!illustrated.includes("box-shadow:0 21px 58px #000a"));
 assert.ok(cathedral.includes("border-radius:23px!important;padding:clamp(1.65rem"));
 assert.ok(cathedral.includes("background-repeat:no-repeat!important"));
 assert.ok(!illustrated.includes("color:#14231f!important"));
 assert.ok(cathedral.includes("color:#11251f!important"));
});

test("Moonology no longer forces an obsolete palette over published site themes",()=>{
 const lunar=read("knightfall-unified-theme.css");
 const start=lunar.indexOf("/* Moon: symbolic atmosphere");
 const end=lunar.indexOf("/* The Diary:",start);
 assert.ok(start>=0&&end>start);
 const block=lunar.slice(start,end);
 assert.doesNotMatch(block,/!important\b/);
 assert.match(block,/var\(--kf-realm-metal/);
 assert.match(block,/var\(--kf-realm-glow/);
 assert.match(block,/var\(--kf-global-panel-corner/);
});

test("Chaosphere owns its switched composer palette, without old global color overrides",()=>{
 const foundation=read("knightfall-section-foundations.css");
 const gothic=read("knightfall-unified-theme.css");
 assert.match(foundation,/--kf-msg-accent:var\(--kf-realm-metal/);
 assert.match(foundation,/\.messages-shell \.composer textarea\{background:var\(--kf-msg-base\)!important/);
 assert.match(foundation,/background:linear-gradient\(180deg,var\(--kf-msg-surface\),var\(--kf-msg-depth\)\)/);
 assert.doesNotMatch(gothic,/\.messages-shell \.composer\{\s*border-top-color:#8e7372/);
 assert.doesNotMatch(gothic,/\.messages-shell \.composer textarea\{\s*color:var\(--kf-bone\)!important;background:#16181e/);
});

test("installed PWA and edge cache recognize each CSS owner",()=>{
 const shell=read("sw.js"),headers=read("_headers");
 for(const file of [...ordered,"theme-crew-dashboard.css"]){
  assert.ok(shell.includes('"/'+file+'"'),"Missing offline cache entry: "+file);
  // Cloudflare Pages has a strict 100-header-rule limit. Newly authored Egyptian
  // layer is cache-versioned at its single canonical import, while PWA shell
  // revalidates theme.css. Do not add a 100th duplicate rule just for this asset.
  const named=headers.includes("/"+file+"\n  Cache-Control: no-cache");
  const group=file.startsWith("knightfall-")&&headers.includes("/knightfall-*\n  Cache-Control: no-cache");
  const versioned=(file==="egyptian-eclipse-theme.css"&&read("theme.css").includes('/egyptian-eclipse-theme.css?v=20261203-art1'))||
   (file==="celestial-theme-presets.css"&&read("theme.css").includes("/celestial-theme-presets.css?v=20261211-celestial-theme-engine1"))||
   (file==="home-responsive.css"&&read("index.html").includes('/home-responsive.css?v=20261211-theme-owner2'));
  assert.ok(named||group||versioned,"Missing cache revalidation or pinned import version: "+file);
 }
});


test("homepage and Theme Forge own their local structural styles once",()=>{
 const local=new Map([["theme-crew-dashboard.css","theme-crew.html"]]);
 for(const [css,owner] of local){
  assert.ok(!read("theme.css").includes("/"+css));
  const owners=readdirSync(publicDir).filter(file=>file.endsWith(".html")&&read(file).includes("/"+css));
  assert.deepEqual(owners,[owner]);
  assert.equal(read(owner).split("/"+css).length-1,1);
 }
 assert.doesNotMatch(read("index.html"),/home-responsive\.css/,"Login-first entry must not load the retired homepage layout");
 assert.match(read("nav.js"),/insertBefore\(link, layoutTail\)/);
});

test("Moonology owns its final Sanctum CSS layer and is included in the page cascade audit",()=>{
 const html=read("moonology.html"),shell=read("sw.js");
 const audit=readFileSync(new URL("./chaosphere-cascade-ownership.mjs",import.meta.url),"utf8");
 assert.ok(html.includes('href="/moonology.css?v=20261208-moon-reflections-v28"'));
 assert.ok(html.includes('href="/celestial-sanctum-theme.css?v=20261209-moonology-intention-path-v30" data-kf-layout-tail'));
 assert.ok(html.indexOf('/moonology.css?')<html.indexOf('/celestial-sanctum-theme.css?'));
 assert.ok(shell.includes('"/moonology.css"'));
 assert.ok(shell.includes('"/celestial-sanctum-theme.css"'));
 assert.ok(audit.includes('{name:"Moonology page cascade",files:["moonology.css",...sharedThemeFiles,"celestial-sanctum-theme.css"],ownedFiles:["moonology.css","celestial-sanctum-theme.css"]}'));
});

test("homepage paint aliases follow the published theme instead of root-level legacy colors",()=>{
 const home=read("homepage.css"),start=read("home-start.css"),engine=read("realm-theme-engine.css");
 assert.match(home,/:root\{[^}]*--accent:var\(--kf-accent,var\(--af-ember\)\)/);
 assert.match(engine,/--accent:var\(--kf-accent,var\(--af-ember\)\)/);
 assert.match(engine,/--panel:var\(--kf-panel,var\(--af-surface\)\)/);
 assert.match(engine,/\.manifesto::before/);
 assert.match(engine,/\.footer-mark span\s*\{color:var\(--kf-accent-bright/);

 assert.doesNotMatch(home,/\.home-intro h1\s*\{[^}]*\bcolor\s*:/);
 assert.doesNotMatch(home,/\.home-intro h1 span\s*\{[^}]*\bcolor\s*:/);
 assert.doesNotMatch(home,/\.home-intro p\s*\{[^}]*\bcolor\s*:/);
 assert.doesNotMatch(home,/\.site-footer \.footer-links a\s*\{[^}]*\bcolor\s*:/);
 assert.match(engine,/\.home-intro p\s*\{color:var\(--kf-muted/);
 assert.match(engine,/\.site-footer \.footer-links a\s*\{\s*color:var\(--kf-accent-bright/);
 assert.doesNotMatch(start,/#(?:[0-9a-f]{3,8})\b|rgba?\(/i,
  "Homepage component colors must not be hardcoded in the page stylesheet");
});




test("homepage directory and activity palettes are owned only by the realm theme engine",()=>{
 const directory=read("section-directory.css"),activity=read("home-activity.css"),engine=read("realm-theme-engine.css");
 const fixedPaint=/#(?:[0-9a-f]{3,8})(?:[;,)]|\s|$)|rgba?\(/i;
 assert.doesNotMatch(directory,fixedPaint,"Directory layout CSS cannot ship a fixed palette");
 assert.doesNotMatch(activity,fixedPaint,"Activity layout CSS cannot ship a fixed palette");
 for(const selector of [".directory-group",".directory-group a",".home-activity .activity-post",".home-activity .activity-form",".home-activity button[type=submit]"])
  assert.ok(engine.includes(selector),"Theme engine must own "+selector);
 assert.match(engine,/\.directory-group a \{color:var\(--kf-accent-bright/);
 assert.match(engine,/\.home-activity \.activity-post-body \{color:var\(--kf-text/);
 assert.match(engine,/\.home-activity \.activity-form :is\(input,select,textarea\)/);
});


test("homepage skip-link and browser chrome use the shared published theme",()=>{
 const html=read("index.html"),theme=read("theme.css"),runtime=read("theme-crew-runtime.js");
 assert.doesNotMatch(html,/<style>[^<]*\.kf-skip-link/,"Homepage cannot embed a competing skip-link palette");
 assert.match(theme,/\.kf-skip-link\{[^}]*background:var\(--kf-accent\)/);
 assert.match(runtime,/getComputedStyle\(document\.body\)\.getPropertyValue\("--kf-bg"\)/);
});


test("shared directory component uses theme tokens on every first-party page",()=>{
 const engine=read("realm-theme-engine.css"),account=read("account.html"),home=read("index.html"),headers=read("_headers");
 assert.match(engine,/html body\[data-kf-theme\]:not\(\.profile-custom-theme\):not\(\.kf-gameplay-page\) \.directory-group/);
 assert.match(engine,/\.directory-group a \{color:var\(--kf-accent-bright/);
 assert.ok(account.includes('class="directory-group"'));
 assert.doesNotMatch(home,/class="directory-group"/,"Login-first root does not render the public directory");
 for(const path of ["/home*.css","/section-directory.css"])
  assert.ok(headers.includes(path+"\n  Cache-Control: no-cache, max-age=0, must-revalidate"),path+" must revalidate after a theme update");
});


test("landing hero art is supplied by the active preset, never by the shared legacy background",()=>{
 const html=read("index.html"),illustrated=read("knightfall-illustrated-realms.css");
 const home=read("homepage.css"),template=read("knightfall-art-theme-template.css");
 const egypt=read("egyptian-eclipse-theme.css"),mobile=read("home-responsive.css");
 assert.match(html,/class="kf-home-art-hero" data-kf-art-hero/);
 assert.match(html,/class="kf-black-sun-art"/,"Cathedral keeps its own preset-specific hero art");
 assert.match(html,/class="kf-egyptian-feature"/,"Egyptian Eclipse keeps its own preset-specific hero art");
 assert.match(html,/class="kf-egyptian-pavilion"/);
 assert.match(html,/id="kf-theme-art-showcase"/);
 assert.match(illustrated,/\.home-page \.home-intro\{[^}]*background-image:none/,"Shared hero cannot hardcode the old cathedral painting");
 assert.match(home,/\.home-page\[data-kf-art\]:not\(\[data-kf-theme="egyptian_eclipse"\]\) \.kf-home-art-hero\{display:block/);
 assert.match(template,/\[data-kf-art-hero\]\{/);
 assert.match(egypt,/\[data-kf-art-hero\]\{/,"Egyptian art uses the shared hero slot contract");
 assert.match(egypt,/\.kf-egyptian-pavilion/);
 assert.match(mobile,/\.kf-egyptian-pavilion-grid/);
});
