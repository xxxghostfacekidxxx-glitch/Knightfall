import assert from "node:assert/strict";
import {chromium} from "playwright";
const base=(process.env.CHAOS_IMAGE_TEST_BASE||"http://127.0.0.1:8765").replace(/\/$/,"");
const destination="https://miss-chaos.ash-fall.com/";
const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
try{
 for(const width of [320,390,1366]){
  const context=await browser.newContext({viewport:{width,height:830},isMobile:width<600,hasTouch:width<600,serviceWorkers:"block"});
  const page=await context.newPage();
  const assets=new Set();
  page.on("request",request=>assets.add(new URL(request.url()).pathname));
  await page.route("https://api.ash-fall.com/**",route=>route.fulfill({
   status:200,contentType:"application/json",
   headers:{"access-control-allow-origin":base,"access-control-allow-credentials":"true"},
   body:JSON.stringify({user:{id:24,username:"member",role:"member",status:"active"}})
  }));
  try{
   for(const path of ["/community.html","/profile.html","/messages.html"]){
    const response=await page.goto(base+path,{waitUntil:"domcontentloaded"});
    assert.equal(response.status(),200,path+" should load");
    await page.waitForTimeout(150);
    assert.equal(await page.locator("#miss-chaos-presence").count(),0,path+" must not mount public Miss Chaos");
    assert.equal(await page.locator('script[src*="miss-chaos-presence"]').count(),0,path+" must not load the companion runtime");
    assert.ok(!assets.has("/chaos-glitch.css")&&!assets.has("/miss-chaos-experience.css"),"Ordinary Knightfall pages must not load private companion styling");
   }
   await page.route(destination+"**",route=>route.fulfill({status:200,contentType:"text/html",body:"<main>Private workspace reached.</main>"}));
   await page.goto(base+"/miss-chaos.html",{waitUntil:"domcontentloaded"});
   await page.waitForURL(destination,{timeout:10000});
   await page.getByText("Private workspace reached.").waitFor();
   assert.equal(new URL(page.url()).origin,destination.slice(0,-1));
   console.log("PASS",width,"ordinary pages stay isolated; legacy Miss Chaos route hands off privately");
  }finally{await context.close();}
 }
}finally{await browser.close();}
