(()=>{"use strict";
const status=document.getElementById("member-home-status");
const intro=document.getElementById("member-home-intro");
const API="https://api.ash-fall.com";
function setGuest(){
 status.textContent="You're viewing the public preview.";
 intro.textContent="Sign in to make this your personal starting point, then find your people, conversations and favorite corners of Knightfall.";
 const actions=document.querySelector(".member-home-hero-actions");
 if(actions){
  actions.replaceChildren();
  const sign=document.createElement("a");sign.className="member-home-button primary";sign.href="/auth.html?next=%2Fmember-home.html";sign.textContent="Sign in to Knightfall";
  const explore=document.createElement("a");explore.className="member-home-button";explore.href="/chaos-cartridge.html";explore.textContent="Explore the arcade";
  actions.append(sign,explore);
 }
}
async function load(){
 try{
  let data=null;
  if(window.KnightfallIdentity?.initial){
   data=await window.KnightfallIdentity.initial();
  }else{
   const response=await fetch(API+"/api/auth/me",{credentials:"include",cache:"no-store"});
   if(response.status===401||response.status===403){setGuest();return}
   if(!response.ok)throw new Error("Account details are temporarily unavailable.");
   data=await response.json();
  }
  const user=data?.user;
  if(!user||user.status!=="active"){setGuest();return}
  const name=String(user.display_name||user.username||"member").trim().slice(0,80);
  status.textContent="Signed in as @"+String(user.username||"member").trim().slice(0,40);
  intro.textContent="Welcome back, "+name+". Your people, conversations, games and creative spaces are one step away.";
 }catch{
  status.textContent="Your member home is ready.";
  intro.textContent="Your people, conversations, games and creative spaces start here.";
 }
}
void load();
})();