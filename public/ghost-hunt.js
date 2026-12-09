const API="https://api.ash-fall.com/api/god/eye/tools/ghost-hunt";
const $=id=>document.getElementById(id);
const status=$("ghost-status"),workspace=$("ghost-workspace"),form=$("ghost-evidence-form"),result=$("ghost-result"),resultStatus=$("ghost-result-status"),submit=$("ghost-submit");
async function call(path="",options={}){
 const response=await fetch(API+path,{...options,credentials:"include",cache:"no-store",headers:{"accept":"application/json",...(options.body?{"content-type":"application/json"}:{}),...(options.headers||{})}});
 const data=await response.json().catch(()=>({error:"Invalid server response."}));
 if(!response.ok)throw Error(data.error||"Ghost Hunt request failed.");
 return data;
}
function showError(error){status.textContent=error.message||"Owner workspace unavailable.";workspace.hidden=true;}
try{
 const data=await call();
 if(data.capabilities?.visibility!=="Osiris-only")throw Error("Verified Osiris access required.");
 workspace.hidden=false;
 status.textContent="Private owner access confirmed. Evidence references are not stored.";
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
  result.textContent=JSON.stringify(data,null,2);result.hidden=false;resultStatus.textContent="Reference passed the source-format checks. It remains unverified and was not saved.";
 }catch(error){resultStatus.textContent=error.message||"Reference rejected.";}
 finally{submit.disabled=false;}
});
