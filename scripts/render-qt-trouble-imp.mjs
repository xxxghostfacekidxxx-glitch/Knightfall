import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";

const file = path => new URL("../" + path, import.meta.url);
const read = path => readFileSync(file(path), "utf8");
const context = vm.createContext({ window: {} });
for (const script of ["mascot-renderer.js", "mascot-qt2d.js"])
  vm.runInContext(read("public/" + script), context, { filename: script });
const qt = context.window.KnightfallQT2D;
const poses = [["idle","look"],["alert","surprise"],["grin","delight"],["rest","sleepy"]];
const {frames} = qt.atlasLayout(poses.length, 160, 2);
const views = poses.map(([pose], i) => {
  const {x,y,w,h} = frames[i];
  return `  <view id="${pose}" viewBox="${x} ${y} ${w} ${h}"/>`;
});
const art = poses.map(([,face], i) => {
  const {x,y,w,h} = frames[i];
  const parts = [{id:"body",z:0},{id:face,z:1}];
  const layers = qt.layout({x,y,width:w,height:h}, parts).map(({id,rect}) =>
    `<use href="#${id}" x="${rect.x}" y="${rect.y}"/>`).join("");
  return "  <g>" + layers + "</g>";
});
const defs = read("scripts/art/trouble-chat-imp.svg").match(/  <defs>[\s\S]*?<\/defs>/)?.[0];
if (!defs || poses.some(([, name]) => !defs.includes(`id="${name}"`))) throw Error("Missing Trouble pose art.");
const svg = [
  '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="2 2 160 160" role="img" aria-labelledby="title desc">',
  '  <!-- QT2D atlasLayout and layered composition; use the named views to render poses without a canvas runtime. -->',
  '  <title id="title">Trouble, the Chaosphere chat imp</title>',
  '  <desc id="desc">A cartoony coral-pink chat imp with mismatched googly eyes, one chipped plum horn, a crooked grin and a tiny messenger envelope.</desc>',
  ...views, defs, ...art, '</svg>', ''
].join("\n");
const output = "public/assets/knightfall/chaosphere/trouble-qt-atlas.svg";
if (process.argv.includes("--check")){
  if (read(output) !== svg) throw Error("Rebuild the chat imp atlas with node scripts/render-qt-trouble-imp.mjs.");
} else {
  writeFileSync(file(output), svg);
}
