#!/usr/bin/env node
// Evidence-oriented provenance inventory. A clean scan never proves authorship.
import {readFile,readdir,mkdir,writeFile} from "node:fs/promises";
import {resolve,relative,join,extname} from "node:path";
import {createHash} from "node:crypto";
const root=resolve("public"),manifest=JSON.parse(await readFile(join(root,"arcade/original-creations.json"),"utf8"));
const report=process.argv.includes("--report"),strict=process.argv.includes("--strict");
const evidence=[];
const mediaHashes=new Map();
const runtimeDependencies=[];
const knownHost=/github\.com|gitlab\.com|itch\.io|cdnjs|unpkg|jsdelivr|fonts\.googleapis|opengameart|kenney\.nl|craftpix|freepik|flaticon|pixabay|unsplash|creativecommons|license|copyright|attribution|third.party|upstream|source.code/i;
const suspect=/\b(?:SkiFree|Doodle Jump|Candy Crush|Crossy Road|Tetris|Pac.Man|Space Invaders|Mario|Flappy Bird|Breakout)\b/i;
const media=new Set([".png",".jpg",".jpeg",".gif",".webp",".svg",".mp3",".ogg",".wav",".woff",".woff2",".ttf",".otf"]);
async function walk(dir,files=[]){for(const e of await readdir(dir,{withFileTypes:true})){const p=join(dir,e.name);if(e.isDirectory())await walk(p,files);else if(e.isFile())files.push(p)}return files}
for(const game of manifest.games){
 const standalone=game.id==="cinder-sequence"&&game.engine==="/arcade/cinder-sequence.html"&&game.score_mode==="local-table";
 // A standalone table has two explicit owned source files, not a hosted directory.
 // Include its shared deck styling dependencies in the scan; do not imply clearance.
 const files=standalone?[game.engine,"/arcade/cinder-sequences.mjs","/card-deck-skins.css","/card-deck-skins.js"].map(x=>join(root,x.slice(1))):await walk(join(root,"arcade/hosted",game.id));
 const flags=[],sources=[];
 for(const file of files){
  const rel=relative(root,file).replaceAll("\\","/"),ext=extname(file).toLowerCase();
  if(media.has(ext)){
   sources.push(rel);
   const hash=createHash("sha256").update(await readFile(file)).digest("hex");
   if(!mediaHashes.has(hash))mediaHashes.set(hash,[]);
   mediaHashes.get(hash).push(rel);
  }
  if(![".html",".js",".mjs",".css",".svg",".md",".txt",".json"].includes(ext))continue;
  const content=await readFile(file,"utf8");
  const links=[...content.matchAll(/https?:\/\/[^\s"'<>\\)]+/g)].map(m=>m[0]).filter(u=>knownHost.test(u));
  if(links.length)flags.push({file:rel,type:"source-or-license-reference",samples:[...new Set(links)].slice(0,8)});
  if(ext===".html"){
   const remote=[...content.matchAll(/<(?:script|link|img|audio|video|source)\b[^>]*(?:src|href)\s*=\s*["'](https?:\/\/[^"']+)["']/gi)].map(m=>m[1]);
   for(const url of remote)runtimeDependencies.push({game:game.id,file:rel,url});
  }
  if(suspect.test(content))flags.push({file:rel,type:"possible-third-party-game-name",note:"Name similarity is not proof of copied code"});
  if(/(?:©|copyright|licensed under|SPDX-License-Identifier|based on|adapted from|forked from)/i.test(content))flags.push({file:rel,type:"copyright-or-derivation-marker"});
 }
 const notices=files.filter(f=>/(?:^|\/)(?:LICENSE|LICENCE|NOTICE|COPYING|SOURCE|CREDITS|ATTRIBUTION|AUTHORS)(?:[-_.][^/]*)?$/i.test(f)||/(?:^|\/)(?:licenses?|licences?)\/[^/]+\.(?:txt|md|html)$/i.test(f)).map(f=>relative(root,f).replaceAll("\\","/"));
 evidence.push({id:game.id,engine:game.engine,files:files.length,media:sources.length,notices,flags,review:"unverified",conclusion:"No ownership or license clearance established by automated scanning"});
}
const catalog=await readFile(join(root,"chaos-cartridge.html"),"utf8");
const external=[...catalog.matchAll(/<a[^>]+href="(https?:\/\/[^"]+)"[^>]*>/g)].map(m=>m[1]);
const duplicateMedia=[...mediaHashes.entries()].filter(([,files])=>files.length>1).map(([sha256,files])=>({sha256,files}));
const statusCounts={};
const priorityReview=[];
for(const game of manifest.games){
 const status=String(game.status||"unspecified");
 statusCounts[status]=(statusCounts[status]||0)+1;
 if(/rebrand|emblem|provenance|cataloged/i.test(status))priorityReview.push({id:game.id,status,reason:"Rebranding or catalog registration is not evidence of independently authored code"});
}

const missingNotices=evidence.filter(e=>e.notices.length===0).map(e=>e.id);
const output={schema:4,missingNotices,statusCounts,priorityReview,duplicateMedia,runtimeDependencies,generatedAt:new Date().toISOString(),games:evidence.length,flaggedGames:evidence.filter(e=>e.flags.length).length,unverifiedGames:evidence.length,externalCatalogLinks:[...new Set(external)],disclaimer:"Static inspection only. Originality requires author/source history, asset provenance, license review, and independent gameplay QA.",entries:evidence};
if(report){await mkdir(resolve("artifacts"),{recursive:true});await writeFile(resolve("artifacts/arcade-provenance.json"),JSON.stringify(output,null,2)+"\n")}
console.log("Arcade provenance inventory:",output.games,"games;",output.flaggedGames,"flagged for review;",output.unverifiedGames,"not independently cleared;",duplicateMedia.length,"duplicate asset groups;",runtimeDependencies.length,"external runtime assets;",priorityReview.length,"priority provenance reviews");
for(const e of evidence.filter(e=>e.flags.length))console.log("REVIEW",e.id,e.flags.map(f=>f.type).join(", "));
for(const id of missingNotices)console.log("MISSING NOTICE",id);
if(strict&&(missingNotices.length||evidence.some(e=>e.flags.length)))process.exitCode=1;
