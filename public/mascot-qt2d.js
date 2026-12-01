/* Knightfall QT 2D composition: shared by pet views, games and local authoring. */
(()=>{'use strict';
const r=window.KnightfallSpriteRenderer;if(!r)return;
const finite=Number.isFinite,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const gearPath=p=>typeof p==='string'&&/^\/assets\/devil-tools\/neon-nuisances\/accessories\/[a-z0-9_-]+\.svg$/.test(p)?p:'';
const full=Object.freeze({x:0,y:0,w:1,h:1});
const calibrations=Object.create(null); // Only reviewed, authored placements belong in this registry.
for(const entry of window.KnightfallQTApprovedPlacements||[]){if(entry&&/^[a-z0-9-]+$/.test(entry.species)&&Number.isInteger(entry.stage)&&entry.stage>=1&&entry.stage<=4&&gearPath(entry.asset)&&validAnchor(entry.anchor))calibrations[entry.species+':'+entry.stage+':'+entry.asset]=Object.freeze({...entry.anchor})}
function validAnchor(a){return !!r.anchorRect({x:0,y:0,width:1,height:1},a)}
function calibration(species,stage,asset){
 const key=String(species)+':'+stage+':'+asset;
 return Object.hasOwn(calibrations,key)?calibrations[key]:full;
}
function compileClip(clip){
 if(!Array.isArray(clip?.frames)||!clip.frames.length||clip.frames.length>256)return null;
 let total=0;const ends=[],frames=[];
 for(const f of clip.frames){if(!f||!finite(f.ms)||f.ms<16||f.ms>60000)return null;total+=f.ms;ends.push(total);frames.push(Object.freeze({...f}))}
 return Object.freeze({frames:Object.freeze(frames),ends:Object.freeze(ends),total,loop:clip.loop===true});
}
function sample(clip,elapsed=0,reduced=false){
 if(!clip||!clip.total)return null;
 const time=Math.max(0,finite(elapsed)?elapsed:0),p=reduced?0:clip.loop?time%clip.total:Math.min(time,clip.total-1);
 let lo=0,hi=clip.ends.length-1;while(lo<hi){const mid=(lo+hi)>>1;if(p<clip.ends[mid])hi=mid;else lo=mid+1}
 return clip.frames[lo];
}
function layout(body,parts){
 if(!body||!Array.isArray(parts))return [];
 return parts.slice(0,16).map((p,i)=>({p,i})).filter(({p})=>p&&validAnchor(p.anchor||full)).sort((a,b)=>(finite(a.p.z)?a.p.z:0)-(finite(b.p.z)?b.p.z:0)||a.i-b.i).map(({p})=>({...p,rect:r.anchorRect(body,p.anchor||full)}));
}
function drawLayers(ctx,body,parts){
 let drawn=0;for(const p of layout(body,parts)){const b=p.rect;if(r.drawSprite(ctx,p.image,b.x,b.y,b.width,b.height,1))drawn++}return drawn;
}
function applyGear(node,pet,asset){
 if(!node)return false;
 const a=gearPath(asset)?calibration(pet?.species||pet?.id,pet?.growth?.stage||1,asset):full;
 // Reused room/equipment nodes must not retain another form's calibrated placement.
 if(a===full){
  if(node.dataset?.qtCalibrated==='true'){
   for(const key of ['x','y','w','h'])node.style.removeProperty('--qt-gear-'+key);
   delete node.dataset.qtCalibrated;
  }
  return false;
 }
 for(const [key,value] of Object.entries({x:a.x,y:a.y,w:a.w,h:a.h}))node.style.setProperty('--qt-gear-'+key,String(value*100)+'%');
 node.dataset.qtCalibrated='true';return true;
}
// A bounded decoded-image cache, shared only for static artwork, not member data.
const images=new Map(),maxImages=24;
function loadSprite(source,pixels=128,dpr=1){
 const path=r.chooseSprite(source,pixels,dpr)||gearPath(source);if(!path)return null;
 if(images.has(path)){const img=images.get(path);images.delete(path);images.set(path,img);return img}
 const img=new Image();img.decoding='async';img.addEventListener('error',()=>{if(images.get(path)===img)images.delete(path)},{once:true});img.src=path;
 images.set(path,img);while(images.size>maxImages)images.delete(images.keys().next().value);return img;
}
const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
const reduced=()=>motion?.matches===true;
const gameAtlases=Object.freeze({...{...{...{...{...{...{...{...{"/assets/devil-tools/neon-nuisances/pippa-idle.svg":{path:"/assets/devil-tools/neon-nuisances/qt-atlases/pippa.svg",frames:{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}}},...{"/assets/devil-tools/neon-nuisances/qt-bloop-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-bloop.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}},"/assets/devil-tools/neon-nuisances/qt-nib-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-nib.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}}}},...{"/assets/devil-tools/neon-nuisances/qt-zuzu-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-zuzu.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}},"/assets/devil-tools/neon-nuisances/qt-kiki-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-kiki.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}},"/assets/devil-tools/neon-nuisances/qt-emberbun-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-emberbun.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}}}},...{"/assets/devil-tools/neon-nuisances/qt-pippa-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-pippa.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}},"/assets/devil-tools/neon-nuisances/qt-gravebyte-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-gravebyte.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}},"/assets/devil-tools/neon-nuisances/qt-statichex-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-statichex.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}},"/assets/devil-tools/neon-nuisances/qt-rattlepop-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-rattlepop.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}},"/assets/devil-tools/neon-nuisances/qt-thornriot-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-thornriot.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}}}},...{"/assets/devil-tools/neon-nuisances/qt-volt-imp-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-volt-imp.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}},"/assets/devil-tools/neon-nuisances/qt-crypt-koi-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-crypt-koi.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}},"/assets/devil-tools/neon-nuisances/qt-casket-pup-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-casket-pup.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}},"/assets/devil-tools/neon-nuisances/qt-void-sprout-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-void-sprout.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}},"/assets/devil-tools/neon-nuisances/qt-gutterkit-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-gutterkit.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}}}},...{"/assets/devil-tools/neon-nuisances/qt-sootsnoot-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-sootsnoot.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}},"/assets/devil-tools/neon-nuisances/qt-rumblefluff-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-rumblefluff.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}},"/assets/devil-tools/neon-nuisances/qt-glittergob-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-glittergob.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}},"/assets/devil-tools/neon-nuisances/qt-craggle-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-craggle.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}},"/assets/devil-tools/neon-nuisances/qt-prismare-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-prismare.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}}}},...{"/assets/devil-tools/neon-nuisances/qt-minion-mouse-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-minion-mouse.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}},"/assets/devil-tools/neon-nuisances/qt-mini-villain-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-mini-villain.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}},"/assets/devil-tools/neon-nuisances/qt-mini-eddie-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-mini-eddie.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}},"/assets/devil-tools/neon-nuisances/qt-chunky-monkey-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-chunky-monkey.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}},"/assets/devil-tools/neon-nuisances/qt-boo-thang-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-boo-thang.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}},"/assets/devil-tools/neon-nuisances/qt-lydibug-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-lydibug.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}},"/assets/devil-tools/neon-nuisances/qt-boogie-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-boogie.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}},"/assets/devil-tools/neon-nuisances/evolutions/qt-minion-mouse-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-minion-mouse-evolved.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}},"/assets/devil-tools/neon-nuisances/evolutions/qt-mini-villain-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-mini-villain-evolved.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}},"/assets/devil-tools/neon-nuisances/evolutions/qt-mini-eddie-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-mini-eddie-evolved.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}},"/assets/devil-tools/neon-nuisances/evolutions/qt-boo-thang-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-boo-thang-evolved.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}},"/assets/devil-tools/neon-nuisances/evolutions/qt-lydibug-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-lydibug-evolved.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}}}},...{"/assets/devil-tools/neon-nuisances/qt-moxie-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-moxie.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}},"/assets/devil-tools/neon-nuisances/qt-glim-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-glim.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}}}},...{"/assets/devil-tools/neon-nuisances/qt-butters-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-butters.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}},"/assets/devil-tools/neon-nuisances/qt-crush-idle.svg":{"path":"/assets/devil-tools/neon-nuisances/qt-atlases/qt-crush.svg","frames":{"idle":{"x":2,"y":2,"w":256,"h":256},"blink":{"x":262,"y":2,"w":256,"h":256},"bounce":{"x":2,"y":262,"w":256,"h":256},"mischief":{"x":262,"y":262,"w":256,"h":256}}}}});
function actor(source,pixels=128,dpr=1){
 const atlas=Object.hasOwn(gameAtlases,source)?gameAtlases[source]:null;
 let sheet=null;if(atlas){sheet=new Image();sheet.decoding='async';sheet.src=atlas.path+'?v=20261201-1'}
 const idle=atlas?null:loadSprite(source,pixels,dpr);if(!atlas&&!idle)return null;
 let fallback=null;let pose='idle',since=0,until=0,posed=null;
 return {setPose(next,now,duration=450){
  if(!['idle','blink','bounce','mischief'].includes(next)||!finite(now))return;
  pose=next;since=now;until=now+clamp(finite(duration)?duration:450,16,5000);
  const asset=r.resolvePose(source,next);posed=atlas||asset===source||reduced()?null:loadSprite(asset,pixels,dpr);
 },draw(ctx,x,y,w,h,now=0){
  const animated=!reduced()&&now>=since&&now<until&&pose!=='idle';
  const offset=animated&&pose==='bounce'?Math.sin(Math.PI*clamp((now-since)/(until-since),0,1))*Math.min(4,h*.05):0;
  if(atlas&&sheet.complete&&sheet.naturalWidth>0&&r.drawAtlasFrame(ctx,sheet,atlas.frames[animated?pose:'idle']||atlas.frames.idle,x,y-offset,w,h,1))return true;
  // Keep current-stage art visible while the atlas loads or if it is unusable.
  if(atlas)fallback||=loadSprite(source,pixels,dpr);
  const image=animated&&posed?.complete&&posed.naturalWidth?posed:idle||fallback;
  return r.drawSprite(ctx,image,x,y-offset,w,h,1);
 }};
}
function surface(canvas,ctx,w,h,dpr=1){
 if(!canvas||!ctx||![w,h,dpr].every(finite)||w<=0||h<=0)return 1;
 const ratio=Math.min(clamp(dpr,1,2),Math.sqrt(1600000/(w*h)));
 const scale=ratio,bw=Math.max(1,Math.floor(w*scale)),bh=Math.max(1,Math.floor(h*scale));
 if(canvas.width!==bw)canvas.width=bw;if(canvas.height!==bh)canvas.height=bh;
 ctx.setTransform(bw/w,0,0,bh/h,0,0);return scale;
}
function atlasLayout(count,cell=256,padding=2){
 if(!Number.isSafeInteger(count)||count<1||count>64||!Number.isSafeInteger(cell)||cell<32||cell>512||!Number.isSafeInteger(padding)||padding<0||padding>16)return null;
 const pitch=cell+padding*2,cols=Math.ceil(Math.sqrt(count)),rows=Math.ceil(count/cols),width=cols*pitch,height=rows*pitch;
 if(width>4096||height>4096||width*height>8000000)return null;
 return {width,height,frames:Array.from({length:count},(_,i)=>({x:i%cols*pitch+padding,y:Math.floor(i/cols)*pitch+padding,w:cell,h:cell}))};
}
window.KnightfallQT2D=Object.freeze({compileClip,sample,layout,drawLayers,validAnchor,calibration,applyGear,gearPath,loadSprite,actor,surface,atlasLayout});
})();
