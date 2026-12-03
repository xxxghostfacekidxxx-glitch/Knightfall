/* Local-only Creator Foundry QT tab. No account reads or publishing. */
(()=>{'use strict';
const $=id=>document.getElementById(id),tab=document.querySelector('[data-lab-tab="qt"]'),r=window.KnightfallSpriteRenderer,q=window.KnightfallQT2D,catalog=window.KnightfallQTArtCatalog;
if(!tab||!r||!q||!catalog)return;
const species=$('qt-species'),form=$('qt-form'),gear=$('qt-gear'),preview=$('qt-preview'),atlas=$('qt-atlas-preview'),ctx=preview.getContext('2d'),ac=atlas.getContext('2d'),status=$('qt-status');
if(!ctx||!ac)return;
const draft=new Map();let ready=false,epoch=0,packEpoch=0,packed=null,busy=false,bodyImage=null,gearImage=null;
const fields=['x','y','w','h'];const tell=s=>{status.textContent=s};
const item=()=>catalog.characters.find(c=>c.id===species.value),stage=()=>item()?.forms.find(f=>String(f.stage)===form.value),selectedGear=()=>catalog.gear.find(g=>g.id===gear.value);
const key=()=>[species.value,form.value,gear.value].join(':');
const anchor=()=>Object.fromEntries(fields.map(k=>[k,Number($('qt-'+k).value)/100]));
function setAnchor(a){for(const k of fields)$('qt-'+k).value=Math.round(a[k]*10000)/100}
function approvedAnchor(){return q.calibration(species.value,Number(form.value),selectedGear()?.asset)}
function reset(){setAnchor(draft.get(key())?.anchor||approvedAnchor())}
function options(el,items,value,label){el.replaceChildren();for(const obj of items){const opt=document.createElement('option');opt.value=String(value(obj));opt.textContent=label(obj);el.append(opt)}}
function readImage(path){
 const url=r.spritePath(path)||q.gearPath(path);if(!url)return Promise.reject(Error('Invalid first-party artwork path.'));
 return new Promise((resolve,reject)=>{const img=new Image();img.decoding='async';img.onload=()=>resolve(img);img.onerror=()=>reject(Error('Cannot load '+url));img.src=url});
}
function render(){
 ctx.clearRect(0,0,512,512);
 if(!bodyImage)return;
 const b=r.fitRect(bodyImage.naturalWidth,bodyImage.naturalHeight,16,16,480,480,1);if(!b)return;
 q.drawLayers(ctx,b,[{image:bodyImage,z:0},...(gearImage&&q.validAnchor(anchor())?[{image:gearImage,anchor:anchor(),z:1}]:[])]);
 if(gearImage&&q.validAnchor(anchor())){const a=r.anchorRect(b,anchor());ctx.save();ctx.strokeStyle='#79ffe7';ctx.lineWidth=2;ctx.setLineDash([5,5]);ctx.strokeRect(a.x,a.y,a.width,a.height);ctx.restore()}
}
function clearAtlas(){packEpoch++;packed=null;atlas.hidden=true;$('qt-png').disabled=true;$('qt-json').disabled=true}
async function load(){
 const token=++epoch;bodyImage=null;gearImage=null;clearAtlas();render();tell('Loading artwork…');
 const f=stage(),g=selectedGear();if(!f)return;
 try{const [b,e]=await Promise.all([readImage(r.chooseSprite(f.art,512,1)),g?readImage(g.asset):Promise.resolve(null)]);if(token!==epoch)return;bodyImage=b;gearImage=e;render();tell('Ready. Placements are drafts; existing artwork is not modified.')}catch(err){if(token===epoch)tell(err.message)}
}
function changeSpecies(){options(form,item()?.forms||[],f=>f.stage,f=>'Form '+f.stage+(f.sharedArt?' · shared base art':''));reset();void load()}
function save(){const a=anchor(),g=selectedGear();if(!g||!stage()||!q.validAnchor(a)){tell('Choose gear and keep its rectangle within the character frame.');return}draft.set(key(),{species:species.value,stage:Number(form.value),asset:g.asset,anchor:a});tell(draft.size+' draft placement(s) saved in this session.');render()}
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500)}
const json=(value,name)=>download(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}),name);
async function pack(){
 if(busy||!stage())return;busy=true;$('qt-pack').disabled=true;clearAtlas();const token=epoch,packToken=packEpoch,f=stage(),c=item(),cell=Number($('qt-cell').value);
 try{
  // Existing base art has a declared pose set; evolved art is deliberately not replaced by baby poses.
  const declared=f.poses||(c.poses?.idle===f.art?c.poses:{});
  const poses=Object.entries(declared).filter(([name,path])=>name!=='idle'&&declared.idle===f.art&&r.resolvePose(f.art,name)===path);
  const refs=[['idle',f.art],...poses];const layout=q.atlasLayout(refs.length,cell,2);if(!layout)throw Error('Atlas exceeds its size budget.');
  const images=await Promise.all(refs.map(([,path])=>readImage(r.chooseSprite(path,cell,1))));if(token!==epoch||packToken!==packEpoch)return;
  atlas.width=layout.width;atlas.height=layout.height;
  for(let i=0;i<images.length;i++){const a=layout.frames[i];r.drawSprite(ac,images[i],a.x,a.y,a.w,a.h,1)}
  packed={version:1,species:c.id,stage:f.stage,image:c.id+'-form-'+f.stage+'-atlas.png',width:layout.width,height:layout.height,frames:refs.map(([name,source],i)=>({name,source,...layout.frames[i],ms:name==='idle'?900:150})),loop:true};
  atlas.hidden=false;$('qt-png').disabled=false;$('qt-json').disabled=false;tell(refs.length+' declared poses packed. Export the PNG and matching JSON.');
 }catch(err){if(token===epoch)tell(err.message)}finally{busy=false;$('qt-pack').disabled=false}
}
tab.addEventListener('click',()=>{if(ready)return;ready=true;options(species,catalog.characters,c=>c.id,c=>c.name+(c.availability==='preview'?' · preview only':''));options(gear,[{id:'',asset:''},...catalog.gear],g=>g.id,g=>g.id||'None');changeSpecies()});
species.addEventListener('change',changeSpecies);form.addEventListener('change',()=>{reset();void load()});gear.addEventListener('change',()=>{reset();void load()});
for(const k of fields)$('qt-'+k).addEventListener('input',render);
$('qt-save-anchor').addEventListener('click',save);$('qt-reset-anchor').addEventListener('click',()=>{setAnchor(approvedAnchor());render()});
$('qt-export-anchor').addEventListener('click',()=>json({version:1,placements:[...draft.values()]},'qt-calibration-draft.json'));
$('qt-pack').addEventListener('click',()=>void pack());$('qt-cell').addEventListener('change',clearAtlas);
$('qt-json').addEventListener('click',()=>{if(packed)json(packed,packed.image.replace('.png','.json'))});
$('qt-png').addEventListener('click',()=>{if(!packed)return;const name=packed.image;atlas.toBlob(blob=>{if(blob)download(blob,name);else tell('PNG export failed.')},'image/png')});
})();
