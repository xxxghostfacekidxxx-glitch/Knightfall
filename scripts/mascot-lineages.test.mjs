import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PET_AFFINITIES,SPECIES_AFFINITY,affinityFor,stagesFor,growthFor,GROWTH_FORM_NAMES} from '../backend/src/mascot-lineages.js';
import {PET_MARKET} from '../backend/src/mascot-collectibles.js';
test('every sanctuary species has exactly one affinity and the correct named forms',()=>{
 const ids=Object.keys(PET_MARKET);
 assert.ok(ids.length>=33&&ids.includes('boogie'));
 assert.deepEqual(Object.keys(GROWTH_FORM_NAMES).sort(),[...ids].sort());
 assert.deepEqual(Object.keys(SPECIES_AFFINITY).sort(),ids.sort());
 for(const id of ids){
  assert.ok(PET_AFFINITIES[affinityFor(id).id]);
  if(id==='pumpkin-bandit'){assert.equal(GROWTH_FORM_NAMES[id].length,3);assert.equal(stagesFor(id,id).length,4);continue;}
  assert.equal(GROWTH_FORM_NAMES[id].length,2);
  const chain=stagesFor(id,id);
  assert.equal(chain.length,3);assert.equal(new Set(chain.map(f=>f.name)).size,3);
  assert.ok(chain[0].level<chain[1].level&&chain[1].level<chain[2].level);
 }
 assert.equal(affinityFor('gravebyte').id,'neon');
 assert.notEqual(affinityFor('crush').id,'neon');
});
test('form unlock requires BOTH earned level and bond, including legacy Starborn levels',()=>{
 const signature={name:'Lydibloom',level:9,bond:500};
 assert.equal(growthFor('lydibug','Lydibug',9,499,signature).stage,2);
 assert.equal(growthFor('lydibug','Lydibug',8,900,signature).stage,2);
 assert.equal(growthFor('lydibug','Lydibug',9,500,signature).stage,3);
 assert.equal(growthFor('crush','Crush',4,99).stage,1);
 assert.equal(growthFor('crush','Crush',4,100).stage,2);
 assert.equal(growthFor('crush','Crush',9,500).stage,3);
 assert.equal(growthFor('crush','Crush',2,0).next.progress,0);
 assert.equal(growthFor('crush','Crush',9,500).next,null);
});

test('the compositor and bestiary are wired to sanctuary page before the main script',async()=>{
 const {readFileSync}=await import('node:fs');
 const {resolve}=await import('node:path');
 const page=readFileSync(resolve(import.meta.dirname,'../public/mascot-pets.html'),'utf8');
 const ui=readFileSync(resolve(import.meta.dirname,'../public/mascot-pets.js'),'utf8');
 const engine=readFileSync(resolve(import.meta.dirname,'../public/mascot-renderer.js'),'utf8');
 assert.ok(page.includes('id="companion-bestiary"'));
 assert.ok(page.indexOf('/mascot-renderer.js')<page.indexOf('/mascot-pets.js'));
 assert.ok(ui.includes('renderBestiary()'));
 assert.ok(ui.includes('window.KnightfallPetRenderer?.decorate(visual,item)'));
 assert.ok(ui.indexOf('card.append(visual);')<ui.indexOf('window.KnightfallPetRenderer?.decorate(visual,item)'));
 assert.ok(engine.includes("const landscapes="));
});

test('storybook pet compositor retains server-owned lineage and separate type palettes',()=>{
 const page=readFileSync(new URL('../public/mascot-pets.html',import.meta.url),'utf8');
 const room=readFileSync(new URL('../public/mascot-room.html',import.meta.url),'utf8');
 const profile=readFileSync(new URL('../public/profile.html',import.meta.url),'utf8');
 const renderer=readFileSync(new URL('../public/mascot-renderer.js',import.meta.url),'utf8');
 const css=readFileSync(new URL('../public/mascot-cartoon.css',import.meta.url),'utf8');
 for(const html of [page,room,profile])assert.match(html,/mascot-cartoon\.css\?v=2026111[45]-[a-z0-9-]+/);
 assert.match(renderer,/pet-render-v2','pet-render-v3/);
 assert.match(renderer,/pet-comic-affinity-mark/);
 assert.match(renderer,/cinematic-companion-v4/);
 assert.match(css,/data-affinity="neon"/);
 assert.match(css,/prefers-reduced-motion/);
 assert.doesNotMatch(renderer,/localStorage|fetch\(/);
});
