import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";

const file = path => new URL("../" + path, import.meta.url);
const read = path => readFileSync(file(path), "utf8");
const context = vm.createContext({ window: {} });
for (const script of ["mascot-renderer.js", "mascot-qt2d.js"])
  vm.runInContext(read("public/" + script), context, { filename: script });
const qt = context.window.KnightfallQT2D;
const key = (ms, face, lift=0, turn=0, squash=1) => ({ms, face, lift, turn, squash});
const poses = [
  {id:"idle", iterations:2, frames:[
    key(1650,"look"),key(170,"peek",-2,2),key(850,"peek",-2,2),key(96,"blink",0,0,.97),
    key(150,"look",-2,-2),key(1550,"look")
  ]},
  {id:"alert", iterations:1, frames:[
    key(140,"surprise",0,0,.94),key(320,"surprise",-8,-4,1.025),key(220,"peek",-3,3),
    key(110,"blink",0,0,.98),key(290,"look"),key(160,"surprise")
  ]},
  {id:"grin", iterations:1, frames:[
    key(118,"delight",0,0,.94),key(228,"delight",-8,-5,1.025),key(164,"delight",-3,4),
    key(170,"peek",0,2),key(218,"delight",-3,-2),key(380,"delight")
  ]},
  {id:"rest", iterations:1, frames:[
    key(428,"sleepy"),key(420,"sleepy",1,2,.97),key(488,"sleepy")
  ]}
];
const {frames} = qt.atlasLayout(poses.length, 160, 2);
const views = poses.map(({id}, i) => {
  const {x,y,w,h} = frames[i];
  return `  <view id="${id}" viewBox="${x} ${y} ${w} ${h}"/>`;
});
const stillCells = frames.map(({x,y,w,h})=>({x,y:y+328,w,h}));
const stillViews = poses.map(({id}, i) => {
  const {x,y,w,h} = stillCells[i];
  return '  <view id="still-'+id+'" viewBox="'+[x,y,w,h].join(" ")+'"/>';
});
const stillArt = poses.map(({frames:keys}, i) => {
  const {x,y,w,h} = stillCells[i];
  const layers = qt.layout({x,y,width:w,height:h}, [{id:"body",z:0},{id:keys[0].face,z:1}]);
  return "  <g>"+layers.map(({id,rect})=>'<use href="#'+id+'" x="'+rect.x+'" y="'+rect.y+'"/>').join("")+"</g>";
});
const defs = read("scripts/art/trouble-chat-imp.svg").match(/  <defs>[\s\S]*?<\/defs>/)?.[0];
if (!defs || poses.some(p => p.frames.some(({face}) => !defs.includes(`id="${face}"`))))
  throw Error("Missing Trouble pose art.");
const css = [
  ".qt-body{transform-origin:80px 128px;transform-box:view-box}",
  ".qt-face{opacity:0}.qt-face.qt-base{opacity:1}"
];
const art = poses.map(({id, iterations, frames:keys}, i) => {
  const {x,y,w,h} = frames[i];
  const clip = qt.compileClip({frames:keys,loop:false});
  if (!clip) throw Error(`Invalid Trouble keyframes: ${id}`);
  // QT2D is the authority for pose timing. The browser only plays exported keyframes.
  const timings = [0,...clip.ends].map(t=>[`${+(t / clip.total * 100).toFixed(4)}%`,qt.sample(clip,t)]);
  const parts = [{id:"body",z:0},...new Set(keys.map(k=>k.face))].map((p,index)=>typeof p==="string"?{id:p,z:index}:p);
  const layers = qt.layout({x:0,y:0,width:w,height:h}, parts).map(({id:layer,rect}) => {
    if(layer==="body")return `<use href="#body" x="${rect.x}" y="${rect.y}"/>`;
    const base = layer===keys[0].face;
    if (parts.length>2) {
      const name = `qt-${id}-${layer}`;
      css.push(`.${name}{animation:${name} ${clip.total}ms steps(1,end) ${iterations} forwards}`);
      css.push(`@keyframes ${name}{`+timings.map(([pct,f])=>`${pct}{opacity:${f.face===layer?1:0}}`).join("")+"}");
    }
    return `<use href="#${layer}" class="qt-face ${base?"qt-base ":""}qt-${id}-${layer}" x="${rect.x}" y="${rect.y}"/>`;
  });
  css.push(`.qt-${id}{animation:qt-${id} ${clip.total}ms ease-in-out ${iterations} forwards}`);
  css.push(`@keyframes qt-${id}{`+timings.map(([pct,k])=>`${pct}{transform:translateY(${k.lift}px) rotate(${k.turn}deg) scaleY(${k.squash})}`).join("")+"}");
  return `  <g transform="translate(${x} ${y})"><g class="qt-body qt-${id}">${layers.join("")}</g></g>`;
});
css.push("@media(prefers-reduced-motion:reduce){.qt-body,.qt-face{animation:none!important}}");
const svg = [
  '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="2 330 160 160" role="img" aria-labelledby="title desc">',
  '  <!-- QT2D atlasLayout, layout, compileClip and sample; frame timing is exported, no runtime or remote assets. -->',
  '  <title id="title">Trouble, the Chaosphere chat goblin</title>',
  '  <desc id="desc">A little peach-pink goblin with big shiny eyes, floppy ears and a heart-sealed envelope. He peeks, blinks and hops.</desc>',
  ...views, ...stillViews, '  <style>', ...css.map(line=>"    "+line), '  </style>', defs, ...art, ...stillArt, '</svg>', ''
].join("\n");
const output = "public/assets/knightfall/chaosphere/trouble-qt-atlas.svg";
if (process.argv.includes("--check")){
  if (read(output) !== svg) throw Error("Rebuild the chat imp atlas with node scripts/render-qt-trouble-imp.mjs.");
} else {
  writeFileSync(file(output), svg);
}
