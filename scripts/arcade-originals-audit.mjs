import { readFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { Script } from "node:vm";
import { spawnSync } from "node:child_process";
const root=resolve("public");
const catalog=readFileSync(join(root,"chaos-cartridge.html"),"utf8");
const manifest=JSON.parse(readFileSync(join(root,"arcade/original-creations.json"),"utf8"));
const errors=[],seen=new Set();
const catalogLinks=[...catalog.matchAll(/href="(\/arcade\/(?:hosted\/[^"]+\/index\.html|cinder-sequence\.html))"/g)].map(m=>m[1]);
if(!Array.isArray(manifest.games))throw Error("Original creations manifest missing games array");
const catalogCards=[...catalog.matchAll(/<article\b[^>]*class="cartridge-cabinet arcade-flat-card"[^>]*>[\s\S]*?<\/article>/g)];
const fullCatalog=JSON.parse(readFileSync(join(root,"arcade/catalog.json"),"utf8"));
if(catalogCards.length!==fullCatalog.games.length)errors.push("Catalog/manifest count mismatch");
// Consolidation intentionally reduces totals; validate each listed game below.
if(!manifest.games.length)errors.push("Original archive is empty");
for(const game of manifest.games){
 if(!/^[a-z0-9-]+$/.test(game.id)||seen.has(game.id)){errors.push("Invalid or duplicate game id: "+game.id);continue}
 seen.add(game.id);
 const localTable=game.id==="cinder-sequence"&&game.score_mode==="local-table";
 const expected=localTable?"/arcade/cinder-sequence.html":"/arcade/hosted/"+game.id+"/index.html";
 if(game.engine!==expected)errors.push(game.id+": engine path mismatch");
 const archived=/^archived\b/i.test(game.status||"");
 if(!archived&&!catalog.includes('href="'+expected+'"'))errors.push(game.id+": missing catalog play link");
 if(archived&&catalog.includes('href="'+expected+'"'))errors.push(game.id+": archived game still publicly listed");
 const local=[game.engine,...(game.assets||[]).map(a=>a.path)];
 for(const url of local){
  if(typeof url!=="string"||!url.startsWith("/")||url.includes("..")||!existsSync(join(root,url.slice(1))))errors.push(game.id+": missing or unsafe asset "+url);
 }
 const htmlPath=join(root,game.engine.slice(1));
 if(existsSync(htmlPath)){
  const html=readFileSync(htmlPath,"utf8");
  if(localTable){
   if(!html.includes('data-score-mode="local-table"')||!html.includes('state.scores')||!html.includes('state.winner')||!existsSync(join(root,"arcade/cinder-sequences.mjs")))errors.push(game.id+": incomplete local table result contract");
  }else if(!html.includes('src="/arcade-save.js"')&&!html.includes('src="/arcade/hosted/arcade-account-bridge.js"'))errors.push(game.id+": missing shared score bridge");
  // Standalone ES-module games can submit scores in their own local script rather than inline HTML.
  const localScripts=[...html.matchAll(/<script[^>]*src="\.\/([a-z0-9_-]+\.js)(?:\?[^"]*)?"/gi)].map(m=>m[1]);
  const moduleScore=localScripts.some(src=>{
   const disk=join(root,"arcade/hosted",game.id,src);
   return disk.startsWith(join(root,"arcade/hosted",game.id)+"/")&&existsSync(disk)&&readFileSync(disk,"utf8").includes("recordScore(");
  });
  if(!localTable&&!html.includes("recordScore(")&&!moduleScore&&!html.includes('src="/arcade/hosted/arcade-account-bridge.js"')&&!html.includes('src="/arcade/hosted/ashfall-mini-games.js"'))errors.push(game.id+": missing score submission");
  for(const m of html.matchAll(/(?:src|href)="(\.\/sprites\/[a-zA-Z0-9._\/-]+)"/g)){
   if(!existsSync(join(root,"arcade/hosted",game.id,m[1])))errors.push(game.id+": broken sprite reference "+m[1]);
  }
  const scripts=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(m=>m[2].trim());
  for(let index=0;index<scripts.length;index++){
   try{
    if(/\btype=["']module["']/i.test(scripts[index][1])){
     const check=spawnSync(process.execPath,["--input-type=module","--check"],{input:scripts[index][2],encoding:"utf8"});
     if(check.status!==0)throw Error(check.stderr||"Module syntax check failed");
    }else new Script(scripts[index][2],{filename:game.id+"-inline-"+index+".js"});
   }catch(error){errors.push(game.id+": invalid inline JavaScript: "+error.message)}
  }
 }
 for(const asset of game.assets||[]){
  if(asset.path!=="/arcade/hosted/"+game.id+"/sprites/"+asset.name)errors.push(game.id+": sprite path mismatch: "+asset.name);
 }
}
for(const url of catalogLinks)if(!existsSync(join(root,url.slice(1))))errors.push("Catalog links to missing game: "+url);
for(const game of manifest.games){
 const link=game.id==='cinder-sequence'&&game.score_mode==='local-table'?'/arcade/cinder-sequence.html':'/arcade/hosted/'+game.id+'/index.html';
 const count=catalogLinks.filter(x=>x===link).length;
 const expectedCount=/^archived\b/i.test(game.status||"")?0:1;
 if(count!==expectedCount)errors.push(game.id+": expected "+expectedCount+" catalog links, found "+count);
}
if(errors.length){console.error(errors.join("\n"));process.exitCode=1}
else console.log("Original creations validated: "+seen.size+" games, "+manifest.games.reduce((n,g)=>n+(g.assets||[]).length,0)+" sprites");
