import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {createContext,runInContext,runInNewContext} from 'node:vm';
const src=readFileSync(new URL('../public/mascot-renderer.js',import.meta.url),'utf8');
const core=readFileSync(new URL('../public/mascot-qt2d.js',import.meta.url),'utf8');
function fixture(window={}){
 let requests=0;const imagePaths=[];class Image{constructor(){this.complete=true;this.naturalWidth=256;this.naturalHeight=256;requests++}addEventListener(){}set src(value){this.url=value;imagePaths.push(value);if(value.includes('/qt-atlases/'))this.naturalWidth=this.naturalHeight=520}}
 const ctx={window,Image,document:{}};runInNewContext(src,ctx);runInNewContext(core,ctx);return {r:window.KnightfallQT2D,requests:()=>requests,imagePaths:()=>imagePaths.slice()};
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

test('slow atlas falls back to current stage art and later switches to sheet',()=>{
 const pending=[];class Image{constructor(){this.complete=true;this.naturalWidth=this.naturalHeight=256}addEventListener(){}set src(v){if(v.includes('/qt-atlases/')){this.complete=false;this.naturalWidth=this.naturalHeight=0;pending.push(this)}}}
 const window={},context={window,Image,document:{}};runInNewContext(src,context);runInNewContext(core,context);
 const a=window.KnightfallQT2D.actor('/assets/devil-tools/neon-nuisances/pippa-idle.svg'),calls=[],ctx={drawImage(...args){calls.push(args)}};
 assert.equal(a.draw(ctx,0,0,80,80,0),true);assert.equal(calls[0].length,5);
 pending[0].complete=true;pending[0].naturalWidth=pending[0].naturalHeight=520;
 assert.equal(a.draw(ctx,0,0,80,80,1),true);assert.equal(calls[1].length,9);
});

test('QT roster covers every manifest identity and every declared form and pose asset',()=>{
 const root=new URL('../public/',import.meta.url),manifest=JSON.parse(readFileSync(new URL('assets/devil-tools/neon-nuisances/manifest.json',root),'utf8'));
 const window={};runInNewContext(readFileSync(new URL('mascot-qt-catalog.js',root),'utf8'),{window});runInNewContext(src,{window,document:{}});
 const characters=window.KnightfallQTArtCatalog.characters,renderer=window.KnightfallSpriteRenderer;
 assert.deepEqual(Array.from(characters,c=>c.id).sort(),manifest.characters.map(c=>c.id).sort());
 assert.equal(new Set(Array.from(characters,c=>c.id)).size,characters.length);
 for(const c of characters){assert.ok(c.forms.length,c.id+' has no form art');const seen=new Set();
  for(const form of c.forms){assert.ok(Number.isInteger(form.stage)&&form.stage>=1&&form.stage<=4&&!seen.has(form.stage),c.id+' invalid stage');seen.add(form.stage);}
  for(const path of [...c.forms.map(form=>form.art),...Object.values(c.poses||{})]){assert.equal(renderer.spritePath(path),path,c.id+' unsafe art path');const variants=renderer.variants(path);for(const asset of variants.length?Array.from(variants,v=>v.src):[path])assert.ok(statSync(new URL(asset.slice(1),root)).size>0,asset+' is missing or empty');}
 }
});


test('reusing a gear node clears calibration on an unreviewed form or invalid asset',()=>{
 const asset='/assets/devil-tools/neon-nuisances/accessories/witch_hat.svg',a={x:.1,y:.2,w:.5,h:.5};
 const {r}=fixture({KnightfallQTApprovedPlacements:[{species:'pippa',stage:1,asset,anchor:a}]});
 const node={style:{setProperty(k,v){this[k]=v},removeProperty(k){delete this[k]}},dataset:{}};
 assert.equal(r.applyGear(node,{species:'pippa',growth:{stage:1}},asset),true);
 assert.equal(node.dataset.qtCalibrated,'true');
 assert.equal(r.applyGear(node,{species:'pippa',growth:{stage:2}},asset),false);
 assert.equal(node.dataset.qtCalibrated,undefined);
 for(const key of ['x','y','w','h'])assert.equal(node.style['--qt-gear-'+key],undefined);
 assert.equal(r.applyGear(node,{species:'pippa'},asset),true);
 assert.equal(r.applyGear(node,{species:'pippa'},'https://invalid.test/x.svg'),false);
 assert.equal(node.dataset.qtCalibrated,undefined);
});


test('Gillrot and Nocturnib migrated artwork uses a single four-pose QT2D atlas',()=>{
 const root=new URL('../public/',import.meta.url),{r,requests}=fixture();for(const id of ['bloop','nib']){
 const path='assets/devil-tools/neon-nuisances/qt-atlases/qt-'+id,atlas=JSON.parse(readFileSync(new URL(path+'.json',root),'utf8')),svg=readFileSync(new URL(path+'.svg',root),'utf8');
 const ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);assert.equal(atlas.width,520);assert.equal(atlas.height,520);
 const before=requests(),actor=r.actor(atlas.source),calls=[];assert.equal(requests(),before+1);actor.setPose('mischief',0);assert.equal(actor.draw({drawImage(...a){calls.push(a)}},0,0,100,100,1),true);assert.equal(requests(),before+1);assert.equal(calls[0][1],262);assert.equal(calls[0][2],262);assert.equal(calls[0].length,9);
 }
});


test('three additional QT2D characters have distinct new vector masters and real game atlases',()=>{
 const root=new URL('../public/',import.meta.url),manifest=JSON.parse(readFileSync(new URL('assets/devil-tools/neon-nuisances/manifest.json',root),'utf8')),{r,requests}=fixture();
 for(const id of ["zuzu","kiki","emberbun"]){const c=manifest.characters.find(x=>x.id===id);const bodies=new Set();for(const path of Object.values(c.variants)){const svg=readFileSync(new URL(path.slice(1),root),'utf8');assert.match(svg,/viewBox="0 0 512 512"/);bodies.add(svg.slice(svg.indexOf('</defs>')))}assert.equal(bodies.size,4);const before=requests(),a=r.actor(c.svg),calls=[];a.setPose('bounce',0);assert.equal(a.draw({drawImage(...x){calls.push(x)}},0,0,100,100,1),true);assert.equal(requests(),before+1);assert.equal(calls[0][2],262);assert.equal(calls[0].length,9);}
});


test('five additional distinctive QT2D characters use actual atlas-backed actors',()=>{
 const root=new URL('../public/',import.meta.url),manifest=JSON.parse(readFileSync(new URL('assets/devil-tools/neon-nuisances/manifest.json',root),'utf8')),{r,requests}=fixture();
 for(const id of ["pippa","gravebyte","statichex","rattlepop","thornriot"]){const c=manifest.characters.find(x=>x.id===id);const bodies=new Set();for(const path of Object.values(c.variants)){const svg=readFileSync(new URL(path.slice(1),root),'utf8');assert.match(svg,/viewBox="0 0 512 512"/);bodies.add(svg.slice(svg.indexOf('</defs>')))}assert.equal(bodies.size,4);const before=requests(),a=r.actor(c.svg),calls=[];a.setPose('bounce',0);assert.equal(a.draw({drawImage(...x){calls.push(x)}},0,0,100,100,1),true);assert.equal(requests(),before+1);assert.equal(calls[0][2],262);assert.equal(calls[0].length,9);}
});


test('Volt Imp, Crypt Koi, Casket Pup, Void Sprout and Gutterkit have distinct QT2D art and game atlases',()=>{
 const root=new URL('../public/',import.meta.url),manifest=JSON.parse(readFileSync(new URL('assets/devil-tools/neon-nuisances/manifest.json',root),'utf8')),{r,requests}=fixture();
 for(const id of ["volt-imp","crypt-koi","casket-pup","void-sprout","gutterkit"]){const c=manifest.characters.find(x=>x.id===id);const bodies=new Set();for(const path of Object.values(c.variants)){const svg=readFileSync(new URL(path.slice(1),root),'utf8');assert.match(svg,/viewBox="0 0 512 512"/);bodies.add(svg.slice(svg.indexOf('</defs>')))}assert.equal(bodies.size,4);const before=requests(),a=r.actor(c.svg),calls=[];a.setPose('bounce',0);assert.equal(a.draw({drawImage(...x){calls.push(x)}},0,0,100,100,1),true);assert.equal(requests(),before+1);assert.equal(calls[0][2],262);assert.equal(calls[0].length,9);}
});


test('the five formerly idle-only adoption pets now have four original QT2D poses and atlases',()=>{
 const root=new URL('../public/',import.meta.url),manifest=JSON.parse(readFileSync(new URL('assets/devil-tools/neon-nuisances/manifest.json',root),'utf8')),{r,requests}=fixture();
 for(const id of ["sootsnoot","rumblefluff","glittergob","craggle","prismare"]){const c=manifest.characters.find(x=>x.id===id);assert.equal(Object.keys(c.variants).length,4);assert.equal(Object.keys(c.legacyArt.variants).length,1);const bodies=new Set();for(const path of Object.values(c.variants)){const svg=readFileSync(new URL(path.slice(1),root),'utf8');assert.match(svg,/viewBox="0 0 512 512"/);bodies.add(svg.slice(svg.indexOf('</defs>')))}assert.equal(bodies.size,4);const before=requests(),a=r.actor(c.svg),calls=[];a.setPose('mischief',0);assert.equal(a.draw({drawImage(...x){calls.push(x)}},0,0,100,100,1),true);assert.equal(requests(),before+1);assert.equal(calls[0][1],262);assert.equal(calls[0][2],262);assert.equal(calls[0].length,9);}
});


test('all family companion base and earned evolution QT2D assets have their own four-pose atlas',()=>{
 const root=new URL('../public/',import.meta.url),manifest=JSON.parse(readFileSync(new URL('assets/devil-tools/neon-nuisances/manifest.json',root),'utf8')),{r,requests}=fixture();
 for(const id of ["minion-mouse","mini-villain","mini-eddie","chunky-monkey","boo-thang","lydibug","boogie"]){const c=manifest.characters.find(x=>x.id===id);for(const variants of [c.variants,...(c.evolvedVariants?[c.evolvedVariants]:[])]){assert.equal(Object.keys(variants).length,4);const bodies=new Set();for(const path of Object.values(variants)){const svg=readFileSync(new URL(path.slice(1),root),'utf8');assert.match(svg,/viewBox="0 0 512 512"/);bodies.add(svg.slice(svg.indexOf('</defs>')))}assert.equal(bodies.size,4);const before=requests(),a=r.actor(variants.idle),calls=[];a.setPose('mischief',0);assert.equal(a.draw({drawImage(...x){calls.push(x)}},0,0,100,100,1),true);assert.equal(requests(),before+1);assert.equal(calls[0][1],262);assert.equal(calls[0][2],262);assert.equal(calls[0].length,9);}}
 const boogie=manifest.characters.find(c=>c.id==='boogie');assert.equal(boogie.signatureTails,3);assert.equal(boogie.tagline,'Too legendary for ordinary.');assert.equal(boogie.availability,'owned-exclusive');
});


test('Vexwing and Cryptglow use one four-pose QT2D atlas each',()=>{
 const {r,requests}=fixture();for(const id of ['moxie','glim']){const before=requests(),a=r.actor('/assets/devil-tools/neon-nuisances/qt-'+id+'-idle.svg'),calls=[];a.setPose('blink',0);assert.equal(a.draw({drawImage(...x){calls.push(x)}},0,0,100,100,1),true);assert.equal(requests(),before+1);assert.equal(calls[0][1],262);assert.equal(calls[0][2],2);assert.equal(calls[0].length,9);}
});


test('every one of the 31 QT vector adoption species and five earned forms has a functioning game atlas',()=>{
 const root=new URL('../public/',import.meta.url),manifest=JSON.parse(readFileSync(new URL('assets/devil-tools/neon-nuisances/manifest.json',root),'utf8')),{r,requests,imagePaths}=fixture();
 const roster=manifest.characters.filter(c=>c.availability!=='art-preview-only');assert.equal(roster.length,34);
 const vector=roster.filter(c=>c.svg.includes('/qt-'));assert.equal(vector.length,31);assert.equal(roster.filter(c=>c.svg.endsWith('.webp')).length,3);
 assert.equal(vector.filter(c=>c.evolvedVariants).length,5);
 for(const c of vector){for(const [variants,evolved] of [[c.variants,false],...(c.evolvedVariants?[[c.evolvedVariants,true]]:[])]){const path='assets/devil-tools/neon-nuisances/qt-atlases/qt-'+c.id+(evolved?'-evolved':'');const atlas=JSON.parse(readFileSync(new URL(path+'.json',root),'utf8'));assert.equal(atlas.source,variants.idle);assert.equal(Object.keys(atlas.frames).length,4);assert.ok(statSync(new URL(path+'.svg',root)).size>0);const before=requests(),pathCount=imagePaths().length,a=r.actor(variants.idle),calls=[];a.setPose('mischief',0);assert.equal(a.draw({drawImage(...x){calls.push(x)}},0,0,100,100,1),true);assert.equal(requests(),before+1);const requested=imagePaths().slice(pathCount);assert.equal(requested.length,1,c.id+' must use one atlas image');assert.match(requested[0],new RegExp('/qt-atlases/qt-'+c.id+(evolved?'-evolved':'')+'\\.svg'),c.id+' must select its dedicated atlas');assert.equal(calls[0][1],262);assert.equal(calls[0][2],262);assert.equal(calls[0].length,9);}}
});


test('six preview-only characters use QT2D art and atlases without becoming adoption species',()=>{
 const root=new URL('../public/',import.meta.url),manifest=JSON.parse(readFileSync(new URL('assets/devil-tools/neon-nuisances/manifest.json',root),'utf8')),{r,requests}=fixture();
 const previews=manifest.characters.filter(c=>c.availability==='art-preview-only');assert.equal(previews.length,6);
 for(const c of previews){assert.equal(Object.keys(c.variants).length,4);const before=requests(),a=r.actor(c.svg),calls=[];a.setPose('bounce',0);assert.equal(a.draw({drawImage(...x){calls.push(x)}},0,0,100,100,1),true);assert.equal(requests(),before+1);assert.equal(calls[0][2],262);assert.equal(calls[0].length,9);}
});


test('Boogie earned growth art has independent QT2D pose atlases',()=>{
 const root=new URL('../public/',import.meta.url),manifest=JSON.parse(readFileSync(new URL('assets/devil-tools/neon-nuisances/manifest.json',root),'utf8')),{r,requests}=fixture(),c=manifest.characters.find(c=>c.id==='boogie');
 for(const [stage,variants] of Object.entries(c.growthVariants)){assert.notEqual(variants.idle,c.svg);const atlas=JSON.parse(readFileSync(new URL('assets/devil-tools/neon-nuisances/qt-atlases/qt-boogie-s'+stage+'.json',root),'utf8'));assert.equal(atlas.source,variants.idle);for(const path of Object.values(variants))assert.match(readFileSync(new URL(path.slice(1),root),'utf8'),/qt-growth-s[23]/);const before=requests(),a=r.actor(variants.idle),calls=[];a.setPose('mischief',0);assert.equal(a.draw({drawImage(...args){calls.push(args)}},0,0,100,100,1),true);assert.equal(requests(),before+1);assert.equal(calls[0].length,9);assert.equal(calls[0][1],262);assert.equal(calls[0][2],262);}
});


test('Chunky Monkey earned growth art has independent QT2D pose atlases',()=>{
 const root=new URL('../public/',import.meta.url),manifest=JSON.parse(readFileSync(new URL('assets/devil-tools/neon-nuisances/manifest.json',root),'utf8')),{r,requests}=fixture(),c=manifest.characters.find(c=>c.id==='chunky-monkey');
 assert.deepEqual(Object.keys(c.growthVariants),['2','3']);for(const [stage,variants] of Object.entries(c.growthVariants)){assert.notEqual(variants.idle,c.svg);const atlas=JSON.parse(readFileSync(new URL('assets/devil-tools/neon-nuisances/qt-atlases/qt-chunky-monkey-s'+stage+'.json',root),'utf8'));assert.equal(atlas.source,variants.idle);for(const path of Object.values(variants))assert.match(readFileSync(new URL(path.slice(1),root),'utf8'),/qt-growth-s[23]/);const before=requests(),a=r.actor(variants.idle),calls=[];a.setPose('mischief',0);assert.equal(a.draw({drawImage(...args){calls.push(args)}},0,0,100,100,1),true);assert.equal(requests(),before+1);assert.equal(calls[0].length,9);assert.equal(calls[0][1],262);assert.equal(calls[0][2],262);}
});


test('five Starborn lineages use their own intermediate QT2D atlas',()=>{
 const root=new URL('../public/',import.meta.url),manifest=JSON.parse(readFileSync(new URL('assets/devil-tools/neon-nuisances/manifest.json',root),'utf8')),{r,requests}=fixture();
 for(const id of ["minion-mouse","mini-villain","mini-eddie","boo-thang","lydibug"]){const c=manifest.characters.find(c=>c.id===id),v=c.growthVariants[2];assert.notEqual(v.idle,c.svg);assert.notEqual(v.idle,c.evolvedVariants.idle);const atlas=JSON.parse(readFileSync(new URL('assets/devil-tools/neon-nuisances/qt-atlases/qt-'+id+'-s2.json',root),'utf8'));assert.equal(atlas.source,v.idle);for(const p of Object.values(v))assert.match(readFileSync(new URL(p.slice(1),root),'utf8'),/qt-growth-s2/);const before=requests(),a=r.actor(v.idle),calls=[];a.setPose('mischief',0);assert.equal(a.draw({drawImage(...args){calls.push(args)}},0,0,100,100,1),true);assert.equal(requests(),before+1);assert.equal(calls[0].length,9);assert.equal(calls[0][1],262);assert.equal(calls[0][2],262);}
});


test('four QT2D lineages have distinct intermediate and final growth atlases',()=>{
 const root=new URL('../public/',import.meta.url),manifest=JSON.parse(readFileSync(new URL('assets/devil-tools/neon-nuisances/manifest.json',root),'utf8')),{r,requests}=fixture();
 for(const id of ["butters","crush","moxie","bloop"]){const c=manifest.characters.find(c=>c.id===id);assert.notEqual(c.growthVariants[2].idle,c.growthVariants[3].idle);for(const stage of [2,3]){const v=c.growthVariants[stage];assert.notEqual(v.idle,c.svg);const atlas=JSON.parse(readFileSync(new URL('assets/devil-tools/neon-nuisances/qt-atlases/qt-'+id+'-s'+stage+'.json',root),'utf8'));assert.equal(atlas.source,v.idle);for(const p of Object.values(v))assert.match(readFileSync(new URL(p.slice(1),root),'utf8'),/qt-growth-s[23]/);const before=requests(),a=r.actor(v.idle),calls=[];a.setPose('mischief',0);assert.equal(a.draw({drawImage(...args){calls.push(args)}},0,0,100,100,1),true);assert.equal(requests(),before+1);assert.equal(calls[0].length,9);assert.equal(calls[0][1],262);assert.equal(calls[0][2],262);}}
});

test('all formerly shared forms have distinct poses and one working game atlas',()=>{
 const root=new URL('../public/',import.meta.url),manifest=JSON.parse(readFileSync(new URL('assets/devil-tools/neon-nuisances/manifest.json',root),'utf8'));
 const window={};runInNewContext(readFileSync(new URL('mascot-qt-catalog.js',root),'utf8'),{window});
 assert.equal(window.KnightfallQTArtCatalog.characters.flatMap(c=>Array.from(c.forms)).filter(f=>f.sharedArt).length,0);
 const forms=manifest.characters.filter(c=>Object.hasOwn(c.growthVariants||{},3));
 const {r,requests}=fixture();
 for(const id of ['pippa','nib','glim','zuzu','kiki','emberbun','gravebyte','statichex','rattlepop','thornriot','volt-imp','crypt-koi','casket-pup','void-sprout','gutterkit','sootsnoot','rumblefluff','glittergob','craggle','prismare','trouble','skunk-riot']){
  const c=forms.find(c=>c.id===id);
  assert.ok(c,id);
  assert.notEqual(c.growthVariants[2].idle,c.growthVariants[3].idle);
  for(const stage of [2,3]){
   const v=c.growthVariants[stage],location=`assets/devil-tools/neon-nuisances/qt-atlases/qt-${id}-s${stage}`;
   const meta=JSON.parse(readFileSync(new URL(location+'.json',root),'utf8'));
   assert.equal(meta.source,v.idle);assert.notEqual(meta.source,c.svg);
   const svg=readFileSync(new URL(location+'.svg',root),'utf8');
   assert.equal((svg.match(/<svg\b/g)||[]).length,5);
   if(['trouble','skunk-riot'].includes(id))assert.equal((svg.match(/data:image\/png/g)||[]).length,1);
   if(["trouble","skunk-riot"].includes(id))assert.equal((svg.match(/href="#atlas-master"/g)||[]).length,4);
   const before=requests(),actor=r.actor(v.idle,128),calls=[];
   for(const pose of ['idle','blink','bounce','mischief']){
    const f=meta.frames[pose];
    assert.match(readFileSync(new URL(v[pose].slice(1),root),'utf8'),new RegExp(`qt-growth-s${stage}`));
    actor.setPose(pose,0);
    assert.equal(actor.draw({drawImage(...a){calls.push(a)}},0,0,128,128,1),true);
    assert.deepEqual(calls.at(-1).slice(1,5),[f.x,f.y,f.w,f.h]);
   }
   assert.equal(requests(),before+1);
  }
 }
});

test('official accessory fits are selected only for their reviewed species, gear and forms',()=>{
 const {r}=fixture(),prefix='/assets/devil-tools/neon-nuisances/accessories/';
 const node={src:'',dataset:{},style:{}},root=new URL('../public/',import.meta.url);
 const placements=[['trouble','scrap_crown',89,4,154],['trouble','witch_hat',85,0,168],['skunk-riot','scrap_crown',17,15,132],['skunk-riot','cyber_visor',3,46,159]];
 for(const [species,id,x,y,side] of placements){
  const asset=prefix+id+'.svg';
  const anchor=r.calibration(species,1,asset);assert.equal(anchor.x,x/256);assert.equal(anchor.y,y/256);assert.equal(anchor.w,side/256);
  assert.equal(r.setGearImage(node,{species,growth:{stage:1}},asset,'legacy'),true);
  const path=prefix+'fit-'+species+'-s1-'+id+'.svg';
  assert.equal(node.src,path+'?v=qt-fit-1');assert.equal(node.dataset.qtCalibrated,undefined);
  const svg=readFileSync(new URL(path.slice(1),root),'utf8');
  assert.match(svg,/viewBox="0 0 512 512"/);
  assert.ok(svg.includes('translate('+x*2+' '+y*2+') scale('));
  r.setGearImage(node,{species,growth:{stage:2}},asset,'legacy');
  assert.equal(node.src,species==='trouble'?prefix+'fit-trouble-s2-'+id+'.svg?v=qt-fit-1':asset+'?v=legacy');
  r.setGearImage(node,{species:'pumpkin-bandit'},asset,'legacy');assert.equal(node.src,asset+'?v=legacy');
 }
 assert.equal(r.setGearImage(node,{species:'trouble'},'//example.test/crown.svg'),false);
});

test('Trouble crown and hat use the same inset and scale as each earned body',()=>{
 const {r}=fixture(),prefix='/assets/devil-tools/neon-nuisances/',root=new URL('../public/',import.meta.url);
 const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} must be near ${b}`);
 for(const [stage,inset,k] of [[2,25.6,.9],[3,43.52,.83]]){
  const body=readFileSync(new URL(`assets/devil-tools/neon-nuisances/evolutions/qt-trouble-s${stage}-idle.svg`,root),'utf8');
  assert.ok(body.includes(`translate(${inset.toFixed(2)} ${inset.toFixed(2)}) scale(${k})`));
  for(const id of ['scrap_crown','witch_hat']){
   const item=prefix+'accessories/'+id+'.svg';
   const first=r.calibration('trouble',1,item),a=r.calibration('trouble',stage,item);
   assert.ok(r.validAnchor(a));near(a.x,first.x*k+inset/512);near(a.y,first.y*k+inset/512);near(a.w,first.w*k);
   const node={dataset:{},style:{}};
   assert.equal(r.setGearImage(node,{species:'trouble',growth:{stage}},item,'legacy'),true);
   const [path]=node.src.split('?');
   const art=readFileSync(new URL(path.slice(1),root),'utf8'),m=art.match(/<g transform="translate\(([\d.]+) ([\d.]+)\) scale\(([\d.]+)\)"/);
   assert.ok(m);near(+m[1],a.x*512);near(+m[2],a.y*512);near(+m[3],a.w);
   assert.match(art,/viewBox="0 0 512 512"/);assert.doesNotMatch(art,/<script\b|<image\b|(?:xlink:)?href="https?:/);
  }
 }
});

test('Trouble room care changes costume fit immediately from the mutation without reloading pet data',async()=>{
 class Node{
  constructor(){this.events={};this.children=[];this.dataset={};this.style={};this.value='';this.rebuilds=0}
  addEventListener(name,fn){this.events[name]=fn}
  setAttribute(k,v){this[k]=v}
  getAttribute(k){return this[k]||null}
  removeAttribute(k){delete this[k]}
  append(...nodes){this.children.push(...nodes)}
  replaceChildren(){this.children=[];this.rebuilds++}
  querySelector(){return null}
 }
 const nodes=new Map(),q=id=>{if(!nodes.has(id))nodes.set(id,new Node());return nodes.get(id)};
 const feed=new Node();feed.dataset.care='feed';
 const document={getElementById:q,querySelector:()=>new Node(),querySelectorAll:()=>[feed],createElement:()=>new Node(),dispatchEvent(){},addEventListener(){},removeEventListener(){}};
 const window={matchMedia:()=>({matches:false}),setTimeout(){},addEventListener(){},removeEventListener(){}};
 window.document=document;
 class Event{constructor(name,opts){this.type=name;this.detail=opts.detail}}
 const prefix='/assets/devil-tools/neon-nuisances/',outfit=q('room-outfit');
 const gear={asset:prefix+'accessories/scrap_crown.svg'},pet={id:19,species:'trouble',species_name:'Trouble',nickname:'Trouble',level:7,idle:prefix+'premium/trouble/idle-256.webp',growth:{stage:1},equipment:[gear]};
 const replies={'/api/mascot-pets/me':{pets:[pet]},'/api/mascot-pets/adventures':{themes:[],decorations:[]},'/api/mascot-pets/19/care':{pet:{...pet,level:8,growth:{stage:2},idle:prefix+'evolutions/qt-trouble-s2-idle.svg'},reaction:{pose:'idle',emote:'✦'}}};
 const fetched=[];
 const context={window,document,location:{search:'?pet=19'},setInterval(){},clearTimeout(){},URLSearchParams,CustomEvent:Event,URL,fetch:async(url,opts)=>{
  const path=new URL(url).pathname;fetched.push([path,opts.method||'GET']);assert.ok(Object.hasOwn(replies,path),path);
  return {ok:true,json:async()=>replies[path]};
 }};
 assert.equal(typeof document.addEventListener,'function');
 const sandbox=createContext(context);
 for(const name of ['mascot-renderer.js','mascot-qt2d.js','mascot-care-clock.js','mascot-room.js']){
  runInContext(readFileSync(new URL('../public/'+name,import.meta.url),'utf8'),sandbox);
  assert.equal(typeof sandbox.document.addEventListener,'function',name+' must preserve the document event target');
 }
 await new Promise(resolve=>setImmediate(resolve));
 assert.match(outfit.children[0].src,/fit-trouble-s1-scrap_crown/);
 const count=outfit.rebuilds;
 q('room-pose').events.change();assert.equal(outfit.rebuilds,count);
 await feed.events.click();
 assert.match(outfit.children[0].src,/fit-trouble-s2-scrap_crown/);
 assert.match(q('room-pet-image').src,/qt-trouble-s2-idle/);
 assert.equal(outfit.rebuilds,count+1);
 assert.deepEqual(fetched.map(([,method])=>method),['GET','GET','POST']);
});

test('idle actors blink on a deterministic low-frequency schedule without starting timers or extra atlas requests',()=>{
 const calls=[],{r,requests}=fixture(),source='/assets/devil-tools/neon-nuisances/pippa-idle.svg',actor=r.actor(source);
 const ctx={drawImage(...args){calls.push(args)}};
 let seed=0;for(let i=0;i<source.length;i++)seed=(Math.imul(seed,31)+source.charCodeAt(i))>>>0;
 const period=5200+(seed%2600),phase=(seed>>>8)%period,start=(period-phase)%period;
 const before=requests();
 assert.equal(actor.draw(ctx,0,0,80,80,start+period+20),true);
 assert.equal(calls.at(-1)[1],262);assert.equal(calls.at(-1)[2],2);
 assert.equal(actor.draw(ctx,0,0,80,80,start+period+200),true);
 assert.equal(calls.at(-1)[1],2);assert.equal(calls.at(-1)[2],2);
 assert.equal(requests(),before);
});
test('expired reactions return to deterministic idle blinking without losing reaction priority',()=>{
 const calls=[],{r,requests}=fixture(),source='/assets/devil-tools/neon-nuisances/pippa-idle.svg',actor=r.actor(source);
 const ctx={drawImage(...args){calls.push(args)}};
 let seed=0;for(let i=0;i<source.length;i++)seed=(Math.imul(seed,31)+source.charCodeAt(i))>>>0;
 const period=5200+(seed%2600),phase=(seed>>>8)%period,start=(period-phase)%period,blinkAt=start+period+20;
 const before=requests();
 actor.setPose('bounce',blinkAt,120);
 assert.equal(actor.draw(ctx,0,0,80,80,blinkAt),true);
 assert.equal(calls.at(-1)[1],2);assert.equal(calls.at(-1)[2],262);
 assert.equal(actor.draw(ctx,0,0,80,80,blinkAt+period),true);
 assert.equal(calls.at(-1)[1],262);assert.equal(calls.at(-1)[2],2);
 assert.equal(requests(),before);
});

test('atlas failure preserves bespoke reaction pose while retaining idle fallback during load',()=>{
 const root=new URL('../public/',import.meta.url),calls=[];
 class Image{
  constructor(){this.complete=true;this.naturalWidth=this.naturalHeight=256}
  addEventListener(){}
  set src(value){this.url=value;if(value.includes('/qt-atlases/')){this.complete=false;this.naturalWidth=this.naturalHeight=0}}
 }
 const window={},context={window,Image,document:{}};
 runInNewContext(src,context);runInNewContext(core,context);
 const actor=window.KnightfallQT2D.actor('/assets/devil-tools/neon-nuisances/pippa-idle.svg');
 const ctx={drawImage(image){calls.push(image.url)}};
 actor.setPose('bounce',0);
 assert.equal(actor.draw(ctx,0,0,80,80,1),true);
 assert.equal(calls.at(-1),'/assets/devil-tools/neon-nuisances/pippa-bounce.svg');
});
