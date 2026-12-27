import { chromium } from "playwright";
import { readFile, readdir, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const arcadeCatalog=JSON.parse(await readFile("public/arcade/catalog.json","utf8"));
const base = process.env.ARCADE_TEST_BASE || "http://127.0.0.1:8765";
const hostedRoot = path.resolve("public/arcade/hosted");

// Imported screen/component HTML is fetched by a game, not launched on its own.
// Crawling the actual catalog still catches failed asset requests at their runtime base URL.
function listHostedHtml() {
 return [...new Set(arcadeCatalog.games.filter(g=>typeof g.route==="string"&&g.route.startsWith("/arcade/hosted/")).map(g=>g.route))];
}

const games = [
  { name: "Neon Drift", path: "/arcade/hosted/ashfall-neon-engine.html?game=neon-drift", start: "#start", pause: false },
  { name: "Cinder Defense", path: "/arcade/hosted/ashfall-neon-engine.html?game=cinder-defense", start: "#start", pause: false },
  { name: "Marshland Marksman", path: "/arcade/hosted/marshland-marksman/index.html", start: "#start", pause: false },
  { name: "Cinder Crossing", path: "/arcade/hosted/cinder-crossing/index.html", start: "#start", pause: true },
  { name: "Shatterpocalypse", path: "/arcade/hosted/afterburn-breakout/index.html", start: "#overlay-start", pause: true },
  { name: "Colossus Clash", path: "/arcade/hosted/colossus-clash/index.html", start: "#start", pause: false },
];

const browser = await chromium.launch({ headless: true });
// Preserve evidence from the first browser exceptions rather than losing it when
// a failing page closes. Screenshots and error metadata are uploaded by the fleet.
const rawNewPage = browser.newPage.bind(browser);
let evidenceCount = 0;
browser.newPage = async options => {
  const page = await rawNewPage(options);
  // Cloud restore cases install a deterministic API stub before navigation.
  // Rewritten games load arcade-save.js themselves; keep that script from replacing the test stub.
  await page.route(url=>url.pathname==="/arcade-save.js",async route=>{
    const injected=await page.evaluate(()=>window.AshFallArcade?.user?.id==="browser-smoke-test");
    if(injected)await route.fulfill({contentType:"application/javascript",body:"/* deterministic account API supplied by this test */"});
    else await route.continue();
  });
  const problems = [];
  page.on("pageerror", error => problems.push({type:"pageerror",message:String(error?.stack || error)}));
  page.on("requestfailed", request => {
    if (request.url().startsWith(base)) problems.push({type:"requestfailed",url:request.url(),message:request.failure()?.errorText || "unknown"});
  });
  const rawClose = page.close.bind(page);
  page.close = async (...args) => {
    if (problems.length && evidenceCount < 12) {
      const number = ++evidenceCount;
      const dir = "/tmp/arcade-browser-evidence";
      try {
        await mkdir(dir,{recursive:true});
        await writeFile(path.join(dir,"failure-"+number+".json"),JSON.stringify({url:page.url(),problems:problems.slice(0,15)},null,2));
        await page.screenshot({path:path.join(dir,"failure-"+number+".png"),timeout:2500}).catch(()=>{});
      } catch (error) { console.error("Evidence capture failed:",String(error)); }
    }
    return rawClose(...args);
  };
  return page;
};
let failed = false;
try {
  // Deck Locker: one selected finish must follow the player across all four card-game
  // routes and visibly change both playing-card faces and Cards Against Chaos answers.
  {
    const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const cardRoutes=[
      "/arcade/hosted/cards-against-chaos/index.html",
      "/arcade-card-room.html",
      "/arcade/hosted/cinder-eights/index.html",
      "/arcade-spades.html"
    ];
    try{
      for(const [index,route] of cardRoutes.entries()){
        const page=await context.newPage();
        const errors=[];page.on("pageerror",err=>errors.push(String(err.message||err)));
        try{
          const response=await page.goto(base+route,{waitUntil:"domcontentloaded",timeout:12000});
          if(!response?.ok())throw Error("Deck Locker route failed: "+route+" "+response?.status());
          await page.locator("#kf-deck-wardrobe summary").click();
          await page.waitForFunction(()=>document.querySelectorAll("#kf-deck-wardrobe .kf-deck-item").length===42,null,{timeout:12000});
          if(await page.locator("#kf-deck-wardrobe .kf-deck-item").count()!==42)throw Error(route+": expected all 42 current wardrobe finishes");
          if(index===0){
            await page.locator("#kf-deck-wardrobe .kf-deck-item").nth(1).locator("button").click();
            await page.locator("#start").click();
          }
          const state=await page.evaluate(()=>{
            const skin=window.AshFallDeckSkins;
            const card=document.querySelector(".cac-shell .prompt-card,.cac-shell .answer-card,.playing-card:not(.back):not(.backside),#hand button.af-deck-card,#sp-hand .playing-card");
            const style=card?getComputedStyle(card):null;
            return {
              chosen:skin?.current,
              root:document.documentElement.dataset.kfDeckSkin,
              face:style?.backgroundImage||"",
              border:style?.borderTopColor||"",
              stroke:getComputedStyle(document.documentElement).getPropertyValue("--kf-deck-stroke").trim(),
              deals:skin?.localDeals,
              premiumLocked:skin?.isAvailable("obsidian-cathedral")===false,
              scroll:document.documentElement.scrollWidth,
              screen:innerWidth
            };
          });
          if(state.chosen!=="neon-riot"||state.root!=="neon-riot")throw Error(route+": skin preference did not sync: "+JSON.stringify(state));
          if(!state.premiumLocked)throw Error(route+": premium preview was incorrectly unlocked");
          if(!state.face.includes("gradient")||state.stroke!=="#ff50d6")
            throw Error(route+": visible cards did not take selected neon skin: "+JSON.stringify(state));
          if(state.scroll>state.screen+3)throw Error(route+": wardrobe causes horizontal overflow: "+JSON.stringify(state));
          if(errors.length)throw Error(route+" browser errors: "+errors.join(" | "));
        }finally{await page.close();}
      }
      console.log("PASS Deck Locker: 12 cosmetics, selection and visual card skins persist across four mobile card-game entry points");
    }finally{await context.close();}
  }
  // Cinder Eights: exercise the playable module after its modern cabinet overhaul.
  for(const viewport of [{width:390,height:844},{width:1366,height:768}]){
    const page=await browser.newPage({viewport,isMobile:viewport.width<600,hasTouch:viewport.width<600});
    const errors=[];page.on("pageerror",error=>errors.push(error.message||String(error)));
    try{
      const response=await page.goto(base+"/arcade/hosted/cinder-eights/index.html",{waitUntil:"domcontentloaded",timeout:12000});
      if(!response?.ok())throw Error("Cinder Eights failed HTTP "+response?.status());
      await page.locator("#hand button.af-deck-card,#sp-hand .playing-card").first().waitFor({timeout:7000});
      if(await page.locator("#hand button.af-deck-card,#sp-hand .playing-card").count()!==7)throw Error("Cinder Eights failed to deal 7 human cards");
      if(await page.locator("#cpu-hand .playing-card.back").count()!==7)throw Error("Cinder Eights CPU hidden hand missing");
      if((await page.locator("#count-deck").textContent())!=="37")throw Error("Cinder Eights deck count incorrect");
      await page.locator("#full").click();
      await page.waitForFunction(()=>document.querySelector("#full")?.getAttribute("aria-pressed")==="true",{timeout:4500});
      await page.locator("#full").click();
      await page.waitForFunction(()=>document.querySelector("#full")?.getAttribute("aria-pressed")==="false",{timeout:4500});
      await page.locator("#draw").click();
      await page.waitForFunction(()=>document.querySelector("#turn-indicator")?.textContent!=="CPU THINKING",{timeout:6000});
      if(await page.locator("#round-moves").textContent()==="0")throw Error("Cinder Eights did not process draw/CPU turn");
      await page.locator("#new").click();
      if((await page.locator("#count-deck").textContent())!=="37")throw Error("Cinder Eights new game did not reset deck");
      if(await page.locator("#hand button.af-deck-card,#sp-hand .playing-card").count()!==7)throw Error("Cinder Eights did not restore seven cards after restart");
      const view=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,skin:window.AshFallDeckSkins?.current}));
      if(view.scrollWidth>view.width+3)throw Error("Cinder Eights overflows phone: "+JSON.stringify(view));
      if(!view.skin)throw Error("Cinder Eights did not mount universal Deck Locker");
      if(errors.length)throw Error("Cinder Eights runtime errors: "+errors.join(" | "));
      console.log("PASS Cinder Eights redesigned cabinet, fullscreen, draw/CPU and restart ("+viewport.width+"px)");
    }finally{await page.close();}
  }
  // Cinder Reversi: real mobile/desktop board, native/fallback fullscreen, AI turn and undo.
  for(const viewport of [{width:390,height:844},{width:1366,height:768}]){
    const page=await browser.newPage({viewport,isMobile:viewport.width<600,hasTouch:viewport.width<600});
    const errors=[];page.on("pageerror",error=>errors.push(error.message||String(error)));
    try{
      const response=await page.goto(base+"/arcade/hosted/cinder-reversi/index.html",{waitUntil:"domcontentloaded",timeout:12000});
      if(!response?.ok())throw Error("Cinder Reversi failed HTTP "+response?.status());
      await page.locator("#board .rev-cell").first().waitFor({timeout:7000});
      if(await page.locator("#board .rev-cell").count()!==64)throw Error("Cinder Reversi did not display 64 tiles");
      if(await page.locator("#board .rev-cell.legal").count()!==4)throw Error("Cinder Reversi opening should have four legal moves");
      await page.locator("#full").click();
      await page.waitForFunction(()=>document.querySelector("#full")?.getAttribute("aria-pressed")==="true",{timeout:5000});
      await page.locator("#full").click();
      await page.waitForFunction(()=>document.querySelector("#full")?.getAttribute("aria-pressed")==="false",{timeout:5000});
      await page.locator("#board .rev-cell.legal").first().click();
      await page.waitForFunction(()=>Number(document.querySelector("#moves")?.textContent)>=2,{timeout:6500});
      await page.locator("#undo").click();
      await page.waitForFunction(()=>document.querySelector("#moves")?.textContent==="0",{timeout:4500});
      await page.locator("#difficulty").selectOption("expert");
      await page.locator("#hint").click();
      if(!/Hint:/.test(await page.locator("#status").innerText()))throw Error("Cinder Reversi hints failed");
      await page.locator("#reset").click();
      if(await page.locator("#board .rev-cell.legal").count()!==4)throw Error("Cinder Reversi restart failed");
      const layout=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth}));
      if(layout.scrollWidth>layout.width+3)throw Error("Cinder Reversi viewport overflow: "+JSON.stringify(layout));
      if(errors.length)throw Error("Cinder Reversi JavaScript errors: "+errors.join(" | "));
      console.log("PASS Cinder Reversi AI, undo, fullscreen, hint and mobile board ("+viewport.width+"px)");
    }finally{await page.close();}
  }
  // Regression guard: arcade hub chrome stays on the approved Gothic palette; playable games keep their own art.
  // Exercise the actual CSS cascade rather than checking source text alone.
  for (const route of ["/chaos-cartridge.html", "/arcade-games.html"]) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    try {
      const response = await page.goto(base + route, { waitUntil: "domcontentloaded", timeout: 10000 });
      if (!response?.ok()) throw new Error(route + " returned " + (response?.status() || "no response"));
      await page.evaluate(() => document.fonts?.ready).catch(() => {});
      const palette = await page.evaluate(() => {
        const root = getComputedStyle(document.documentElement);
        return {
          chaos: root.getPropertyValue("--chaos-pink").trim().toLowerCase(),
          ember: root.getPropertyValue("--arcade-ember").trim().toLowerCase()
        };
      });
      if (palette.chaos && palette.chaos !== "#b25b68") throw new Error(route + " has incorrect Gothic muted crimson accent: " + palette.chaos);
      if (palette.ember && !["#b25b68", "#92a18a", "var(--chaos-pink)"].includes(palette.ember)) throw new Error(route + " has incorrect approved Gothic ember: " + palette.ember);
    } finally {
      await page.close();
    }
  }
  // Cards Against Chaos must feel like an actual cabinet on both phones and desktops.
  // These checks exercise the browser, not just source-string or route assertions.
  for(const size of [{width:390,height:844},{width:1366,height:850}]){
    const mobile=size.width<600;
    const page=await browser.newPage({viewport:size,isMobile:mobile,hasTouch:mobile});
    const errors=[];page.on("pageerror",error=>errors.push(error.message));
    try{
      const response=await page.goto(base+"/arcade/hosted/cards-against-chaos/index.html",{waitUntil:"domcontentloaded",timeout:12000});
      if(!response?.ok())throw Error("Cards Against Chaos failed HTTP "+response?.status());
      await page.locator("#cac-tab-online").click();
      if(await page.locator("#cac-tab-online").getAttribute("aria-selected")!=="true")throw Error("Online tab did not activate");
      if(!await page.locator("#cards-online-form").isVisible())throw Error("Online table setup is hidden");
      if(await page.locator("#setup").isVisible())throw Error("Local setup leaked into online mode");
      await page.locator("#cac-tab-local").click();
      if(!await page.locator("#setup").isVisible())throw Error("Local table setup did not restore");
      await page.locator("#cac-fullscreen").click();
      await page.waitForFunction(()=>document.querySelector("#cac-fullscreen")?.getAttribute("aria-pressed")==="true",{timeout:5000}).catch(()=>{throw Error("Fullscreen/focus mode failed");});
      await page.locator("#cac-fullscreen").click();
      await page.waitForFunction(()=>document.querySelector("#cac-fullscreen")?.getAttribute("aria-pressed")==="false",{timeout:5000}).catch(()=>{throw Error("Fullscreen did not exit");});
      const layout=await page.evaluate(()=>({
        scrollWidth:document.documentElement.scrollWidth,
        viewport:window.innerWidth,
        mode:window.CACCabinet?.mode,
        background:getComputedStyle(document.body).backgroundColor
      }));
      if(layout.scrollWidth>layout.viewport+3)throw Error("Card cabinet causes horizontal scrolling: "+JSON.stringify(layout));
      if(layout.mode!=="local")throw Error("Mode toggle did not restore local");
      await page.locator("#start").click();
      if(!await page.locator("#game").isVisible())throw Error("Local match failed to begin");
      if(await page.locator("#scoreboard .score").count()!==4)throw Error("Four-player scoreboard missing");
      if(await page.locator("#prompt-text").textContent()==="")throw Error("Black prompt never dealt");
      if(await page.locator("#setup").isVisible())throw Error("Setup not hidden after play starts");
      await page.locator("#reveal").click();
      if(await page.locator("#answers .answer-choice").count()!==3)throw Error("Judging panel missing 3 secret answers");
      await page.locator("#answers .answer-choice").first().click();
      if(!await page.locator("#next-round").isVisible())throw Error("Next round controls were lost");
      await page.locator("#next-round").click();
      if(await page.locator("#round-number").textContent()!=="2")throw Error("Second round failed to start");
      await page.locator("#new-game").click();
      if(!await page.locator("#setup").isVisible())throw Error("New table did not return to setup");
      if(errors.length)throw Error("Cards Against Chaos browser errors: "+errors.join(" | "));
      console.log("PASS Cards Against Chaos cabinet: tabs, fullscreen, mobile fit, four seats, judging, next round, reset ("+size.width+"px)");
    }finally{await page.close()}
  }
  // The expanded card room once initialized but crashed on records, selection, and fullscreen controls.
  {
    const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    try {
      await page.goto(base+'/arcade-card-room.html#table-solitaire',{waitUntil:'domcontentloaded'});
      if(!/games/.test(await page.locator('#all-record').innerText()))throw Error('Card-room records did not initialize');
      await page.locator('#sol-draw').click();
      if(await page.locator('#sol-stock-count').innerText()!=='23')throw Error('Solitaire draw did not remove a stock card');
      await page.locator('#sol-top .playing-card').nth(1).click();
      if(!/selected/i.test(await page.locator('#sol-status').innerText()))throw Error('Solitaire selection did not update status');
      await page.locator('#sol-undo').click();
      for(const [tab,newButton] of [['freecell','fc-new'],['gin','gin-new'],['holdem','he-new']]) {
        await page.locator('[data-tab="'+tab+'"]').click();
        await page.locator('#'+newButton).click();
        if(!await page.locator('#table-'+tab).isVisible())throw Error('Card table did not open: '+tab);
      }
      if(errors.length)throw Error(errors.join('; '));
      console.log('PASS expanded card room: four integrated tables, records, draw, selection, and new deals');
    } finally {await page.close();}
  }
  // Catch layout regressions that leave game canvases invisible or wider than a phone.
  for (const route of ["/arcade/hosted/ashfall-mini-games.html", "/arcade/hosted/cinder-archer/index.html"]) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    try {
      const response = await page.goto(base + route, { waitUntil: "domcontentloaded", timeout: 10000 });
      if (!response?.ok()) throw new Error(route + " failed to load: " + (response?.status() || "unknown"));
      const layout = await page.evaluate(() => {
        const canvas = document.querySelector("canvas");
        if (!canvas) return { error: "no canvas" };
        const rect = canvas.getBoundingClientRect();
        return { width: rect.width, height: rect.height, left: rect.left, right: rect.right, viewport: innerWidth };
      });
      if (layout.error || layout.width < 50 || layout.height < 50 || layout.left < -2 || layout.right > layout.viewport + 2) {
        throw new Error(route + " canvas layout is clipped or invisible: " + JSON.stringify(layout));
      }
    } finally {
      await page.close();
    }
  }
  // Each shared cabinet variant must actually start, not merely return HTTP 200.
  const cabinetIds = ["hextris","a-dark-room","clumsy-bird","elevator-saga","isocity","3d-city","particle-clicker","freeciv-web","cube-composer","hexgl","trigger-rally","open-panzer","green-mahjong","browserquest","digger","custom-tetris","duckhunt-js","flappy-bird-style","dino-dash","skifree","bubble-shooter","chess","cut-the-rope","space-waves","pac-man","tower-shooter","kaiju-krush","parkour"];
  const cabinetFailures = [];
  for (const id of cabinetIds) {
    const page = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const errors = [];
    page.on("pageerror",error=>errors.push(error.message));
    try {
      const response = await page.goto(base+"/arcade/hosted/arcade-cabinet.html?game="+encodeURIComponent(id),{waitUntil:"domcontentloaded",timeout:10000});
      if (!response?.ok()) throw new Error("HTTP "+response?.status());
      await page.locator("#start").click({timeout:3000});
      await page.waitForTimeout(80);
      const state = await page.locator("#game-state").textContent();
      if (!state?.includes("Running")) throw new Error("Start did not enter Running state: "+state);
      const canvas = await page.locator("#game").evaluate(el=>({w:el.getBoundingClientRect().width,h:el.getBoundingClientRect().height}));
      if(canvas.w<50||canvas.h<50)throw new Error("Game canvas invisible");
      if(id==="trigger-rally"||id==="hexgl"){
        const box=await page.locator("#game").boundingBox();
        if(box){
          await page.mouse.move(box.x+box.width*.5,box.y+box.height*.7);
          await page.mouse.down();
          await page.mouse.move(box.x+box.width*.65,box.y+box.height*.7,{steps:3});
          await page.mouse.up();
        }
      }
      if(errors.length)throw new Error(errors.join(" | "));
    } catch(error){cabinetFailures.push(id+": "+error.message);}
    finally{await page.close();}
  }
  if(cabinetFailures.length){console.error("FAIL playable cabinet variants:\\n"+cabinetFailures.join("\\n"));failed=true;}
  else console.log("PASS all "+cabinetIds.length+" shared cabinet variants started without browser exceptions");
  // First audit every hosted HTML route, not just the handful of hand-picked games.
  // This catches broken asset paths and runtime crashes before targeted gameplay tests.
  const hostedRoutes = await listHostedHtml();
  let routePasses = 0;
  const routeFailures = [];
  for (const route of hostedRoutes) {
    const desktop=arcadeCatalog.games.find(g=>g.route===route)?.device==="desktop";
    const page = await browser.newPage({ viewport: desktop?{width:1366,height:768}:{width:390,height:844}, deviceScaleFactor: 1, isMobile: !desktop, hasTouch: !desktop });
    const errors = [];
    const badAssets = [];
    page.on("pageerror", error => errors.push(error.message || String(error)));
    page.on("response", response => {
      const url = response.url();
      if (url.startsWith(base) && response.status() >= 400) {
        badAssets.push(response.status() + " " + new URL(url).pathname);
      }
    });
    let response;
    try {
      response = await page.goto(base + route, { waitUntil: "commit", timeout: 2500 });
      await page.waitForLoadState("domcontentloaded", { timeout: 350 }).catch(() => {});
      await page.waitForTimeout(50);
      // On each hosted route, exercise one obvious start/play control when present.
      // This catches click-handler crashes that a plain HTTP/HTML check misses.
      const overlayStart = page.locator("#start-overlay button:not([disabled]), #playButton, #btn-start, #start").first();
      const genericStart = page.getByRole("button", {
        name: /^(start|start game|start run|start \/ restart|play|play game|new game|begin|launch|restart|run it back)$/i
      }).first();
      const startControl = await overlayStart.count() && await overlayStart.isVisible().catch(() => false) ? overlayStart : genericStart;
      if (await startControl.count() && await startControl.isVisible().catch(() => false) && await startControl.isEnabled().catch(() => false)) {
        try {
          // A selected Play tab (GTA-2W) is navigation, not a start button.
          // Its game already mounts automatically. Exercise real starts using
          // the controls advertised by the catalog, allowing asset initialization.
          const selectedTab=await startControl.evaluate(el=>el.matches('.topbar button.active,[role="tab"][aria-selected="true"]'));
          if(selectedTab)await page.locator('canvas').first().waitFor({state:"visible",timeout:5000});
          else if(desktop)await startControl.click({timeout:5000});
          else await startControl.tap({timeout:5000});
          await page.waitForTimeout(120);
        } catch (error) {
          routeFailures.push(route + ": start/play control failed: " + (error?.message || String(error)));
        }
      }
      const title = await page.title();
      const bodyText = await page.locator("body").innerText().catch(() => "");
      if (!response || response.status() !== 200) routeFailures.push(route + ": HTTP " + (response?.status() ?? "no response"));
      else if (!title.trim()) routeFailures.push(route + ": missing document title");
      else if (!bodyText.trim()) routeFailures.push(route + ": empty document body");
      if (errors.length) routeFailures.push(route + ": JavaScript exception: " + errors.slice(0, 2).join(" | "));
      if (badAssets.length) routeFailures.push(route + ": local asset errors: " + [...new Set(badAssets)].slice(0, 5).join(", "));
      if (response?.status() === 200 && title.trim() && bodyText.trim() && !errors.length && !badAssets.length) routePasses++;
    } catch (error) {
      routeFailures.push(route + ": navigation failed: " + (error?.message || String(error)));
    } finally {
      await page.close();
    }
  }
  console.log("Hosted route audit: " + routePasses + "/" + hostedRoutes.length + " pages loaded without detected runtime or local-asset errors");
  for (const failure of routeFailures) console.error("FAIL hosted route: " + failure);
  if (routeFailures.length) failed = true;

  // Test every query-driven variant in the two shared game engines.
  const sharedCabinetIds = ["hextris","a-dark-room","clumsy-bird","elevator-saga","isocity","3d-city","particle-clicker","freeciv-web","cube-composer","hexgl","trigger-rally","open-panzer","green-mahjong","browserquest","digger","custom-tetris","duckhunt-js","flappy-bird-style","dino-dash","skifree","bubble-shooter","chess","cut-the-rope","space-waves","pac-man","tower-shooter","kaiju-krush","parkour"];
  for (const id of sharedCabinetIds) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message || String(error)));
    try {
      const response = await page.goto(base + "/arcade/hosted/arcade-cabinet.html?game=" + encodeURIComponent(id), { waitUntil: "domcontentloaded", timeout: 10000 });
      if (!response || response.status() !== 200) throw new Error("HTTP " + (response?.status() ?? "no response"));
      await page.locator("#start").click({ timeout: 3000 });
      await page.waitForTimeout(120);
      const state = await page.locator("#game-state").innerText();
      if (!/running/i.test(state)) throw new Error("game did not start: " + state);
      if (errors.length) throw new Error("browser exception: " + errors.join(" | "));
      console.log("PASS shared cabinet start: " + id);
    } catch (error) {
      console.error("FAIL shared cabinet start: " + id + ": " + (error?.message || String(error)));
      failed = true;
    } finally {
      await page.close();
    }
  }
  for (const id of ["particle-clicker", "cube-composer", "skifree", "ball-and-wall"]) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message || String(error)));
    try {
      const response = await page.goto(base + "/arcade/hosted/ashfall-mini-games.html?game=" + encodeURIComponent(id), { waitUntil: "domcontentloaded", timeout: 10000 });
      if (!response || response.status() !== 200) throw new Error("HTTP " + (response?.status() ?? "no response"));
      await page.locator("#start").click({ timeout: 3000 });
      await page.waitForTimeout(120);
      const state = await page.locator("#status").innerText();
      if (!/running|lives? left|game over/i.test(state)) throw new Error("mini-game did not start: " + state);
      if (errors.length) throw new Error("browser exception: " + errors.join(" | "));
      console.log("PASS mini-game start: " + id);
    } catch (error) {
      console.error("FAIL mini-game start: " + id + ": " + (error?.message || String(error)));
      failed = true;
    } finally {
      await page.close();
    }
  }

  // Regression: Kaiju Krush buildings are rectangles, not circular targets.
  {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    try {
      await page.addInitScript(() => { Math.random = () => 0.5; });
      const response = await page.goto(base + "/arcade/hosted/arcade-cabinet.html?game=kaiju-krush", { waitUntil: "domcontentloaded", timeout: 10000 });
      if (!response || response.status() !== 200) throw new Error("Kaiju Krush page unavailable");
      await page.locator("#start").tap();
      const canvas = page.locator("#game");
      const rect = await canvas.boundingBox();
      if (!rect) throw new Error("Kaiju Krush canvas missing");
      await canvas.tap({position:{x:480*rect.width/960,y:450*rect.height/600}});
      const score = Number(await page.locator("#score").innerText());
      if (score < 25) throw new Error("tapping a visible building did not score: "+score);
      console.log("PASS Kaiju Krush building hitbox regression");
    } catch (error) {
      console.error("FAIL Kaiju Krush hitbox regression: " + (error?.message || String(error)));
      failed = true;
    } finally { await page.close(); }
  }

  // Regression: the Freeciv-inspired territory cabinet must have a reachable victory condition.
  {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message || String(error)));
    try {
      const response = await page.goto(base + "/arcade/hosted/arcade-cabinet.html?game=freeciv-web", { waitUntil: "domcontentloaded", timeout: 10000 });
      if (!response || response.status() !== 200) throw new Error("HTTP " + (response?.status() ?? "no response"));
      await page.locator("#start").tap();
      // The rival can occupy a square before the player taps it. Visit fresh
      // squares until the game confirms victory, bounded by the actual board.
      for (let i = 0; i < 12 * 8; i++) {
        const col = i % 12, row = Math.floor(i / 12);
        const position = await page.locator("#game").evaluate((canvas, logical) => {
          const rect = canvas.getBoundingClientRect();
          return { x: (logical.x / canvas.width) * rect.width, y: (logical.y / canvas.height) * rect.height };
        }, { x: 200 + col * 48 + 20, y: 130 + row * 48 + 20 });
        await page.locator("#game").tap({ position });
        const state = await page.locator("#game-state").innerText();
        if (/Territory won/i.test(state)) break;
      }
      const state = await page.locator("#game-state").innerText();
      if (!/Territory won/i.test(state)) throw new Error("Territory board exhausted without victory: " + state);
      if (errors.length) throw new Error("browser exception: " + errors.join(" | "));
      console.log("PASS Freeciv-inspired cabinet territory victory condition");
    } catch (error) {
      console.error("FAIL Freeciv-inspired cabinet victory: " + (error?.message || String(error)));
      failed = true;
    } finally {
      await page.close();
    }
  }

  // Regression: Particle Clicker upgrade buttons must be actionable without pixel-hunting on the canvas.
  {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message || String(error)));
    try {
      const response = await page.goto(base + "/arcade/hosted/ashfall-mini-games.html?game=particle-clicker", { waitUntil: "domcontentloaded", timeout: 10000 });
      if (!response || response.status() !== 200) throw new Error("HTTP " + (response?.status() ?? "no response"));
      await page.locator("#start").tap();
      for (let i = 0; i < 50; i++) await page.locator("#clicker-generate").tap();
      const boost = page.locator("#clicker-boost");
      if (!(await boost.isEnabled())) throw new Error("research upgrade stayed disabled after earning 50 particles");
      await boost.tap();
      const generateLabel = await page.locator("#clicker-generate").innerText();
      if (!generateLabel.includes("+2")) throw new Error("research upgrade did not increase generation: " + generateLabel);
      if (errors.length) throw new Error("browser exception: " + errors.join(" | "));
      console.log("PASS Particle Clicker touch generation and upgrade purchase");
    } catch (error) {
      console.error("FAIL Particle Clicker upgrade controls: " + (error?.message || String(error)));
      failed = true;
    } finally {
      await page.close();
    }
  }

  // Use real touch taps on the shared engine to catch mouse-only controls on phones.
  for (const id of sharedCabinetIds) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message || String(error)));
    try {
      const response = await page.goto(base + "/arcade/hosted/arcade-cabinet.html?game=" + encodeURIComponent(id), { waitUntil: "domcontentloaded", timeout: 10000 });
      if (!response || response.status() !== 200) throw new Error("HTTP " + (response?.status() ?? "no response"));
      await page.locator("#start").tap({ timeout: 3000 });
      const gameBox = await page.locator("#game").boundingBox();
      if (!gameBox) throw new Error("game canvas has no touchable bounds");
      const logicalTarget = id === "tower-shooter" ? { x: 224, y: 154 } : { x: 468, y: 364 };
      await page.locator("#game").tap({
        position: {
          x: logicalTarget.x * gameBox.width / 960,
          y: logicalTarget.y * gameBox.height / 600
        },
        timeout: 3000
      });
      await page.waitForTimeout(100);
      let state = await page.locator("#game-state").innerText();
      if (!/running/i.test(state)) throw new Error("touch start did not enter running state: " + state);
      if (id === "tower-shooter" && Number(await page.locator("#score").innerText()) < 10) throw new Error("touch at the center of the first defense tile did not place a tower and award placement points");
      if (id === "hexgl" || id === "trigger-rally") {
        await page.waitForTimeout(2200);
        state = await page.locator("#game-state").innerText();
        const score = Number(await page.locator("#score").innerText());
        if (score < 1 && !/collision/i.test(state)) throw new Error("race produced neither obstacle progress nor a collision; obstacle loop may be empty");
      }
      if (errors.length) throw new Error("touch interaction exception: " + errors.join(" | "));
      console.log("PASS touch controls: " + id);
    } catch (error) {
      console.error("FAIL touch controls: " + id + ": " + (error?.message || String(error)));
      failed = true;
    } finally {
      await page.close();
    }
  }

  // Verify chess turn order and basic legal pawn movement rather than just a board render.
  {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message || String(error)));
    try {
      const response = await page.goto(base + "/arcade/hosted/arcade-cabinet.html?game=chess", { waitUntil: "domcontentloaded", timeout: 10000 });
      if (!response || response.status() !== 200) throw new Error("chess HTTP " + (response?.status() ?? "no response"));
      await page.locator("#start").tap();
      const board = page.locator("#game");
      const box = await board.boundingBox();
      const tapSquare = (col, row) => board.tap({ position: { x: (300 + col * 45 + 22.5) * box.width / 960, y: (110 + row * 45 + 22.5) * box.height / 600 } });
      await tapSquare(0, 6);
      await tapSquare(0, 4);
      if (Number(await page.locator("#score").innerText()) !== 1) throw new Error("white pawn's legal two-square move was rejected; score=" + await page.locator("#score").innerText());
      if (!/black to move/i.test(await page.locator("#game-state").innerText())) throw new Error("turn did not pass to Black");
      await tapSquare(0, 1);
      await tapSquare(0, 3);
      if (Number(await page.locator("#score").innerText()) !== 2) throw new Error("black pawn's legal two-square move was rejected");
      if (!/white to move/i.test(await page.locator("#game-state").innerText())) throw new Error("turn did not return to White");
      if (errors.length) throw new Error(errors.join(" | "));
      console.log("PASS chess gameplay: legal pawn moves and alternating turns");
    } catch (error) {
      console.error("FAIL chess gameplay: " + (error?.message || String(error)));
      failed = true;
    } finally {
      await page.close();
    }
  }

  // Verify the maze is traversable and the territory game has a live rival.
  {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message || String(error)));
    try {
      const response = await page.goto(base + "/arcade/hosted/arcade-cabinet.html?game=pac-man", { waitUntil: "domcontentloaded", timeout: 10000 });
      if (!response || response.status() !== 200) throw new Error("maze HTTP " + (response?.status() ?? "no response"));
      await page.locator("#start").tap();
      for (let i = 0; i < 21; i++) await page.keyboard.press("ArrowRight");
      for (let i = 0; i < 12; i++) await page.keyboard.press("ArrowDown");
      const state = await page.locator("#game-state").innerText();
      const score = Number(await page.locator("#score").innerText());
      if (!/maze escaped/i.test(state) || score < 100) throw new Error("maze exit was not reachable: " + state + " / score " + score);
      if (errors.length) throw new Error(errors.join(" | "));
      console.log("PASS maze gameplay: exit reached with keyboard controls");
    } catch (error) {
      console.error("FAIL maze gameplay: " + (error?.message || String(error)));
      failed = true;
    } finally {
      await page.close();
    }
  }
  {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message || String(error)));
    try {
      const response = await page.goto(base + "/arcade/hosted/arcade-cabinet.html?game=freeciv-web", { waitUntil: "domcontentloaded", timeout: 10000 });
      if (!response || response.status() !== 200) throw new Error("strategy HTTP " + (response?.status() ?? "no response"));
      await page.locator("#start").tap();
      const board = await page.locator("#game").boundingBox();
      if (!board || !board.width || !board.height) throw new Error("strategy canvas has no measurable touch area");
      // The territory grid begins at logical canvas coordinate (200,130).
      // Tap the center of its first tile, scaled to the responsive canvas box.
      await page.locator("#game").tap({ position: { x: board.width * (224 / 960), y: board.height * (154 / 600) } });
      if (Number(await page.locator("#score").innerText()) < 10) throw new Error("player territory tap did not score");
      await page.waitForTimeout(1700);
      const state = await page.locator("#game-state").innerText();
      if (!/rival claimed territory/i.test(state)) throw new Error("rival did not take a territory turn: " + state);
      if (errors.length) throw new Error(errors.join(" | "));
      console.log("PASS strategy gameplay: player claims territory and rival responds");
    } catch (error) {
      console.error("FAIL strategy gameplay: " + (error?.message || String(error)));
      failed = true;
    } finally {
      await page.close();
    }
  }

  for (const game of games) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
    const errors = [];
    page.on("pageerror", error => errors.push(error.stack || error.message));
    try {
      const response = await page.goto(base + game.path, { waitUntil: "domcontentloaded", timeout: 15000 });
      if (!response || response.status() !== 200) {
        console.error(`FAIL ${game.name}: page returned ${response?.status() ?? "no response"}`);
        failed = true;
        continue;
      }
      const canvas = page.locator("canvas").first();
      let pixels = 0;
      let boardVisible = false;
      if (game.canvas === false) {
        const board = page.locator(game.board || "svg").first();
        if (await board.count() < 1) {
          console.error(`FAIL ${game.name}: expected a visible game board`);
          failed = true;
            continue;
        }
      } else if (await canvas.count() !== 1) {
        console.error(`FAIL ${game.name}: expected exactly one game canvas`);
        failed = true;
        continue;
      }
      await page.locator(game.start).click();
      await page.waitForTimeout(350);
      if (game.canvas === false) {
        boardVisible = await page.locator(game.board || "svg").first().isVisible();
        if (!boardVisible) {
          console.error(`FAIL ${game.name}: game board is not visible after starting`);
          failed = true;
        }
      } else {
        pixels = await canvas.evaluate(el => {
          const c = el.getContext("2d");
          if (!c) return 0;
          const data = c.getImageData(0, 0, el.width, el.height).data;
          let count = 0;
          for (let i = 3; i < data.length; i += 4) if (data[i] > 0) count++;
          return count;
        });
        if (pixels < 1000) {
          console.error(`FAIL ${game.name}: canvas appears blank after starting (${pixels} painted pixels)`);
          failed = true;
        }
      }
      if (game.pause) {
        const pause = page.locator("#pause");
        await pause.click();
        if (!(await pause.innerText()).toLowerCase().includes("resume")) {
          console.error(`FAIL ${game.name}: pause button did not enter paused state`);
          failed = true;
        }
        await pause.click();
      }
      if (errors.length) {
        console.error(`FAIL ${game.name}: browser errors: ${errors.join(" | ")}`);
        failed = true;
      }
      if (!errors.length && (game.canvas === false ? boardVisible : pixels >= 1000)) console.log(`PASS ${game.name}: mobile viewport, start interaction, ${game.canvas === false ? "visible SVG board" : "rendered canvas"}${game.pause ? ", pause/resume" : ""}`);
    } catch (error) {
      console.error(`FAIL ${game.name}: ${error.message}`);
      failed = true;
    } finally {
      await page.close();
    }
  }

  // Exercise account score submission on a real bridged game page using a fake API.
  // No score data is written to an actual user account.
  const bridgePage = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await bridgePage.addInitScript(() => {
    window.__bridgeTestScores = [];
    window.AshFallArcade = {
      ready: Promise.resolve(),
      user: { id: "browser-smoke-test" }, refreshUser: async () => {},
      // Metadata-only legacy saves cannot be applied; require a score-only call.
      loadProgress: async () => ({ bestScore: 5 }),
      recordScore: async (gameId, score) => {
        window.__bridgeTestScores.push({ gameId, score, progressWrite: true });
        return { saved: true, progressSaved: true };
      },
      recordScoreOnly: async (gameId, score) => {
        window.__bridgeTestScores.push({ gameId, score, progressWrite: false });
        return { saved: true, progressSaved: false };
      }
    };
  });
  try {
    const bridgeResponse = await bridgePage.goto(base + "/arcade/hosted/hexa-havoc/index.html", { waitUntil: "domcontentloaded", timeout: 30000 });
    if (!bridgeResponse?.ok()) throw new Error("could not open the bridge test game");
    await bridgePage.waitForSelector(".af-report", { timeout: 4000 });
    const reportHref = await bridgePage.locator(".af-report").getAttribute("href");
    const reportUrl = new URL(reportHref);
    const reportBody = reportUrl.searchParams.get("body") || "";
    const reportChecks = {
      title: Boolean(reportUrl.searchParams.get("title")?.includes("Hexa Havoc")),
      page: reportBody.includes("/arcade/hosted/hexa-havoc"),
      reproduction: reportBody.includes("Steps to reproduce:"),
      device: reportBody.includes("Device/browser")
    };
    if (Object.values(reportChecks).some(ok => !ok)) {
      console.error("FAIL account bridge: issue report context checks " + JSON.stringify(reportChecks) + " | linkPath=" + reportUrl.pathname);
      failed = true;
    } else {
      console.log("PASS account bridge: issue report includes game, page, reproduction prompts, and browser context");
    }
    await bridgePage.getByText("Cloud autosave paused: existing save could not be restored.", {exact:false})
      .waitFor({timeout:5000});
    await bridgePage.locator("canvas").first().click({ position: { x: 20, y: 20 } });
    await bridgePage.evaluate(() => {
      const score = document.querySelector("#score");
      if (score) score.textContent = "42";
      window.exportSaveState = () => ({ score: 42 });
      const overlay = document.createElement("div");
      overlay.className = "overlay";
      overlay.id = "bridge-test-overlay";
      overlay.style.cssText = "display:block;position:fixed;inset:0;z-index:999999;background:#000;color:#fff";
      overlay.textContent = "Game Over";
      document.body.appendChild(overlay);
    });
    await bridgePage.waitForFunction(() => window.__bridgeTestScores.length === 1, null, { timeout: 4000 });
    const bridgeRecord = await bridgePage.evaluate(() => window.__bridgeTestScores[0]);
    if (bridgeRecord.gameId !== "cabinet-hexa-havoc" || bridgeRecord.score !== 42 || bridgeRecord.progressWrite) {
      console.error("FAIL account bridge: expected the ended run to submit score 42 without overwriting the existing save");
      failed = true;
    } else {
      console.log("PASS account bridge: detects game over and submits the correct score without replacing an unrestorable save");
      await bridgePage.waitForTimeout(900);
      const repeatedScores = await bridgePage.evaluate(() => window.__bridgeTestScores.length);
      if (repeatedScores !== 1) {
        console.error("FAIL account bridge: the same game-over state submitted the score " + repeatedScores + " times");
        failed = true;
      } else {
        console.log("PASS account bridge: persistent game-over state does not duplicate score submissions");
      }
    }
  } catch (error) {
    console.error("FAIL account bridge: " + error.message);
    failed = true;
  } finally {
    await bridgePage.close();
  }

  // Verify a cloud save restores actual game state, not just leaderboard metadata.
  const restorePage = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const lastEmberSaved={
    bestScore:11,
    serialized:{
      wood:27,scrap:6,food:4,warm:82,people:2,day:4,
      shelter:1,alive:true,log:[{msg:"Restored from cloud save",event:true}]
    }
  };
  // Keep the real account helper and bridge in this test. Only the remote API
  // is intercepted; no real account, leaderboard or cloud save is touched.
  async function mockLastEmberAccount(page,{switchAccount=false}={}){
    const calls=[];
    let identityReads=0;
    await page.route("https://api.ash-fall.com/**",async route=>{
      const {pathname,searchParams}=new URL(route.request().url()),method=route.request().method();
      const headers={"access-control-allow-origin":new URL(base).origin,"access-control-allow-credentials":"true",
        "access-control-allow-methods":"GET, OPTIONS","access-control-allow-headers":"content-type"};
      if(method==="OPTIONS")return route.fulfill({status:204,headers});
      const fulfill=(json,status=200)=>route.fulfill({status,headers,json});
      calls.push(method+" "+pathname);
      if(method!=="GET")return fulfill({error:"This restore test does not write account data."},405);
      if(pathname==="/api/auth/me"){
        identityReads++;
        const id=switchAccount&&identityReads>1?8:7;
        return fulfill({user:{id,username:"arcade_fixture_"+id,status:"active",staff_access:{can_admin:false}},session_pending:false});
      }
      if(pathname==="/api/arcade/scores")return fulfill({mine:[]});
      if(pathname==="/api/arcade/progress"&&searchParams.get("game")==="cabinet-last-ember")
        return fulfill({saves:[{save_key:"autosave",save_data:lastEmberSaved,revision:4}]});
      return fulfill({error:"Unexpected test API route."},404);
    });
    return calls;
  }
  const restoreCalls=await mockLastEmberAccount(restorePage);
  const restoreResponse = await restorePage.goto(base + "/arcade/hosted/last-ember/index.html", { waitUntil: "domcontentloaded", timeout: 30000 });
  if (!restoreResponse || restoreResponse.status() !== 200) {
    console.error("FAIL cloud save restore: could not open Last Ember");
    failed = true;
  } else {
    try {
      await restorePage.waitForFunction(() =>
        document.querySelector("#wood")?.textContent === "27" &&
        document.querySelector("#day")?.textContent === "4" &&
        document.querySelector("#story")?.textContent.includes("Restored from cloud save"),
      null, { timeout: 5000 });
      const localCopy = await restorePage.evaluate(() => JSON.parse(localStorage.getItem("last-ember-save-v1") || "null"));
      if (!localCopy || localCopy.wood !== 27 || localCopy.day !== 4) {
        console.error("FAIL cloud save restore: restored state was not persisted locally");
        failed = true;
      } else if(restoreCalls.filter(x=>x==="GET /api/auth/me").length!==2 ||
          restoreCalls.indexOf("GET /api/arcade/progress")>=restoreCalls.lastIndexOf("GET /api/auth/me") ||
          restoreCalls.some(x=>!x.startsWith("GET "))){
        console.error("FAIL cloud save restore: expected identity revalidation after one read, without a write",restoreCalls);
        failed=true;
      } else {
        console.log("PASS cloud save restore: Last Ember restores resources/day/journal under a revalidated account");
      }
    } catch(error) {
      console.error("FAIL cloud save restore: remote game state did not appear in the UI",error.message);
      failed = true;
    }
  }
  await restorePage.close();

  const switchPage=await browser.newPage({viewport:{width:390,height:844}});
  try{
    const calls=await mockLastEmberAccount(switchPage,{switchAccount:true});
    const identitySettled=switchPage.waitForResponse(r=>new URL(r.url()).pathname==="/api/auth/me" &&
      calls.filter(x=>x==="GET /api/auth/me").length>=2);
    const res=await switchPage.goto(base+"/arcade/hosted/last-ember/index.html",{waitUntil:"domcontentloaded"});
    if(!res?.ok())throw Error("Last Ember did not open");
    const settled=await identitySettled;
    await settled.finished();
    await switchPage.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const oldState=await switchPage.evaluate(()=>({
      rendered:document.querySelector("#story")?.textContent.includes("Restored from cloud save"),
      stored:localStorage.getItem("last-ember-save-v1")?.includes("Restored from cloud save")
    }));
    if(oldState.rendered||oldState.stored||!calls.includes("GET /api/arcade/progress")||calls.some(x=>!x.startsWith("GET ")))
      throw Error("Old-account save was applied or a write was attempted");
    console.log("PASS cloud save restore: changing accounts during restore keeps the old save out of UI and storage");
  }catch(error){console.error("FAIL cloud save account change: "+error.message);failed=true}
  finally{await switchPage.close()}

  // Verify cloud restore for the city builder and turn-based board game.
  const cabinetRestoreCases = [
    {
      name: "Ashen Blocks",
      path: "/arcade/hosted/ashen-blocks/index.html",
      gameId: "cabinet-ashen-blocks",
      saved: {
        bestScore: 0,
        serialized: {
          grid: Array.from({ length: 9 }, (_, y) => Array.from({ length: 12 }, (_, x) => (y === 4 && x < 4) ? "road" : "empty")),
          tool: "road", money: 845, day: 7, pop: 0, happy: 50
        }
      },
      check: () => document.querySelector("#money")?.textContent === "$845" && document.querySelector("#day")?.textContent === "7"
    },
    {
      name: "Connect Four",
      path: "/arcade/hosted/connect-four/index.html",
      gameId: "cabinet-connect-four",
      saved: {
        serialized: {
          board: Array.from({ length: 6 }, (_, y) => Array.from({ length: 7 }, (_, x) => y === 5 && x === 3 ? 1 : y === 5 && x === 4 ? 2 : 0)),
          history: [], turn: 1, mode: "local"
        }
      },
      check: () => document.querySelectorAll("#board .p1").length === 1 && document.querySelectorAll("#board .p2").length === 1
    }
  ];
  for (const testCase of cabinetRestoreCases) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
    await page.addInitScript(save => {
      window.AshFallArcade = {
        ready: Promise.resolve(),
        user: { id: "browser-smoke-test" }, refreshUser: async () => {},
        loadProgress: async gameId => gameId === save.gameId ? save.data : null,
        saveProgress: async () => ({ revision: 2 }),
        recordScore: async () => ({ saved: true })
      };
    }, { gameId: testCase.gameId, data: testCase.saved });
    const response = await page.goto(base + testCase.path, { waitUntil: "domcontentloaded", timeout: 30000 });
    try {
      if (!response || response.status() !== 200) throw new Error("page did not return HTTP 200");
      await page.waitForFunction(testCase.check, null, { timeout: 5000 });
      console.log("PASS cloud save restore: " + testCase.name + " restores saved game state");
    } catch (error) {
      console.error("FAIL cloud save restore: " + testCase.name + ": " + (error?.message || String(error)));
      failed = true;
    } finally {
      await page.close();
    }
  }

  // Zero-move/zero-wave screens must not be mistaken for active runs or leaderboard scores.
  const idlePuzzle = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await idlePuzzle.addInitScript(() => {
    window.__idleScores = [];
    window.AshFallArcade = {
      ready: Promise.resolve(), user: { id: "browser-smoke-test" }, refreshUser: async () => {},
      loadProgress: async () => null,
      saveProgress: async () => ({ revision: 1 }),
      recordScore: async (...args) => { window.__idleScores.push(args); return { saved: true }; }
    };
  });
  await idlePuzzle.goto(base + "/arcade/hosted/neon-mahjong/index.html", { waitUntil: "domcontentloaded", timeout: 30000 });
  await idlePuzzle.waitForTimeout(900);
  const idleScoreCount = await idlePuzzle.evaluate(() => window.__idleScores.length);
  if (idleScoreCount !== 0) {
    console.error("FAIL account bridge: idle moves-mode puzzle submitted a score before the player moved");
    failed = true;
  } else {
    console.log("PASS account bridge: zero moves does not generate a fake score or start a run");
  }
  await idlePuzzle.close();

  // Verify cloud save restoration for word, number, tile, and mirror puzzles.
  const puzzleRestoreCases = [
    { name:"Crypt Words", path:"/arcade/hosted/crypt-words/index.html", gameId:"crypt-words", importDirect:true, data:{serialized:{answer:"ASHEN",row:1,guess:"CLOUD",done:false,guesses:[{word:"GHOST",colors:["absent","absent","absent","absent","absent"]}],keyState:{G:"absent"}}}, check:()=>document.querySelector("#board .tile")?.textContent==="g"&&document.querySelector("#status")?.textContent.includes("Cloud save restored") },
    { name:"Chaos Sudoku", path:"/arcade/hosted/ash-sudoku/index.html", gameId:"ash-sudoku", data:{}, check:()=>document.querySelector("#board .cell")?.textContent==="1"&&document.querySelector("#time")?.textContent==="08:07" },
    { name:"Neon Mahjong", path:"/arcade/hosted/neon-mahjong/index.html", gameId:"cabinet-neon-mahjong", data:{serialized:{tiles:Array.from({length:104},(_,i)=>({x:i%12,y:Math.floor(i/12),z:0,id:i,val:["✦","✦","●","●","◆","◆"][i%6],alive:true})),selected:null,moves:13,elapsed:72,history:[],done:0,best:0}}, check:()=>document.querySelector("#moves")?.textContent==="13"&&document.querySelector("#message")?.textContent.includes("Cloud save restored") },
  ];
  for(const testCase of puzzleRestoreCases){
    const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
    await page.addInitScript(save=>{if(save.gameId==="ash-sudoku"){const solution=Array.from({length:81},(_,i)=>(Math.floor(i/9)*3+Math.floor(Math.floor(i/9)/3)+i%9)%9+1);localStorage.setItem("ashfall:ash-sudoku:v1",JSON.stringify({solution,puzzle:solution,values:solution,selected:9,chosen:1,mistakes:0,seconds:487,solved:0,finished:false,level:"easy",hintCount:0}))}window.AshFallArcade={ready:Promise.resolve(),user:{id:"browser-smoke-test"},refreshUser:async()=>{},loadProgress:async gameId=>gameId===save.gameId?save.data:null,saveProgress:async()=>({revision:2}),recordScore:async()=>({saved:true})}}, {gameId:testCase.gameId,data:testCase.data});
    const response=await page.goto(base+testCase.path,{waitUntil:"domcontentloaded",timeout:30000});
    try{if(!response||response.status()!==200)throw new Error("page did not return HTTP 200");if(testCase.importDirect)await page.evaluate(d=>window.importSaveState(d),testCase.data);await page.waitForFunction(testCase.check,null,{timeout:6000});console.log("PASS cloud save restore: "+testCase.name+" restores puzzle state")}
    catch(error){const diagnostic=await page.evaluate(()=>({bridgeStatus:document.querySelector(".af-account-bridge-status")?.textContent,scoreLabel:document.querySelector("#scoreLabel")?.textContent,stateLabel:document.querySelector("#stateLabel")?.textContent,active:typeof window.isGameActive==="function"?window.isGameActive():null,gameOver:typeof window.isGameOver==="function"?window.isGameOver():null,importType:typeof window.importSaveState}));console.error("FAIL cloud save restore: "+testCase.name+": "+(error?.message||String(error))+" | diagnostic="+JSON.stringify(diagnostic));failed=true}
    finally{await page.close()}
  }

  // Verify cloud resume for Hexa Havoc, Bubble Pop, and Rift Wardens.
  const arcadeRestoreCases = [
    { name:"Hexa Havoc", path:"/arcade/hosted/hexa-havoc/index.html", gameId:"cabinet-hexa-havoc", data:{serialized:{cells:Array.from({length:8},(_,y)=>Array.from({length:8},(_,x)=>y===7&&x===0?1:-1)),piece:{col:3,row:1,colors:[0,1,2]},score:70,best:100}}, check:()=>document.querySelector("#score")?.textContent==="70"&&document.querySelector("#best")?.textContent==="100" },
    { name:"Rift Wardens", path:"/arcade/hosted/rift-wardens/index.html", gameId:"cabinet-rift-wardens", data:{serialized:{towers:[{x:4,y:1,type:"burst",cool:0.2}],enemies:[{x:0.5,y:3.5,idx:0,hp:44,max:65,speed:0.8,r:11,reward:11}],shots:[],cash:75,lives:8,wave:3,kills:4,selected:"burst",running:true,spawned:2,waveCount:14,high:4,spawnDelay:500}}, check:()=>document.querySelector("#wave")?.textContent==="3"&&document.querySelector("#cash")?.textContent==="75"&&document.querySelector("#lives")?.textContent==="8" }
  ];
  for(const testCase of arcadeRestoreCases){
    const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
    await page.addInitScript(save=>{window.AshFallArcade={ready:Promise.resolve(),user:{id:"browser-smoke-test"},refreshUser:async()=>{},loadProgress:async gameId=>gameId===save.gameId?save.data:null,saveProgress:async()=>({revision:2}),recordScore:async()=>({saved:true})}}, {gameId:testCase.gameId,data:testCase.data});
    const response=await page.goto(base+testCase.path,{waitUntil:"domcontentloaded",timeout:30000});
    try{if(!response||response.status()!==200)throw new Error("page did not return HTTP 200");if(testCase.importDirect)await page.evaluate(d=>window.importSaveState(d),testCase.data);await page.waitForFunction(testCase.check,null,{timeout:6000});console.log("PASS cloud save restore: "+testCase.name+" restores active game state")}
    catch(error){console.error("FAIL cloud save restore: "+testCase.name+": "+(error?.message||String(error)));failed=true}
    finally{await page.close()}
  }

  // Rewritten engines use versioned native saves. Old puzzle/racing editions have
  // different rules and geometry, so their old fixtures must be rejected, not coerced.
  const nativeRestoreGames=["prism-panic","neon-vector","bubble-pop","candy-crush","balance-stack","stack-tower","doodle-jump","alien-battle","survivor","rusty-sky","slush-rush","car-race","two-cars"];
  for(const id of nativeRestoreGames){
    const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    await page.addInitScript(()=>{window.AshFallArcade={ready:Promise.resolve(),user:{id:"browser-smoke-test"},refreshUser:async()=>{},loadProgress:async()=>null,saveProgress:async()=>({revision:2}),recordScore:async()=>({saved:true})}});
    try{
      const response=await page.goto(base+"/arcade/hosted/"+id+"/index.html",{waitUntil:"domcontentloaded",timeout:15000});
      if(!response?.ok())throw Error("HTTP "+response?.status());
      await page.locator("#restart").click();
      const save=await page.evaluate(()=>window.exportSaveState());
      if(!save||save.schema!==1||save.game!==id)throw Error("native snapshot missing or has the wrong game identity");
      save.score=123;save.best=150;
      await page.locator("#restart").click();
      const result=await page.evaluate(snapshot=>({restored:window.importSaveState(snapshot),rejected:window.importSaveState({...snapshot,game:"different-cabinet"}),score:window.exportSaveState()?.score}),save);
      if(!result.restored||result.rejected!==false||result.score!==123)throw Error("state roundtrip / foreign-game rejection failed");
      console.log("PASS native cloud-save contract: "+id+" restores current state and rejects incompatible snapshots");
    }catch(error){console.error("FAIL native cloud-save contract: "+id+": "+error.message);failed=true;}
    finally{await page.close();}
  }

  // Verify cloud resume for Hexforge Command and Cinder Circuit.
  const campaignRestoreCases = [
    {name:"Hexforge Command",path:"/arcade/hosted/hexforge-command/index.html",gameId:"cabinet-hexforge-command",data:{serialized:{tiles:Array.from({length:63},(_,i)=>({q:i%9,r:Math.floor(i/9),blocked:false,terrain:"plain"})),units:[{id:"p0-1",team:"p",q:0,r:1,hp:55,max:55,atk:18,moved:false,acted:false},{id:"p0-3",team:"p",q:0,r:3,hp:48,max:48,atk:22,moved:true,acted:false},{id:"e8-1",team:"e",q:8,r:1,hp:45,max:55,atk:14,moved:false,acted:false}],selected:{id:"p0-1"},mission:2,playerTurn:true,best:2,notice:"Cloud save restored."}},check:()=>document.querySelector("#mission")?.textContent==="2 / 3"&&document.querySelector("#friends")?.textContent==="2"&&document.querySelector("#message")?.textContent==="Cloud save restored. Your squad is ready."},
    {name:"Cinder Circuit",path:"/arcade/hosted/cinder-circuit/index.html",gameId:"cabinet-cinder-circuit",data:{serialized:{angle:1.5,speed:0.8,lane:0.2,lap:1,time:47,boost:60,oldAngle:1.4,playerLaps:1,best:2000,cars:[{name:"Mauve",color:"#ff5edb",a:1.1,v:1.05,l:-0.4},{name:"Volt",color:"#45d9ff",a:2.2,v:1.12,l:0.25},{name:"Ruckus",color:"#ffb15e",a:3.1,v:1,l:0.65}]}},check:()=>document.querySelector("#lap")?.textContent==="1 / 3"&&document.querySelector("#time")?.textContent==="47s"&&document.querySelector("#overlay")?.hidden===true}
  ];
  for(const testCase of campaignRestoreCases){
    const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
    await page.addInitScript(save=>{window.AshFallArcade={ready:Promise.resolve(),user:{id:"browser-smoke-test"},refreshUser:async()=>{},loadProgress:async gameId=>gameId===save.gameId?save.data:null,saveProgress:async()=>({revision:2}),recordScore:async()=>({saved:true})}}, {gameId:testCase.gameId,data:testCase.data});
    const response=await page.goto(base+testCase.path,{waitUntil:"domcontentloaded",timeout:30000});
    try{if(!response||response.status()!==200)throw new Error("page did not return HTTP 200");if(testCase.importDirect)await page.evaluate(d=>window.importSaveState(d),testCase.data);await page.waitForFunction(testCase.check,null,{timeout:6000});console.log("PASS cloud save restore: "+testCase.name+" restores campaign/racing state")}
    catch(error){console.error("FAIL cloud save restore: "+testCase.name+": "+(error?.message||String(error)));failed=true}
    finally{await page.close()}
  }

  // Verify cloud resume for Rusty Sky, Blockfall, and Endless Runner.
  const runnerRestoreCases = [
    {name:"Blockfall",path:"/arcade/hosted/blockfall/index.html",gameId:"cabinet-blockfall",data:{serialized:{board:Array.from({length:20},()=>Array(10).fill(0)),currentPiece:{type:"T",rotation:0,x:3,y:4},nextPiece:{type:"I",rotation:0,x:3,y:-1},isPaused:false,started:true,score:240,linesCleared:4,level:1,dropInterval:800,isWin:false,elapsedSinceDrop:100}},check:()=>document.querySelector("#score-val")?.textContent==="240"&&document.querySelector("#lines-val")?.textContent==="4"&&document.querySelector("#status-banner")?.style.display==="none"},
  ];
  for(const testCase of runnerRestoreCases){
    const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
    await page.addInitScript(save=>{window.AshFallArcade={ready:Promise.resolve(),user:{id:"browser-smoke-test"},refreshUser:async()=>{},loadProgress:async gameId=>gameId===save.gameId?save.data:null,saveProgress:async()=>({revision:2}),recordScore:async()=>({saved:true})}}, {gameId:testCase.gameId,data:testCase.data});
    const response=await page.goto(base+testCase.path,{waitUntil:"domcontentloaded",timeout:30000});
    try{if(!response||response.status()!==200)throw new Error("page did not return HTTP 200");if(testCase.importDirect)await page.evaluate(d=>window.importSaveState(d),testCase.data);await page.waitForFunction(testCase.check,null,{timeout:6000});console.log("PASS cloud save restore: "+testCase.name+" restores active game state")}
    catch(error){console.error("FAIL cloud save restore: "+testCase.name+": "+(error?.message||String(error)));failed=true}
    finally{await page.close()}
  }

  // Verify cloud resume for Candy Crush, Bubble Barrage, and Car Race.
  const matchRestoreCases = [
    {name:"Bubble Barrage",path:"/arcade/hosted/bubble-barrage/index.html",gameId:"cabinet-bubble-barrage",data:{serialized:{grid:[{row:0,col:0,color:"#ff5edb",alive:true},{row:0,col:1,color:"#ff5edb",alive:true},{row:0,col:2,color:"#ff5edb",alive:true}],score:120,shots:4,aimOn:true,shooter:"#a8ff48",best:150,pointer:{x:320,y:150}}},check:()=>document.querySelector("#score")?.textContent==="120"&&document.querySelector("#shots")?.textContent==="4"&&document.querySelector("#best")?.textContent==="150"},
  ];
  for(const testCase of matchRestoreCases){
    const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
    await page.addInitScript(save=>{window.AshFallArcade={ready:Promise.resolve(),user:{id:"browser-smoke-test"},refreshUser:async()=>{},loadProgress:async gameId=>gameId===save.gameId?save.data:null,saveProgress:async()=>({revision:2}),recordScore:async()=>({saved:true})}}, {gameId:testCase.gameId,data:testCase.data});
    const response=await page.goto(base+testCase.path,{waitUntil:"domcontentloaded",timeout:30000});
    try{if(!response||response.status()!==200)throw new Error("page did not return HTTP 200");if(testCase.importDirect)await page.evaluate(d=>window.importSaveState(d),testCase.data);await page.waitForFunction(testCase.check,null,{timeout:6000});console.log("PASS cloud save restore: "+testCase.name+" restores match/racing state")}
    catch(error){console.error("FAIL cloud save restore: "+testCase.name+": "+(error?.message||String(error)));failed=true}
    finally{await page.close()}
  }

  // Verify cloud resume for Slush Rush and Tether Tangle.
  const windingRestoreCases = [    {name:"Slush Rush Original",path:"/arcade/hosted/slush-rush-original/index.html",gameId:"cabinet-slush-rush-original",data:{serialized:{player:{x:480,y:470,dx:0,jump:0},hazards:[{x:300,y:120,size:24,type:"tree",passed:false}],distance:1234,best:800,near:2,speed:5.9,spawnDelay:400,particles:[],tilt:0}},check:()=>Number.parseInt(document.querySelector("#distance")?.textContent)>=1234&&document.querySelector("#best")?.textContent==="800 m"&&document.querySelector("#overlay")?.hidden===true},
    {name:"Tether Tangle",path:"/arcade/hosted/tether-tangle/index.html",gameId:"cabinet-tether-tangle",data:{serialized:{level:1,anchor:{x:750,y:65},ball:{x:720,y:180,vx:12,vy:5,r:16},goal:{x:520,y:458,r:29},stars:[{x:730,y:270,taken:true},{x:630,y:345,taken:false}],rope:false,score:1,collectedThis:1,best:2,elapsed:3.2}},check:()=>document.querySelector("#level")?.textContent==="2 / 5"&&document.querySelector("#stars")?.textContent==="1 / 2"&&document.querySelector("#overlay")?.hidden===true}
  ];
  for(const testCase of windingRestoreCases){
    const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
    await page.addInitScript(save=>{window.AshFallArcade={ready:Promise.resolve(),user:{id:"browser-smoke-test"},refreshUser:async()=>{},loadProgress:async gameId=>gameId===save.gameId?save.data:null,saveProgress:async()=>({revision:2}),recordScore:async()=>({saved:true})}}, {gameId:testCase.gameId,data:testCase.data});
    const response=await page.goto(base+testCase.path,{waitUntil:"domcontentloaded",timeout:30000});
    try{if(!response||response.status()!==200)throw new Error("page did not return HTTP 200");if(testCase.importDirect)await page.evaluate(d=>window.importSaveState(d),testCase.data);await page.waitForFunction(testCase.check,null,{timeout:6000});console.log("PASS cloud save restore: "+testCase.name+" restores winding-run state")}
    catch(error){const diagnostics=null;console.error("FAIL cloud save restore: "+testCase.name+": "+(error?.message||String(error))+(diagnostics?" | diagnostics="+JSON.stringify(diagnostics):""));failed=true}
    finally{await page.close()}
  }

  // Audit every account-bridge manifest entry for a matching hosted page and bridge config.
  const manifestPage = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const manifestResponse = await manifestPage.goto(base + "/arcade/hosted/account-bridge-manifest.json", { waitUntil: "domcontentloaded", timeout: 30000 });
  if (!manifestResponse || manifestResponse.status() !== 200) {
    console.error("FAIL account bridge manifest: could not fetch manifest");
    failed = true;
  } else {
    const manifest = await manifestResponse.json();
    const bridgeEntries = Array.isArray(manifest.games) ? manifest.games : [];
    const manifestProblems = [];
    for (const game of bridgeEntries) {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
      try {
        const response = await page.goto(base + game.path, { waitUntil: "commit", timeout: 15000 });
        if (!response || response.status() !== 200) manifestProblems.push(game.gameId + ": page not reachable");
        const script = page.locator('script[src*="arcade-account-bridge.js"]');
        await script.first().waitFor({ state: "attached", timeout: 10000 }).catch(() => {});
        if (await script.count() !== 1) manifestProblems.push(game.gameId + ": expected exactly one account bridge script");
        else {
          const config = await script.evaluate(el => ({ gameId: el.dataset.gameId, scoreMode: el.dataset.scoreMode || "score" }));
          if (config.gameId !== game.gameId) manifestProblems.push(game.gameId + ": script game ID does not match manifest");
          if (!["score", "completion", "moves", "wave"].includes(config.scoreMode)) manifestProblems.push(game.gameId + ": unsupported score mode " + config.scoreMode);
        }
        const reports = page.locator(".af-report");
        await reports.waitFor({ state: "attached", timeout: 4000 }).catch(() => {});
        if (await reports.count() !== 1) manifestProblems.push(game.gameId + ": expected exactly one issue-report link");
      } catch (error) {
        manifestProblems.push(game.gameId + ": " + (error?.message || String(error)));
      } finally {
        await page.close();
      }
    }
    if (manifestProblems.length) {
      console.error("FAIL account bridge manifest audit: " + manifestProblems.slice(0, 15).join(" | "));
      failed = true;
    } else {
      console.log("PASS account bridge manifest: " + bridgeEntries.length + " games have matching page config and one issue-report link");
    }
  }

  await manifestPage.close();

  // Crawl every playable cabinet linked by the catalog. This catches dead routes and
  // page-start exceptions before the owner has to manually test the entire collection.
  const catalogPage = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const catalogResponse = await catalogPage.goto(base + "/chaos-cartridge.html", { waitUntil: "domcontentloaded", timeout: 30000 });
  if (!catalogResponse || catalogResponse.status() !== 200) {
    console.error("FAIL catalog crawl: Chaos Cartridge did not return HTTP 200");
    failed = true;
  } else {
    const cards = catalogPage.locator("#game-shelf .cartridge-shelf > .cartridge-cabinet");
    const catalogCardCount = await cards.count();
    if (catalogCardCount !== arcadeCatalog.games.length) {
      console.error("FAIL catalog count: expected " + arcadeCatalog.games.length + " catalog cards, found " + catalogCardCount);
      failed = true;
    } else {
      console.log("PASS catalog count: manifest and single Chaos Cartridge directory agree");
    }
    const catalogRoutes = await cards.locator('a.button-primary[href^="/arcade/hosted/"]').evaluateAll(links => [...new Set(links.map(link => link.getAttribute("href")))]);
    const featuredVisible = await catalogPage.locator("#game-shelf .cartridge-shelf > .cartridge-cabinet:visible").count();
    const expectedFeatured = arcadeCatalog.games.filter(g => g.collection === "games").length;
    if (featuredVisible !== expectedFeatured) {
      console.error("FAIL featured shelf: expected " + expectedFeatured + " games visible, found " + featuredVisible);
      failed = true;
    } else {
      console.log("PASS featured shelf: all " + featuredVisible + " main-collection games visible");
    }
    const localHostedRoutes = listHostedHtml();
    const routes = [...new Set([...catalogRoutes, ...localHostedRoutes,...arcadeCatalog.games.filter(g=>g.route.startsWith("/")).map(g=>g.route)])].filter(route=>/\.html?(?:[?#]|$)/i.test(route));
    console.log(`INFO arcade crawl: checking ${routes.length} locally hosted game routes`);
    const routeFailures = [];
    for (const route of routes) {
      const errors = [];
      const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
      page.on("pageerror", error => errors.push(error.stack || error.message));
      if (route.includes("/hextris/")) {
        await page.addInitScript(() => {
          window.__routeErrorDetails = [];
          window.addEventListener("error", event => window.__routeErrorDetails.push({
            message: event.message, filename: event.filename, lineno: event.lineno, colno: event.colno,
            stack: event.error && event.error.stack
          }));
        });
      }
      try {
        let response;
        try {
          response = await page.goto(base + route, { waitUntil: "domcontentloaded", timeout: 20000 });
        } catch (error) {
          if (error.name !== "TimeoutError") throw error;
          console.warn(`RETRY arcade navigation after timeout: ${route}`);
          response = await page.goto(base + route, { waitUntil: "domcontentloaded", timeout: 20000 });
        }
        if (!response || response.status() !== 200) routeFailures.push(`${route}: HTTP ${response?.status() ?? "no response"}`);
        else if (!(await page.title()).trim()) routeFailures.push(`${route}: missing document title`);
        await page.waitForTimeout(100);
        const bridgeScriptCount = await page.locator('script[src*="arcade-account-bridge.js"]').count();
        if (bridgeScriptCount) {
          const nav = page.locator(".af-arcade-nav");
          if (!(await nav.count()) || !(await nav.isVisible())) {
            routeFailures.push(`${route}: account-bridged game is missing the Ash-Fall navigation shell`);
          } else {
            const links = await nav.locator("a").evaluateAll(nodes => nodes.map(node => node.getAttribute("href")));
            if (!links.includes("/chaos-cartridge.html") || !links.includes("/arcade/arcade-license-guide.html")) {
              routeFailures.push(`${route}: Ash-Fall navigation shell is missing arcade or license navigation links`);
            }
          }
        }
        if (route.includes("/hextris/")) {
          const details = await page.evaluate(() => window.__routeErrorDetails || []);
          if (details.length) routeFailures.push(`${route}: error details ${JSON.stringify(details)}`);
        }
        if (errors.length) routeFailures.push(`${route}: ${errors.join(" | ")}`);
      } catch (error) {
        routeFailures.push(`${route}: ${error.message}`);
      } finally {
        await page.close();
      }
    }
    if (routeFailures.length) {
      console.error("FAIL arcade route crawl:\n" + routeFailures.join("\n"));
      failed = true;
    } else {
      console.log(`PASS arcade route crawl: all ${routes.length} local game pages returned HTTP 200 with titles and no uncaught browser exceptions`);
    }
  }
  await catalogPage.close();
} finally {
  await browser.close();
}
if (failed) process.exit(1);
