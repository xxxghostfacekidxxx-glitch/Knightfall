import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import {readFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
const source=readFileSync(new URL("../public/chaosphere-imp.js",import.meta.url),"utf8");

function harness({muted=false,hidden=false}={}){
 const listeners=new Map(),stored=new Map();
 if(muted)stored.set("kf-chaosphere-imp-reactions-7","off");
 const classes=new Set(),timers=new Map();
 let clock=0;
 const makeElement=()=>({
   hidden:true,textContent:"",title:"",dataset:{},attrs:{},handlers:{},
   classList:{add(value){classes.add(value);},remove(value){classes.delete(value);},
     toggle(value,on){if(on)classes.add(value);else classes.delete(value);},
     contains(value){return classes.has(value);}},
   setAttribute(k,v){this.attrs[k]=v;},
   getAttribute(k){return this.attrs[k]||null;},
   addEventListener(k,fn){this.handlers[k]=fn;},
   click(){this.handlers.click?.();},
   get offsetWidth(){return 16;}
 });
 const button=makeElement(),speech=makeElement(),inline=makeElement(),portrait=makeElement();
 const root={dataset:{},classList:button.classList,
   querySelector(s){return {"#kf-imp-quiet":button,"#kf-imp-speech":speech,"#kf-imp-inline":inline,".kf-chaosphere-demon":portrait}[s]||null;}};
 const heroButton=makeElement(),heroSpeech=makeElement(),voiceToggle={...makeElement(),checked:true};
 const win={ChaosphereImp:null,events:[],addEventListener(k,fn){listeners.set(k,fn);},
   dispatchEvent(e){this.events.push(e.type);listeners.get(e.type)?.(e);}};
 const document={readyState:"loading",hidden,
   getElementById(id){return id==="cs-hero-imp"?heroButton:id==="cs-hero-imp-speech"?heroSpeech:id==="cs-imp-voice-enabled"?voiceToggle:null;},
   addEventListener(k,fn){listeners.set(k,fn);}};
 const context={window:win,document,localStorage:{
   getItem(k){return stored.get(k)||null;},
   setItem(k,v){stored.set(k,v);}
 },setTimeout(fn,ms){const id=++clock;timers.set(id,{fn,ms});return id;},
 clearTimeout(id){timers.delete(id);},Event:class Event{constructor(type){this.type=type;}}};
 vm.runInNewContext(source,context,{timeout:1000});
 return {api:win.ChaosphereImp,win,root,button,speech,inline,portrait,stored,classes,
    heroButton,heroSpeech,voiceToggle,document,listeners,timers,
    flush(){const scheduled=[...timers.values()];timers.clear();for(const entry of scheduled)entry.fn();}};
}
test("detects only increased unread counts after a baseline",()=>{
 const {api}=harness();
 assert.equal(api.newUnread([{id:1,unread_count:2}],[{id:1,unread_count:3}]),true);
 assert.equal(api.newUnread([{id:1,unread_count:2}],[{id:1,unread_count:2}]),false);
 assert.equal(api.newUnread([{id:1,unread_count:2}],[{id:1,unread_count:0}]),false);
 assert.equal(api.newUnread([{id:1,unread_count:2}],[{id:2,unread_count:1}]),true);
 assert.equal(api.newUnread([],[]),false);
 assert.equal(api.newUnread(null,[{id:1,unread_count:1}]),false);
 assert.equal(api.newUnread([{id:1,unread_count:9}],[{id:-1,unread_count:999}]),false);
});
test("quiet preference is per-account, retained, and never hides unread badges",()=>{
 const h=harness({muted:true});
 const imp=h.api.mount(h.root,7);
 assert.equal(imp.isEnabled(),false);
 assert.equal(h.button.attrs["aria-pressed"],"false");
 assert.equal(imp.react("incoming"),false);
 assert.equal(h.speech.hidden,true);
 h.button.click();
 assert.equal(imp.isEnabled(),true);
 assert.equal(h.stored.get("kf-chaosphere-imp-reactions-7"),"on");
 assert.equal(h.button.attrs["aria-pressed"],"true");
 assert.equal(h.root.dataset.kfImpMood,"wake");
 h.button.click();
 assert.equal(imp.isEnabled(),false);
 assert.equal(h.stored.get("kf-chaosphere-imp-reactions-7"),"off");
 assert.equal(h.speech.hidden,true);
 assert.equal(h.root.dataset.kfImpMood,undefined);
});
test("new-message and failed-send reactions are bounded, visual and text-only",()=>{
 const h=harness(),imp=h.api.mount(h.root,7);
 assert.equal(imp.react("incoming"),true);
 assert.equal(h.root.dataset.kfImpMood,"incoming");
 assert.ok(h.speech.textContent.length>5,"incoming reaction should contain a useful caption");
 assert.equal(h.speech.hidden,false);
 assert.equal(h.inline.hidden,true);
 h.classes.add("kf-chat-open");imp.syncVisibility();
 assert.equal(h.speech.hidden,true);
 assert.equal(h.inline.hidden,false);
 assert.equal(imp.react("failed"),true);
 assert.equal(h.root.dataset.kfImpMood,"failed");
 assert.equal(h.timers.size,1);
 h.flush();
 assert.equal(h.root.dataset.kfImpMood,undefined);
 assert.equal(h.inline.hidden,true);
 assert.equal(h.speech.hidden,true);
 assert.equal(imp.react("unrecognized"),false);
});
test("hidden page never generates a mascot reaction",()=>{
 const h=harness({hidden:true}),imp=h.api.mount(h.root,7);
 assert.equal(imp.react("incoming"),false);
 assert.equal(h.timers.size,0);
});
test("tapping the inbox mascot cycles captions, no API or auto-send",()=>{
 const h=harness();
 h.listeners.get("DOMContentLoaded")();
 assert.equal(h.heroButton.dataset.ready,"1");
 h.heroButton.click();
 assert.ok(h.heroSpeech.textContent.length>5,"hero reaction should contain a useful caption");
 assert.equal(h.heroSpeech.hidden,false);
 const first=h.heroSpeech.textContent;h.heroButton.click();
 assert.notEqual(h.heroSpeech.textContent,first);
 assert.equal(h.timers.size,1);
 assert.doesNotMatch(source,/\b(?:fetch|XMLHttpRequest|WebSocket|RTCPeerConnection|postMessage)\s*\(/);
 assert.doesNotMatch(source,/\.innerHTML\s*=/);
 h.flush();assert.equal(h.heroSpeech.hidden,true);
});

const profanity=/\b(?:fuck(?:ing)?|shit|goddamn|damn(?:ed)?|hell)\b/i;
test("all seven moods have large shuffled packs with no repeats until exhausted; profanity requires explicit higher spice",()=>{
 const h=harness(),voice=h.api.createVoice();
 const moods=["wake","incoming","sending","sent","failed","invite","roaming"];
 const all=new Set();
 for(const mood of moods)for(const level of [0,1,2,3]){
  assert.equal(h.api.setSpice(level),level);
  const size=level===3?44:5,lines=Array.from({length:size},()=>voice.next(mood));
  assert.equal(new Set(lines).size,size,mood+" / "+level+" should not repeat before the deck is exhausted");
  assert.notEqual(voice.next(mood),lines.at(-1),mood+" / "+level+" must avoid repeating at the shuffle boundary");
  if(level>=2)assert.ok(lines.filter(line=>profanity.test(line)).length>=3,mood+" / "+level+" should contain opt-in profanity");
  for(const line of lines){
   assert.ok(line.trim().length>6);assert.ok(!all.has(line));all.add(line);
   if(level<=1)assert.doesNotMatch(line,profanity);
  }
 }
 assert.equal(all.size,413);
 for(const bad of ["3cats","3.1","Infinity","-1","04",undefined]){
  assert.equal(h.api.setSpice(bad),0);assert.doesNotMatch(voice.next("wake"),profanity);
 }
 h.stored.set("kf:trouble-spice","3.5");assert.equal(h.api.getSpice(),0);
});
test("roaming shares the no-repeat deck across messenger surfaces and respects global voice preference",()=>{
 const h=harness(),voice=h.api.createVoice(),otherSurface=h.api.createVoice();
 h.api.setSpice(3);
 const firstSend=otherSurface.next("sending");
 const roaming=Array.from({length:44},()=>voice.next("roaming"));
 assert.equal(new Set(roaming).size,44);
 const nextSend=voice.next("sending");
 assert.notEqual(nextSend,firstSend,"separate messenger surfaces share one phrase history");
 assert.equal(voice.next("constructor"),null);
 assert.equal(voice.next({kind:"incoming",message:"do not echo this"}),null);
 h.stored.set("knightfall-chaosphere-imp-voice","off");
 assert.equal(voice.next("roaming"),null);
 h.stored.delete("knightfall-chaosphere-imp-voice");h.document.hidden=true;
 assert.equal(voice.next("roaming"),null);
});
test("global commentary preference suppresses floating and hero reactions without altering their profile controls",()=>{
 const h=harness(),imp=h.api.mount(h.root,7);
 h.listeners.get("DOMContentLoaded")();
 h.voiceToggle.checked=false;
 h.voiceToggle.handlers.change?.();
 assert.equal(imp.isEnabled(),true,"global silence is not a saved per-account toggle");
 assert.equal(imp.react("incoming"),false);
 h.heroButton.click();assert.equal(h.heroSpeech.hidden,true);assert.equal(h.timers.size,0);
 h.voiceToggle.checked=true;
 assert.equal(imp.react("failed"),true);
 assert.ok(h.speech.textContent.length>5,"failed-send reaction should contain a useful caption");
});
test("Trouble carries one QT2D animated vector atlas across launcher, inbox and roaming surfaces",()=>{
 const art="assets/knightfall/chaosphere/trouble-qt-atlas.svg";
 const svg=readFileSync(new URL("../public/"+art,import.meta.url),"utf8");
 execFileSync(process.execPath,[fileURLToPath(new URL("./render-qt-trouble-imp.mjs",import.meta.url)),"--check"]);
 const views=[...svg.matchAll(/<view id="([a-z]+)" viewBox="(\d+) (\d+) 160 160"\s*\/>/g)].map(([,id,x,y])=>[id,+x,+y]);
 assert.deepEqual(views,[["idle",2,2],["alert",166,2],["grin",2,166],["rest",166,166]]);
 assert.equal((svg.match(/<use href="#body"/g)||[]).length,8);
 for(const [id,x,y] of views)assert.ok(svg.includes('<view id="still-'+id+'" viewBox="'+x+' '+(y+328)+' 160 160"'));
 assert.ok(Buffer.byteLength(svg)<=12000);
 assert.match(svg,/compileClip and sample/);
 assert.match(svg,/@keyframes qt-idle-blink/);
 assert.match(svg,/@keyframes qt-grin/);
 assert.match(svg,/@media\(prefers-reduced-motion:reduce\)\{\.qt-body,\.qt-face\{animation:none!important/);
 assert.doesNotMatch(svg,/infinite/);
 assert.doesNotMatch(svg,/<(?:script|animate|image|foreignObject)\b|href="(?:https?:|\/\/)/i);
 const expected=source.match(/const atlas="([^"]+)"/)[1]+"#still-idle";
 for(const file of ["messages.html","chat-bubbles.js","chaosphere-themes.js"]){
  const data=readFileSync(new URL("../public/"+file,import.meta.url),"utf8");
  assert.ok(data.includes(expected),file);
 }
});

test("Trouble pose transitions preserve quiet preference and fall back to idle safely",()=>{
 const h=harness(),imp=h.api.mount(h.root,7);
 assert.match(h.portrait.getAttribute("src"),/#idle$/);
 imp.react("incoming");assert.match(h.portrait.getAttribute("src"),/#alert$/);
 imp.react("sent");assert.match(h.portrait.getAttribute("src"),/#grin$/);
 h.flush();assert.match(h.portrait.getAttribute("src"),/#idle$/);
 h.button.click();assert.match(h.portrait.getAttribute("src"),/#rest$/);
 assert.equal(imp.react("incoming"),false);
 h.api.setPose(h.portrait,"invalid?url");assert.match(h.portrait.getAttribute("src"),/#idle$/);
});

test("all chat bootstraps use the current sprite controls, CSS and launcher release",()=>{
 const publicFile=file=>file.endsWith(".css")?execFileSync("git",["show","HEAD:public/"+file]):readFileSync(new URL("../public/"+file,import.meta.url));
 const digest=file=>createHash("sha256").update(publicFile(file)).digest("hex").slice(0,16);
 const share=["chaosphere-imp.js","chat-bubbles.css","chat-bubbles.js"];
 for(const [owner,files] of [
  ["nav.js",share],["arcade-chat-bridge.js",share],
  ["messages.html",["chaosphere-imp.js","chaosphere-themes.js"]]
 ]){
  const html=publicFile(owner).toString("utf8");
  for(const file of files)assert.ok(html.includes("/"+file+"?v="+("")+digest(file)),owner+" has stale "+file);
 }
 assert.ok(publicFile("messages.html").toString("utf8").includes("/chaosphere-realm.css?v=20261204-package1"));
 const url="/assets/knightfall/chaosphere/trouble-qt-atlas.svg";
 assert.ok(publicFile("chaosphere-imp.js").toString("utf8").includes(url+"?v="+digest(url.slice(1))));
});
