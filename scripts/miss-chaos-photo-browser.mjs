import assert from "node:assert/strict";
import {chromium} from "playwright";
const base=(process.env.CHAOS_TEST_BASE||"http://127.0.0.1:8765").replace(/\/$/,"");
const destination="https://miss-chaos.ash-fall.com/";
const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
try{
 for(const [label,viewport] of [["Android 390px",{width:390,height:844}],["Desktop 1280px",{width:1280,height:900}]]){
  const context=await browser.newContext({viewport});
  const page=await context.newPage();
  try{
   await page.route(destination+"**",route=>route.fulfill({
    status:200,contentType:"text/html",
    body:"<!doctype html><title>Private Miss Chaos workspace</title><main>Private workspace reached.</main>"
   }));
   const response=await page.goto(base+"/miss-chaos.html",{waitUntil:"domcontentloaded",timeout:30000});
   assert.equal(response.status(),200);
   await page.waitForURL(destination,{timeout:10000});
   await page.getByText("Private workspace reached.").waitFor();
   assert.equal(new URL(page.url()).origin,"https://miss-chaos.ash-fall.com");
   console.log("PASS",label,"legacy Miss Chaos route hands off to private workspace");
  }finally{await context.close();}
 }
}finally{await browser.close();}
console.log("Private Miss Chaos workspace handoff verified at phone and desktop widths.");
