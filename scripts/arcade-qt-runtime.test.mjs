import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=readFileSync('public/arcade/qt-runtime.js','utf8');
function fixture(){
 const listeners=new Map(),frames=new Map();let next=0;
 const qt={surface(canvas,ctx,w,h,dpr){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.scale=w;return dpr},
  actor(source){return {source}},drawLayers(){return 3},compileClip(clip){return {compiled:clip}},sample(){return 'frame'}};
 const sprite={drawSprite(){return true}};
 const document={hidden:false,scripts:[],head:{append(){}},createElement(){return {dataset:{},addEventListener(){}}},addEventListener(k,fn){listeners.set(k,fn)},removeEventListener(k){listeners.delete(k)}};
 const window={KnightfallQT2D:qt,KnightfallSpriteRenderer:sprite,devicePixelRatio:3};
 const sandbox={window,document,location:{href:'https://ash-fall.com/arcade/test.html'},URL,requestAnimationFrame(fn){const id=++next;frames.set(id,fn);return id},cancelAnimationFrame(id){frames.delete(id)},Math,Number};
 runInNewContext(source,sandbox);
 return {api:window.KnightfallArcadeQT,document,listeners,frames};
}
test('QT adapter delegates surfaces and character composition to the shared renderer',()=>{
 const f=fixture(),canvas={width:0,height:0},ctx={scale:0};
 assert.equal(f.api.surface(canvas,ctx,320,180,2),2);
 assert.equal(canvas.width,640);assert.equal(canvas.height,360);
 assert.equal(ctx.scale,320);
 assert.equal(f.api.actor('/assets/devil-tools/neon-nuisances/qt-mayhem-idle.svg').source,'/assets/devil-tools/neon-nuisances/qt-mayhem-idle.svg');
 assert.equal(f.api.drawLayers({}, {}, []),3);
 assert.equal(JSON.stringify(f.api.compileClip({frames:[]})),JSON.stringify({compiled:{frames:[]}}));
 assert.equal(f.api.sample({},0,false),'frame');
});
test('logical pointer coordinates scale CSS pixels to game coordinates and clamp edges',()=>{
 const f=fixture(),canvas={getBoundingClientRect(){return {left:10,top:20,width:200,height:100}}};
 assert.equal(JSON.stringify(f.api.point(canvas,{clientX:110,clientY:70},800,400)),JSON.stringify({x:400,y:200}));
 assert.equal(JSON.stringify(f.api.point(canvas,{clientX:-50,clientY:900},800,400)),JSON.stringify({x:0,y:400}));
 assert.equal(f.api.point(canvas,{clientX:1,clientY:1},0,400),null);
});
test('animation loop clamps delta and stops scheduling while hidden',()=>{
 const f=fixture(),ticks=[];
 const loop=f.api.createLoop({update:(dt,now)=>ticks.push(['update',dt,now]),draw:now=>ticks.push(['draw',now])});
 assert.equal(loop.start(),true);assert.equal(loop.scheduled,true);
 const first=[...f.frames.values()][0];f.frames.clear();first(100);
 assert.deepEqual(ticks,[['update',0,100],['draw',100]]);
 assert.equal(loop.scheduled,true);
 const second=[...f.frames.values()][0];f.frames.clear();second(500);
 assert.equal(ticks[2][1],.05,'large frame gaps must be clamped');
 assert.equal(ticks[3][0],'draw');
 f.document.hidden=true;f.listeners.get('visibilitychange')();
 assert.equal(loop.scheduled,false);
 f.document.hidden=false;f.listeners.get('visibilitychange')();
 assert.equal(loop.scheduled,true);
 loop.destroy();assert.equal(f.listeners.has('visibilitychange'),false);
 assert.equal(loop.start(),false);
});
test('loop can be stopped and restarted without stale frames rescheduling',()=>{
 const f=fixture(),loop=f.api.createLoop({update(){},draw(){}});
 loop.start();const stale=[...f.frames.values()][0];loop.stop();assert.equal(loop.scheduled,false);
 stale(1000);assert.equal(loop.scheduled,false);
 loop.start();assert.equal(loop.scheduled,true);loop.destroy();
});
