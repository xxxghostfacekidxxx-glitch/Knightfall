import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../public/mascot-renderer.js',import.meta.url),'utf8');
function fixture(){
 const make=()=>({dataset:{},children:[],classList:{add(){},contains(){return false}},setAttribute(){},append(...nodes){this.children.push(...nodes)},prepend(n){this.children.unshift(n)}});
 const window={};runInNewContext(source,{window,document:{createElement:make,createElementNS:make}});
 const renderer=window.KnightfallPetRenderer;
 return {renderer,make};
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
 for(const w of [128,256,512,1024])assert.ok(img.srcset.includes('-'+w+'.webp '+w+'w'));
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
