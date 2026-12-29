import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,readdirSync} from "node:fs";
import {join} from "node:path";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";

const root=fileURLToPath(new URL("../public/",import.meta.url));
const version=JSON.parse(readFileSync(join(root,"theme-engine-version.json"),"utf8"));
const engineRoot="https://cdn.jsdelivr.net/gh/"+version.repository+"@"+version.commit+"/"+version.sourceDirectory;
function tracked(file){
 const result=spawnSync("git",["show","HEAD:public/"+file],{encoding:"utf8"});
 if(result.status!==0)throw new Error("Unable to read tracked stylesheet bridge "+file+": "+result.stderr);
 return result.stdout;
}

test("all first-party application stylesheets are thin bridges to the pinned Theme Engine",()=>{
 const files=readdirSync(root).filter(file=>file.endsWith(".css")).sort();
 assert.equal(files.length,version.stylesheetCount,"The application stylesheet inventory changed; update the engine import manifest deliberately.");
 for(const file of files){
  const expected="/* Generated Theme Engine bridge. Edit the source in knightfallthemeengine, not this file. */\\n@import url(\""+engineRoot+file+"\");\\n";
  assert.equal(tracked(file),expected,file+" must contain only its pinned Theme Engine import");
 }
});

test("the PWA caches same-origin bridge styles and revision-pinned Theme Engine assets",()=>{
 const sw=readFileSync(join(root,"sw.js"),"utf8");
 assert.match(sw,/const THEME_ENGINE_ORIGIN = "https:\/\/cdn\.jsdelivr\.net"/);
 assert.ok(sw.includes("/"+version.repository+"@"+version.commit+"/"+version.sourceDirectory));
 assert.match(sw,/request\.destination === "style"/,"Every local CSS bridge must be cacheable");
 assert.match(sw,/themeEngineAsset/,"Cross-origin Theme Engine imports must be cached on demand");
 assert.match(sw,/\.\.\.THEME_ENGINE_CORE_FILES/,"The essential PWA shell must precache the shared engine foundation");
});
