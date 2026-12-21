import assert from "node:assert/strict";
import {stat} from "node:fs/promises";
import {resolve} from "node:path";
import {chromium} from "playwright";
const origin="https://ash-fall.com",api="https://api.ash-fall.com",root=resolve("public");
const browser=await chromium.launch({headless:true});
try{
 for(const role of ["guest","other-god","owner"]){
  const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block"}),paths=[];
  await context.route("**/*",async route=>{
   const url=new URL(route.request().url());
   if(url.origin===origin){const file=resolve(root,"."+url.pathname);if(!file.startsWith(root+"/"))return route.abort();return (await stat(file).catch(()=>null))?.isFile()?route.fulfill({path:file}):route.fulfill({status:404});}
   if(url.origin!==api)return route.abort();
   const headers={"access-control-allow-origin":origin,"access-control-allow-credentials":"true","access-control-allow-headers":"content-type","access-control-allow-methods":"GET,POST,OPTIONS"};
   if(route.request().method()==="OPTIONS")return route.fulfill({headers,status:204});
   const p=url.pathname;paths.push(p);
   let status=200,json={};
   if(p==="/api/auth/me"){json=role==="guest"?{}:{user:{id:1,username:"fixture",status:"active",role:"god",is_lord_vader:1,staff_access:{can_admin:true}}};status=role==="guest"?401:200;}
   else if(p==="/api/god/eye/status"){status=role==="guest"?401:200;json={god:role!=="guest",datasets:[{id:"direct_messages",label:"Messages"}]};}
   else if(p==="/api/god/eye/tools"){status=role==="owner"?200:403;json=role==="owner"?{publication:"Lord Vader only",tools:[{id:"tree-sitter",name:"Tree-sitter",description:"Syntax trees",decision:"lord_vader",execution:"not installed",native:{engine:"Acorn"}}]}:{error:"Verified Lord Vader owner required"};}
   else if(p==="/api/god/eye/roundtable/progress"&&role==="owner"&&paths.filter(x=>x===p).length===1){status=503;json={error:"Temporary research outage"};}
   else if(p==="/api/god/eye/roundtable/progress")json={kind:"research-aggregate",as_of:new Date().toISOString(),runs:[{status:"complete",n:15}],recent:[{status:"complete",n:15}],tools:[],knowledge:[],lessons:7,enabled:true,verifiedSpecialists:100,peerExchanges:9500};
   else if(p==="/api/god/chaos/status"){assert.equal(role,"owner");json={schema_ready:true,execution_paused:false,permissions:{can_control:true,can_approve:true}};}
   else if(p==="/api/god/chaos/knowledge"){assert.equal(role,"owner");json={active:true,roster:100,divisions:[],tools:[],totals:[],candidates:[],latest:[],health:{}};}
   else if(p==="/api/god/eye/tools/learning"){assert.equal(role,"owner");json={kind:"recorded-peer-evidence",agents:[{key:"mc-01",name:"Fixture",division:"Code",completed:1,failed:0,discoveries:1,learned:1,teachers:1}]};}
   else if(p==="/api/chaos/dev-reviews"){assert.equal(role,"owner");json={reviews:[],can_apply:true};}
   else if(p==="/api/chaos/dev-reviews/policy"){assert.equal(role,"owner");json={roles:[]};}
   else if(p==="/api/chaos/repository-stages"){assert.equal(role,"owner");json={stages:[],targets:[]};}
   else if(p==="/api/god/eye/tools/forge")json={artifacts:[]};
   else if(p==="/api/god/eye/tools/native"){assert.equal(role,"owner");const payload=route.request().postDataJSON();assert.equal(payload.id,"tree-sitter");assert.match(payload.input,/square/);json={engine:"Acorn",upstreamInstalled:false,result:{valid:true}};}
   else if(p==="/api/god/eye/browse")json={items:[],has_more:false};
   return route.fulfill({headers,status,json});
  });
  const page=await context.newPage();
  await page.goto(origin+"/eye-of-horus.html",{waitUntil:"domcontentloaded"});
  if(role==="guest"){await page.locator("#eye-denied").waitFor();assert.equal(await page.locator("#eye-command-nav").isVisible(),false);assert.ok(!paths.includes("/api/god/eye/tools"));continue;}
  if(role==="owner"){
   await page.getByText("Temporary research outage",{exact:true}).waitFor();
   await page.locator('#eye-command-nav [data-eye-view="records"]').click();
   await page.locator('#eye-command-nav [data-eye-view="overview"]').click();
  }
  await page.locator("#eye-overview-metrics .eye-progress-stat").first().waitFor();
  if(role==="owner")assert.equal(paths.filter(x=>x==="/api/god/eye/roundtable/progress").length,2,"failed overview retries after returning");
  assert.equal(await page.locator("#eye-overview").isVisible(),true);assert.ok(!paths.includes("/api/god/eye/browse"));assert.ok(!paths.includes("/api/god/eye/roundtable"));assert.ok(!paths.includes("/api/god/eye/tools/learning"));
  assert.equal(await page.locator('#eye-command-nav [data-eye-view="upstream"]').isVisible(),role==="owner");
  if(role==="owner"){
   await page.locator('#eye-command-nav [data-eye-view="fleet"]').click();await page.locator("#eye-learning-rows tr").first().waitFor();await page.locator("#knowledge-totals .chaos-card").first().waitFor();assert.equal(await page.locator("#eye-fist-control").isEnabled(),true);assert.equal(await page.locator("#knowledge-run").isVisible(),true);assert.equal(paths.filter(x=>x==="/api/god/chaos/knowledge").length,1);await page.locator("#eye-fist-refresh").click();await page.waitForFunction(()=>!document.getElementById("eye-fist-refresh").disabled);assert.equal(paths.filter(x=>x==="/api/god/chaos/knowledge").length,2);
   await page.locator('#eye-command-nav [data-eye-view="forge"]').click();await page.locator("#eye-forge-tool").waitFor();assert.equal(await page.locator("#eye-overview").isVisible(),false);
   const count=await page.locator("#eye-forge-tool option:not([disabled])").count();assert.equal(count,59,"all existing Forge commands must remain available");
   await page.locator("#eye-forge-input").fill("my edited command");await page.locator("#eye-forge-search").fill("Python");assert.ok(await page.locator("#eye-forge-tool option:not([disabled])").count()<count);assert.equal(await page.locator("#eye-forge-input").inputValue(),"my edited command");
   await page.locator("#eye-forge-search").fill("");assert.equal(await page.locator("#eye-forge-tool option:not([disabled])").count(),count);assert.equal(await page.locator("#eye-vector-form").isVisible(),false);
   await page.locator('#eye-command-nav [data-eye-view="upstream"]').click();await page.locator("#chaos-repo-stage-panel").waitFor();assert.equal(await page.locator("#chaos-repo-stage-create").isVisible(),true);await page.getByRole("button",{name:"Open Acorn"}).click();await page.locator("#eye-native-run").click();await page.waitForFunction(()=>document.getElementById("eye-native-result").textContent.includes('"valid": true'));assert.equal(await page.locator("#eye-forge-tool").isVisible(),false);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),"mobile dashboard must not overflow");
  }
  await page.locator('#eye-command-nav [data-eye-view="records"]').click();await page.locator("#eye-browse-form").waitFor();assert.ok(!paths.includes("/api/god/eye/browse"),"records load only on deliberate browse");
  await page.locator('#eye-browse-form button[type="submit"]').click();await page.getByText("No stored records found.").waitFor();
  console.log("PASS Eye of Horus "+role);
  await context.close();
 }
}finally{await browser.close();}
