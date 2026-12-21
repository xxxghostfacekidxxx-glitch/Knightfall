/**
 * Maintained navigation catalog of public routes and sign-in destinations.
 * Contains no private content or member data; each page enforces its own access rules.
 */
export const PUBLIC_PAGES = Object.freeze([
  {title:"Miss Chaos",url:"/miss-chaos.html",terms:"ai assistant conversation history memory voice astrology"},
  {title:"Chaos Cartridge",url:"/chaos-cartridge.html",terms:"arcade games game catalog play puzzle action"},
  {title:"Cards Against Chaos",url:"/arcade/hosted/cards-against-chaos/index.html",terms:"original card game four seats friends invite asynchronous async turn-based turn based judge answer black prompt white cards"},
  {title:"Cinder Sequences",url:"/arcade/cinder-sequence.html",terms:"original card game rules sequence meld draw discard sigils ash ember moon thorn bots AI opponents"},
  {title:"Async Arcade Matches",url:"/arcade/async-play.html",terms:"play turn later asynchronous async challenge friend board card game connect four take a turn"},
  {title:"Chaosphere Messenger",url:"/messages.html",terms:"messaging chat messages inbox direct messages group chats friends messenger conversations"},
  {title:"Chaosphere Install",url:"/chaosphere.html",terms:"install messenger app chaosphere phone progressive web app"},
  {title:"Members",url:"/members.html",terms:"find people search members profiles community meet people make friends discover connections follow"},
  {title:"Friends",url:"/friends.html",terms:"friend list friend requests accepted connections friends manage relationships"},
  {title:"Activity & Groups",url:"/social.html",terms:"social activity feed community posts share thoughts status updates interest groups create group join group socializing"},
  {title:"Forums · The Madhouse",url:"/community.html",terms:"forum discussions topics comments madhouse community threads replies"},
  {title:"Personal Bots",url:"/personal-bots.html",terms:"create edit publish private personal bots companions slots"},
  {title:"Offline Personal Bots",url:"/personal-bots-offline.html",terms:"offline local bot backup export import device no internet"},
  {title:"Memo Pad",url:"/memo-pad.html",terms:"notes memos private notebook draft memo mail"},
  {title:"Private Die-ary",url:"/die-ary.html",terms:"my journal private diary die ary entries personal writing reflection diary notes"},
  {title:"Moonology",url:"/moonology.html",terms:"moon phase journal moonology lunar ritual"},
  {title:"Shadow Work",url:"/shadow-work.html",terms:"shadow work reflection journal prompts introspection"},
  {title:"Creator Foundry · Tool Workspaces",url:"/devil-tools.html",terms:"where is creator foundry devil toolkit developer tools coding workshop tool workspace how to use tutorial teach guide art tools pixel studio atlas packer tilemap artwork sprites free opensource"},
  {title:"Legendary Families",url:"/legendary-families.html",terms:"legendary families boogie minion mouse mini villain the eddie bubblemaw specter nox ruckus midnight mayhem tiny tyrants companion art gallery"},
  {title:"Knightfall Scribe · Miss Chaos Document Reader",url:"/chaos-textract.html",terms:"knightfall scribe textract OCR recognize scanned text image document PDF DOCX XLSX PPTX extract words photo copy download file"},
  {title:"Shop",url:"/cinder-shop.html",terms:"shop merch currency cosmetics purchases"},
  {title:"Account",url:"/account.html",terms:"member account profile settings sign in"},
  {title:"Notifications",url:"/notifications.html",terms:"notification alerts unread push phone Android subscription settings devices"},
  {title:"Install Knightfall",url:"/install.html",terms:"install app PWA Android home screen mobile offline update installation"},
  {title:"AI Handoff",url:"/ai-handoff.html",terms:"shared to do list task coordination collaboration invite assistant handoff"},
  {title:"Chaos Code Studio",url:"/chaos-code-studio.html",terms:"free programming code editor syntax formatting prettier flowchart diagram mermaid debug inspect javascript json"},
  {title:"Chaos Visual Lab",url:"/chaos-visual-lab.html",terms:"free local browser image resize pixel art avatar sprite photo png webp export palette extraction swatches css tokens tattoo stencil blackwork transfer mirror threshold outline contour svg vector tracing 100 percent printable calibrated size millimeters mm a4 letter QR share Openverse creator artwork colors"},
  {title:"Chaos Forge",url:"/chaos-forge.html",terms:"clothing sewing pattern drafting craft blueprints 3d model viewer camera photo image analysis poly haven met wikidata free resource maker"},
  {title:"The Crucible",url:"/chaos-crucible.html",terms:"miss chaos creative workbench project builder brief blueprint tattoo character game design craft sewing coding writing markdown export private memo save maker projects"},
  {title:"Philosophy",url:"/philosophy.html",terms:"philosophy philosophers ethics existentialism stoicism critical thinking thinkers learn study"},
  {title:"Friedrich Nietzsche",url:"/nietzsche.html",terms:"nietzsche amor fati self overcoming nihilism eternal recurrence zarathustra genealogy morality will to power"},
  {title:"Languages and Sound Studio",url:"/languages.html",terms:"language languages egyptian hieroglyphs transliteration hieratic demotic coptic pronunciation listening sound studio learn german french spanish"},
  {title:"Kemet Egyptian Civilization",url:"/egyptian-civilization.html",terms:"ancient egypt kemet civilization pharaoh society history medicine mathematics astronomy egyptian archaeology"},
  {title:"Egyptian Mythology Archive",url:"/egyptian-mythology-archive.html",terms:"egyptian mythology osiris isis set anubis ancient gods religious cult"},
  {title:"The Veil",url:"/the-veil.html",terms:"mythology occult religion ancient worlds witchcraft historical traditions"},
  {title:"Grimoire Archives",url:"/grimoire-archives.html",terms:"grimoire demonology angelology goetia solomon seals sigils ceremonial magic urilia historical manuscripts"},
  {title:"Celestial Sanctum",url:"/celestial-sanctum.html",terms:"celestial sanctum tarot numerology zodiac astronomy symbolic astrology study"},
  {title:"Serrated Signal",url:"/music.html",terms:"music rhythm metronome tap tempo serrated signal"},
  {title:"Theban Alphabet Studio",url:"/theban-translator.html",terms:"theban cipher alphabet glyph encode decode occult script"},
  {title:"Miss Chaos Abilities Guide",url:"/miss-chaos-guide.html",terms:"what can miss chaos do capabilities guide ai tools how to use assistant member Lord Vader Inquisitor private modes permissions creator code research demo"}
]);
/** Public site map. Every destination is resolved through the maintained page catalog. */
const SITE_MAP_AREAS = Object.freeze([
  {title:"The Madhouse & Community",terms:"people social friends members activity groups forums discussion messaging connect",urls:["/community.html","/social.html","/members.html","/friends.html","/messages.html"]},
  {title:"Chaos Cartridge & Games",terms:"arcade games play puzzles cards matches",urls:["/chaos-cartridge.html","/arcade/hosted/cards-against-chaos/index.html","/arcade/cinder-sequence.html","/arcade/async-play.html"]},
  {title:"Creator Foundry & Making",terms:"create art code design craft image tattoo documents projects tools",urls:["/devil-tools.html","/chaos-crucible.html","/chaos-code-studio.html","/chaos-visual-lab.html","/chaos-forge.html","/chaos-textract.html","/legendary-families.html"]},
  {title:"Your Personal Space",terms:"account profile notifications notes memo journal private install",urls:["/account.html","/memo-pad.html","/die-ary.html","/notifications.html","/install.html","/personal-bots.html","/personal-bots-offline.html"]},
  {title:"Learning, Archives & Reflection",terms:"learn research egypt mythology philosophy language astrology moon shadow music occult cipher",urls:["/celestial-sanctum.html","/moonology.html","/shadow-work.html","/philosophy.html","/nietzsche.html","/languages.html","/egyptian-civilization.html","/egyptian-mythology-archive.html","/the-veil.html","/grimoire-archives.html","/music.html","/theban-translator.html"]},
  {title:"Shop & Collectibles",terms:"shop store merchandise cosmetics cinders",urls:["/cinder-shop.html"]},
  {title:"Miss Chaos",terms:"assistant guide tools help navigation capabilities",urls:["/miss-chaos.html","/miss-chaos-guide.html"]}
]);
const PUBLIC_PAGE_BY_URL = new Map(PUBLIC_PAGES.map(page=>[page.url,page]));
/** Resolve a client-supplied pathname only when it exactly matches a curated page. */
export function describePublicPage(input={}) {
  const path=String(input.path||"").trim().slice(0,120);
  if(!/^\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.html$/i.test(path))return null;
  const page=PUBLIC_PAGE_BY_URL.get(path);
  if(!page)return null;
  return {title:page.title,path:page.url,summary:String(page.terms||"").slice(0,240)};
}
export function mapPublicSite(input={}) {
  const query=String(input.query||"").trim().toLowerCase().slice(0,120);
  const tokens=[...new Set(query.match(/[a-z0-9]{2,}/g)||[])].filter(t=>!["show","me","the","of","please","where","is","are","how","can","i"].includes(t));
  const groups=SITE_MAP_AREAS.map(area=>{
    const items=area.urls.map(url=>PUBLIC_PAGE_BY_URL.get(url)).filter(Boolean);
    const hay=(area.title+" "+area.terms+" "+items.map(p=>p.title+" "+p.terms).join(" ")).toLowerCase();
    const score=tokens.reduce((n,t)=>n+(hay.includes(t)?1:0),0);
    return {title:area.title,items:items.map(({title,url})=>({title,url})),score};
  }).filter(group=>!tokens.length||group.score>0)
    .sort((a,b)=>b.score-a.score)
    .map(({title,items})=>({title,items}));
  return {title:"Knightfall site map",scope:"Curated site destinations",groups,
    note:"This map contains destinations, not protected content. Account-only pages still enforce sign-in and role checks; staff-only destinations and private member data are excluded."};
}
const COMMUNITY_GUIDES = Object.freeze([
  {id:"connections",pattern:/\b(?:meet people|meet (?:other )?members|find people|find members|member directory|make friends|friend requests?|follow people|connect with members|find my people|sociali[sz]e)\b/i,
   title:"Find people and make connections",url:"/members.html",
   steps:["Open Members and search the names, handles or profile details members have chosen to show.","Open a profile to learn more from its visible information.","Use Follow or Add friend on the member card when you choose. Friend requests remain pending until accepted."]},
  {id:"groups",pattern:/\b(?:interest groups?|find a group|create a group|join a group|group invitations?|group discovery)\b/i,
   title:"Discover or create an interest group",url:"/social.html",
   steps:["Open Activity & Groups.","Search the available groups or use the group form to create one.","Review the visibility and joining settings before creating or joining. Complete the action yourself in the page."]},
  {id:"activity",pattern:/\b(?:activity feed|share a thought|write a post|publish a post|status update|post something|post an update|publish an update|share a post|post on the feed)\b/i,
   title:"Share something with the community",url:"/social.html",
   steps:["Open Activity & Groups and use the Drop a thought composer.","Choose who can see the post: Everyone, Followers or Only me.","Review the text and visibility, then press Publish post yourself."]},
  {id:"messaging",pattern:/\b(?:send a message|message someone|direct message|\bdms?\b|chaosphere|group chat|private message)\b/i,
   title:"Open Chaosphere conversations",url:"/messages.html",
   steps:["Open Chaosphere Messenger to view your conversations.","Choose an existing conversation or use the member search where available.","Write your message and press Send yourself. I can help draft it, but I will not send it silently."]}
]);
export function findCommunityGuide(topic) {
  const query=String(topic||"").slice(0,200);
  if(/\b(?:show(?:\s+me)?|read|view|open|access|find)\s+(?:someone else(?:'s)?|another member(?:'s)?|[a-z0-9_-]+'s)\s+(?:private\s+)?(?:messages?|inbox|journal|notes?)\b/i.test(query))return null;
  const matches=COMMUNITY_GUIDES.filter(guide=>guide.pattern.test(query));
  if(matches.length!==1)return null;
  const {id,title,url,steps}=matches[0];
  return {id,title,url,steps,verifiedDestination:PUBLIC_PAGE_BY_URL.has(url),
    note:"Guidance only. Miss Chaos does not follow, friend, join, publish or send anything on the member's behalf."};
}
/** Simple, grounded tool lessons. Each step points to an existing workspace. */
export const FOUNDRY_LESSONS=Object.freeze([
 {name:"Visual Lab",url:"/chaos-visual-lab.html",terms:"visual lab image picture photo resize pixel art tattoo stencil trace",steps:["Open Visual Lab.","Choose an image from your device.","Select one edit, preview the result, then export when ready."]},
 {name:"Code Studio",url:"/chaos-code-studio.html",terms:"code studio programming javascript json format debug diagram",steps:["Open Code Studio.","Paste a short code sample or JSON document.","Choose inspect, format, compare or diagram, then review the output."]},
 {name:"Chaos Forge",url:"/chaos-forge.html",terms:"forge craft sewing pattern fabric 3d material measurements",steps:["Open Chaos Forge.","Choose the project or pattern you want to prototype.","Enter actual measurements and check the estimates before cutting material."]},
 {name:"Knightfall Scribe",url:"/chaos-textract.html",terms:"knightfall scribe textract document pdf photo scan ocr extract text",steps:["Open Knightfall Scribe.","Choose a supported photo or document.","Extract text, correct any recognition mistakes, then copy the result."]},
 {name:"The Crucible",url:"/chaos-crucible.html",terms:"crucible idea project brief plan design workspace",steps:["Open The Crucible.","Describe what you want to create.","Review the generated project brief and work through one task at a time."]},
 {name:"Production Lab",url:"/devil-tools.html#production-workbench",terms:"production lab pixel sprite atlas packer tilemap game map",steps:["Open Creator Foundry and select the Production Lab workspace.","Choose Pixel Studio, Atlas Packer or the map editor.","Make a small test asset and export it before starting a large project."]}
]);
export function findFoundryLesson(topic){
 const query=String(topic||"").toLowerCase().slice(0,160);
 const aliases=[
  ["Visual Lab",/\b(?:visual\s+lab|image\s+edit(?:or|ing)?|photo\s+edit(?:or|ing)?|tattoo\s+stencil|vector\s+trac(?:e|ing))\b/],
  ["Code Studio",/\b(?:code\s+studio|code\s+edit(?:or|ing)?|javascript|json\s+format|debug\s+code|flowchart)\b/],
  ["Chaos Forge",/\b(?:chaos\s+forge|sewing\s+pattern|fabric\s+estimate|craft\s+pattern|pattern\s+draft)\b/],
  ["Knightfall Scribe",/\b(?:knightfall\s+scribe|textract|ocr|extract\s+text|scan\s+document|read\s+pdf)\b/],
  ["The Crucible",/\b(?:the\s+crucible|project\s+brief|project\s+builder|creative\s+workbench)\b/],
  ["Production Lab",/\b(?:production\s+lab|pixel\s+studio|atlas\s+packer|tilemap|sprite\s+sheet)\b/]
 ];
 const found=aliases.filter(([,pattern])=>pattern.test(query));
 return found.length===1?FOUNDRY_LESSONS.find(lesson=>lesson.name===found[0][0]):null;
}
export const FOUNDRY_EXERCISES=Object.freeze({
 "Visual Lab":{task:"Make a 64 by 64 pixel test icon and export it as PNG.",check:"Confirm the exported file opens and is 64 by 64 pixels."},
 "Code Studio":{task:"Paste a tiny JSON object with a name and a color, then run its validator.",check:"Confirm the editor reports valid JSON before copying it."},
 "Chaos Forge":{task:"Draft a simple rectangular pouch using measured dimensions.",check:"Confirm every cut piece has a width, height and seam allowance."},
 "Knightfall Scribe":{task:"Extract text from a short document you have permission to use.",check:"Compare the first and last sentence against the original before copying."},
 "The Crucible":{task:"Write a three-sentence project brief for a small creative project.",check:"Confirm it states the goal, materials and first action."},
 "Production Lab":{task:"Create a tiny sprite and export it to a local file.",check:"Open the exported asset and check its dimensions and transparency."}
});
export function foundryLessonResponse(topic){
 const query=String(topic||"").slice(0,160);
 const lesson=findFoundryLesson(query);
 if(!lesson)return null;
 const requested=query.match(/\b(?:step|stage)\s*([1-3])\b/i);
 const step=requested?Number(requested[1]):1;
 const issue=/\b(?:stuck|error|broken|failed|fails|doesn.t\s+work|not\s+working|problem|trouble|confused)\b/i.test(query);
 const exercise=FOUNDRY_EXERCISES[lesson.name];
 return {...lesson,currentStep:step,instruction:lesson.steps[step-1],nextStep:step<lesson.steps.length?step+1:null,
  exercise:step===lesson.steps.length?exercise:null,verified:false,
  guidance:issue?"Tell me the exact error message and what happened after this step. Check your selected file or input, then retry. I cannot inspect your screen or claim to have fixed the tool.":
  "Try this step in the linked workspace. Tell me when you are ready for the next step or describe what went wrong. I cannot see or click your screen."};
}
export function searchPublicPages(input={}) {
  const query=String(input.query||"").trim().toLowerCase().slice(0,160);
  if(!query)return [];
  const stop=new Set(["where","is","what","which","find","page","link","please","the","and","for","are","can","how","site","website","show","me","our","you","your","with","about","no","matches"]);
  const tokens=[...new Set(query.match(/[a-z0-9]{2,}/g)||[])].filter(t=>!stop.has(t)).slice(0,12);
  if(!tokens.length)return [];
  return PUBLIC_PAGES.map(page=>{
    const hay=(page.title+" "+page.terms).toLowerCase();
    const title=page.title.toLowerCase();
    // Match complete words, not incidental substrings ("is" in "Miss").
    // A page matching more distinct query terms must outrank a generic title.
    const words=new Set(hay.match(/[a-z0-9]{2,}/g)||[]);
    const titleWords=new Set(title.match(/[a-z0-9]{2,}/g)||[]);
    return {...page,score:tokens.reduce((n,t)=>n+(titleWords.has(t)?4:words.has(t)?2:0),0)};
  }).filter(page=>page.score>0).sort((a,b)=>b.score-a.score).slice(0,5)
    .map(({title,url})=>({title,url}));
}
export const publicChaosHandlers=Object.freeze({
  "site.help":async({input})=>{
    const topic=String(input?.topic||"").slice(0,160);
    return {results:searchPublicPages({query:topic}),lesson:foundryLessonResponse(topic),community:findCommunityGuide(topic),map:/\b(?:site\s+map|map\s+(?:of\s+)?(?:knightfall|the\s+site)|how\s+is\s+knightfall\s+organized)\b/i.test(topic)?mapPublicSite({}):null};
  },
  "site.games":async()=>({results:PUBLIC_PAGES.filter(page=>page.title==="Chaos Cartridge").map(({title,url})=>({title,url}))}),
  "site.search":async({input})=>{const query=String(input?.query||"");const showMap=/\b(?:site\s+map|map\s+(?:of\s+)?(?:knightfall|the\s+site)|how\s+is\s+knightfall\s+organized)\b/i.test(query);return {results:searchPublicPages(input),map:showMap?mapPublicSite({}):null,community:findCommunityGuide(query)};}
});
