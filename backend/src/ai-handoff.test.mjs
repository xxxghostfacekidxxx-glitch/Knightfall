// Production release rerun: validate the delegated Grand Inquisitor handoff and member-rank projection.
import test from 'node:test';
import assert from 'node:assert/strict';
import {handleAiHandoff} from './ai-handoff.js';

const ORIGIN='https://ash-fall.com';
const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json'}});
const args=(getUser,env,rateLimit=async()=>true)=>({getUser,json,origin:ORIGIN,rateLimit});
const request=(path,method='GET',body,origin=ORIGIN)=>new Request('https://api.ash-fall.com/api/ai-handoff'+path,{method,headers:{...(method==='GET'?{}:{origin,'content-type':'application/json'})},body:body?JSON.stringify(body):undefined});
const stub=(partner=null,results=[])=>{
 const calls=[];
 return {calls,DB:{prepare(sql){
   return {bind(){return this},async first(){
     if(sql.includes('sqlite_master'))return {n:4};
     if(sql.includes('FROM ai_handoff_partner p'))return partner;
     if(sql.includes('COUNT(*)'))return {n:0};
     return null;
   },async all(){return {results}},async run(){calls.push(sql);return {meta:{changes:1}}}};
  }}};
};
test('Unauthenticated visitors never receive shared tasks',async()=>{
  const r=await handleAiHandoff(request(''),stub(),new URL('https://api.ash-fall.com/api/ai-handoff'),args(async()=>null,stub()));
  assert.equal(r.status,401);
  assert.match(r.headers.get('cache-control'),/no-store/);
});
test('Uninvited members cannot read the list or packet',async()=>{
 const env=stub();
 for(const route of ['','/packet']){
  const r=await handleAiHandoff(request(route),env,new URL('https://api.ash-fall.com/api/ai-handoff'+route),args(async()=>({id:42,role:'member'}),env));
  assert.equal(r.status,403);
  assert.doesNotMatch(await r.text(),/Ronnie says he loves you/);
 }
});
test('Invited member must accept before reading private data',async()=>{
 const env=stub({user_id:42,status:'pending'});
 const r=await handleAiHandoff(request(''),env,new URL('https://api.ash-fall.com/api/ai-handoff'),args(async()=>({id:42,role:'admin',status:'active'}),env));
 assert.equal(r.status,200);
 const data=await r.json();
 assert.equal(data.role,'invited');
 assert.equal(data.tasks,undefined);
});
test('Accepted Inquisitor receives the handoff with requested message',async()=>{
 const env=stub({user_id:42,status:'accepted',username:'sam'});
 const r=await handleAiHandoff(request('/packet'),env,new URL('https://api.ash-fall.com/api/ai-handoff/packet'),args(async()=>({id:42,role:'admin',status:'active',is_inquisitor:1}),env));
 assert.equal(r.status,200);
 const packet=(await r.json()).packet;
 assert.match(packet,/Ronnie says he loves you/);
 assert.match(packet,/keep the shared to-do list current/i);
 assert.match(packet,/do not claim an update occurred unless the site confirmed it/i);
});
test('Grand Inquisitor receives the shared handoff as the senior delegated partner',async()=>{
 const env=stub({user_id:42,status:'accepted',username:'sam'});
 const r=await handleAiHandoff(request('/packet'),env,new URL('https://api.ash-fall.com/api/ai-handoff/packet'),args(async()=>({id:42,role:'admin',status:'active',is_inquisitor:1,is_grand_inquisitor:1}),env));
 assert.equal(r.status,200);
 const packet=(await r.json()).packet;
 assert.match(packet,/Ronnie says he loves you/);
});
test('Lord Vader writes reject a missing browser Origin',async()=>{
 const env=stub();
 const url=new URL('https://api.ash-fall.com/api/ai-handoff/tasks');
 const req=request('/tasks','POST',{title:'Test'},'');
 const r=await handleAiHandoff(req,env,url,args(async()=>({id:1,role:'god',status:'active',is_lord_vader:1}),env));
 assert.equal(r.status,403);
});
test('Accepted invited member can accept invitation from their own session',async()=>{
 const env=stub({user_id:42,status:'pending',username:'sam'});
 const url=new URL('https://api.ash-fall.com/api/ai-handoff/accept');
 const r=await handleAiHandoff(request('/accept','POST',{}),env,url,args(async()=>({id:42,role:'admin',status:'active'}),env));
 assert.equal(r.status,200);
 assert.equal((await r.json()).role,'partner');
});

test('GOD role without the verified Lord Vader identity cannot read or administer the handoff',async()=>{
 const env=stub({user_id:42,invited_by:99,status:'accepted',username:'sam'});
 const identity={id:99,role:'god',status:'active',is_lord_vader:0};
 for(const route of ['','/packet']){
  const response=await handleAiHandoff(request(route),env,new URL('https://api.ash-fall.com/api/ai-handoff'+route),args(async()=>identity,env));
  assert.equal(response.status,403);
 }
 const invite=await handleAiHandoff(request('/invite','POST',{username:'sam'}),env,new URL('https://api.ash-fall.com/api/ai-handoff/invite'),args(async()=>identity,env));
 assert.equal(invite.status,403);
});
test('accepted partnership alone is not Inquisitor authority without active Administrator rank',async()=>{
 const env=stub({user_id:42,status:'accepted',username:'sam'});
 const member=await handleAiHandoff(request('/packet'),env,new URL('https://api.ash-fall.com/api/ai-handoff/packet'),args(async()=>({id:42,role:'member',status:'active',is_inquisitor:1}),env));
 assert.equal(member.status,403);
 const ordinaryAdmin=await handleAiHandoff(request('/packet'),env,new URL('https://api.ash-fall.com/api/ai-handoff/packet'),args(async()=>({id:42,role:'admin',status:'active'}),env));
 assert.equal(ordinaryAdmin.status,403);
});
test('non-administrator cannot accept an Inquisitor invitation',async()=>{
 const env=stub({user_id:42,status:'pending',username:'sam'});
 const response=await handleAiHandoff(request('/accept','POST',{}),env,new URL('https://api.ash-fall.com/api/ai-handoff/accept'),args(async()=>({id:42,role:'member',status:'active'}),env));
 assert.equal(response.status,403);
});

test('revoking Inquisitor access preserves the permanent Lord Vader owner record',async()=>{
 const env=stub({user_id:42,invited_by:1,status:'accepted',username:'sam'});
 const response=await handleAiHandoff(request('/invite','DELETE'),env,new URL('https://api.ash-fall.com/api/ai-handoff/invite'),args(async()=>({id:1,role:'god',status:'active',is_lord_vader:1}),env));
 assert.equal(response.status,200);
 assert.ok(env.calls.some(sql=>sql.includes("UPDATE ai_handoff_partner SET status='revoked'")));
 assert.equal(env.calls.some(sql=>sql.startsWith('DELETE FROM ai_handoff_partner')),false);
});
