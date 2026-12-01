/* Account-owned supplies and item-driven care. No optimistic rewards. */
(()=>{'use strict';
const root=document.getElementById('sanctuary-provisions');if(!root)return;
const API='https://api.ash-fall.com/api/mascot-pets/provisions';
const status=root.querySelector('[data-provision-status]'),list=root.querySelector('[data-provision-list]'),claim=root.querySelector('[data-provision-daily]'),picker=root.querySelector('[data-provision-pet]'),filter=root.querySelector('[data-provision-filter]');
let pets=[],items=[],signedIn=false,loaded=false,busy=false,claimed=false,generation=0,pending=null,cinders=0;
const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n};
async function api(path='',body){if(path===''&&body===undefined&&window.KnightfallPetReads)return window.KnightfallPetReads.get('/api/mascot-pets/provisions');const response=await fetch(API+path,{credentials:'include',cache:'no-store',...(body!==undefined?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});const d=await response.json().catch(()=>({}));if(!response.ok){const e=Error(d.error||'Supplies unavailable');e.status=response.status;throw e}return d}
function render(){
 claim.disabled=!signedIn||busy||claimed||!loaded;claim.textContent=claimed?'Daily supplies collected':'Collect daily supplies';
 picker.disabled=!signedIn||busy||!pets.length;
 list.replaceChildren();
 if(!signedIn){list.append(el('p','Sign in to collect and use your supplies.'));return}
 if(!loaded){list.append(el('p',loadError?'The pantry is unavailable. Existing pet care remains available.':'Loading the pantry…'));if(loadError){const retry=el('button','Retry');retry.type='button';retry.addEventListener('click',()=>{loadError=false;render();void load()});list.append(retry)}return}
 const visible=items.filter(i=>filter.value==='all'||(filter.value==='owned'?i.quantity>0:i.action===filter.value));
 if(!visible.length){list.append(el('p','No matching items.'));return}
 for(const item of visible){
  const card=el('article');card.className='provision-card';
  const icon=el('span',({feed:'🍴',play:'🧸',groom:'✦'})[item.action]||'✦');icon.className='provision-icon';icon.setAttribute('aria-hidden','true');
  const name=el('strong',item.name);const count=el('small',item.quantity+' owned · '+item.price+' Cinders');
  const detail=el('p',item.action==='feed'?'Food · '+(item.essence?item.essence+' Pumpkin Essence for Pumpkin Bandit':'ordinary snack'):item.action==='play'?'Toy · improves joy':'Grooming · builds bond');
  const actions=el('div');actions.className='provision-actions';
  const buy=el('button','Buy');buy.type='button';buy.disabled=busy||item.quantity>=999||cinders<item.price;
  buy.addEventListener('click',()=>act('buy',item.sku));
  const use=el('button','Use');use.type='button';use.disabled=busy||!pets.length||item.quantity<1;
  use.addEventListener('click',()=>act('use',item.sku));
  actions.append(buy,use);card.append(icon,name,count,detail,actions);list.append(card)
 }
}
async function load(){const id=++generation;try{const d=await api();if(id!==generation||!signedIn)return;items=d.items||[];claimed=!!d.daily_claimed;loaded=true;loadError=false;render()}catch(e){if(id===generation){status.textContent=e.message;loaded=false;loadError=true;render()}}}
async function act(kind,sku){
 if(busy||!signedIn)return;const pet_id=kind==='use'?Number(picker.value):null;
 if(kind==='use'&&!pets.some(p=>Number(p.id)===pet_id))return;
 if(kind==='buy'){const item=items.find(i=>i.sku===sku);if(!item||!window.confirm('Buy '+item.name+' for '+item.price+' Cinders?'))return}
 const signature=JSON.stringify([kind,sku,pet_id]);
 if(kind!=='daily'&&pending?.signature!==signature)pending={signature,request_id:crypto.randomUUID()};
 busy=true;render();try{
  const body=kind==='daily'?{}:{sku,pet_id,request_id:pending.request_id};
  const d=await api('/'+kind,body);pending=null;status.textContent=d.message||'Updated.';
  document.dispatchEvent(new CustomEvent('sanctuary-changed',{detail:{source:'provisions'}}));await load();
 }catch(e){if(e.status&&e.status<500&&e.status!==429)pending=null;status.textContent=e.message}
 finally{busy=false;render()}
}
const scheduleLoad=window.KnightfallPetReads?.visiblePanel(root,async()=>{if(signedIn&&!loaded)await load()})||(()=>{if(signedIn&&!loaded)void load()});
claim.addEventListener('click',()=>act('daily'));filter.addEventListener('change',render);
document.addEventListener('sanctuary-rendered',e=>{
 const d=e.detail||{},was=signedIn;signedIn=!!d.signedIn;pets=d.pets||[];cinders=Number(d.cinders)||0;
 const selected=picker.value;picker.replaceChildren(...pets.map(p=>{const o=el('option',p.nickname||p.species_name);o.value=String(p.id);return o}));if(pets.some(p=>String(p.id)===selected))picker.value=selected;
 if(!signedIn){generation++;loaded=false;items=[];claimed=false;pending=null}
 if(signedIn&&(!was||!loaded)&&!busy)void load();render()
});
})();
