/* Limited safe reply formatting. No model-provided HTML or arbitrary executable links. */
(function(root){"use strict";
const hosts=new Set(["openlibrary.org","www.openlibrary.org","doi.org","www.doi.org","polyhaven.com","www.polyhaven.com","www.wikidata.org","en.wikipedia.org","www.metmuseum.org"]);
const siteOrigin="https://ash-fall.com";
const sitePages=new Map([
 ["/miss-chaos.html","Miss Chaos"],
 ["/chaos-cartridge.html","Chaos Cartridge"],
 ["/arcade/hosted/cards-against-chaos/index.html","Cards Against Chaos"],
 ["/arcade/cinder-sequence.html","Cinder Sequences"],
 ["/arcade/async-play.html","Async Arcade Matches"],
 ["/messages.html","Chaosphere Messenger"],
 ["/chaosphere.html","Chaosphere Install"],
 ["/members.html","Members"],
 ["/friends.html","Friends"],
 ["/social.html","Activity & Groups"],
 ["/community.html","The Madhouse"],
 ["/personal-bots.html","Personal Bots"],
 ["/personal-bots-offline.html","Offline Personal Bots"],
 ["/memo-pad.html","Memo Pad"],
 ["/die-ary.html","Private Die-ary"],
 ["/moonology.html","Moonology"],
 ["/shadow-work.html","Shadow Work"],
 ["/devil-tools.html","Creator Foundry"],
 ["/legendary-families.html","Legendary Families"],
 ["/chaos-textract.html","Knightfall Scribe"],
 ["/cinder-shop.html","Shop"],
 ["/account.html","Account"],
 ["/notifications.html","Notifications"],
 ["/install.html","Install Knightfall"],
 ["/ai-handoff.html","AI Handoff"],
 ["/chaos-code-studio.html","Chaos Code Studio"],
 ["/chaos-visual-lab.html","Chaos Visual Lab"],
 ["/chaos-forge.html","Chaos Forge"],
 ["/chaos-crucible.html","The Crucible"],
 ["/philosophy.html","Philosophy"],
 ["/nietzsche.html","Nietzsche"],
 ["/languages.html","Languages"],
 ["/egyptian-civilization.html","Egyptian Civilization"],
 ["/egyptian-mythology-archive.html","Egyptian Mythology Archive"],
 ["/the-veil.html","The Veil"],
 ["/grimoire-archives.html","Grimoire Archives"],
 ["/celestial-sanctum.html","Celestial Sanctum"],
 ["/music.html","Music"],
 ["/theban-translator.html","Theban Translator"],
 ["/miss-chaos-guide.html","Miss Chaos Guide"]
]);
function safeUrl(value){
 try{
  const u=new URL(value,siteOrigin);
  if(u.protocol!=="https:"||u.username||u.password)return null;
  if(u.origin===siteOrigin||u.origin==="https://www.ash-fall.com"){
   if(u.pathname==="/profile.html"){
    const entries=[...u.searchParams.entries()];
    return entries.length===1&&entries[0][0]==="username"&&/^[a-zA-Z0-9_-]{2,24}$/.test(entries[0][1])&&!u.hash?u.href:null;
   }
   return sitePages.has(u.pathname)&&!u.search&&(!u.hash||/^#[a-z0-9-]{1,64}$/i.test(u.hash))?u.href:null;
  }
  if(hosts.has(u.hostname))return u.href;
  if(u.origin==="https://api.ash-fall.com"&&/^\/api\/god\/eye\/tools\/forge-download\/[a-f0-9-]{36}$/.test(u.pathname)&&!u.search&&!u.hash)return u.href;
  return null;
 }catch{return null;}
}
function navigationLabel(value){
 try{const u=new URL(value,siteOrigin);if(u.pathname==="/profile.html")return "View @"+u.searchParams.get("username");return sitePages.get(u.pathname)||"Open Knightfall";}catch{return "Open Knightfall";}
}
function blocks(value){
 const lines=String(value??"").replace(/\r\n?/g,"\n").split("\n"),out=[];let code=null,paragraph=[];
 const flush=()=>{if(paragraph.length){out.push({type:"paragraph",text:paragraph.join("\n")});paragraph=[];}};
 for(const line of lines){
  if(code){if(/^\s*```\s*$/.test(line)){out.push({type:"code",text:code.lines.join("\n"),lang:code.lang});code=null;}else code.lines.push(line);continue;}
  const fence=line.match(/^\s*```([a-zA-Z0-9_+-]{0,20})\s*$/);if(fence){flush();code={lang:fence[1],lines:[]};continue;}
  if(!line.trim()){flush();continue;}
  const h=line.match(/^(#{1,4})\s+(.+)$/);if(h){flush();out.push({type:"heading",text:h[2]});continue;}
  const list=line.match(/^\s*([-*]|\d+[.)])\s+(.+)$/);if(list){flush();const type=/^\d/.test(list[1])?"ol":"ul",last=out.at(-1);if(last?.type===type)last.items.push(list[2]);else out.push({type,items:[list[2]]});continue;}
  paragraph.push(line);
 }
 if(code)out.push({type:"code",text:code.lines.join("\n"),lang:code.lang});flush();return out;
}
function inline(node,value){
 const token=/(`[^`\n]+`|\*\*[^*\n]+\*\*|https:\/\/[^\s<>"']+|\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.html(?:\?[a-z0-9_=&%-]+)?(?:#[a-z0-9-]+)?)/gi;let end=0;
 for(const m of value.matchAll(token)){node.append(value.slice(end,m.index));const raw=m[0];if(raw.startsWith("`")){const e=document.createElement("code");e.textContent=raw.slice(1,-1);node.append(e);}else if(raw.startsWith("**")){const e=document.createElement("strong");e.textContent=raw.slice(2,-2);node.append(e);}else{const trimmed=raw.replace(/[.,;:!?)}\]]+$/g,""),url=safeUrl(trimmed);if(url){const a=document.createElement("a");a.href=url;
 if(new URL(url).origin===siteOrigin||new URL(url).origin==="https://www.ash-fall.com"){
  a.className="mc-site-navigation-link";a.textContent=navigationLabel(url);a.setAttribute("aria-label",navigationLabel(url)+" page in Knightfall");
 }else{a.textContent=trimmed;a.rel="noopener noreferrer";a.target="_blank";}
 node.append(a,raw.slice(trimmed.length));}else node.append(raw);}end=m.index+raw.length;}
 node.append(value.slice(end));
}
function render(node,value){node.replaceChildren();node.mcRaw=String(value??"");for(const block of blocks(value)){let el;if(block.type==="code"){el=document.createElement("pre");const c=document.createElement("code");c.textContent=block.text;el.append(c);}else if(block.type==="ul"||block.type==="ol"){el=document.createElement(block.type);for(const item of block.items){const li=document.createElement("li");inline(li,item);el.append(li);}}else{el=document.createElement(block.type==="heading"?"h3":"p");inline(el,block.text);}node.append(el);}}
root.KnightfallChaosFormat=Object.freeze({blocks,safeUrl,render});
})(globalThis);
