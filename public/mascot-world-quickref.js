/* Original creature-world quick reference. Uses existing authenticated Sanctuary state; no extra fetches. */
(()=>{'use strict';
const root=document.getElementById('creature-world-quickref'),spotlight=document.getElementById('spotlight-picker');if(!root||!spotlight)return;
const q=s=>root.querySelector(s),picker=q('[data-world-pet]'),summary=q('[data-world-summary]'),actions=q('[data-world-links]');
let state=null;
const make=(tag,text)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=String(text);return el};
const link=(text,href)=>{const a=make('a',text);a.href=href;return a};
function current(){const pets=state?.pets||[];return pets.find(p=>String(p.id)===spotlight.value)||pets.find(p=>p.featured)||pets[0]}
function paint(){
 const pet=current(),pets=state?.pets||[];picker.replaceChildren(...pets.map(p=>{const o=make('option',p.nickname||p.species_name);o.value=String(p.id);return o}));picker.disabled=!pet;
 if(pet)picker.value=String(pet.id);
 summary.replaceChildren();actions.replaceChildren();
 if(!state?.signedIn){summary.append(make('p','Sign in to see your active companion and collection.'));actions.append(link('Explore the bestiary','#companion-bestiary'));return}
 if(!pet){summary.append(make('p','Your first companion is waiting for you.'));actions.append(link('Meet the starters','#adoption-gallery'));return}
 summary.append(make('strong',pet.nickname||pet.species_name),make('span',[pet.growth?.name||pet.species_name,'Level '+pet.level,pet.mood?.label].filter(Boolean).join(' · ')));
 const stats=make('div');stats.className='world-quick-stats';
 for(const [key,label] of [['hunger','Food'],['joy','Joy'],['energy','Energy']]){
  const n=Math.max(0,Math.min(100,Number(pet.vitals?.[key])||0));const wrap=make('div'),caption=make('span',label+' '+Math.round(n)+'%'),meter=make('meter');meter.min=0;meter.max=100;meter.value=n;meter.setAttribute('aria-label',label);wrap.append(caption,meter);stats.append(wrap);
 }
 summary.append(stats);
 if(Number.isSafeInteger(pet.growth?.essence))summary.append(make('small',pet.growth.essence+' Pumpkin Essence'));
 actions.append(link('Care for companion','#companion-spotlight'),link('Visit room','/mascot-room.html?pet='+encodeURIComponent(pet.id)),link('Supplies & shop','#sanctuary-provisions'),link('Species trial','/mascot-trials.html?pet='+encodeURIComponent(pet.id)));
}
picker.addEventListener('change',()=>{spotlight.value=picker.value;spotlight.dispatchEvent(new Event('change'));paint()});
spotlight.addEventListener('change',paint);
document.addEventListener('sanctuary-rendered',event=>{state=event.detail;paint()});
})();
