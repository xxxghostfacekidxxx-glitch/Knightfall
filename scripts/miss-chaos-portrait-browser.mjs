import assert from "node:assert/strict";
import {chromium} from "playwright";
const base=process.env.CHAOS_IMAGE_TEST_BASE||"http://127.0.0.1:8765";
const portrait="/assets/miss-chaos/miss-chaos-avatar.svg?v=20261027c";
const sigil="/assets/knightfall/miss-chaos/hex-sigil.svg?v=20261203-unicursal1";
const browser=await chromium.launch({headless:true,...(process.env.CHAOS_CHROMIUM_PATH?{executablePath:process.env.CHAOS_CHROMIUM_PATH,args:["--no-sandbox"]}:{})});
try{
 for(const width of [320,390,1366]){
  const context=await browser.newContext({viewport:{width,height:830},isMobile:width<600,hasTouch:width<600,serviceWorkers:"block"});
  const page=await context.newPage();
  const assets=new Set();
  page.on("request",req=>assets.add(new URL(req.url()).pathname));
  await page.route(/^https?:\/\//,req=>{
   const origin=new URL(req.request().url()).origin;
   if(origin===new URL(base).origin)return req.continue();
   if(origin==="https://api.ash-fall.com")return req.fulfill({status:200,json:{user:null},headers:{"access-control-allow-origin":base,"access-control-allow-credentials":"true"}});
   return req.abort();
  });
  try{
   await page.goto(base+"/community.html",{waitUntil:"load"});
   await page.locator('#miss-chaos-presence[data-dock-ready="true"]').waitFor();
   const root=page.locator("#miss-chaos-presence");
   assert.ok(!assets.has("/chaos-glitch.css")&&!assets.has("/miss-chaos-experience.css"),"Ordinary routes must load only the companion sheet");
   await root.locator("#miss-chaos-launcher").click();
   await root.locator("#mc-settings summary").click();
   const selection=root.locator("#mc-visual-theme"), identity=root.locator(".mc-head .mc-portrait-frame img");
   for(const value of await selection.locator("option").evaluateAll(x=>x.map(o=>o.value))){
    await selection.selectOption(value);
    assert.equal(await root.getAttribute("data-mc-theme"),value);
    assert.equal(await identity.getAttribute("src"),portrait);
    assert.equal(await identity.evaluate(async image=>{await image.decode();return getComputedStyle(image).filter;}),"none");
    assert.equal(await root.locator("#miss-chaos-launcher img").getAttribute("src"),sigil);
   }
   await root.locator("#mc-settings summary").click();
   const panel=await root.locator("#miss-chaos-window").boundingBox();
   const send=await root.locator("#mc-send").boundingBox();
   assert.ok(panel.x>=0&&panel.x+panel.width<=width+1&&send.y+send.height<=panel.y+panel.height+1);
   await root.locator("#mc-messages").evaluate(el=>{
    for(let i=0;i<35;i++){const p=document.createElement("p");p.textContent="Local scroll check "+i;el.append(p);}
    el.scrollTop=0;el.dispatchEvent(new Event("scroll"));
   });
   const jump=root.locator("#mc-jump-latest");
   await jump.waitFor({state:"visible"});
   await jump.click();
   await jump.waitFor({state:"hidden"});
   await page.keyboard.press("Escape");
   await root.locator("#miss-chaos-window").waitFor({state:"hidden"});
   await root.locator("#mc-minimize").click();
   assert.equal(await root.locator("#mc-restore img").getAttribute("src"),sigil);
   await root.locator("#mc-restore").click();
   console.log("PASS",width,"all 13 portraits, fixed glyph, composer, and jump control");
  } finally {await context.close();}
 }
} finally {await browser.close();}
