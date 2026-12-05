/* Knightfall arcade runtime adapter for the shared QT2D renderer.
 * Game rules remain in each game's simulation. This module owns only canvas
 * composition, logical coordinates and a visibility-aware animation clock.
 */
(()=>{'use strict';
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const finite=Number.isFinite;
let rendererPromise=null;
function loadScript(src){
 return new Promise((resolve,reject)=>{
  const existing=[...document.scripts].find(script=>script.src===new URL(src,location.href).href);
  if(existing){if(existing.dataset.kfLoaded==='true')return resolve();existing.addEventListener('load',resolve,{once:true});existing.addEventListener('error',reject,{once:true});return}
  const script=document.createElement('script');script.src=src;script.async=false;
  script.addEventListener('load',()=>{script.dataset.kfLoaded='true';resolve()},{once:true});
  script.addEventListener('error',()=>reject(new Error('Unable to load '+src)),{once:true});
  document.head.append(script);
 });
}
async function load(){
 if(window.KnightfallQT2D&&window.KnightfallSpriteRenderer)return window.KnightfallQT2D;
 if(!rendererPromise)rendererPromise=(async()=>{
  await loadScript('/mascot-renderer.js?v=53c8690cad8ff771');
  await loadScript('/mascot-qt2d.js?v=93f0756ce7bff489');
  if(!window.KnightfallQT2D||!window.KnightfallSpriteRenderer)throw new Error('Knightfall QT2D renderer did not initialize');
  return window.KnightfallQT2D;
 })().catch(error=>{rendererPromise=null;throw error});
 return rendererPromise;
}
function surface(canvas,ctx,width,height,dpr=window.devicePixelRatio||1){
 const qt=window.KnightfallQT2D;
 if(!qt?.surface)throw new Error('Call KnightfallArcadeQT.load() before configuring a QT2D surface');
 if(!canvas||!ctx||![width,height,dpr].every(finite)||width<=0||height<=0)return 1;
 return qt.surface(canvas,ctx,width,height,Math.min(2,Math.max(1,dpr)));
}
function actor(source,pixels=128,dpr=1){
 const qt=window.KnightfallQT2D;
 if(!qt?.actor)throw new Error('Call KnightfallArcadeQT.load() before creating a QT2D actor');
 return qt.actor(source,pixels,dpr);
}
function drawLayers(ctx,body,parts){
 const qt=window.KnightfallQT2D;
 if(!qt?.drawLayers)throw new Error('Call KnightfallArcadeQT.load() before drawing QT2D layers');
 return qt.drawLayers(ctx,body,parts);
}
function compileClip(clip){
 const qt=window.KnightfallQT2D;
 if(!qt?.compileClip)throw new Error('Call KnightfallArcadeQT.load() before compiling a QT2D clip');
 return qt.compileClip(clip);
}
function sample(clip,elapsed,reducedMotion){
 const qt=window.KnightfallQT2D;
 if(!qt?.sample)throw new Error('Call KnightfallArcadeQT.load() before sampling a QT2D clip');
 return qt.sample(clip,elapsed,reducedMotion);
}
function point(canvas,event,width,height){
 if(!canvas||!event||![width,height].every(finite)||width<=0||height<=0)return null;
 const rect=canvas.getBoundingClientRect();
 if(!rect.width||!rect.height)return null;
 return {x:clamp((event.clientX-rect.left)*width/rect.width,0,width),
  y:clamp((event.clientY-rect.top)*height/rect.height,0,height)};
}
function createLoop({update,draw,maxDelta=.05}={}){
 if(typeof update!=='function'||typeof draw!=='function')throw new TypeError('QT arcade loop requires update and draw callbacks');
 const cap=finite(maxDelta)?clamp(maxDelta,.008,.1):.05;
 let running=false,destroyed=false,frameId=0,last=0;
 const hidden=()=>document.hidden===true;
 function schedule(){if(!running||destroyed||hidden()||frameId)return;frameId=requestAnimationFrame(tick)}
 function tick(now){
  frameId=0;if(!running||destroyed||hidden())return;
  const dt=last?clamp((now-last)/1000,0,cap):0;last=now;
  update(dt,now);draw(now);schedule();
 }
 function onVisibility(){
  if(hidden()){if(frameId)cancelAnimationFrame(frameId);frameId=0;last=0}
  else{last=0;schedule()}
 }
 document.addEventListener('visibilitychange',onVisibility);
 return Object.freeze({
  start(){if(destroyed)return false;running=true;last=0;schedule();return true},
  stop(){running=false;if(frameId)cancelAnimationFrame(frameId);frameId=0;last=0},
  invalidate(){if(running)schedule()},
  destroy(){if(destroyed)return;running=false;destroyed=true;if(frameId)cancelAnimationFrame(frameId);frameId=0;document.removeEventListener('visibilitychange',onVisibility)},
  get running(){return running&&!destroyed},
  get scheduled(){return frameId!==0}
 });
}
window.KnightfallArcadeQT=Object.freeze({load,surface,actor,drawLayers,compileClip,sample,point,createLoop});
})();