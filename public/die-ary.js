(() => {
  const API="https://api.ash-fall.com";
  const form=document.querySelector("#diary-form");
  const titleInput=document.querySelector("#entry-title");
  const bodyInput=document.querySelector("#entry-body");
  const entriesRoot=document.querySelector("#diary-entries");
  const status=document.querySelector("#diary-status");
  const count=document.querySelector("#entry-count");
  const charCount=document.querySelector("#char-count");
  const saveButton=document.querySelector("#save-entry");
  let entries=[];
  const api=async(path,options={})=>{
    const response=await fetch(API+path,{credentials:"include",cache:"no-store",...options,headers:{"content-type":"application/json",...(options.headers||{})}});
    const data=await response.json().catch(()=>({}));
    if(!response.ok)throw Error(data.error||"The request could not be completed.");
    return data;
  };
  const showStatus=(message,error=false)=>{status.textContent=message;status.classList.toggle("error",error);};
  const dateText=value=>{const date=new Date(value);return Number.isNaN(date.getTime())?"Date unavailable":date.toLocaleString([], {dateStyle:"medium",timeStyle:"short"});};
  const updateCharCount=()=>{charCount.textContent=bodyInput.value.length.toLocaleString()+" / 20,000";};
  function renderEntries(openId=null){
    count.textContent=entries.length+" / 300 entries";
    entriesRoot.replaceChildren();
    if(!entries.length){
      const empty=document.createElement("div");empty.className="diary-empty";
      empty.textContent="Nothing written here yet. That's okay. This space isn't going anywhere. Start with one sentence, or don't. It's yours.";
      entriesRoot.append(empty);return;
    }
    for(const entry of entries){
      const details=document.createElement("details");details.className="diary-entry";
      if(openId!==null&&String(openId)===String(entry.id))details.open=true;
      const summary=document.createElement("summary");summary.className="diary-entry-summary";
      const heading=document.createElement("span");heading.className="diary-entry-title";heading.textContent=entry.title||"Untitled entry";
      const meta=document.createElement("span");meta.className="diary-entry-meta";
      const stamp=entry.updated_at||entry.created_at;
      meta.textContent=(entry.updated_at&&entry.updated_at!==entry.created_at?"Edited ":"")+dateText(stamp);
      summary.append(heading,meta);details.append(summary);

      const editor=document.createElement("form");editor.className="diary-inline-editor";
      const titleLabel=document.createElement("label");titleLabel.textContent="Title";
      const title=document.createElement("input");title.type="text";title.maxLength=120;title.value=entry.title==="Untitled entry"?"":(entry.title||"");title.autocomplete="off";
      titleLabel.append(title);
      const bodyLabel=document.createElement("label");bodyLabel.textContent="Your entry";
      const body=document.createElement("textarea");body.rows=10;body.maxLength=20000;body.required=true;body.value=entry.body||"";
      bodyLabel.append(body);
      const editorFoot=document.createElement("div");editorFoot.className="diary-inline-foot";
      const length=document.createElement("span");length.className="diary-entry-length";length.textContent=body.value.length.toLocaleString()+" / 20,000";
      body.addEventListener("input",()=>{length.textContent=body.value.length.toLocaleString()+" / 20,000";});
      const actions=document.createElement("div");actions.className="diary-entry-actions";
      const update=document.createElement("button");update.type="submit";update.className="button";update.textContent="Update";
      const remove=document.createElement("button");remove.type="button";remove.className="delete-entry";remove.textContent="Delete";
      actions.append(update,remove);editorFoot.append(length,actions);
      editor.append(titleLabel,bodyLabel,editorFoot);
      editor.addEventListener("submit",async event=>{
        event.preventDefault();
        const nextTitle=title.value.trim(),nextBody=body.value.trim();
        if(!nextBody){showStatus("Write something in the entry before updating.",true);body.focus();return;}
        if(nextTitle.length>120||nextBody.length>20000){showStatus("The entry exceeds the allowed length.",true);return;}
        update.disabled=true;showStatus("Updating your entry…");
        try{
          const data=await api("/api/die-ary/entries/"+encodeURIComponent(entry.id),{method:"PATCH",body:JSON.stringify({title:nextTitle,body:nextBody})});
          entries=entries.map(item=>String(item.id)===String(entry.id)?data.entry:item);
          renderEntries(entry.id);showStatus("Entry updated privately.");
        }catch(error){showStatus(error.message,true);update.disabled=false;}
      });
      remove.addEventListener("click",async()=>{
        if(!confirm("Permanently delete this journal entry? This cannot be undone."))return;
        remove.disabled=true;
        try{await api("/api/die-ary/entries/"+encodeURIComponent(entry.id),{method:"DELETE"});entries=entries.filter(item=>String(item.id)!==String(entry.id));renderEntries();showStatus("Entry permanently deleted.");}
        catch(error){showStatus(error.message,true);remove.disabled=false;}
      });
      details.append(editor);entriesRoot.append(details);
    }
  }
  async function loadEntries(){const data=await api("/api/die-ary/entries");entries=data.entries||[];renderEntries();}
  async function init(){
    try{
      const me=window.KnightfallIdentity?.available===true?await window.KnightfallIdentity.initial():await api("/api/auth/me");
      if(!me?.user){
        document.querySelector(".diary-shell").innerHTML='<section class="diary-card"><h1>Sign in to open your Die-ary</h1><p class="diary-intro">Your private journal is available to signed-in members.</p><p><a class="button" href="/auth.html">Sign in or create an account</a></p></section>';
        return;
      }
      await loadEntries();
    }catch(error){
      count.textContent="Unavailable";
      entriesRoot.innerHTML='<div class="diary-empty">Your journal could not be loaded. <a href="/auth.html">Sign in</a> if your session has expired, then try again.</div>';
      showStatus(error.message,true);
    }
  }
  bodyInput.addEventListener("input",updateCharCount);
  form.addEventListener("submit",async event=>{
    event.preventDefault();
    const title=titleInput.value.trim(),body=bodyInput.value.trim();
    if(!body){showStatus("Write something in the entry before saving.",true);bodyInput.focus();return;}
    if(body.length>20000||title.length>120){showStatus("The entry exceeds the allowed length.",true);return;}
    saveButton.disabled=true;showStatus("Saving privately…");
    try{
      const data=await api("/api/die-ary/entries",{method:"POST",body:JSON.stringify({title,body})});
      entries.unshift(data.entry);form.reset();updateCharCount();renderEntries(data.entry.id);showStatus("Entry saved privately.");
    }catch(error){showStatus(error.message,true);}
    finally{saveButton.disabled=false;}
  });
  updateCharCount();init();
})();