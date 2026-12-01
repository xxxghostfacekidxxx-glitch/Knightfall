import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const src=readFileSync(new URL('../public/mascot-renderer.js',import.meta.url),'utf8');
const core=readFileSync(new URL('../public/mascot-qt2d.js',import.meta.url),'utf8');
function fixture(window={}){
 let requests=0;class Image{constructor(){this.complete=true;this.naturalWidth=256;this.naturalHeight=256;requests++}addEventListener(){}set src(value){this.url=value;if(value.includes('/qt-atlases/'))this.naturalWidth=this.naturalHeight=520}}
 const ctx={window,Image,document:{}};runInNewContext(src,ctx);runInNewContext(core,ctx);return {r:window.KnightfallQT2D,requests:()=>requests};
}
test('compiled clips sample boundaries, clamp and reduce motion',()=>{const {r}=fixture(),c=r.compileClip({loop:true,frames:[{ms:100,name:'idle'},{ms:50,name:'blink'}]});assert.equal(r.sample(c,100).name,'blink');assert.equal(r.sample(c,150).name,'idle');assert.equal(r.sample(c,110,true).name,'idle');assert.equal(r.compileClip({frames:[{ms:0}]}),null);assert.equal(r.sample(r.compileClip({frames:[{ms:100},{ms:50,name:'last'}]}),900).name,'last')});
test('layer geometry stable z order and bounds',()=>{const {r}=fixture(),body={x:0,y:0,width:100,height:200},layers=r.layout(body,[{z:2,name:'hat'},{z:0,name:'aura'},{z:1,name:'pet'},{z:3,anchor:{x:.9,y:0,w:.3,h:.5}}]);assert.equal(layers.map(x=>x.name).join(','),'aura,pet,hat');assert.equal(layers[2].rect.height,200);assert.equal(r.validAnchor({x:0,y:0,w:1,h:1}),true);assert.equal(r.validAnchor({x:0,y:0,w:0,h:1}),false)});
test('atlas layout bounded, non-overlapping and predictable',()=>{const {r}=fixture(),a=r.atlasLayout(4,256,2);assert.equal(a.width,520);assert.equal(a.height,520);assert.equal(a.frames[3].x,262);assert.equal(r.atlasLayout(65),null);assert.equal(r.atlasLayout(64,512,16),null)});
test('surface preserves logical coordinates within pixel budget',()=>{const {r}=fixture(),canvas={},calls=[],ctx={setTransform(...a){calls.push(a)}};r.surface(canvas,ctx,720,400,3);assert.equal(canvas.width,1440);assert.equal(canvas.height,800);assert.equal(calls[0][0],2);r.surface(canvas,ctx,2000,1000,4);assert.ok(canvas.width*canvas.height<1605000)});
test('sprite cache reuses image and rejects external paths; actor draws without new requests',()=>{const {r,requests}=fixture(),path='/assets/devil-tools/neon-nuisances/pippa-idle.svg';assert.equal(r.loadSprite(path),r.loadSprite(path));assert.equal(r.loadSprite('https://external.test/x.svg'),null);const a=r.actor('/assets/devil-tools/neon-nuisances/bloop-idle.svg');a.setPose('bounce',0);const ctx={drawImage(){}};for(let i=0;i<100;i++)assert.equal(a.draw(ctx,0,0,100,100,i),true);assert.equal(requests(),3)});
test('uncalibrated equipment remains untouched',()=>{const {r}=fixture();assert.equal(r.applyGear({}, {species:'pippa'},'/assets/devil-tools/neon-nuisances/accessories/witch_hat.svg'),false);assert.equal(r.gearPath('/assets/devil-tools/neon-nuisances/accessories/../x.svg'),'')});

test('reviewed placement registry validates entries and leaves fallback alone',()=>{
 const asset='/assets/devil-tools/neon-nuisances/accessories/witch_hat.svg',a={x:.1,y:.2,w:.5,h:.5};
 const {r}=fixture({KnightfallQTApprovedPlacements:[{species:'pippa',stage:1,asset,anchor:a},{species:'pippa',stage:2,asset,anchor:{x:2,y:0,w:1,h:1}}]});
 assert.equal(r.calibration('pippa',1,asset).x,.1);assert.equal(r.calibration('pippa',2,asset).x,0);
 const node={style:{setProperty(k,v){this[k]=v}},dataset:{}};assert.equal(r.applyGear(node,{species:'pippa',growth:{stage:1}},asset),true);assert.equal(node.style['--qt-gear-w'],'50%');
});

test('pilot atlas uses one image and draws source rectangles',()=>{
 const calls=[];const {r,requests}=fixture();const a=r.actor('/assets/devil-tools/neon-nuisances/pippa-idle.svg');assert.equal(requests(),1);
 a.setPose('bounce',0);assert.equal(requests(),1);assert.equal(a.draw({drawImage(...x){calls.push(x)}},0,0,100,100,1),true);assert.equal(calls.length,1);assert.equal(calls[0][1],2);assert.equal(calls[0][2],262);
});