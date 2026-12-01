/* Knightfall Sanctuary art compositor v6: premium raster and legacy vector.
 * Existing character drawings remain the silhouette layer while each type has
 * its own environment, paper/grain lighting, color grade and earned form effects.
 * No CDN, WebGL dependency or fake local evolution state.
 */
(()=>{'use strict';
const byType={
 wildwood:'thornriot lydibug chunky-monkey',
 tidal:'crypt-koi prismare crush',
 ember:'pippa emberbun sootsnoot pumpkin-bandit',
 dusk:'nib mini-villain gutterkit',
 spectral:'glim rattlepop casket-pup boo-thang',
 stone:'mini-eddie glittergob craggle',
 storm:'volt-imp rumblefluff',
 celestial:'moxie void-sprout',
 feral:'kiki minion-mouse butters trouble',
 toxic:'bloop zuzu',
 neon:'gravebyte statichex skunk-riot boogie'
};
const affinity=Object.fromEntries(Object.entries(byType).flatMap(([key,ids])=>ids.split(' ').map(id=>[id,key])));
const landscapes={
 wildwood:'<path d="M0 300Q64 252 125 299T255 292T400 309V400H0Z" fill="#31523a" opacity=".48"/><path d="M36 310Q10 235 54 130M360 320Q393 232 341 109" fill="none" stroke="#76976c" stroke-width="17" opacity=".45"/><path d="M55 208Q14 170 23 130Q73 144 55 208M341 171Q391 132 391 90Q332 98 341 171" fill="#759a60" opacity=".45"/><path d="M0 350Q80 326 166 353T400 349" fill="none" stroke="#d1a96b" stroke-width="3" opacity=".45"/>',
 tidal:'<circle cx="319" cy="88" r="44" fill="#e7dec6" opacity=".4"/><path d="M0 290Q52 263 100 292T200 291T300 287T400 292V400H0Z" fill="#3c8591" opacity=".38"/><path d="M0 331Q53 306 100 332T200 331T300 330T400 328M0 352Q48 327 99 352T199 351T299 350T400 351" fill="none" stroke="#a9d9d0" stroke-width="4" opacity=".45"/><circle cx="49" cy="214" r="12" fill="none" stroke="#bbdedc" stroke-width="3"/><circle cx="361" cy="234" r="8" fill="none" stroke="#bbdedc" stroke-width="2"/>',
 ember:'<path d="M0 364Q55 314 94 341T211 327T318 337T400 319V400H0Z" fill="#763928" opacity=".55"/><path d="M35 323Q4 275 45 220Q51 270 69 257Q88 216 80 182Q141 247 96 324M335 323Q307 272 345 219Q363 271 378 246Q394 225 388 192Q435 275 387 331" fill="#e2a05f" opacity=".32"/><path d="M0 362Q97 342 200 360T400 358" fill="none" stroke="#edbb79" stroke-width="4" opacity=".55"/>',
 dusk:'<circle cx="311" cy="103" r="51" fill="#d9d2c6" opacity=".35"/><path d="M0 321V274h48v-87h58v134h32v-72h60v72h30v-116h74v116h45v-51h53v130H0Z" fill="#21283d" opacity=".55"/><path d="M20 338Q107 299 199 334T400 325" stroke="#a6aec8" stroke-width="3" fill="none" opacity=".35"/>',
 spectral:'<circle cx="304" cy="101" r="64" fill="#d5d1e1" opacity=".24"/><path d="M0 340Q74 314 156 341T302 337T400 341V400H0Z" fill="#575469" opacity=".4"/><path d="M54 337v-85q0-31 28-31t28 31v85m172-5v-99q0-34 32-34t32 34v99" fill="#514b63" stroke="#b6adc6" stroke-width="4" opacity=".38"/><path d="M0 354Q116 328 200 360T400 352" fill="none" stroke="#e0d9e5" stroke-width="12" opacity=".15"/>',
 stone:'<path d="M0 354 45 284 95 315l53-75 68 76 64-65 50 58 70-42v133H0Z" fill="#766e61" opacity=".43"/><path d="m49 275 32-102 43 98-43 35Zm245 33 36-123 39 87-42 46Z" fill="#a5a098" opacity=".35" stroke="#d6bf93" stroke-width="3"/><path d="M0 365q92-37 202-7t198-4" fill="none" stroke="#c3b8a5" opacity=".4" stroke-width="5"/>',
 storm:'<path d="M0 140Q50 71 105 105Q169 44 235 112Q316 59 400 117V0H0Z" fill="#8f9bab" opacity=".26"/><path d="m68 123-26 89 49-43-19 99m251-154-24 83 43-37-19 93" fill="none" stroke="#d4d9c4" stroke-width="6" opacity=".52"/><path d="M0 324q95-64 202-2t198 0v78H0Z" fill="#5c6877" opacity=".36"/>',
 celestial:'<circle cx="200" cy="181" r="125" fill="none" stroke="#aaa7c6" stroke-width="3" opacity=".4"/><circle cx="200" cy="181" r="170" fill="none" stroke="#d0b19e" stroke-width="2" stroke-dasharray="7 22" opacity=".28"/><path d="M0 358Q87 318 200 352T400 342V400H0Z" fill="#4a425c" opacity=".33"/><path d="m48 107 6 20 20 6-20 6-6 20-6-20-20-6 20-6Zm298 40 5 14 14 5-14 5-5 14-5-14-14-5 14-5Z" fill="#e7dfd7" opacity=".56"/>',
 feral:'<circle cx="323" cy="99" r="53" fill="#f2d3a5" opacity=".36"/><path d="M0 344Q50 292 109 335T217 319T400 331V400H0Z" fill="#806345" opacity=".42"/><path d="M19 347 36 286l17 61m283 1 22-78 20 81M70 349l-7-39m240 40 11-39" stroke="#baac83" stroke-width="7" opacity=".34"/><path d="m64 113 17-11m252 62 20-15" stroke="#e5c8ab" stroke-width="5" opacity=".32"/>',
 toxic:'<circle cx="294" cy="116" r="70" fill="#9db474" opacity=".19"/><path d="M0 340Q72 296 135 328T266 332T400 313V400H0Z" fill="#59764e" opacity=".48"/><path d="M47 326q-28-87 32-110m265 103q34-98-23-128" fill="none" stroke="#91a47d" stroke-width="16" opacity=".35"/><circle cx="77" cy="191" r="10" fill="#c7d4a5" opacity=".4"/><circle cx="355" cy="161" r="16" fill="#c7d4a5" opacity=".28"/>',
 neon:'<path d="M0 300H400M0 336H400M0 370H400M54 295V400m90-105v105m90-105v105m90-105v105" stroke="#8d8daa" stroke-width="2" opacity=".37"/><path d="M0 331V214h42v117h40V146h72v185h48V186h56v145h31V245h61v86h50v69H0Z" fill="#272039" opacity=".59" stroke="#a84f91" stroke-width="3"/><path d="m42 260 19-11m48-36 28-4m155 70 22-13" stroke="#f3c0db" stroke-width="5"/>'
};
function seedDots(id){
 let n=0;for(const c of id)n=(Math.imul(n,31)+c.charCodeAt(0))>>>0;
 let out='';for(let i=0;i<15;i++){n=(Math.imul(n,1664525)+1013904223)>>>0;const x=10+n%380;n=(Math.imul(n,1664525)+1013904223)>>>0;const y=25+n%260;
 out+='<circle cx="'+x+'" cy="'+y+'" r="'+(i%3+1)+'" fill="#f9f0dc" opacity="'+(i%4===0?'.48':'.22')+'"/>'}
 return out;
}
function scene(type,id){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 400 400');
 svg.setAttribute('preserveAspectRatio','xMidYMid slice');
 svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
 svg.classList.add('pet-world-illustration');
 // Illustrated comic backdrop: broad cel-shaded shapes rather than another
 // site-wide fluorescent filter. Each affinity keeps its own color language.
 svg.innerHTML='<ellipse cx="200" cy="225" rx="161" ry="158" fill="var(--creature-light)" opacity=".055"/>'+
   '<circle cx="200" cy="210" r="147" fill="none" stroke="var(--creature-mid)" stroke-width="9" opacity=".27"/>'+
   '<path d="M27 84Q76 33 129 38M273 42Q335 60 368 119" fill="none" stroke="var(--creature-light)" stroke-width="8" stroke-linecap="round" opacity=".33"/>'+
   (landscapes[type]||landscapes.feral)+seedDots(id)+
   '<path d="M50 353Q198 328 352 355" fill="none" stroke="var(--creature-ink)" stroke-width="12" stroke-linecap="round" opacity=".67"/>';

 return svg;
}
const typeIcons={
 wildwood:'<path d="M19 5q19 3 17 21-20 2-21-14-6 9-6 23" />',
 tidal:'<path d="M5 22q9-15 19 0 9 15 18 0M8 31q6-9 12 0 6 9 12 0" />',
 ember:'<path d="M25 4Q10 20 18 25q-2-13-12-4-3 17 17 17Q45 37 36 19q-1 13-11 13Q30 18 25 4Z" />',
 dusk:'<path d="M33 7A17 17 0 1 0 33 40 20 20 0 1 1 33 7Z" />',
 spectral:'<path d="M11 13q13-16 26 0v21l-6-5-7 6-7-6-6 5Z" /><circle cx="19" cy="22" r="2"/><circle cx="29" cy="22" r="2"/>',
 stone:'<path d="m23 4 15 9 1 18-16 12L7 30 8 13Z" /><path d="M23 4v39M8 13l31 18"/>',
 storm:'<path d="m28 3-19 24h13l-4 18 22-27H27Z" />',
 celestial:'<path d="m23 3 5 14 14 5-14 5-5 14-5-14-14-5 14-5Z" />',
 feral:'<circle cx="12" cy="15" r="5"/><circle cx="24" cy="10" r="5"/><circle cx="37" cy="15" r="5"/><path d="M10 32q14-18 28 0 2 11-14 10-16 1-14-10Z"/>',
 toxic:'<path d="M9 38q7-21 13-33 11 14 13 33Z" /><path d="M18 30h12M23 19v17" />',
 neon:'<path d="M8 9h32v27H8Z" /><path d="M18 13v19m10-19v19M12 22h24" />'
};
function cartoonStamp(type){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 48 48');
 svg.setAttribute('aria-hidden','true');
 svg.setAttribute('focusable','false');
 svg.classList.add('pet-comic-affinity-mark');
 svg.innerHTML='<circle cx="24" cy="24" r="22" fill="var(--creature-ink)" stroke="var(--creature-light)" stroke-width="2"/>'+
   '<g fill="var(--creature-light)" stroke="var(--creature-light)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+
   (typeIcons[type]||typeIcons.feral)+'</g>';
 return svg;
}
// Shared sprite core: DOM and Canvas2D, without its own render loop or API calls.
const premiumPattern=/^\/assets\/devil-tools\/neon-nuisances\/(?:hollow-harvest\/|premium\/[a-z0-9-]+\/)[a-z0-9-]+-(128|256|512|1024)\.webp$/;
const vectorPattern=/^\/assets\/devil-tools\/neon-nuisances\/(?:portraits\/|evolutions\/|animations\/)?[a-z0-9_-]+\.svg$/;
const premiumPath=src=>typeof src==='string'&&premiumPattern.test(src)?src:'';
const qtVectorPath=src=>typeof src==='string'&&/^\/assets\/devil-tools\/neon-nuisances\/(?:evolutions\/)?qt-(?:butters|crush|moxie|bloop|nib|glim|zuzu|kiki|emberbun|pippa|gravebyte|statichex|rattlepop|thornriot|volt-imp|crypt-koi|casket-pup|void-sprout|gutterkit|sootsnoot|rumblefluff|glittergob|craggle|prismare|minion-mouse|mini-villain|mini-eddie|chunky-monkey|boo-thang|lydibug|boogie|havoc|rascal|foxfire|rosie-gills|mayhem|riot)-(?:idle|blink|bounce|mischief)\.svg$/.test(src)?src:'';
const artKind=src=>premiumPath(src)?'raster':qtVectorPath(src)?'qt-vector':'vector';
const spritePath=src=>premiumPath(src)||(typeof src==='string'&&vectorPattern.test(src)?src:'');
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),finite=(x,d)=>Number.isFinite(x)?x:d;
const variants=src=>premiumPath(src)?[128,256,512,1024].map(width=>({width,src:src.replace(/-(128|256|512|1024)\.webp$/,'-'+width+'.webp')})):[];
function chooseSprite(src,pixels=128,dpr=1){
 const safe=spritePath(src);if(!safe)return '';
 const options=variants(safe);if(!options.length)return safe;
 const target=clamp(finite(pixels,128),1,1024)*clamp(finite(dpr,1),1,4);
 return (options.find(v=>v.width>=target)||options.at(-1)).src;
}
function fitRect(iw,ih,x,y,w,h,anchorY=.5){
 if(![iw,ih,x,y,w,h].every(Number.isFinite)||iw<=0||ih<=0||w<=0||h<=0)return null;
 const factor=Math.min(w/iw,h/ih),width=iw*factor,height=ih*factor;
 return {x:x+(w-width)/2,y:y+(h-height)*clamp(finite(anchorY,.5),0,1),width,height};
}
function drawSprite(ctx,img,x,y,w,h,anchorY=.5){
 if(!ctx||!img||img.complete===false)return false;
 const rect=fitRect(img.naturalWidth??img.width,img.naturalHeight??img.height,x,y,w,h,anchorY);
 if(!rect)return false;ctx.drawImage(img,rect.x,rect.y,rect.width,rect.height);return true;
}
const assetPath=src=>spritePath(src)||(typeof src==='string'&&/^\/assets\/devil-tools\/neon-nuisances\/(?:accessories|habitats|furniture|badges|eggs)\/[a-z0-9_-]+\.svg$/.test(src)?src:'');
function imageSource(pet){
 for(const value of [pet?.idle,pet?.image,pet?.portrait,pet?.svg]){const safe=spritePath(value);if(safe)return safe}
 return '';
}
function setImage(img,source,{sizes,revision='20261201-qt-universal2-pose2',lazy=true}={}){
 if(!img)return false;const safe=assetPath(source);
 const target=safe?safe+'?v='+revision:'';
 const running=activeReactions.get(img);
 // Repeated rendering of the same base must not cut off a care reaction.
 if(running&&target!==running.base){clearTimeout(running.timer);activeReactions.delete(img)}
 if(!safe){const old=prepared.get(img);if(old?.onError)img.removeEventListener?.('error',old.onError);prepared.delete(img);img.removeAttribute?.('src');img.removeAttribute?.('srcset');img.removeAttribute?.('sizes');return false}
 if(!(running&&target===running.base&&img.getAttribute('src')===running.pose)&&img.getAttribute('src')!==target){img.removeAttribute?.('srcset');img.removeAttribute?.('sizes');img.src=target}
 img.loading=lazy?'lazy':'eager';img.decoding='async';prepareImage(img,sizes);return true;
}
const prepared=new WeakMap(),decorated=new WeakMap();
function prepareImage(img,sizes){
 if(!img)return false;
 const raw=img.getAttribute('src')||'',src=premiumPath(raw.split('?')[0]),old=prepared.get(img);sizes=sizes||old?.sizes||'(max-width: 550px) 140px, 240px';img.decoding='async';
 if(old?.raw===raw&&old?.sizes===sizes)return !!src;
 if(old?.onError)img.removeEventListener?.('error',old.onError);
 if(!src){img.removeAttribute?.('srcset');img.removeAttribute?.('sizes');if(old)prepared.delete(img);return false}
 const suffix=raw.slice(src.length),onError=()=>{
  if(prepared.get(img)?.raw!==raw||img.getAttribute('src')!==raw)return;
  img.removeAttribute?.('srcset');img.removeAttribute?.('sizes');img.removeEventListener?.('error',onError);
 };
 prepared.set(img,{raw,sizes,onError});img.sizes=sizes;img.srcset=variants(src).map(v=>v.src+suffix+' '+v.width+'w').join(', ');
 img.addEventListener?.('error',onError,{once:true});return true;
}
const typeFor=id=>Object.hasOwn(affinity,id)?affinity[id]:'feral';
function decorate(visual,item){
 if(!visual)return visual;
 const id=String(item?.species||item?.id||''),type=Object.hasOwn(landscapes,item?.affinity)?item.affinity:typeFor(id);
 const stage=clamp(Math.floor(finite(Number(item?.growth?.stage),1)),1,4);
 const image=visual.querySelector('img.pet-base-image, img.mascot-profile-master');
 prepareImage(image,visual.classList.contains('mascot-profile-art')?'(max-width: 620px) 116px, 144px':undefined);
 const kind=artKind((image?.getAttribute('src')||'').split('?')[0]),premium=kind!=='vector';
 visual.dataset.renderer='6';visual.dataset.artKind=kind;visual.dataset.affinity=type;visual.dataset.form=String(stage);
 visual.style?.setProperty('--pet-art-scale',String(premium?clamp(finite(item?.growth?.scale,1),.75,1.08):1));
 visual.classList.add('pet-render-v2','pet-render-v3','pet-render-v4','pet-render-v5','pet-render-v6');
 const parent=visual.closest('.pet-card, .mascot-profile-pet');if(parent){parent.dataset.affinity=type;parent.dataset.form=String(stage)}
 const signature=JSON.stringify([id,type,stage,kind]),old=decorated.get(visual);if(old?.signature===signature)return visual;
 for(const node of old?.nodes||[])node.remove();
 const nodes=[];if(!premium){const backdrop=scene(type,id);visual.prepend(backdrop);nodes.push(backdrop);
 for(const name of ['pet-world-light','pet-world-texture']){const layer=document.createElement('span');layer.className=name;layer.setAttribute('aria-hidden','true');visual.append(layer);nodes.push(layer)}}
 const stamp=cartoonStamp(type);visual.append(stamp);nodes.push(stamp);
 if(stage>1&&!premium){const mark=document.createElement('span');mark.className='pet-growth-crown';mark.setAttribute('aria-hidden','true');visual.append(mark);nodes.push(mark)}
 decorated.set(visual,{signature,nodes});return visual;
}
const poseCatalog=Object.freeze({"/assets/devil-tools/neon-nuisances/qt-butters-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-butters-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-butters-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-butters-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-butters-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-crush-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-crush-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-crush-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-crush-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-crush-mischief.svg"},"/assets/devil-tools/neon-nuisances/moxie-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/moxie-idle.svg","blink":"/assets/devil-tools/neon-nuisances/moxie-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/moxie-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/moxie-mischief.svg"},"/assets/devil-tools/neon-nuisances/bloop-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/bloop-idle.svg","blink":"/assets/devil-tools/neon-nuisances/bloop-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/bloop-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/bloop-mischief.svg"},"/assets/devil-tools/neon-nuisances/pippa-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/pippa-idle.svg","blink":"/assets/devil-tools/neon-nuisances/pippa-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/pippa-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/pippa-mischief.svg"},"/assets/devil-tools/neon-nuisances/nib-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/nib-idle.svg","blink":"/assets/devil-tools/neon-nuisances/nib-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/nib-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/nib-mischief.svg"},"/assets/devil-tools/neon-nuisances/glim-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/glim-idle.svg","blink":"/assets/devil-tools/neon-nuisances/glim-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/glim-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/glim-mischief.svg"},"/assets/devil-tools/neon-nuisances/zuzu-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/zuzu-idle.svg","blink":"/assets/devil-tools/neon-nuisances/zuzu-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/zuzu-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/zuzu-mischief.svg"},"/assets/devil-tools/neon-nuisances/kiki-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/kiki-idle.svg","blink":"/assets/devil-tools/neon-nuisances/kiki-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/kiki-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/kiki-mischief.svg"},"/assets/devil-tools/neon-nuisances/emberbun-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/emberbun-idle.svg","blink":"/assets/devil-tools/neon-nuisances/emberbun-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/emberbun-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/emberbun-mischief.svg"},"/assets/devil-tools/neon-nuisances/gravebyte-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/gravebyte-idle.svg","blink":"/assets/devil-tools/neon-nuisances/gravebyte-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/gravebyte-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/gravebyte-mischief.svg"},"/assets/devil-tools/neon-nuisances/statichex-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/statichex-idle.svg","blink":"/assets/devil-tools/neon-nuisances/statichex-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/statichex-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/statichex-mischief.svg"},"/assets/devil-tools/neon-nuisances/rattlepop-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/rattlepop-idle.svg","blink":"/assets/devil-tools/neon-nuisances/rattlepop-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/rattlepop-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/rattlepop-mischief.svg"},"/assets/devil-tools/neon-nuisances/thornriot-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/thornriot-idle.svg","blink":"/assets/devil-tools/neon-nuisances/thornriot-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/thornriot-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/thornriot-mischief.svg"},"/assets/devil-tools/neon-nuisances/volt-imp-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/volt-imp-idle.svg","blink":"/assets/devil-tools/neon-nuisances/volt-imp-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/volt-imp-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/volt-imp-mischief.svg"},"/assets/devil-tools/neon-nuisances/crypt-koi-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/crypt-koi-idle.svg","blink":"/assets/devil-tools/neon-nuisances/crypt-koi-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/crypt-koi-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/crypt-koi-mischief.svg"},"/assets/devil-tools/neon-nuisances/casket-pup-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/casket-pup-idle.svg","blink":"/assets/devil-tools/neon-nuisances/casket-pup-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/casket-pup-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/casket-pup-mischief.svg"},"/assets/devil-tools/neon-nuisances/void-sprout-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/void-sprout-idle.svg","blink":"/assets/devil-tools/neon-nuisances/void-sprout-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/void-sprout-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/void-sprout-mischief.svg"},"/assets/devil-tools/neon-nuisances/minion-mouse-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/minion-mouse-idle.svg","blink":"/assets/devil-tools/neon-nuisances/minion-mouse-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/minion-mouse-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/minion-mouse-mischief.svg"},"/assets/devil-tools/neon-nuisances/mini-villain-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/mini-villain-idle.svg","blink":"/assets/devil-tools/neon-nuisances/mini-villain-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/mini-villain-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/mini-villain-mischief.svg"},"/assets/devil-tools/neon-nuisances/mini-eddie-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/mini-eddie-idle.svg","blink":"/assets/devil-tools/neon-nuisances/mini-eddie-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/mini-eddie-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/mini-eddie-mischief.svg"},"/assets/devil-tools/neon-nuisances/gutterkit-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/gutterkit-idle.svg","blink":"/assets/devil-tools/neon-nuisances/gutterkit-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/gutterkit-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/gutterkit-mischief.svg"},"/assets/devil-tools/neon-nuisances/chunky-monkey-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/chunky-monkey-idle.svg","blink":"/assets/devil-tools/neon-nuisances/chunky-monkey-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/chunky-monkey-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/chunky-monkey-mischief.svg"},"/assets/devil-tools/neon-nuisances/boo-thang-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/boo-thang-idle.svg","blink":"/assets/devil-tools/neon-nuisances/boo-thang-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/boo-thang-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/boo-thang-mischief.svg"},"/assets/devil-tools/neon-nuisances/butters-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/butters-idle.svg","blink":"/assets/devil-tools/neon-nuisances/butters-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/butters-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/butters-mischief.svg"},"/assets/devil-tools/neon-nuisances/crush-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/crush-idle.svg","blink":"/assets/devil-tools/neon-nuisances/crush-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/crush-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/crush-mischief.svg"},"/assets/devil-tools/neon-nuisances/boogie-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/boogie-idle.svg","blink":"/assets/devil-tools/neon-nuisances/boogie-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/boogie-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/boogie-mischief.svg"},"/assets/devil-tools/neon-nuisances/lydibug-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/lydibug-idle.svg","blink":"/assets/devil-tools/neon-nuisances/lydibug-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/lydibug-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/lydibug-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-moxie-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-moxie-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-moxie-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-moxie-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-moxie-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-bloop-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-bloop-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-bloop-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-bloop-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-bloop-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-nib-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-nib-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-nib-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-nib-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-nib-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-glim-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-glim-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-glim-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-glim-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-glim-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-zuzu-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-zuzu-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-zuzu-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-zuzu-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-zuzu-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-kiki-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-kiki-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-kiki-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-kiki-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-kiki-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-emberbun-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-emberbun-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-emberbun-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-emberbun-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-emberbun-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-pippa-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-pippa-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-pippa-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-pippa-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-pippa-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-gravebyte-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-gravebyte-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-gravebyte-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-gravebyte-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-gravebyte-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-statichex-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-statichex-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-statichex-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-statichex-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-statichex-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-rattlepop-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-rattlepop-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-rattlepop-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-rattlepop-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-rattlepop-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-thornriot-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-thornriot-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-thornriot-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-thornriot-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-thornriot-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-volt-imp-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-volt-imp-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-volt-imp-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-volt-imp-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-volt-imp-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-crypt-koi-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-crypt-koi-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-crypt-koi-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-crypt-koi-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-crypt-koi-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-casket-pup-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-casket-pup-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-casket-pup-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-casket-pup-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-casket-pup-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-void-sprout-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-void-sprout-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-void-sprout-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-void-sprout-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-void-sprout-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-gutterkit-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-gutterkit-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-gutterkit-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-gutterkit-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-gutterkit-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-sootsnoot-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-sootsnoot-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-sootsnoot-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-sootsnoot-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-sootsnoot-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-rumblefluff-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-rumblefluff-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-rumblefluff-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-rumblefluff-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-rumblefluff-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-glittergob-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-glittergob-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-glittergob-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-glittergob-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-glittergob-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-craggle-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-craggle-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-craggle-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-craggle-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-craggle-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-prismare-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-prismare-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-prismare-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-prismare-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-prismare-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-minion-mouse-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-minion-mouse-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-minion-mouse-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-minion-mouse-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-minion-mouse-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-mini-villain-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-mini-villain-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-mini-villain-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-mini-villain-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-mini-villain-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-mini-eddie-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-mini-eddie-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-mini-eddie-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-mini-eddie-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-mini-eddie-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-chunky-monkey-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-chunky-monkey-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-chunky-monkey-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-chunky-monkey-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-chunky-monkey-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-boo-thang-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-boo-thang-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-boo-thang-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-boo-thang-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-boo-thang-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-lydibug-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-lydibug-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-lydibug-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-lydibug-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-lydibug-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-boogie-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-boogie-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-boogie-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-boogie-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-boogie-mischief.svg"},"/assets/devil-tools/neon-nuisances/evolutions/qt-minion-mouse-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/evolutions/qt-minion-mouse-idle.svg","blink":"/assets/devil-tools/neon-nuisances/evolutions/qt-minion-mouse-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/evolutions/qt-minion-mouse-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/evolutions/qt-minion-mouse-mischief.svg"},"/assets/devil-tools/neon-nuisances/evolutions/qt-mini-villain-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/evolutions/qt-mini-villain-idle.svg","blink":"/assets/devil-tools/neon-nuisances/evolutions/qt-mini-villain-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/evolutions/qt-mini-villain-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/evolutions/qt-mini-villain-mischief.svg"},"/assets/devil-tools/neon-nuisances/evolutions/qt-mini-eddie-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/evolutions/qt-mini-eddie-idle.svg","blink":"/assets/devil-tools/neon-nuisances/evolutions/qt-mini-eddie-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/evolutions/qt-mini-eddie-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/evolutions/qt-mini-eddie-mischief.svg"},"/assets/devil-tools/neon-nuisances/evolutions/qt-boo-thang-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/evolutions/qt-boo-thang-idle.svg","blink":"/assets/devil-tools/neon-nuisances/evolutions/qt-boo-thang-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/evolutions/qt-boo-thang-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/evolutions/qt-boo-thang-mischief.svg"},"/assets/devil-tools/neon-nuisances/evolutions/qt-lydibug-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/evolutions/qt-lydibug-idle.svg","blink":"/assets/devil-tools/neon-nuisances/evolutions/qt-lydibug-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/evolutions/qt-lydibug-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/evolutions/qt-lydibug-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-havoc-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-havoc-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-havoc-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-havoc-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-havoc-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-rascal-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-rascal-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-rascal-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-rascal-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-rascal-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-foxfire-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-foxfire-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-foxfire-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-foxfire-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-foxfire-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-rosie-gills-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-rosie-gills-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-rosie-gills-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-rosie-gills-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-rosie-gills-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-mayhem-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-mayhem-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-mayhem-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-mayhem-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-mayhem-mischief.svg"},"/assets/devil-tools/neon-nuisances/qt-riot-idle.svg":{"idle":"/assets/devil-tools/neon-nuisances/qt-riot-idle.svg","blink":"/assets/devil-tools/neon-nuisances/qt-riot-blink.svg","bounce":"/assets/devil-tools/neon-nuisances/qt-riot-bounce.svg","mischief":"/assets/devil-tools/neon-nuisances/qt-riot-mischief.svg"}});

// Source-space atlas frames and equipment anchors are explicit, never guessed from filenames.
// The caller owns the animation clock; there are no background loops or asset fetches.
function frameAt(clip,elapsed=0,reducedMotion=false){
 if(!Array.isArray(clip?.frames)||!clip.frames.length||clip.frames.length>256)return -1;
 const durations=clip.frames.map(f=>f?.ms);
 if(!durations.every(ms=>Number.isFinite(ms)&&ms>=16&&ms<=60000))return -1;
 if(reducedMotion)return 0;
 const total=durations.reduce((a,b)=>a+b,0),time=Math.max(0,finite(elapsed,0));
 let pos=clip.loop===true?time%total:Math.min(time,total-1);
 for(let i=0;i<durations.length;i++){if(pos<durations[i])return i;pos-=durations[i]}
 return durations.length-1;
}
function drawAtlasFrame(ctx,img,frame,x,y,w,h,anchorY=1){
 if(!ctx||!img||img.complete===false)return false;
 const iw=img.naturalWidth??img.width,ih=img.naturalHeight??img.height;
 if(!frame||![frame.x,frame.y,frame.w,frame.h,iw,ih].every(Number.isFinite)||frame.x<0||frame.y<0||frame.w<=0||frame.h<=0||frame.x+frame.w>iw||frame.y+frame.h>ih)return false;
 const dst=fitRect(frame.w,frame.h,x,y,w,h,anchorY);if(!dst)return false;
 ctx.drawImage(img,frame.x,frame.y,frame.w,frame.h,dst.x,dst.y,dst.width,dst.height);return true;
}
// Normalized coordinates in the exact padded character composition.
// The art author specifies anchor rectangle; unknown gear retains the legacy overlay.
function anchorRect(body,anchor){
 if(!body||!anchor||![body.x,body.y,body.width,body.height,anchor.x,anchor.y,anchor.w,anchor.h].every(Number.isFinite))return null;
 if(body.width<=0||body.height<=0||anchor.x<0||anchor.y<0||anchor.w<=0||anchor.h<=0||anchor.x+anchor.w>1.000001||anchor.y+anchor.h>1.000001)return null;
 return {x:body.x+anchor.x*body.width,y:body.y+anchor.y*body.height,width:anchor.w*body.width,height:anchor.h*body.height};
}
function resolvePose(source,pose){
 if(typeof source!=='string')return source;
 const i=source.indexOf('?'),path=i<0?source:source.slice(0,i),suffix=i<0?'':source.slice(i);
 if(!spritePath(path)||!Object.hasOwn(poseCatalog,path))return source;
 const set=poseCatalog[path],next=Object.hasOwn(set,pose)?spritePath(set[pose]):'';
 return next?next+suffix:source;
}
const reactionPose=Object.freeze({feed:'bounce',play:'mischief',rest:'blink',talk:'blink',cuddle:'bounce',groom:'mischief'});
function poseForAction(action){return Object.hasOwn(reactionPose,action)?reactionPose[action]:'idle'}
const activeReactions=new WeakMap();
function reactImage(img,action,duration=1500){
 if(!img)return false;
 const previous=activeReactions.get(img);
 if(previous){clearTimeout(previous.timer);if(img.getAttribute('src')===previous.pose){img.src=previous.base;prepareImage(img)}activeReactions.delete(img)}
 if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return false;
 const base=img.getAttribute('src')||'',pose=resolvePose(base,poseForAction(action));
 if(!pose||pose===base)return false;
 img.src=pose;prepareImage(img);
 const state={base,pose,timer:null};activeReactions.set(img,state);
 state.timer=setTimeout(()=>{if(activeReactions.get(img)!==state)return;activeReactions.delete(img);if(img.getAttribute('src')===pose){img.src=base;prepareImage(img)}},clamp(finite(duration,1500),100,5000));
 return true;
}

window.KnightfallSpriteRenderer=Object.freeze({spritePath,assetPath,imageSource,setImage,variants,chooseSprite,fitRect,drawSprite,prepareImage,frameAt,drawAtlasFrame,anchorRect,resolvePose,poseForAction,reactImage});
window.KnightfallPetRenderer=Object.freeze({decorate,typeFor,premiumPath,qtVectorPath,artKind,prepareImage,artDirection:'cinematic-companion-v6'});
})();
