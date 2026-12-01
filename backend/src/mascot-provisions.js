import {careQuestProgress} from './mascot-adventures.js';
// Private per-account inventory. All values and cooldowns are enforced in D1.
export async function handleMascotProvisions(request,env,url,user,{json,rateLimit,origin}){
 const root='/api/mascot-pets/provisions',path=url.pathname;
 if(path!==root&&!path.startsWith(root+'/'))return null;
 const respond=(data,status=200)=>json(data,status,origin);
 if(path===root&&request.method==='GET'){
  const day=new Date().toISOString().slice(0,10);
  const [catalog,claimed]=await Promise.all([
   env.DB.prepare('SELECT c.*,COALESCE(s.quantity,0) AS quantity FROM mascot_provision_catalog c LEFT JOIN mascot_provision_stock s ON s.sku=c.sku AND s.user_id=? ORDER BY c.action,c.price,c.sku').bind(user.id).all(),
   env.DB.prepare('SELECT 1 AS claimed FROM mascot_provision_daily WHERE user_id=? AND day=?').bind(user.id,day).first()
  ]);
  return respond({items:catalog.results||[],daily_claimed:!!claimed,day});
 }
 if(request.method!=='POST')return respond({error:'Unsupported provisions action.'},405);
 if(!await rateLimit(env,request,'mascot-provisions',20,60,user.id))return respond({error:'Try again in a moment.'},429);
 if(path===root+'/daily'){
  const day=new Date().toISOString().slice(0,10);
  const result=await env.DB.prepare('INSERT INTO mascot_provision_daily(user_id,day) VALUES(?,?) ON CONFLICT DO NOTHING RETURNING day').bind(user.id,day).first();
  return respond({ok:true,claimed:!!result,message:result?'Daily supplies added to your inventory.':'You already collected today’s supplies.'});
 }
 const kind=path===root+'/buy'?'buy':path===root+'/use'?'use':null;
 if(!kind)return respond({error:'Unknown provisions action.'},404);
 let body;try{body=await request.json()}catch{return respond({error:'Invalid JSON.'},400)}
 if(!body||typeof body.sku!=='string'||!/^[a-z0-9-]{1,40}$/.test(body.sku)||typeof body.request_id!=='string'||!/^[a-zA-Z0-9-]{16,80}$/.test(body.request_id))return respond({error:'Invalid item request.'},400);
 const petId=kind==='use'?body.pet_id:null;
 if(kind==='use'&&(!Number.isSafeInteger(petId)||petId<1))return respond({error:'Choose a companion.'},400);
 const item=await env.DB.prepare('SELECT * FROM mascot_provision_catalog WHERE sku=?').bind(body.sku).first();
 if(!item)return respond({error:'Unknown item.'},404);
 const replay=()=>env.DB.prepare('SELECT kind,sku,pet_id FROM mascot_provision_events WHERE user_id=? AND request_id=?').bind(user.id,body.request_id).first();
 const matches=row=>row&&row.kind===kind&&row.sku===body.sku&&row.pet_id===petId;
 const existing=await replay();
 if(existing)return matches(existing)?respond({ok:true,replayed:true,message:'Already completed.'}):respond({error:'Request key already used.'},409);
 try{
  await env.DB.prepare('INSERT INTO mascot_provision_events(user_id,request_id,sku,kind,pet_id,created_at) VALUES(?,?,?,?,?,?)').bind(user.id,body.request_id,body.sku,kind,petId,new Date().toISOString()).run();
 }catch(error){
  if(matches(await replay()))return respond({ok:true,replayed:true,message:'Already completed.'});
  const reason=String(error);
  const known=['insufficient Cinders','inventory full','not your companion','item unavailable','care cooldown'].find(x=>reason.includes(x));
  if(!known)console.warn('mascot_provision_error',reason.slice(0,180));
  return respond({error:known||'Item transaction could not be completed.'},409);
 }
 if(kind==='use'&&['feed','play'].includes(item.action))try{await careQuestProgress(env,user.id,petId,item.action)}catch(error){console.warn('provision_quest_progress',String(error).slice(0,120))}
 return respond({ok:true,message:kind==='buy'?item.name+' added to your inventory.':item.name+' used on your companion.'},201);
}
