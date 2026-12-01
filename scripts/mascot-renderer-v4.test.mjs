import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../public/mascot-renderer.js',import.meta.url),'utf8');
function fixture(){
 const make=()=>({dataset:{},children:[],classList:{add(){},contains(){return false}},style:{setProperty(k,v){this[k]=v}},setAttribute(){},append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n)}},prepend(n){n.parent=this;this.children.unshift(n)},remove(){if(this.parent)this.parent.children=this.parent.children.filter(n=>n!==this)}});
 const window={};runInNewContext(source,{window,document:{createElement:make,createElementNS:make}});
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
