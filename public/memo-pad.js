/* Knightfall Memo Pad. Private cloud notes and explicit member-to-member sharing.
   All user text is written with textContent/value, never interpolated into HTML. */
(()=>{'use strict';
const API='https://api.ash-fall.com',LIMIT=4000,DELAY=900;
const make=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=String(text);return el};
const api=async(path,options={})=>{
 const result=await fetch(API+path,{credentials:'include',cache:'no-store',...options,
  headers:{'content-type':'application/json',...(options.headers||{})}});
 const data=await result.json().catch(()=>({}));
 if(!result.ok){const err=new Error(data.error||'Request failed ('+result.status+').');err.status=result.status;throw err}
 return data;
};
function mount(host,{compact=false}={}){
 if(!host||host.dataset.memoMounted)return null;host.dataset.memoMounted='true';host.classList.add('kf-memo-app');if(compact)host.classList.add('compact');
 host.replaceChildren();
 let notes=[],selected=null,dirty=false,saving=false,savePromise=null,saveTimer=0,lookupTimer=0,lookupToken=0,recipient='',recipientName='',isSignedIn=false,account='',myUsername='',rev=0,disposed=false;
 const h=make('div','memo-heading'),title=make('h2','',compact?'📝 Memo Pad':'THE MEMO PAD'),subtitle=make('p','',compact?'Scratch it down. Send it when you mean it.':'Private notes for your Knightfall account. Quick-send any memo to another member.');
 h.append(title,subtitle);
 const bar=make('div','memo-toolbar'),newButton=make('button','memo-button primary','+ New'),saveButton=make('button','memo-button','Save memo'),refreshButton=make('button','memo-button subtle','↻ Refresh');
 for(const b of [newButton,saveButton,refreshButton])b.type='button';bar.append(newButton,saveButton,refreshButton);
 const status=make('p','memo-status','Loading your memos…');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const content=make('div','memo-content'),listbox=make('div','memo-list'),editor=make('div','memo-editor');
 listbox.setAttribute('aria-label','Saved memos');
 const noteTitle=make('input','memo-title'),body=make('textarea','memo-body');
 noteTitle.placeholder='Memo title';noteTitle.maxLength=100;noteTitle.setAttribute('aria-label','Memo title');
 body.placeholder='Write anything you need to remember…';body.maxLength=LIMIT;body.rows=compact?7:12;body.setAttribute('aria-label','Memo text');
 const counter=make('small','memo-counter','0 / 4,000 characters');
 const deleteButton=make('button','memo-button danger','Delete memo');deleteButton.type='button';
 const editorFoot=make('div','memo-editor-footer');editorFoot.append(counter,deleteButton);
 editor.append(noteTitle,body,editorFoot);content.append(listbox,editor);
 const sendBox=make('section','memo-send-box'),sendHeading=make('h3','','↗ Quick Send to a Member');
 const info=make('p','','Sends a copy to their separate Memo Mail inbox, not the live chat. Your saved note stays private until you send it.');
 const recipientLabel=make('label','','Find a member');
 const search=make('input','memo-member-search');search.type='search';search.autocomplete='off';search.placeholder='Search username or display name…';search.maxLength=80;
 recipientLabel.append(search);
 const results=make('div','memo-member-results');results.setAttribute('aria-label','Member search results');
 const chosen=make('div','memo-chosen');const sendButton=make('button','memo-button primary','Send memo →');sendButton.type='button';sendButton.disabled=true;
 const sendFoot=make('div','memo-send-foot'),inboxLink=make('a','memo-inbox-link','Open Memo Mail ↗');
 inboxLink.href='/memo-pad.html?tab=inbox&box=sent';sendFoot.append(sendButton,inboxLink);
 sendBox.append(sendHeading,info,recipientLabel,results,chosen,sendFoot);
 // Explicitly publish a COPY: the source memo remains account-private.
 const publishBox=make('section','memo-publish-box');
 const publishHeading=make('h3','','↗ Send this memo somewhere useful');
 const publishInfo=make('p','', 'Private journal stays yours. Tasks and Between the Flames notes are visible to your authorized project partner.');
 const publishActions=make('div','memo-publish-actions');
 const destinations=[
  {id:'journal',label:'🔒 Private journal'},
  {id:'task',label:'☑ Shared task list'},
  {id:'flames',label:'🔥 Between the Flames'}
 ];
 const publishButtons=destinations.map(destination=>{
  const b=make('button','memo-button',destination.label);
  b.type='button';b.dataset.publishDestination=destination.id;b.disabled=true;
  publishActions.append(b);return b;
 });
 publishBox.append(publishHeading,publishInfo,publishActions);
 const auth=make('div','memo-auth');auth.hidden=true;
 const signLink=make('a','memo-button primary','Sign in to use Memo Pad');signLink.href='/auth.html?next='+encodeURIComponent(location.pathname+location.search);
 auth.append(make('p','','Memo Pad saves private notes to your account and sends through the member inbox.'),signLink);
 host.append(h,bar,status,content,publishBox,sendBox,auth);
 const say=(msg,err=false)=>{status.textContent=msg;status.dataset.error=err?'true':'false'};
 function updateSend(){const text=body.value.trim(),headline=noteTitle.value.trim()||'Untitled memo',full='📝 '+headline+'\n\n'+text;
  sendButton.disabled=!isSignedIn||!recipient||!text||full.length>LIMIT||saving;
  for(const button of publishButtons)button.disabled=!isSignedIn||!text||saving;
  counter.textContent=body.value.length.toLocaleString()+' / 4,000 characters';
  if(text&&full.length>LIMIT)chosen.textContent='Shorten your memo: its title and body must total 4,000 characters to send.';
 }
 function clearRecipient(){recipient='';recipientName='';chosen.textContent='';results.replaceChildren();updateSend()}
 function drawList(){
  listbox.replaceChildren();
  const heading=make('div','memo-list-heading','MY NOTES · '+notes.length+'/100');listbox.append(heading);
  if(!notes.length){listbox.append(make('p','memo-empty','No memos yet. Write one and hit Save.'));return}
  for(const memo of notes){
   const button=make('button','memo-list-item'+(selected===memo.id?' active':''));
   button.type='button';button.dataset.memoId=String(memo.id);
   button.append(make('strong','',memo.title||'Untitled memo'),make('small','',(memo.body||'').slice(0,72)||'Empty memo'));
   button.addEventListener('click',async()=>{
    if(selected===memo.id)return;
    if(dirty&&!await commit())return;
    selected=memo.id;choose(memo);drawList();
   });listbox.append(button);
  }
 }
 function choose(memo){
  noteTitle.value=memo?.title||'';body.value=memo?.body||'';dirty=false;rev++;clearRecipient();
  deleteButton.disabled=!memo;updateSend();
 }
 function disable(disabled){
  for(const element of [newButton,saveButton,refreshButton,noteTitle,body,search])element.disabled=disabled;
  deleteButton.disabled=disabled||!selected;
  if(disabled){sendButton.disabled=true;for(const button of publishButtons)button.disabled=true}
  else updateSend();
 }
 async function refresh({initial=false}={}){
  try{
   const me=window.KnightfallIdentity?.available===true?await window.KnightfallIdentity.initial():await api('/api/auth/me');isSignedIn=!!me?.user;
   if(!isSignedIn){
    auth.hidden=false;content.hidden=true;bar.hidden=true;sendBox.hidden=true;publishBox.hidden=true;say('Sign in to save or share private memos.');
    return;
   }
   const uid=String(me.user.id||me.user.user_id||me.user.username||'member');
   if(account&&account!==uid){notes=[];selected=null;choose(null)}
   account=uid;myUsername=String(me.user.username||'').toLowerCase();auth.hidden=true;content.hidden=false;bar.hidden=false;sendBox.hidden=false;publishBox.hidden=false;
   const data=await api('/api/memos');
   notes=Array.isArray(data.memos)?data.memos:[];
   const current=notes.find(m=>m.id===selected);
   selected=current?.id??notes[0]?.id??null;
   choose(current||notes[0]||null);drawList();disable(false);say(notes.length?'Memos synced to your account.':'Start writing your first memo.');
  }catch(e){say(e.message||'Could not load memos.',true);disable(false);if(e.status===401){auth.hidden=false;content.hidden=true;sendBox.hidden=true;publishBox.hidden=true;bar.hidden=true}}
 }
 async function commit(){
  clearTimeout(saveTimer);saveTimer=0;
  if(!isSignedIn)return false;
  if(savePromise){const wasSaved=await savePromise;if(!wasSaved)return false;if(dirty)return commit();return true;}
  if(!dirty){say(selected?'All changes saved.':'Write a memo to save.');return true}
  const titleText=(noteTitle.value.trim()||'Untitled memo'),bodyText=body.value.trimEnd(),localRev=rev,id=selected;
  if(!bodyText.trim()&&!noteTitle.value.trim()){say('Write something before saving.',true);return false}
  if(notes.length>=100&&!id){say('Memo limit is 100. Delete one before adding another.',true);return false}
  saving=true;saveButton.disabled=true;updateSend();say('Saving…');
  savePromise=(async()=>{
   try{
    const data=await api(id?'/api/memos/'+id:'/api/memos',{method:id?'PATCH':'POST',body:JSON.stringify({title:titleText,body:bodyText})});
    const saved=data.memo;if(!saved)throw Error('Memo save did not return an entry.');
    const ix=notes.findIndex(m=>m.id===saved.id);
    if(ix>=0)notes[ix]=saved;else notes.unshift(saved);
    notes.sort((a,b)=>String(b.updated_at).localeCompare(String(a.updated_at)));
    if(selected===id){selected=saved.id;dirty=localRev!==rev;}
    drawList();say(dirty?'Saved. More edits pending…':'Saved privately ✓');
    document.dispatchEvent(new CustomEvent('kf:memos-updated',{detail:{source:host}}));
    if(dirty)scheduleSave();
    return true;
   }catch(error){say(error.message||'Memo could not be saved.',true);return false}
   finally{saving=false;savePromise=null;saveButton.disabled=false;updateSend()}
  })();
  const completed=await savePromise;
  if(completed&&dirty)return commit();
  return completed;
 }
 async function publishMemo(destination){
  if(!isSignedIn){say('Sign in before posting this memo.',true);return}
  if(dirty&&!await commit())return; // Never share an unsaved draft by accident.
  if(!selected){say('Save this memo before publishing it.',true);return}
  const headline=noteTitle.value.trim()||'Untitled memo',text=body.value.trim();
  if(!text){say('Write a memo before publishing.',true);return}
  const shared='📝 '+headline+'\n\n'+text;
  if(destination==='task'&&text.length>3000){say('Shared tasks allow 3,000 characters. Shorten this memo before adding a task.',true);return}
  if(destination==='flames'&&shared.length>4000){say('Between the Flames notes allow 4,000 characters including the memo title.',true);return}
  if(destination!=='journal'&&!confirm('Post a copy to the SHARED '+(destination==='task'?'task list':'Between the Flames notes')+'? Your collaborator will be able to read it.'))return;
  const url=destination==='journal'?'/api/die-ary/entries':destination==='task'?'/api/ai-handoff/tasks':'/api/ai-handoff/notes';
  const data=destination==='journal'?{title:headline,body:text}:
   destination==='task'?{title:headline,details:text,status:'todo',priority:'normal',area:'Memo Pad',verification:'needs_review'}:
   {body:shared,category:'update'};
  for(const button of publishButtons)button.disabled=true;
  say(destination==='journal'?'Saving to your private journal…':'Posting a shared copy…');
  try{
   await api(url,{method:'POST',body:JSON.stringify(data)});
   say(destination==='journal'?'Copied to your private Die-ary ✓':
    destination==='task'?'Added to the shared task list ✓':'Posted to Between the Flames ✓');
   // Retain the original account-owned memo and allow independent destinations.
   document.dispatchEvent(new CustomEvent('kf:memo-published',{detail:{source:host,destination,memo_id:selected}}));
  }catch(e){say('Memo was not published: '+(e.message||'Request failed.')+' Your original is safe.',true)}
  finally{updateSend()}
 }
 publishButtons.forEach(button=>button.addEventListener('click',()=>{void publishMemo(button.dataset.publishDestination)}));
 function scheduleSave(){clearTimeout(saveTimer);if(isSignedIn&&dirty)saveTimer=setTimeout(()=>{void commit()},DELAY)}
 const edit=()=>{dirty=true;rev++;counter.textContent=body.value.length.toLocaleString()+' / 4,000 characters';updateSend();scheduleSave()};
 noteTitle.addEventListener('input',edit);body.addEventListener('input',edit);
 saveButton.addEventListener('click',()=>{dirty=true;void commit()});
 newButton.addEventListener('click',async()=>{
  if(dirty&&!await commit())return;
  selected=null;choose(null);drawList();noteTitle.focus();say('New memo. Type to save.');
 });
 refreshButton.addEventListener('click',async()=>{if(dirty&&!await commit())return;await refresh()});
 deleteButton.addEventListener('click',async()=>{
  if(!selected||!isSignedIn)return;
  if(!confirm('Delete this memo? This cannot be undone.'))return;
  const id=selected;clearTimeout(saveTimer);
  try{await api('/api/memos/'+id,{method:'DELETE'});notes=notes.filter(m=>m.id!==id);selected=notes[0]?.id??null;choose(notes[0]||null);drawList();say('Memo deleted.');document.dispatchEvent(new CustomEvent('kf:memos-updated',{detail:{source:host}}))}
  catch(e){say(e.message,true)}
 });
 function renderMembers(users){
  results.replaceChildren();
  if(!users.length){results.append(make('p','memo-empty','No matching active members.'));return}
  for(const u of users){
   if(!/^[a-z0-9_]{3,24}$/.test(String(u.username||'')))continue;
   const b=make('button','memo-member-result');b.type='button';
   b.append(make('strong','','@'+u.username),make('small','',u.display_name||'Knightfall member'));
   b.addEventListener('click',()=>{
    recipient=u.username;recipientName=u.display_name||u.username;
    chosen.textContent='Sending to @'+recipient+' ('+recipientName+')';
    results.replaceChildren();search.value='@'+recipient;updateSend();
   });results.append(b);
  }
 }
 search.addEventListener('input',()=>{
  clearTimeout(lookupTimer);lookupToken++;clearRecipient();
  const q=search.value.trim().replace(/^@/,'').slice(0,80);if(q.length<2)return;
  const token=lookupToken;
  lookupTimer=setTimeout(async()=>{
   try{const data=await api('/api/discover?q='+encodeURIComponent(q)+'&limit=16');
    if(token!==lookupToken)return;
    renderMembers((data.users||[]).filter(u=>String(u.username||'').toLowerCase()!==myUsername));
   }catch(e){if(token===lookupToken)results.replaceChildren(make('p','memo-empty',e.message||'Search unavailable'))}
  },300);
 });
 sendButton.addEventListener('click',async()=>{
  if(!recipient||!isSignedIn||saving)return;
  const name=recipient,titleText=noteTitle.value.trim()||'Untitled memo',text=body.value.trim();
  const outgoing='📝 '+titleText+'\n\n'+text;
  if(!text||outgoing.length>LIMIT){say('Memo and title must fit within 4,000 characters.',true);return}
  if(dirty&&!await commit())return;
  sendButton.disabled=true;say('Sending to @'+name+'…');
  try{
   if(!Number.isSafeInteger(Number(selected))||Number(selected)<1)throw Error('Save your memo before sending.');
   const result=await api('/api/memo-mail',{method:'POST',body:JSON.stringify({memo_id:selected,username:name})});
   inboxLink.href='/memo-pad.html?tab=inbox&box=sent';
   inboxLink.textContent='View Memo Mail ↗';
   say('Memo delivered to @'+name+' in Memo Mail. Your original is still saved privately. ✓');
   document.dispatchEvent(new CustomEvent('kf:memo-sent',{detail:{host,recipient:name,id:result.id}}));
   clearRecipient();search.value='';
  }catch(error){say(error.message||'Could not send. The memo was not deleted.',true);updateSend()}
 });
 document.addEventListener('kf:memos-updated',e=>{if(disposed||e.detail?.source===host||dirty||saving)return;void refresh()});
 const controller={refresh:()=>refresh(),dispose:()=>{disposed=true;clearTimeout(saveTimer);clearTimeout(lookupTimer);host.__memoCommsDispose?.()}};
 disable(true); // Avoid destroying text typed before the initial account load finishes.
 document.dispatchEvent(new CustomEvent('kf:memo-mounted',{detail:{host,compact}}));
 void refresh({initial:true});return controller;
}
window.KnightfallMemoPad={mount};
const full=document.getElementById('memo-pad-app');if(full)mount(full);
})();
