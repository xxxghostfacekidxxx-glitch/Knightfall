import assert from "node:assert/strict";
import {chromium} from "playwright";

const base=process.env.THEME_TEST_BASE||"http://127.0.0.1:8765";
const executablePath=process.env.THEME_CHROMIUM_PATH;
const browser=await chromium.launch({headless:true,...(executablePath?{executablePath,args:["--no-sandbox"]}:{})});
const storage="knightfall-chaosphere-theme";
const preset="mustafar_forge", userTheme="egypt";
async function paint(page,selector){
 return page.locator(selector).evaluate(node=>{
  const style=getComputedStyle(node);
  return {theme:node.dataset.csTheme,preset:node.dataset.csPreset,glow:style.getPropertyValue("--cs-glow").trim(),image:style.getPropertyValue("--cs-list-art").trim()};
 });
}
try{
 for(const width of [390,1366]){
  const context=await browser.newContext({viewport:{width,height:850},reducedMotion:"reduce",serviceWorkers:"block"});
  await context.route(/^https?:\/\//,route=>{
   const req=route.request(),url=new URL(req.url());
   if(url.origin===new URL(base).origin)return route.continue();
   if(url.hostname==="api.ash-fall.com")return route.fulfill({
    status:200,headers:{"access-control-allow-origin":base,"access-control-allow-credentials":"true"},
    json:{authenticated:false,conversations:[],requests:[],publicSettings:{}}
   });
   return route.abort();
  });
  await context.addInitScript(({preset})=>{
   if(!localStorage.getItem("kf:theme-live-cache-v3"))localStorage.setItem("kf:theme-live-cache-v3",JSON.stringify({
    preset,revision:6,realms:{},globalControls:{density:"balanced",corners:"soft",typography:"standard",effects:"ceremonial"}
   }));
  },{preset});
  const inbox=await context.newPage();
  await inbox.goto(base+"/messages.html",{waitUntil:"domcontentloaded"});
  await inbox.waitForFunction(()=>document.querySelector(".messages-shell")?.dataset.csPreset==="mustafar_forge");
  const select=inbox.locator('select[aria-label="Messenger appearance"]');
  assert.equal(await select.inputValue(),"inherit");
  const original=await paint(inbox,".messages-shell");
  assert.deepEqual([original.theme,original.preset,original.glow],["inherit",preset,"#ff5634"]);
  assert.match(original.image,/mustafar-chat\.svg/);
  assert.match(await inbox.locator("#messages").evaluate(n=>getComputedStyle(n).backgroundImage),/mustafar-chat\.svg/);
  assert.equal(await inbox.locator("body").getAttribute("data-kf-theme"),preset);
  await inbox.locator("#cs-settings>summary").click();
  await select.selectOption(userTheme);
  assert.equal(await inbox.locator("body").getAttribute("data-kf-theme"),preset,"Private appearance must not repaint the shared header");
  assert.equal(await inbox.evaluate(key=>localStorage.getItem(key),storage),userTheme);
  assert.deepEqual([(await paint(inbox,".messages-shell")).theme,(await paint(inbox,".messages-shell")).glow],[userTheme,"#e6c176"]);

  const dock=await context.newPage();
  await dock.goto(base+"/community.html",{waitUntil:"domcontentloaded"});
  await dock.waitForFunction(()=>window.KnightfallThemeCrew?.current()?.preset==="mustafar_forge");
  await dock.evaluate(()=>new Promise((resolve,reject)=>{
   const style=document.createElement("link");
   style.rel="stylesheet";style.href="/chat-bubbles.css";style.onerror=reject;
   style.onload=()=>{
    const script=document.createElement("script");script.src="/chat-bubbles.js";script.dataset.userId="1";
    script.onload=resolve;script.onerror=reject;document.head.append(script);
   };
   document.head.append(style);
  }));
  await dock.locator("#kf-chat-heads").waitFor({state:"attached"});
  assert.equal((await paint(dock,"#kf-chat-heads")).glow,"#e6c176","Dock preserves member override");
  await select.selectOption("inherit");
  await dock.waitForFunction(()=>document.querySelector("#kf-chat-heads")?.dataset.csTheme==="inherit");
  assert.equal(await inbox.evaluate(key=>localStorage.getItem(key),storage),null);
  assert.deepEqual(await paint(dock,"#kf-chat-heads"),original);
  for(const [preview,glow] of [["verdant_crypt","#b8e1af"],["egyptian_eclipse","#e6c176"],["mustafar_forge","#ff5634"]]){
   await inbox.evaluate(p=>window.KnightfallThemeCrew.preview(p,"chaosphere"),preview);
   const next=await paint(inbox,".messages-shell");
   assert.equal(next.preset,preview);assert.equal(next.glow,glow);
   assert.equal((await paint(dock,"#kf-chat-heads")).glow,"#ff5634","Inbox preview should not bleed into other pages");
  }
  // Announcement/ticker palettes should not remain the old hard-coded Gothic colors.
  const chrome=await inbox.evaluate(()=>{
   const make=(tag,cls,parent)=>{const node=document.createElement(tag);node.className=cls;parent.append(node);return node};
   const notice=make("div","kf-announcement",document.body),label=make("strong","",notice);
   const ticker=make("div","kf-leadership-ticker",document.body);
   const check=el=>({color:getComputedStyle(el).color,background:getComputedStyle(el).backgroundColor});
   const sample=()=>[check(notice),check(label),check(ticker)];
   const before=sample();window.KnightfallThemeCrew.preview("egyptian_eclipse","chaosphere");const after=sample();
   notice.remove();ticker.remove();return {before,after};
  });
  for(let i=0;i<3;i++)assert.notDeepEqual(chrome.before[i],chrome.after[i],"Shared chrome should respond to theme changes");
  if(width===390){
   const toggle=inbox.locator(".kf-nav-toggle").first();
   await toggle.click();
   const box=await inbox.locator(".kf-nav.open").boundingBox();
   assert.ok(box&&box.x>=0&&box.x+box.width<=width,"Mobile nav must remain inside the viewport");
  }
  console.log("PASS",width,"published Mustafar, explicit member theme, cross-tab Follow Knightfall, scoped previews, shared chrome");
  await context.close();
 }
}finally{await browser.close();}
