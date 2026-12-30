/**
 * Self-hosted upstream engines for Knightfall Scribe.
 * Runtime assets are built from pinned npm distributions and the official
 * tesseract-ocr/tessdata_fast English model, then served from this origin.
 * Original documents are never uploaded or sent to a remote OCR service.
 */
const BASE="/vendor/textract";
const MAX_IMAGE_PIXELS=24_000_000;
let workerPromise=null,workerNotify=()=>{};
async function tesseractWorker(notify=()=>{}){
 workerNotify=notify;
 if(!workerPromise){
  workerPromise=(async()=>{
   const tesseract=await import(BASE+"/tesseract/tesseract.esm.min.js");
   // Support named and default-namespace exports from the self-hosted bundle.
   const createWorker=tesseract.createWorker??tesseract.default?.createWorker;
   if(typeof createWorker!=="function"){
    throw Error("The locally hosted Tesseract runtime loaded, but its createWorker API is missing. Refresh Scribe after the vendor runtime finishes deploying.");
   }
   return createWorker("eng",1,{
    workerPath:BASE+"/tesseract/worker.min.js",
    corePath:BASE+"/tesseract-core/",
    langPath:BASE+"/lang/",
    gzip:false,
    logger:event=>{
     if(event?.status)workerNotify("Tesseract: "+event.status+
      (Number.isFinite(event.progress)?" "+Math.round(event.progress*100)+"%":""));
    }
   });
  })().catch(error=>{workerPromise=null;throw error;});
 }
 return workerPromise;
}
export async function readKnightfallUpstreamImage(file,{notify=()=>{},cancelled=()=>false,rotation=0}={}){
 if(![0,90,180,270].includes(rotation))throw Error("Unsupported photo orientation.");
 if(cancelled())throw Error("OCR cancelled.");
 let input=file,bitmap=null,canvas=null;
 try{
  // Decode once to enforce a pixel budget before handing an image to WebAssembly.
  // Compressed file size alone is not a reliable bound on decoded memory use.
  bitmap=await createImageBitmap(file);
  const pixels=bitmap.width*bitmap.height;
  if(!Number.isSafeInteger(pixels)||pixels<1)throw Error("The image has invalid dimensions.");
  if(pixels>MAX_IMAGE_PIXELS)
   throw Error("This image is too large to OCR safely ("+bitmap.width+" × "+bitmap.height+" pixels). Resize it below 24 megapixels and try again.");
  if(cancelled())throw Error("OCR cancelled.");
  if(rotation){
   canvas=document.createElement("canvas");
   canvas.width=rotation===180?bitmap.width:bitmap.height;
   canvas.height=rotation===180?bitmap.height:bitmap.width;
   const ctx=canvas.getContext("2d");
   if(!ctx)throw Error("This browser cannot prepare the rotated image.");
   ctx.translate(canvas.width/2,canvas.height/2);
   ctx.rotate(rotation*Math.PI/180);
   ctx.drawImage(bitmap,-bitmap.width/2,-bitmap.height/2);
   input=await new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error("Could not prepare the rotated photo.")),"image/png"));
  }
 }finally{
  if(canvas){canvas.width=0;canvas.height=0;}
  bitmap?.close();
 }
 notify("Starting locally hosted Tesseract OCR…");
 const worker=await tesseractWorker(notify);
 if(cancelled())throw Error("OCR cancelled.");
 const result=await worker.recognize(input);
 if(cancelled())throw Error("OCR cancelled.");
 const text=String(result?.data?.text||"").trim();
 if(!text)throw Error("Tesseract could not recognize readable text in this image.");
 return {text,confidence:Number.isFinite(result.data.confidence)?result.data.confidence/100:null,
  method:"tesseract-local",rotation};
}
export async function readKnightfallUpstreamPdf(file,{notify=()=>{},cancelled=()=>{},maxPages=24}={}){
 // Node regression tests have no same-origin browser URL space or public vendor tree.
 // Keep those tests deterministic with the bounded native parser; production browsers use PDF.js below.
 if(typeof window==="undefined"){
  const {readKnightfallPdf}=await import("./chaos-textract-native-pdf.mjs");
  return readKnightfallPdf(file,{notify,cancelled});
 }
 notify("Loading locally hosted PDF.js…");
 const pdfjs=await import(BASE+"/pdfjs/pdf.mjs");
 pdfjs.GlobalWorkerOptions.workerSrc=BASE+"/pdfjs/pdf.worker.mjs";
 const bytes=new Uint8Array(await file.arrayBuffer());
 const loading=pdfjs.getDocument({data:bytes,useSystemFonts:true,isEvalSupported:false,
  cMapUrl:BASE+"/pdfjs/cmaps/",cMapPacked:true,
  standardFontDataUrl:BASE+"/pdfjs/standard_fonts/",wasmUrl:BASE+"/pdfjs/wasm/"});
 const pdf=await loading.promise;
 const pages=Math.min(pdf.numPages,maxPages),parts=[];
 try{
  for(let n=1;n<=pages;n++){
   if(cancelled())throw Error("Extraction cancelled.");
   notify("Reading PDF page "+n+" of "+pages+"…");
   const page=await pdf.getPage(n);
   const content=await page.getTextContent();
   let selectable="",lastY=null;
   for(const item of content.items){
    if(typeof item.str!=="string"||!item.str.trim())continue;
    const y=Number.isFinite(item.transform?.[5])?item.transform[5]:null;
    if(selectable)selectable+=y!==null&&lastY!==null&&Math.abs(y-lastY)>3?"\\n":" ";
    selectable+=item.str.trim();
    if(y!==null)lastY=y;
   }
   selectable=selectable.replace(/[ \t]+\\n/g,"\\n").trim();
   if(selectable.length>=12){
    parts.push("Page "+n+"\n"+selectable);
    continue;
   }
   notify("Rendering scanned PDF page "+n+" locally for OCR…");
   const viewport=page.getViewport({scale:Math.min(2,1800/Math.max(page.view[2]-page.view[0],page.view[3]-page.view[1]))});
   const canvas=document.createElement("canvas");
   canvas.width=Math.max(1,Math.ceil(viewport.width));
   canvas.height=Math.max(1,Math.ceil(viewport.height));
   const ctx=canvas.getContext("2d",{willReadFrequently:false});
   if(!ctx)throw Error("This browser cannot render the PDF page.");
   await page.render({canvasContext:ctx,viewport}).promise;
   if(cancelled())throw Error("Extraction cancelled.");
   const worker=await tesseractWorker(notify);
   const recognized=await worker.recognize(canvas);
   canvas.width=0;canvas.height=0;
   const text=String(recognized?.data?.text||"").trim();
   parts.push("Page "+n+"\n"+(text||"[No readable text detected on this scanned page.]"));
  }
 }finally{await pdf.destroy();}
 if(pdf.numPages>pages)parts.push("[Notice: Only "+pages+" of "+pdf.numPages+" PDF pages were processed. Split the document to extract the remainder.]");
 return parts.join("\n\n");
}
export async function readKnightfallUpstreamOffice(file,extension,{notify=()=>{},cancelled=()=>false}={}){
 // Knightfall's ZIP reader already validates entry bounds, compression, lengths,
 // CRCs and total expanded XML while reading only the OOXML parts it needs.
 // A second whole-archive JSZip pass decompressed every embedded item first,
 // defeating those limits and duplicating CPU and memory use.
 notify("Reading Office package with Knightfall's bounded ZIP reader…");
 return readKnightfallOffice(file,extension,{notify,cancelled});
}
