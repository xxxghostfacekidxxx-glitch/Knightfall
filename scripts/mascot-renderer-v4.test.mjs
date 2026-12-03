import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../public/mascot-renderer.js',import.meta.url),'utf8');
function fixture(overrides={}){
 const make=()=>({dataset:{},children:[],classList:{add(){},contains(){return false}},style:{setProperty(k,v){this[k]=v}},setAttribute(){},append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n)}},prepend(n){n.parent=this;this.children.unshift(n)},remove(){if(this.parent)this.parent.children=this.parent.children.filter(n=>n!==this)}});
 const window={...overrides.window};runInNewContext(source,{window,document:{createElement:make,createElementNS:make},...overrides.context});
 const renderer=window.KnightfallPetRenderer;
 return {renderer,make,sprites:window.KnightfallSpriteRenderer};
}
const path='/assets/devil-tools/neon-nuisances/hollow-harvest/gourdmaw-256.webp';
test('premium asset path accepts only documented local variants',()=>{
 const {renderer:r}=fixture();
 for(const s of [path,'/assets/devil-tools/neon-nuisances/premium/fox/young-512.webp'])assert.equal(r.premiumPath(s),s);
 for(const s of ['https://external.test/young-256.webp',path+'?bad=1',path.replace('gourdmaw','../gourdmaw'),path.replace('256','999'),null,{}])assert.equal(r.premiumPath(s),'');
});
test('responsive variants and asynchronous decoding; legacy art remains untouched',()=>{
 const {renderer:r}=fixture();
 const img={getAttribute:()=>path+'?v=1'};
 assert.equal(r.prepareImage(img),true);assert.equal(img.decoding,'async');
 for(const w of [128,256,512,1024])assert.ok(img.srcset.includes('-'+w+'.webp?v=1 '+w+'w'));
 const legacy={getAttribute:()=>'/assets/devil-tools/neon-nuisances/pippa.svg'};
 assert.equal(r.prepareImage(legacy),false);assert.equal(legacy.srcset,undefined);
});
test('fourth form preserved, no artificial texture over premium art, idempotent decoration',()=>{
 const {renderer:r,make}=fixture();
 const visual=make(),parent=make(),img={getAttribute:()=>path};visual.querySelector=()=>img;visual.closest=()=>parent;
 r.decorate(visual,{id:'pumpkin-bandit',growth:{stage:4}});
 assert.equal(visual.dataset.form,'4');assert.equal(parent.dataset.form,'4');assert.equal(visual.dataset.artKind,'raster');assert.equal(visual.children.length,1);
 r.decorate(visual,{id:'pumpkin-bandit',growth:{stage:4}});assert.equal(visual.children.length,1);
 assert.equal(r.typeFor('boogie'),'neon');assert.equal(r.typeFor('pippa'),'ember');
 const legacy=make();legacy.querySelector=()=>({getAttribute:()=>'/assets/devil-tools/neon-nuisances/pippa.svg'});legacy.closest=()=>null;
 r.decorate(legacy,{id:'pippa',growth:{stage:2}});assert.equal(legacy.dataset.artKind,'vector');assert.equal(legacy.children.length,5);
});

test('state changes preserve custom layers and refresh scale',()=>{
 const {renderer:r,make}=fixture();const visual=make(),own=make();visual.append(own);visual.closest=()=>null;
 let src=path;const img={getAttribute:()=>src,removeAttribute(k){delete this[k]}};visual.querySelector=()=>img;
 r.decorate(visual,{species:'pumpkin-bandit',growth:{stage:1,scale:.82}});r.decorate(visual,{species:'pumpkin-bandit',growth:{stage:4,scale:1.08}});
 assert.equal(visual.dataset.form,'4');assert.equal(visual.style['--pet-art-scale'],'1.08');assert.equal(visual.children.length,2);
 src='/assets/devil-tools/neon-nuisances/pippa.svg';r.decorate(visual,{id:'pippa',growth:{stage:2}});
 assert.equal(visual.dataset.artKind,'vector');assert.equal(visual.children.length,6);assert.ok(visual.children.includes(own));assert.equal(img.srcset,undefined);
 assert.equal(r.typeFor('constructor'),'feral');assert.equal(r.typeFor('__proto__'),'feral');
});
test('canvas sprites retain proportions and select density-aware local assets',()=>{
 const {sprites:r}=fixture();assert.equal(r.chooseSprite(path,65,2),path);assert.equal(r.chooseSprite(path,60,1),path.replace('256','128'));assert.equal(r.chooseSprite(path,500,3),path.replace('256','1024'));assert.equal(r.chooseSprite('https://other.test/a.webp',65,2),'');
 const f=r.fitRect(200,100,10,20,100,100,1);assert.deepEqual([f.x,f.y,f.width,f.height],[10,70,100,50]);assert.equal(r.fitRect(0,100,0,0,10,10),null);
 const calls=[];assert.equal(r.drawSprite({drawImage(...a){calls.push(a)}},{complete:true,naturalWidth:200,naturalHeight:100},10,20,100,100,1),true);assert.deepEqual(calls[0].slice(1),[10,70,100,50]);assert.equal(r.drawSprite({}, {complete:false},0,0,10,10),false);
});
test('responsive setup preserves cache revision and clears failed candidates once',()=>{
 const {renderer:r}=fixture();let handler,removed=0,raw=path+'?v=5';const img={getAttribute:()=>raw,addEventListener(k,fn){handler=fn},removeEventListener(){removed++},removeAttribute(k){delete this[k]}};
 r.prepareImage(img);const first=handler;r.prepareImage(img);assert.equal(first,handler);assert.ok(img.srcset.includes('128.webp?v=5 128w'));handler();assert.equal(img.srcset,undefined);assert.equal(removed,1);
 raw=path.replace('256','512')+'?v=6';r.prepareImage(img);assert.ok(img.srcset.includes('1024.webp?v=6'));
});

test('timed animation clips loop, clamp, honor reduced motion and reject malformed input',()=>{
 const {sprites:r}=fixture(),clip={loop:true,frames:[{ms:100},{ms:200},{ms:50}]};
 assert.equal(r.frameAt(clip,0),0);assert.equal(r.frameAt(clip,100),1);assert.equal(r.frameAt(clip,350),0);
 assert.equal(r.frameAt({...clip,loop:false},2000),2);assert.equal(r.frameAt(clip,2000,true),0);assert.equal(r.frameAt({frames:[{ms:0}]},100),-1);
});
test('atlas frames enforce source bounds, aspect and bottom anchoring',()=>{
 const {sprites:r}=fixture(),img={complete:true,naturalWidth:512,naturalHeight:256},calls=[],ctx={drawImage(...a){calls.push(a)}};
 assert.equal(r.drawAtlasFrame(ctx,img,{x:128,y:0,w:128,h:64},0,0,100,100),true);assert.deepEqual(calls[0].slice(1),[128,0,128,64,0,50,100,50]);
 assert.equal(r.drawAtlasFrame(ctx,img,{x:500,y:0,w:32,h:32},0,0,100,100),false);assert.equal(calls.length,1);
});
test('equipment anchors are normalized against actual fitted sprite bounds',()=>{
 const {sprites:r}=fixture(),body={x:10,y:20,width:100,height:200};
 const a=r.anchorRect(body,{x:.2,y:.1,w:.5,h:.25});assert.deepEqual([a.x,a.y,a.width,a.height],[30,40,50,50]);
 assert.equal(r.anchorRect(body,{x:.9,y:0,w:.5,h:.2}),null);assert.equal(r.anchorRect(body,null),null);
});
test('pose resolver uses declared variants only and preserves revision and stage',()=>{
 const {sprites:r}=fixture(),p='/assets/devil-tools/neon-nuisances/pippa-idle.svg?v=1';
 assert.equal(r.resolvePose(p,'blink'),p.replace('-idle','-blink'));assert.equal(r.resolvePose(path,'bounce'),path);assert.equal(r.resolvePose(p,'constructor'),p);
 assert.equal(r.resolvePose('/assets/devil-tools/neon-nuisances/unlisted-idle.svg','blink'),'/assets/devil-tools/neon-nuisances/unlisted-idle.svg');
});
test('reaction restoration is race-safe and disabled by reduced motion',()=>{
 const tasks=new Map();let n=0;
 const {sprites:r}=fixture({context:{setTimeout(fn){tasks.set(++n,fn);return n},clearTimeout(id){tasks.delete(id)}}});
 const base='/assets/devil-tools/neon-nuisances/pippa-idle.svg?v=1',img={src:base,getAttribute(){return this.src}};
 assert.equal(r.reactImage(img,'feed'),true);assert.equal(img.src,base.replace('-idle','-bounce'));
 assert.equal(r.reactImage(img,'play'),true);assert.equal(img.src,base.replace('-idle','-mischief'));assert.equal(tasks.size,1);
 img.src=path;for(const fn of tasks.values())fn();assert.equal(img.src,path);
 const reduced=fixture({window:{matchMedia:()=>({matches:true})}}).sprites;img.src=base;assert.equal(reduced.reactImage(img,'play'),false);assert.equal(img.src,base);
});

test('universal image source uses server art and rejects nonlocal paths',()=>{
 const {sprites:r}=fixture(),p='/assets/devil-tools/neon-nuisances/premium/skunk-riot/idle-256.webp';
 assert.equal(r.imageSource({idle:p,image:'/assets/devil-tools/neon-nuisances/skunk-riot.svg'}),p);
 assert.equal(r.imageSource({idle:'https://bad.test/a.svg',image:p}),p);
 assert.equal(r.imageSource({species:'unknown'}),'');
 assert.equal(r.assetPath('/assets/devil-tools/neon-nuisances/accessories/witch_hat.svg'),'/assets/devil-tools/neon-nuisances/accessories/witch_hat.svg');
 assert.equal(r.assetPath('/assets/devil-tools/neon-nuisances/accessories/../x.svg'),'');
 const img={getAttribute(k){return this[k]},removeAttribute(k){delete this[k]}};
 assert.equal(r.setImage(img,p,{sizes:'72px'}),true);assert.ok(img.srcset.includes('128.webp'));assert.equal(img.sizes,'72px');
});


test('universal image setter preserves same-base reaction and cancels it on a new source',()=>{
 const timers=new Map();let seq=0,writes=0;
 const {sprites:r}=fixture({context:{setTimeout(fn){timers.set(++seq,fn);return seq},clearTimeout(id){timers.delete(id)}}});
 const base='/assets/devil-tools/neon-nuisances/pippa-idle.svg';let src='';
 const img={get src(){return src},set src(v){src=v;writes++},getAttribute(k){return k==='src'?src:this[k]},removeAttribute(k){if(k==='src')src='';else delete this[k]}};
 r.setImage(img,base);assert.equal(writes,1);r.setImage(img,base);assert.equal(writes,1);
 assert.equal(r.reactImage(img,'feed'),true);assert.ok(img.src.includes('pippa-bounce'));
 r.setImage(img,base);assert.ok(img.src.includes('pippa-bounce'));assert.equal(timers.size,1);
 r.setImage(img,path,{sizes:'72px',lazy:false});assert.equal(timers.size,0);assert.equal(img.loading,'eager');assert.equal(img.sizes,'72px');
 r.prepareImage(img);assert.equal(img.sizes,'72px');r.setImage(img,'');assert.equal(img.src,'');assert.equal(img.srcset,undefined);assert.equal(img.sizes,undefined);
});


test('QT transparent vectors preserve authored poses without raster srcsets or legacy texture',()=>{
 const {renderer:r,sprites,make}=fixture(),base='/assets/devil-tools/neon-nuisances/qt-butters-idle.svg';
 assert.equal(r.artKind(base),'qt-vector');assert.equal(r.premiumPath(base),'');
 assert.equal(r.artKind('/assets/devil-tools/neon-nuisances/qt-other-idle.svg'),'vector');
 assert.equal(sprites.resolvePose(base+'?v=2','blink'),'/assets/devil-tools/neon-nuisances/qt-butters-blink.svg?v=2');
 assert.equal(sprites.resolvePose('/assets/devil-tools/neon-nuisances/qt-crush-idle.svg','mischief'),'/assets/devil-tools/neon-nuisances/qt-crush-mischief.svg');
 const visual=make();visual.querySelector=()=>({getAttribute:()=>base});visual.closest=()=>null;
 r.decorate(visual,{species:'butters',growth:{stage:1}});assert.equal(visual.dataset.artKind,'qt-vector');assert.equal(visual.children.length,1);
});

test('premium-body evolution composites receive QT styling rather than legacy textures',()=>{
 const window={};runInNewContext(source,{window,document:{}});
 const pet=window.KnightfallPetRenderer;
 for(const id of ['trouble','skunk-riot']){
  const art=`/assets/devil-tools/neon-nuisances/evolutions/qt-${id}-s3-idle.svg`;
  assert.equal(pet.artKind(art),'qt-vector');
  assert.equal(pet.premiumPath(art),'');
 }
});
