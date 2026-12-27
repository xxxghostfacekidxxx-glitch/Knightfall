import assert from "node:assert/strict";
import {mkdirSync} from "node:fs";
import {chromium} from "playwright";
import {staffCapabilities} from "../backend/src/staff-capabilities.js";

// Prism Warden: actual browser rendering, not keyword matching masquerading as QA.
// Served from localhost; NEVER connects to authenticated member or GOD sessions.
const base=process.env.THEME_TEST_BASE||"http://127.0.0.1:8765";
const out="artifacts/theme-crew/visual";
mkdirSync(out,{recursive:true});
const routes=["/","/community.html","/chaos-cartridge.html","/messages.html","/devil-tools.html","/moonology.html","/members.html","/shops.html","/auth.html","/theme-crew.html"];
const looks={
 cathedral:null,
 blood_moon:"#d54372",
 verdant_crypt:"#70bd83",
 iron_eclipse:"#8376df",
 royal_abyss:"#d3a65b"
};
const viewports=[{width:390,height:844,mobile:true},{width:1366,height:900,mobile:false}];
const browser=await chromium.launch({headless:true});
let pagesChecked=0,screenshots=0;
try{
 for(const vp of viewports){
  const context=await browser.newContext({viewport:{width:vp.width,height:vp.height},isMobile:vp.mobile,hasTouch:vp.mobile,deviceScaleFactor:1});
  try{
   // The default published site must still be the approved Gothic cathedral.
   for(const route of routes){
    const page=await context.newPage();
    try{
     const response=await page.goto(base+route,{waitUntil:"domcontentloaded",timeout:30000});
     assert.ok(response?.ok(),route+" must respond successfully");
     if(route==="/"){
      await page.waitForFunction(()=>document.title==="Entering Knightfall"&&!!document.querySelector('a[href^="/auth.html?mode=login"]'),null,{timeout:5000});
      const entry=await page.evaluate(()=>({title:document.title,robots:document.querySelector('meta[name="robots"]')?.content,
       themeLinks:document.querySelectorAll('link[data-kf-canonical-theme]').length,nav:!!window.KnightfallThemeCrew,
       overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth}));
      assert.equal(entry.title,"Entering Knightfall");
      assert.match(entry.robots||"",/noindex/);
      assert.equal(entry.themeLinks,0,"The login-first entry must not load the content-site theme engine.");
      assert.equal(entry.nav,false,"The login-first entry must stay independent from member navigation.");
      assert.ok(entry.overflow<=2,"Login-first entry has horizontal overflow.");
      await page.screenshot({path:out+"/baseline-home-"+vp.width+".png",animations:"disabled"});
      screenshots++;pagesChecked++;
      console.log("PRISM PASS",route,vp.width+"px","login-first entry");
      continue;
     }
     if(route==="/auth.html"){
      // Authentication is an intentionally standalone, inline-styled entry surface.
      // It must not inherit the member navigation or canonical content-site theme.
      await page.getByRole("heading",{name:"Sign in to Knightfall"}).waitFor({timeout:5000});
      assert.equal(await page.locator("#login-panel").count(),1,"Authentication must render its login form");
      assert.equal(await page.locator('link[data-kf-canonical-theme]').count(),0,"Authentication must remain independent from the content-site theme engine");
      assert.equal(await page.evaluate(()=>!!window.KnightfallThemeCrew),false,"Authentication must not mount member navigation");
      pagesChecked++;
      console.log("PRISM PASS",route,vp.width+"px","standalone authentication");
      continue;
     }
     await page.waitForFunction(()=>!!window.KnightfallThemeCrew&&!!document.body.dataset.kfTheme&&!!document.querySelector('link[data-kf-canonical-theme]')?.sheet,null,{timeout:16000});
     const state=await page.evaluate(()=>{
      const links=[...document.querySelectorAll('link[rel=stylesheet]')].map(n=>n.href);
      const shared=links.filter(x=>new URL(x).pathname==="/theme.css");
      return {preset:document.body.dataset.kfTheme,realm:document.body.dataset.kfRealm||document.body.dataset.kfThemeScope,
       final:shared.at(-1)||"",crew:shared.length,
       overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth};
     });
     assert.equal(state.preset,"cathedral",route+" must preserve the approved live default");
     assert.ok(state.realm,route+" must have a realm classification");
     assert.match(state.final,/\/theme\.css(?:\?|$)/,route+" must load the canonical CSS root");
     assert.equal(state.crew,1,route+" must not duplicate the global theme stylesheet");
     assert.ok(state.overflow<=2,route+" horizontal overflow on "+vp.width+"px viewport: "+state.overflow);
     if(["/","/community.html","/chaos-cartridge.html","/messages.html","/devil-tools.html","/moonology.html"].includes(route)){
      const key=route==="/"?"home":route.slice(1).replace(".html","");
      await page.screenshot({path:out+"/baseline-"+key+"-"+vp.width+".png",animations:"disabled"});
      screenshots++;
     }
     if(route==="/devil-tools.html"){
      // Guest entry and authenticated Foundry workshop share one destination,
      // but never appear together. Verify real computed visibility.
      const link='a[href="/mascot-pets.html"]:visible';
      assert.equal(await page.locator(link).count(),1,
        "Guest Foundry should expose a single visible Sanctuary entrance");
      // Exercise real Foundry boot with a fixture session, never bypass the hidden attribute.
      await page.route("https://api.ash-fall.com/**",async route=>{
        const headers={"access-control-allow-origin":new URL(base).origin,"access-control-allow-credentials":"true"};
        if(new URL(route.request().url()).pathname==="/api/auth/me"){
          const user={id:1234,username:"theme-fixture",role:"admin",status:"active"};
          return route.fulfill({status:200,contentType:"application/json",headers,body:JSON.stringify({user:{...user,staff_access:staffCapabilities(user)}})});
        }
        return route.fulfill({status:403,contentType:"application/json",headers,body:'{"error":"Fixture API denied"}'});
      });
      await page.reload({waitUntil:"domcontentloaded"});
      await page.locator("#workshop:visible").waitFor({timeout:10000});
      await page.locator("#foundry-public-preview").waitFor({state:"hidden",timeout:5000});
      assert.equal(await page.locator(link).count(),1,
        "Staff Foundry should expose one Sanctuary link, not a duplicate");
     }
     if(route==="/theme-crew.html"){
      const workspace=await page.locator("#theme-crew-workspace").isHidden();
      assert.equal(workspace,true,"Guest must not see GOD publisher controls");
     }
     pagesChecked++;
     console.log("PRISM PASS",route,vp.width+"px","realm",state.realm);
    }finally{await page.close()}
   }
   // Real computed styles must change when each safe approved preset is previewed.
   for(const [key,expectedGlow] of Object.entries(looks)){
    const page=await context.newPage();
    try{
     const query=key==="cathedral"?"":"?kf_theme_preview="+encodeURIComponent(key)+"&kf_theme_scope=madhouse";
     const response=await page.goto(base+"/community.html"+query,{waitUntil:"domcontentloaded",timeout:30000});
     assert.ok(response?.ok(),"Preview must load "+key);
     await page.waitForFunction(key=>document.body?.dataset.kfTheme===key&&!!window.KnightfallThemeCrew&&!!document.querySelector('link[data-kf-canonical-theme]')?.sheet,key,{timeout:16000});
     const actual=await page.evaluate(()=>({
      theme:document.body.dataset.kfTheme,
      glow:getComputedStyle(document.body).getPropertyValue("--kf-realm-glow").trim().toLowerCase(),
      overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth
     }));
     assert.equal(actual.theme,key);
     if(expectedGlow)assert.equal(actual.glow,expectedGlow,key+" must alter the computed browser palette");
     assert.ok(actual.overflow<=2,key+" creates horizontal overflow at "+vp.width+"px");
     await page.screenshot({path:out+"/preset-"+key+"-"+vp.width+".png",animations:"disabled"});
     screenshots++;
     // None of the global preset variables may override a custom profile.
     if(key==="iron_eclipse"){
      const guarded=await page.evaluate(()=>{
       document.body.classList.add("profile-custom-theme");
       const profile=getComputedStyle(document.body).getPropertyValue("--kf-crew-accent").trim();
       document.body.classList.remove("profile-custom-theme");
       document.body.classList.add("kf-gameplay-page");
       const gameplay=getComputedStyle(document.body).getPropertyValue("--kf-crew-accent").trim();
       document.body.classList.remove("kf-gameplay-page");
       return {profile,gameplay};
      });
      assert.equal(guarded.profile,"","Personal profile custom palette must not inherit global preset override");
      assert.equal(guarded.gameplay,"","Game pages must not inherit global preset override");
     }
     console.log("PRISM PREVIEW",key,vp.width+"px",actual.glow);
    }finally{await page.close()}
   }
  }finally{await context.close()}
 }
 console.log("Prism Warden real Chromium smoke passed",pagesChecked,"route/viewport checks and",screenshots,"visual screenshots.");
}finally{await browser.close()}
