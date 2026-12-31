/**
 * Self-hosted upstream engines for Knightfall Scribe.
 * Runtime assets are built from pinned npm distributions and the official
 * tesseract-ocr/tessdata_fast English model, then served from this origin.
 * Original documents are never uploaded or sent to a remote OCR service.
 */
import {readKnightfallOffice} from "./chaos-textract-native-zip.mjs";
const BASE="/vendor/textract";
export const MAX_IMAGE_PIXELS=24_000_000;
export const MAX_PDF_PAGE_PIXELS=8_000_000;
let workerPromise=null,workerNotify=()=>{},workerLanguage=null;
export const TEXTRACT_OCR_LANGUAGES=Object.freeze({eng:"English",spa:"Spanish",fra:"French",deu:"German"});
export function resolveTextractOcrLanguage(value){return Object.hasOwn(TEXTRACT_OCR_LANGUAGES,String(value||""))?String(value):"eng";}
/** Read dimensions from common image headers before allocating decoded pixels. */
export function readKnightfallImageDimensions(bytes){
 if(!(bytes instanceof Uint8Array))return null;
 const u16=i=>i+2<=bytes.length?bytes[i]|(bytes[i+1]<<8):0;
 const u24=i=>i+3<=bytes.length?bytes[i]|(bytes[i+1]<<8)|(bytes[i+2]<<16):0;
 const u32=i=>i+4<=bytes.length?(bytes[i]|(bytes[i+1]<<8)|(bytes[i+2]<<16)|(bytes[i+3]<<24))>>>0:0;
 const u32be=i=>i+4<=bytes.length?((bytes[i]*0x1000000)+(bytes[i+1]<<16)+(bytes[i+2]<<8)+bytes[i+3])>>>0:0;
 const ascii=(i,s)=>i+s.length<=bytes.length&&[...s].every((ch,n)=>bytes[i+n]===ch.charCodeAt(0));
 if(bytes.length>=24&&bytes[0]===137&&ascii(1,"PNG\r\n\x1a\n"))
  return {width:u32be(16),height:u32be(20),format:"png"};
 if(bytes.length>=10&&(ascii(0,"GIF87a")||ascii(0,"GIF89a")))
  return {width:u16(6),height:u16(8),format:"gif"};
 if(bytes.length>=26&&bytes[0]===66&&bytes[1]===77){
  const rawHeight=u32(22);
  // BMP stores top-down image height as a signed negative 32-bit integer.
  const height=rawHeight>0x7fffffff?0x100000000-rawHeight:rawHeight;
  return {width:u32(18),height,format:"bmp"};
 }
 if(bytes.length>=30&&ascii(0,"RIFF")&&ascii(8,"WEBP")){
  if(ascii(12,"VP8X"))return {width:u24(24)+1,height:u24(27)+1,format:"webp"};
  if(ascii(12,"VP8L")&&bytes[20]===0x2f){
   const b1=bytes[21],b2=bytes[22],b3=bytes[23],b4=bytes[24];
   return {width:1+(((b2&0x3f)<<8)|b1),height:1+(((b4&0x0f)<<10)|(b3<<2)|((b2&0xc0)>>6)),format:"webp"};
  }
  if(ascii(12,"VP8 ")&&bytes.length>=30&&bytes[23]===0x9d&&bytes[24]===0x01&&bytes[25]===0x2a)
   return {width:u16(26)&0x3fff,height:u16(28)&0x3fff,format:"webp"};
 }
 if(bytes.length>=4&&bytes[0]===0xff&&bytes[1]===0xd8){
  let i=2;
  while(i+4<=bytes.length){
   if(bytes[i]!==0xff){i++;continue;}
   while(i<bytes.length&&bytes[i]===0xff)i++;
   const marker=bytes[i++];
   if(marker===0xd8||marker===0xd9||marker===0x01||(marker>=0xd0&&marker<=0xd7))continue;
   if(i+2>bytes.length)break;
   const length=(bytes[i]<<8)|bytes[i+1];
   if(length<2||i+length>bytes.length)break;
   if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker)&&length>=7)
    return {width:(bytes[i+5]<<8)|bytes[i+6],height:(bytes[i+3]<<8)|bytes[i+4],format:"jpeg"};
   i+=length;
  }
 }
 // HEIF/AVIF dimensions live in an ISO-BMFF "ispe" FullBox, not
 // in arbitrary byte sequences. Walk real box boundaries so image payloads
 // cannot masquerade as dimensions. Bound depth and box count for hostile files.
 const containers=new Set(["meta","iprp","ipco","moov","trak","mdia","minf","stbl","dinf","edts","moof","traf","mfra","udta","ilst","sinf","schi","ipro","iref","grpl"]);
 let visited=0;
 const walk=(start,end,depth)=>{
  if(depth>12||visited>4096)return null;
  let offset=start;
  while(offset+8<=end&&visited++<4096){
   const size32=u32be(offset),type=String.fromCharCode(...bytes.subarray(offset+4,offset+8));
   let header=8,size=size32;
   if(size32===1){
    if(offset+16>end)return null;
    const high=u32be(offset+8),low=u32be(offset+12);
    size=high*0x100000000+low;header=16;
    if(!Number.isSafeInteger(size))return null;
   }else if(size32===0)size=end-offset;
   if(size<header||size>end-offset)return null;
   const payload=offset+header,boxEnd=offset+size;
   if(type==="ispe"&&size>=header+12){
    const width=u32be(payload+4),height=u32be(payload+8);
    if(width&&height)return {width,height,format:"isobmff"};
   }
   if(containers.has(type)){
    const childStart=payload+(type==="meta"?4:0);
    if(childStart<=boxEnd){
     const found=walk(childStart,boxEnd,depth+1);
     if(found)return found;
    }
   }
   offset=boxEnd;
  }
  return null;
 };
 if(bytes.length>=16){
  const found=walk(0,bytes.length,0);
  if(found)return found;
 }
 return null;
}
/** Resolve the API shape used by the pinned Tesseract.js ESM distribution.
 * Its 6.0.1 browser bundle exposes a default object (not named exports).
 * Keep compatibility with named exports and nested CJS/ESM interop wrappers.
 */
export function resolveKnightfallTesseractCreateWorker(module){
 const candidates=[module,module?.default,module?.default?.default];
 for(const owner of candidates){
  if(typeof owner==="function")return {createWorker:owner,owner};
  if(owner&&typeof owner.createWorker==="function")return {createWorker:owner.createWorker,owner};
 }
 return null;
}
async function tesseractWorker(notify=()=>{},requestedLanguage="eng"){
 const language=resolveTextractOcrLanguage(requestedLanguage);
 workerNotify=notify;
 if(!workerPromise){
  workerPromise=(async()=>{
   const tesseract=await import(BASE+"/tesseract/tesseract.esm.min.js");
   const api=resolveKnightfallTesseractCreateWorker(tesseract);
   if(!api){
    const exports=Object.keys(tesseract||{}).join(", ")||"none";
    const defaults=Object.keys(tesseract?.default||{}).join(", ")||"none";
    throw Error("The locally hosted Tesseract 6.0.1 module has no callable createWorker export. Module exports: "+exports+"; default exports: "+defaults+". Check the deployed vendor bundle, then refresh Scribe.");
   }
   const worker=await api.createWorker.call(api.owner,language,1,{
    workerPath:BASE+"/tesseract/worker.min.js",
    corePath:BASE+"/tesseract-core/",
    langPath:BASE+"/lang/",
    gzip:false,
    logger:event=>{
     if(event?.status)workerNotify("Tesseract: "+event.status+
      (Number.isFinite(event.progress)?" "+Math.round(event.progress*100)+"%":""));
    }
   });
   workerLanguage=language;
   return worker;
  })().catch(error=>{workerPromise=null;workerLanguage=null;throw error;});
 }
 const worker=await workerPromise;
 if(workerLanguage!==language){
  if(typeof worker.reinitialize!=="function")
   throw Error("This local Tesseract worker cannot switch OCR languages. Refresh Scribe after its vendor update.");
  notify("Loading local "+TEXTRACT_OCR_LANGUAGES[language]+" OCR model…");
  await worker.reinitialize(language,1);
  workerLanguage=language;
 }
 return worker;
}
export async function readKnightfallUpstreamImage(file,{notify=()=>{},cancelled=()=>false,rotation=0,language="eng"}={}){
 if(![0,90,180,270].includes(rotation))throw Error("Unsupported photo orientation.");
 if(cancelled())throw Error("OCR cancelled.");
 let input=file,bitmap=null,canvas=null;
 try{
  // Read a bounded header only. Copying the entire compressed file just to
  // inspect dimensions needlessly doubles memory before image decoding.
  const headerBytes=new Uint8Array(await file.slice(0,1024*1024).arrayBuffer());
  const dimensions=readKnightfallImageDimensions(headerBytes);
  if(dimensions){
   const declaredPixels=dimensions.width*dimensions.height;
   if(!Number.isSafeInteger(declaredPixels)||declaredPixels<1)
    throw Error("The image has invalid dimensions.");
   if(declaredPixels>MAX_IMAGE_PIXELS)
    throw Error("This image is too large to OCR safely ("+dimensions.width+" × "+dimensions.height+" pixels). Resize it below 24 megapixels and try again.");
  }else if(headerBytes.length>=12&&String.fromCharCode(...headerBytes.subarray(4,8))==="ftyp"&&
    Number(file.size)>headerBytes.length){
   // A large HEIF/AVIF whose dimensions are not visible in the bounded
   // metadata scan cannot be safely decoded without a preflight check.
   throw Error("This HEIF/AVIF image has metadata too large to inspect safely. Convert it to JPEG or PNG and try again.");
  }
  if(cancelled())throw Error("OCR cancelled.");
  // Keep the post-decode check for formats with unknown or malformed headers.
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
 const selectedLanguage=resolveTextractOcrLanguage(language);
 const worker=await tesseractWorker(notify,selectedLanguage);
 if(cancelled())throw Error("OCR cancelled.");
 const result=await worker.recognize(input);
 if(cancelled())throw Error("OCR cancelled.");
 const text=String(result?.data?.text||"").trim();
 if(!text)throw Error("Tesseract could not recognize readable text in this image.");
 return {text,confidence:Number.isFinite(result.data.confidence)?result.data.confidence/100:null,
  method:"tesseract-local",rotation,language:selectedLanguage};
}
/**
 * Rebuild PDF.js text items into visual lines and, only when repeated x-starts
 * provide strong evidence, read columns top-to-bottom instead of row-by-row.
 * Ambiguous layouts retain the page's original item order.
 */
export function extractKnightfallPdfTableRows(items,pageWidth=612){
 const width=Number.isFinite(pageWidth)&&pageWidth>0?pageWidth:612;
 const valid=(items||[]).filter(item=>typeof item?.str==="string"&&item.str.trim()&&
  Number.isFinite(item.transform?.[4])&&Number.isFinite(item.transform?.[5]))
  .map(item=>({text:item.str.trim(),x:item.transform[4],
   right:item.transform[4]+Math.max(0,Number(item.width)||0),
   y:item.transform[5],height:Math.max(1,Math.hypot(item.transform[2]||0,item.transform[3]||0))}));
 if(valid.length<6)return null;
 const rows=[];
 for(const item of valid.sort((a,b)=>b.y-a.y||a.x-b.x)){
  const tolerance=Math.max(2.2,item.height*.25);
  let target=null,best=tolerance;
  for(const row of rows){const delta=Math.abs(row.y-item.y);if(delta<=best){best=delta;target=row;}}
  if(!target){target={y:item.y,items:[]};rows.push(target);}
  target.items.push(item);
 }
 const cellGap=Math.max(18,width*.025);
 const candidates=[];
 for(const row of rows){
  row.items.sort((a,b)=>a.x-b.x);
  const cells=[];
  for(const item of row.items){
   let cell=cells.at(-1);
   if(!cell||item.x-cell.right>cellGap){
    cell={x:item.x,right:item.right,parts:[item.text]};cells.push(cell);
   }else{
    cell.parts.push(item.text);cell.right=Math.max(cell.right,item.right);
   }
  }
  if(cells.length>=2&&cells.length<=6)candidates.push({y:row.y,cells});
 }
 if(candidates.length<3)return null;
 const counts=new Map();
 for(const row of candidates)counts.set(row.cells.length,(counts.get(row.cells.length)||0)+1);
 const [columnCount,frequency]=[...counts.entries()].sort((a,b)=>b[1]-a[1]||b[0]-a[0])[0]||[];
 if(!columnCount||columnCount<2||frequency<3)return null;
 const aligned=candidates.filter(row=>row.cells.length===columnCount);
 if(aligned.length<3)return null;
 const tolerance=Math.max(7,width*.014);
 const anchors=Array.from({length:columnCount},(_,column)=>{
  const cells=aligned.map(row=>row.cells[column]);
  const starts=cells.map(cell=>cell.x),ends=cells.map(cell=>cell.right);
  const spread=values=>Math.max(...values)-Math.min(...values);
  return spread(starts)<=spread(ends)?{edge:"start",value:starts.reduce((a,b)=>a+b,0)/starts.length,spread:spread(starts)}:
   {edge:"end",value:ends.reduce((a,b)=>a+b,0)/ends.length,spread:spread(ends)};
 });
 if(anchors.some(anchor=>anchor.spread>tolerance))return null;
 // Require a repeated numeric/date-like column as a second independent signal.
 // This deliberately leaves text-only tables to ordinary reading-order output
 // rather than mislabeling two-column prose as a table.
 const hasValueColumn=Array.from({length:columnCount},(_,column)=>
  aligned.map(row=>row.cells[column].parts.join(" ").trim()))
  .some(values=>values.length>=3&&values.filter(value=>
   /^(?:[€£$¥]?\s*[-+]?\d[\d,.:/%-]*\s*)$/u.test(value)||
   /^\d{1,4}[-/.]\d{1,2}[-/.]\d{1,4}$/u.test(value)).length>=Math.ceil(values.length*.6));
 const textOnlyGrid=columnCount>=3&&aligned.length>=4&&
  Array.from({length:columnCount},(_,column)=>{
   const values=aligned.map(row=>row.cells[column].parts.join(" ").trim());
   const compact=values.filter(value=>value.length<=64).length;
   const distinct=new Set(values.map(value=>value.toLocaleLowerCase()));
   return compact>=Math.ceil(values.length*.75)&&distinct.size>=3;
  }).every(Boolean);
 if(!hasValueColumn&&!textOnlyGrid)return null;
 // Distinct, consistently ordered column anchors are the key safeguard against
 // mistaking arbitrary text fragments for a grid. Text-only grids need at least
 // three columns and four compact, consistently aligned rows; ordinary two-column
 // prose still fails the independent numeric/date signal above.
 for(let i=1;i<anchors.length;i++)
  if(anchors[i].value-anchors[i-1].value<Math.max(20,width*.035))return null;
 const output=aligned.sort((a,b)=>b.y-a.y).map(row=>
  row.cells.map(cell=>cell.parts.join(" ").replace(/\s+/g," ").trim()).join("\t"));
 return output.join("\n");
}
export function orderKnightfallPdfTextItems(items,pageWidth=612){
 const valid=(items||[]).filter(item=>typeof item?.str==="string"&&item.str.trim()&&
  Number.isFinite(item.transform?.[4])&&Number.isFinite(item.transform?.[5]));
 if(!valid.length)return "";
 const width=Number.isFinite(pageWidth)&&pageWidth>0?pageWidth:612;
 const sorted=valid.map(item=>({
  text:item.str.trim(),x:item.transform[4],y:item.transform[5],
  right:item.transform[4]+Math.max(0,Number(item.width)||0),
  height:Math.max(1,Math.hypot(item.transform[2]||0,item.transform[3]||0))
 })).sort((a,b)=>b.y-a.y||a.x-b.x);
 const lines=[];
 for(const item of sorted){
  const tolerance=Math.max(2.5,item.height*.28);
  let line=null,best=tolerance;
  for(const candidate of lines){
   const distance=Math.abs(candidate.y-item.y);
   if(distance<=best){best=distance;line=candidate;}
  }
  if(!line){line={y:item.y,items:[]};lines.push(line);}
  line.items.push(item);
 }
 lines.sort((a,b)=>b.y-a.y);
 const gapLimit=Math.max(36,width*.035),blocks=[];
 for(const line of lines){
  line.items.sort((a,b)=>a.x-b.x);
  let current=null;
  for(const item of line.items){
   if(!current||item.x-current.right>gapLimit){
    current={x:item.x,y:line.y,right:item.right,parts:[item.text],line};
    blocks.push(current);
    line.blocks??=[];
    line.blocks.push(current);
   }else{
    current.parts.push(item.text);
    current.right=Math.max(current.right,item.right);
   }
  }
 }
 for(const block of blocks)block.text=block.parts.join(" ").replace(/\s+/g," ").trim();
 const clusterTolerance=Math.max(24,width*.045),clusters=[];
 const fullWidthBlocks=blocks.filter(block=>block.right-block.x>=width*.55&&
  block.x<=width*.28&&block.right>=width*.72);
 const clusterCandidates=blocks.filter(block=>!fullWidthBlocks.includes(block));
 for(const block of [...clusterCandidates].sort((a,b)=>a.x-b.x)){
  let cluster=clusters.find(value=>Math.abs(value.x-block.x)<=clusterTolerance);
  if(!cluster){cluster={x:block.x,blocks:[]};clusters.push(cluster);}
  cluster.blocks.push(block);
  cluster.x=cluster.blocks.reduce((sum,value)=>sum+value.x,0)/cluster.blocks.length;
 }
 clusters.sort((a,b)=>a.x-b.x);
 const repeated=clusters.filter(cluster=>new Set(cluster.blocks.map(block=>Math.round(block.y*2)/2)).size>=2);
 const clearColumns=repeated.length>=2&&repeated[1].x-repeated[0].x>width*.18;
 if(clearColumns){
  // Full-width headings and footers do not belong to either column. Keep them
  // instead of silently dropping them when the column clusters are selected.
  // Preserve isolated callouts, captions, and marginal notes. Assign each
  // non-full-width orphan to its nearest detected column instead of dropping it
  // or treating it as a page-wide separator that would split both columns.
  const columnBlocks=repeated.flatMap(cluster=>cluster.blocks);
  const columnSet=new Set(columnBlocks);
  const orphanBlocks=blocks.filter(block=>!columnSet.has(block)&&!fullWidthBlocks.includes(block));
  for(const block of orphanBlocks){
   const nearest=repeated.reduce((best,cluster)=>
    Math.abs(cluster.x-block.x)<Math.abs(best.x-block.x)?cluster:best,repeated[0]);
   nearest.blocks.push(block);
  }
  const separators=fullWidthBlocks.sort((a,b)=>b.y-a.y);
  const output=[];
  let upper=Infinity;
  for(const separator of separators){
   // A full-width heading or rule divides the page into independent reading
   // bands. Within each band, retain left-column then right-column order.
   for(const cluster of repeated){
    const band=cluster.blocks.filter(block=>block.y<upper&&block.y>separator.y)
     .sort((a,b)=>b.y-a.y||a.x-b.x);
    if(band.length)output.push(band.map(block=>block.text).join("\n"));
   }
   output.push(separator.text);
   upper=separator.y;
  }
  for(const cluster of repeated){
   const band=cluster.blocks.filter(block=>block.y<upper).sort((a,b)=>b.y-a.y||a.x-b.x);
   if(band.length)output.push(band.map(block=>block.text).join("\n"));
  }
  return output.join("\n\n");
 }
 return lines.map(line=>(line.blocks||[]).sort((a,b)=>a.x-b.x)
  .map(block=>block.text).join(" ")).join("\n").trim();
}
/**
 * Merge text found in scanned portions of mixed PDFs without repeating the
 * selectable layer. Keep meaningful single-word labels too: form fields and
 * short headings are often exactly the text the native layer missed.
 */
export function mergeKnightfallPdfOcrText(selectable,ocrText){
 const tokens=value=>String(value||"").toLocaleLowerCase().match(/[\p{L}\p{N}]+/gu)||[];
 const base=String(selectable||"").trim();
 const seen=new Set(tokens(base)),additions=[];
 const lineKey=value=>tokens(value).join(" ");
 const seenLines=new Set(base.split(/\r?\n/).map(lineKey).filter(Boolean));
 for(const rawLine of String(ocrText||"").split(/\r?\n/)){
  const line=rawLine.trim();
  if(!line)continue;
  const words=tokens(line);
  if(!words.length)continue;
  const key=lineKey(line);
  if(!key||seenLines.has(key))continue;
  const novel=words.filter(word=>!seen.has(word));
  const compact=line.replace(/[\s:.)\]-]+$/u,"");
  const shortLabel=/^[A-Z0-9]{2,}$/u.test(compact);
  // A familiar field label must not hide a newly recognized value. Exact
  // normalized line duplicates are filtered separately, so one novel token
  // is enough for a multiword OCR line to survive.
  const keep=words.length===1
   ? (words[0].length>=3||shortLabel||(!/\p{Script=Latin}/u.test(words[0])&&[...words[0]].length>=2))&&novel.length===1
   : novel.length>=Math.max(1,Math.ceil(words.length*.25));
  if(!keep)continue;
  additions.push(line);
  seenLines.add(key);
  for(const word of words)seen.add(word);
 }
 return base+(additions.length?"\n\n[Additional text detected in embedded page image]\n"+additions.join("\n"):"");
}
export async function readKnightfallUpstreamPdf(file,{notify=()=>{},cancelled=()=>{},maxPages=24,language="eng"}={}){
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
 let pdf=null;
 const maxPagePixels=MAX_PDF_PAGE_PIXELS;
 try{
  pdf=await loading.promise;
  const pages=Math.min(pdf.numPages,maxPages),parts=[];
  for(let n=1;n<=pages;n++){
   if(cancelled())throw Error("Extraction cancelled.");
   notify("Reading PDF page "+n+" of "+pages+"…");
   const page=await pdf.getPage(n);
   let canvas=null;
   try{
    const content=await page.getTextContent();
    const pageWidth=Array.isArray(page.view)&&page.view.length>=4?page.view[2]-page.view[0]:612;
    const readingOrder=orderKnightfallPdfTextItems(content.items,pageWidth);
    const table=extractKnightfallPdfTableRows(content.items,pageWidth);
    // Keep all page text intact; expose the coordinate-aligned grid as a clearly
    // labeled structured supplement instead of replacing surrounding prose.
    const selectable=table?
     readingOrder+"\n\n[Detected coordinate-aligned table; verify cell boundaries]\n"+table:
     readingOrder;
    // A page may contain a small digital heading plus a large scanned receipt,
    // form, or photograph. Text length alone is not enough to classify it.
    const operators=await page.getOperatorList();
    const imageOps=new Set([
     pdfjs.OPS.paintImageXObject,pdfjs.OPS.paintInlineImageXObject,
     pdfjs.OPS.paintImageMaskXObject,pdfjs.OPS.paintJpegXObject,
     pdfjs.OPS.paintImageXObjectRepeat
    ].filter(Number.isFinite));
    const hasRasterImage=operators.fnArray.some(op=>imageOps.has(op));
    if(selectable.length>=12&&!hasRasterImage){
     parts.push("Page "+n+"\n"+selectable);
     continue;
    }
    notify((selectable?"Checking embedded page image ":"Rendering scanned PDF page ")+n+" locally for OCR…");
    const unit=page.getViewport({scale:1});
    const scale=Math.min(2,1800/Math.max(unit.width,unit.height),
     Math.sqrt(maxPagePixels/(unit.width*unit.height)));
    const viewport=page.getViewport({scale});
    canvas=document.createElement("canvas");
    canvas.width=Math.max(1,Math.ceil(viewport.width));
    canvas.height=Math.max(1,Math.ceil(viewport.height));
    const ctx=canvas.getContext("2d",{willReadFrequently:false});
    if(!ctx)throw Error("This browser cannot render the PDF page.");
    await page.render({canvasContext:ctx,viewport}).promise;
    if(cancelled())throw Error("Extraction cancelled.");
    const worker=await tesseractWorker(notify,language);
    const recognized=await worker.recognize(canvas);
    if(cancelled())throw Error("Extraction cancelled.");
    const ocrText=String(recognized?.data?.text||"").trim();
    if(!selectable){
     parts.push("Page "+n+"\n"+(ocrText||"[No readable text detected on this scanned page.]"));
    }else{
     parts.push("Page "+n+"\n"+mergeKnightfallPdfOcrText(selectable,ocrText));
    }
   }finally{
    if(canvas){canvas.width=0;canvas.height=0;}
    page.cleanup();
   }
  }
  if(pdf.numPages>pages)parts.push("[Notice: Only "+pages+" of "+pdf.numPages+" PDF pages were processed. Split the document to extract the remainder.]");
  return parts.join("\n\n");
 }finally{
  if(pdf)await pdf.destroy();
  else await loading.destroy();
 }
}
export async function readKnightfallUpstreamOffice(file,extension,{notify=()=>{},cancelled=()=>false}={}){
 // Knightfall's ZIP reader already validates entry bounds, compression, lengths,
 // CRCs and total expanded XML while reading only the OOXML parts it needs.
 // A second whole-archive JSZip pass decompressed every embedded item first,
 // defeating those limits and duplicating CPU and memory use.
 notify("Reading Office package with Knightfall's bounded ZIP reader…");
 return readKnightfallOffice(file,extension,{notify,cancelled});
}
