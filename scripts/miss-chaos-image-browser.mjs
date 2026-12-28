import assert from "node:assert/strict";
import {chromium} from "playwright";
import {staffCapabilities} from "../backend/src/staff-capabilities.js";
const BASE=(process.env.CHAOS_IMAGE_TEST_BASE||"http://127.0.0.1:8765").replace(/\/$/,"");
const destination="https://miss-chaos.ash-fall.com/";
const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
function apiRoute(page,owner=false){
 return page.route("https://api.ash-fall.com/**",route=>{
  const request=route.request(),path=new URL(request.url()).pathname;
  const user={id:owner?93:24,username:owner?"lord-vader-tester":"regular-member",role:owner?"god":"member",status:"active",is_lord_vader:owner?1:0};
  const data=path==="/api/auth/me"?{user:{...user,staff_access:staffCapabilities(user)}}:
   path==="/api/devil-tools/assets"||path==="/api/devil-tools/asset-submissions"?{assets:[]}:{};
  return route.fulfill({status:200,contentType:"application/json",headers:{"access-control-allow-origin":BASE,"access-control-allow-credentials":"true"},body:JSON.stringify(data)});
 });
}
async function verifyNoSitewideDock(path,width){
 const page=await browser.newPage({viewport:{width,height:850}});
 try{
  await apiRoute(page);
  const response=await page.goto(BASE+path,{waitUntil:"domcontentloaded",timeout:30000});
  assert.equal(response.status(),200,path+" should load");
  await page.waitForTimeout(300);
  assert.equal(await page.locator("#miss-chaos-presence").count(),0,path+" must not mount the retired site-wide companion");
  assert.equal(await page.locator('script[src*="miss-chaos-presence"]').count(),0,path+" must not load companion runtime");
  console.log("PASS",path,width+"px","does not mount public Miss Chaos UI");
 }finally{await page.close();}
}
async function verifyPrivateWorkspaceHandoff(width){
 const page=await browser.newPage({viewport:{width,height:850}});
 try{
  await page.route(destination+"**",route=>route.fulfill({
   status:200,contentType:"text/html",
   body:"<!doctype html><title>Private Miss Chaos workspace</title><main>Private workspace reached.</main>"
  }));
  const response=await page.goto(BASE+"/miss-chaos.html",{waitUntil:"domcontentloaded",timeout:30000});
  assert.equal(response.status(),200);
  await page.waitForURL(destination,{timeout:10000});
  await page.getByText("Private workspace reached.").waitFor();
  assert.equal(new URL(page.url()).origin,destination.slice(0,-1));
  console.log("PASS private workspace handoff",width+"px");
 }finally{await page.close();}
}
async function verifyImageLibrary(){
 const page=await browser.newPage({viewport:{width:390,height:850}});
 try{
  await apiRoute(page,true);
  const response=await page.goto(BASE+"/devil-tools.html#site-image-library",{waitUntil:"domcontentloaded",timeout:30000});
  assert.equal(response.status(),200);
  await page.locator("#kf-art-photo-input").waitFor({state:"attached",timeout:15000});
  assert.equal(await page.locator("#kf-art-photo-input").getAttribute("accept"),"image/*");
  const png=await page.evaluate(()=>{
   const c=document.createElement("canvas");c.width=256;c.height=256;
   const ctx=c.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,256,256);
   ctx.fillStyle="#ff2288";ctx.fillRect(20,20,170,210);return c.toDataURL("image/png");
  });
  const buffer=Buffer.from(png.split(",")[1],"base64");
  await page.locator("#kf-art-photo-input").setInputFiles({name:"from-photos.png",mimeType:"image/png",buffer});
  await page.locator("#kf-art-staged .kf-art-item").waitFor({timeout:15000});
  assert.match(await page.locator("#kf-art-staged").innerText(),/from-photos/);
  console.log("PASS local Creator Foundry Image Library file staging");
 }finally{await page.close();}
}
try{
 for(const width of [390,1280]){
  for(const path of ["/community.html","/privacy.html","/messages.html","/profile.html"])
   await verifyNoSitewideDock(path,width);
  await verifyPrivateWorkspaceHandoff(width);
 }
 await verifyImageLibrary();
 console.log("Knightfall privacy boundary and Creator Foundry Image Library verified on mobile and desktop.");
}finally{await browser.close();}
