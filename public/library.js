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
const names={kemet:"Kemet & Ancient Egypt",mythology:"Mythology & Religion",history:"History & Reference",force:"Jedi, Sith & Force Studies",guides:"Guides & Handbooks"};
function render(){
 const q=$("library-search").value.trim().toLowerCase(),category=$("library-category").value;
 const found=books.filter(b=>(!category||b.shelf===category)&&(!q||[b.title,b.meta,b.description,names[b.shelf]].join(" ").toLowerCase().includes(q)));
 $("library-volume-count").textContent=String(found.length);
 $("library-status").textContent=found.length+" volume(s) found · all listed collections are hosted within Knightfall.";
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
 if(!found.length){const empty=document.createElement("p");empty.className="kf-library-empty";empty.textContent="No volumes match that search. Clear the filters to see every shelf."; $("library-shelves").append(empty);}
}
$("library-search").addEventListener("input",render);$("library-category").addEventListener("change",render);
$("library-clear").addEventListener("click",()=>{$("library-search").value="";$("library-category").value="";render();$("library-search").focus();});
render();
