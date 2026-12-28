import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync, statSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';

const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const read=path=>readFileSync(resolve(root,path),'utf8');
const ids=['lydibug','mini-villain','mini-eddie','minion-mouse','boo-thang','crush','chunky-monkey'];
const base='public/assets/devil-tools/neon-nuisances/';

test('seven featured pet illustrations each have production, idle and portrait assets',()=>{
 assert.equal(ids.length,7);
 for(const id of ids){
  const names=[id+'.svg',id+'-idle.svg','portraits/'+id+'.svg'];
  const illustrations=names.map(n=>read(base+n));
  assert.equal(new Set(illustrations).size,1,id+' asset variants must use a consistent master illustration');
  const svg=illustrations[0];
  assert.ok(statSync(resolve(root,base+names[0])).size>3500,id+' must contain an actual illustrated character');
  assert.match(svg,/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 512 512"/);
  assert.match(svg,new RegExp('<title id="'+id+'-title">'));
  assert.match(svg,new RegExp('<desc id="'+id+'-desc">'));
  assert.match(svg,/<g class="creature"/);
  assert.ok((svg.match(/<path /g)||[]).length>=12,id+' should contain illustrated details');
  assert.match(svg,/<feDropShadow/);
  assert.doesNotMatch(svg,/<script\b|<foreignObject\b|<image\b|data:image\/|https?:\/\/(?!www\.w3\.org\/2000\/svg)/i);
 }
});

test('new featured portraits are linked through existing canonical server paths',()=>{
 const server=read('backend/src/mascot-pets.js');
 assert.match(server,/id\+'-idle\.svg'/);
 assert.match(server,/portraits\/'\+id\+'\.svg'/);
 const evolved=server.match(/const evolvedAsset=id=>[^;]+;/)?.[0]||'';
 assert.match(evolved,/\/evolutions\//);
 const clock=read('public/mascot-care-clock.js');
 const context={window:{}};
 vm.runInNewContext(clock,context);
 const src='/assets/devil-tools/neon-nuisances/';
 for(const id of ids){
  const idle=src+id+'-idle.svg';
  for(const pose of ['bounce','blink','mischief'])assert.equal(context.window.KnightfallPetCare.poseAsset(idle,pose),idle,
   id+' should not show incompatible legacy pose graphics');
 }
 assert.equal(context.window.KnightfallPetCare.poseAsset(src+'kiki-idle.svg','bounce'),src+'kiki-bounce.svg',
  'Untouched species still use existing pose animations');
});

test('featured artwork is cache refreshed in Sanctuary, rooms, member profiles and trials',()=>{
 const checks={
  'public/mascot-pets.js':'20261115-storybook1',
  'public/profile-mascots.js':'20261115-storybook1',
  'public/mascot-room.js':'20261115-storybook1',
  'public/mascot-trials.js':'20261115-storybook1',
  'public/mascot-pets.html':'/mascot-pets.js?v=20261115-starforms1',
  'public/mascot-room.html':'/mascot-room.js?v='+createHash('sha256').update(read('public/mascot-room.js')).digest('hex').slice(0,16),
  'public/mascot-trials.html':'/mascot-trials.js?v=20261115-starforms1',
  'public/profile.html':'/profile-mascots.js?v=20261115-starforms1'
 };
 for(const [path,expected] of Object.entries(checks)){
  const actual=read(path);
  assert.ok(actual.includes(expected),path+' must load refreshed storybook pet art; expected '+expected);
 }
});


test('QT storybook reactions preserve all seven masters and never downgrade evolved forms',()=>{
 const context={window:{}};vm.runInNewContext(read('public/mascot-renderer.js'),context);
 vm.runInNewContext(read('public/mascot-qt-catalog.js'),context);
 const r=context.window.KnightfallSpriteRenderer,cat=context.window.KnightfallQTArtCatalog;
 const manifest=JSON.parse(read(base+'manifest.json'));
 const prefix='/assets/devil-tools/neon-nuisances/';
 for(const id of ids){
  const idle=prefix+id+'-idle.svg',master=read(base+id+'-idle.svg');
  for(const pose of ['blink','bounce','mischief']){
   const path=prefix+id+'-'+pose+'.svg';const xml=read('public'+path);
   assert.equal(r.resolvePose(idle+'?v=1',pose),path+'?v=1');
   const active=manifest.characters.find(c=>c.id===id),lab=cat.characters.find(c=>c.id===id);
   if(active.legacyArt){
    assert.equal(active.legacyArt.variants[pose],path);
    assert.equal(lab.poses[pose],active.variants[pose]);
    assert.equal(r.resolvePose(active.variants.idle,pose),active.variants[pose]);
   }else{assert.equal(lab.poses[pose],path);assert.equal(active.variants[pose],path);}
   assert.match(xml,/viewBox="0 0 512 512"/);assert.match(xml,/<g class="creature"/);
   assert.match(xml,/prefers-reduced-motion: no-preference/);assert.match(xml,/@keyframes/);
   assert.ok(xml.includes(master.match(/<desc[^>]*>[^<]+<\/desc>/)[0]));
   assert.doesNotMatch(xml,/<script\b|<foreignObject\b|<image\b/i);
  }
  const evolved=prefix+'evolutions/'+id+'.svg';assert.equal(r.resolvePose(evolved,'bounce'),evolved);
 }
 for(const id of ['trouble','skunk-riot']){const obsolete=prefix+id+'-idle.svg';assert.equal(r.resolvePose(obsolete,'bounce'),obsolete)}
});


test('QT Butters and Crush transparent masters are complete and registered without losing rollback art',()=>{
 const manifest=JSON.parse(read(base+'manifest.json'));const context={window:{}};
 vm.runInNewContext(read('public/mascot-renderer.js'),context);vm.runInNewContext(read('public/mascot-qt-catalog.js'),context);
 for(const id of ['butters','crush']){
  const pet=manifest.characters.find(c=>c.id===id),lab=context.window.KnightfallQTArtCatalog.characters.find(c=>c.id===id),r=context.window.KnightfallSpriteRenderer;
  assert.equal(pet.svg,pet.variants.idle);assert.equal(pet.portrait,pet.svg);assert.equal(lab.forms[0].art,pet.svg);
  assert.equal(context.window.KnightfallPetRenderer.artKind(pet.svg),'qt-vector');assert.equal(pet.legacyArt.svg,'/assets/devil-tools/neon-nuisances/'+id+'.svg');
  const bodies=[];for(const pose of ['idle','blink','bounce','mischief']){
   const src=pet.variants[pose],xml=read('public'+src);assert.equal(lab.poses[pose],src);assert.equal(r.resolvePose(pet.svg,pose),src);
   assert.match(xml,/viewBox="0 0 512 512"/);assert.doesNotMatch(xml,/<script\b|<foreignObject\b|<image\b|<rect width="512"/i);bodies.push(xml.slice(xml.indexOf('</defs>')));
  }
  assert.equal(new Set(bodies).size,4);assert.ok(read('public'+pet.legacyArt.svg).length>0);
 }
});


test('QT starter quartet has distinct transparent poses and synchronized runtime mappings',()=>{
 const manifest=JSON.parse(read(base+'manifest.json'));const context={window:{}};
 vm.runInNewContext(read('public/mascot-renderer.js'),context);vm.runInNewContext(read('public/mascot-qt-catalog.js'),context);
 for(const id of ["moxie","bloop","nib","glim"]){
  const pet=manifest.characters.find(c=>c.id===id),lab=context.window.KnightfallQTArtCatalog.characters.find(c=>c.id===id),r=context.window.KnightfallSpriteRenderer;
  assert.equal(pet.svg,pet.variants.idle);assert.equal(pet.portrait,pet.svg);assert.equal(lab.forms[0].art,pet.svg);assert.equal(context.window.KnightfallPetRenderer.artKind(pet.svg),'qt-vector');
  const sources=new Set();for(const [mode,path] of Object.entries(pet.variants)){const svg=read('public'+path);assert.match(svg,/viewBox="0 0 512 512"/);assert.doesNotMatch(svg,/<script\b|<image\b|<foreignObject\b/i);assert.equal(r.resolvePose(pet.svg,mode),path);assert.equal(lab.poses[mode],path);sources.add(svg.replace(/<title[^>]*>.*?<\/title>/,''))}assert.equal(sources.size,4);
 }
});
