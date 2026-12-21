import {buildGhostHuntReportHtml} from "./ghost-hunt-report.mjs";
const API="https://api.ash-fall.com/api/god/eye/tools/ghost-hunt";
const $=id=>document.getElementById(id);
const status=$("ghost-status"),workspace=$("ghost-workspace"),form=$("ghost-evidence-form"),result=$("ghost-result"),resultStatus=$("ghost-result-status"),submit=$("ghost-submit");
const reportSources=[];
const reportForm=$("ghost-report-form");
const today=new Date().toISOString().slice(0,10);$("ghost-report-date").value=today;
async function call(path="",options={}){
 const response=await fetch(API+path,{...options,credentials:"include",cache:"no-store",headers:{"accept":"application/json",...(options.body?{"content-type":"application/json"}:{}),...(options.headers||{})}});
 const data=await response.json().catch(()=>({error:"Invalid server response."}));
 if(!response.ok)throw Error(data.error||"Ghost Hunt request failed.");
 return data;
}
function showError(error){status.textContent=error.message||"Owner workspace unavailable.";workspace.hidden=true;}
try{
 const data=await call();
 if(data.capabilities?.visibility!=="Lord-Vader-only")throw Error("Verified Lord Vader access required.");
 workspace.hidden=false;
 status.textContent="Private owner access confirmed. Report drafts are generated locally and are not saved to Knightfall.";
 for(const item of data.capabilities.features||[]){const li=document.createElement("li");li.textContent=item;$("ghost-capabilities").append(li);}
 $("ghost-capabilities").append(Object.assign(document.createElement("li"),{textContent:"Live location feeds are not connected."}));
}catch(error){showError(error);}
form.addEventListener("submit",async event=>{
 event.preventDefault();submit.disabled=true;result.hidden=true;resultStatus.textContent="Validating source provenance…";
 try{
  const observed=new Date($("ghost-observed-at").value),publishedValue=$("ghost-published-at").value;
  if(!Number.isFinite(observed.getTime()))throw Error("Enter a valid observation time.");
  const payload={sourceUrl:$("ghost-source-url").value.trim(),sourceType:$("ghost-source-type").value,observedAt:observed.toISOString()};
  if(publishedValue){const published=new Date(publishedValue);if(!Number.isFinite(published.getTime()))throw Error("Enter a valid publication time.");payload.publishedAt=published.toISOString();}
  const data=await call("/evidence-reference",{method:"POST",body:JSON.stringify(payload)});
  if(!data.evidence||!data.integrity?.digest)throw Error("The source validator returned an incomplete reference.");
  const source={...data.evidence,integrity:data.integrity};
  if(!reportSources.some(item=>item.integrity?.digest===source.integrity.digest))reportSources.push(source);
  renderSources();
  result.textContent=JSON.stringify(data,null,2);result.hidden=false;resultStatus.textContent="Source added to this report draft. It remains unverified and exists only in this browser tab.";
 }catch(error){resultStatus.textContent=error.message||"Reference rejected.";}
 finally{submit.disabled=false;}
});

function renderSources(){
 const list=$("ghost-report-sources");list.replaceChildren();
 reportSources.forEach((item,index)=>{const li=document.createElement("li");const label=document.createElement("span");label.textContent=`${index+1}. ${item.sourceType} · ${item.sourceHost} · observed ${item.observedAt} · ${item.verification}`;const remove=document.createElement("button");remove.type="button";remove.textContent="Remove";remove.addEventListener("click",()=>{reportSources.splice(index,1);renderSources();});li.append(label," ",remove);list.append(li);});
}
function reportData(){
 const value=id=>$(id).value.trim();
 return {title:value("ghost-report-title"),caseReference:value("ghost-report-case"),preparedFor:value("ghost-report-agency"),preparedBy:value("ghost-report-author"),reportDate:value("ghost-report-date"),summary:value("ghost-report-summary"),observations:value("ghost-report-observations"),sources:reportSources};
}
function makeReport(){const data=reportData();if(!data.title||!data.reportDate)throw Error("Enter a report title and date.");if(!data.summary&&!data.observations&&!data.sources.length)throw Error("Add a summary, observations, or at least one source before generating a report.");return buildGhostHuntReportHtml(data);}
function previewReport(){const html=makeReport();const frame=$("ghost-report-frame");frame.srcdoc=html;$("ghost-report-preview-panel").hidden=false;}
$("ghost-report-preview").addEventListener("click",()=>{try{previewReport();}catch(error){resultStatus.textContent=error.message;}});
$("ghost-report-print").addEventListener("click",()=>{try{const html=makeReport();const win=window.open("","_blank");if(!win)throw Error("Allow pop-ups for this page to print the report.");win.document.open();win.document.write(html);win.document.close();win.addEventListener("load",()=>win.print(),{once:true});}catch(error){resultStatus.textContent=error.message;}});
$("ghost-report-download").addEventListener("click",()=>{try{const blob=new Blob([makeReport()],{type:"text/html;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="ghost-hunt-report.html";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch(error){resultStatus.textContent=error.message;}});
$("ghost-report-reset").addEventListener("click",()=>{if(!confirm("Clear this report draft and its source references from this browser tab?"))return;reportForm.reset();$("ghost-report-date").value=new Date().toISOString().slice(0,10);reportSources.length=0;renderSources();$("ghost-report-preview-panel").hidden=true;result.hidden=true;resultStatus.textContent="Draft cleared from this tab.";});

const searchForm=$("ghost-search-form"),searchButton=$("ghost-search-submit"),searchStatus=$("ghost-search-status"),searchResults=$("ghost-search-results");
searchForm.addEventListener("submit",async event=>{
 event.preventDefault();searchButton.disabled=true;searchStatus.textContent="Searching public web sources…";searchResults.replaceChildren();
 try{
  const data=await call("/search",{method:"POST",body:JSON.stringify({query:$("ghost-search-query").value.trim(),scope:$("ghost-search-scope").value})});
  searchStatus.textContent=data.total?("Found "+data.total+" public-source leads. Every result is unverified until reviewed."): "No matching results were returned. Try a different name, phrase, or public source term.";
  for(const item of data.results||[]){
   const li=document.createElement("li"),title=document.createElement("a"),detail=document.createElement("p"),add=document.createElement("button");
   title.href=item.url;title.target="_blank";title.rel="noopener noreferrer";title.textContent=item.title||item.domain;
   detail.textContent=(item.domain||"")+" · "+(item.snippet||"No search snippet supplied.")+" · UNVERIFIED LEAD";
   add.type="button";add.textContent="Add lead to report";
   add.addEventListener("click",()=>{
    if(reportSources.some(source=>source.sourceUrl===item.url)){searchStatus.textContent="That source is already in the report.";return;}
    reportSources.push({sourceUrl:item.url,sourceHost:item.domain,sourceType:"public-web-search lead · DuckDuckGo",observedAt:data.searchedAt,publishedAt:null,searchExcerpt:item.snippet||"",verification:"unverified · search lead"});
    renderSources();add.disabled=true;add.textContent="Added to report";searchStatus.textContent="Added as an unverified lead. Open and review the original source before relying on it.";
   });
   li.append(title,detail,add);searchResults.append(li);
  }
 }catch(error){searchStatus.textContent=error.message||"Public-source search failed.";}
 finally{searchButton.disabled=false;}
});
