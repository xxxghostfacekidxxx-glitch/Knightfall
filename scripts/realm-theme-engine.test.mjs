import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
import {THEME_CREW_PRESETS} from "../backend/src/theme-crew.js";

const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
const runtime=read("public/theme-crew-runtime.js");
const css=read("public/realm-theme-engine.css");
const root=read("public/theme.css");
const globalCss=read("public/global-design-controls.css");
const deck=read("public/theme-crew.html");
const ui=read("public/theme-crew-ui.js");

function browser(pathname,payload,sharedSession=new Map(),search="",fetcher=null,localSeed=null){
 const local=new Map(localSeed||[]),events=[];
 const body={dataset:{}},themeColor={content:""};
 const document={
  body,readyState:"complete",visibilityState:"visible",
  querySelector(selector){return selector==='meta[name="theme-color"]'?themeColor:null},
  addEventListener(){},dispatchEvent(event){events.push(event)}
 };
 const window={addEventListener(){},setInterval(){},};
 const storage=map=>({
  getItem:key=>map.get(key)??null,
  setItem:(key,value)=>map.set(key,String(value)),
  removeItem:key=>map.delete(key)
 });
 const ctx={
  location:{pathname,search,hostname:"ash-fall.com"},
  document,window,URLSearchParams,CustomEvent:class{constructor(type,init){this.type=type;this.detail=init.detail}},
  localStorage:storage(local),sessionStorage:storage(sharedSession),
  AbortController,setTimeout:()=>1,clearTimeout:()=>{},
  getComputedStyle:()=>({getPropertyValue:()=>"#080e14"}),
  fetch:fetcher|| (async()=>({ok:true,json:async()=>payload})),
 };
 vm.runInNewContext(runtime,ctx,{filename:"theme-crew-runtime.js"});
 return {window,document,body,events,session:sharedSession,themeColor};
}
const published={
 preset:"blood_moon",revision:9,
 realms:{
  madhouse:{preset:"verdant_crypt",revision:2},
  arcade:{preset:"iron_eclipse",revision:3},
  chaosphere:{preset:"royal_abyss",revision:1},
  admin:{preset:"cathedral",revision:4},
  sanctum:{preset:"cathedral",revision:5}
 }
};
test("live startup waits for authoritative theme instead of flashing a stale cached preset",async()=>{
 let resolveFetch;
 const fetcher=()=>new Promise(resolve=>{resolveFetch=resolve});
 const stale={preset:"verdant_crypt",revision:2,realms:{madhouse:{preset:"blood_moon",revision:1}}};
 const b=browser("/",published,new Map(),"",fetcher,[["kf:theme-live-cache-v3",JSON.stringify(stale)]]);
 assert.equal(b.body.dataset.kfTheme,undefined,"cached preset must not paint before live API validation");
 resolveFetch({ok:true,json:async()=>published});
 await b.window.KnightfallThemeCrew.refresh();
 assert.equal(b.body.dataset.kfTheme,"blood_moon","first visible live paint must use the authoritative response");
 assert.equal(b.themeColor.content,"#080e14","browser chrome must adopt the active theme background");
});
test("live theme failure falls back to the last vetted cached preset",async()=>{
 const stale={preset:"verdant_crypt",revision:2,realms:{}};
 const b=browser("/",published,new Map(),"",async()=>({ok:false}),[["kf:theme-live-cache-v3",JSON.stringify(stale)]]);
 await b.window.KnightfallThemeCrew.refresh();
 assert.equal(b.body.dataset.kfTheme,"verdant_crypt","offline/API failure should preserve the last vetted theme");
});
test("each of six routes paints its own persisted theme, without cross-realm leaks",async()=>{
 for(const [path,scope,expected] of [
  ["/","site","blood_moon"],
  ["/community.html","madhouse","verdant_crypt"],
  ["/chaos-cartridge.html","arcade","iron_eclipse"],
  ["/chaosphere.html","chaosphere","royal_abyss"],
  ["/eye-of-chaos.html","admin","cathedral"],
  ["/theme-crew.html","admin","cathedral"],
  ["/celestial-sanctum.html","sanctum","cathedral"],
  ["/moonology.html","sanctum","cathedral"],
  ["/shadow-work.html","sanctum","cathedral"],
  ["/astrology.html","sanctum","cathedral"],
  ["/birth-chart.html","sanctum","cathedral"]
 ]){
  const b=browser(path,published);
  await b.window.KnightfallThemeCrew.refresh();
  assert.equal(b.body.dataset.kfThemeScope,scope,path+" must use correct domain");
  assert.equal(b.body.dataset.kfTheme,expected,path+" must not inherit other domain's published preset");
 }
});
test("every publishable sitewide recipe paints on the public homepage",async()=>{
 for(const preset of Object.keys(THEME_CREW_PRESETS)){
  const b=browser("/",{preset,revision:4,realms:{}});
  await b.window.KnightfallThemeCrew.refresh();
  assert.equal(b.body.dataset.kfThemeScope,"site");
  assert.equal(b.body.dataset.kfTheme,preset,preset+" missing from the browser allowlist");
 }
 assert.match(deck,/Knightfall \/ Shared<\/strong> to set the sitewide look/);
 assert.match(deck,/published realm overrides stay in place/);
});
test("Casino and Miss Chaos pages inherit their owning realm, not the global default",async()=>{
 const routes=[
  ["/casino.html","arcade","iron_eclipse"],
  ["/casino","arcade","iron_eclipse"],
  ["/arcade-card-room.html","arcade","iron_eclipse"],
  ["/miss-chaos-guide.html","chaosphere","royal_abyss"],
  ["/miss-chaos.html","chaosphere","royal_abyss"],
  ["/notifications.html","chaosphere","royal_abyss"],
  ["/moderation-accounts.html","admin","cathedral"],
  ["/community-topic.html","madhouse","verdant_crypt"]
 ];
 for(const [path,scope,preset] of routes){
  const b=browser(path,published);
  await b.window.KnightfallThemeCrew.refresh();
  assert.equal(b.body.dataset.kfThemeScope,scope,path);
  assert.equal(b.body.dataset.kfTheme,preset,path);
 }
 for(const path of ["/arcade/hosted/imp-inferno/index.html","/casino/classic-floor.html"]){
  const b=browser(path,published);
  assert.equal(b.window.KnightfallThemeCrew,undefined,"Independent hosted games must remain untouched: "+path);
 }
});
test("other new public section hubs inherit the site palette without altering six realm publishers",async()=>{
 for(const [route,section] of [
  ["/music.html","music"],["/chatbots.html","foundry"]
 ]){
  const b=browser(route,published);
  await b.window.KnightfallThemeCrew.refresh();
  assert.equal(b.body.dataset.kfThemeScope,"site",route+" inherits shared publication safely");
  assert.equal(b.body.dataset.kfTheme,"blood_moon",route+" obeys published site preset");
  assert.ok(read("public/nav.js").includes('realm = "'+section+'"'),route+" has a separate public identity");
 }
 assert.match(read("public/nav.js"),/classList\.contains\("kf-hub-page"\)/);
});
test("Celestial Sanctum pages use their independent published theme",async()=>{
 const b=browser("/moonology.html",published);
 await b.window.KnightfallThemeCrew.refresh();
 assert.equal(b.body.dataset.kfThemeScope,"sanctum");
 assert.equal(b.body.dataset.kfTheme,"cathedral");
});
test("previews are session-scoped, never become server state, and reject unknown presets",async()=>{
 const session=new Map();
 const madhouse=browser("/community.html",published,session);
 await madhouse.window.KnightfallThemeCrew.refresh();
 const runtimeApi=madhouse.window.KnightfallThemeCrew;
 assert.equal(runtimeApi.preview("blood_moon","arcade"),true);
 assert.equal(madhouse.body.dataset.kfTheme,"verdant_crypt","Preview of arcade does not repaint forums");
 assert.equal(runtimeApi.preview("royal_abyss","madhouse"),true);
 assert.equal(madhouse.body.dataset.kfTheme,"royal_abyss");
 assert.equal(runtimeApi.current().published,"verdant_crypt");
 assert.equal(runtimeApi.preview("malicious_css","madhouse"),false);
 const arcade=browser("/chaos-cartridge.html",published,session);
 await arcade.window.KnightfallThemeCrew.refresh();
 assert.equal(arcade.body.dataset.kfTheme,"blood_moon","Arcade uses only its own private preview");
 assert.equal(arcade.window.KnightfallThemeCrew.current().published,"iron_eclipse");
 assert.equal(arcade.window.KnightfallThemeCrew.preview(null,"arcade"),true);
 assert.equal(arcade.body.dataset.kfTheme,"iron_eclipse");
});
test("preview URLs are constrained to the matching realm",async()=>{
 const admin=browser("/eye-of-chaos.html",published,new Map(),"?kf_theme_preview=verdant_crypt&kf_theme_scope=madhouse");
 await admin.window.KnightfallThemeCrew.refresh();
 assert.equal(admin.body.dataset.kfTheme,"cathedral","Forum preview link cannot repaint private admin UI");
 const community=browser("/community.html",published,new Map(),"?kf_theme_preview=blood_moon&kf_theme_scope=madhouse");
 await community.window.KnightfallThemeCrew.refresh();
 assert.equal(community.body.dataset.kfTheme,"blood_moon");
 assert.equal(community.window.KnightfallThemeCrew.current().published,"verdant_crypt");
});
test("scope styling is independently owned, no canvas overrides or new important wars",()=>{
 for(const scope of ["madhouse","arcade","chaosphere","admin","sanctum"])assert.ok(css.includes('data-kf-theme-scope="'+scope+'"'));
 assert.ok(root.includes('url("./realm-theme-engine.css?')||(root.includes("cdn.jsdelivr.net/gh/")&&root.includes("/realm-theme-engine.css")),"Realm styles must be source-owned or a pinned Theme Engine bridge");
 assert.ok(deck.includes('id="theme-crew-scope"'));
 for(const scope of ["site","madhouse","arcade","chaosphere","admin","sanctum"])assert.ok(deck.includes('value="'+scope+'"'));
 assert.match(ui,/realm:scope,expectedRevision:current\.revision/);
 assert.match(ui,/announcePublished\?\.\(current\.revision,scope\)/);
 assert.doesNotMatch(css,/!important\b/);
 assert.doesNotMatch(css,/\bcanvas\s*\{/);
 assert.match(css,/:not\(\.profile-custom-theme\)/);
 assert.match(css,/:not\(\.kf-gameplay-page\)/);
});

test("global controls follow all realms without touching independent published presets",async()=>{
 const pub={preset:"blood_moon",revision:9,realms:{
  madhouse:{preset:"verdant_crypt",revision:2},
  arcade:{preset:"iron_eclipse",revision:3},
  chaosphere:{preset:"royal_abyss",revision:1},
  admin:{preset:"cathedral",revision:4},
  sanctum:{preset:"cathedral",revision:5}
 },globalControls:{density:"compact",corners:"square",typography:"large",effects:"subtle",revision:5}};
 for(const [path,preset] of [
  ["/community.html","verdant_crypt"],["/chaos-cartridge.html","iron_eclipse"],
  ["/chaosphere.html","royal_abyss"],["/eye-of-chaos.html","cathedral"],["/moonology.html","cathedral"]
 ]){
  const b=browser(path,pub);
  await b.window.KnightfallThemeCrew.refresh();
  assert.equal(b.body.dataset.kfTheme,preset);
  assert.equal(b.body.dataset.kfGlobalDensity,"compact");
  assert.equal(b.body.dataset.kfGlobalCorners,"square");
  assert.equal(b.body.dataset.kfGlobalTypography,"large");
  assert.equal(b.body.dataset.kfGlobalEffects,"subtle");
 }
 const madhouse=browser("/community.html",pub);
 await madhouse.window.KnightfallThemeCrew.refresh();
 const before=madhouse.body.dataset.kfTheme;
 const sample={density:"relaxed",corners:"rounded",typography:"extra_large",effects:"minimal"};
 assert.equal(madhouse.window.KnightfallThemeCrew.previewGlobal(sample),true);
 assert.equal(madhouse.body.dataset.kfGlobalDensity,"relaxed");
 assert.equal(madhouse.body.dataset.kfTheme,before,"Shared preview cannot override the forum preset");
 assert.equal(madhouse.window.KnightfallThemeCrew.currentGlobal().published.corners,"square");
 assert.equal(madhouse.window.KnightfallThemeCrew.currentGlobal().preview,true);
 assert.equal(madhouse.window.KnightfallThemeCrew.previewGlobal({...sample,css:"*{display:none}"}),false);
 assert.equal(madhouse.window.KnightfallThemeCrew.previewGlobal({...sample,typography:"script"}),false);
 assert.equal(madhouse.window.KnightfallThemeCrew.previewGlobal(null),true);
 assert.equal(madhouse.body.dataset.kfGlobalCorners,"square");
 assert.equal(madhouse.window.KnightfallThemeCrew.currentGlobal().preview,false);
});
test("shared chrome controls preserve gameplay, profile themes, and zero important battles",()=>{
 assert.match(root,/global-design-controls\.css\?/);
 assert.match(globalCss,/data-kf-global-density="compact"/);
 assert.match(globalCss,/data-kf-global-corners="rounded"/);
 assert.match(globalCss,/data-kf-global-typography="extra_large"/);
 assert.match(globalCss,/data-kf-global-effects="minimal"/);
 assert.match(globalCss,/:not\(\.profile-custom-theme\)/);
 assert.match(globalCss,/:not\(\.kf-gameplay-page\)/);
 assert.match(globalCss,/:not\(\.chaos-glitch-arcade\)/);
 assert.doesNotMatch(globalCss,/!important\b/);
 assert.doesNotMatch(globalCss,/\bcanvas\s*\{/);
 for(const id of ["kf-global-density","kf-global-corners","kf-global-typography","kf-global-effects",
  "theme-crew-global-publish","theme-crew-global-rollback"])
  assert.ok(deck.includes('id="'+id+'"'),"Missing global control "+id);
 assert.match(ui,/announceGlobalPublished/);
 assert.match(ui,/\/global\/rollback/);
});

 test("only the nine illustrated presets activate the legacy paint exclusion marker",async()=>{
 const b=browser("/",published);await b.window.KnightfallThemeCrew.refresh();
 const api=b.window.KnightfallThemeCrew;
 for(const preset of ["egyptian_eclipse","dark_lord_ascendant","korriban_necropolis","mustafar_forge","jedi_sanctuary","neon_dystopia","the_asylum","arcade_anarchy","astral_dominion"]){
  assert.equal(api.preview(preset,"site"),true);assert.ok("kfArt" in b.body.dataset,preset);
 }
 for(const preset of ["cathedral","blood_moon","verdant_crypt","iron_eclipse","royal_abyss"]){
  assert.equal(api.preview(preset,"site"),true);assert.ok(!("kfArt" in b.body.dataset),preset);
 }
 const before=b.events.length;api.preview("royal_abyss","site");assert.equal(b.events.length,before);
 assert.equal(api.preview(null,"site"),true);assert.equal(b.body.dataset.kfTheme,"blood_moon");
 });

test("publication refresh forces cache revalidation and deduplicates concurrent requests",async()=>{
 const calls=[];
 let finishFirst;
 const oldResponse=new Promise(resolve=>{finishFirst=resolve});
 const b=browser("/",published,new Map(),"",(_url,options)=>{
  calls.push({cache:options.cache,credentials:options.credentials});
  return calls.length===1?oldResponse:Promise.resolve({ok:true,json:async()=>({...published,preset:"mustafar_forge",revision:10})});
 });
 const first=b.window.KnightfallThemeCrew.refresh();
 const also=b.window.KnightfallThemeCrew.refresh();
 assert.deepEqual(calls,[{cache:"reload",credentials:"omit"}]);
 finishFirst({ok:true,json:async()=>published});
 await Promise.all([first,also]);
 assert.deepEqual(calls,[{cache:"reload",credentials:"omit"}]);
 assert.equal(b.body.dataset.kfTheme,"blood_moon");
 await b.window.KnightfallThemeCrew.refresh();
 assert.deepEqual(calls,[{cache:"reload",credentials:"omit"},{cache:"reload",credentials:"omit"}]);
 assert.equal(b.body.dataset.kfTheme,"mustafar_forge");
});


test("Moonology V26 Rising Sign proof, reflection consistency and page hierarchy remain intact",()=>{
 const html=read("public/moonology.html");
 const css=read("public/celestial-sanctum-theme.css");
 const js=read("public/moonology.mjs");
 const heroStart=html.indexOf('id="moon-intro"');
 const hero=html.slice(heroStart,html.indexOf("</header>",heroStart));
 assert.ok(hero.includes('class="moon-now"'));
 assert.ok(hero.includes('class="moon-guidance-shell"'));
 assert.ok(hero.includes('class="moon-switch-track"'));
 assert.ok(hero.includes('id="moon-lens-toggle-label"'));
 assert.ok(hero.includes('id="moon-rising-options"'));
 assert.equal((hero.match(/data-rising-sign=/g)||[]).length,12);
 assert.doesNotMatch(hero,/id="moon-rising-sign"|<select/,"Rising signs must not use a native dropdown");
 assert.ok(hero.includes('id="moon-new-house-result"'));
 assert.ok(hero.includes('id="moon-full-house-result"'));
 assert.ok(hero.includes('href="#journal">Open Moon Journal</a>'));
 assert.ok(hero.includes('href="#moon-phase-reflections">Moon Journal Reflections</a>'));
 assert.ok(html.includes('<details class="moon-foundations-details">'));
 assert.ok(html.includes('<details class="moon-phase-cycle">'));
 assert.ok(html.includes("Optional · A year-round guide to the Moon&#39;s eight phases and their rhythms."));
 assert.ok(html.includes("Optional · Explore this month&#39;s wider astrological themes and events."));
 assert.ok(html.includes("Moon Journal Reflections"));
 assert.ok(html.includes('id="moon-new-house-insight"'));
 assert.ok(html.includes('id="moon-full-house-insight"'));
 assert.ok(html.includes('id="moon-journal-question"'));
 assert.ok(js.includes('extraControls: [journalQuestion]'));
 assert.ok(js.includes('prompt_text: journalQuestion.value.trim() || null'));
 assert.ok(js.includes("source === 'saved' || source === 'deleted'"));
 assert.ok(js.includes("else if (entry)"),"Existing entries must retain an intentionally blank prompt");
 assert.ok(js.includes("journalQuestion.value = day === eventPromptDay ? eventPrompt : '';"));
 assert.ok(js.includes("extraDirty: () => journalQuestion.value !== journalQuestionBaseline"),"A prefilled suggested question alone should not trigger a discard warning");
 assert.ok(js.includes("journalQuestionBaseline = journalQuestion.value"),"The baseline should reset when opening or saving an entry");
 for(const glyph of ["virgo","sagittarius","pisces","cancer","libra"])assert.ok(html.includes("zf-"+glyph+" moon-zodiac-glyph"),"Missing event zodiac icon "+glyph);
 const newMoon=html.slice(html.indexOf('id="event-new-sagittarius"'),html.indexOf('</article>',html.indexOf('id="event-new-sagittarius"')));
 const fullMoon=html.slice(html.indexOf('id="event-full-cancer"'),html.indexOf('</article>',html.indexOf('id="event-full-cancer"')));
 assert.ok(newMoon.indexOf('moon-event-reflection')<newMoon.indexOf('moon-new-house-insight')&&newMoon.indexOf('moon-new-house-insight')<newMoon.indexOf('moon-journal-demo'));
 assert.ok(fullMoon.indexOf('moon-event-reflection')<fullMoon.indexOf('moon-full-house-insight')&&fullMoon.indexOf('moon-full-house-insight')<fullMoon.indexOf('moon-journal-demo'));
 for(const id of ["event-last-virgo","event-first-pisces","event-last-libra"]){
  const start=html.indexOf('id="'+id+'"'),end=html.indexOf("</article>",start),card=html.slice(start,end);
  const reflectionStart=card.indexOf('class="moon-event-reflection"');
  assert.ok(reflectionStart>=0,id+" must contain a Reflection section");
  assert.ok(!card.slice(0,reflectionStart).includes("moon-event-prompt"),id+" must not duplicate prompts above Reflection");
  const reflection=card.slice(reflectionStart);
  if(id==="event-last-virgo"){
   assert.equal((reflection.match(/class="moon-event-prompt"/g)||[]).length,2,id+" retains its two concise reusable prompts");
  }else{
   assert.equal((reflection.match(/<li>/g)||[]).length,3,id+" has three distinct phase-and-sign reflection questions");
   assert.ok(reflection.includes('class="moon-reflection-questions"'),id+" questions use the consistent reflection list");
  }
 }
 assert.equal((html.match(/class="moon-event moon-event-detail/g)||[]).length,5);
 assert.equal((html.match(/class="moon-event-reflection"/g)||[]).length,5);
 assert.equal((html.match(/data-journal-day=/g)||[]).length,5);
 assert.equal((html.match(/class="moon-event-prompt"/g)||[]).length,2,"The Virgo quarter retains two concise prompts; the Pisces and Libra quarters use three-question lists");
 const newMoonMainList=newMoon.slice(newMoon.indexOf('<ul class="moon-reflection-questions">'),newMoon.indexOf("</ul>")+5);
 const newMoonExtra=newMoon.slice(newMoon.indexOf('<details class="moon-extra-reflections">'),newMoon.indexOf("</details>")+10);
 assert.equal((newMoonMainList.match(/<li>/g)||[]).length,4,"Sagittarius New Moon shows four main reflection questions");
 assert.equal((newMoonExtra.match(/<li>/g)||[]).length,3,"Sagittarius New Moon keeps three additional questions inside its collapsed details");
 assert.ok(newMoon.includes("Intention Path"),"The New Moon includes its four-stage intention practice");
 assert.equal((newMoon.match(/class="moon-intention-step"/g)||[]).length,4,"Each intention stage is independently collapsible");
 assert.equal((newMoon.match(/data-journal-question=/g)||[]).length,7,"All seven approved Sagittarius prompts are selectable");
 assert.ok(js.includes("button.dataset.journalQuestion"),"A selected reflection question is passed into the journal");
 assert.ok(js.includes("await journal.openDay(eventPromptDay)"),"The selected journal date loads before the chosen question is inserted");
 assert.equal((fullMoon.match(/<li>/g)||[]).length,6,"Cancer Full Moon has six phase-and-sign reflection questions");
 assert.ok(newMoon.includes("New Moon foundation:")&&newMoon.includes("Sagittarius influence:"));
 assert.ok(fullMoon.includes("Full Moon foundation:")&&fullMoon.includes("Cancer influence:"));
 assert.ok(js.includes("function houseForSign(risingSign, moonSign)"));
 assert.ok(js.includes("selectedRisingSign"));
 assert.ok(js.includes("moon-new-house-insight-text"));
 assert.ok(js.includes("moon-full-house-insight-text"));
 assert.ok(js.includes("eventPromptDay"),"Reflection question must survive journal hydration");
 assert.ok(css.includes(".moonology-page .moon-rising-options"));
 assert.ok(css.includes(".moonology-page .moon-lens-results-list"));
 assert.ok(css.includes(".moonology-page .moon-reflections-heading"));
 assert.ok(css.includes(".moonology-page #journal>h2"));
 assert.ok(css.includes(".moonology-page .moon-intro .moon-now"));
 assert.ok(css.includes(".moonology-page .moon-event-lens-insight"));
 assert.ok(css.includes(".moonology-page .moon-event-intention"));
 assert.ok(css.includes(".moonology-page .moon-extra-reflections"));
 assert.ok(css.includes(".moonology-page .moon-guidance-shell .moon-toggle-label"));
 assert.ok(css.includes(".moonology-page .moon-resources{padding:"));
 assert.ok(!css.includes("#moon-rising-sign"));
 assert.ok(!html.includes('id="moon-rising-sign"'));
 assert.ok(!html.includes("moon-lunar-quicklook"));
});
