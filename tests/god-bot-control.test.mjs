import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
const backend=readFileSync(new URL('../backend/src/index.js',import.meta.url),'utf8');
const dashboard=readFileSync(new URL('../public/god-bot-control.html',import.meta.url),'utf8');
const migration=readFileSync(new URL('../backend/migrations/0061_god_bot_service_accounts.sql',import.meta.url),'utf8');
const identities=JSON.parse(readFileSync(new URL('../backend/bot-identities.json',import.meta.url),'utf8'));
test('bot identity registry has approved names and complete Star Wars bio',()=>{
 assert.deepEqual(identities.bots.map(x=>x.display_name),['Order 66.6','Beelzebub']);
 assert.equal(identities.bots[0].bio.length,5);
 assert.ok(identities.bots.every(x=>x.automated===true&&x.enabled===false));
});
test('God-only bot APIs enforce authenticated role',()=>{
 for(const route of ['/api/god/bots','/api/god/bot-publish'])assert.ok(backend.includes(route));
 assert.match(backend,/if\(!chaosOwner\(actor\)&&!await acceptedAdminPartner\(env,actor\)\)/);
 assert.match(backend,/await audit\(env,actor,"god_bot_thread"/);
 assert.match(backend,/await audit\(env,actor,"god_bot_reply"/);
});
test('bot accounts cannot log in with ordinary credentials',()=>{
 assert.match(migration,/!service-account-no-password!/);
 assert.match(migration,/'suspended'/);
});
test('dashboard submits authenticated saves and manual publishing',()=>{
 assert.ok(dashboard.includes("credentials:'include'"));
 assert.ok(dashboard.includes("'/api/god/bot-publish'"));
 assert.ok(dashboard.includes("method:'PATCH'"));
});

test('God bot profile route uses full prefix length rather than a hard-coded offset',()=>{
 assert.match(backend,/url\.pathname\.slice\("\/api\/god\/bots\/".length\)/);
 assert.equal('/api/god/bots/'.length,14);
});

test('bot control uses the API host and verified Lord Vader/Inquisitor session',async()=>{
 const source=dashboard.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
 const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
 const run=new AsyncFunction('document','fetch',source);
 const scenarios=[
  [{role:'god',status:'active',staff_access:{can_eye_of_horus:true,can_theme_forge:true}},true],
  [{role:'admin',status:'active',is_inquisitor:1,staff_access:{can_theme_forge:true}},true],
  [{role:'admin',status:'active',is_inquisitor:0,staff_access:{can_theme_forge:false}},false],
  [{role:'member',status:'active'},false],
  [{role:'god',status:'suspended',staff_access:{can_eye_of_horus:true,can_theme_forge:true}},false],
  [null,false]
 ];
 for(const [user,allowed] of scenarios){
  const elements=new Map(),element=()=>({style:{},options:[],append(o){this.options.push(o)},addEventListener(){}});
  const document={getElementById(id){if(!elements.has(id))elements.set(id,element());return elements.get(id)},createElement:element};
  const requests=[];
  await run(document,async(url,opts)=>{
   requests.push(url);assert.equal(opts.credentials,'include');
   return {ok:true,status:200,json:async()=>url.endsWith('/auth/me')?{user}:{bots:[{display_name:'Test',bot_key:'test',bio:'',source_name:'test',source_url:''}]}};
  });
  assert.equal(elements.get('app').style.display==='block',allowed);
  assert.deepEqual(requests,allowed?['https://api.ash-fall.com/api/auth/me','https://api.ash-fall.com/api/god/bots']:['https://api.ash-fall.com/api/auth/me']);
 }
});

test('Inquisitor and Lord Vader share only the delegated bot editor entry point',()=>{
 assert.match(dashboard,/staff_access\?\.can_theme_forge===true/);
 assert.match(backend,/if\(!chaosOwner\(actor\)&&!await acceptedAdminPartner\(env,actor\)\)/);
 const admin=readFileSync(new URL('../public/admin.html',import.meta.url),'utf8');
 assert.match(admin,/god-bot-control\.html" data-kf-access="can_theme_forge"/);
 assert.match(admin,/eye-of-horus\.html" data-god-only hidden/);
});
