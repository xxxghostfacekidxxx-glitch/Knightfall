// Build-time only: spin up a local static server for public/ and save the
// exact cabinet compositions from the original Knightfall canvas renderer.
import assert from "node:assert/strict";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import {resolve} from "node:path";
import {chromium} from "playwright";

const base=process.env.ARCADE_COVER_BASE||"http://127.0.0.1:8765";
const output=resolve("public/assets/knightfall/cabinet-covers");
const renderer=await readFile(new URL("./knightfall-arcade-cover-renderer.mjs",import.meta.url),"utf8");
const ids=[...renderer.matchAll(/^\s*'([a-z0-9-]+)':\['[a-z0-9-]+','[a-z0-9-]+'\]/gm)].map(x=>x[1]);
assert.equal(new Set(ids).size,16);
const browser=await chromium.launch({headless:true,...(process.env.ARCADE_CHROMIUM_PATH?{executablePath:process.env.ARCADE_CHROMIUM_PATH,args:["--no-sandbox"]}:{})});
try{
 const context=await browser.newContext({serviceWorkers:"block"});
 const page=await context.newPage();
 await page.route("**/knightfall-arcade-covers.js*",req=>req.fulfill({status:200,contentType:"text/javascript",body:renderer}));
 await page.route(/^https?:\/\//,req=>new URL(req.request().url()).origin===new URL(base).origin?req.fallback():req.abort());
 await page.goto(base+"/chaos-cartridge.html",{waitUntil:"load"});
 await page.waitForFunction(count=>document.querySelectorAll("#game-shelf canvas.kf-arcade-cover").length===count,ids.length);
 const art=await page.evaluate(()=>[...document.querySelectorAll("#game-shelf canvas.kf-arcade-cover")].map(canvas=>({
  id:canvas.closest("[data-game-id]").dataset.gameId,
  width:canvas.width,height:canvas.height,webp:canvas.toDataURL("image/webp",.85)
 })));
 assert.deepEqual(art.map(a=>a.id).sort(),[...ids].sort());
 await mkdir(output,{recursive:true});
 for(const a of art){
  assert.equal(a.width,352);assert.equal(a.height,148);
  assert.match(a.webp,/^data:image\/webp;base64,/);
  const data=Buffer.from(a.webp.split(",")[1],"base64");
  assert.ok(data.length>=1000&&data.length<=20*1024,a.id+" is missing or over budget");
  await writeFile(resolve(output,a.id+".webp"),data);
 }
 console.log("Exported",art.length,"Knightfall cabinet covers.");
}finally{await browser.close()}
