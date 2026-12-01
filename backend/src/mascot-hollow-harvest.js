/**
 * Hollow Harvest lineage. Staged until all image assets and the D1 feed ledger
 * are deployed. This module has no side effects and does not register a pet.
 * Essence must come from an atomic, authenticated server-side consumption event,
 * never a client-reported balance. Existing Hexgourd stays a separate species.
 */
export const HARVEST_ID='pumpkin-bandit';
export const HARVEST_LORE='This mischievous creature waits until its victims are asleep before stealing anything made of pumpkin. It devours its prizes, feeding the supernatural flame within its hollow body. With each feast, roots become muscles and vines become tendons until the tiny thief evolves into a towering goblin king. Its appetite has no known limit.';
export const HARVEST_STAGES=Object.freeze([
 {stage:1,name:'Pumpkin Bandit',label:'Infant',rarity:'Epic',essence:0,scale:0.82,slug:'pumpkin-bandit'},
 {stage:2,name:'Gourdmaw',label:'Juvenile',rarity:'Epic',essence:25,scale:0.93,slug:'gourdmaw'},
 {stage:3,name:'Hollowmaw Goblin',label:'Ascended',rarity:'Mythic',essence:100,scale:1,slug:'hollowmaw-goblin'},
 {stage:4,name:'Goblin King of the Hollow Harvest',label:'Final Form',rarity:'Mythic',essence:300,scale:1.08,slug:'goblin-king'}
].map(Object.freeze));
export const HARVEST_FOOD=Object.freeze({'pumpkin-seeds':1,'pumpkin-cookie':2,'pumpkin-pie':5,'whole-pumpkin':10,'cursed-harvest':25});
const base='/assets/devil-tools/neon-nuisances/hollow-harvest/';
const sizes=[128,256,512,1024];
export function harvestArt(stage,size=256){
 if(!Number.isInteger(stage)||stage<1||stage>HARVEST_STAGES.length||!sizes.includes(size))throw new RangeError('Invalid harvest art variant');
 return base+HARVEST_STAGES[stage-1].slug+'-'+size+'.webp';
}
export function harvestGrowth(essence){
 if(!Number.isSafeInteger(essence)||essence<0)throw new RangeError('Invalid pumpkin essence');
 const current=[...HARVEST_STAGES].reverse().find(s=>essence>=s.essence);
 const next=HARVEST_STAGES[current.stage];
 const fraction=next?(essence-current.essence)/(next.essence-current.essence):0;
 return {stage:current.stage,max_stage:HARVEST_STAGES.length,name:current.name,label:current.label,rarity:current.rarity,essence,
  scale:next?current.scale+(next.scale-current.scale)*fraction:current.scale,stages:HARVEST_STAGES,
  next:next?{...next,progress:Math.floor(fraction*100)}:null,
  image:harvestArt(current.stage,256),portrait:harvestArt(current.stage,512),
  idle:harvestArt(current.stage,256),showcase:harvestArt(current.stage,1024)};
}
export function harvestFoodValue(sku){
 return typeof sku==='string'&&Object.hasOwn(HARVEST_FOOD,sku)?HARVEST_FOOD[sku]:null;
}
