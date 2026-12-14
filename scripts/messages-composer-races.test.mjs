import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const html=readFileSync('public/messages.html','utf8');
function deferred(){let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return {promise,resolve,reject}}
function harness(){
 const nodes=new Map(),drafts=new Map();const $=s=>{if(!nodes.has(s))nodes.set(s,{value:'',style:{},addEventListener(type,fn){this[type]=fn},focus(){},dispatchEvent(){},hidden:false,disabled:false});return nodes.get(s)};
 const request=deferred(),uploadStarted=deferred(),posts=[],deleted=[],deliveryQueue=new Map();let deliverySequence=0;
 const c={$ ,window:{},currentId:1,historyPinnedConversationId:null,replyToMessageId:null,composerEpoch:1,attachmentPickerConversation:null,attachmentDrafts:new Map(),persistInboxAttachmentDrafts(){},deliveryQueue,beginDelivery(id){const key=++deliverySequence;deliveryQueue.set(key,{id});return key;},finishDelivery(key){deliveryQueue.delete(key);},messageSendQueues:new Map(),conversationDrafts:drafts,persistConversationDrafts:()=>{},rememberConversationDraft:(id,value)=>{if(value)drafts.set(id,value);else drafts.delete(id);},pendingAttachments:[],attachmentUploads:0,typingHandle:null,clearTimeout,Set,Number,JSON,Event,document:{hidden:false},console,
 activeConversation:()=>({}),status(){},drawPendingAttachments(){},sendTypingState:async()=>{},loadConversations:async()=>{},refreshCurrent:async()=>{},
 KnightfallPhotoUpload:{prepareAttachment:async file=>file},api:async(path,opts)=>{posts.push({path,opts});return request.promise},uploadAttachment:async()=>{uploadStarted.resolve();return request.promise},deletePendingAttachment:async id=>deleted.push(id)};
 vm.createContext(c);vm.runInContext(html.slice(html.indexOf('$("#composer").onsubmit='),html.indexOf('\nfunction drawPendingAttachments')),c);
 vm.runInContext(html.slice(html.indexOf('$("#attachment-input").addEventListener'),html.indexOf('\n$("#pending-attachments").addEventListener')),c);
 return {c,$,request,uploadStarted,posts,deleted};
}
test('late send keeps another conversation draft and attachments intact',async()=>{
 const h=harness();h.$('#body').value='first draft';h.c.conversationDrafts.set(1,'first draft');h.c.pendingAttachments=[{id:5}];
 const send=h.$('#composer').onsubmit({preventDefault(){}});await Promise.resolve();
 h.c.currentId=2;h.$('#body').value='second draft';h.c.pendingAttachments=[{id:6}];
 h.request.resolve({});await send;
 assert.equal(h.$('#body').value,'second draft');assert.equal(h.c.pendingAttachments[0].id,6);assert.equal(h.c.conversationDrafts.has(1),false);assert.equal(h.posts.length,1);assert.match(h.posts[0].path,/\/1$/);
});
test('keyboard resubmit cannot send twice while request is pending',async()=>{
 const h=harness();h.$('#body').value='hello';const event={preventDefault(){}};
 const send=h.$('#composer').onsubmit(event);await h.$('#composer').onsubmit(event);h.request.resolve({});await send;assert.equal(h.posts.length,1);
});
test('failed send retains draft and releases sending lock',async()=>{
 const h=harness();h.$('#body').value='keep me';const send=h.$('#composer').onsubmit({preventDefault(){}});h.request.reject(Error('network'));await send;assert.equal(h.$('#body').value,'keep me');assert.equal(h.c.deliveryQueue.size,0);
});
for(const returnToOriginal of [false,true])test('late upload stays with the original conversation'+(returnToOriginal?' after switching back':''),async()=>{
 const h=harness();h.c.attachmentPickerConversation=1;
 const upload=h.$('#attachment-input').change({isTrusted:true,target:{files:[{name:'photo.jpg'}],value:'file'}});
 await h.uploadStarted.promise;h.c.currentId=2;h.c.pendingAttachments=[{id:6}];
 if(returnToOriginal){h.c.currentId=1;h.c.pendingAttachments=[];}
 h.request.resolve({id:9});await upload;
 if(returnToOriginal){assert.equal(h.c.pendingAttachments.length,1);assert.equal(h.c.pendingAttachments[0].id,9);}
 else{assert.equal(h.c.pendingAttachments.length,1);assert.equal(h.c.pendingAttachments[0].id,6);assert.equal(h.c.attachmentDrafts.get(1)[0].id,9);}
 assert.deepEqual(h.deleted,[]);assert.equal(h.c.attachmentUploads,0);
});
test('attachment refresh leaves older history attachments intact outside its request window',async()=>{
 const nodes=Array.from({length:105},(_,i)=>({isConnected:true,dataset:{message:String(i+1)},box:{innerHTML:'saved-'+i},querySelector(){return this.box}}));
 const c={currentId:1,conversationLoadToken:0,Number,Map,Promise,console,navigator:{},window:{addEventListener(){}},document:{addEventListener(){},hidden:false},updateScrollLatest(){},API:'https://example.test',esc:String,$:selector=>selector==="#messages"?{addEventListener(){},querySelectorAll:()=>nodes,contains:()=>true}:{addEventListener(){},querySelectorAll:()=>[],querySelector:()=>null,classList:{contains:()=>false},contains:()=>true},api:async()=>({attachments:[]})};vm.createContext(c);
 vm.runInContext(html.slice(html.indexOf('const messageMetadataRefreshes=new Map();'),html.indexOf('\n$("#body").addEventListener("keydown"')),c);await c.refreshAttachments();
 assert.equal(nodes[0].box.innerHTML,'saved-0');assert.equal(nodes[4].box.innerHTML,'saved-4');assert.equal(nodes[5].box.innerHTML,'');
});
test('reactions refresh leaves older history reactions intact outside its request window',async()=>{
 const nodes=Array.from({length:55},(_,i)=>({isConnected:true,dataset:{message:String(i+1)},classList:{contains:()=>false},box:{innerHTML:'saved-'+i},querySelector(){return this.box}}));
 const c={currentId:1,conversationLoadToken:0,Number,Map,Promise,console,navigator:{},window:{addEventListener(){}},document:{addEventListener(){},hidden:false},updateScrollLatest(){},esc:String,$:selector=>selector==="#messages"?{addEventListener(){},querySelectorAll:()=>nodes,contains:()=>true}:{addEventListener(){},querySelectorAll:()=>[],querySelector:()=>null,classList:{contains:()=>false},contains:()=>true},api:async()=>({reactions:[]})};vm.createContext(c);
 vm.runInContext(html.slice(html.indexOf('const messageMetadataRefreshes=new Map();'),html.indexOf('\n$("#body").addEventListener("keydown"')),c);await c.refreshReactions();
 assert.equal(nodes[0].box.innerHTML,'saved-0');assert.equal(nodes[4].box.innerHTML,'saved-4');assert.equal(nodes[5].box.innerHTML,'');
});

test('second message can send before slow inbox refresh completes',async()=>{
 const h=harness();
 const refresh=deferred();
 h.c.loadConversations=()=>refresh.promise;
 h.$('#body').value='first';
 const first=h.$('#composer').onsubmit({preventDefault(){}});
 h.request.resolve({});
 await first;
 assert.equal(h.c.deliveryQueue.size,0,'delivery lock must release after POST, not refresh');
 h.$('#body').value='second';
 const second=h.$('#composer').onsubmit({preventDefault(){}});
 await second;
 assert.equal(h.posts.length,2,'same conversation accepts consecutive messages without leaving');
 refresh.resolve();
});

test('reaction and attachment metadata refreshes each coalesce bursts and run one trailing refresh',async()=>{
 const start=html.indexOf('const messageMetadataRefreshes=new Map();');
 const end=html.indexOf('async function performRefreshReactions',start);
 assert.ok(start>=0&&end>start,'metadata refresh coordinator is present');
 const c={currentId:1,Number,Map,Promise};vm.createContext(c);
 vm.runInContext(html.slice(start,end),c);
 for(const kind of ['reactions','attachments']){
  let release,calls=0;
  const first=new Promise(resolve=>{release=resolve});
  const work=async()=>{calls++;if(calls===1)await first;};
  const one=c.coalesceMessageMetadataRefresh(kind,1,work);
  const two=c.coalesceMessageMetadataRefresh(kind,1,work);
  const three=c.coalesceMessageMetadataRefresh(kind,1,work);
  assert.equal(calls,1,kind+': only one request starts immediately');
  release();await Promise.all([one,two,three]);
  assert.equal(calls,2,kind+': a burst during the request produces exactly one trailing refresh');
 }
});


test('live event queue coalesces duplicate conversation work and keeps the newest read cursor',()=>{
 const start=html.indexOf('function queueLiveInboxEvent(event){');
 const end=html.indexOf('function scheduleLiveInboxUpdate(event){',start);
 assert.ok(start>=0&&end>start,'live event queue helper is present');
 const c={liveInboxEvents:new Map(),liveInboxNeedsResync:false,MAX_LIVE_EVENT_BATCH:200,Number,Map};
 vm.createContext(c);
 vm.runInContext(html.slice(start,end),c);
 c.queueLiveInboxEvent({kind:'message',conversationId:4,messageId:10,action:'created'});
 c.queueLiveInboxEvent({kind:'message',conversationId:4,messageId:11,action:'edited'});
 c.queueLiveInboxEvent({kind:'message',conversationId:5,messageId:12,action:'created'});
 c.queueLiveInboxEvent({kind:'read',conversationId:4,messageId:10});
 c.queueLiveInboxEvent({kind:'read',conversationId:4,messageId:8});
 c.queueLiveInboxEvent({kind:'read',conversationId:4,messageId:14});
 const queued=[...c.liveInboxEvents.values()];
 assert.equal(queued.filter(event=>event.kind==='message').length,2,'one transcript refresh signal per affected conversation');
 assert.equal(queued.find(event=>event.kind==='read').messageId,14,'read cursor never moves backwards within a burst');
 for(let id=100;id<301;id++)c.queueLiveInboxEvent({kind:'message',conversationId:id,messageId:id});
 assert.equal(c.liveInboxEvents.size,0,'oversized event bursts are discarded in favor of authoritative resync');
 assert.equal(c.liveInboxNeedsResync,true,'overflow schedules a full resync instead of trusting an incomplete event batch');
});

test('typing state retries after a transient request failure',async()=>{
 const start=html.indexOf('function sendTypingState(typing,conversationId=currentId){');
 const end=html.indexOf('const typingRefreshesByConversation=new Map();',start);
 assert.ok(start>=0&&end>start,'serialized typing sender is present');
 let calls=0;
 const c={currentId:3,Number,Map,JSON,typingStateByConversation:new Map(),typingRequestsByConversation:new Map(),
  api:async()=>{calls++;if(calls===1)throw Error('temporary network failure');return{}}
 };
 vm.createContext(c);vm.runInContext(html.slice(start,end),c);
 await c.sendTypingState(true,3);
 assert.equal(c.typingStateByConversation.has(3),false,'failed optimistic state is cleared');
 await c.sendTypingState(true,3);
 assert.equal(calls,2,'the next typing activity can retry instead of being suppressed by stale state');
 assert.equal(c.typingStateByConversation.get(3),true);
});

test('typing sender drains the latest intent when an earlier request fails',async()=>{
 const start=html.indexOf('function sendTypingState(typing,conversationId=currentId){');
 const end=html.indexOf('const typingRefreshesByConversation=new Map();',start);
 let rejectFirst,calls=[];
 const first=new Promise((resolve,reject)=>{rejectFirst=reject});
 const c={currentId:3,Number,Map,JSON,typingStateByConversation:new Map(),typingRequestsByConversation:new Map(),
  api:(path,options)=>{const typing=JSON.parse(options.body).typing;calls.push(typing);return calls.length===1?first:Promise.resolve({})}
 };
 vm.createContext(c);vm.runInContext(html.slice(start,end),c);
 const starting=c.sendTypingState(true,3);
 c.sendTypingState(false,3);
 rejectFirst(Error('temporary network failure'));
 await starting;
 assert.deepEqual(calls,[true,false],'the newest stop intent is sent after the failed start settles');
 assert.equal(c.typingStateByConversation.get(3),false);
});

test('typing indicator polling avoids rewriting unchanged DOM state',async()=>{
 const start=html.indexOf('const typingRefreshesByConversation=new Map();');
 const end=html.indexOf('const composerField=',start);
 assert.ok(start>=0&&end>start,'typing refresh controller is present');
 let textValue='stale typing state',hiddenValue=true,textWrites=0,hiddenWrites=0,calls=0;
 const indicator={get textContent(){return textValue},set textContent(value){textWrites++;textValue=value},get hidden(){return hiddenValue},set hidden(value){hiddenWrites++;hiddenValue=value}};
 const c={currentId:9,conversationLoadToken:4,Number,Map,Promise,console,document:{hidden:false},
  $:selector=>{assert.equal(selector,'#typing-indicator');return indicator},
  api:async()=>{calls++;return{typing:[{display_name:'Alex'}]}}
 };
 vm.createContext(c);
 vm.runInContext(html.slice(start,end),c);
 await c.refreshTyping();
 await c.refreshTyping();
 assert.equal(calls,2,'polling still refreshes authoritative typing state');
 assert.equal(textValue,'Alex is typing…');
 assert.equal(hiddenValue,false);
 assert.equal(textWrites,1,'unchanged label is not assigned again');
 assert.equal(hiddenWrites,1,'unchanged visibility is not assigned again');
});


test('rapid composer input batches visual work into one frame without synchronous layout reads',()=>{
 const prefix='composerField.addEventListener("input",()=>{';
 const start=html.indexOf(prefix);
 const end=html.indexOf('});document.querySelectorAll("[data-inbox-filter]")',start);
 assert.ok(start>=0&&end>start,'composer input handler is present');
 const body=html.slice(start+prefix.length,end);
 let frameCalls=0,frameCallback=null,scrollReads=0,timerId=0;
 const timers=new Map();
 const field={value:'',style:{},get scrollHeight(){scrollReads++;return 48}};
 const count={textContent:''},draftCount={textContent:''};
 const c={
  composerField:field,characterCount:count,currentId:1,composerVisualFrame:0,
  nativeComposerSizing:true,requestAnimationFrame:fn=>{frameCalls++;frameCallback=fn;return frameCalls},
  clearTimeout:id=>timers.delete(id),setTimeout:fn=>{const id=++timerId;timers.set(id,fn);return id},
  draftWorkHandle:null,typingStartHandle:null,typingHandle:null,lastTypingSentAt:0,
  conversationDrafts:new Map(),persistConversationDrafts(){},conversationList:{querySelector(){return null}},
  pendingAttachments:[],conversations:[],hasConversationDraft(){return false},draftCount,
  typingStateByConversation:new Map(),sendTypingState(){},Date,Number,String
 };
 vm.createContext(c);
 const onInput=vm.runInContext('(()=>{'+body+'})',c);
 for(let i=0;i<100;i++){field.value='message '+i;onInput();}
 assert.equal(frameCalls,1,'one visual frame is scheduled for a burst of keystrokes');
 assert.equal(scrollReads,0,'native sizing avoids synchronous scrollHeight reads');
 assert.equal(timers.size,3,'draft persistence, typing start, and typing stop each have one pending timer');
 frameCallback();
 assert.equal(count.textContent,'10 / 4,000','the coalesced frame paints the newest character count');
 assert.equal(scrollReads,0,'the native sizing path remains free of layout reads after the frame');
});
