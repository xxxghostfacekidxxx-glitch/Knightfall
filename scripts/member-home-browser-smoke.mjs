import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {resolve,sep,extname} from "node:path";
import {chromium} from "playwright";

const origin="https://ash-fall.com";
const apiOrigin="https://api.ash-fall.com";
const root=resolve("public");
const member={id:91001,username:"member-home-qa",display_name:"Member Home QA",status:"active",role:"member",staff_access:{can_admin:false}};
const contentTypes={".html":"text/html; charset=utf-8",".js":"application/javascript; charset=utf-8",".mjs":"application/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json; charset=utf-8",".webmanifest":"application/manifest+json; charset=utf-8",".svg":"image/svg+xml",".png":"image/png",".jpg":"image/jpeg",".webp":"image/webp",".woff2":"font/woff2"};

async function openTestPage(context,{user=member,joinedState={value:false},diagnostics={apiRequests:[],pageErrors:[],consoleErrors:[]}}={}){
  context.on("page",page=>{
    page.on("pageerror",error=>diagnostics.pageErrors.push(error.message));
    page.on("console",message=>{if(message.type()==="error")diagnostics.consoleErrors.push(message.text());});
  });
  await context.route("**/*",async route=>{
    const url=new URL(route.request().url());
    if(url.origin===origin){
      const pathname=url.pathname==="/"?"/index.html":url.pathname;
      const file=resolve(root,"."+pathname);
      if(!file.startsWith(root+sep))return route.fulfill({status:400,body:"Invalid path"});
      try{
        const body=await readFile(file);
        return route.fulfill({status:200,contentType:contentTypes[extname(file)]||"application/octet-stream",body});
      }catch{
        return route.fulfill({status:404,body:"Not found"});
      }
    }
    if(url.origin!==apiOrigin)return route.abort();
    const path=url.pathname,method=route.request().method();
    diagnostics.apiRequests.push(method+" "+path);
    let status=200,data={};
    if(path==="/api/auth/me"){
      data={user,session_pending:false};
    }else if(path==="/api/site-settings"){
      data={settings:{}};
    }else if(path==="/api/notifications"||path.startsWith("/api/notifications/")){
      data={unread_count:3,notifications:[]};
    }else if(path==="/api/social/activity"){
      data={activities:[{id:1,username:"community-qa",display_name:"Community QA",body:"A safe mock community update.",created_at:"2026-12-16T10:00:00.000Z"}],next_before:null};
    }else if(path==="/api/social/groups"){
      data={groups:[{id:42,name:"QA Test Circle",description:"A test group for member-home browser acceptance.",visibility:"public",join_policy:"open",member_count:7,membership_status:joinedState.value?"active":null}]};
    }else if(path==="/api/social/groups/42/join"&&method==="POST"){
      joinedState.value=true;
      data={ok:true,status:"active"};
    }else if(path==="/api/member/achievements/sync"){
      data={achievements:[],earned_count:0,total_count:7,newly_earned:0};
    }else if(path==="/api/activity/ping"){
      data={ok:true};
    }else if(path==="/api/leadership-ticker"){
      data={entries:[]};
    }
    return route.fulfill({status,headers:{"access-control-allow-origin":origin,"access-control-allow-credentials":"true","cache-control":"no-store"},json:data});
  });
  await context.addInitScript(()=>{window.__KF_MEMBER_HOME_TEST__=true;});
  const page=await context.newPage();
  await page.goto(origin+"/member-home.html",{waitUntil:"domcontentloaded"});
  return page;
}

const browser=await chromium.launch({headless:true});
try{
  for(const width of [390,1440]){
    const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:"block"});
    try{
      const diagnostics={apiRequests:[],pageErrors:[],consoleErrors:[]};
      const page=await openTestPage(context,{diagnostics});
      try{
        await page.waitForFunction(()=>{
          const status=document.querySelector("#member-home-status")?.textContent||"";
          return status!=="Checking your account…"&&status.length>0;
        },{timeout:10000});
      }catch{
        const identityStatus=await page.locator("#member-home-status").textContent().catch(()=>"<missing>");
        throw new Error("member-home identity bootstrap did not complete: "+JSON.stringify({identityStatus,...diagnostics}));
      }
      const identityStatus=await page.locator("#member-home-status").textContent();
      const fallbackMessage=await page.locator("#member-home-refresh-status").textContent();
      const domState=await page.evaluate(()=>({
        onboarding:!!document.getElementById("member-home-onboarding"),
        hideChecklist:!!document.getElementById("member-home-hide-checklist"),
        checklist:!!document.getElementById("member-home-checklist"),
        refresh:!!document.getElementById("member-home-refresh"),
        bodyClass:document.body.className,
        pageTitle:document.title
      }));
      assert.match(identityStatus,/Signed in as @member-home-qa/,
        "member home bootstrap failed: "+JSON.stringify({identityStatus,fallbackMessage,domState,...diagnostics}));
      await page.locator("#member-home-onboarding").waitFor({state:"visible"});
      assert.equal(await page.locator("#member-home-checklist input[type=checkbox]").count(),6,"six onboarding actions render");
      assert.equal(await page.locator("#member-home-unread").textContent(),"3","notification response is rendered");
      assert.match(await page.locator("#member-home-feed").textContent(),/safe mock community update/);
      const groupLink=page.locator(".member-home-group-title");
      await groupLink.waitFor({state:"visible"});
      assert.equal(await groupLink.getAttribute("href"),"/group.html?id=42","group title opens its dedicated detail page");
      const bounds=await page.locator(".member-home").evaluate(el=>el.getBoundingClientRect());
      assert.ok(bounds.left>=0&&bounds.right<=width+1,"member home fits viewport width "+width);

      await page.locator('input[type="checkbox"][value="profile"]').check();
      await page.locator("#member-home-hide-checklist").click();
      await page.waitForFunction(()=>document.querySelector("#member-home-onboarding")?.hidden===true);
      await page.locator("#member-home-show-checklist").waitFor({state:"visible"});
      await page.reload({waitUntil:"domcontentloaded"});
      await page.waitForFunction(()=>document.querySelector("#member-home-status")?.textContent.includes("Signed in as @member-home-qa"));
      await page.locator("#member-home-show-checklist").waitFor({state:"visible"});
      await page.locator("#member-home-show-checklist").click();
      await page.locator("#member-home-onboarding").waitFor({state:"visible"});
      assert.equal(await page.locator('input[type="checkbox"][value="profile"]').isChecked(),true,"checklist progress survives reload");

      const join=page.locator(".member-home-join");
      if(await join.count()){
        await join.click();
        await page.waitForFunction(()=>document.querySelector(".member-home-group-feedback")?.textContent==="You're a member");
      }
      console.log("PASS member home authenticated mock, checklist restore, group detail link and mobile/desktop layout",width);
    }finally{await context.close();}
  }

  const guestContext=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block"});
  try{
    const guestDiagnostics={apiRequests:[],pageErrors:[],consoleErrors:[]};
    const guest=await openTestPage(guestContext,{user:null,diagnostics:guestDiagnostics});
    await guest.waitForFunction(()=>document.querySelector("#member-home-status")?.textContent.includes("public preview"));
    assert.equal(await guest.locator("#member-home-personal").evaluate(el=>el.hidden),true,"guest cannot see personalized panels");
    assert.equal(await guest.locator("#member-home-onboarding").evaluate(el=>el.hidden),true,"guest cannot see personal onboarding checklist");
    console.log("PASS guest preview keeps all personalized member panels hidden");
  }finally{await guestContext.close();}
}finally{await browser.close();}
