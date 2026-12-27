(()=>{
"use strict";
const API="https://api.ash-fall.com",ROOT="/api/god/eye";
const $=id=>document.getElementById(id);
const status=$("eye-status"),results=$("eye-results");
let current=null,next=0,hasMore=false,showingTrash=false,verifiedOwner=false,ownerToolsReady=false,activeView="overview",toolData=null;const loaded=new Set();
function element(tag,cls,value){const node=document.createElement(tag);if(cls)node.className=cls;if(value!==undefined)node.textContent=String(value);return node}
function message(text){status.textContent=text}
// Per-document metrics only: never store request paths, content, or private records.
const requestStats={count:0,failed:0,active:0,lastMs:0,totalMs:0};
function paintRequestStats(){const out=$("eye-runtime-health");if(out)out.textContent=requestStats.count+" requests · "+requestStats.failed+" failed · "+requestStats.active+" active · "+Math.round(requestStats.lastMs)+" ms last · "+Math.round(requestStats.totalMs/Math.max(1,requestStats.count))+" ms mean (this page only)";}
const pendingReads=new Map();
function request(path,opts={}){
 const read=(!opts.method||opts.method==="GET")&&!opts.signal&&Object.keys(opts).length===0;
 if(read&&pendingReads.has(path))return pendingReads.get(path);
 if(!read)pendingReads.clear();
 const task=performRequest(path,opts,read);
 if(read){pendingReads.set(path,task);const release=()=>{if(pendingReads.get(path)===task)pendingReads.delete(path);};void task.then(release,release); }
 return task;
}
async function performRequest(path,opts,read){
 const started=performance.now();requestStats.active++;paintRequestStats();
 const controller=read?new AbortController():null;
 const timeout=controller?setTimeout(()=>controller.abort(),20000):0;
 try{
  const r=await fetch(API+path,{credentials:"include",cache:"no-store",...opts,...(controller?{signal:controller.signal}:{})});
  const data=await r.json().catch(()=>({}));
  if(!r.ok)throw Error(data.error||"Request failed ("+r.status+").");
  return data;
 }catch(error){requestStats.failed++;throw error.name==="AbortError"?Error("Read timed out. Refresh to retry."):error;}
 finally{if(timeout)clearTimeout(timeout);requestStats.active--;requestStats.count++;requestStats.lastMs=performance.now()-started;requestStats.totalMs+=requestStats.lastMs;paintRequestStats();}
}
// Share concurrent aggregate reads only; never persist private responses.
let progressPending=null;
function readProgress(){
 if(!progressPending)progressPending=request(ROOT+"/roundtable/progress").finally(()=>{progressPending=null;});
 return progressPending;
}
const post=(path)=>request(path,{method:"POST"});
function time(value){if(!value)return "";const d=new Date(String(value));return Number.isFinite(d.getTime())?d.toLocaleString():String(value)}
function renderRecord(category,item){
 const card=element("article","eye-result"),top=element("header");
 const id=String(item.id??item.user_id??item.entry_date??"record");
 const title=String(item.title||item.name||item.subject||item.filename||item.label||item.display_name||item.username||item.sender_username||category.replaceAll("_"," ")+" #"+id);
 const summary=String(item.body||item.content||item.description||item.message||item.text||item.note||item.label||"");
 card.dataset.search=JSON.stringify(item).toLowerCase();
 top.append(element("span","",category.replaceAll("_"," ").toUpperCase()+" / "+id));
 top.append(element("time","",time(item.created_at||item.updated_at)));
 card.append(top,element("h3","",title));
 if(item.username||item.sender_username||item.sender)card.append(element("p","eye-record-byline","@"+String(item.username||item.sender_username||item.sender)));
 if(summary)card.append(element("p","eye-record-summary",summary.slice(0,1800)));
 const details=document.createElement("details"),summaryNode=element("summary","","Open full record");
 const code=element("pre","");code.textContent=JSON.stringify(item,null,2);details.append(summaryNode,code);card.append(details);
 if(["profile_photos","message_attachments","vault_files"].includes(category)&&/^image\/(png|jpeg|webp|gif)$/.test(String(item.content_type||""))){
   const img=document.createElement("img");img.loading="lazy";
   img.alt="Private stored image";img.referrerPolicy="no-referrer";
   let mediaId=String(item.id);
   if(category==="vault_files")mediaId=mediaId.replace(/^vault\//,"");
   img.src=API+ROOT+"/media/"+category+"/"+encodeURIComponent(mediaId);
   card.append(img);
 }
 return card;
}
function applyRecordSearch(){
 const query=$("eye-record-search").value.trim().toLowerCase();
 let visible=0;
 for(const card of results.children){const match=!query||String(card.dataset.search||"").includes(query);card.hidden=!match;if(match)visible++;}
 $("eye-count").textContent=visible+" visible record(s) on this page";
}
async function loadProgress(){
 const grid=$("eye-progress-grid"),status=$("eye-progress-status"),button=$("eye-progress-refresh");if(button.disabled)return;button.disabled=true;status.textContent="Checking actual research records…";
 try{const d=await readProgress();if(d.kind!=="research-aggregate")throw Error("Evidence unavailable");const sum=(list,key,value)=>Number(list.find(r=>r[key]===value)?.n||0);
 grid.replaceChildren();for(const [label,value] of [["Completed assignments",sum(d.runs,"status","complete")],["Failed assignments",sum(d.runs,"status","failed")],["Manual tool records",sum(d.tools,"provenance","manual")],["Other tool records",sum(d.tools,"provenance","other")],["Approved knowledge",sum(d.knowledge,"review_status","approved")],["Peer exchanges",d.lessons]]){const card=element("div","eye-progress-stat");card.append(element("strong","",value),element("small","",label));grid.append(card);}status.textContent=(d.enabled?"Collector enabled":"Collector paused")+" · "+time(d.as_of);
 }catch(e){grid.replaceChildren();status.textContent=e.message;}finally{button.disabled=false;}
}
$("eye-progress-refresh").addEventListener("click",loadProgress);
$("court-activate").addEventListener("click",async()=>{const button=$("court-activate"),runtime=$("court-runtime");if(button.disabled)return;button.disabled=true;button.textContent="Activating…";try{const mod=await import("/mad-court.mjs?v=20261127-fractured1");mod.mountCourt();runtime.hidden=false;button.textContent="Fractured Mind activated";$("court-status").textContent="Active only in this owner session. Start conversation manually; leaving the page pauses playback.";}catch(error){button.textContent="Activation failed · retry";$("court-status").textContent="Fractured Mind engine unavailable: "+error.message;button.disabled=false;}});
async function loadRoundtable(){
 const panel=$("eye-roundtable"),picker=$("eye-episode"),lines=$("eye-roundtable-lines"),notice=$("eye-roundtable-status");
 try{const d=await request(ROOT+"/roundtable");if(d.kind!=="authored-fiction"||!Array.isArray(d.episodes))throw Error("Editorial unavailable");
 picker.replaceChildren();for(const ep of d.episodes){const option=element("option","",ep.title);option.value=ep.id;picker.append(option);}
 function render(){const ep=d.episodes.find(x=>x.id===picker.value);lines.replaceChildren();if(!ep)return;for(const [name,division,body] of ep.turns){const row=element("article","eye-whisper");row.dataset.speaker=name.toLowerCase();const mark=element("span","eye-whisper-mark",name.slice(0,1));mark.setAttribute("aria-hidden","true");const copy=element("div","eye-whisper-copy");copy.append(element("h3","",name),element("small","",division),element("p","",body));row.append(mark,copy);lines.append(row);}notice.textContent="Authored fictional conversation · "+ep.date;}
 const prev=$("eye-episode-prev"),next=$("eye-episode-next"),copy=$("eye-episode-copy");function select(i){picker.selectedIndex=Math.max(0,Math.min(d.episodes.length-1,i));render();prev.disabled=picker.selectedIndex===0;next.disabled=picker.selectedIndex===d.episodes.length-1;}picker.addEventListener("change",()=>select(picker.selectedIndex));prev.addEventListener("click",()=>select(picker.selectedIndex-1));next.addEventListener("click",()=>select(picker.selectedIndex+1));copy.addEventListener("click",async()=>{const ep=d.episodes[picker.selectedIndex];try{await navigator.clipboard.writeText(ep.title+"\n\n"+ep.turns.map(t=>t[0]+": "+t[2]).join("\n\n"));notice.textContent="Copied authored fictional episode.";}catch{notice.textContent="Clipboard unavailable.";}});select(d.episodes.length-1);void loadProgress();
 }catch(e){notice.textContent=e.message;}
}

let alienReport=null,learningSelection=0;
async function loadLearning(){const panel=$("eye-learning"),out=$("eye-learning-status"),rows=$("eye-learning-rows"),refresh=$("eye-learning-refresh");if(refresh.disabled)return;refresh.disabled=true;learningSelection++;out.textContent="Reading recorded agent progress…";try{const d=await request(ROOT+"/tools/learning");if(d.kind!=="recorded-peer-evidence"||!Array.isArray(d.agents))throw Error("Learning evidence unavailable.");panel.hidden=false;rows.replaceChildren();for(const a of d.agents){const row=element("tr");row.dataset.search=[a.key,a.name,a.division].join(" ").toLowerCase();const cell=element("td"),button=element("button","eye-subtle",a.key+" · "+a.name);button.type="button";button.addEventListener("click",async()=>{const detail=$("eye-learning-detail"),selection=++learningSelection;detail.textContent="Loading curriculum…";try{const result=await request(ROOT+"/tools/learning/"+encodeURIComponent(a.key));if(selection!==learningSelection)return;detail.textContent=a.name+" · "+JSON.stringify({reviewedKnowledge:result.evidence,sharedReviewedKnowledge:result.sharedReviewed||[],softwareResearchReferences:result.softwareReferences||[],sharedScienceReferences:result.sharedScienceReferences||[],peerCurriculum:result.curriculum||null,latestPeerAssessment:result.peerAssessment||null,codingPractice:result.codingPractice||null,note:"Reference delivery only; pending tool metadata is not approved training data."},null,2);}catch(error){if(selection===learningSelection)detail.textContent=error.message;}});cell.append(button);row.append(cell);for(const v of [a.division,a.completed,a.failed,a.discoveries,a.learned,a.teachers,time(a.lastLesson)||"Never"])row.append(element("td","",v));rows.append(row);}applyLearningFilter();const trained=d.agents.filter(a=>a.learned>0).length;out.textContent=(d.enabled?"Collector enabled":"Collector disabled")+(d.masterPaused?" · Master pause active":"")+" · "+trained+"/"+d.agents.length+" agents have reviewed knowledge receipts. All registered agents can access shared reviewed references; individual receipts are historical delivery records, not proof of comprehension.";}catch(e){loaded.delete("fleet");out.textContent=e.message;}finally{refresh.disabled=false;}}
function applyLearningFilter(){const q=$("eye-learning-search").value.trim().toLowerCase();for(const row of $("eye-learning-rows").children)row.hidden=!!q&&!row.dataset.search.includes(q);}
$("eye-learning-search").addEventListener("input",applyLearningFilter);
$("eye-learning-refresh").addEventListener("click",loadLearning);
$("eye-tutor-form").addEventListener("submit",async e=>{e.preventDefault();const button=$("eye-tutor-run"),out=$("eye-tutor-result");button.disabled=true;out.textContent="Searching the original curriculum…";try{const r=await request(ROOT+"/tools/original-tutor",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question:$("eye-tutor-input").value})});out.textContent=r.answer?JSON.stringify(r,null,2):"Insufficient curriculum evidence. No answer invented.";}catch(error){out.textContent=error.message;}finally{button.disabled=false;}});
$("eye-local-model-form").addEventListener("submit",async e=>{e.preventDefault();const button=$("eye-local-model-run"),out=$("eye-local-model-result");button.disabled=true;out.textContent="Generating with original local weights…";try{const r=await request(ROOT+"/tools/local-model",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt:$("eye-local-model-input").value,seed:Number($("eye-local-model-seed").value),model:$("eye-local-model-version").value})});out.textContent=JSON.stringify(r,null,2);}catch(error){out.textContent=error.message;}finally{button.disabled=false;}});
$("eye-format-form").addEventListener("submit",async e=>{e.preventDefault();const button=$("eye-format-run"),out=$("eye-format-result");button.disabled=true;out.textContent="Running trained checkpoint…";try{const result=await request(ROOT+"/tools/format-classify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text:$("eye-format-input").value})});out.textContent=JSON.stringify(result,null,2);}catch(error){out.textContent=error.message;}finally{button.disabled=false;}});
async function loadTools(prefetched=null){
 const panel=$("eye-tool-review"),list=$("eye-tools-list"),notice=$("eye-tools-status");
 try{const data=prefetched||await request(ROOT+"/tools");toolData=data;ownerToolsReady=true;list.replaceChildren();notice.textContent=data.publication;
 const alien=data.tools.find(t=>t.id==="alien-eyes");$("eye-alien-panel").hidden=!alien||alien.decision==="scrapped";
 for(const tool of data.tools){
 const card=element("article","eye-result"),select=element("select",""),label=element("label","","Osiris availability"),save=element("button","eye-subtle","Save decision");
 for(const [value,name] of [["osiris","Authorized · Osiris only"],["scrapped","Disable / scrap tool"]]){const option=element("option","",name);option.value=value;select.append(option);}
 select.value=tool.decision;label.append(select);save.type="button";
 save.addEventListener("click",async()=>{const decision=select.value;if(decision===tool.decision)return;if(!confirm("Save "+decision+" review decision for "+tool.name+"? Access remains Osiris-only."))return;save.disabled=true;try{await request(ROOT+"/tools/"+encodeURIComponent(tool.id)+"/decision",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({decision})});alienReport=null;$("eye-alien-report").textContent="";$("eye-alien-export").disabled=true;await loadTools();}catch(e){notice.textContent=e.message;save.disabled=false;}});
 card.append(element("h3","",tool.name),element("p","",tool.description),element("p","",tool.decision==="scrapped"?"Disabled":tool.native?"Local operation available · upstream not installed":"Owner-only execution"),label,save);if(tool.native&&tool.decision!=="scrapped"){const launch=element("button","eye-subtle","Open "+tool.native.engine);launch.type="button";launch.addEventListener("click",()=>{$("eye-native-tool").value=tool.id;showNativeExample();$("eye-native-workbench").scrollIntoView({block:"start"});});card.append(launch);}if(tool.source){const source=element("a","","Upstream project");source.href=tool.source;source.rel="noopener noreferrer";source.target="_blank";const inspect=element("button","eye-subtle","Check upstream readiness"),out=element("pre","");inspect.type="button";inspect.disabled=tool.decision==="scrapped";inspect.addEventListener("click",async()=>{inspect.disabled=true;out.textContent="Checking upstream…";try{const result=await request(ROOT+"/tools/"+encodeURIComponent(tool.id)+"/inspect");out.textContent=JSON.stringify(result,null,2);}catch(e){out.textContent=e.message;}finally{inspect.disabled=false;}});const stage=element("button","eye-subtle","Stage repository for implementation");stage.type="button";stage.addEventListener("click",()=>{$("chaos-repo-stage-url").value=tool.source;$("chaos-dev-review-panel").scrollIntoView({block:"start"});$("chaos-repo-stage-create").focus();});if(tool.decision==="scrapped")stage.hidden=true;card.append(element("p","",String(tool.license||"Unverified")+" · "+String(tool.division||"")),source,inspect,stage,out);}list.append(card); }
 }catch(e){notice.textContent=e.message;}
}
$("eye-alien-form").addEventListener("submit",async e=>{e.preventDefault();const button=$("eye-alien-run"),status=$("eye-alien-status");if(button.disabled)return;button.disabled=true;alienReport=null;$("eye-alien-export").disabled=true;$("eye-alien-report").textContent="";status.textContent="Inspecting project, languages, license, release and manifest inventory…";try{const data=await request(ROOT+"/tools/alien-eyes/inspect?"+new URLSearchParams({repository:$("eye-alien-repo").value,detail:"full"}));alienReport=data.report;$("eye-alien-report").textContent=JSON.stringify(alienReport,null,2);$("eye-alien-export").disabled=false;status.textContent=data.cached?"Cached report · "+time(data.report.checkedAt)+" · live source unavailable.":"Inspection complete.";}catch(error){status.textContent=error.message;}finally{button.disabled=false;}});
$("eye-alien-catalog").addEventListener("click",async()=>{const button=$("eye-alien-catalog"),out=$("eye-alien-catalog-output");button.disabled=true;out.textContent="Reading scheduled reports…";try{const data=await request(ROOT+"/tools/alien-eyes/catalog");out.textContent=data.reports.length?JSON.stringify(data.reports,null,2):"No scheduled reports recorded yet.";}catch(e){out.textContent=e.message;}finally{button.disabled=false;}});
$("eye-alien-export").addEventListener("click",()=>{if(!alienReport)return;const url=URL.createObjectURL(new Blob([JSON.stringify(alienReport,null,2)],{type:"application/json"}));const link=element("a","");link.href=url;link.download="alien-eyes-project.json";link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});

const MESSAGE_API="https://api.ash-fall.com";
let messageConversations=[],messageSelection=0;
async function messageRequest(path){
 const response=await fetch(MESSAGE_API+path,{credentials:"include",cache:"no-store"});
 const data=await response.json().catch(()=>({}));
 if(!response.ok)throw Error(data.error||"Archive request failed ("+response.status+").");
 return data;
}
function renderMessageVolume(conversation,messages){
 const reader=$("eye-message-reader");reader.replaceChildren();
 const heading=element("h3","", "Conversation #"+conversation.id);
 const sub=element("p","eye-message-volume-meta",String(conversation.participants||"Participants not listed")+" · "+messages.length+" message(s)");
 reader.append(heading,sub);
 if(!messages.length){reader.append(element("p","","No matching messages in this volume."));return;}
 messages.sort((a,b)=>String(a.created_at||"").localeCompare(String(b.created_at||"")));
 for(const item of messages){
  const page=element("article","eye-message-page");
  const header=element("header","");header.append(element("strong","",item.sender_username||"Unknown sender"),element("time","",time(item.created_at)));
  page.append(header,element("p","",item.body||""));
  reader.append(page);
 }
}
async function loadMessageLibrary(){
 const status=$("eye-message-status"),shelves=$("eye-message-shelves"),picker=$("eye-message-conversation");
 const generation=++messageSelection;status.textContent="Opening private archive…";shelves.replaceChildren();
 try{
  const data=await messageRequest("/api/admin/conversations");
  if(generation!==messageSelection)return;
  messageConversations=Array.isArray(data.conversations)?data.conversations:[];
  const selected=picker.value;
  picker.replaceChildren();const all=element("option","","All conversations");all.value="0";picker.append(all);
  for(const item of messageConversations){const option=element("option","","#"+item.id+" · "+(item.participants||"Conversation"));option.value=String(item.id);picker.append(option);}
  picker.value=messageConversations.some(x=>String(x.id)===selected)?selected:"0";
  await loadMessageVolumes();
 }catch(error){status.textContent=error.message;const note=element("p","","The server refused or could not complete this owner-only archive request. No private content is shown.");shelves.append(note);}
}
async function loadMessageVolumes(){
 const status=$("eye-message-status"),shelves=$("eye-message-shelves"),reader=$("eye-message-reader");
 const generation=++messageSelection,cid=$("eye-message-conversation").value,query=$("eye-message-query").value.trim();
 status.textContent="Retrieving matching volumes…";shelves.replaceChildren();reader.replaceChildren(element("p","","Loading selected volume…"));
 try{
  const params=new URLSearchParams({limit:"500"});if(Number(cid)>0)params.set("conversation_id",cid);if(query)params.set("q",query);
  const data=await messageRequest("/api/admin/messages?"+params.toString());
  if(generation!==messageSelection)return;
  const messages=Array.isArray(data.messages)?data.messages:[];
  const grouped=new Map();
  for(const item of messages){const key=String(item.conversation_id);if(!grouped.has(key))grouped.set(key,[]);grouped.get(key).push(item);}
  const conversations=cid!=="0"?messageConversations.filter(x=>String(x.id)===cid):messageConversations.filter(x=>grouped.has(String(x.id)));
  for(const conversation of conversations){
   const items=grouped.get(String(conversation.id))||[];
   const button=element("button","eye-message-book");
   button.type="button";button.setAttribute("aria-pressed",String(String(conversation.id)===cid));
   button.append(element("strong","", "Volume "+conversation.id),element("span","",conversation.participants||"Private conversation"),element("small","",String(conversation.message_count||items.length)+" total · "+items.length+" matching"));
   button.addEventListener("click",()=>{$("eye-message-conversation").value=String(conversation.id);void loadMessageVolumes();});
   shelves.append(button);
  }
  if(!shelves.childElementCount)shelves.append(element("p","","No matching conversations found."));
  const selected=cid!=="0"?messageConversations.find(x=>String(x.id)===cid):conversations[0];
  if(selected)renderMessageVolume(selected,grouped.get(String(selected.id))||[]);
  else reader.replaceChildren(element("p","","Choose a conversation volume to read."));
  status.textContent=messages.length===500?"Showing up to 500 matching messages. Narrow the search to explore older passages.":messages.length+" message(s) across "+grouped.size+" conversation volume(s).";
 }catch(error){if(generation===messageSelection){status.textContent=error.message;reader.replaceChildren(element("p","","Archive contents unavailable."));}}
}
$("eye-message-search").addEventListener("submit",event=>{event.preventDefault();void loadMessageVolumes();});
$("eye-message-conversation").addEventListener("change",()=>void loadMessageVolumes());
$("eye-message-refresh").addEventListener("click",()=>void loadMessageLibrary());
async function browse(continued=false){
 const category=$("eye-category").value;
 const user=$("eye-user").value.trim();
 if(user&&(!Number.isSafeInteger(Number(user))||Number(user)<1)){message("Provide a positive member ID.");return}
 const offset=continued?next:0;
 const params=new URLSearchParams({category,limit:"20",offset:String(offset)});
 if(user)params.set("user_id",user);
 message("Reading "+category.replaceAll("_"," ")+"…");
 try{
   const data=await request(ROOT+"/browse?"+params);
   if(!continued)results.replaceChildren();
   for(const item of data.items||[])results.append(renderRecord(category,item));
   if(!results.childElementCount)results.append(element("p","", "No stored records found."));
   applyRecordSearch();
   next=offset+(data.items||[]).length;
   hasMore=data.has_more===true;
   $("eye-next").hidden=!hasMore;current={category,user};
   showingTrash=false;$("eye-count").textContent=next+" retained record(s) shown";
   message("GOD record browser ready.");
 }catch(e){message(e.message)}
}
async function trash(){
 showingTrash=true;results.replaceChildren();$("eye-next").hidden=true;message("Opening soft-deleted vault…");
 try{
   const data=await request("/api/god/trash");
   for(const entry of data.items||[]){
     const card=element("article","eye-result");
     const title=element("h3","",entry.category.replaceAll("_"," ")+" #"+entry.id);
     card.append(title,element("small","", "Owner: "+(entry.user_id||"Unknown")+" · Deleted: "+time(entry.deleted_at)));
     card.append(element("pre","",entry.label||"No description"));
     const controls=element("div","eye-toolbar");
     for(const [act,label] of [["restore","Restore"],["purge","Permanently purge"]]){
       const button=element("button","eye-subtle",label);button.type="button";
       button.addEventListener("click",async()=>{
         if(act==="purge"&&!confirm("PERMANENTLY DELETE this soft-deleted item? This cannot be undone, including its associated files."))return;
         button.disabled=true;
         try{
           const url="/api/god/trash/"+encodeURIComponent(entry.category)+"/"+encodeURIComponent(String(entry.id))+"/"+act;
           const params=entry.category==="moon_journal"||entry.category==="shadow_journal"?"?user_id="+encodeURIComponent(String(entry.user_id)):"";
           await post(url+params);message(act==="purge"?"Permanent deletion completed.":"Item restored.");await trash();
         }catch(e){message(e.message);button.disabled=false}
       });
       controls.append(button);
     }
     card.append(controls);results.append(card);
   }
   if(!results.childElementCount)results.append(element("p","", "No soft-deleted content found in indexed collections."));
   for(const card of results.children)card.dataset.search=card.textContent.toLowerCase();applyRecordSearch();
   $("eye-count").textContent=(data.items||[]).length+" soft-deleted item(s)";
   message("GOD recovery vault ready.");
 }catch(e){message(e.message)}
}
$("eye-record-search").addEventListener("input",applyRecordSearch);
$("eye-browse-form").addEventListener("submit",e=>{e.preventDefault();browse(false)});
$("eye-next").addEventListener("click",()=>{
 if(!showingTrash&&hasMore&&current){
   if(current.category===$("eye-category").value&&current.user===$("eye-user").value.trim())browse(true);
   else browse(false);
 }
});
$("eye-trash").addEventListener("click",trash);
const nativeExamples={
 "tree-sitter":{text:"export function square(x) { return x * x; }",help:"Parse JavaScript modules with Acorn; inspect actual syntax nodes."},
 "pyright":{text:JSON.stringify({fields:["x"],source:"def solve(x):\n    return x * x"},null,2),help:"Analyze restricted numeric Python syntax; supply fields and source as JSON."},
 "tokenizers":{text:"Chaos Core: compile, test, verify. 𓂀",help:"Encode and decode with the original BPE checkpoint."},
 "llama-cpp":{text:JSON.stringify({prompt:"what is a compiler",model:"chaos-core-003",seed:66},null,2),help:"Run an experimental original model, not llama.cpp or general chat."},
 "lm-evaluation-harness":{text:'{"index":0}',help:"Run one of 100 original benchmark cases with oracle checks."},
 "wasmtime":{text:"0061736d01000000",help:"Validate a hexadecimal WebAssembly module without instantiation."}
};
function showNativeExample(){const item=nativeExamples[$("eye-native-tool").value];if(!item)return;$("eye-native-input").value=item.text;$("eye-native-help").textContent=item.help;}
$("eye-native-tool").addEventListener("change",showNativeExample);$("eye-native-example").addEventListener("click",showNativeExample);
$("eye-native-form").addEventListener("submit",async e=>{e.preventDefault();const b=$("eye-native-run"),out=$("eye-native-result");b.disabled=true;out.textContent="Running local operation…";try{out.textContent=JSON.stringify(await request(ROOT+"/tools/native",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:$("eye-native-tool").value,input:$("eye-native-input").value})}),null,2);}catch(err){out.textContent=err.message;}finally{b.disabled=false;}});
showNativeExample();
async function loadSecurityEvents(){
 const status=$("eye-security-status"),list=$("eye-security-events"),button=$("eye-security-refresh");
 if(button.disabled)return;
 button.disabled=true;status.textContent="Loading owner-only security events…";
 try{
  const data=await request("/api/security/events?limit=50"),events=Array.isArray(data.events)?data.events:[];
  list.replaceChildren();
  if(!events.length){status.textContent="No security events recorded yet. Monitoring begins with the deployed Worker release.";return;}
  for(const item of events){
   const card=element("article","eye-result"),head=element("header");
   head.append(element("span","",String(item.event_type||"event").toUpperCase()+" · "+String(item.outcome||"unknown")));
   head.append(element("time","",time(item.created_at)));
   card.append(head,element("h3","",String(item.request_path||"—")));
   card.append(element("p","eye-record-byline","Account ID: "+(item.actor_id??"unauthenticated")+" · Source IP: "+(item.source_ip||"not supplied")));
   if(item.user_agent)card.append(element("p","eye-record-summary","User-Agent: "+item.user_agent));
   let details=item.details||"{}",parsedDetails={};try{parsedDetails=JSON.parse(details);details=JSON.stringify(parsedDetails,null,2)}catch{}
   const connection=parsedDetails.connection||{},ray=String(connection.cloudflare_ray_id||""),edgePop=ray.includes("-")?ray.slice(ray.lastIndexOf("-")+1):"not supplied";
   card.append(element("p","eye-record-summary","Method: "+String(connection.http_method||"unknown")+" · IP-derived country hint: "+String(connection.ip_country_hint||"unknown")+" · Cloudflare edge POP: "+edgePop+" (edge location, not user location)"));
   const pre=element("pre","");pre.textContent=details;card.append(pre);
   const digest=element("small","", "SHA-256 event digest: "+String(item.event_hash||"unavailable"));card.append(digest);
   list.append(card);
  }
  status.textContent=events.length+" recent security event(s) · append-only ledger · policy acknowledgements include version and timestamp; device location is available only to a feature after its separate browser/device permission." ;
 }catch(error){status.textContent="Security ledger unavailable: "+error.message;}
 finally{button.disabled=false;}
}
$("eye-security-refresh").addEventListener("click",()=>void loadSecurityEvents());
async function loadOverview(){const out=$("eye-overview-health"),grid=$("eye-overview-metrics"),b=$("eye-overview-refresh");if(b.disabled)return;b.disabled=true;void loadSecurityEvents();out.textContent="Reading research health…";try{const d=await readProgress();if(d.kind!=="research-aggregate")throw Error("Evidence unavailable");const find=(rows,key,value)=>Number(rows.find(r=>r[key]===value)?.n||0),done=find(d.runs,"status","complete"),failed=find(d.runs,"status","failed");grid.replaceChildren();for(const [label,value] of [["Research completed (24h)",find(d.recent||[],"status","complete")],["Research failed (24h)",find(d.recent||[],"status","failed")],["Lifetime completion",done+failed?Math.round(done*100/(done+failed))+"%":"No runs"],["Verified coding specialists",d.verifiedSpecialists??"Unavailable"],["Verified coding exchanges",d.peerExchanges??"Unavailable"],["Reviewed evidence",find(d.knowledge,"review_status","approved")],["Peer lessons",d.lessons],["Research status",d.enabled?"Enabled":"Paused"]]){const cell=element("div","eye-progress-stat");cell.append(element("strong","",value),element("small","",label));grid.append(cell);}out.textContent="Recorded research · "+time(d.as_of);}catch(e){loaded.delete("overview");out.textContent=e.message;}finally{b.disabled=false;}}
$("eye-overview-refresh").addEventListener("click",loadOverview);
async function loadModels(){const picker=$("eye-local-model-version");try{const catalog=await request(ROOT+"/tools/local-model"),prior=picker.value;picker.replaceChildren();for(const m of catalog.models||[]){const option=element("option","",m.title+" · "+m.parameters.toLocaleString()+" parameters · experimental");option.value=m.id;picker.append(option);}if([...picker.options].some(x=>x.value===prior))picker.value=prior;else if(catalog.recommendedCandidate)picker.value=catalog.recommendedCandidate;}catch(e){loaded.delete("models");$("eye-local-model-result").textContent="Model catalog unavailable: "+e.message;}}
const fistPermissions={canGod:false,canApprove:false};
const fistApi=(path,method="GET",payload)=>request("/api/god/chaos"+path,method==="GET"?{}:{method,headers:{"Content-Type":"application/json"},body:JSON.stringify(payload||{})});
const fist=window.KnightfallFistOfChaos.mount({api:fistApi,state:fistPermissions,showRoster:false,ownerApi:path=>request(ROOT+path),onMutation:loadLearning});
let fistPending=null,masterPaused=null,lastFistCheck=0;
function paintFistControl(){const b=$("eye-fist-control");b.disabled=masterPaused===null||!fistPermissions.canGod;b.textContent=masterPaused===null?"Master execution control unavailable":masterPaused?"Resume all agent execution":"Pause all agent execution";$("eye-fist-control-status").textContent=masterPaused===null?"Master lock not verified.":masterPaused?"Master lock active.":"Master lock inactive.";}
function renderFistTools(){const list=$("eye-fist-tools");list.replaceChildren();for(const t of toolData?.tools||[]){const row=element("article","eye-result");row.append(element("strong","",t.name),element("p","",t.decision==="scrapped"?"Disabled":t.native?"Native operation available · upstream not installed":t.execution||"Review required"));const b=element("button","eye-subtle","Open integration workbench");b.type="button";b.addEventListener("click",()=>void openView("upstream"));row.append(b);list.append(row);}}
function loadFist(){if(fistPending)return fistPending;fistPending=(async()=>{const button=$("eye-fist-refresh");button.disabled=true;renderFistTools();try{const d=await fistApi("/status");fistPermissions.canGod=d.permissions?.can_control===true;fistPermissions.canApprove=d.permissions?.can_approve===true;masterPaused=d.schema_ready===true&&fistPermissions.canGod?d.execution_paused===true:null;for(const b of document.querySelectorAll("[data-fist-owner]"))b.hidden=!fistPermissions.canGod;paintFistControl();lastFistCheck=Date.now();await Promise.all([fist.refresh(),loadLearning()]);}catch(e){loaded.delete("fleet");fistPermissions.canGod=false;fistPermissions.canApprove=false;masterPaused=null;for(const b of document.querySelectorAll("[data-fist-owner]"))b.hidden=true;paintFistControl();$("knowledge-status").textContent=e.message;}finally{button.disabled=false;}})().finally(()=>{fistPending=null;});return fistPending;}
$("eye-fist-refresh").addEventListener("click",()=>void loadFist());
$("eye-fist-control").addEventListener("click",async()=>{if(!verifiedOwner||!fistPermissions.canGod||masterPaused===null)return;const target=!masterPaused;if(!confirm(target?"Pause all Eye of Chaos agent execution?":"Resume all Eye of Chaos agent execution?"))return;const b=$("eye-fist-control");b.disabled=true;try{const result=await fistApi("/control","POST",{paused:target});masterPaused=result.paused;paintFistControl();await fist.refresh();await loadLearning();}catch(e){$("eye-fist-control-status").textContent=e.message;b.disabled=false;}});
$("eye-fist-council").addEventListener("submit",async e=>{e.preventDefault();if(!verifiedOwner)return;const b=e.target.querySelector("button"),out=$("eye-fist-answer");if(b.disabled)return;b.disabled=true;out.textContent="Consulting recorded evidence and local engines…";try{const result=await request(ROOT+"/tools/council",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question:$("eye-fist-question").value})});out.textContent=JSON.stringify(result,null,2);}catch(error){out.textContent=error.message;}finally{b.disabled=false;}});
$("eye-fist-coverage").addEventListener("click",async()=>{if(!verifiedOwner)return;const b=$("eye-fist-coverage"),out=$("eye-fist-coverage-output");b.disabled=true;out.textContent="Reading verified coding records…";try{const result=await request(ROOT+"/tools/coding-knowledge");out.textContent=JSON.stringify(result,null,2);}catch(e){out.textContent=e.message;}finally{b.disabled=false;}});
let mindGeneration=0,mindOffset=0,mindPageQuery="";
async function loadMind(next=false){
 if(!verifiedOwner)return;
 const generation=++mindGeneration,category=$("mind-category").value,query=$("mind-query").value.trim(),out=$("mind-status"),list=$("mind-results"),more=$("mind-next");
 const pageKey=category+"\n"+query;if(!next||pageKey!==mindPageQuery)mindOffset=0;mindPageQuery=pageKey;more.hidden=true;
 out.textContent="Reading research catalog…";list.replaceChildren();
 try{
 const d=await request(ROOT+"/tools/mind-of-madness?"+new URLSearchParams({category,q:query,offset:String(mindOffset)}));
 if(generation!==mindGeneration)return;
 for(const item of d.items||[]){
 const card=element("article","eye-result");card.append(element("small","",item.category+" · "+(item.type||item.source||"Public catalog")),element("h3","",item.title),element("p","",item.description||item.note||""),element("small","",item.source||""));
 const scope=category==="military-live"?(item.source==="internet-archive"?"military-archive":"military-curated"):"research",filePath=ROOT+"/tools/mind-file/"+scope+"/"+encodeURIComponent(item.id);
 const note=element("button","eye-subtle","Download local research note");note.type="button";
 const saveBlob=(blob,name)=>{const href=URL.createObjectURL(blob),a=element("a");a.href=href;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),30000);};
 note.addEventListener("click",()=>{const fields=[item.title,"LOCAL RESEARCH NOTE — not the original publication",item.description||item.note||"",...["category","source","publisher","publicationId","publicationDate","edition","documentType","checkedOn","revision","license","licenseBlob","rights","url"].flatMap(k=>item[k]?[k+": "+item[k]]:[])];saveBlob(new Blob([fields.join("\n\n")],{type:"text/plain;charset=utf-8"}),item.id+".txt");});card.append(note);
 const local=element("button","eye-subtle","Open stored original PDF");local.type="button";const fileStatus=element("p","","Original availability not checked.");fileStatus.setAttribute("role","status");
 local.addEventListener("click",async()=>{local.disabled=true;try{const r=await fetch(API+filePath,{credentials:"include",cache:"no-store"});if(!r.ok){const d=await r.json().catch(()=>({}));throw Error(d.error||"Local file unavailable");}if(!/^application\/pdf(?:;|$)/i.test(r.headers.get("content-type")||""))throw Error("Invalid local file response");saveBlob(await r.blob(),item.id+".pdf");fileStatus.textContent="Stored PDF retrieved from private archive.";}catch(e){fileStatus.textContent=e.message;}finally{local.disabled=false;}});
 const upload=element("input");upload.type="file";upload.accept="application/pdf,.pdf";upload.setAttribute("aria-label","Import original PDF for "+item.title);const add=element("button","eye-subtle","Store original PDF");add.type="button";
 add.addEventListener("click",async()=>{const file=upload.files?.[0];if(!file){fileStatus.textContent="Choose a PDF you have permission to store.";return;}if(file.size>10*1024*1024){fileStatus.textContent="PDF exceeds 10 MiB.";return;}if(!confirm("Store this original privately? Confirm you have permission to retain this copy."))return;add.disabled=true;try{const d=await request(filePath,{method:"POST",headers:{"Content-Type":"application/pdf"},body:file});fileStatus.textContent="Original stored privately · "+d.size+" bytes";upload.value="";}catch(e){fileStatus.textContent=e.message;}finally{add.disabled=false;}});
 if(category!=="AI Live Papers"&&item.type!=="Discovery directory"&&item.type!=="Source review candidate"&&item.type!=="Research index"&&item.type!=="News index"&&item.type!=="Model discovery"&&item.type!=="Evaluation research")card.append(local,upload,add,fileStatus);
 try{const u=new URL(item.url);if(u.protocol==="https:"){const detail=element("details"),summary=element("summary","","Original source / provenance"),a=element("a","",item.type==="Discovery directory"?"Open official directory":"Publisher reference");a.href=u.href;a.target="_blank";a.rel="noopener noreferrer";detail.append(summary,a);card.append(detail);}}catch{}
 list.append(card);
 }
 out.textContent=(d.items||[]).length+" references shown · "+d.mode;
 if(!list.childElementCount)list.append(element("p","","No matching references."));
 more.hidden=!d.hasMore;mindOffset+=20;
 }catch(e){if(generation===mindGeneration){out.textContent=e.message;loaded.delete("mind");}}
}
$("mind-search").addEventListener("submit",e=>{e.preventDefault();void loadMind();});
$("mind-category").addEventListener("change",()=>void loadMind());
$("mind-serial-tab").addEventListener("click",()=>{$("mind-category").value="Serial Killer Archive";$("mind-query").value="";void loadMind();});
$("mind-next").addEventListener("click",()=>void loadMind(true));
const privateViews=new Set(["forge","models","art","fleet","upstream"]),viewTitles={forge:"Independent Forge",models:"AI laboratory",art:"Art studio",fleet:"Fist of Chaos",upstream:"Integration workbench",messages:"Message Archive"};
async function openView(view,{hash=true}={}){
 if(!["overview","court","records","messages","mind",...privateViews].includes(view)||(privateViews.has(view)&&!ownerToolsReady)||(["mind","messages","records"].includes(view)&&!verifiedOwner))view="overview";
 if(activeView==="court"&&view!=="court"&&$("court-play").getAttribute("aria-pressed")==="true")$("court-play").click();
 activeView=view;$("eye-overview").hidden=view!=="overview";$("eye-roundtable").hidden=view!=="court";$("eye-mind").hidden=view!=="mind";$("eye-workspace").hidden=view!=="records";$("eye-message-library").hidden=view!=="messages";$("eye-tool-review").hidden=!privateViews.has(view);
 for(const group of document.querySelectorAll("[data-eye-group]"))group.hidden=group.dataset.eyeGroup!==view;
 for(const button of $("eye-command-nav").querySelectorAll("[data-eye-view]")){if(button.dataset.eyeView===view)button.setAttribute("aria-current","page");else button.removeAttribute("aria-current");}
 if(viewTitles[view])$("eye-tool-title").textContent=viewTitles[view];if(hash)history.replaceState(null,"","#"+view);
 if(loaded.has(view)){if(view==="upstream")document.dispatchEvent(new Event("knightfall:private-development-open"));if(view==="fleet"){renderFistTools();if(Date.now()-lastFistCheck>60000)await loadFist();}return;}loaded.add(view);
 if(view==="overview")await loadOverview();else if(view==="messages")await loadMessageLibrary();else if(view==="mind")await loadMind();else if(view==="court")await loadRoundtable();else if(view==="upstream"){await loadTools(toolData);document.dispatchEvent(new Event("knightfall:private-development-open"));}else if(view==="fleet"){$("eye-learning").hidden=false;await loadFist();}else if(view==="models")await loadModels();else if(view==="art")await refreshArtwork();else if(view==="forge")await refreshForgeFiles();
}
document.addEventListener("click",e=>{const b=e.target.closest("button[data-eye-view]");if(b&&!$("eye-command-nav").hidden)void openView(b.dataset.eyeView);});
(async()=>{try{const data=await request(ROOT+"/status");if(!data.god)throw Error("GOD access required.");verifiedOwner=true;const picker=$("eye-category");for(const item of data.datasets||[]){const option=element("option","",item.label);option.value=item.id;picker.append(option);}
 try{toolData=await request(ROOT+"/tools");ownerToolsReady=Array.isArray(toolData.tools);if(!ownerToolsReady)throw Error("Owner tools unavailable.");}catch(e){ownerToolsReady=false;$("eye-tools-status").textContent=e.message;}
 $("eye-command-nav").hidden=false;$("eye-command-links").hidden=!ownerToolsReady;
 for(const b of document.querySelectorAll("[data-eye-owner]"))b.hidden=!ownerToolsReady;
 for(const b of document.querySelectorAll("[data-eye-verified-owner]"))b.hidden=!verifiedOwner;
 message(ownerToolsReady?"Osiris access confirmed.":"GOD access confirmed · owner tools unavailable.");
 const aliases={"eye-tool-review":"upstream","eye-roundtable":"court","eye-workspace":"records"},target=location.hash.slice(1);await openView(aliases[target]||target||"overview",{hash:false});
}catch(e){$("eye-denied").hidden=false;message(e.message);}})();
async function verifiedForgeBytes(file){
 const r=await fetch(API+ROOT+"/tools/forge-download/"+encodeURIComponent(file.id),{credentials:"include",cache:"no-store"});
 if(!r.ok)throw Error("Download failed ("+r.status+").");
 const bytes=await r.arrayBuffer();
 if(file.sha256){const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join("");if(hash!==file.sha256)throw Error("Download checksum mismatch.");}
 return bytes;
}
function downloadImageBlob(blob,name){const url=URL.createObjectURL(blob),a=element("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}
function imagePreview(target,blob,name,{png=false}={}){
 const previous=target.dataset.previewUrl;if(previous)URL.revokeObjectURL(previous);
 target.replaceChildren();const url=URL.createObjectURL(blob);target.dataset.previewUrl=url;
 const img=element("img");img.alt="Generated Miss Chaos artwork";img.style.maxWidth="100%";img.style.maxHeight="560px";img.src=url;target.append(img);
 const save=element("button","eye-subtle","Download "+name);save.type="button";save.addEventListener("click",()=>downloadImageBlob(blob,name));target.append(save);
 if(png){const button=element("button","eye-subtle","Export PNG");button.type="button";button.addEventListener("click",()=>{try{if(!img.complete||!img.naturalWidth)throw Error("Preview is not ready.");const canvas=document.createElement("canvas");canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;canvas.getContext("2d").drawImage(img,0,0);canvas.toBlob(b=>{if(b)downloadImageBlob(b,name.replace(/\.svg$/,".png"));else $("eye-forge-result").textContent="PNG encoding failed.";},"image/png");}catch(e){$("eye-forge-result").textContent=e.message;}});target.append(button);}
}
async function previewVector(file){const bytes=await verifiedForgeBytes(file);imagePreview($("eye-vector-preview"),new Blob([bytes],{type:"image/svg+xml"}),file.filename,{png:true});}
async function downloadForgeFile(file){
 const r=await fetch(API+ROOT+"/tools/forge-download/"+encodeURIComponent(file.id),{credentials:"include",cache:"no-store"});
 if(!r.ok)throw Error("Download failed ("+r.status+").");
 const blob=await r.blob();const bytes=await blob.arrayBuffer();
 if(file.sha256){const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join("");if(hash!==file.sha256)throw Error("Download checksum mismatch.");}
 const url=URL.createObjectURL(blob),a=element("a");a.href=url;a.download=file.filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
async function refreshForgeFiles(){
 const out=$("eye-forge-files"),status=$("eye-forge-files-status"),button=$("eye-forge-refresh");if(button.disabled)return;button.disabled=true;status.textContent="Reading private downloads…";
 try{const r=await request(ROOT+"/tools/forge");out.replaceChildren();for(const file of r.artifacts||[]){
 if(!/^[a-f0-9-]{36}$/.test(file.id))continue;
 const row=element("article","eye-result"),download=element("button","eye-subtle","Download"),del=element("button","eye-subtle","Delete");
 const type=file.filename.endsWith(".html")?"Offline browser applet":file.filename.endsWith(".wasm")?"WebAssembly executable module":file.filename.endsWith(".mjs")?"Reusable JavaScript ES module":file.filename.endsWith(".svg")?"Independent vector artwork":file.filename.endsWith(".zip")?"Complete source project (ZIP)":"Portable bytecode / report";
 row.append(element("strong","",file.filename),element("p","",type+" · "+file.byte_count+" bytes · Expires "+time(file.expires_at)),element("small","","SHA-256: "+file.sha256));
 download.type=del.type="button";download.addEventListener("click",async()=>{download.disabled=true;try{await downloadForgeFile(file);}catch(e){$("eye-forge-result").textContent=e.message;}finally{download.disabled=false;}});
 del.addEventListener("click",async()=>{if(!confirm("Delete this download?"))return;try{await request(ROOT+"/tools/forge-download/"+file.id,{method:"DELETE"});await refreshForgeFiles();}catch(e){$("eye-forge-result").textContent=e.message;}});
 row.append(download,del);if(file.filename.endsWith(".svg")){const preview=element("button","eye-subtle","Preview / PNG");preview.type="button";preview.addEventListener("click",()=>previewVector(file).catch(e=>{$("eye-forge-result").textContent=e.message;}));row.append(preview);}out.append(row);
 }status.textContent=out.children.length?out.children.length+" active downloads.":"No active artifacts.";}catch(e){loaded.delete("forge");status.textContent=e.message;}finally{button.disabled=false;}
}
const forgePicker=$("eye-forge-tool"),forgeInput=$("eye-forge-input"),forgeFile=$("eye-forge-file");
const forgeGroups=["Applets & projects","Compilers & modules","Analysis & recovery","Data & synthesis","Artwork & references"];
function categoryFor(label){
 if(/\b(reference|image generator)\b/i.test(label))return forgeGroups[4];
 if(/^(inspect|decompile|analyze|recover)\b/i.test(label))return forgeGroups[2];
 if(/\b(synthesize|compose|record-table|typed data|data bytecode|data program|readable source)\b/i.test(label))return forgeGroups[3];
 if(/\b(applet|project|browser app|application|build named tool)\b/i.test(label))return forgeGroups[0];
 return forgeGroups[1];
}
const forgeOptions=[...forgePicker.options].map((opt,index)=>{opt.value="forge-"+index;return {id:opt.value,label:opt.textContent,category:categoryFor(opt.textContent),option:opt.cloneNode(true),search:[opt.textContent,opt.dataset.description,opt.dataset.example].join(" ").toLowerCase()};});
let activeForge=forgeOptions[0],fileRevision=0;
function filterForge(){
 const q=$("eye-forge-search").value.trim().toLowerCase(),category=$("eye-forge-category").value;
 const matches=forgeOptions.filter(x=>(!category||x.category===category)&&(!q||x.search.includes(q)));
 forgePicker.replaceChildren();
 const placeholder=element("option","","Choose a matching tool");placeholder.value="";placeholder.disabled=true;forgePicker.append(placeholder);
 for(const name of forgeGroups){const items=matches.filter(x=>x.category===name);if(!items.length)continue;const group=element("optgroup");group.label=name;for(const item of items)group.append(item.option.cloneNode(true));forgePicker.append(group);}
 forgePicker.value=matches.some(x=>x.id===activeForge?.id)?activeForge.id:"";
 $("eye-forge-count").textContent=matches.length+" of "+forgeOptions.length+" tools · filters do not change your current command.";
}
function showForgeTool(){
 const chosen=forgeOptions.find(x=>x.id===forgePicker.value);if(!chosen)return;
 activeForge=chosen;fileRevision++;$("eye-forge-description").textContent=chosen.option.dataset.description||"";
 $("eye-forge-active").textContent="Active command: "+chosen.label;forgeInput.value=chosen.option.dataset.example||"";forgeFile.value="";forgeFile.disabled=!chosen.option.dataset.prefix;
}
forgePicker.addEventListener("change",()=>{const previous=activeForge;if(previous&&forgeInput.value!==previous.option.dataset.example&&!confirm("Replace your edited command with the selected tool's example?")){forgePicker.value=[...forgePicker.options].some(x=>x.value===previous.id)?previous.id:"";return;}$("knowledge-action-form").addEventListener("submit",async event=>{
 event.preventDefault();
 const button=$("knowledge-action-submit"),status=$("knowledge-action-status");
 const query=$("knowledge-action-query").value.trim(),target=$("knowledge-action-target").value;
 if(query.length<12){status.textContent="Write a concrete objective of at least 12 characters.";return;}
 button.disabled=true;status.textContent="Gathering evidence and preparing a complete candidate in an isolated review path…";
 try{
  const result=await request(ROOT+"/tools/knowledge/action",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({query,target})});
  const proposal=result.proposal;
  if(!proposal||proposal.status!=="pending"||proposal.approved||proposal.integrated||proposal.deployed)throw Error("The proposal receipt did not meet the pending-only contract.");
  status.textContent="Pending proposal "+proposal.id+" · "+proposal.path+" · "+proposal.evidence_items+" evidence items · "+proposal.syntax_status+". Next: inspect the full diff in Eye of Chaos → Approval Queue. Nothing was approved, committed or deployed.";
 }catch(error){status.textContent=error.message;}
 finally{button.disabled=false;}
});
showForgeTool();});
$("eye-forge-search").addEventListener("input",filterForge);$("eye-forge-category").addEventListener("change",filterForge);
$("eye-forge-example").addEventListener("click",()=>{if(activeForge){forgePicker.value=activeForge.id;if(forgePicker.value)showForgeTool();else{fileRevision++;forgeInput.value=activeForge.option.dataset.example||"";forgeFile.value="";}}});
filterForge();
forgeFile.addEventListener("change",async()=>{try{
 const file=forgeFile.files[0];if(!file)return;if(file.size>32768)throw Error("File exceeds 32 KiB.");
 const token=++fileRevision,prefix=activeForge?.option.dataset.prefix;if(!prefix)throw Error("Select a decompiler or source analyzer first.");
 const originalCommand=forgeInput.value;
 const data=/^(?:Decompile (?:wasm|function):|Inspect project:)/i.test(prefix)?Array.from(new Uint8Array(await file.arrayBuffer()),b=>b.toString(16).padStart(2,"0")).join(""):await file.text();
 if(token!==fileRevision||forgeInput.value!==originalCommand)return;
 if(prefix.length+data.length>65536)throw Error("Encoded command exceeds size limit.");
 forgeInput.value=prefix+data;$("eye-forge-result").textContent="Loaded file locally. Run Forge to analyze it.";
 }catch(e){$("eye-forge-result").textContent=e.message;}});
$("eye-forge-refresh").addEventListener("click",refreshForgeFiles);
$("eye-forge-form").addEventListener("submit",async e=>{
 e.preventDefault();const btn=$("eye-forge-run"),out=$("eye-forge-result");btn.disabled=true;out.textContent="Running independent Forge…";$("eye-forge-latest").replaceChildren();
 try{const r=await request(ROOT+"/tools/forge",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question:forgeInput.value})});out.textContent=r.answer;
 if(r.artifact){const btn=element("button","eye-subtle","Download "+r.artifact.filename);btn.type="button";btn.addEventListener("click",async()=>{btn.disabled=true;try{await downloadForgeFile(r.artifact);}catch(error){out.textContent=error.message;}finally{btn.disabled=false;}});$("eye-forge-latest").append(btn);}
 if(r.artifact?.filename?.endsWith(".svg"))await previewVector(r.artifact);
 if(r.artifact)await refreshForgeFiles();}catch(error){out.textContent=error.message;}finally{btn.disabled=false;}
});
async function previewArchivedArtwork(item,target=$("eye-artwork-preview")){
 const r=await fetch(API+ROOT+"/tools/artwork/"+encodeURIComponent(item.id),{credentials:"include",cache:"no-store"});if(!r.ok)throw Error("Artwork unavailable ("+r.status+").");
 const bytes=await r.arrayBuffer(),hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join("");
 if(hash!==item.sha256||bytes.byteLength!==item.byte_count)throw Error("Artwork integrity check failed.");
 if(!["image/jpeg","image/svg+xml"].includes(item.mime))throw Error("Unsupported artwork format.");
 imagePreview(target,new Blob([bytes],{type:item.mime}),item.filename,{png:item.mime==="image/svg+xml"});
}
function restoreArtworkSettings(item){
 const s=item.settings||{};
 if(item.mime==="image/svg+xml"){
 for(const [field,key] of [["motif","motif"],["palette","palette"],["width","width"],["height","height"],["seed","seed"],["label","title"]])if(s[key]!==undefined)$("eye-vector-"+field).value=String(s[key]);
 $("eye-vector-status").textContent="Settings restored. Generate to create another original.";
 }else if(typeof s.prompt==="string"){
 $("eye-neural-prompt").value=s.prompt;$("eye-neural-confirm").checked=false;$("eye-neural-status").textContent="Prompt restored. Confirm a new hosted request to generate again.";
 }
}
let artworkVersion=0;
async function refreshArtwork(){
 const version=++artworkVersion,list=$("eye-artwork-list"),status=$("eye-artwork-status"),button=$("eye-artwork-refresh");button.disabled=true;status.textContent="Loading private artwork history…";
 try{const data=await request(ROOT+"/tools/artwork"),items=data.artworks||[];
 if(version!==artworkVersion)return;
 list.replaceChildren();
 status.textContent=items.length+" / "+data.limit+" originals · "+(items.reduce((sum,a)=>sum+a.byte_count,0)/1048576).toFixed(2)+" MiB used";
 for(const item of items){
 if(!/^[a-f0-9-]{36}$/.test(item.id))continue;
 const row=element("article","eye-result");row.append(element("strong","",item.title||item.filename),element("p","",item.engine+" · "+time(item.created_at)+" · "+item.state),element("small","","SHA-256: "+item.sha256));
 if(item.state==="ready"){const view=element("button","eye-subtle","Preview / download");view.type="button";view.addEventListener("click",async()=>{view.disabled=true;try{await previewArchivedArtwork(item);}catch(e){status.textContent=e.message;}finally{view.disabled=false;}});const reuse=element("button","eye-subtle","Reuse settings");reuse.type="button";reuse.addEventListener("click",()=>restoreArtworkSettings(item));row.append(view,reuse);}
 const del=element("button","eye-subtle","Delete original");del.type="button";del.addEventListener("click",async()=>{if(!confirm("Permanently delete this private artwork?"))return;del.disabled=true;try{await request(ROOT+"/tools/artwork/"+encodeURIComponent(item.id),{method:"DELETE"});const preview=$("eye-artwork-preview");if(preview.dataset.previewUrl)URL.revokeObjectURL(preview.dataset.previewUrl);preview.replaceChildren();await refreshArtwork();}catch(e){status.textContent=e.message;del.disabled=false;}});row.append(del);list.append(row);
 }if(!items.length)list.textContent="No archived originals yet.";
 }catch(e){if(version===artworkVersion){loaded.delete("art");status.textContent=e.message;}}finally{if(version===artworkVersion)button.disabled=false;}
}
$("eye-artwork-refresh").addEventListener("click",refreshArtwork);
$("eye-vector-width").value="768";$("eye-vector-height").value="768";
$("eye-vector-random").addEventListener("click",()=>{$("eye-vector-seed").value=String(crypto.getRandomValues(new Uint32Array(1))[0]);});
$("eye-vector-form").addEventListener("submit",async e=>{
 e.preventDefault();const btn=$("eye-vector-run"),status=$("eye-vector-status");btn.disabled=true;status.textContent="Composing artwork…";
 try{const spec={motif:$("eye-vector-motif").value,palette:$("eye-vector-palette").value,width:Number($("eye-vector-width").value),height:Number($("eye-vector-height").value),seed:Number($("eye-vector-seed").value),title:$("eye-vector-label").value};
 if($("eye-vector-archive").checked){const r=await request(ROOT+"/tools/artwork/vector",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(spec)});if(!r.artwork)throw Error("Artwork missing.");await previewArchivedArtwork(r.artwork,$("eye-vector-preview"));status.textContent="Created "+spec.width+" × "+spec.height+" artwork · seed "+spec.seed+" · saved in private archive.";await refreshArtwork();}
 else{const r=await request(ROOT+"/tools/forge",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question:"Image vector: "+JSON.stringify(spec)})});if(!r.artifact)throw Error("Image artifact missing.");await previewVector(r.artifact);status.textContent="Created "+spec.width+" × "+spec.height+" artwork · seed "+spec.seed+" · saved privately for seven days.";await refreshForgeFiles();}
 }catch(error){status.textContent=error.message;}finally{btn.disabled=false;}
});
$("eye-neural-form").addEventListener("submit",async e=>{
 e.preventDefault();const btn=$("eye-neural-run"),status=$("eye-neural-status"),confirmBox=$("eye-neural-confirm");if(!confirmBox.checked)return;
 btn.disabled=true;status.textContent="Generating with hosted model…";confirmBox.checked=false;
 try{const r=await request(ROOT+"/tools/image-neural",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt:$("eye-neural-prompt").value,confirmProvider:true,archive:$("eye-neural-archive").checked})});
 if(r.mime!=="image/jpeg"||typeof r.image!=="string"||r.image.length>5600000)throw Error("Invalid image response.");
 const bytes=Uint8Array.from(atob(r.image),c=>c.charCodeAt(0));imagePreview($("eye-neural-preview"),new Blob([bytes],{type:"image/jpeg"}),"miss-chaos-neural.jpg");status.textContent="Generated by "+r.engine+" · "+r.attemptsToday+"/"+r.dailyLimit+" attempts today. "+(r.archiveError||r.notice);if(r.archived)await refreshArtwork();
 }catch(error){status.textContent=error.message;}finally{btn.disabled=false;}
});
showForgeTool();
})();
