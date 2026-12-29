import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,readdirSync} from "node:fs";
import {join} from "node:path";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";

const root=fileURLToPath(new URL("../public/",import.meta.url));
const version=JSON.parse(readFileSync(join(root,"theme-engine-version.json"),"utf8"));
const engineRoot="https://cdn.jsdelivr.net/gh/"+version.repository+"@"+version.commit+"/"+version.sourceDirectory;
const inlineRoot="https://cdn.jsdelivr.net/gh/"+version.repository+"@"+version.inlineCommit+"/"+version.inlineSourceDirectory;
function tracked(file){
 const result=spawnSync("git",["show","HEAD:public/"+file],{encoding:"utf8"});
 if(result.status!==0)throw new Error("Unable to read tracked Theme Engine file "+file+": "+result.stderr);
 return result.stdout;
}

test("all first-party application stylesheets are thin bridges to the pinned Theme Engine",()=>{
 const files=readdirSync(root).filter(file=>file.endsWith(".css")).sort();
 assert.equal(files.length,version.stylesheetCount,"The application stylesheet inventory changed; update the engine import manifest deliberately.");
 for(const file of files){
  const expected="/* Generated Theme Engine bridge. Edit the source in knightfallthemeengine, not this file. */\n@import url(\""+engineRoot+file+"\");\n";
  assert.equal(tracked(file),expected,file+" must contain only its pinned Theme Engine import");
 }
});

test("first-party inline style blocks are extracted and linked from the Theme Engine",()=>{
 let blocks=0;
 for(const page of version.inlinePages){
  const file=page.path.slice("public/".length);
  const html=tracked(file);
  assert.ok(!html.includes("<style"),page.path+" must not retain inline style blocks");
  for(let i=1;i<=page.blocks;i++){
   blocks++;
   const basename=page.path.split("/").pop().replace(".html","");
   const filename=basename+"-inline-"+String(i).padStart(2,"0")+".css";
   const url=inlineRoot+filename;
   assert.ok(html.includes('data-theme-engine-inline="true" href="'+url+'"'),page.path+" is missing "+filename);
   const source=readFileSync(join("theme-engine",version.inlineSourceDirectory,filename),"utf8");
   assert.ok(source.trim().length>0,filename+" must have real engine-owned CSS");
  }
 }
 assert.equal(blocks,version.inlineStylesheetCount);
});

test("the PWA caches same-origin bridges and both pinned Theme Engine revisions",()=>{
 const sw=readFileSync(join(root,"sw.js"),"utf8");
 assert.ok(sw.includes('const THEME_ENGINE_ORIGIN = "https://cdn.jsdelivr.net"'));
 assert.ok(sw.includes("/"+version.repository+"@"+version.commit+"/"+version.sourceDirectory));
 assert.ok(sw.includes("/"+version.repository+"@"+version.inlineCommit+"/"+version.inlineSourceDirectory));
 assert.ok(sw.includes('request.destination === "style"'),"Every local CSS bridge must be cacheable");
 assert.ok(sw.includes("themeEngineAsset"),"Cross-origin Theme Engine imports must be cached on demand");
 assert.ok(sw.includes("...THEME_ENGINE_CORE_FILES"),"Shared engine foundation must be precached");
 assert.ok(sw.includes("...THEME_ENGINE_INLINE_CORE_FILES"),"Login and offline inline styles must be precached");
});
