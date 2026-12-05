import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../public/arcade-save.js',import.meta.url),'utf8');
const deferred=()=>{let resume;const done=new Promise(resolve=>{resume=resolve});return {done,resume};};
async function fixture({scoreTarget=false}={}){
 let user={id:1}, fail=false, conflict=false, writes=0, authCalls=0, scoreReads=0, row=null, waitOnProgress=null, waitOnScore=null;
 const context={document:{getElementById:id=>scoreTarget&&id==='best'?{textContent:'0'}:null,readyState:'complete'},location:{pathname:'/game'},window:{},fetch:async(url,opts)=>{
 if(url.endsWith('/api/auth/me')){authCalls++;if(fail)throw Error('offline');return Response.json({user});}
 if(url.includes('/api/arcade/scores')){if(opts.method!=='POST')scoreReads++;if(opts.method==='POST'&&waitOnScore)await waitOnScore.done;return Response.json({mine:[],score:{best_score:10}});}
 if(opts.method==='PUT'){writes++;return conflict?Response.json({error:'conflict'},{status:409}):Response.json({revision:2});}
 const snapshot=row;if(waitOnProgress)await waitOnProgress.done;return Response.json({saves:snapshot?[snapshot]:[]});
 }};
 vm.runInNewContext(source,context);
 const api=context.window.AshFallArcade;await api.ready;
 return {api,setUser:v=>user=v,setFail:v=>fail=v,setConflict:v=>conflict=v,setRow:v=>row=v,writes:()=>writes,authCalls:()=>authCalls,scoreReads:()=>scoreReads,holdProgress:()=>waitOnProgress=deferred(),holdScore:()=>waitOnScore=deferred()};
}
test('initial arcade session reuses the shared per-document identity promise',async()=>{
 const f=await fixture();assert.equal(f.authCalls(),1);
 await f.api.refreshUser(false);assert.equal(f.authCalls(),1);
 assert.ok(source.includes('/api/arcade/scores?mine_only=1'));
 assert.match(source,/expected_user_id:Number\(signedInUser\.id\)/);
});
test('game pages without a personal score display skip the score-list request',async()=>{
 const f=await fixture();assert.equal(f.authCalls(),1);assert.equal(f.scoreReads(),0);
});
test('game pages with a personal score display hydrate it once',async()=>{
 const f=await fixture({scoreTarget:true});assert.equal(f.scoreReads(),1);
});
test('cloud progress reads request only the selected save slot',async()=>{
 const f=await fixture();await f.api.loadProgress('game','autosave');
 assert.match(source,/\/api\/arcade\/progress\?game=\+encodeURIComponent\(gameKey\)\+"&save_key="\+encodeURIComponent\(saveKey\)/);
});
test('failed authentication refresh clears account and blocks uploads',async()=>{
 const f=await fixture();f.setFail(true);await f.api.refreshUser();
 assert.equal(f.api.user,null);await assert.rejects(f.api.saveProgress('game',{}));assert.equal(f.writes(),0);
});
test('conflict cannot be silently retried with a newer revision',async()=>{
 const f=await fixture();await f.api.loadProgress('game');f.setConflict(true);
 await assert.rejects(f.api.saveProgress('game',{}));f.setConflict(false);
 await assert.rejects(f.api.saveProgress('game',{}),/reload progress/);assert.equal(f.writes(),1);
 await f.api.loadProgress('game');await f.api.saveProgress('game',{});assert.equal(f.writes(),2);
});
test('unsupported remote payload is not mistaken for an empty slot',async()=>{
 const f=await fixture();f.setRow({save_key:'autosave',revision:1,save_data:'legacy'});
 await assert.rejects(f.api.loadProgress('game'),/unsupported format/);
});
test('leaderboard score does not blindly write an unrestored slot after account switch',async()=>{
 const f=await fixture();await f.api.loadProgress('game');f.setUser({id:2});await f.api.refreshUser();
 const result=await f.api.recordScore('game',10);assert.equal(result.saved,true);assert.equal(result.progressSaved,false);assert.equal(f.writes(),0);
});

test('score-only submission leaves a known cloud revision untouched',async()=>{
 const f=await fixture();f.setRow({save_key:'autosave',revision:4,save_data:{day:7}});
 await f.api.loadProgress('game');
 const result=await f.api.recordScoreOnly('game',10);
 assert.equal(result.saved,true);assert.equal(result.progressSaved,false);assert.equal(f.writes(),0);
});
test('a delayed restore is rejected after an account switch, even if the first account returns',async()=>{
 const f=await fixture();f.setRow({save_key:'autosave',revision:4,save_data:{day:7}});
 const gate=f.holdProgress(),restore=f.api.loadProgress('game');
 f.setUser({id:2});await f.api.refreshUser();
 f.setUser({id:1});await f.api.refreshUser();
 gate.resume();
 await assert.rejects(restore,/account changed/);
 const result=await f.api.recordScore('game',10);assert.equal(result.progressSaved,false);assert.equal(f.writes(),0);
});
test('a pending score post cannot reuse the next account’s observed save revision',async()=>{
 const f=await fixture();await f.api.loadProgress('game');
 const gate=f.holdScore(),finish=f.api.recordScore('game',10,{serialized:{day:12}});
 f.setUser({id:2});await f.api.refreshUser();await f.api.loadProgress('game');
 gate.resume();
 const result=await finish;
 assert.equal(result.saved,true);assert.equal(result.progressSaved,false);assert.equal(f.writes(),0);
});
test('checking an empty slot under a previous account cannot be followed by a progress write',async()=>{
 const f=await fixture(),gate=f.holdProgress(),write=f.api.saveProgress('game',{day:2});
 f.setUser({id:2});await f.api.refreshUser();gate.resume();
 await assert.rejects(write,/account changed/);assert.equal(f.writes(),0);
});

const bridge=readFileSync(new URL('../public/arcade/hosted/arcade-account-bridge.js',import.meta.url),'utf8');
async function bridgeFixture({remote=null,canApply=true}={}){
 const listeners=new Map(),posts=[],imports=[];
 const elem=()=>({dataset:{},children:[],textContent:'',style:{},append(...nodes){this.children.push(...nodes);},
  appendChild(node){this.children.push(node);},setAttribute(){},className:''});
 const body=elem(),head=elem();
 body.insertBefore=node=>body.children.unshift(node);
 const script={dataset:{gameId:'game',scoreMode:'completion'}};
 const document={currentScript:script,title:'Test cabinet',head,body,createElement:elem,scripts:[script],
  querySelector:()=>null,addEventListener:(type,fn)=>listeners.set(type,fn)};
 const api={user:{id:1},ready:Promise.resolve(),loadProgress:async()=>remote,
  refreshUser:async()=>{},recordScore:async(...args)=>{assert.equal(args[3].saveGameProgress,true);posts.push({kind:'score-and-save',progress:args[2]});return {saved:true,progressSaved:true};},
  recordScoreOnly:async()=>{posts.push({kind:'score-only'});return {saved:true,progressSaved:false};}};
 const window={AshFallArcade:api,exportSaveState:()=>({day:1}),importSaveState:state=>{imports.push(state);return canApply;}};
 vm.runInNewContext(bridge,{window,document,navigator:{userAgent:'test'},location:{pathname:'/arcade/hosted/game/index.html'},setInterval:()=>0});
 await new Promise(resolve=>setImmediate(resolve));
 return {api,imports,posts,message:()=>body.children.at(-1).textContent,async finish(){
  listeners.get('ashfall:arcade-finished')({detail:{gameId:'game',score:10}});
  await new Promise(resolve=>setImmediate(resolve));
 }};
}
test('a rejected save import allows leaderboard score but never exports replacement progress',async()=>{
 const f=await bridgeFixture({remote:{serialized:{day:7}},canApply:false});
 assert.match(f.message(),/autosave paused/);
 await f.finish();assert.equal(f.imports.length,1);assert.equal(f.posts.length,1);
 assert.equal(f.posts[0].progress,undefined);
 assert.equal(f.posts[0].kind,'score-only');
 assert.match(f.message(),/Cloud progress was left unchanged/);
});
test('finishing with accepted cloud state still submits progress',async()=>{
 const f=await bridgeFixture({remote:{serialized:{day:7}}});
 await f.finish();assert.equal(f.posts.length,1);
 assert.equal(f.posts[0].progress.serialized.day,1);assert.equal(f.posts[0].kind,'score-and-save');
});
test('a run that began under a different account stays local',async()=>{
 const f=await bridgeFixture();
 f.api.refreshUser=async()=>{f.api.user={id:2};};
 await f.finish();assert.equal(f.posts.length,0);
 assert.match(f.message(),/Account changed/);
});

test('an older cached helper cannot accidentally write when a restore was rejected',async()=>{
 const f=await bridgeFixture({remote:{serialized:{day:7}},canApply:false});
 delete f.api.recordScoreOnly;
 await f.finish();assert.equal(f.posts.length,0);
 assert.match(f.message(),/Cloud progress was left unchanged/);
});

test('an older cached cabinet bridge posts a score without replacing saved progress',async()=>{
 const f=await fixture();await f.api.loadProgress('game');
 const result=await f.api.recordScore('game',10,{source:'account-bridge',serialized:{day:1}});
 assert.equal(result.saved,true);assert.equal(result.progressSaved,false);assert.equal(f.writes(),0);
});
