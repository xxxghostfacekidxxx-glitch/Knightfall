import {chromium} from "playwright";
import assert from "node:assert/strict";
import {stat} from "node:fs/promises";
import {resolve} from "node:path";

const BASE=process.env.KNIGHTFALL_BROWSER_BASE||"http://127.0.0.1:8765";
const deferred=()=>{
 let resolve;const promise=new Promise(done=>{resolve=done;});
 return {promise,resolve};
};
const withTimeout=(promise,label)=>Promise.race([
 promise,new Promise((_,reject)=>setTimeout(()=>reject(Error(label+" timed out")),12000))
]);
const browser=await chromium.launch({headless:true,args:["--no-sandbox"],executablePath:process.env.KNIGHTFALL_CHROMIUM_PATH||undefined});
const failures=[];
const PUBLIC_DIR=resolve("public");
async function setKeyboardViewport(page,height,offsetTop=0){
 await page.evaluate(({height,offsetTop})=>{
  const view=window.visualViewport;
  if(!view)throw Error("Missing visual viewport in Chromium");
  Object.defineProperties(view,{
   height:{configurable:true,value:height},
   offsetTop:{configurable:true,value:offsetTop}
  });
  view.dispatchEvent(new Event("resize"));
  view.dispatchEvent(new Event("scroll"));
 },{height,offsetTop});
 // The production handler deliberately batches viewport work into rAF.
 // Wait for that scheduled sync before measuring keyboard-safe hit targets.
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>resolve())));
}
async function checkInboxTargets(page,selectors){
 const result=await page.evaluate(selectors=>selectors.map(selector=>{
  const el=document.querySelector(selector),r=el?.getBoundingClientRect();
  if(!r)return {selector,missing:true};
  const top=visualViewport.offsetTop,bottom=top+visualViewport.height;
  const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
  return {selector,top:r.top,bottom:r.bottom,visibleBottom:bottom,width:r.width,height:r.height,
   ok:r.top>=top-1&&r.bottom<=bottom+1&&r.height>0&&el.contains(hit)};
 }),selectors);
 assert.ok(result.every(x=>x.ok),"Keyboard obscures tap targets: "+JSON.stringify(result));
}
async function exercise(name,viewport,mode,{pendingSession=false,keyboardHeight=0}={}){
 const context=await browser.newContext({viewport,serviceWorkers:"block",...(keyboardHeight?{isMobile:true,hasTouch:true,deviceScaleFactor:1}:{})});
 const page=await context.newPage(),errors=[];
 page.on("pageerror",error=>errors.push(error.message));
 const firstStarted=deferred(),firstRelease=deferred(),secondStarted=deferred();
 const posts=[],messages=[];
 const historyReads=[];
 const historyPage=(conversation,first,last)=>Array.from({length:last-first+1},(_,i)=>({
  id:first+i,conversation_id:conversation,sender_id:9,username:"friend",
  display_name:"Chaos Friend",created_at:new Date(2026,10,10,0,i).toISOString(),
  body:(conversation===87?"Original thread ":"New thread ")+(first+i)
 }));

 let identityReads=0;
 // Match auth/me: role alone never establishes a verified active member.
 const tester={id:7,username:"tester",display_name:"Tester",role:"member",status:"active",staff_access:{can_admin:false}};
 // Account-only chat heads are intentionally disabled on localhost. Serve
 // the same local assets through the production origin for a truthful UI test.
 await page.route("https://ash-fall.com/**",async route=>{
  const url=new URL(route.request().url());
  const requested=resolve(PUBLIC_DIR,"."+url.pathname);
  const path=(await stat(requested).catch(()=>null))?.isFile()?requested:requested+".html";
  return route.fulfill({path}).catch(()=>route.fulfill({status:404}));
 });
 await page.route("https://api.ash-fall.com/**",async route=>{
  const request=route.request(),path=new URL(request.url()).pathname,method=request.method();
  const origin=request.headers().origin||BASE;
  const headers={
   "access-control-allow-origin":origin,"access-control-allow-credentials":"true",
   "access-control-allow-headers":"content-type",
   "access-control-allow-methods":"GET,POST,OPTIONS,PATCH,DELETE",
   "content-type":"application/json"
  };
  const json=(body,status=200)=>route.fulfill({status,headers,body:JSON.stringify(body)});
  if(method==="OPTIONS")return route.fulfill({status:204,headers});
  if(path==="/api/auth/me"){
   identityReads++;
   if(mode==="guest")return json({user:null,session_pending:false});
   if(pendingSession&&identityReads===1)return json({user:null,session_pending:true});
   return json({user:tester});
  }
  if(path==="/api/chaos/modes")return json({modes:[{id:"standard",label:"Miss Chaos",full_chat:"/miss-chaos.html"}],permissions:{can_admin:false}});
  if(mode==="history"&&method==="GET"){
   if(path==="/api/messages/conversations")return json({conversations:[87,88].map(id=>({
    id,kind:"direct",other_user_id:id+10,other_username:"friend"+id,
    other_display_name:"Thread "+id,unread_count:0,messaging_blocked:0
   }))});
   if(/^\/api\/messages\/conversations\/(87|88)$/.test(path)){
    const id=Number(path.split("/").at(-1)), before=Number(new URL(request.url()).searchParams.get("before")||0);
    if(!before)return json({messages:id===87?historyPage(87,301,330):historyPage(88,401,430),has_more:true});
    historyReads.push([id,before]);
    if(id===87){firstStarted.resolve();await firstRelease.promise;return json({messages:historyPage(87,281,300),has_more:false});}
    secondStarted.resolve();
    const older=historyPage(88,381,400).reverse();
    return json({messages:[...older,older[0],historyPage(88,401,401)[0]],has_more:false});
   }
  }
  if(path==="/api/messages/conversations"&&method==="GET")
   return json({conversations:[{
    id:87,kind:"direct",other_user_id:9,other_username:"friend",other_display_name:"Chaos Friend",
    other_avatar_url:null,other_last_seen_at:new Date().toISOString(),unread_count:0,
    messaging_blocked:0,last_body:messages.at(-1)?.body||"Open conversation",
    last_message_at:new Date().toISOString()
   }]});
  if(path==="/api/messages/conversations/87/typing")
   return json(method==="GET"?{typing:[]}:{ok:true});
  if(path==="/api/messages/conversations/87"&&method==="GET")return json({messages:[...messages]});
  if(path==="/api/messages/conversations/87"&&method==="POST"){
   const content=JSON.parse(request.postData()||"{}");
   const order=posts.push(content);
   if(order===1){firstStarted.resolve();await firstRelease.promise;}
   const message={
    id:100+order,conversation_id:87,sender_id:7,username:"tester",
    display_name:"Tester",created_at:new Date().toISOString(),body:String(content.body||"")
   };
   messages.push(message);
   if(order===2)secondStarted.resolve();
   return json({id:message.id},201);
  }
  if(path==="/api/arcade/chaos-cards"||path==="/api/arcade/turn-matches")
   return json({matches:[]});
  if(path==="/api/notifications")return json({unread_count:0,notifications:[]});
  if(path==="/api/site-settings")return json({settings:{maintenance_mode:"false"}});
  return json({ok:true,matches:[],friends:[],users:[],notifications:[],unread_count:0});
 });
 try{
  if(mode==="guest"){
   await page.goto("https://ash-fall.com/privacy.html",{waitUntil:"domcontentloaded"});
   const snapshot=await page.evaluate(()=>window.KnightfallIdentity.initial());
   assert.equal(snapshot.user,null);
   assert.equal(snapshot.session_pending,false);
   assert.equal(await page.locator("#kf-chat-launcher").count(),0,"Do not mount account-only chat for guests");
   assert.equal(await page.locator("script[data-kf-chat-bubbles]").count(),0);
   assert.equal(identityReads,1,"A confirmed guest does not need identity retries");
   assert.deepEqual(errors,[]);
   console.log("PASS",name,"account-only launcher stays off");
   return;
  }
  if(mode==="history"){
   await page.goto(BASE+"/messages.html?conversation=87",{waitUntil:"domcontentloaded"});
   const older=page.locator("#load-older");
   await page.locator('#messages [data-message="301"]').waitFor({state:"attached"});
   await older.tap();
   await withTimeout(firstStarted.promise,"original history request");
   assert.equal(await older.getAttribute("aria-busy"),"true");
   await page.locator("#mobile-inbox-back").tap();
   await page.locator('#conversations [data-conversation="88"]').tap();
   await page.locator('#messages [data-message="401"]').waitFor({state:"attached"});
   assert.equal(await older.isEnabled(),true,"a new thread must not inherit the old thread's disabled Load older button");
   assert.equal(await older.getAttribute("aria-busy"),null);
   assert.equal((await older.textContent()).trim(),"Load older messages");
   firstRelease.resolve();
   await older.tap();
   await withTimeout(secondStarted.promise,"new thread history request");
   await page.locator('#messages [data-message="381"]').waitFor({state:"attached"});
   await older.waitFor({state:"hidden"});
   const ids=await page.locator("#messages [data-message]").evaluateAll(rows=>rows.map(row=>Number(row.dataset.message)));
   assert.deepEqual(ids,Array.from({length:50},(_,i)=>381+i),"prepend in chronological order without duplicates or another thread's rows");
   assert.deepEqual(historyReads,[[87,301],[88,401]]);
   console.log("PASS",name,"new thread can still paginate while old response is discarded");
   return;
  }
  if(mode==="dock"){
   await page.goto("https://ash-fall.com/privacy.html",{waitUntil:"domcontentloaded"});
   const dock=page.locator('#miss-chaos-presence[data-dock-ready="true"]');
   await dock.waitFor({state:"visible"});
   await page.locator("#miss-chaos-launcher").tap();
   await page.locator("#mc-input").fill("A draft, never sent");
   await setKeyboardViewport(page,keyboardHeight,24);
   await page.waitForFunction(()=>parseFloat(document.querySelector("#miss-chaos-presence")
    .style.getPropertyValue("--mc-visual-bottom-clearance"))>0);
   await checkInboxTargets(page,["#mc-input","#mc-send","#mc-close"]);
   await page.evaluate(()=>{
    const dialog=document.createElement("dialog");dialog.id="fixture-page-modal";
    dialog.innerHTML='<button type="button">Other page control</button>';document.body.append(dialog);dialog.showModal();
   });
   await page.locator("#miss-chaos-presence.mc-overlay-suspended").waitFor({state:"attached"});
   await checkInboxTargets(page,["#fixture-page-modal button"]);
   await page.locator("#fixture-page-modal").evaluate(dialog=>dialog.close());
   await page.locator("#miss-chaos-presence:not(.mc-overlay-suspended)").waitFor({state:"attached"});
   await setKeyboardViewport(page,viewport.height);
   assert.equal(await page.locator("#mc-input").inputValue(),"A draft, never sent");
   console.log("PASS",name,"keyboard-safe dock and draft recovery after page modal");
   return;
  }
  if(mode==="inbox"){
   await page.goto(BASE+"/messages.html?conversation=87",{waitUntil:"domcontentloaded"});
   await page.locator("#body").waitFor({state:"visible",timeout:15000});
   const field=page.locator("#body"),button=page.locator("#composer button.primary");
   if(keyboardHeight){
    await field.fill("Keep the draft while typing");
    await setKeyboardViewport(page,keyboardHeight,24);
    const controls=["#body","#attach-file","#cs-emoji-toggle","#cs-format-toggle","#composer button.primary"];
    await checkInboxTargets(page,controls);
    const format=page.locator("#cs-format-toggle"),deck=page.locator("#cs-compose-deck");
    assert.equal(await deck.isHidden(),true);
    await format.click();
    await deck.waitFor({state:"visible"});
    assert.equal(await format.getAttribute("aria-expanded"),"true");
    await checkInboxTargets(page,[...controls,"[data-cs-format=bold]"]);
    await format.press("Escape");
    assert.equal(await deck.isHidden(),true);
    assert.equal(await format.getAttribute("aria-expanded"),"false");
    assert.equal(await field.inputValue(),"Keep the draft while typing");
    const chooser=page.waitForEvent("filechooser");
    await page.locator("#attach-file").click();
    await chooser;
    await page.locator("#cs-emoji-toggle").click();
    const emoji=page.locator("#cs-emoji-tray button[data-insert-emoji]").first();
    await emoji.waitFor({state:"visible"});
    // The full custom pack has filters and scrollable rows; scroll only the picker.
    await emoji.evaluate(button=>{
     const tray=button.closest("#cs-emoji-tray");
     const bounds=tray.getBoundingClientRect(),target=button.getBoundingClientRect();
     if(target.bottom>bounds.bottom||target.top<bounds.top)tray.scrollTop+=target.top-bounds.top-2;
    });
    await checkInboxTargets(page,[...controls,"#cs-emoji-tray button[data-insert-emoji]"]);
    await emoji.click();
    assert.ok((await field.inputValue()).startsWith("Keep the draft while typing"));
    assert.notEqual(await field.inputValue(),"Keep the draft while typing");
    assert.equal(await page.locator("#cs-emoji-tray").isHidden(),true);
    await setKeyboardViewport(page,viewport.height);
    await checkInboxTargets(page,controls);
    assert.equal(posts.length,0,"Tapping composer controls must not send a message");
    console.log("PASS",name,"composer, Send, attachment picker, emoji insert, and recovery");
    return;
   }
   await field.fill("first without leaving");
   await button.click();
   await withTimeout(firstStarted.promise,name+" first POST");
   assert.equal(await field.inputValue(),"","composer must clear before first POST completes");
   assert.equal(await field.isEnabled(),true);
   assert.equal(await button.isEnabled(),true);
   await field.fill("second while first is pending");
   await button.click();
   assert.equal(await field.inputValue(),"","second queued send clears immediately");
   assert.equal(posts.length,1,"second POST must queue in order while first is held");
   firstRelease.resolve();
   await withTimeout(secondStarted.promise,name+" second POST");
   await page.waitForFunction(()=>document.querySelector("#messages")?.textContent.includes("second while first is pending"),null,{timeout:12000});
   assert.equal(await field.isVisible(),true);
   assert.equal(await field.isEnabled(),true);
   assert.equal(new URL(page.url()).pathname,"/messages.html");
  }else{
   await page.goto("https://ash-fall.com/privacy.html",{waitUntil:"domcontentloaded"});
   await page.locator("#kf-chat-launcher").waitFor({state:"visible",timeout:15000});
   if(pendingSession)assert.ok(identityReads>=2,"Wait for verified identity after a pending session");
   await page.locator("#kf-chat-launcher").click();
   await page.locator("#kf-chat-list .kf-chat-recent-item").first().waitFor({timeout:10000});
   await page.locator("#kf-chat-list .kf-chat-recent-item").first().click();
   const field=page.locator("#kf-chat-input"),button=page.locator("#kf-chat-send");
   await field.waitFor({state:"visible",timeout:10000});
   await field.fill("first bubble message");
   await button.click();
   await withTimeout(firstStarted.promise,name+" first POST");
   assert.equal(await field.inputValue(),"","floating input must clear before first POST completes");
   assert.equal(await button.isEnabled(),true);
   await field.fill("second bubble message");
   await button.click();
   assert.equal(await field.inputValue(),"","second bubble send must queue");
   assert.equal(posts.length,1);
   firstRelease.resolve();
   await withTimeout(secondStarted.promise,name+" second POST");
   await page.waitForFunction(()=>document.querySelector("#kf-chat-thread")?.textContent.includes("second bubble message"),null,{timeout:12000});
   assert.equal(await page.locator("#kf-chat-panel").isVisible(),true);
   assert.equal(await field.isVisible(),true);
   assert.equal(await field.isEnabled(),true);
   assert.equal(await button.isEnabled(),true);
  }
  assert.equal(posts.length,2,name+" must submit exactly two messages");
  assert.deepEqual(posts.map(x=>x.body),
   mode==="inbox"?["first without leaving","second while first is pending"]:
    ["first bubble message","second bubble message"]);
  console.log("PASS",name,"two consecutive messages while chat stays open");
 }catch(error){
  failures.push(name+": "+error.message+"; browser errors: "+errors.join(" | "));
  console.error("FAIL",name,error);
 }finally{
  firstRelease.resolve();
  await context.close();
 }
}
try{
 await exercise("inbox Android 390",{width:390,height:844},"inbox");
 await exercise("keyboard portrait",{width:390,height:844},"inbox",{keyboardHeight:490});
 await exercise("keyboard landscape",{width:780,height:390},"inbox",{keyboardHeight:204});
 await exercise("inbox desktop 1280",{width:1280,height:900},"inbox");
 await exercise("floating bubble Android 390",{width:390,height:844},"bubble",{pendingSession:true});
 await exercise("floating bubble desktop 1280",{width:1280,height:900},"bubble");
 await exercise("Miss Chaos dock keyboard portrait",{width:390,height:844},"dock",{keyboardHeight:490});
 await exercise("Android history switch",{width:390,height:844},"history",{keyboardHeight:490});
 await exercise("guest Android 390",{width:390,height:844},"guest");
}finally{await browser.close();}
if(failures.length){console.error(failures.join("\n"));process.exitCode=1;}
