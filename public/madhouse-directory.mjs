import {TOPIC_GROUPS,directoryTopics,knownTopicRows,topicQuery} from "/madhouse-topics.mjs?v=20261203-welcome1";
const API="https://api.ash-fall.com";
const $=id=>document.getElementById(id);
const categories=$("categories"),threads=$("threads"),status=$("api-status"),message=$("forum-message");
const search=$("thread-search"),sort=$("thread-sort"),refresh=$("refresh-threads");
let rows=null, currentThreads=[], busy=false;
function el(tag,className,text){
  const node=document.createElement(tag);
  if(className)node.className=className;
  if(text!==undefined)node.textContent=text;
  return node;
}
function renderCategories(){
  const groups=directoryTopics(rows);
  const output=[];
  for(const [key,title] of TOPIC_GROUPS){
    const topics=groups.filter(topic=>topic.group===key);
    if(!topics.length)continue;
    const section=el("section","madhouse-topic-group");
    const heading=el("h3","",title);
    heading.id="madhouse-group-"+key;
    section.setAttribute("aria-labelledby",heading.id);
    const grid=el("div","community-directory-grid");
    for(const topic of topics){
      const card=el("a","category");
      card.dataset.topic=topic.key;
      card.href="/community-topic.html"+topicQuery({id:topic.id});
      const description=topic.key==="community"?"Introductions, announcements, and getting to know the community.":topic.description;
      card.append(el("h4","",topic.label),el("p","",description||"Read or join the discussion."));
      grid.append(card);
    }
    section.append(heading,grid);
    output.push(section);
  }
  categories.replaceChildren(...(output.length?output:[el("p","empty-state","No forum topics are available yet.")]));
}
function time(value){return Date.parse(value)||0}
function renderThreads(){
  const query=search.value.trim().toLowerCase();
  const matches=currentThreads.filter(t=>[t.title,t.topic,t.display_name,t.username].some(v=>String(v||"").toLowerCase().includes(query)));
  matches.sort((a,b)=>{
    if(sort.value==="replies")return Number(b.reply_count||0)-Number(a.reply_count||0)||time(b.updated_at)-time(a.updated_at);
    if(sort.value==="newest")return time(b.created_at||b.updated_at)-time(a.created_at||a.updated_at);
    return Number(b.pinned||0)-Number(a.pinned||0)||time(b.updated_at)-time(a.updated_at);
  });
  threads.replaceChildren(...(matches.length?matches.map(t=>{
    const card=el("article","thread-card"),copy=el("div"),link=el("a","",t.title);
    link.href="/thread.html?id="+encodeURIComponent(t.id);
    const when=time(t.updated_at),author=t.display_name||t.username||"Member";
    copy.append(link,el("p","",t.topic+" · "+author+(Number(t.automated)===1?" · AI Bot":"")+(when?" · "+new Date(when).toLocaleString():"")));
    const count=Math.max(0,Number(t.reply_count)||0);
    card.append(copy,el("span","",count+(count===1?" reply":" replies")));
    return card;
  }):[el("p","empty-state",query?"No recent threads match that search.":"No community threads yet. Pick a topic to start one.")]));
}
async function publicForum(path){
  // Reading the public Madhouse never needs a member session or adult-area gate.
  const response=await fetch(API+path,{credentials:"omit",cache:"no-store"});
  if(!response.ok)throw Error("Forum service returned "+response.status);
  return response.json();
}
async function load(){
  if(busy)return;
  busy=true;refresh.disabled=true;message.hidden=true;
  if(!rows)status.textContent="Loading forum topics…";
  if(!currentThreads.length)threads.replaceChildren(el("p","empty-state","Loading recent threads…"));
  try{
    const categoryRequest=rows?Promise.resolve():publicForum("/api/categories").then(data=>{
      if(!Array.isArray(data.categories))throw Error("Missing categories");
      rows=data.categories;
      renderCategories();
    });
    const [categoryResult,threadResult]=await Promise.allSettled([categoryRequest,publicForum("/api/threads?limit=50")]);
    if(categoryResult.status!=="fulfilled")throw Error("Topics could not load.");
    if(threadResult.status!=="fulfilled"||!Array.isArray(threadResult.value.threads))throw Error("Recent threads could not load.");
    // Named topic IDs are the allowlist even if a broader response includes
    // gated, retired or staff-only categories. Never render unrecognized rows.
    const names=new Map(knownTopicRows(rows).map(topic=>[topic.id,topic.label]));
    const unique=new Map();
    for(const thread of threadResult.value.threads){
      if(!thread||!names.has(String(thread.category_id))||!/^\d+$/.test(String(thread.id)))continue;
      unique.set(String(thread.id),{...thread,topic:names.get(String(thread.category_id))});
    }
    currentThreads=[...unique.values()].slice(0,25);
    renderThreads();
    status.textContent="The Madhouse is open";
    status.classList.add("online");
  }catch(error){
    if(!rows)categories.replaceChildren(el("p","empty-state","Topics are unavailable. Choose Refresh to retry."));
    if(!currentThreads.length)threads.replaceChildren();
    status.textContent="Partially unavailable";
    status.classList.remove("online");
    message.textContent=error.message+" Choose Refresh to try again.";
    message.hidden=false;
  }finally{busy=false;refresh.disabled=false}
}
search.addEventListener("input",()=>{if(currentThreads.length||!busy&&message.hidden)renderThreads()});
sort.addEventListener("change",()=>{if(currentThreads.length||!busy&&message.hidden)renderThreads()});
refresh.addEventListener("click",load);
load();
