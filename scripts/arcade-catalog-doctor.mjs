#!/usr/bin/env node
// Dependency-free static arcade catalog validator. External games are reported, never treated as hosted.
import {readFile,stat,writeFile} from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve('public');
const catalog=JSON.parse(await readFile(path.join(root,'arcade/catalog.json'),'utf8'));
const errors=[],warnings=[],entries=[],ids=new Set(),routes=new Map();
for(const [i,g] of catalog.games.entries()){
 const id=String(g.id||''),route=String(g.route||'');
 if(!id||ids.has(id))errors.push('Duplicate/missing game id: '+id+' at '+i);
 ids.add(id);
 if(!g.title||!g.genre)errors.push(id+': missing title or genre');
 if(g.title && String(g.title).trim().length<3)errors.push(id+': cabinet title is too short to identify');
 if(!g.description || String(g.description).trim().length<12)errors.push(id+': missing useful cabinet description');
 if(route.startsWith('https://')){
   let url;try{url=new URL(route)}catch{errors.push(id+': invalid external URL');continue}
   if(routes.has(url.href))errors.push(id+': duplicate external launch URL with '+routes.get(url.href));
   else routes.set(url.href,id);
   if(url.protocol!=='https:')errors.push(id+': external URL not HTTPS');
   if(g.collection!=='external')warnings.push(id+': remote game not marked external');
   entries.push({id,route,status:'external-unverified'});continue;
 }
 if(!route.startsWith('/')||route.startsWith('//')||route.includes('\\')||route.includes('?')&&route.split('?')[0]==='') {errors.push(id+': unsafe/nonabsolute local route '+route);continue}
 let url;try{url=new URL(route,'https://ash-fall.com')}catch{errors.push(id+': invalid route');continue}
 let decoded;try{decoded=decodeURIComponent(url.pathname)}catch{errors.push(id+': malformed percent encoding');continue}
 if(decoded.includes('\\')||decoded.includes('\0')){errors.push(id+': unsafe decoded route');continue}
 const target=path.resolve(root,'.'+decoded);
 if(!target.startsWith(root+path.sep)){errors.push(id+': route escapes public directory');continue}
 const launch=url.pathname+url.search+url.hash;
 if(routes.has(launch))errors.push(id+': duplicate launch URL with '+routes.get(launch));
 else routes.set(launch,id);
 try{const s=await stat(target);if(!s.isFile())errors.push(id+': not a file '+decoded);else if(s.size===0)errors.push(id+': empty file '+decoded);else if(!/\.html?$/i.test(decoded))warnings.push(id+': launch is not HTML')}
 catch{errors.push(id+': missing '+decoded)}
 entries.push({id,route,status:'local'});
}
// The deployed shelf has independent static markup; catch drift before publication.
const shelf=await readFile(path.join(root,'chaos-cartridge.html'),'utf8');
const unescapeHtml=value=>value.replace(/&(amp|lt|gt|quot|apos|#39|#x27|#34);/gi,(_,key)=>({
 amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",'#39':"'",'#x27':"'",'#34':'"'
})[key.toLowerCase()]);
const shelfCards=new Map(),shelfLaunches=new Map();
for(const [,attributes,body] of shelf.matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/g)){
 const id=attributes.match(/\bdata-game-id="([^"]+)"/)?.[1];
 if(!id)continue;
 if(shelfCards.has(id))errors.push(id+': duplicate rendered cabinet');
 const title=unescapeHtml(body.match(/<h3>([^<]*)<\/h3>/)?.[1]??'');
 const description=unescapeHtml(body.match(/<p>([^<]*)<\/p>/)?.[1]??'');
 const launches=[...body.matchAll(/<a\b([^>]*)>/g)].flatMap(([,attrs])=>{
  const classes=attrs.match(/\bclass="([^"]*)"/)?.[1].split(/\s+/)??[];
  const href=attrs.match(/\bhref="([^"]*)"/)?.[1];
  return classes.includes('button-primary')&&href?[unescapeHtml(href)]:[];
 });
 if(launches.length!==1)errors.push(id+': rendered cabinet must have exactly one Play link');
 for(const launch of launches){
  if(shelfLaunches.has(launch))errors.push(id+': duplicate rendered Play link with '+shelfLaunches.get(launch));
  else shelfLaunches.set(launch,id);
 }
 if(!ids.has(id))errors.push(id+': rendered cabinet has no catalog entry');
 shelfCards.set(id,{title,description,launch:launches[0]});
}
for(const game of catalog.games){
 const card=shelfCards.get(game.id);
 if(!card){errors.push(game.id+': catalog entry missing from rendered shelf');continue}
 if(card.title!==game.title||card.description!==game.description)errors.push(game.id+': rendered cabinet label or description differs from catalog');
 if(card.launch!==game.route)errors.push(game.id+': rendered cabinet Play link differs from catalog');
}
const report={checked:catalog.games.length,renderedCabinets:shelfCards.size,local:entries.filter(x=>x.status==='local').length,externalUnverified:entries.filter(x=>x.status==='external-unverified').length,errors,warnings};
console.log(JSON.stringify(report,null,2));
if(process.argv.includes('--report'))await writeFile('arcade-catalog-doctor-report.json',JSON.stringify(report,null,2)+'\n');
if(errors.length)process.exitCode=1;
