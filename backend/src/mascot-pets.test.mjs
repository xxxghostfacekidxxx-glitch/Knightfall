import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {MASCOT_SPECIES,SPECIES_PERSONALITIES,petLevel,petVitals,petMood,petBond,serializePet,handleMascotPets} from './mascot-pets.js';

const owner={id:17,username:'test-user',role:'member',status:'active'};
const now=Date.parse('2026-11-02T20:00:00.000Z');
const sample={id:5,user_id:17,species:'bloop',nickname:'Gilly',adopted_at:'2026-11-01T20:00:00.000Z',fed_at:null,played_at:null,rested_at:null,experience:140,featured:1};
const url=s=>new URL('https://api.ash-fall.com'+s);
const request=(method,payload)=>({method,json:async()=>payload});
const json=(data,status=200)=>({status,data});
const rateLimit=async()=>true;
const stub=(handle)=>({DB:{prepare(sql){return{bind(...values){return{first:()=>handle(sql,values,'first'),all:()=>handle(sql,values,'all'),run:()=>handle(sql,values,'run')}}}}}});
const invoke=(path,method,body,env,getUser=async()=>owner)=>handleMascotPets(request(method,body),env,url(path),{getUser,json,rateLimit,origin:'https://ash-fall.com'});

test('all mascot IDs are unique, safe, first-party and match the real art catalog',()=>{
 const manifest=JSON.parse(readFileSync(new URL('../../public/assets/devil-tools/neon-nuisances/manifest.json',import.meta.url),'utf8'));
 assert.ok(MASCOT_SPECIES.length>=32,'Keep the newest memorial and punk-skunk species');
 assert.equal(MASCOT_SPECIES.length,manifest.characters.filter(x=>x.availability!=='art-preview-only').length);
 assert.ok(MASCOT_SPECIES.some(x=>x.id==='crush'));
 assert.ok(MASCOT_SPECIES.some(x=>x.id==='skunk-riot'));
 assert.ok(MASCOT_SPECIES.some(x=>x.id==='boogie'));
 assert.equal(MASCOT_SPECIES.length,34);
 assert.deepEqual(new Set(MASCOT_SPECIES.map(x=>x.id)),new Set(manifest.characters.filter(x=>x.availability!=='art-preview-only').map(x=>x.id)));
 for(const pet of MASCOT_SPECIES){
  const entry=manifest.characters.find(x=>x.id===pet.id);
  if(pet.svg.endsWith('.webp'))assert.equal(pet.svg,entry.svg);
  assert.match(pet.svg,/^\/assets\/devil-tools\/neon-nuisances\/(?:[a-z0-9-]+\.svg|(?:hollow-harvest|premium\/[a-z0-9-]+)\/[a-z0-9-]+-(128|256|512|1024)\.webp)$/);
 }
});


test('Boogie is a gifted legendary, never available through public adoption',async()=>{
 const boogie=MASCOT_SPECIES.find(p=>p.id==='boogie');
 assert.ok(boogie);
 assert.equal(boogie.rarity,'Legendary');
 assert.equal(boogie.exclusive,true);
 assert.equal(boogie.first_rescue_free,false);
 const db=stub(()=>{throw Error('Gifted legendary must be rejected before database access')});
 const response=await invoke('/api/mascot-pets/adopt','POST',{species:'boogie'},db);
 assert.equal(response.status,403);
 assert.match(response.data.error,/awarded directly/);
});

test('vitals decay with time but never reach zero; XP progresses consistently',()=>{
 const today=petVitals(sample,now);
 assert.ok(today.hunger<90&&today.joy<90);
 const after=petVitals(sample,now+365*86400000);
 for(const meter of Object.values(after))assert.equal(meter,15);
 assert.equal(petLevel(0),1);
 assert.ok(petLevel(140)>1);
 const publicPet=serializePet(sample,now,true);
 assert.equal(publicPet.nickname,'Gilly');
 assert.equal(publicPet.featured,true);
 assert.ok(!('vitals' in publicPet)&&!('experience' in publicPet));
});

test('catalog is freely discoverable but private collection requires authentication',async()=>{
 const db=stub(()=>{throw Error('Catalog/auth must not query database')});
 const catalog=await invoke('/api/mascot-pets/catalog','GET',null,db,async()=>null);
 assert.equal(catalog.status,200);
 assert.equal(catalog.data.species.length,MASCOT_SPECIES.length);
 assert.equal(catalog.data.max_owned,MASCOT_SPECIES.length);
 assert.equal(catalog.data.accessories.length,12);
 const guest=await invoke('/api/mascot-pets/me','GET',null,db,async()=>null);
 assert.equal(guest.status,401);
});

test('adoption rejects invalid species and uses authenticated owner, capacity and unique checks',async()=>{
 const calls=[],db=stub((sql,values)=>{calls.push({sql,values});return sql.includes('FROM mascot_rescue_eggs')?null:sample});
 const invalid=await invoke('/api/mascot-pets/adopt','POST',{species:'../hijack'},db);
 assert.equal(invalid.status,400);
 assert.equal(calls.length,0);
 const adopted=await invoke('/api/mascot-pets/adopt','POST',{species:'bloop',nickname:'Gilly'},db);
 assert.equal(adopted.status,201);
 assert.equal(adopted.data.pet.id,5);
 assert.ok(calls[0].sql.includes('FROM mascot_rescue_eggs'),'check already-incubating eggs before charging');
 const count=calls.find(x=>x.sql.includes('COUNT(*)')&&x.sql.includes('MAX(experience)'));
 assert.equal(count.values[0],owner.id);
 const acquisition=calls.find(x=>x.sql.includes('INSERT INTO mascot_acquisitions'));
 assert.equal(acquisition.values[0],owner.id);
 assert.equal(acquisition.values[3],0,'first rescue uses zero Cinders');
 assert.equal(adopted.data.paid_cinders,0);
});

test('rescuing a species with an incubating earned egg cannot spend Cinders',async()=>{
 const calls=[],db=stub((sql,values)=>{calls.push(sql);return sql.includes('FROM mascot_rescue_eggs')?{id:99}:null});
 const response=await invoke('/api/mascot-pets/adopt','POST',{species:'bloop',nickname:'Egg thief'},db);
 assert.equal(response.status,409);
 assert.match(response.data.error,/incubating/);
 assert.ok(!calls.some(sql=>sql.includes('INSERT INTO mascot_acquisitions')));
});

test('other user pet cannot be cared for or renamed',async()=>{
 const calls=[],db=stub((sql,values)=>{calls.push({sql,values});return null});
 const blocked=await invoke('/api/mascot-pets/5/care','POST',{action:'play'},db);
 assert.equal(blocked.status,404);
 assert.deepEqual(calls[0].values,[5,owner.id]);
});

test('cooldowns award experience only in a conditional atomic update',async()=>{
 const calls=[],db=stub((sql,values)=>{calls.push({sql,values});return calls.length===1?sample:{...sample,experience:158,played_at:new Date().toISOString()}});
 const result=await invoke('/api/mascot-pets/5/care','POST',{action:'play'},db);
 assert.equal(result.status,200);
 assert.ok(calls[1].sql.includes('UPDATE mascot_pets SET played_at=?'));
 assert.ok(calls[1].sql.includes('played_at<=?'));
 assert.equal(calls[1].values[1],18);
 assert.equal(calls[1].values[3],owner.id);
});

test('the main Worker route is integrated and generated art is not browser-local ownership',()=>{
 const worker=readFileSync(new URL('./index.js',import.meta.url),'utf8');
 assert.match(worker,/handleMascotPets\(request,env,url/);
 const client=readFileSync(new URL('../../public/mascot-pets.js',import.meta.url),'utf8');
 assert.match(client,/credentials:'include'/);
 assert.doesNotMatch(client,/localStorage\.setItem\(/);
});

test('every species has lore and a distinctive temperament with no lost art IDs',()=>{
 assert.equal(Object.keys(SPECIES_PERSONALITIES).length,MASCOT_SPECIES.length);
 for(const species of MASCOT_SPECIES){
  assert.ok(species.temperament&&species.favorite&&species.lore);
  assert.equal(species.temperament,SPECIES_PERSONALITIES[species.id][0]);
 }
});
test('mood, bond and level progress come from server-owned pet vitals and XP',()=>{
 const happy=serializePet({...sample,experience:140,adopted_at:new Date(now).toISOString(),fed_at:new Date(now).toISOString(),played_at:new Date(now).toISOString(),rested_at:new Date(now).toISOString()},now);
 assert.deepEqual(happy.level_progress,{earned:100,needed:120,next_level_xp:160});
 assert.equal(happy.bond.label,'Getting acquainted');
 assert.equal(happy.mood.label,'Thriving');
 assert.equal(petMood({hunger:15,joy:90,energy:95}).id,'hungry');
 assert.equal(petMood({hunger:90,joy:15,energy:95}).id,'bored');
 assert.equal(petMood({hunger:90,joy:90,energy:15}).id,'sleepy');
 assert.equal(petBond(8).id,'inseparable');
 const outsider=serializePet(sample,now,true);
 assert.ok(!('mood' in outsider)&&!('level_progress' in outsider)&&!('vitals' in outsider));
});
test('care-all rejects invalid actions and missing authentication without database writes',async()=>{
 const calls=[],db=stub((sql,values)=>{calls.push(sql);return null});
 const unauth=await invoke('/api/mascot-pets/care-all','POST',{action:'feed'},db,async()=>null);
 assert.equal(unauth.status,401);
 const invalid=await invoke('/api/mascot-pets/care-all','POST',{action:'free-coins'},db);
 assert.equal(invalid.status,400);
 assert.equal(calls.length,0);
});
test('care-all conditionally updates only one owner collection and counts affected pets',async()=>{
 const calls=[];
 const db=stub((sql,values,mode)=>{
  calls.push({sql,values,mode});
  if(sql.includes('UPDATE mascot_pets')&&sql.includes('RETURNING id'))return {results:[{id:5},{id:7}]};
  if(sql.includes('UPDATE mascot_quest_runs'))return {success:true};
  return null;
 });
 const result=await invoke('/api/mascot-pets/care-all','POST',{action:'play'},db);
 assert.equal(result.status,200);
 assert.equal(result.data.cared_for,2);
 assert.equal(result.data.xp_awarded,36);
 const update=calls.find(call=>call.sql.includes('UPDATE mascot_pets'));
 assert.match(update.sql,/played_at IS NULL OR played_at<=\?/);
 assert.match(update.sql,/WHERE user_id=\?/);
 assert.equal(update.values[1],18);
 assert.equal(update.values[2],owner.id);
 const questCalls=calls.filter(call=>call.sql.includes('UPDATE mascot_quest_runs'));
 assert.equal(questCalls.length,2);
 for(const call of questCalls)assert.equal(call.values[0],owner.id);
});

test('care by need selects the lowest ready meter, skips healthy pets, and counts only committed updates',async()=>{
 const recent=new Date().toISOString();
 const old=new Date(Date.now()-86400000).toISOString();
 const hungry={...sample,id:5,adopted_at:old,played_at:recent,rested_at:recent};
 const bored={...sample,id:6,adopted_at:old,fed_at:recent,rested_at:recent};
 const rested={...sample,id:7,adopted_at:recent};
 const calls=[];
 const db=stub((sql,values)=>{
  calls.push({sql,values});
  if(sql.startsWith('SELECT'))return {results:[hungry,bored,rested]};
  if(sql.includes('UPDATE mascot_pets'))return {results:sql.includes('SET fed_at')?[{id:5}]:[]};
  return {success:true};
 });
 db.DB.batch=async statements=>Promise.all(statements.map(statement=>statement.all()));
 const response=await invoke('/api/mascot-pets/care-all','POST',{action:'needed'},db);
 assert.equal(response.status,200);
 assert.deepEqual(response.data.breakdown,{feed:1,play:0,rest:0});
 assert.equal(response.data.bond_awarded,2);
 assert.equal(response.data.xp_awarded,12);
 const updates=calls.filter(call=>call.sql.includes('UPDATE mascot_pets'));
 assert.equal(updates.length,2);
 for(const [index,kind] of ['fed_at','played_at'].entries()){
  const {sql,values}=updates[index];
  assert.match(sql,new RegExp('SET '+kind+'='));
  assert.match(sql,new RegExp(kind+'<=\\?'));
  assert.match(sql,/WHERE id=\? AND user_id=\?/);
  assert.equal(values[4],owner.id);
 }
 const progress=calls.filter(call=>call.sql.includes('UPDATE mascot_quest_runs'));
 assert.equal(progress.length,1);
 assert.equal(progress[0].values[1],5);
 assert.equal(progress[0].values[3],'feed');
 assert.equal(serializePet(hungry).recommended_care,'feed');
 assert.equal(serializePet(hungry,Date.now(),true).recommended_care,undefined);
});

test('Hollow Harvest is gift-only and uses persistent essence to select each form',async()=>{
 const species=MASCOT_SPECIES.find(p=>p.id==='pumpkin-bandit');assert.equal(species.exclusive,true);
 const db=stub(()=>{throw Error('Exclusive adoption must not access DB')});
 assert.equal((await invoke('/api/mascot-pets/adopt','POST',{species:species.id},db)).status,403);
 for(const [e,stage,slug] of [[0,1,'pumpkin-bandit'],[25,2,'gourdmaw'],[100,3,'hollowmaw-goblin'],[300,4,'goblin-king']]){
  const pet=serializePet({...sample,species:species.id,pumpkin_essence:e},now);
  assert.equal(pet.growth.stage,stage);assert.ok(pet.image.endsWith('/'+slug+'-256.webp'));
 }
});


test('Boogie QT2D growth art follows server-owned stage in public and private views',()=>{
 const manifest=JSON.parse(readFileSync(new URL('../../public/assets/devil-tools/neon-nuisances/manifest.json',import.meta.url),'utf8')),c=manifest.characters.find(c=>c.id==='boogie');
 for(const [experience,bond,stage] of [[0,0,1],[360,99,1],[360,100,2],[2560,499,2],[2560,500,3]])for(const publicView of [false,true]){
  const pet=serializePet({...sample,species:'boogie',experience,bond_experience:bond},Date.now(),publicView),art=stage===1?c.svg:c.growthVariants[stage].idle;assert.equal(pet.growth.stage,stage);for(const field of ['image','portrait','idle'])assert.equal(pet[field],art);
 }
});


test('Chunky Monkey QT2D growth art follows earned stage in public and private views',()=>{
 const manifest=JSON.parse(readFileSync(new URL('../../public/assets/devil-tools/neon-nuisances/manifest.json',import.meta.url),'utf8')),c=manifest.characters.find(c=>c.id==='chunky-monkey');
 for(const [experience,bond,stage] of [[0,0,1],[360,99,1],[360,100,2],[2560,499,2],[2560,500,3]])for(const publicView of [false,true]){
  const pet=serializePet({...sample,species:c.id,experience,bond_experience:bond},Date.now(),publicView),art=stage===1?c.svg:c.growthVariants[stage].idle;assert.equal(pet.growth.stage,stage);for(const field of ['image','portrait','idle'])assert.equal(pet[field],art);
 }
});


test('five Starborn lineages select distinct intermediate growth art in both views',()=>{
 const manifest=JSON.parse(readFileSync(new URL('../../public/assets/devil-tools/neon-nuisances/manifest.json',import.meta.url),'utf8'));
 for(const id of ['minion-mouse','mini-villain','mini-eddie','boo-thang','lydibug'])for(const publicView of [false,true]){const c=manifest.characters.find(c=>c.id===id);const pet=serializePet({...sample,species:id,experience:360,bond_experience:100},Date.now(),publicView);assert.equal(pet.growth.stage,2);for(const field of ['image','portrait','idle'])assert.equal(pet[field],c.growthVariants[2].idle);}
});


test('four more QT2D lineages select earned growth art in both views',()=>{
 const manifest=JSON.parse(readFileSync(new URL('../../public/assets/devil-tools/neon-nuisances/manifest.json',import.meta.url),'utf8'));
 for(const id of ['butters','crush','moxie','bloop']){const c=manifest.characters.find(c=>c.id===id);for(const [experience,bond,stage] of [[0,0,1],[360,99,1],[360,100,2],[2560,499,2],[2560,500,3]])for(const publicView of [false,true]){const p=serializePet({...sample,species:id,experience,bond_experience:bond},Date.now(),publicView);assert.equal(p.growth.stage,stage);for(const field of ['image','portrait','idle'])assert.equal(p[field],stage===1?c.svg:c.growthVariants[stage].idle);}}
});

test('previously shared growth art changes only at earned stage boundaries',()=>{
 const manifest=JSON.parse(readFileSync(new URL('../../public/assets/devil-tools/neon-nuisances/manifest.json',import.meta.url),'utf8'));
 const ids=['pippa','nib','glim','zuzu','kiki','emberbun','gravebyte','statichex','rattlepop','thornriot','volt-imp','crypt-koi','casket-pup','void-sprout','gutterkit','sootsnoot','rumblefluff','glittergob','craggle','prismare','trouble','skunk-riot'];
 for(const species of ids){
  const c=manifest.characters.find(c=>c.id===species);
  for(const publicView of [false,true])for(const [experience,bond_experience,stage] of [[360,99,1],[360,100,2],[2560,499,2],[2560,500,3]]){
   const pet=serializePet({...sample,species,experience,bond_experience},Date.UTC(2026,11,3),publicView);
   assert.equal(pet.growth.stage,stage,species);
   assert.equal(pet.image,stage===1?c.svg:c.growthVariants[stage].idle,species);
  }
 }
});

test('masked raccoon is displayed as Bandit while its stable species ID remains trouble',()=>{
 const bandit=MASCOT_SPECIES.find(p=>p.id==='trouble');
 assert.ok(bandit);
 assert.equal(bandit.name,'Bandit');
 assert.equal(bandit.type,'masked raccoon');
 const manifest=JSON.parse(readFileSync(new URL('../../public/assets/devil-tools/neon-nuisances/manifest.json',import.meta.url),'utf8'));
 assert.equal(manifest.characters.find(p=>p.id==='trouble').name,'Bandit');
 assert.match(manifest.characters.find(p=>p.id==='trouble').legacyArt.description,/Archived pre-raccoon concept art only/);
});
