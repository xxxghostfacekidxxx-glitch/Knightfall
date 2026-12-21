import {makeChaosCandidateTestKit} from "./chaos-review-test-kit.mjs?v=20261119-candidate1";
/* Eye of Horus: human-supervised full-file developer review queue.
 * This UI is NOT authorization; the Worker enforces staff + delegated review.
 * It never executes candidate source or calls a GitHub write/deploy endpoint.
 */
const panel=document.getElementById("chaos-dev-review-panel");
if(panel){
 const root=document.getElementById("chaos-dev-review-list");
 const status=document.getElementById("chaos-dev-review-status");
 const refresh=document.getElementById("chaos-dev-review-refresh");
 const endpoint="https://api.ash-fall.com/api/chaos/dev-reviews";
 const make=(tag,text,cls)=>{
   const el=document.createElement(tag);if(text!==undefined)el.textContent=String(text);
   if(cls)el.className=cls;
   return el;
 };
 const note=(message,error=false)=>{status.textContent=String(message||"");status.dataset.error=String(error);};
 let fetching=false;
 async function call(path="",method="GET",body){
   const res=await fetch(endpoint+path,{
     method,credentials:"include",cache:"no-store",
     headers:method==="GET"?{accept:"application/json"}:
       {accept:"application/json","content-type":"application/json"},
     ...(method==="GET"?{}:{body:JSON.stringify(body)})
   });
   const data=await res.json().catch(()=>({}));
   if(!res.ok)throw Error(String(data.error||"Developer review request failed.").slice(0,230));
   return data;
 }
 async function decision(row,verb,field,approveButton,rejectButton){
   const message=field.value.trim();
   if(message.length<12||message.length>600){note("Add a specific 12–600 character decision note.",true);return;}
   if(!window.confirm((verb==="approve"?"Approve":"Reject")+" exactly revision "+row.revision+" of "+row.path+" at "+row.source_sha.slice(0,12)+"? "+
     "Your decision will be recorded. NO source will be applied, tested, committed or deployed."))return;
   approveButton.disabled=true;rejectButton.disabled=true;
   note((verb==="approve"?"Revalidating main and recording approval":"Recording rejection")+" for "+row.path+"…");
   try{
     const result=await call("/"+row.id+"/"+verb,"POST",{revision:row.revision,note:message});
     if(!result.ok||result.status!==(verb==="approve"?"approved":"rejected"))
       throw Error("Server did not confirm the review decision.");
     note("Recorded "+result.status+" for "+row.path+". Source remains unintegrated and undeployed.");
     await loadReviews(true);
   }catch(error){
     approveButton.disabled=false;rejectButton.disabled=false;
     note(String(error.message||"Review decision unavailable."),true);
   }
 }
 async function prepareManualTests(detail,host,button){
   button.disabled=true;
   try{
     // Backend authenticated this exact review revision; packaging stays local.
     const kit=await makeChaosCandidateTestKit({
       path:detail.path,source_sha:detail.source_sha,candidate:detail.candidate
     });
     host.replaceChildren();
     const instructions=make("p",
       "Nothing was sent or tested. Copy each field into the manual GitHub Actions workflow. Source must still match main. Inputs may be visible to repository collaborators; NEVER paste secrets or member data.","chaos-note");
     const workflow=make("a","Open manual candidate-check workflow");
     workflow.href=kit.workflow;workflow.target="_blank";workflow.rel="noopener noreferrer";
     const chooser=make("select");
     chooser.setAttribute("aria-label","Choose GitHub Actions input to copy");
     for(const key of ["base_sha","path","candidate_base64","candidate_sha256"])
       chooser.append(new Option(key,key));
     const source=make("textarea");
     source.rows=3;source.readOnly=true;source.spellcheck=false;
     source.setAttribute("aria-label","Selected GitHub Actions input value");
     const update=()=>{source.value=String(kit.inputs[chooser.value]||"");};
     chooser.addEventListener("change",update);update();
     const actions=make("div",undefined,"chaos-actions");
     const copy=make("button","Copy selected input","chaos-quiet");copy.type="button";
     copy.addEventListener("click",async()=>{
       try{
         if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(source.value);
         else{source.select();if(!document.execCommand("copy"))throw Error("Clipboard unavailable");}
         note("Copied "+chooser.value+" for the optional manual check.");
       }catch{source.focus();source.select();note("Clipboard blocked. The selected text can be copied manually.");}
     });
     const download=make("button","Export candidate test JSON","chaos-quiet");
     download.type="button";
     download.addEventListener("click",()=>{
       const file=new Blob([JSON.stringify(kit,null,2)+"\n"],{type:"application/json;charset=utf-8"});
       const url=URL.createObjectURL(file),a=document.createElement("a");
       a.href=url;a.download="knightfall-candidate-review-"+detail.id+".json";
       document.body.append(a);a.click();a.remove();
       setTimeout(()=>URL.revokeObjectURL(url),1500);
       note("Candidate test kit exported locally. No test run, approval or deployment was performed.");
     });
     actions.append(copy,download);
     host.append(instructions,workflow,chooser,source,actions,
       make("p","Static checks are the default. Targeted tests require explicit opt-in in GitHub Actions. A green check is evidence only, never approval or integration.","chaos-note"));
     host.hidden=false;
     note("Manual test inputs prepared for "+detail.path+" at "+detail.source_sha.slice(0,12)+". No workflow started.");
   }catch(error){note(String(error.message||"Cannot prepare these candidate inputs."),true);}
   finally{button.disabled=false;}
 }
 // Inquisitor replaces the legacy Isis delegated reviewer role.
async function expandReview(row,slot,button,canApprove){
   if(slot.dataset.loaded==="true"){slot.hidden=!slot.hidden;return;}
   button.disabled=true;
   try{
     const detail=await call("/"+row.id);
     if(detail.source_sha!==row.source_sha||detail.revision!==row.revision||
        detail.status!==row.status)throw Error("Proposal changed. Refresh the list before reviewing.");
     slot.replaceChildren();
     const heading=make("p","Immutable base: "+detail.source_sha+
       " · Source: "+detail.path+" · "+detail.syntax_status+" static syntax status","chaos-note");
     slot.append(heading);
     const files=make("a","View original source on GitHub");
     files.href=detail.source_url;files.target="_blank";files.rel="noopener noreferrer";slot.append(files);
     const diffTitle=make("h4","Verified stored proposal diff");
     const diff=make("pre",detail.diff,"chaos-dev-review-code");
     slot.append(diffTitle,diff);
     for(const [title,value] of [["Before · immutable original",detail.original],["After · proposed complete file",detail.candidate]]){
       const container=make("details");
       const summary=make("summary",title);
       const code=make("pre",value,"chaos-dev-review-code");
       container.append(summary,code);slot.append(container);
     }
     const audit=make("p",Array.isArray(detail.events)?
       "Recorded decisions: "+detail.events.map(e=>e.action+" by account "+e.actor_id+" ("+e.occurred_at+")").join("; "):
       "No audit record available","chaos-note");
     slot.append(audit);
     if(detail.status==="pending"||detail.status==="approved"){
       const testArea=make("section",undefined,"chaos-dev-sandbox");
       testArea.append(make("h4","Manual candidate testing · no deployment"));
       const trigger=make("button","Prepare isolated GitHub Actions test inputs","chaos-quiet");
       trigger.type="button";testArea.append(trigger);
       const contents=make("div",undefined,"chaos-dev-sandbox-fields");contents.hidden=true;
       trigger.addEventListener("click",()=>void prepareManualTests(detail,contents,trigger));
       testArea.append(contents);slot.append(testArea);
     }
     if(detail.integration)slot.append(make("p","Integration status: "+detail.integration.status+(detail.integration.commit_sha?" · commit "+detail.integration.commit_sha:""),"chaos-note"));
     if(["pending","approved"].includes(detail.status)&&detail.can_apply){
       const apply=make("button","Approve & push through");apply.type="button";
       apply.disabled=!detail.integration_ready||Boolean(detail.integration);
       slot.append(apply,make("p",detail.integration?("Integration: "+detail.integration.status):detail.integration_ready?"One click queues this exact candidate; isolated tests must pass before main changes.":"Integration is unavailable.","chaos-note"));
       apply.addEventListener("click",async()=>{if(!window.confirm("Approve and submit this exact source revision to isolated tests and integration on main?"))return;apply.disabled=true;try{const result=await call("/"+detail.id+"/apply","POST",{revision:detail.revision,confirmation:"APPLY TO MAIN"});note("Approved and queued. The GitHub runner will pick up this exact candidate; check Actions for tests and commit.");await loadReviews(true);}catch(error){note(error.message,true);await loadReviews(true);}});
     }
     if(detail.status==="pending"&&canApprove){
       const area=make("div",undefined,"chaos-dev-review-decision");
       const label=make("label","Required review note (12–600 characters)");
       const field=make("textarea");field.maxLength=600;field.rows=3;
       field.placeholder="What did you check? Which tests and integration steps remain?";
       label.append(field);
       const buttons=make("div",undefined,"chaos-actions");
       const approve=make("button","Approve for separate integration review");
       approve.type="button";
       const reject=make("button","Reject this proposal","chaos-quiet");
       reject.type="button";
       approve.addEventListener("click",()=>void decision(detail,"approve",field,approve,reject));
       reject.addEventListener("click",()=>void decision(detail,"reject",field,approve,reject));
       buttons.append(approve,reject);area.append(label,buttons);slot.append(area);
     }
     slot.dataset.loaded="true";slot.hidden=false;
   }catch(error){note(String(error.message||"Cannot inspect review."),true);}
   finally{button.disabled=false;}
 }
 async function loadReviews(afterDecision=false){
   if(fetching)return;
   fetching=true;refresh.disabled=true;
   if(!afterDecision)note("Loading verified staff code proposals…");
   try{
     const response=await call("?status=all");
     root.replaceChildren();
     if(response.can_apply===true){
       await loadRepositoryStages();
       const settings=make("details"),summary=make("summary","Developer access · Lord Vader only by default");settings.append(summary);
       const controls=make("div");settings.append(controls);root.append(settings);
       try{const policy=await call("/policy");const options=["inquisitor","admin"].map(role=>{const label=make("label"),check=make("input");check.type="checkbox";check.checked=policy.roles.includes(role);label.append(check,document.createTextNode(" Allow "+(role==="inquisitor"?"Inquisitor":"Administrator")+" to review code (not push)"));controls.append(label);return [role,check];});
       const save=make("button","Save explicit role access");save.type="button";controls.append(save);
       save.addEventListener("click",async()=>{save.disabled=true;try{await call("/policy","POST",{roles:options.filter(x=>x[1].checked).map(x=>x[0])});note("Developer access saved.");}catch(error){note(error.message,true);}finally{save.disabled=false;}});
       }catch(error){controls.append(make("p",error.message));}
     }
     const rows=Array.isArray(response.reviews)?response.reviews:[];
     if(!rows.length){
       root.append(make("p","No submitted code changes. Prepare a complete small source file in Chaos Code Studio.","chaos-empty"));
     }
     for(const row of rows){
       const card=make("article",undefined,"chaos-card chaos-dev-review-item");
       const title=make("h4",row.path+" · "+String(row.status).toUpperCase());
       const metadata=make("p","Revision "+row.revision+" · base "+row.source_sha.slice(0,12)+
         " · "+row.syntax_status+" static syntax · author #"+row.created_by+
         " · "+row.created_at,"chaos-note");
       const description=make("p",row.change_summary);
       const explanation=make("p",row.status==="approved"
         ?("Integration: "+(row.integration_status||"not_integrated")+(row.integration_commit?" · "+row.integration_commit:"")+" · Production deployment not verified.")
         :row.status==="rejected"
         ?"Rejected: "+String(row.review_note||"No note supplied.")
         :"Human review required before any separate integration process.","chaos-note");
       const toggle=make("button","Inspect immutable proposal","chaos-quiet");
       toggle.type="button";
       const slot=make("div",undefined,"chaos-dev-review-details");
       slot.hidden=true;
       toggle.addEventListener("click",()=>void expandReview(row,slot,toggle,response.can_approve===true));
       card.append(title,metadata,description,explanation,toggle,slot);
       root.append(card);
     }
     if(!afterDecision)note(rows.length+" developer proposal(s) listed. Review, CI queue and integration receipts are separate from deployment.");
   }catch(error){
     root.replaceChildren();
     note(String(error.message||"Developer review docket unavailable."),true);
   }finally{fetching=false;refresh.disabled=false;}
 }
 const stagePanel=document.getElementById("chaos-repo-stage-panel"),stageUrl=document.getElementById("chaos-repo-stage-url"),stageCreate=document.getElementById("chaos-repo-stage-create"),stageStatus=document.getElementById("chaos-repo-stage-status"),stageList=document.getElementById("chaos-repo-stage-list");
 async function stageCall(method="GET",body,suffix=""){const response=await fetch("https://api.ash-fall.com/api/chaos/repository-stages"+suffix,{method,credentials:"include",cache:"no-store",...(body?{headers:{"content-type":"application/json"},body:JSON.stringify(body)}:{})});const data=await response.json();if(!response.ok)throw Error(data.error||"Repository intake unavailable");return data;}
 async function loadRepositoryStages(){if(!stagePanel)return;try{const data=await stageCall();stagePanel.hidden=false;stageList.replaceChildren();for(const stage of data.stages||[]){const card=make("article",undefined,"chaos-card");card.append(make("h4",stage.project),make("p",stage.status+" · "+stage.license+" · "+stage.commit_sha.slice(0,12)));const link=make("a","Inspect pinned repository");link.href=stage.source_url;link.target="_blank";link.rel="noopener noreferrer";card.append(link);if(stage.inventory_complete===false)card.append(make("p","Partial inventory: "+(stage.inventory_scope||"Only bounded source files are included."),"chaos-note"));if(stage.source_error)card.append(make("p","Source fetch: "+stage.source_error,"chaos-note"));if(!stage.license_eligible)card.append(make("p","License verification required before generating an adaptation. No automatic source execution.","chaos-note"));const detail=make("details");detail.append(make("summary","Pinned source, license and dependency evidence"),make("pre",JSON.stringify({intake_method:stage.intake_method,files:stage.files,manifest:stage.manifest,license:stage.license_file,source:stage.selected_source},null,2),"chaos-dev-review-code"));card.append(detail);if(stage.license_eligible&&stage.files?.length){const file=make("select");file.setAttribute("aria-label","Select pinned upstream source file");for(const entry of stage.files){file.append(new Option(entry.path,entry.path));}if(stage.selected_source)file.value=stage.selected_source.path;const choose=make("button","Stage selected source file");choose.type="button";choose.addEventListener("click",async()=>{choose.disabled=true;try{await stageCall("POST",{repository:stage.project,commit_sha:stage.commit_sha,path:file.value});stageStatus.textContent="Selected source staged at the original pinned commit.";await loadRepositoryStages();}catch(error){stageStatus.textContent=error.message;}finally{choose.disabled=false;}});card.append(file,choose);}const studio=make("a","Adapt in Code Studio");studio.href="/chaos-code-studio.html?repository="+encodeURIComponent(stage.project);card.append(studio);if(stage.license_eligible&&stage.selected_source){const target=make("select");target.append(new Option("Auto-select compatible feature","auto"));for(const path of data.targets||[])target.append(new Option(path,path));const goal=make("textarea");goal.rows=3;goal.maxLength=1000;goal.placeholder="Describe the feature to adapt into this target";const generate=make("button","Generate implementation candidate");generate.type="button";generate.addEventListener("click",async()=>{generate.disabled=true;stageStatus.textContent="Generating and validating complete replacement source…";try{const result=await stageCall("POST",{stage_id:stage.id,target:target.value,goal:goal.value},"/generate");stageStatus.textContent=result.proposal?"Candidate "+result.proposal.id+" is staged for Lord Vader review. Inspect the diff below.":"No compatible tested target found. Choose a feature manually or inspect in Code Studio.";await loadReviews(true);}catch(error){stageStatus.textContent=error.message;}finally{generate.disabled=false;}});card.append(target,goal,generate);}stageList.append(card);}}catch(error){stagePanel.hidden=false;stageStatus.textContent=error.message;}}
 stageCreate?.addEventListener("click",async()=>{stageCreate.disabled=true;stageStatus.textContent="Inspecting immutable source and license…";try{const {stage}=await stageCall("POST",{repository:stageUrl.value.trim()});stageStatus.textContent="Repository staged at "+stage.commit_sha.slice(0,12)+(stage.source_error?" · "+stage.source_error:!stage.license_eligible?" · License review required.":".");await loadRepositoryStages();if(stage.license_eligible&&stage.selected_source){stageStatus.textContent="Preparing compatible implementation candidate…";try{const result=await stageCall("POST",{stage_id:stage.id,target:"auto"},"/generate");stageStatus.textContent=result.proposal?"Candidate "+result.proposal.id+" ready for exact review.":"No compatible automatic target; select a target below.";await loadReviews(true);}catch(error){stageStatus.textContent="Source retained; generation unavailable: "+error.message;}}}catch(error){stageStatus.textContent=error.message;}finally{stageCreate.disabled=false;}});
 refresh.addEventListener("click",()=>void loadReviews());
 document.addEventListener("knightfall:private-development-open",()=>void loadReviews());
 if(panel.closest("[data-eye-group]")?.hidden===false&&!document.getElementById("eye-tool-review")?.hidden)void loadReviews();
}
