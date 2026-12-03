import {readFileSync,writeFileSync} from "node:fs";
import vm from "node:vm";
import {KNIGHTFALL_EMOJIS,KNIGHTFALL_STICKERS} from "../public/knightfall-emojis.mjs";
import {waveTwo,stickerScenes} from "./qt-emoji-art-wave2.mjs";

const publicFile = path => new URL("../public/"+path,import.meta.url);
const scope=vm.createContext({window:{},Number,Math});
for(const script of ["mascot-renderer.js","mascot-qt2d.js"])vm.runInContext(readFileSync(publicFile(script),"utf8"),scope,{filename:script});
const renderer=scope.window.KnightfallQT2D;
if(!renderer?.layout)throw Error("QT2D layer layout is required.");

const P=(d,fill,stroke="",width=0)=>`<path d="${d}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`:""}/>`;
const E=(x,y,rx,ry,fill)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
const ink="#170e23", pearl="#fff5df", pit="#25102c";
const sky="#a6edf6", gold="#ffc269", pink="#ff9dbb", lime="#dceba2";
const horn=P("M35 50C23 48 14 35 13 19Q14 13 21 16C31 20 41 29 44 41M93 50C105 48 114 35 115 19Q114 13 107 16C97 20 87 29 84 41","url(#horn)",ink,6)
 +P("M18 20Q30 23 39 39M110 20Q98 23 89 39","none","#ffddba",3.6);
const face=P("M64 31C79 30 98 37 103 49L117 46Q123 46 119 54L107 71C107 95 89 111 65 112C41 113 21 97 21 73L8 58Q4 52 11 51L24 54C28 40 43 31 64 31Z","url(#mask)",ink,6)
 +P("M23 58Q32 36 58 34M73 34Q93 37 103 51M27 83Q36 105 58 108M75 108Q96 103 104 82","none","url(#rim)",3.4)
 +P("M31 60Q38 50 50 52L56 55Q45 53 36 62Z","#fff2e5")
 +P("M28 76Q34 81 44 79M84 78Q94 80 100 74","none","#e6779b",3);
const sigil=P("M61 39L67 45M67 39L61 45","none","#ffe5c5",2.8);
const openMouth=P("M41 76C48 84 78 87 90 74C89 91 81 104 65 104C50 104 42 93 41 76Z",pit,ink,4)
 +P("M46 81Q67 90 85 79L80 89Q65 92 50 88Z",pearl)+E(66,98,10,3.7,"#fb6993");
const smirk=P("M48 83Q72 89 87 73Q82 93 66 95Q55 95 48 83Z",pit,ink,3)
 +P("M63 86Q76 84 83 78L78 87L73 91Z",pearl);
const stare=(x,y,rx,ry,color)=>E(x,y,rx+2.4,ry+2.2,pit)+E(x,y,rx,ry,color)+E(x+2,y+1,rx*.45,ry*.78,ink)+E(x-1,y-3,2,2.3,pearl);
const tear=(x,y)=>P(`M${x} ${y}q-13 18-11 23q3 8 10 7q12-2 10-11q-1-4-9-19z`,"url(#tear)",ink,3)
 +P(`M${x-5} ${y+20}q-2 5 3 6`,"none",pearl,2.5);
const spark=(x,y,color)=>P(`M${x} ${y-10}l2.6 7.4 7.4 2.6-7.4 2.6-2.6 7.4-2.6-7.4-7.4-2.6 7.4-2.6z`,color,ink,2.5);

const expressions={
 "chaos-imp":{palette:["#c87bb8","#66265f","#2a143b","#ffb6cf"],
  features:stare(46,63,9,10,lime)+stare(83,62,9.5,9,lime)+smirk,
  accents:spark(109,94,gold)},
 cackle:{palette:["#fc988e","#9f365b","#461830","#ffdcb8"],
  features:P("M35 66Q46 47 55 64M74 64Q85 47 96 64","none",pearl,6)+openMouth,
  accents:spark(106,88,gold)+E(112,77,2.7,2.7,pearl)},
 rage:{palette:["#fa806b","#ac244e","#471437","#ffc894"],
  features:P("M31 56L56 63L54 70Q39 72 33 63ZM97 56L72 63L74 70Q89 72 95 63Z",gold,ink,3.5)
   +P("M42 92Q46 77 63 80Q80 79 87 92Q67 89 42 92Z",pearl,ink,5)
   +P("M56 84V90M72 84V90","none",ink,2.5),
  accents:P("M95 9L108 9L102 20L114 21L94 41L99 27L90 26Z",gold,ink,3)},
 sob:{palette:["#acb9ed","#574a94","#262241","#c3e4ff"],
  features:P("M33 66Q43 54 54 68M74 68Q85 54 95 66","none",pearl,5.5)
   +P("M48 92Q64 71 82 92L78 99Q63 93 52 100Z",pit,ink,3),
  accents:tear(34,73)+tear(94,73)},
 blush:{palette:["#f3a1c7","#9f456e","#48234a","#ffdbc7"],
  features:P("M34 64Q45 53 55 66M74 66Q86 52 96 63","none",pearl,5.4)
   +P("M52 82Q64 94 77 81","none",pit,5.2)
   +P("M35 75L32 81M43 76L40 82M90 75L87 81M98 75L95 81","none","#ffc6c7",3.6),
  accents:P("M109 104C103 97 94 93 95 86Q98 77 106 83Q111 74 118 79C125 84 116 98 109 104Z",pink,ink,4)
   +P("M102 85Q101 88 105 91","none",pearl,2.4)},
 deadpan:{palette:["#9fcca4","#357674","#183b4a","#c7ead4"],
  features:P("M33 61H55Q54 71 45 71Q37 71 33 65ZM74 61H96Q93 71 85 71Q77 71 74 65Z",lime,ink,4)
   +P("M47 61V68M85 61V68M53 86H77","none",ink,5.3),
  accents:P("M105 87H118M108 94H115","none","#e1fff1",3.2)},
 shocked:{palette:["#cda4f1","#7943a5","#342251","#efd3ff"],
  features:stare(45,61,11,13,sky)+stare(84,61,11,13,sky)
   +E(65,88,13,15,ink)+E(65,88,9,11,pit)+E(65,94,6,3,"#f28da7"),
  accents:spark(108,92,sky)+P("M102 11L107 22M114 7L115 19","none",gold,3.9)}
};

// Symbols have their own silhouettes rather than reusing the mascot mask.
const symbols={
 "cracked-heart": {
  palette:["#fc93a9","#c33a6c","#541b4b","#ffc5d2"],
  shape:P("M64 106C50 95 18 75 13 52C9 32 22 18 38 18C50 18 59 24 64 34C69 24 78 18 90 18C106 18 119 32 115 52C110 75 78 95 64 106Z","url(#mask)",ink,7),
  detail:P("M21 52C17 36 27 25 39 25C47 25 53 28 57 35M72 36C76 29 85 25 91 25","none","url(#rim)",4.5)
   +P("M67 35L56 56L72 58L58 74L64 103","none",ink,8)
   +P("M67 39L60 54L73 58L62 72","none","#ffd3bf",2.6),
  accents:spark(112,84,gold)
 },
 "eye-of-chaos": {
  palette:["#e3baff","#814ba4","#351b55","#f1d8ff"],
  shape:P("M8 65Q30 29 64 29Q98 29 120 65Q98 98 64 98Q30 98 8 65Z","url(#mask)",ink,7),
  detail:P("M16 63Q37 37 63 37Q89 37 112 63M20 72Q38 91 61 92","none","url(#rim)",4)
   +E(64,64,24,24,ink)+E(64,64,18,18,"#e8df8c")
   +P("M64 47Q79 63 64 81Q50 63 64 47Z",pit)
   +E(58,54,4,4,pearl),
  accents:spark(93,91,sky)+P("M60 12L64 8L68 12L64 16Z",gold,ink,2)
 },
 "grinning-skull": {
  palette:["#fff0d5","#c7a4ba","#665274","#fff4dc"],
  shape:P("M64 16C95 16 112 35 112 57C112 75 103 82 92 89L89 108Q64 116 39 108L36 89C25 82 16 75 16 57C16 35 33 16 64 16Z","url(#mask)",ink,7),
  detail:P("M26 49Q34 25 58 23M68 23Q95 24 103 47","none","url(#rim)",4)
   +P("M33 61Q40 50 52 59Q54 69 43 73Q36 73 33 61ZM95 61Q88 50 76 59Q74 69 85 73Q92 73 95 61Z",ink)
   +P("M64 70L71 83H57Z",pit)+P("M45 91Q64 98 83 91M53 95V104M64 96V106M75 95V104","none",pit,4.1),
  accents:spark(106,94,pink)
 },
 "reborn-ashes": {
  palette:["#ffda85","#f47c57","#9d2562","#ffeba9"],
  shape:P("M65 8C77 29 68 42 78 49C85 44 90 36 91 29C109 46 115 60 110 77C105 99 85 114 64 114C40 114 20 101 16 80C12 63 19 48 30 38C30 52 36 56 42 58C51 48 51 27 65 8Z","url(#mask)",ink,7),
  detail:P("M63 28Q63 43 52 58M24 69Q19 84 33 95M101 61Q107 75 97 91","none","url(#rim)",4)
   +P("M65 59Q71 72 69 80Q79 79 84 72Q93 99 65 105Q43 104 44 89Q44 80 51 76Q54 84 59 83Q61 72 65 59Z",pearl,"#b75060",3),
  accents:spark(97,22,gold)+E(20,33,3.6,3.6,pink)
 },
 "void-star": {
  palette:["#c2b8ff","#6753b4","#281b64","#e9e1ff"],
  shape:P("M64 10L76 47L116 47L87 70L96 109L64 87L32 109L41 70L12 47L52 47Z","url(#mask)",ink,7),
  detail:P("M64 24L72 53L101 53M23 52L56 53L61 34M44 90L64 77L84 90","none","url(#rim)",4)
   +P("M64 45L69 59L83 64L69 69L64 83L59 69L45 64L59 59Z",pearl,ink,2),
  accents:spark(108,26,sky)+E(25,87,3.3,3.3,pink)
 },
 "trouble-paw": {
  palette:["#a8dbcb","#4d9299","#253351","#d4f7df"],
  shape:E(22,53,15,20,ink)+E(48,33,17,20,ink)+E(79,33,17,20,ink)+E(107,53,15,20,ink)
   +P("M63 61C78 61 91 74 99 90C106 108 89 115 78 112Q64 107 50 112C34 117 23 106 29 91C37 75 50 61 63 61Z","url(#mask)",ink,7),
  detail:E(22,53,10,15,"url(#mask)")+E(48,33,12,15,"url(#mask)")+E(79,33,12,15,"url(#mask)")+E(107,53,10,15,"url(#mask)")
   +P("M36 91Q48 70 62 69M44 32Q45 24 50 24M76 30Q77 23 82 24","none","url(#rim)",4)
   +P("M55 84L73 99M73 84L55 99","none","#e8fae2",5),
  accents:spark(97,105,gold)
 }
};

function drawLayers(parts){
 const layers=parts.scene||(parts.shape?
  [{z:2,kind:"accent",body:parts.accents},{z:0,kind:"shape",body:parts.shape},{z:1,kind:"detail",body:parts.detail}]:
  [{z:3,kind:"accent",body:parts.accents},{z:1,kind:"mask",body:face},{z:0,kind:"horns",body:horn},{z:2,kind:"expression",body:sigil+parts.features}]);
 // Share the pet renderer's normalized placement and stacking, then bake a
 // normal image. Chat does not need an extra canvas, request, or render loop.
 const layout=renderer.layout({x:0,y:0,width:128,height:128},layers);
 if(layout.length!==layers.length)throw Error("QT2D dropped a reaction layer.");
 return layout.map(({kind,body,rect})=>`<g data-qt-layer="${kind}" transform="translate(${rect.x} ${rect.y}) scale(${rect.width/128} ${rect.height/128})">${body}</g>`).join("");
}

function render(name,parts){
 const [light,mid,dark,rim]=parts.palette;
 const defs=`<defs><linearGradient id="mask" x1="0" y1="0" x2=".64" y2="1"><stop stop-color="${light}"/><stop offset=".48" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></linearGradient><linearGradient id="rim" x2=".35" y2="1"><stop stop-color="${rim}"/><stop offset=".59" stop-color="${light}"/><stop offset="1" stop-color="${mid}"/></linearGradient><linearGradient id="horn" x2=".5" y2="1"><stop stop-color="#f9ba91"/><stop offset=".68" stop-color="#8d4e69"/><stop offset="1" stop-color="#3d203e"/></linearGradient><linearGradient id="tear" x2=".55" y2="1"><stop stop-color="#e7fcff"/><stop offset="1" stop-color="#58b9df"/></linearGradient></defs>`;
 const art=drawLayers(parts);
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" role="img" aria-label="${name}" data-renderer="qt2d">${defs}${art}</svg>\n`;
}

const tools={P,E,spark,stare,ink,pearl,sky,gold,pink,lime};
const allArt={...expressions,...symbols,...waveTwo(tools)};
const stickers=stickerScenes({...tools,art:allArt,drawLayers});
for(const [id,parts] of Object.entries({...allArt,...stickers})){
 const item=[...KNIGHTFALL_EMOJIS,...KNIGHTFALL_STICKERS].find(item=>item.file===id+".svg");
 if(!item)throw Error("Unknown reaction "+id);
 const output=render(item.name,parts),url=publicFile("icons/emojis/"+item.file);
 if(process.argv.includes("--check")){
  if(readFileSync(url,"utf8")!==output)throw Error("Stale reaction export: "+item.file);
 }else writeFileSync(url,output);
}
