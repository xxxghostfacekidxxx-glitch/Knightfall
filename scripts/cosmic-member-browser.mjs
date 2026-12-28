import assert from "node:assert/strict";
import {chromium} from "playwright";

// Miss Chaos now lives on its private workspace host. Knightfall retains only
// a small legacy handoff page; this test verifies that boundary on mobile and
// desktop without attempting a real sign-in or touching member data.
const base=(process.env.ASTROLOGY_BROWSER_BASE||"http://127.0.0.1:8765").replace(/\/$/,"");
const destination="https://miss-chaos.ash-fall.com/";
const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
const failures=[];
async function scenario(label,viewport){
 const context=await browser.newContext({viewport});
 const page=await context.newPage();
 try{
  await page.route(destination+"**",route=>route.fulfill({
   status:200,
   contentType:"text/html",
   body:"<!doctype html><title>Private Miss Chaos workspace</title><main>Private workspace destination reached.</main>"
  }));
  const response=await page.goto(base+"/miss-chaos.html",{waitUntil:"domcontentloaded"});
  assert.equal(response.status(),200,"Legacy handoff page should load");
  await page.waitForURL(destination,{timeout:10000});
  await page.getByText("Private workspace destination reached.").waitFor();
  assert.equal(new URL(page.url()).origin,"https://miss-chaos.ash-fall.com");
  console.log("PASS",label,"legacy route redirects to private Miss Chaos workspace");
 }catch(error){failures.push(label+": "+error.message);console.error("FAIL",label,error)}
 finally{await context.close()}
}
try{
 await scenario("Android 390px",{width:390,height:844});
 await scenario("Desktop 1280px",{width:1280,height:900});
}finally{await browser.close()}
if(failures.length){console.error(failures.join("\n"));process.exitCode=1}
