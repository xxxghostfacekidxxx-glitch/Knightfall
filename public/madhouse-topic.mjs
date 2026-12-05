import {directoryTopics,parseTopicRequest,resolveTopic,topicQuery} from "/madhouse-topics.mjs?v=20261203-welcome1";
const API="https://api.ash-fall.com";
const request=parseTopicRequest(new URLSearchParams(location.search));
const $=id=>document.getElementById(id);
const title=$("topic-title"),description=$("topic-description"),threads=$("topic-threads"),message=$("topic-message");
const create=$("create-link"),note=$("account-note"),refresh=$("refresh-threads");
let topic=null, loading=false;
function el(tag,className,text){
  const node=document.createElement(tag);
  if(className)node.className=className;
  if(text!==undefined)node.textContent=text;
  return node;
}
function link(href,label,className){
  const anchor=el("a",className,label);
  anchor.href=href;
  return anchor;
}
async function read(path,credentials="omit"){
  const response=await fetch(API+path,{credentials,cache:"no-store"});
  if(!response.ok)throw Error("Request failed ("+response.status+")");
  return response.json();
}
function showAccount(user){
  if(!topic)return;
  const compose="/create-thread.html"+topicQuery({id:topic.id});
  if(user){
    create.hidden=false;
    create.href=compose;
    note.textContent=topic.key==="community"?"Say what brought you here and what you’re into. Share only what you want to.":"Start a thread, or open a discussion below to reply.";
  }else{
    create.hidden=true;
    note.replaceChildren(document.createTextNode("Anyone can read here. "),
      link("/auth.html?next="+encodeURIComponent(compose),"Sign in"),
      document.createTextNode(" or "),
      link("/auth.html?mode=register&next="+encodeURIComponent(compose),"create an account"),
      document.createTextNode(topic.key==="community"?" to introduce yourself.":" to start a thread."));
  }
}
function topicLinks(rows){
  document.querySelector(".madhouse-topic-links")?.remove();
  const topics=directoryTopics(rows,{includeForce:true});
  const branches=el("nav","profile-actions madhouse-topic-links");
  branches.setAttribute("aria-label","Related forum topics and realms");
  if(topic.key==="sanctum-of-inferno")branches.append(link("/sanctum-of-inferno.html","Visit Sanctum of Inferno","action"));
  if(topic.key==="star-wars"||topic.group==="force"){
    const related=topic.group==="force"?topics.filter(t=>t.key==="star-wars"):topics.filter(t=>t.group==="force");
    for(const child of related)branches.append(link("/community-topic.html"+topicQuery({id:child.id}),child.label,"action"));
    const order=topic.key==="jedi-temple"?"jedi":topic.key==="order-of-the-sith"?"sith":"";
    const realm=order==="jedi"?"/jedi-temple.html":order==="sith"?"/sith-order.html":"/force-realms.html";
    branches.append(link(realm,"Enter the Realm","action"),link("/force-library.html","Search the Force Library","action"));
    if(order)branches.append(link("/force-academy.html?path="+order,"Enter the Academy","action"));
  }
  if(branches.childElementCount)description.after(branches);
}
function renderThreads(rows){
  const list=Array.isArray(rows)?rows:[];
  threads.replaceChildren(...(list.length?list.map(thread=>{
    const item=el("article","thread-card"),copy=el("div");
    const date=Date.parse(thread.updated_at), author=thread.display_name||thread.username||"Member";
    copy.append(link("/thread.html?id="+encodeURIComponent(thread.id),thread.title),
      el("p","",author+(Number(thread.automated)===1?" · AI Bot":"")+(Number.isFinite(date)?" · "+new Date(date).toLocaleString():"")));
    const count=Math.max(0,Number(thread.reply_count)||0);
    item.append(copy,el("span","",count+(count===1?" reply":" replies")));
    return item;
  }):[el("p","empty-state",topic.key==="community"?"No introductions yet. You can be the first to say hello.":"No threads here yet. Be the first to start a conversation.")]));
}
async function loadThreads(){
  if(!topic||loading)return;
  loading=true;refresh.disabled=true;message.hidden=true;
  threads.replaceChildren(el("p","empty-state","Loading threads…"));
  try{
    const data=await read("/api/threads"+topicQuery({id:topic.id}));
    renderThreads(data.threads);
  }catch{
    threads.replaceChildren();
    message.textContent="Threads couldn’t load. Choose Refresh threads to retry.";
    message.hidden=false;
  }finally{loading=false;refresh.disabled=false}
}
function unavailable(text,retry){
  title.textContent="Topic unavailable";
  description.textContent=text;
  threads.replaceChildren();
  create.hidden=true;
  note.replaceChildren(link("/community.html","Browse all Madhouse topics"));
  refresh.disabled=!retry;
  refresh.textContent=retry?"Retry topic":"Refresh threads";
}
async function init(){
  if(!request){
    unavailable("This link is missing a valid forum topic.",false);
    return;
  }
  refresh.disabled=true;
  try{
    const data=await read("/api/categories");
    if(!Array.isArray(data.categories))throw Error("Missing categories");
    topic=resolveTopic(data.categories,request);
    if(!topic){
      unavailable("This topic could not be found. It may have been moved.",false);
      return;
    }
    title.textContent=topic.label;
    description.textContent=topic.key==="community"?"New to the Madhouse? This is where to introduce yourself, read announcements, and meet other members.":topic.description||"Read or join the discussion in the Madhouse.";
    document.title=topic.label+" | Knightfall";
    $("topic-kicker").textContent="THE MADHOUSE / "+topic.label.toUpperCase();
    $("topic-threads-heading").textContent=topic.label+" threads";
    refresh.textContent="Refresh threads";
    topicLinks(data.categories);
    const auth=window.KnightfallIdentity?.available===true?window.KnightfallIdentity.initial():read("/api/auth/me","include");
    Promise.resolve(auth).then(me=>showAccount(me?.user||null),()=>showAccount(null));
    await loadThreads();
  }catch{
    unavailable("The forum topic couldn’t load. Retry, or browse the Madhouse.",true);
  }
}
refresh.addEventListener("click",()=>topic?loadThreads():init());
init();
