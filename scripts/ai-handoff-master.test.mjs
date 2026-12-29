import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('shared master task register preserves existing records and imports 147 unique source-backed items',()=>{
 const migration=read('backend/migrations/0150_knightfall_shared_master_register.sql');
 const inserts=[...migration.matchAll(/^INSERT INTO ai_handoff_tasks\(title,details,status,priority,area,verification,source_url,next_step,blocker,created_by,updated_by\)/gm)];
 assert.equal(inserts.length,147);
 assert.equal((migration.match(/^UPDATE ai_handoff_tasks SET area=/gm)||[]).length,5);
 assert.match(migration,/WHERE NOT EXISTS\(SELECT 1 FROM ai_handoff_tasks WHERE title=/);
 const titles=[...migration.matchAll(/^INSERT INTO ai_handoff_tasks.*? SELECT '((?:''|[^'])*)'/gm)].map(m=>m[1].replace(/''/g,"'"));
 assert.equal(titles.length,147);
 assert.equal(new Set(titles).size,titles.length);
 assert.ok(titles.every(title=>title.length>0&&title.length<=180));
 assert.match(migration,/Resolve arcade black screens/);
 assert.match(migration,/Imp Inferno/);
 assert.match(migration,/Hex & Whisk/);
 assert.match(migration,/Creator Foundry/);
 assert.match(migration,/Open Source Arsenal/);
 assert.match(migration,/Samantha/);
 assert.match(migration,/issues\/150/);
});
test('task schema is additive and the backend supports progress evidence and blockers',()=>{
 const migration=read('backend/migrations/0149_ai_handoff_project_tracker.sql');
 for(const column of ['area','verification','source_url','next_step','blocker'])
  assert.match(migration,new RegExp('ADD COLUMN '+column+' '));
 const api=read('backend/src/ai-handoff.js');
 const bridge=read('backend/src/ai-handoff-bridge.js');
 for(const code of [api,bridge]){
  for(const name of ['source_url','next_step','blocker','verification','area'])
   assert.ok(code.includes(name),name+' missing');
  assert.match(code,/needs_review/);
  assert.match(code,/device_verified/);
 }
 assert.match(api,/Open Source Arsenal/i);
 assert.match(api,/Creator Foundry/i);
 assert.match(bridge,/tool_guide/);
});
test('mobile board can search by area, progress and priority',()=>{
 const html=read('public/ai-handoff.html'),js=read('public/ai-handoff.js');
 for(const id of ['task-metrics','task-list','workstream-summary','filter-area','filter-query','filter-status','filter-priority','more-tasks','task-area','copy-mentor-guide'])
  assert.match(html,new RegExp('id="'+id+'"'));
 for(const link of ['devil-tools.html#open-source-reference','devil-tools.html','chaos-forge.html'])
  assert.match(html,new RegExp(link));
 for(const label of ['workstreamCounts','matchesFilters','renderTasks','task-editor','sourceLink','next_step','blocker'])
  assert.ok(js.includes(label),label+' absent');
 assert.match(js,/filters\.limit\+=24/);
});

test('handoff timestamps use permanent IDs, UTC and Central time across midnight and DST',()=>{
 const js=read('public/ai-handoff.js');
 const source=js.match(/const handoffTimestamp=value=>\{[\s\S]*?\n\};/);
 assert.ok(source);
 const format=new Function(source[0]+';return handoffTimestamp;')();
 for(const [input,expected] of [
 ['2026-11-27 07:04:39','Nov 27, 2026, 1:04:39 AM CST · 2026-11-27 07:04:39 UTC'],
 ['2026-11-19 01:00:09','Nov 18, 2026, 7:00:09 PM CST · 2026-11-19 01:00:09 UTC'],
 ['2026-07-01 05:00:00','Jul 1, 2026, 12:00:00 AM CDT · 2026-07-01 05:00:00 UTC'],
 ['2026-11-01T06:30:00Z','Nov 1, 2026, 1:30:00 AM CDT · 2026-11-01 06:30:00 UTC'],
 ['2026-11-01T07:30:00Z','Nov 1, 2026, 1:30:00 AM CST · 2026-11-01 07:30:00 UTC']
 ]) assert.equal(format(input),expected);
 assert.equal(format(null),'Unknown date');
 assert.match(format('2026-11-27'),/timezone unspecified/);
 assert.match(js,/handoffTimestamp\(note.created_at\)/);
 assert.ok(js.includes("'#'+note.id"));
 assert.ok(read('backend/src/ai-handoff.js').includes("'#'+n.id"));
 assert.ok(read('backend/src/ai-handoff-bridge.js').includes('timestamp_convention'));
});


test('finished cards cannot reappear under any board filter, including an exact ID',()=>{
 const html=read('public/ai-handoff.html'),js=read('public/ai-handoff.js');
 assert.match(html,/id="task-focus"/);
 assert.match(html,/value="actionable" selected/);
 assert.match(html,/value="blocked"/);
 assert.doesNotMatch(html,/value="(?:done|ready)"|task-ready-section|filter-verification/);
 assert.match(js,/task-evidence/);
 assert.match(js,/BETWEEN-THE-FLAMES-EXECUTION\.md/);
 assert.match(js,/Celestial #217/);
 assert.match(js,/Core 010 #269/);
 const funcs=js.slice(js.indexOf('function matchesFilters('),js.indexOf('function renderTasks('));
 const filter=new Function('filters',funcs+';return matchesFilters;');
 const task={id:314,title:'Test task',status:'in_progress',priority:'normal',next_step:'Ready for Verification: tested'};
 for(const status of ['actionable','open','todo','in_progress','blocked']){
  assert.equal(filter({area:'all',priority:'all',query:'#314',status})({...task,status:'done',blocker:'old'}),false);
 }
 const settings={area:'all',priority:'all',query:'#314',status:'in_progress'};
 assert.equal(filter(settings)(task),false);
 assert.equal(filter(settings)({...task,next_step:'Continue implementation'}),true);
 assert.equal(filter({...settings,status:'actionable'})({...task,blocker:'Still needed'}),false);
 assert.equal(filter({...settings,status:'blocked'})({...task,next_step:'Continue implementation',blocker:'Still needed'}),true);
 const legacyText=js.match(/const currentNextStep=.*;/)[0];
 const next=new Function(legacyText+';return currentNextStep;')();
 assert.equal(next(task),'tested');
 assert.equal(next({...task,next_step:'Ready for Verification (browser): confirmed'}),'confirmed');
 assert.equal(next({...task,next_step:'READY FOR ACCEPTANCE VERIFICATION: tested'}),'tested');
 assert.equal(filter(settings)({...task,next_step:'READY FOR ACCEPTANCE VERIFICATION: tested'}),false);
 assert.equal(filter(settings)({...task,next_step:'Partial code READY FOR VERIFICATION: tested'}),false);
});

test('board and GPT snapshot fetch only open tasks and preserve exact-version completion',()=>{
 for(const path of ['backend/src/ai-handoff.js','backend/src/ai-handoff-bridge.js']){
  const code=read(path);
  assert.match(code,/WHERE t\.deleted_at IS NULL AND t\.status IN \('todo','in_progress'\) AND upper\(t\.next_step\) NOT LIKE '%READY FOR%VERIFICATION%'/);
  assert.match(code,/COUNT\(\*\) AS n FROM ai_handoff_tasks WHERE deleted_at IS NULL AND status IN \('todo','in_progress'\) AND upper\(next_step\) NOT LIKE '%READY FOR%VERIFICATION%'/);
  assert.match(code,/UPDATE ai_handoff_tasks SET .*deleted_at=CASE WHEN \? THEN CURRENT_TIMESTAMP ELSE deleted_at END,version=version\+1.*WHERE id=\? AND version=\? AND deleted_at IS NULL/);
  assert.ok(code.includes('/READY FOR (?:ACCEPTANCE )?VERIFICATION'), 'both ready-for-verification variants are auto-archived');
  assert.doesNotMatch(code,/check Ready for Verification first/i);
 }
});

test('active work precedes setup and the dashboard parks rarely used controls',()=>{
 const html=read('public/ai-handoff.html');
 assert.ok(html.indexOf('id="task-heading"')<html.indexOf('id="bridge-heading"'));
 assert.ok(html.indexOf('id="refresh-all"')<html.indexOf('id="task-list"'));
 assert.equal([...html.matchAll(/id="refresh-all"/g)].length,1);
 assert.match(html,/<details[^>]*><summary>Browse project directory<\/summary><div id="workstream-summary"/);
 assert.match(html,/<details[^>]*id="new-task-panel"><summary>Add a task<\/summary>/);
});

test('automatic snapshots run at most once a minute, stop when hidden, and respect edits',()=>{
 const js=read('public/ai-handoff.js');
 const functions=js.slice(js.indexOf('function signedIn()'),js.indexOf('function refreshAfterWrite()'));
 const config=js.match(/const REFRESH_MS=\d+, EDIT_RECHECK_MS=\d+;/)[0];
 let timer,currentTime=10000,loading=0,editing=false;
 const doc={hidden:false,activeElement:null,querySelector:()=>editing?{}:null};
 const live={checkedAt:0};
 const state={role:'owner'};
 const schedule=new Function('live','state','document','Date','setTimeout','clearTimeout','load',
  config+functions+';return scheduleRefresh;')(live,state,doc,{now:()=>currentTime},
  (fn,delay)=>{timer={fn,delay};return timer;},()=>{timer=null;},()=>{loading++;});
 schedule();assert.equal(timer.delay,50000);
 doc.hidden=true;schedule();assert.equal(timer,null);
 doc.hidden=false;currentTime=62000;schedule();assert.equal(timer.delay,0);
 editing=true;timer.fn();assert.equal(loading,0);assert.equal(timer.delay,10000);
 editing=false;timer.fn();assert.equal(loading,1);
 state.role=null;schedule();assert.equal(timer,null);
 assert.match(js,/if\(revision!==live\.writeRevision\)return/);
 assert.match(js,/'Refresh delayed\. Your current list is still available\.'/);
});


test('Between the Flames uses ten realm shelves with construction separated from creative and game work',()=>{
 const js=read('public/ai-handoff.js'),html=read('public/ai-handoff.html'),css=read('public/ai-handoff.css');
 for(const realm of ['Core Platform','AI Realms','Community Realms','Creative Realms','Game Realms','Creature Sanctuary','Knowledge Realms','Force and Lore Realms','Business and Launch','Shared Development'])assert.ok(js.includes("['"+realm+"'"),realm+' realm missing');
 assert.match(js,/const realmForArea=area=>REALM_GROUPS\.find/);
 assert.match(js,/filters\.realm!=='all'&&realmForArea/);
 assert.match(js,/realm-task-group/);
 assert.match(html,/id="filter-realm"/);
 assert.match(html,/realm is assigned automatically from the selected workstream/i);
 if(css.includes("@import url("))assert.match(css,/@import url\("https:\/\/cdn\.jsdelivr\.net\/gh\/xxxghostfacekidxxx-glitch\/knightfallthemeengine@[a-f0-9]+\/src\/compat\/knightfall-public\/ai-handoff\.css"\)/);
 else assert.match(css,/\.realm-task-group/);
 assert.match(js,/\['Release & QA','Mobile & Operations','Security & Accounts'\]/);
 assert.match(js,/\['Creator Tools','Open Source Arsenal','Gothic Theme & UX'\]/);
 assert.match(js,/\['Arcade Reliability','Arcade Originals','Cards & Turn Games'\]/);
});
