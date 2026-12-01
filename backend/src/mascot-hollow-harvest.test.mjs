import test from 'node:test';
import assert from 'node:assert/strict';
import {HARVEST_STAGES,harvestGrowth,harvestArt,harvestFoodValue} from './mascot-hollow-harvest.js';
test('all thresholds and terminal form',()=>{
 for(const [essence,stage] of [[0,1],[24,1],[25,2],[99,2],[100,3],[299,3],[300,4],[1000,4]])assert.equal(harvestGrowth(essence).stage,stage);
 assert.equal(harvestGrowth(300).next,null);assert.equal(harvestGrowth(100).rarity,'Mythic');
});
test('growth is monotonic and progress remains bounded',()=>{
 let previous=0;
 for(let e=0;e<=400;e++){const g=harvestGrowth(e);assert.ok(g.scale>=previous);previous=g.scale;if(g.next)assert.ok(g.next.progress>=0&&g.next.progress<100);}
});
test('food and asset allowlists reject invalid input',()=>{
 assert.equal(harvestFoodValue('pumpkin-pie'),5);assert.equal(harvestFoodValue('__proto__'),null);assert.equal(harvestFoodValue('constructor'),null);
 for(const v of [-1,1.5,Infinity,'25',NaN])assert.throws(()=>harvestGrowth(v),RangeError);
 assert.throws(()=>harvestArt(5),RangeError);assert.throws(()=>harvestArt(1,999),RangeError);
 for(const s of HARVEST_STAGES)for(const size of [128,256,512,1024])assert.match(harvestArt(s.stage,size),/hollow-harvest\/[a-z-]+-\d+\.webp$/);
});
