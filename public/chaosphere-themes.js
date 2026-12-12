/* Member-local Chaosphere theme selection and roaming mascot. */
(()=>{"use strict";
const themes=Object.freeze({inherit:"Follow Knightfall",obsidian:"Obsidian Neon",hellfire:"Hellfire",egypt:"Ancient Egypt",mustafar:"Mustafar",korriban:"Korriban",vader:"Vader"});
function init(){
 const shell=document.querySelector(".messages-shell");if(!shell)return;
 const key="knightfall-chaosphere-theme";
 const controls=document.createElement("label");controls.className="cs-theme-control";controls.textContent="Messenger theme ";
 const select=document.createElement("select");select.setAttribute("aria-label","Messenger appearance");
 for(const [id,name] of Object.entries(themes)){const option=document.createElement("option");option.value=id;option.textContent=name;select.append(option)}
 let imp;
 const storedTheme=()=>{try{return localStorage.getItem(key)}catch{return null}};
 const syncTheme=(value=storedTheme())=>{
  const selected=Object.hasOwn(themes,value)?value:"inherit";
  const realm=window.KnightfallThemeCrew?.current("chaosphere");
  shell.dataset.csTheme=selected;
  shell.dataset.csPreset=realm?.preset||document.body.dataset.kfTheme||"cathedral";
  if(imp){imp.dataset.csTheme=selected;imp.dataset.csPreset=shell.dataset.csPreset;}
  select.value=selected;
 };
 syncTheme();
 document.addEventListener("kf:theme-change",()=>syncTheme());
 window.addEventListener("storage",event=>{if(event.key===key)syncTheme(event.newValue)});
 select.addEventListener("change",()=>{
  const selected=select.value;syncTheme(selected);
  try{if(selected==="inherit")localStorage.removeItem(key);else localStorage.setItem(key,selected)}catch{}
  window.dispatchEvent(new CustomEvent("kf:chaosphere-theme",{detail:{theme:selected}}));
 });
 controls.append(select);(document.getElementById("cs-theme-settings")||shell.querySelector(".messages-hero-actions")||shell).append(controls);
 const impToggle=document.getElementById("cs-imp-enabled"), voiceToggle=document.getElementById("cs-imp-voice-enabled");
 const getPref=(name)=>{try{return localStorage.getItem("knightfall-"+name)!=="off"}catch{return true}};
 const setPref=(name,value)=>{try{localStorage.setItem("knightfall-"+name,value?"on":"off")}catch{}};
 imp=document.createElement("div");imp.className="cs-roaming-imp";imp.setAttribute("aria-label","Trouble, the roaming Chaosphere chat goblin");
 const button=document.createElement("button");button.type="button";button.setAttribute("aria-label","Talk to Trouble, the Chaosphere chat goblin");button.title="Trouble: tap for a quip";
 const img=document.createElement("img");img.src="/assets/knightfall/chaosphere/trouble-qt-atlas.svg?v=54f8b8f238dd1f77#still-idle";img.decoding="async";img.alt="";img.setAttribute("aria-hidden","true");button.append(img);
 const voice=document.createElement("div");voice.className="cs-imp-voice";voice.setAttribute("role","status");voice.hidden=true;
 imp.append(button,voice);document.body.append(imp);syncTheme();
 if(window.ChaosphereImp)window.ChaosphereImp.setPose(img);
 else window.addEventListener("kf:chaosphere-imp-ready",()=>window.ChaosphereImp?.setPose(img),{once:true});
 let x=24,dir=1,last=0,hideTimer=0,frame=0,lines=null,composerFocused=false;
 const composer=document.getElementById("composer");
 const motion=matchMedia("(prefers-reduced-motion: reduce)");
 const clearSpeech=()=>{clearTimeout(hideTimer);voice.hidden=true;delete imp.dataset.mood;window.ChaosphereImp?.setPose(img)};
 const speak=()=>{
  if(document.hidden||imp.hidden||(voiceToggle&&!voiceToggle.checked))return;
  const api=window.ChaosphereImp;if(!api?.voiceEnabled?.())return;
  const line=(lines??=api.createVoice()).next("roaming");if(!line)return;
  imp.dataset.mood="cackling";api.setPose(img,"grin");voice.textContent=line;voice.hidden=false;
  clearTimeout(hideTimer);hideTimer=setTimeout(clearSpeech,4200);
 };
 button.addEventListener("click",speak);
 composer?.addEventListener("focusin",()=>{composerFocused=true;updateMotion()});
 composer?.addEventListener("focusout",event=>{if(!composer.contains(event.relatedTarget)){composerFocused=false;updateMotion()}});
 const updateMotion=()=>{
  if(frame)cancelAnimationFrame(frame);
  frame=0;last=0;
  if(!document.hidden&&!imp.hidden&&!motion.matches&&!composerFocused)frame=requestAnimationFrame(move);
 };
 const move=time=>{
  frame=0;if(document.hidden||imp.hidden||motion.matches||composerFocused){last=0;return;}
  if(last&&time-last<50){frame=requestAnimationFrame(move);return;}
  const max=Math.max(8,innerWidth-imp.offsetWidth-8);
  if(last){
   x=Math.max(8,Math.min(max,x+Math.min((time-last)/1000,.1)*dir*29));
   if(x===max){dir=-1;}else if(x===8){dir=1;}
   imp.style.setProperty("--imp-x",x+"px");imp.style.setProperty("--imp-face",dir);
  }
  last=time;frame=requestAnimationFrame(move);
 };
 if(impToggle){
  impToggle.checked=getPref("chaosphere-imp-roam");imp.hidden=!impToggle.checked;
  impToggle.addEventListener("change",()=>{imp.hidden=!impToggle.checked;setPref("chaosphere-imp-roam",impToggle.checked);if(imp.hidden)clearSpeech();updateMotion()});
 }
 if(voiceToggle){
  voiceToggle.checked=getPref("chaosphere-imp-voice");
  voiceToggle.addEventListener("change",()=>{setPref("chaosphere-imp-voice",voiceToggle.checked);if(!voiceToggle.checked)clearSpeech()});
 }
 const syncMotionPreference=()=>{if(motion.matches)imp.style.setProperty("--imp-x","12px");updateMotion()};
 motion.addEventListener?.("change",syncMotionPreference);
 if(motion.matches)imp.style.setProperty("--imp-x","12px");
 updateMotion();
 document.addEventListener("visibilitychange",()=>{if(document.hidden)clearSpeech();updateMotion()});
 window.addEventListener("pagehide",()=>{clearSpeech();if(frame)cancelAnimationFrame(frame);frame=0});
 window.addEventListener("pageshow",updateMotion);

}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
