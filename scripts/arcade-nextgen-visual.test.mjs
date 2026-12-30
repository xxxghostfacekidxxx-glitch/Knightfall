import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {Script} from "node:vm";
const read=p=>readFileSync(p,"utf8");
const base="public/arcade/hosted/";
test("NextGen engine parses and provides accessible, inexpensive effects",()=>{
 const js=read("public/arcade/nextgen.js"),css=read("public/arcade/nextgen.css");
 assert.doesNotThrow(()=>new Script(js));
 assert.match(js,/requestAnimationFrame\(frame\)/);
 assert.match(js,/pointerdown/);
 assert.match(js,/setEnabled/);
 assert.match(css,/prefers-reduced-motion:reduce/);
 assert.match(css,/#af-vfx-canvas\{[^}]*pointer-events:none/);
 assert.match(js,/!enabled\|\|!!motion\?\.matches/);
});
test("all original game pages use one versioned visual layer without losing game logic",()=>{
 const originals=JSON.parse(read("public/arcade/original-creations.json")).games;
 const unique=new Set();
 assert.ok(originals.length>=90);
 for(const game of originals){
  const path="public"+game.engine;
  assert.ok(!unique.has(path),"duplicate "+path);unique.add(path);
  const html=read(path);
  if(game.id==="hex-and-whisk"){
   assert.match(html,/data-kf-standalone-art="hex-and-whisk"/,path);
   const cssVersion=html.match(/href="\.\/game\.css\?v=(\d+)"/)?.[1];
   const jsVersion=html.match(/src="\.\/game\.js\?v=(\d+)"/)?.[1];
   assert.ok(cssVersion,"Kitchen stylesheet must be versioned: "+path);
   assert.equal(cssVersion,jsVersion,"Standalone CSS and JS must share the same cache revision");
   assert.match(read("public/arcade/hosted/hex-and-whisk/game.css"),/prefers-reduced-motion:reduce/,"Standalone animated art must honor reduced-motion preferences");
  }else if(game.id==="cinder-sequence"){
   // This card game deliberately uses its own deck renderer; do not stack canvas effects.
   const css=html.match(/href="\/card-deck-skins\.css\?v=([^"]+)"/)?.[1];
   const js=html.match(/src="\/card-deck-skins\.js\?v=([^"]+)"/)?.[1];
   assert.ok(css,"Versioned deck skin must exist");assert.equal(css,js);
   const deckCssPath=existsSync("theme-engine/src/compat/knightfall-public/card-deck-skins.css")?"theme-engine/src/compat/knightfall-public/card-deck-skins.css":"public/card-deck-skins.css";
   assert.match(read(deckCssPath),/prefers-reduced-motion:reduce/);
   assert.doesNotMatch(html,/\/arcade\/nextgen\.(?:css|js)/);
  }else{
   assert.match(html,/<link rel="stylesheet" href="\/arcade\/nextgen\.css\?v=20261102-1">/,path);
   assert.match(html,/<script src="\/arcade\/nextgen\.js\?v=20261102-1" defer><\/script>/,path);
  }
  assert.ok(/<title\b/i.test(html),path);
 }
 assert.ok(unique.size>=90);
});
test("cartridge and classic arcade hubs receive matching visual styles",()=>{
 for(const path of ["public/arcade-games.html","public/arcade-originals.html"]){
  const html=read(path);assert.match(html,/\/arcade\/nextgen\.css\?v=20261102-1/);assert.match(html,/\/arcade\/nextgen\.js\?v=20261102-1/)
 }
 const directory=read("public/chaos-cartridge.html"),loader=read("public/arcade-catalog.js");
 assert.match(directory,/arcade-catalog\.js/);
 assert.match(loader,/\/arcade\/nextgen\.css\?v=20261102-1/);
 assert.match(loader,/\/arcade\/nextgen\.js\?v=20261102-1/);
});
