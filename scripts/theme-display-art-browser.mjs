import assert from "node:assert/strict";
import {stat} from "node:fs/promises";
import {join,resolve,sep} from "node:path";
import {chromium} from "playwright";

// A synthetic published state, but the real HTML, theme runtime, CSS and artwork.
const root=resolve("public");
const cases=[
 ["/force-order-charter.html","site","mustafar_forge","mustafar","mustafar-obsidian-lava-citadel"],
 ["/community.html","madhouse","mustafar_forge","mustafar","mustafar-obsidian-lava-citadel"],
 ["/messages.html","chaosphere","korriban_necropolis","korriban","korriban-red-necropolis"],
 ["/chaos-cartridge.html","arcade","dark_lord_ascendant","dark-lord-ascendant","dark-lord-ascendant-command-chamber"],
 ["/force-order-charter.html","site","egyptian_eclipse","egyptian-eclipse","egyptian-eclipse-throne-hall"]
];
const recovered=[
 ["jedi_sanctuary","jedi-sanctuary"],["neon_dystopia","neon-dystopia"],["the_asylum","the-asylum"],
 ["arcade_anarchy","arcade-anarchy"],["astral_dominion","astral-dominion"]
];
const classic=["cathedral","blood_moon","verdant_crypt","iron_eclipse","royal_abyss"];
const scene=/^\/assets\/knightfall\/theme-collections\/(?:mustafar|egyptian-eclipse|korriban|dark-lord-ascendant|jedi-sanctuary|neon-dystopia|the-asylum|arcade-anarchy|astral-dominion)\/[^/]+\.(?:png|webp)$/;
const baseline=process.env.THEME_ART_BASELINE==="1";
if(!baseline){
 for(const [preset,folder] of recovered)cases.push(["/force-order-charter.html","site",preset,folder,"environment-preview"]);
 for(const preset of classic)cases.push(["/force-order-charter.html","site",preset,null,null]);
}
const browser=await chromium.launch({headless:true,...(process.env.THEME_CHROMIUM_PATH?{executablePath:process.env.THEME_CHROMIUM_PATH,args:["--no-sandbox"]}:{})});
try{
 for(const width of [390,1366])for(const [route,scope,preset,collection,backdrop] of cases){
  const context=await browser.newContext({viewport:{width,height:844},isMobile:width<600,hasTouch:width<600,serviceWorkers:"block"});
  const page=await context.newPage(),assets=new Map();
  try{
   await page.route("https://ash-fall.com/**",async req=>{
    const {pathname}=new URL(req.request().url());
    const target=resolve(root,"."+pathname);
    if(target!==root&&!target.startsWith(root+sep))return req.fulfill({status:404});
    const file=pathname.endsWith("/")?join(target,"index.html"):target;
    const info=await stat(file).catch(()=>null);
    if(!info?.isFile())return req.fulfill({status:404});
    if(scene.test(pathname))assets.set(pathname,info.size);
    return req.fulfill({path:file});
   });
   await page.route("https://api.ash-fall.com/**",req=>{
    const {pathname}=new URL(req.request().url());
    const headers={"access-control-allow-origin":"https://ash-fall.com","access-control-allow-credentials":"true"};
    const body=pathname==="/api/theme"?{preset,revision:2,realms:{}}:pathname==="/api/auth/me"?{user:null}:{ok:true};
    return req.fulfill({json:body,headers});
   });
   await page.route(/^https?:\/\/(?!ash-fall\.com\/|api\.ash-fall\.com\/)/,req=>req.abort());
   const slug="/assets/knightfall/theme-collections/"+collection+"/"+backdrop;
   const expected=collection?slug+(baseline?".png":backdrop==="environment-preview"?".ui.webp":".ui-"+(width<781?"768":"1280")+".webp"):null;
   const res=await page.goto("https://ash-fall.com"+route,{waitUntil:"load"});
   assert.equal(res.status(),200);
   await page.waitForFunction(({scope,preset})=>document.body.dataset.kfThemeScope===scope&&document.body.dataset.kfTheme===preset,{scope,preset});
   const paint=await page.locator("body").evaluate(el=>{
    const style=getComputedStyle(el);
    return {image:style.backgroundImage,repeat:style.backgroundRepeat,size:style.backgroundSize};
   });
   if(!expected){
    assert.equal(assets.size,0,route+" palette-only preset requested a painted-theme scene");
    console.log(width,scope,preset,"classic; no painted-theme scene");
    continue;
   }
   assert.ok(paint.image.includes(expected),JSON.stringify(paint));
   if(!assets.has(expected)) await page.waitForResponse(resp=>new URL(resp.url()).pathname===expected,{timeout:5000}).catch(error=>{if(!assets.has(expected))throw error});
   if(route==="/"&&["mustafar_forge","egyptian_eclipse"].includes(preset)){
    const gallery=page.locator(preset==="egyptian_eclipse"?".kf-egyptian-pavilion":".kf-theme-art-showcase");
    await gallery.scrollIntoViewIfNeeded();
    for(const img of await gallery.locator("img").all()){
     await img.scrollIntoViewIfNeeded();
     assert.ok(await img.evaluate(async el=>{await el.decode();return el.naturalWidth>0}),"Scene must decode");
    }
    if(process.env.THEME_ART_SCREENSHOTS){
     await page.evaluate(()=>scrollTo(0,0));
     await page.screenshot({path:process.env.THEME_ART_SCREENSHOTS+"/"+(baseline?"before":"after")+"-"+width+"-"+preset+".png",animations:"disabled"});
    }
   }
   if(!baseline){
    assert.ok(![...assets.keys()].some(key=>key.endsWith(".png")),JSON.stringify([...assets.keys()]));
    assert.ok(assets.has(expected),expected);
    if(backdrop==="environment-preview"){
     assert.ok(assets.get(expected)<=52*1024);
     assert.ok(![...assets.keys()].some(key=>key.endsWith("/environment-preview.webp")));
    }
    assert.ok(paint.repeat.split(", ").every(value=>value==="no-repeat"));
    assert.match(paint.size,/100% .*100% auto/);
    if(width<781)assert.ok(![...assets.keys()].some(key=>key.includes(".ui-1280.webp")));
    const artBytes=[...assets.values()].reduce((a,b)=>a+b,0);
    assert.ok(artBytes<(preset==="egyptian_eclipse"?600:300)*1024,route+" artwork bandwidth budget");
   }
   console.log(width,scope,preset,[...assets.values()].reduce((a,b)=>a+b,0),[...assets.keys()].map(key=>key.split("/").at(-1)).join(","));
  }finally{await context.close()}
 }
}finally{await browser.close()}
