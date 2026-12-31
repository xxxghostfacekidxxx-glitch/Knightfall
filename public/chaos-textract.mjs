import {extractTextract,validateTextractFile,buildTextractDraft,TEXTRACT_LIMITS} from "./chaos-textract-core.mjs";
import {textStats,findTextMatches,extractKeyValues,extractPossibleTableRows,makeTextractCsv,makeTextractTableCsv,makeTextractJson,compareTextractTexts,formatTextractComparison} from "./chaos-textract-lab-core.mjs";
const $=id=>document.getElementById(id);
const input=$("textract-file"),drop=$("textract-drop"),output=$("textract-output"),status=$("textract-status");
const extractButton=$("textract-extract"),stopButton=$("textract-stop"),copyButton=$("textract-copy");
const downloadButton=$("textract-download"),handoffButton=$("textract-handoff");
const nameLabel=$("textract-filename"),stats=$("textract-stats"),task=$("textract-task");
const rotationControl=$("textract-photo-rotation"),rotationSection=$("textract-photo-orientation");
const languageControl=$("textract-ocr-language");
let currentFile=null,active=0,busy=false;
function report(message,isError=false){status.textContent=message;status.dataset.error=String(isError);}
function choose(file){
 // Clear the previous document before validating a new selection: failed image
 // or unsupported file changes must never expose stale text as the new result.
 active++;currentFile=null;output.value="";stats.textContent="";
 rotationSection.hidden=true;rotationControl.value="auto";
 // Switching the primary document also invalidates its prior comparison.
 compareToken++;compareBusy=false;secondFile=null;compareFile.value="";compareOutput.value="";
 compareStatus.textContent="Choose a second file after extracting this document.";updateCompareControls();
 copyButton.disabled=true;downloadButton.disabled=true;handoffButton.disabled=true;
 nameLabel.textContent="No valid file selected";renderInsights();
 try{
  validateTextractFile(file);
  currentFile=file;nameLabel.textContent=file.name+" · "+(file.size/1024/1024).toFixed(2)+" MB";
  rotationSection.hidden=!/\.(?:jpe?g|png|webp|gif)$/i.test(file.name);
  extractButton.disabled=false;
  report("Ready. Press Extract text. The original stays on your device.");
 }catch(error){extractButton.disabled=true;report(error.message,true);}
}
function setBusy(on){busy=on;extractButton.disabled=on||!currentFile;stopButton.hidden=!on;input.disabled=on;rotationControl.disabled=on;if(languageControl)languageControl.disabled=on;}
rotationSection.hidden=true;
rotationControl.addEventListener("change",()=>{
 if(!currentFile||rotationSection.hidden||busy)return;
 active++;output.value="";stats.textContent="";
 // A previous comparison is attached to the old primary OCR result.
 compareToken++;compareBusy=false;secondFile=null;compareFile.value="";compareOutput.value="";
 compareStatus.textContent="The photo orientation changed; extract again before comparing files.";
 updateCompareControls();renderInsights();
 copyButton.disabled=true;downloadButton.disabled=true;handoffButton.disabled=true;
 report("Photo orientation updated. Extract again to use the new rotation.");
});
input.addEventListener("change",()=>{if(input.files?.[0])choose(input.files[0]);});
for(const type of ["dragenter","dragover"]){drop.addEventListener(type,event=>{event.preventDefault();drop.classList.add("drag");});}
for(const type of ["dragleave","drop"]){drop.addEventListener(type,event=>{event.preventDefault();drop.classList.remove("drag");});}
drop.addEventListener("drop",event=>{if(!busy&&event.dataTransfer?.files?.[0])choose(event.dataTransfer.files[0]);});
drop.addEventListener("keydown",event=>{if((event.key==="Enter"||event.key===" ")&&!busy){event.preventDefault();input.click();}});
drop.addEventListener("click",event=>{if(event.target!==input&&!busy)input.click();});
extractButton.addEventListener("click",async()=>{
 if(!currentFile||busy)return;
 const run=++active, file=currentFile;
 setBusy(true);output.value="";stats.textContent="";copyButton.disabled=true;downloadButton.disabled=true;handoffButton.disabled=true;
 report("Preparing extraction…");
 try{
  const data=await extractTextract(file,{notify:message=>{if(run===active)report(message);},
   cancelled:()=>run!==active,imageRotation:rotationControl.value==="auto"?"auto":Number(rotationControl.value),imageLanguage:languageControl?.value||"eng"});
  if(run!==active)return;
  output.value=data.text;renderInsights();
  stats.textContent=data.characters.toLocaleString()+" characters · "+data.extension.toUpperCase()+
   " · "+(data.mode==="tesseract-ocr"?"Tesseract OCR":data.mode.replaceAll("-"," "))+
   (typeof data.confidence==="number"?" · OCR confidence "+Math.round(data.confidence*100)+"%":"")+
   (data.rotation?" · rotated "+data.rotation+"° clockwise":"")+
   (data.truncated?" · capped at "+TEXTRACT_LIMITS.chars.toLocaleString()+" characters":"");
  copyButton.disabled=false;downloadButton.disabled=false;handoffButton.disabled=false;
  report(data.warning||"Extracted by Knightfall original code on your device. Review accuracy before sharing.");
 }catch(error){if(run===active){
   output.value="";renderInsights();
   copyButton.disabled=true;downloadButton.disabled=true;handoffButton.disabled=true;
   report(error?.message||"Extraction failed. Try a clearer file or a different text-layer format.",true);
  }}
 finally{if(run===active)setBusy(false);}
});
stopButton.addEventListener("click",()=>{active++;setBusy(false);report("Stopped. No text was sent.");});
output.addEventListener("input",()=>{
 const hasText=Boolean(output.value.trim());
 copyButton.disabled=!hasText;downloadButton.disabled=!hasText;handoffButton.disabled=!hasText;
 stats.textContent=output.value.length.toLocaleString()+" characters · edited preview";
 renderInsights();
});
copyButton.addEventListener("click",async()=>{
 if(!output.value.trim())return;
 try{await navigator.clipboard.writeText(output.value);report("Text copied.");}
 catch{output.focus();output.select();report("Clipboard unavailable. The text is selected for manual copying.",true);}
});
downloadButton.addEventListener("click",()=>{
 if(!output.value.trim())return;
 const blob=new Blob([output.value],{type:"text/plain;charset=utf-8"});
 const url=URL.createObjectURL(blob);const anchor=document.createElement("a");
 anchor.href=url;anchor.download=(currentFile?.name||"document").replace(/\.[^.]+$/,"").replace(/[^\w.-]/g,"_").slice(0,75)+"-scribe.txt";
 document.body.append(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),15000);
 report("Text exported to a .txt file on your device.");
});
function returnToChat(){
 const direct=new URLSearchParams(location.search).get("return");
 const sources=[direct,document.referrer];
 for(const source of sources){
  if(!source)continue;
  try{
   const target=new URL(source,location.origin);
   if(target.origin!==location.origin)continue;
   if(!["/miss-chaos.html","/samantha-chaos.html"].includes(target.pathname))continue;
   return target.pathname+(target.pathname==="/miss-chaos.html"&&target.searchParams.get("companion")==="owner"?"?companion=owner":"");
  }catch{}
 }
 return "/miss-chaos.html";
}
handoffButton.addEventListener("click",()=>{
 if(!output.value.trim())return;
 try{
  const text=buildTextractDraft(currentFile?.name||"document",output.value,task.value);
  sessionStorage.setItem("knightfall:textract-draft",JSON.stringify({text,at:Date.now()}));
  location.assign(returnToChat());
 }catch(error){report("Could not stage a private draft: "+(error?.message||"Unknown error")+". Use Copy instead.",true);}
});
$("textract-clear").addEventListener("click",()=>{
 if(busy){active++;setBusy(false);}
 currentFile=null;input.value="";output.value="";renderInsights();nameLabel.textContent="No file selected";
 rotationControl.value="auto";rotationSection.hidden=true;
 secondFile=null;compareFile.value="";compareOutput.value="";compareToken++;compareBusy=false;updateCompareControls();
 stats.textContent="";copyButton.disabled=true;downloadButton.disabled=true;handoffButton.disabled=true;extractButton.disabled=true;
 report("Cleared. The browser has not uploaded your original file.");
});

const labButtons=["textract-export-json","textract-export-csv","textract-export-fields","textract-export-tables"];
const search=$("textract-search"),results=$("textract-search-results"),found=$("textract-search-count"),
 fieldsPreview=$("textract-fields"),intelligenceStats=$("textract-intelligence-stats");
const compareFile=$("textract-compare-file"),compareButton=$("textract-compare"),
 compareStop=$("textract-compare-stop"),compareOutput=$("textract-compare-output"),
 compareStatus=$("textract-compare-status"),diffButton=$("textract-export-diff");
let secondFile=null,compareBusy=false,compareToken=0;
function downloadLocal(suffix,text,type="text/plain;charset=utf-8"){
 if(!String(text||"").trim())return;
 const filename=(currentFile?.name||"document").replace(/\.[^.]+$/,"").replace(/[^\w.-]/g,"_").slice(0,75);
 const blob=new Blob([text],{type});
 const href=URL.createObjectURL(blob);
 const a=document.createElement("a");a.href=href;a.download=filename+suffix;
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),15000);
}
function updateSearch(){
 results.replaceChildren();
 const matches=findTextMatches(output.value,search.value,80);
 found.textContent=search.value.trim()?matches.length+(matches.length===80?"+":"")+" matches shown":"";
 for(const match of matches){
  const li=document.createElement("li");li.textContent="Character "+(match.index+1)+" · "+match.snippet;
  const jump=document.createElement("button");jump.type="button";jump.textContent="Go";
  jump.style.cssText="margin-left:.5rem;padding:.15rem .45rem;font-size:.78rem";
  jump.addEventListener("click",()=>{output.focus();output.setSelectionRange(match.index,match.index+search.value.trim().length);});
  li.append(jump);results.append(li);
 }
}
function renderInsights(){
 const value=output.value;
 const hasText=Boolean(value.trim());
 const details=textStats(value);
 const fields=hasText?extractKeyValues(value,60):[];
 const tables=hasText?extractPossibleTableRows(value,500):[];
 intelligenceStats.textContent=hasText?
  details.words.toLocaleString()+" words · "+details.lines.toLocaleString()+" lines · "+
  details.sections+" sections · "+fields.length+(fields.length===60?"+":"")+" fields · "+
  tables.length+(tables.length===500?"+":"")+" table-like rows":
  "Extract a document to unlock statistics.";
 fieldsPreview.textContent=hasText?
  (fields.length?fields.slice(0,40).map(x=>x.key+": "+x.value).join("\n"):"No key-value pairs confidently detected."):
  "No document loaded.";
 for(const id of labButtons)$(id).disabled=!hasText;
 if(compareButton)compareButton.disabled=!hasText||!secondFile||busy||compareBusy;
 updateSearch();
}
search.addEventListener("input",updateSearch);
$("textract-export-json").addEventListener("click",()=>downloadLocal("-scribe.json",makeTextractJson(currentFile?.name,output.value),"application/json;charset=utf-8"));
$("textract-export-csv").addEventListener("click",()=>downloadLocal("-lines.csv",makeTextractCsv(output.value),"text/csv;charset=utf-8"));
$("textract-export-fields").addEventListener("click",()=>downloadLocal("-fields.csv",makeTextractCsv(output.value,"fields"),"text/csv;charset=utf-8"));
$("textract-export-tables").addEventListener("click",()=>downloadLocal("-tables.csv",makeTextractTableCsv(output.value),"text/csv;charset=utf-8"));
function updateCompareControls(){
 compareButton.disabled=!secondFile||!output.value.trim()||busy||compareBusy;
 compareStop.hidden=!compareBusy;
 compareFile.disabled=compareBusy;
 diffButton.disabled=!compareOutput.value.trim();
}
compareFile.addEventListener("change",()=>{
 const chosen=compareFile.files?.[0];
 try{
  validateTextractFile(chosen);secondFile=chosen;
  compareStatus.textContent="Ready to compare with "+chosen.name+". Your original files stay local.";
 }catch(error){secondFile=null;compareStatus.textContent=error.message;}
 updateCompareControls();
});
compareButton.addEventListener("click",async()=>{
 if(!secondFile||!output.value.trim()||compareBusy||busy)return;
 const id=++compareToken,file=secondFile,original=output.value;
 compareBusy=true;compareOutput.value="";diffButton.disabled=true;updateCompareControls();
 compareStatus.textContent="Extracting second document locally…";
 try{
  const second=await extractTextract(file,{notify:message=>{if(id===compareToken)compareStatus.textContent=message;},
   cancelled:()=>id!==compareToken});
  if(id!==compareToken)return;
  const report=compareTextractTexts(original,second.text);
  compareOutput.value=formatTextractComparison(report);
  compareStatus.textContent=(report.identical?"No text changes.":report.reordered?"Text was rearranged.":"Changes detected.")+
   " Added: "+report.added.length+"; removed: "+report.removed.length+". Review against both originals.";
 }catch(error){if(id===compareToken)compareStatus.textContent=error?.message||"Comparison failed.";}
 finally{if(id===compareToken){compareBusy=false;updateCompareControls();}}
});
compareStop.addEventListener("click",()=>{
 compareToken++;compareBusy=false;updateCompareControls();
 compareStatus.textContent="Comparison stopped. Neither document was uploaded.";
});
diffButton.addEventListener("click",()=>downloadLocal("-comparison.txt",compareOutput.value));
renderInsights();

/* Local diagnostic: a tiny, public synthetic PDF helps distinguish engine
   problems from unreadable scans or unsupported source formats. */
const capability=$("textract-ocr-availability");
capability.textContent="Tesseract.js, PDF.js and the English, Spanish, French, and German OCR models are served from Knightfall. Recognition runs locally in this browser; no external OCR service is used.";
$("textract-self-test").addEventListener("click",async()=>{
 if(busy)return;
 if(output.value.trim()&&!confirm("Replace the current text preview with PDF and image OCR self-tests?"))return;
 const stream="BT /F1 12 Tf 72 720 Td (Knightfall Scribe self-test passed) Tj ET";
 const objects=[
  "<< /Type /Catalog /Pages 2 0 R >>",
  "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
  "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
  "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  "<< /Length "+new TextEncoder().encode(stream).length+" >>\nstream\n"+stream+"\nendstream"
 ];
 let pdf="%PDF-1.4\n",offsets=[0];
 for(let i=0;i<objects.length;i++){offsets.push(new TextEncoder().encode(pdf).length);pdf+=(i+1)+" 0 obj\n"+objects[i]+"\nendobj\n";}
 const xref=new TextEncoder().encode(pdf).length;
 pdf+="xref\n0 "+(objects.length+1)+"\n0000000000 65535 f \n";
 for(const offset of offsets.slice(1))pdf+=String(offset).padStart(10,"0")+" 00000 n \n";
 pdf+="trailer\n<< /Size "+(objects.length+1)+" /Root 1 0 R >>\nstartxref\n"+xref+"\n%%EOF";
 input.value="";
 const pdfFile=new File([pdf],"Knightfall-self-test.pdf",{type:"application/pdf"});
 choose(pdfFile);
 if(!currentFile)return;
 const run=++active;
 setBusy(true);output.value="";stats.textContent="";
 copyButton.disabled=true;downloadButton.disabled=true;handoffButton.disabled=true;
 try{
  const pdfResult=await extractTextract(pdfFile,{notify:message=>{if(run===active)report("PDF check: "+message);},cancelled:()=>run!==active});
  if(run!==active)return;
  const searchableNormalized=pdfResult.text.toLowerCase().replace(/\s+/g," ");
  if(!searchableNormalized.includes("knightfall scribe self-test passed"))
   throw Error("Selectable PDF text extraction did not return the expected text: "+pdfResult.text);
  function makePositionedTextPdf(){
   const entries=[
    [60,700,"LEFT COLUMN TOP"],
    [340,700,"RIGHT COLUMN TOP"],
    [60,670,"LEFT COLUMN BOTTOM"],
    [340,670,"RIGHT COLUMN BOTTOM"]
   ];
   const encoder=new TextEncoder();
   const stream=entries.map(([x,y,text])=>"BT /F1 12 Tf "+x+" "+y+" Td ("+text+") Tj ET").join("\n");
   const objects=[
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Length "+encoder.encode(stream).length+" >>\nstream\n"+stream+"\nendstream"
   ];
   let source="%PDF-1.4\n";
   const offsets=[0];
   for(let index=0;index<objects.length;index++){
    offsets.push(encoder.encode(source).length);
    source+=(index+1)+" 0 obj\n"+objects[index]+"\nendobj\n";
   }
   const xref=encoder.encode(source).length;
   source+="xref\n0 "+(objects.length+1)+"\n0000000000 65535 f \n";
   for(const offset of offsets.slice(1))source+=String(offset).padStart(10,"0")+" 00000 n \n";
   source+="trailer\n<< /Size "+(objects.length+1)+" /Root 1 0 R >>\nstartxref\n"+xref+"\n%%EOF";
   return new Blob([source],{type:"application/pdf"});
  }
  const orderFile=new File([makePositionedTextPdf()],"Knightfall-reading-order-self-test.pdf",{type:"application/pdf"});
  const orderResult=await extractTextract(orderFile,{notify:message=>{if(run===active)report("PDF reading-order check: "+message);},cancelled:()=>run!==active});
  if(run!==active)return;
  const orderMarkers=["LEFT COLUMN TOP","LEFT COLUMN BOTTOM","RIGHT COLUMN TOP","RIGHT COLUMN BOTTOM"]
   .map(marker=>orderResult.text.indexOf(marker));
  if(orderMarkers.some(index=>index<0)||orderMarkers.some((index,position)=>position>0&&index<=orderMarkers[position-1]))
   throw Error("PDF multi-column reading order was incorrect. Expected left-column top-to-bottom, then right-column top-to-bottom. Extracted: "+orderResult.text);
  async function makeJpeg(label){
   const canvas=document.createElement("canvas");
   canvas.width=1800;canvas.height=400;
   try{
    const context=canvas.getContext("2d");
    if(!context)throw Error("Browser canvas is unavailable for the OCR self-test.");
    context.fillStyle="#fff";context.fillRect(0,0,canvas.width,canvas.height);
    context.fillStyle="#111";context.font="bold 90px Arial";
    context.fillText(label,48,245);
    const blob=await new Promise((resolve,reject)=>canvas.toBlob(value=>value?resolve(value):reject(Error("Could not create the local OCR test image.")),"image/jpeg",0.96));
    return new Uint8Array(await blob.arrayBuffer());
   }finally{canvas.width=0;canvas.height=0;}
  }
  function makeImagePdf(jpeg,mixedText=""){
   const encoder=new TextEncoder();
   const safeText=String(mixedText).replace(/[\\()]/g,"\\$&");
   const pageContent=(mixedText?"BT /F1 18 Tf 72 760 Td ("+safeText+") Tj ET\n":"")+
    "q 612 0 0 136 0 300 cm /Im0 Do Q";
   const contentBytes=encoder.encode(pageContent);
   const objects=[
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /XObject << /Im0 4 0 R >> /Font << /F1 6 0 R >> >> /Contents 5 0 R >>",
    "image","content",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"
   ];
   const chunks=[encoder.encode("%PDF-1.4\n")],offsets=[0];
   let length=chunks[0].length;
   for(let i=0;i<objects.length;i++){
    offsets.push(length);
    const head=encoder.encode((i+1)+" 0 obj\n");chunks.push(head);length+=head.length;
    if(i===3){
     const before=encoder.encode("<< /Type /XObject /Subtype /Image /Width 1800 /Height 400 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length "+jpeg.length+" >>\nstream\n");
     const after=encoder.encode("\nendstream\n");
     chunks.push(before,jpeg,after);length+=before.length+jpeg.length+after.length;
    }else if(i===4){
     const before=encoder.encode("<< /Length "+contentBytes.length+" >>\nstream\n");
     const after=encoder.encode("\nendstream\n");
     chunks.push(before,contentBytes,after);length+=before.length+contentBytes.length+after.length;
    }else{
     const body=encoder.encode(objects[i]+"\n");chunks.push(body);length+=body.length;
    }
    const tail=encoder.encode("endobj\n");chunks.push(tail);length+=tail.length;
   }
   const xrefOffset=length;
   let xref="xref\n0 "+(objects.length+1)+"\n0000000000 65535 f \n";
   for(const offset of offsets.slice(1))xref+=String(offset).padStart(10,"0")+" 00000 n \n";
   xref+="trailer\n<< /Size "+(objects.length+1)+" /Root 1 0 R >>\nstartxref\n"+xrefOffset+"\n%%EOF";
   chunks.push(encoder.encode(xref));
   return new Blob(chunks,{type:"application/pdf"});
  }
  const imageBytes=await makeJpeg("KNIGHTFALL OCR TEST");
  const imageFile=new File([imageBytes],"Knightfall-self-test.jpg",{type:"image/jpeg"});
  const imageResult=await extractTextract(imageFile,{notify:message=>{if(run===active)report("Image OCR check: "+message);},cancelled:()=>run!==active});
  if(run!==active)return;
  const normalized=imageResult.text.toUpperCase().replace(/[^A-Z0-9]/g,"");
  if(!normalized.includes("KNIGHTFALLOCRTEST"))throw Error("Tesseract loaded, but the generated image text was not recognized accurately enough: "+imageResult.text);
  const scannedBytes=await makeJpeg("KNIGHTFALL SCANNED OCR TEST");
  const scannedFile=new File([makeImagePdf(scannedBytes)],"Knightfall-scanned-self-test.pdf",{type:"application/pdf"});
  const scannedResult=await extractTextract(scannedFile,{notify:message=>{if(run===active)report("Scanned PDF check: "+message);},cancelled:()=>run!==active});
  if(run!==active)return;
  const scannedNormalized=scannedResult.text.toUpperCase().replace(/[^A-Z0-9]/g,"");
  if(!scannedNormalized.includes("KNIGHTFALLSCANNEDOCRTEST"))
   throw Error("The scanned PDF image was not OCRed accurately enough: "+scannedResult.text);
  const mixedBytes=await makeJpeg("KNIGHTFALL MIXED OCR TEST");
  const mixedFile=new File([makeImagePdf(mixedBytes,"DIGITAL MIXED PDF HEADING")],"Knightfall-mixed-self-test.pdf",{type:"application/pdf"});
  const mixedResult=await extractTextract(mixedFile,{notify:message=>{if(run===active)report("Mixed PDF check: "+message);},cancelled:()=>run!==active});
  if(run!==active)return;
  const mixedNormalized=mixedResult.text.toUpperCase().replace(/[^A-Z0-9]/g,"");
  if(!mixedNormalized.includes("DIGITALMIXEDPDFHEADING")||!mixedNormalized.includes("KNIGHTFALLMIXEDOCRTEST"))
   throw Error("Mixed PDF extraction did not preserve both selectable text and embedded image text: "+mixedResult.text);
  output.value="Searchable PDF check:\n"+pdfResult.text+"\n\nPDF reading-order check:\n"+orderResult.text+"\n\nImage OCR check:\n"+imageResult.text+"\n\nScanned PDF OCR check:\n"+scannedResult.text+"\n\nMixed PDF check:\n"+mixedResult.text;
  renderInsights();
  stats.textContent="5 extraction paths verified · local OCR · "+(imageResult.characters+scannedResult.characters+mixedResult.characters).toLocaleString()+" OCR characters";
  copyButton.disabled=false;downloadButton.disabled=false;handoffButton.disabled=false;
  report("Scribe self-test passed: searchable PDF, multi-column reading order, image OCR, scanned PDF OCR, and mixed-page text+image extraction all work locally.");
 }catch(error){
  if(run===active){output.value="";renderInsights();report(error?.message||"Scribe self-test failed.",true);}
 }finally{if(run===active)setBusy(false);}
});
