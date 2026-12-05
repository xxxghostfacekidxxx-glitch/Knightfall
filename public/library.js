"use strict";
const books=[
 {id:"kemet-civilization",shelf:"kemet",title:"Ancient Egyptian Civilization",meta:"Kemet · 371 records",description:"A broad reference collection covering dynasties, society, science, craft, religion, daily life and cultural legacy.",href:"/egyptian-civilization.html",label:"Enter civilization archive",download:"/egyptian-civilization.json"},
 {id:"kemet-mythology",shelf:"mythology",title:"Egyptian Mythology & Hall of Gods",meta:"Kemet · 264 records",description:"Gods, goddesses, local cults, myths, cosmology, mortuary literature, sacred geography and symbols.",href:"/egyptian-mythology-archive.html",label:"Open mythology archive",download:"/egyptian-mythology-archive.json"},
 {id:"kemet-royal",shelf:"kemet",title:"Royal Archives",meta:"Kemet · 100 records",description:"Dynasties, rulers, royal institutions, administration and the people who shaped the Nile kingdoms.",href:"/kemet-royal-archives.html",label:"Read the royal volumes"},
 {id:"kemet-house",shelf:"kemet",title:"House of Life",meta:"Kemet · 140 records",description:"Medicine, mathematics, astronomy, technology, writing and knowledge traditions.",href:"/kemet-house-of-life.html",label:"Enter House of Life"},
 {id:"kemet-temple",shelf:"mythology",title:"Temple Archives",meta:"Kemet · 25 records",description:"Historical religion, temple institutions, ritual practice, magic and later reception.",href:"/kemet-temple-archives.html",label:"Read temple records"},
 {id:"kemet-museum",shelf:"history",title:"Museum of Kemet",meta:"Kemet · 91 records",description:"Artifacts, archaeological sites, visual culture, material evidence and everyday life.",href:"/kemet-museum.html",label:"Enter the museum"},
 {id:"kemet-alexandria",shelf:"history",title:"Library of Alexandria",meta:"Kemet · 15 records",description:"Modern research directory and scholarly reference notes, with provenance and source context.",href:"/kemet-research-library.html",label:"Browse research"},
 {id:"theban",shelf:"kemet",title:"Theban Translator",meta:"Language tools · Ancient Egyptian",description:"A local alphabet and transliteration workspace for exploring Egyptian writing systems.",href:"/theban-translator.html",label:"Open language studio"},
 {id:"egyptian-language",shelf:"kemet",title:"Egyptian Language Laboratory",meta:"Language tools · Reference",description:"Explore the Egyptian language resources and related writing systems in Knightfall's language studio.",href:"/languages.html#egyptian",label:"Open language laboratory"},
 {id:"grimoire",shelf:"mythology",title:"The Grimoire Archives",meta:"Historical occult literature · 22 works",description:"Manuscript and printed-book catalogue, 72 Goetic profiles, angelic encyclopedia and ceremonial studies. Historical claims are distinguished from evidence.",href:"/grimoire-archives.html",label:"Enter the manuscript library"},
 {id:"force-library",shelf:"force",title:"Force Library",meta:"Jedi & Sith studies · 6 collections",description:"Independent reference shelves for Jedi and Sith traditions, galactic history, lightsaber forms and Force studies.",href:"/force-library.html",label:"Open Force Library"},
 {id:"force-history",shelf:"force",title:"Galactic Historical Archive",meta:"Canon & Legends · History",description:"A separate historical index for galactic eras, events, factions and places.",href:"/force-history.html",label:"Read historical archive"},
 {id:"force-encyclopedia",shelf:"force",title:"Force Encyclopedia",meta:"Reference · People, places & practices",description:"Explore abilities, forms, sacred locations, artifacts, species and independent traditions.",href:"/force-encyclopedia.html",label:"Open encyclopedia"},
 {id:"force-studies",shelf:"force",title:"Advanced Force Studies",meta:"Jedi & Sith · Research",description:"Long-form reference studies and deeper comparative material.",href:"/force-advanced-studies.html",label:"Read advanced studies"},
 {id:"force-practices",shelf:"force",title:"Daily Spiritual Practices",meta:"Practice & reflection",description:"A local collection of daily practices, reflection exercises and personal study.",href:"/force-practices.html",label:"Open practice library"},
 {id:"veil",shelf:"guides",title:"The Veil",meta:"Knightfall · Collection portal",description:"The wider portal for mythology, ancient worlds, occult history and related reference rooms.",href:"/the-veil.html",label:"Explore the collections"},
 {id:"community-guide",shelf:"guides",title:"Knightfall Community",meta:"Community guide",description:"A local guide to the forums, member spaces and community features.",href:"/community.html",label:"Read community guide"},
 {id:"privacy",shelf:"guides",title:"Privacy & Data Guide",meta:"Knightfall · Privacy",description:"How accounts, messages, personal content and privacy controls are handled across the site.",href:"/privacy.html",label:"Read privacy guide"},
 {id:"terms",shelf:"guides",title:"Terms of Service",meta:"Knightfall · Site reference",description:"The published rules and terms governing use of Knightfall.",href:"/terms.html",label:"Read site terms"}
];
const $=id=>document.getElementById(id),esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let researchRecords=[],researchReady=false,collectionNames={},researchSources={};
const names={kemet:"Kemet & Ancient Egypt",mythology:"Mythology & Religion",history:"History & Reference",force:"Jedi, Sith & Force Studies",guides:"Guides & Handbooks"};
function openRecord(record){
 const dialog=$("library-reader"),content=$("library-reader-content");content.replaceChildren();
 const close=$("library-reader-close");content.append(close);
 const heading=document.createElement("h2");heading.id="library-reader-title";heading.textContent=record.title||"Untitled reference";content.append(heading);
 const sourceType=record._sourceType==="civilization"?"Ancient Egyptian Civilization":"Egyptian Mythology Archive";
 const meta=document.createElement("p");meta.className="kf-reader-meta";meta.textContent=[sourceType,record._categoryLabel||record.category||"",record.period||record.context||""].filter(Boolean).join(" · ");content.append(meta);
 if(record.theme||record.aliases?.length){const extra=document.createElement("p");extra.textContent=[record.theme,record.aliases?.length?"Also known as: "+record.aliases.join(", "):""].filter(Boolean).join(" · ");content.append(extra);}
 const description=document.createElement("p");description.textContent=record.description||"No description recorded.";content.append(description);
 if(record.review){const review=document.createElement("p");review.textContent="Editorial status: "+record.review;content.append(review);}
 const sourceIds=record.sourceIds||record.sources||[];
 if(sourceIds.length){const heading=document.createElement("h3");heading.textContent="Sources & further reading";content.append(heading);const list=document.createElement("ul");for(const id of sourceIds){const source=record._sources?.[id];if(!Array.isArray(source)||source.length<2)continue;let safeUrl;try{safeUrl=new URL(source[1]);}catch{continue;}if(!["http:","https:"].includes(safeUrl.protocol))continue;const item=document.createElement("li"),link=document.createElement("a");link.href=safeUrl.href;link.target="_blank";link.rel="noopener noreferrer";link.textContent=source[0];item.append(link);list.append(item);}if(list.childElementCount)content.append(list);}
 const local=document.createElement("p"),link=document.createElement("a");link.href=record._sourceType==="civilization"?"/egyptian-civilization.html":"/egyptian-mythology-archive.html";link.textContent="Open the complete local collection";local.append(link);content.append(local);
 dialog.showModal();
}
function renderResearchResults(q,category){
 const root=$("library-research-results");root.replaceChildren();
 if(q.length<2)return 0;
 if(!researchReady){const p=document.createElement("p");p.className="kf-library-empty";p.textContent="The local reference index is still loading.";root.append(p);return 0;}
 const matches=researchRecords.filter(record=>{
  const shelf=record._sourceType==="civilization"?"kemet":"mythology";
  if(category&&category!=="kemet"&&category!=="mythology")return false;
  if(category&&shelf!==category)return false;
  const text=[record.title,record.description,record.theme,record.period,record.context,record.category,record._categoryLabel,...(record.aliases||[])].join(" ").toLowerCase();
  return text.includes(q);
 });
 if(!matches.length)return 0;
 const heading=document.createElement("header");heading.className="kf-library-results-heading";const title=document.createElement("h2");title.textContent="Reference entries";const count=document.createElement("p");count.textContent=matches.length+" local entries · showing up to 60";heading.append(title,count);root.append(heading);
 const grid=document.createElement("div");grid.className="kf-library-grid";
 for(const record of matches.slice(0,60)){
  const card=document.createElement("article");card.className="kf-library-record";
  const meta=document.createElement("p");meta.className="kf-book-meta";meta.textContent=(record._sourceType==="civilization"?"Kemet":"Mythology")+" · "+(record._categoryLabel||record.category||"Reference");
  const title=document.createElement("h3");title.textContent=record.title||"Untitled reference";
  const desc=document.createElement("p");desc.textContent=record.description||"";
  const button=document.createElement("button");button.type="button";button.textContent="Read entry";button.addEventListener("click",()=>openRecord(record));
  card.append(meta,title,desc,button);grid.append(card);
 }
 root.append(grid);return matches.length;
}
function render(){
 const q=$("library-search").value.trim().toLowerCase(),category=$("library-category").value;
 const found=books.filter(b=>(!category||b.shelf===category)&&(!q||[b.title,b.meta,b.description,names[b.shelf]].join(" ").toLowerCase().includes(q)));
 const recordCount=renderResearchResults(q,category);
 $("library-volume-count").textContent=String(found.length);
 $("library-entry-count").textContent=researchReady?String(researchRecords.length):"…";
 $("library-status").textContent=recordCount?recordCount+" matching local reference entries · "+found.length+" collection volume(s).":found.length+" collection volume(s) found · all listed collections are hosted within Knightfall.";
 $("library-shelves").replaceChildren();$("library-shelf-nav").replaceChildren();
 const shelves=[...new Set(found.map(b=>b.shelf))];
 for(const shelf of shelves){
  const section=document.createElement("section");section.className="kf-library-shelf";section.id="shelf-"+shelf;
  const head=document.createElement("header"),heading=document.createElement("h2");heading.textContent=names[shelf];const count=document.createElement("p");count.textContent=found.filter(b=>b.shelf===shelf).length+" volumes";head.append(heading,count);
  const grid=document.createElement("div");grid.className="kf-library-grid";
  for(const b of found.filter(x=>x.shelf===shelf)){
   const card=document.createElement("article");card.className="kf-library-book";card.style.setProperty("--book-accent",shelf==="kemet"?"#d5b66f":shelf==="force"?"#91a9c8":shelf==="mythology"?"#b58bc1":"#b7a18a");
   const meta=document.createElement("p");meta.className="kf-book-meta";meta.textContent=b.meta;
   const title=document.createElement("h3");title.textContent=b.title;
   const description=document.createElement("p");description.textContent=b.description;
   const actions=document.createElement("div");actions.className="kf-book-actions";
   const open=document.createElement("a");open.href=b.href;open.textContent=b.label;actions.append(open);
   if(b.download){const dl=document.createElement("a");dl.href=b.download;dl.download="";dl.textContent="Download catalog";actions.append(dl);}
   card.append(meta,title,description,actions);grid.append(card);
  }
  section.append(head,grid);$("library-shelves").append(section);
  const jump=document.createElement("a");jump.href="#"+section.id;jump.textContent=names[shelf];$("library-shelf-nav").append(jump);
 }
 if(!found.length&&recordCount===0){const empty=document.createElement("p");empty.className="kf-library-empty";empty.textContent="No volumes or entries match that search. Clear the filters to see every shelf."; $("library-shelves").append(empty);}
}
async function loadResearchIndex(){
 try{
  const [civResponse,mythResponse]=await Promise.all([fetch("/egyptian-civilization.json",{cache:"force-cache"}),fetch("/egyptian-mythology-archive.json",{cache:"force-cache"})]);
  if(!civResponse.ok||!mythResponse.ok)throw Error("Local archive index unavailable.");
  const [civ,myth]=await Promise.all([civResponse.json(),mythResponse.json()]);
  const civCollections=Object.fromEntries((civ.collections||[]).map(x=>[x.id,x.title]));
  researchRecords=[
   ...(civ.records||[]).map(record=>({...record,_sourceType:"civilization",_categoryLabel:civCollections[record.collection]||record.collection,_sources:civ.sources||{}})),
   ...(myth.records||[]).map(record=>({...record,_sourceType:"mythology",_categoryLabel:record.category,_sources:myth.sources||{}}))
  ];
  researchReady=true;render();
 }catch(error){$("library-status").textContent="Local shelf catalog loaded; detailed research index unavailable.";render();}
}
$("library-search").addEventListener("input",render);$("library-category").addEventListener("change",render);
$("library-clear").addEventListener("click",()=>{$("library-search").value="";$("library-category").value="";render();$("library-search").focus();});
$("library-reader-close").addEventListener("click",()=>$("library-reader").close());
$("library-reader").addEventListener("click",event=>{if(event.target===$("library-reader"))$("library-reader").close();});
render();void loadResearchIndex();
