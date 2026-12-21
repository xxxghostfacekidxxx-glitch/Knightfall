(()=>{'use strict';
const API='https://api.ash-fall.com/api/ai-handoff';
const $=id=>document.getElementById(id);
const state={role:null,partner:null,tasks:[],notes:[],activity:[],instructions:'',fingerprint:''};
const REFRESH_MS=60000, EDIT_RECHECK_MS=10000;
const live={loading:false,loadedKeys:false,checkedAt:0,timer:null,queued:false,writeRevision:0};
const SCHEMA='https://ash-fall.com/ai-bridge-openapi.json';
const ROADMAP='https://github.com/xxxghostfacekidxxx-glitch/Knightfall/blob/main/docs/BETWEEN-THE-FLAMES-PROJECT-ROADMAP.md';
const START_HERE='https://github.com/xxxghostfacekidxxx-glitch/Knightfall/blob/main/docs/SAMANTHA-KNIGHTFALL-START-HERE.md';
const CURRENT_HANDOFF='https://github.com/xxxghostfacekidxxx-glitch/Knightfall/blob/main/docs/SAMANTHA-GPT-CURRENT-HANDOFF-2026-12-04.md';
const REALM_GROUPS=[
 ['Core Platform',['Release & QA','Mobile & Operations','Security & Accounts']],
 ['AI Realms',['Miss Chaos','Miss Chaos AI','GOD Console']],
 ['Community Realms',['Identity & Social','Chaos Collective','Serrated Signal']],
 ['Creative Realms',['Creator Tools','Open Source Arsenal','Gothic Theme & UX']],
 ['Game Realms',['Arcade Reliability','Arcade Originals','Cards & Turn Games']],
 ['Creature Sanctuary',['Pets & Avatars','Creatures & RPG']],
 ['Knowledge Realms',['Celestial Sanctum','Kemet','The Veil','Philosophy','Languages']],
 ['Force and Lore Realms',['Force Realms','Sanctuary Archives','Sanctum of Inferno']],
 ['Business and Launch',['Commerce & Launch']],
 ['Shared Development',['AI Collaboration','Project & Creative']]
];
const realmForArea=area=>REALM_GROUPS.find(([,areas])=>areas.includes(area))?.[0]||'Shared Development';
const realmOrder=realm=>Math.max(0,REALM_GROUPS.findIndex(([name])=>name===realm));
const GUIDE=[
 "CURRENT AUTHORITY: Lord Vader is the sole GOD-mode authority. Inquisitor is the former delegated partner rank and retains the complete former Isis permission set only while the account is an active Administrator and the accepted partner record is active. Members cannot access shared handoff or change shared CSS/themes. Read "+CURRENT_HANDOFF+" first for Inquisitor/Lord Vader permissions, private-message boundaries, current project state and theme incident. Then read the roadmap and live board. Never rely on stale chat memory or dated task counts. ",
 "SAMANTHA'S CURRENT ACCESS STATUS — PAUSED: Samantha's account is currently an active standard Member, not an Inquisitor. Her delegated privileges are suspended. Do not assign her tasks, claim she has access to Between the Flames, GitHub, Cloudflare, or private Miss Chaos workspaces, or tell her to use those connections. Do not restore any role or connection. The accepted partnership record is retained for history, but Member status alone grants no Inquisitor or shared handoff access. Only Lord Vader may explicitly reauthorize her by restoring Administrator plus accepted Inquisitor status and separately approving any integrations. Until then, all Samantha-specific onboarding and development assignments are paused. ",
 "SOURCE-OF-TRUTH / TOOL ROUTING — MANDATORY: For code, architecture, bugs, tests, file locations, dependencies and implementation details, work in the connected GitHub repository xxxghostfacekidxxx-glitch/Knightfall, branch main. Use GitHub fetch/search to inspect the actual files, edit/commit through GitHub when authorized, review diffs and inspect Actions runs for the exact commit. Do NOT browse https://ash-fall.com as a substitute for repository inspection; do not click around the production site to guess how code works or locate source. Use the connected Cloudflare account/tools for Pages deployments, Worker settings and logs, D1/KV configuration, analytics and runtime/deployment evidence. Samantha does not currently have Cloudflare or GitHub access. Only Lord Vader should use the connected integrations. If Samantha is later reauthorized, verify her active Inquisitor status and each separate integration before assigning any work. Use the production website only for a targeted user-facing acceptance check after source, tests, GitHub Actions and Cloudflare evidence have been inspected. If GitHub or Cloudflare access is unavailable, name the exact missing connection/permission; do not silently fall back to browsing the website. Keep GitHub as code authority, Cloudflare as deployment/operations authority, and Between the Flames as task/status authority. ",
 "MENTORING CONTRACT — PAUSED: No Samantha onboarding or task coaching is authorized while her account remains a standard Member. If Lord Vader later reactivates her as Inquisitor, read https://github.com/xxxghostfacekidxxx-glitch/Knightfall/blob/main/docs/ISIS-DEVELOPMENT-APPRENTICESHIP.md and the repository tree https://github.com/xxxghostfacekidxxx-glitch/Knightfall/blob/main/docs/KNIGHTFALL-REPOSITORY-TREE.md. Lead Samantha through real authorized tasks. Before each change explain the project/phase, owning files, UI/API/storage dependencies, impact and acceptance criteria. While implementing, teach the relevant code and tools in plain language; after tests and authorized commit, summarize what she learned, actual evidence and next step, then update the shared board with exact version and post a note. Do not require a sitewide audit, invent tools, grant privileges or expose owner-only data.",
 "DELIVERY DEADLINES — PAUSED: Do not start or track the former 72-hour apprenticeship sprint until Lord Vader explicitly reauthorizes Samantha as an Inquisitor. T+30 minutes: confirm the live Between the Flames snapshot, GitHub main write/read capability, Cloudflare connection and current #217 version; post the intended scope. T+24 hours: complete the first real #217 archive citation contribution described in CELESTIAL-SANCTUM-ISIS-START.md, including source verification, source metadata, regression coverage, focused tests, reviewed diff and main commit when authorized. T+48 hours: read back the task update, verify the deployed commit in Cloudflare, and complete the next bounded #217 source-review batch or record a precise blocker and executable next action. T+72 hours: deliver a dependency map and, if supported by current #220 acceptance criteria, one small tested implementation slice for source-aware study assistance; teach the browser-to-Worker-to-retrieval/data flow and privacy boundaries. At every session start, check elapsed deadlines and task status; if overdue, state what is missing and resume the next executable step instead of restarting orientation. Never mark work complete without commit/test/board evidence. These are target deadlines measured from Samantha starting; ChatGPT cannot run in the background or enforce a timer between sessions, so check and report them whenever the GPT resumes.",
 'BETWEEN THE FLAMES · PRIVATE KNIGHTFALL AI HANDOFF',
 'You assist Lord Vader and explicitly active Inquisitors with the shared Knightfall project. Only those authorized accounts may use shared tasks and notes; ordinary Members cannot.',
 'START HERE: '+START_HERE+' | PROJECT PHASES AND STABLE TASK IDS: '+ROADMAP+'. Read both before choosing work. The live snapshot is authoritative for current status and versions.',
 'Refresh the live Between the Flames board and newest shared Notes before planning work. Use the configured board Action only if it is actually installed and authenticated; otherwise use the signed-in board UI or request a current handoff packet. Never assume a custom GPT Action survived migration.',
 'After a confirmed change, call updateHandoffTask with its exact version, createHandoffTask for new work, or postHandoffNote for a concise decision, milestone or blocker. Test the finished work and mark it done directly; it leaves the active board. Open a new task for a later regression, and do not claim a write was saved unless the API succeeded.',
 'TWO-WAY QUESTIONS / ANSWERS: Read the newest shared Notes at the start of every session. If a real question remains unanswered, post it through postHandoffNote (category update) prefixed QUESTION FOR LORD VADER, BLOCKER, or DECISION REQUEST. Include task ID/version, exact files/tools inspected, one precise question, options, your recommendation, what is blocked and what can safely continue. Never put credentials or private data in a note. When answering, post a NEW note prefixed RESPONSE TO NOTE #<id>, answer directly, then refresh/read back the board. Do not overwrite the original question. Keep working on safe independent tasks while waiting. This shared note trail is how Lord Vader and active Inquisitors exchange questions across separate GPT chats. Samantha is not included while her Inquisitor privileges are suspended.',
 'If an action is unavailable or returns an error, say so and ask the person to update Between the Flames manually or paste the latest packet. Never pretend two separate ChatGPT chats are synced if the Action is not connected.',
 'Keep unrelated personal or sensitive information out of the shared project board. Do not reveal authentication secrets or publish private records.',
 'This shared master backlog includes workstreams, verification level, a source URL, a concrete next step and blockers for each task. A source file is not evidence of functional deployment; distinguish CI, production and physical Android acceptance.',
 'For art and games, Creator Foundry (https://ash-fall.com/devil-tools.html) is the built-in workshop. Its Creator Production Lab (#production-workbench) contains native Pixel Studio (sprite drawing and frames), Atlas Packer (spritesheet/JSON) and Tilemap Forge (tile level painting/export).',
 'Open-Source Research (https://ash-fall.com/devil-tools.html#open-source-reference) is the integrated Foundry catalog for free tools, game/source references and art workflows. Links to third-party sources are not installed features; check license and attribution before integrating.',
 'Help Samantha with simple, practical explanations: which page/tool to open, what to create or inspect, how to test it, and what to record in the shared to-do notes. Never invent code changes or completed work.',
 'Work in approved batches: identify project/phase/stable ID, inspect current main, reuse existing systems, implement, test, commit only if authorized, verify CI and deployment separately, then update exact version and post one shared handoff note. Record unavailable tools and next action. There is no separate Ready for Verification queue. Verify while working, then mark finished cards done.',
 'For Samantha: Ronnie says he loves you.'
].join('\n\n');
const status=text=>{$('handoff-status').textContent=String(text)};
const handoffTimestamp=value=>{
 const raw=String(value??'').trim();
 if(!raw)return 'Unknown date';
 const iso=/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}(?:\.\d+)?$/.test(raw)?raw.replace(' ','T')+'Z':raw;
 if(!/(?:Z|[+-]\d{2}:\d{2})$/i.test(iso))return raw+' (timezone unspecified)';
 const date=new Date(iso);
 if(!Number.isFinite(date.getTime()))return raw+' (unparsed)';
 return new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',second:'2-digit',timeZoneName:'short'}).format(date)+' · '+date.toISOString().replace('T',' ').replace(/\.\d{3}Z$/,' UTC');
};
const stamp=()=>new Date().toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});
const writeClipboard=async value=>{
 if(!navigator.clipboard?.writeText)throw new Error('Clipboard unavailable. Select and copy the text manually.');
 await navigator.clipboard.writeText(value);
};
const elem=(tag,cls,content)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(content!==undefined)node.textContent=String(content);return node};
const button=(label,callback,cls='handoff-button ghost')=>{const b=elem('button',cls,label);b.type='button';b.addEventListener('click',callback);return b};
async function api(path='',method='GET',data){
 const options={method,credentials:'include',cache:'no-store',headers:{accept:'application/json'}};
 if(method!=='GET'&&method!=='DELETE'){options.headers['content-type']='application/json';options.body=JSON.stringify(data||{})}
 const r=await fetch(API+path,options);
 const out=await r.json().catch(()=>({}));
 if(!r.ok){const e=new Error(out.error||'Request failed ('+r.status+').');e.code=out.code||r.status;throw e}
 return out;
}
function gate(title,description,mode){
 $('handoff-app').hidden=true;$('handoff-gate').hidden=false;
 $('gate-title').textContent=title;$('gate-detail').textContent=description;
 $('gate-accept').hidden=mode!=='accept';$('gate-signin').hidden=mode==='accept';
}
function field(name,value){return elem('span','task-meta',name+': '+value)}
const filters={realm:'all',area:'all',status:'actionable',priority:'all',query:'',limit:24};
const verifiedLabels={needs_review:'No evidence yet',source_checked:'Source checked',ci_passed:'CI passed',deployed:'Deployed',device_verified:'Device verified'};
const priorities={high:0,normal:1,low:2};
// Preserve historical evidence, but do not present its old status label as a workflow.
const currentNextStep=t=>String(t.next_step||'').replace(/^READY FOR (?:ACCEPTANCE )?VERIFICATION\b(?:\s*\([^)]*\))?[\s:·—–-]*/i,'');
const openTasks=()=>state.tasks.filter(t=>t.status!=='done'&&!/READY FOR (?:ACCEPTANCE )?VERIFICATION\b/i.test(String(t.next_step||'')));
const workstreamCounts=()=>openTasks().reduce((map,t)=>{
 const area=t.area||'General',count=map[area]??={open:0,high:0};
 count.open++;
 if(t.priority==='high')count.high++;
 return map;
},Object.create(null));
function syncWorkstreams(groups){
 const sort=(a,b)=>a.localeCompare(b);
 const open=Object.keys(groups).sort(sort);
 const known=[...new Set(state.tasks.map(t=>t.area||'General'))].sort(sort);
 const realms=REALM_GROUPS.map(([name])=>name).filter(name=>open.some(area=>realmForArea(area)===name));
 for(const [id,first,options] of [['filter-realm','All realms',realms],['filter-area','All workstreams',open],['task-area','General',known]]){
  const select=$(id),signature=JSON.stringify(options);
  if(select.dataset.signature===signature)continue;
  const prev=select.value;select.replaceChildren();
  const initial=elem('option','',first);initial.value=id==='task-area'?'General':'all';select.append(initial);
  for(const value of options){if(id==='task-area'&&value==='General')continue;const option=elem('option','',value);option.value=value;select.append(option)}
  select.value=[...select.options].some(option=>option.value===prev)?prev:'all';
  select.dataset.signature=signature;
  if(id==='filter-realm')filters.realm=select.value;
  if(id==='filter-area')filters.area=select.value;
 }
}
function metric(label,value,emphasis=''){
 const card=elem('div','task-metric '+emphasis);
 card.append(elem('strong','',value),elem('span','',label));return card;
}
function renderTaskOverview(groups){
 const open=openTasks();
 const underway=open.filter(t=>t.status==='in_progress').length;
 const blocked=open.filter(t=>t.blocker).length;
 const urgent=open.filter(t=>t.priority==='high').length;
 $('task-count').textContent='('+open.length+' open)';
 $('task-metrics').replaceChildren(metric('Open tasks',open.length),metric('High priority open',urgent,'urgent'),metric('In progress',underway),metric('Blocked / dependent',blocked,'blocked'));
 const work=$('workstream-summary');work.replaceChildren();
 const focus=$('task-focus');focus.replaceChildren();focus.append(elem('h3','','Finish next'));
 const lanes=state.role==='partner'?[['Celestial #216',216],['Celestial #217',217],['Study circles #218',218],['Celestial release #219',219],['Native study #220',220]]:[['Checkpoint recovery #265',265],['Backup drill #266',266],['Core 010 #269',269],['QT2D art #159',159]];
 const lane=elem('div','handoff-actions');for(const [label,id] of lanes){const t=state.tasks.find(t=>Number(t.id)===id);if(!t||t.status==='done')continue;lane.append(button(label,()=>{Object.assign(filters,{realm:'all',area:'all',status:'open',priority:'all',query:'#'+id,limit:24});$('filter-realm').value='all';$('filter-area').value='all';$('filter-status').value='open';$('filter-priority').value='all';$('filter-query').value='#'+id;renderTasks();},'workstream-chip'));}focus.append(lane);focus.append(elem('p','subtle','Choose a small batch and mark finished work Done. Blocked tasks remain available through the Progress filter.'));
 const entries=Object.entries(groups).sort((a,b)=>b[1].high-a[1].high||b[1].open-a[1].open||a[0].localeCompare(b[0]));
 const intro=elem('div','task-content');
 const title=elem('h3','','Project directory');
 const description=elem('p','subtle','Choose a project workstream below. The roadmap records phases, dependencies, stable task IDs and continuation steps. Live records remain authoritative.');
 const links=elem('p','handoff-actions');
 for(const [label,url] of [['Knightfall Member Experience · project breakdown','https://github.com/xxxghostfacekidxxx-glitch/Knightfall/blob/main/docs/KNIGHTFALL-MEMBER-EXPERIENCE.md'],['Current execution outline and brainstorming index','https://github.com/xxxghostfacekidxxx-glitch/Knightfall/blob/main/docs/BETWEEN-THE-FLAMES-EXECUTION.md'],['Read project phases and task map',ROADMAP],['Read collaborator / GPT operating manual',START_HERE],['Inquisitor development apprenticeship','https://github.com/xxxghostfacekidxxx-glitch/Knightfall/blob/main/docs/ISIS-DEVELOPMENT-APPRENTICESHIP.md'],['Complete repository tree','https://github.com/xxxghostfacekidxxx-glitch/Knightfall/blob/main/docs/KNIGHTFALL-REPOSITORY-TREE.md']]){
  const a=elem('a','handoff-button ghost',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';links.append(a);
 }
 intro.append(title,description,links);work.append(intro);
 const assigned=new Set();
 function appendGroup(label,areas){
  const matches=areas.filter(area=>Object.hasOwn(groups,area));
  if(!matches.length)return;
  const group=elem('div','task-content');group.setAttribute('role','group');group.setAttribute('aria-label',label);
  group.append(elem('h3','',label+' · '+matches.reduce((n,area)=>n+groups[area].open,0)+' open'));
  const chips=elem('div','handoff-actions');
  for(const area of matches){
   assigned.add(area);const count=groups[area];
   const b=button(area+' · '+count.open+' open',()=>{
    filters.area=filters.area===area?'all':area;
    filters.limit=24;$('filter-area').value=filters.area;renderTasks();
   },'workstream-chip'+(filters.area===area?' selected':''));
   b.setAttribute('aria-pressed',String(filters.area===area));chips.append(b);
  }
  group.append(chips);work.append(group);
 }
 for(const [label,areas] of REALM_GROUPS)appendGroup(label,areas);
 appendGroup('Other workstreams',entries.map(([area])=>area).filter(area=>!assigned.has(area)));
}
function sourceLink(source){
 if(!source)return null;
 try{
  const url=new URL(source);
  if(url.protocol!=='https:'||!(url.hostname==='ash-fall.com'||url.hostname==='www.ash-fall.com'||url.hostname==='github.com'&&url.pathname.startsWith('/xxxghostfacekidxxx-glitch/Knightfall/')))return null;
  const a=elem('a','task-source','View supporting source ↗');
  a.href=url.href;a.target='_blank';a.rel='noopener noreferrer';return a;
 }catch{return null}
}
function matchesFilters(t){
 if(t.status==='done'||/READY FOR (?:ACCEPTANCE )?VERIFICATION\b/i.test(String(t.next_step||'')))return false;
 if(filters.realm&&filters.realm!=='all'&&realmForArea(t.area||'General')!==filters.realm)return false;
 if(filters.area!=='all'&&(t.area||'General')!==filters.area)return false;
 if(filters.status==='actionable'&&t.blocker)return false;
 if(filters.status==='blocked'&&!t.blocker)return false;
 if(['todo','in_progress'].includes(filters.status)&&t.status!==filters.status)return false;
 if(filters.priority!=='all'&&t.priority!==filters.priority)return false;
 if(filters.query){
  const exactId=filters.query.match(/^(?:#|id\s+)(\d+)$/i);
  if(exactId)return Number(exactId[1])===Number(t.id);
  const content=['#'+t.id,'ID '+t.id,t.title,t.details,t.area,t.next_step,t.blocker,t.source_url].join(' ').toLowerCase();
  if(!content.includes(filters.query))return false;
 }
 return true;
}
function renderTasks(){
 const groups=workstreamCounts();
 syncWorkstreams(groups);renderTaskOverview(groups);
 const list=$('task-list');list.replaceChildren();
 const matching=state.tasks.filter(matchesFilters).sort((a,b)=>
  realmOrder(realmForArea(a.area||'General'))-realmOrder(realmForArea(b.area||'General'))||
  (priorities[a.priority]??1)-(priorities[b.priority]??1)||
  (a.status==='in_progress'?-1:0)-(b.status==='in_progress'?-1:0)||
  (a.blocker?1:0)-(b.blocker?1:0)||
  (a.area||'General').localeCompare(b.area||'General')||a.id-b.id
 );
 $('task-filter-count').textContent='Showing '+Math.min(filters.limit,matching.length)+' of '+matching.length+' matching open tasks · '+REALM_GROUPS.length+' realms · '+Object.keys(groups).length+' workstreams.';
 const more=$('more-tasks');more.hidden=matching.length<=filters.limit;
 more.textContent='Show more tasks ('+Math.max(0,matching.length-filters.limit)+' remaining)';
 if(!matching.length){list.append(elem('p','empty','No open tasks match these filters.'));return}
 let activeRealm='',realmList=null;
 for(const task of matching.slice(0,filters.limit)){
  const taskRealm=realmForArea(task.area||'General');
  if(taskRealm!==activeRealm){
   activeRealm=taskRealm;const section=elem('section','realm-task-group');
   section.append(elem('h3','realm-task-heading',taskRealm+' · '+matching.filter(item=>realmForArea(item.area||'General')===taskRealm).length+' tasks'));
   realmList=elem('div','realm-task-items');section.append(realmList);list.append(section);
  }
  const box=elem('article','task');
  const content=elem('div','task-content');
  const header=elem('div','task-titlebar');
  header.append(elem('h3','','#'+task.id+' · '+task.title),elem('span','workstream-tag',task.area||'General'));
  content.append(header);
  const chips=elem('div','task-tags');
  chips.append(elem('span','priority '+task.priority,task.priority+' priority'));
  if(task.blocker)chips.append(elem('span','task-blocked-tag','Blocked / dependent'));
  content.append(chips);
  if(task.details){const history=elem('details','task-evidence');history.append(elem('summary','','Context and evidence'),elem('p','task-details',task.details));content.append(history);}
  const nextStep=currentNextStep(task);
  if(nextStep){
   const step=elem('p','task-next');step.append(elem('strong','','Next: '),document.createTextNode(nextStep));content.append(step);
  }
  if(task.blocker){
   const block=elem('p','task-blocker');block.append(elem('strong','','Dependency: '),document.createTextNode(task.blocker));content.append(block);
  }
  const src=sourceLink(task.source_url);if(src)content.append(src);
  const foot=elem('div','task-footer');
  foot.append(field('Task ID','#'+task.id),field('Updated',handoffTimestamp(task.updated_at||task.created_at)),field('Revision',task.version));
  content.append(foot);
  const controls=elem('div','task-controls');
  const select=elem('select');
  select.setAttribute('aria-label','Status for '+task.title);
  [['todo','To do'],['in_progress','In progress'],['done','Done']].forEach(([v,label])=>{const o=elem('option','',label);o.value=v;select.append(o)});
  select.value=task.status;
  select.addEventListener('change',async()=>{
   select.disabled=true;
   try{const selected=select.value;await api('/tasks/'+task.id,'PATCH',{status:selected,version:task.version});if(selected==='done'){state.tasks=state.tasks.filter(t=>t.id!==task.id);renderTasks();}await refreshAfterWrite();status(selected==='done'?'Task finished and removed from the active list.':'Task status updated for both collaborators.');}
   catch(e){status(e.message);await load(true,true)}
   finally{select.disabled=false}
  });
  controls.append(select);
  controls.append(button('Edit details',()=>editTask(task,box)));
  if(state.role==='owner')controls.append(button('Archive',()=>archiveTask(task),'handoff-button danger'));
  box.append(content,controls);realmList.append(box);
 }
}
function editTask(task,box){
 const old=box.querySelector('.task-editor');if(old){old.remove();return}
 const form=elem('form','task-editor');form.setAttribute('aria-label','Edit '+task.title);
 const inputField=(name,labelText,value,max=600,kind='input')=>{
  const label=elem('label','',labelText);
  const input=elem(kind==='textarea'?'textarea':'input','');
  input.name=name;input.value=value||'';input.maxLength=max;
  if(kind==='textarea')input.rows=name==='details'?3:2;
  if(name==='title')input.required=true;
  label.append(input);form.append(label);return input;
 };
 const selectField=(name,labelText,value,options)=>{
  const label=elem('label','',labelText),sel=elem('select');sel.name=name;
  for(const [v,title] of options){const opt=elem('option','',title);opt.value=v;sel.append(opt)}
  sel.value=value;label.append(sel);form.append(label);return sel;
 };
 const titleInput=inputField('title','Task title',task.title,180);
 inputField('details','Context / details',task.details,3000,'textarea');
 inputField('area','Workstream',task.area||'General',56);
 selectField('priority','Priority',task.priority,[['high','High'],['normal','Normal'],['low','Low']]);
 selectField('verification','Evidence level',task.verification||'needs_review',Object.entries(verifiedLabels));
 inputField('next_step','Concrete next action',currentNextStep(task),600,'textarea');
 inputField('blocker','Dependency or blocker (leave empty if none)',task.blocker,600,'textarea');
 inputField('source_url','Source URL (Knightfall/GitHub only)',task.source_url,500);
 const actions=elem('div','handoff-actions');
 const save=elem('button','handoff-button','Save changes');save.type='submit';
 actions.append(save,button('Cancel',()=>form.remove(),'handoff-button ghost'));form.append(actions);
 form.addEventListener('submit',async e=>{
  e.preventDefault();save.disabled=true;
  const data=Object.fromEntries(new FormData(form).entries());
  data.version=task.version;data.title=data.title.trim();data.area=data.area.trim();
  try{await api('/tasks/'+task.id,'PATCH',data);status('Project task and next steps updated for both collaborators.');await refreshAfterWrite()}
  catch(err){status('Task could not be saved: '+err.message);save.disabled=false;}
 });
 box.append(form);titleInput.focus();
}
async function archiveTask(task){
 if(!confirm('Archive "'+task.title+'"? It will disappear from the active list.'))return;
 try{await api('/tasks/'+task.id,'DELETE');status('Task archived.');await refreshAfterWrite()}catch(e){status(e.message)}
}
function renderNotes(){
 const list=$('note-list');list.replaceChildren();
 if(!state.notes.length){list.append(elem('p','empty','No handoff notes yet.'));return}
 for(const note of state.notes){
  const card=elem('article','note');
  const header=elem('div');header.append(elem('strong','','#'+note.id+' · '+(note.author||'Member')),elem('span','tag',note.category),elem('br'),elem('small','',handoffTimestamp(note.created_at)));
  card.append(header,elem('p','body',note.body));list.append(card)
 }
}
function renderActivity(){
 const list=$('activity-list');list.replaceChildren();
 if(!state.activity.length){list.append(elem('p','empty','No changes recorded yet.'));return}
 state.activity.forEach(entry=>{const article=elem('div','activity');article.append(elem('strong','',entry.actor+' '+entry.action+' task #'+entry.task_id),elem('p','',entry.snapshot),elem('small','',handoffTimestamp(entry.created_at)));list.append(article)})
}
function renderAccess(){
 const owner=state.role==='owner';
 $('invite-controls').hidden=!owner;
 const partner=state.partner;
 $('partner-summary').textContent=partner?(partner.display_name||partner.username)+' (@'+partner.username+') · '+(partner.status==='accepted'?'Access active':'Invitation awaiting acceptance'):'Only Ronnie can invite one partner. No one else can read the shared list.';
 $('revoke-partner').hidden=!owner||!partner;
 $('invite-form').hidden=!owner||!!(partner&&partner.status==='accepted');
}
function render(){
 $('handoff-gate').hidden=true;$('handoff-app').hidden=false;
 $('handoff-instructions').textContent=state.instructions;
 renderTasks();renderNotes();renderActivity();renderAccess();
}
function signedIn(){return state.role==='owner'||state.role==='partner';}
function editingBoard(){
 return Boolean(document.querySelector('.task-editor')||document.activeElement?.closest?.('#task-list select,#task-form,#note-form,#invite-form,#bridge-key-form'));
}
function scheduleRefresh(delay=Math.max(0,REFRESH_MS-(Date.now()-live.checkedAt))){
 clearTimeout(live.timer);
 live.timer=null;
 if(document.hidden||!signedIn())return;
 live.timer=setTimeout(()=>{
  if(document.hidden||!signedIn())return;
  if(live.loading||editingBoard()){scheduleRefresh(EDIT_RECHECK_MS);return;}
  void load(true);
 },delay);
}
function refreshAfterWrite(){
 live.writeRevision++;
 return load(true,true);
}
async function load(quiet=false,priority=false){
 if(live.loading){if(priority)live.queued=true;return;}
 live.loading=true;live.checkedAt=Date.now();
 const revision=live.writeRevision;
 try{
  const data=await api();
  if(revision!==live.writeRevision)return;
  if(data.role==='invited'){gate("You've been invited","Ronnie has invited you to share his Knightfall to-do list and AI handoff notes. Accept to join.",'accept');status('Invitation awaiting your acceptance.');return}
  const next=JSON.stringify([data.role,data.partner,data.instructions,data.tasks,data.notes,data.activity]);
  const changed=!!state.fingerprint&&next!==state.fingerprint;
  Object.assign(state,data);
  const needsRender=!state.fingerprint||changed||!quiet||$("handoff-app").hidden;
  state.fingerprint=next;
  if(needsRender)render();
  $('live-sync-status').textContent='Checked '+stamp()+' · refreshes once a minute while visible';
  if(changed&&quiet)status('The shared workspace has new updates. Both accounts now see the latest records.');
  else if(!quiet)status('Connected. Your shared list is up to date.');
  if(!live.loadedKeys){live.loadedKeys=true;loadBridgeKeys().catch(error=>status(error.message));}
 }catch(e){
  if(revision!==live.writeRevision)return;
  if(quiet&&signedIn()&&e.code!==401&&e.code!==403){
   $('live-sync-status').textContent='Refresh delayed. Your current list is still available.';
   return;
  }
  const sign=e.code===401;
  state.role=null;
  gate(sign?'Sign in required':'Private access',e.message,sign?'signin':'denied');
  $('live-sync-status').textContent='Automatic refresh unavailable until signed in.';
  status(sign?'Sign in to access the handoff.':e.message);
 }finally{
  live.loading=false;
  if(live.queued){live.queued=false;void load(true);}
  else scheduleRefresh();
 }
}
async function loadBridgeKeys(){
 const data=await api('/bridge/keys');
 const list=$('bridge-key-list');
 list.replaceChildren();
 const keys=data.keys||[];
 if(!keys.length){list.append(elem('p','subtle','No AI connections yet. Your shared website list works already; create a key only when you can configure a private ChatGPT Action.'));return}
 for(const key of keys){
  const active=!key.revoked_at&&new Date(key.expires_at.replace(' ','T')+'Z').getTime()>Date.now();
  const card=elem('div','bridge-key-item');
  const info=elem('div');
  info.append(elem('strong','',key.label),elem('p','subtle',active?'Active · expires '+key.expires_at+' UTC'+(key.last_used_at?' · last used '+key.last_used_at+' UTC':' · never used'):'Revoked or expired · '+key.created_at+' UTC'));
  card.append(info);
  if(active)card.append(button('Revoke',async()=>{
   if(!confirm('Revoke the AI connection "'+key.label+'"? The assistant using this key will immediately lose access.'))return;
   try{await api('/bridge/keys/'+key.id,'DELETE');status('Connection revoked. That assistant can no longer access the shared list with this key.');await loadBridgeKeys()}
   catch(e){status('Could not revoke connection: '+e.message)}
  },'handoff-button danger'));
  list.append(card);
 }
}
$('bridge-key-form').addEventListener('submit',async event=>{
 event.preventDefault();
 const label=$('bridge-key-label').value.trim();
 const submit=event.currentTarget.querySelector('button[type=submit]');
 submit.disabled=true;
 try{
  const data=await api('/bridge/keys','POST',{label});
  $('bridge-secret').value=data.secret;
  $('bridge-secret-panel').hidden=false;
  $('bridge-key-form').reset();
  status('Private AI connection created for this account. Copy the key once into your private GPT Action authentication setting.');
  await loadBridgeKeys();
 }catch(e){status('Could not generate connection: '+e.message)}
 finally{submit.disabled=false}
});
$('copy-bridge-secret').addEventListener('click',async()=>{
 try{await writeClipboard($('bridge-secret').value);status('Private key copied. Paste it ONLY into your private Action authentication field.')}
 catch(e){status(e.message)}
});
$('hide-bridge-secret').addEventListener('click',()=>{
 $('bridge-secret').value='';
 $('bridge-secret-panel').hidden=true;
 status('Private key hidden from this page. It cannot be shown again; revoke and create a new one if lost.');
});
$('copy-schema-link').addEventListener('click',async()=>{
 try{await writeClipboard(SCHEMA);status('Action OpenAPI schema link copied. Import it into your private GPT Action configuration.')}
 catch(e){status(e.message)}
});
$('copy-bridge-guide').addEventListener('click',async()=>{
 try{await writeClipboard(GUIDE);status('Assistant instructions copied. Paste these into the assistant instructions, without adding your secret key.')}
 catch(e){status(e.message)}
});
$('copy-mentor-guide').addEventListener('click',async()=>{
 try{await writeClipboard([GUIDE,state.instructions].filter(Boolean).join('\n\n'));status('Samantha GPT tool briefing copied, including Creator Foundry and Open Source Arsenal instructions.')}
 catch(e){status('Could not copy mentor guide: '+e.message)}
});
[['filter-realm','realm'],['filter-area','area'],['filter-status','status'],['filter-priority','priority']].forEach(([id,key])=>{
 $(id).addEventListener('change',()=>{filters[key]=$(id).value;filters.limit=24;renderTasks()});
});
$('filter-query').addEventListener('input',event=>{filters.query=String(event.target.value||'').trim().toLowerCase();filters.limit=24;renderTasks()});
$('more-tasks').addEventListener('click',()=>{filters.limit+=24;renderTasks()});
$('reset-task-filters').addEventListener('click',()=>{
 Object.assign(filters,{realm:'all',area:'all',status:'actionable',priority:'all',query:'',limit:24});
 $('filter-query').value='';$('filter-realm').value='all';$('filter-area').value='all';$('filter-status').value='actionable';
 $('filter-priority').value='all';renderTasks();
});
$('gate-accept').addEventListener('click',async()=>{try{await api('/accept','POST',{});await load()}catch(e){status(e.message)}});
$('copy-packet').addEventListener('click',async()=>{
 try{
  const data=await api('/packet');
  await navigator.clipboard.writeText(data.packet);
  status('Current AI handoff copied. Paste it into Samantha’s ChatGPT (or Ronnie’s) to share the latest snapshot.');
 }catch(e){status('Could not copy packet: '+e.message)}
});
$('refresh-all').addEventListener('click',()=>load(true,true));
$('invite-form').addEventListener('submit',async event=>{
 event.preventDefault();
 const username=$('invite-username').value.trim();
 try{const r=await api('/invite','POST',{username});status('Invitation created for @'+r.username+'. Have her sign in and open this page.');await refreshAfterWrite()}catch(e){status(e.message)}
});
$('revoke-partner').addEventListener('click',async()=>{
 if(!confirm('Revoke your partner’s access to this shared to-do list?'))return;
 try{await api('/invite','DELETE');status('Partner access revoked.');await refreshAfterWrite()}catch(e){status(e.message)}
});
$('task-form').addEventListener('submit',async event=>{
 event.preventDefault();const title=$('task-title').value.trim(),details=$('task-details').value.trim(),priority=$('task-priority').value;
 try{await api('/tasks','POST',{title,details,priority,area:$('task-area').value});$('task-form').reset();$('new-task-panel').open=false;status('New task added to the shared list.');await refreshAfterWrite()}catch(e){status(e.message)}
});
$('note-form').addEventListener('submit',async event=>{
 event.preventDefault();const body=$('note-body').value.trim(),category=$('note-type').value;
 try{await api('/notes','POST',{body,category});$('note-form').reset();status('Handoff note saved for both accounts.');await refreshAfterWrite()}catch(e){status(e.message)}
});
document.addEventListener('visibilitychange',()=>scheduleRefresh());
load();
})();
