import assert from "node:assert/strict";
import {stat} from "node:fs/promises";
import {join,resolve,sep} from "node:path";
import {chromium} from "playwright";

// Only repository files and synthetic API replies. No production user or writes.
const root=resolve("public");
const active={preset:"mustafar_forge",revision:2,realms:{
 madhouse:{preset:"blood_moon",revision:1},arcade:{preset:"arcade_anarchy",revision:2},
 chaosphere:{preset:"royal_abyss",revision:1},admin:{preset:"verdant_crypt",revision:1}
}};
const routes=[
 ["/","site","mustafar_forge"],
 ["/community.html","madhouse","blood_moon"],
 ["/chaos-cartridge.html","arcade","arcade_anarchy"],
 ["/messages.html","chaosphere","royal_abyss"],
 ["/eye-of-chaos.html","admin","verdant_crypt"],
 ["/theme-crew.html","admin","verdant_crypt"],
 ...["force-order-charter","force-order-charters","force-training","legendary-families"].map(name=>["/"+name+".html","site","mustafar_forge"])
];
const locals=["/home-responsive.css","/theme-crew-dashboard.css"];
const browser=await chromium.launch({headless:true,...(process.env.THEME_CHROMIUM_PATH?{executablePath:process.env.THEME_CHROMIUM_PATH,args:["--no-sandbox"]}:{})});
try {
 for(const width of [390,1366]){
  const context=await browser.newContext({viewport:{width,height:844},isMobile:width<600,hasTouch:width<600,serviceWorkers:"block"});
  for(const [route,scope,preset] of routes){
   const page=await context.newPage(),requests=[];
   await page.route("https://ash-fall.com/**",async req=>{
    const {pathname}=new URL(req.request().url());
    requests.push(pathname);
    const target=resolve(root,"."+pathname);
    if(target!==root&&!target.startsWith(root+sep))return req.fulfill({status:404});
    const file=pathname.endsWith("/")?join(target,"index.html"):target;
    if(!(await stat(file).catch(()=>null))?.isFile())return req.fulfill({status:404});
    return req.fulfill({path:file});
   });
   await page.route("https://api.ash-fall.com/**",async req=>{
    const {pathname}=new URL(req.request().url());
    const headers={"access-control-allow-origin":"https://ash-fall.com","access-control-allow-credentials":"true"};
    const body=pathname==="/api/theme"?active:pathname==="/api/auth/me"?{user:null}:pathname==="/api/site-settings"?{settings:{}}:{ok:true};
    return req.fulfill({status:200,json:body,headers});
   });
   await page.route(/^https?:\/\/(?!ash-fall\.com\/|api\.ash-fall\.com\/)/,req=>req.abort());
   try{
    const response=await page.goto("https://ash-fall.com"+route,{waitUntil:"load"});
    assert.equal(response.status(),200,route);
    await page.waitForFunction(({scope,preset})=>document.body.dataset.kfThemeScope===scope&&document.body.dataset.kfTheme===preset,{scope,preset},{timeout:10000});
    const before=await page.evaluate(()=>({
     shared:document.querySelectorAll('link[href="/theme.css"][rel="stylesheet"]').length,
     scope:document.body.dataset.kfThemeScope,
     paint:getComputedStyle(document.body).getPropertyValue("--kf-realm-glow").trim(),
     tail:document.head.querySelector('link[data-kf-canonical-theme]')?.nextElementSibling?.hasAttribute("data-kf-layout-tail")
    }));
    assert.equal(before.shared,1,route);
    for(const style of locals){
     const owner=(style===locals[0]&&route==="/")||(style===locals[1]&&route==="/theme-crew.html");
     assert.equal(requests.filter(path=>path===style).length,owner?1:0,`${route} must not request ${style} unless it owns it`);
    }
    if(route==="/")assert.equal(before.tail,true,"home viewport structure is the last stylesheet");
    const after=await page.evaluate(scope=>{
     if(!window.KnightfallThemeCrew.preview("egyptian_eclipse",scope))throw Error("Preview rejected");
     return {
      key:document.body.dataset.kfTheme,
      paint:getComputedStyle(document.body).getPropertyValue("--kf-realm-glow").trim(),
      published:window.KnightfallThemeCrew.current(scope).published
     };
    },scope);
    assert.equal(after.key,"egyptian_eclipse");
    assert.equal(after.published,preset,"Private preview must not publish");
    assert.notEqual(after.paint,before.paint,route+" must paint a different color");
    await page.evaluate(scope=>window.KnightfallThemeCrew.preview(null,scope),scope);
    assert.equal(await page.locator("body").getAttribute("data-kf-theme"),preset);
    console.log("PASS",width,route,scope,preset,"one shared stylesheet and isolated preview");
   }finally{await page.close()}
  }
  await context.close();
 }
}finally{await browser.close()}
