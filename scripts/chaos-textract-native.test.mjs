import test from "node:test";
import assert from "node:assert/strict";
import {deflateRawSync} from "node:zlib";
import {listKnightfallZipEntries,openKnightfallZip,readKnightfallOffice} from "../public/chaos-textract-native-zip.mjs";
import {extractKnightfallPdfOperators,readKnightfallPdf} from "../public/chaos-textract-native-pdf.mjs";
import {otsuThreshold,adaptiveInkMask,normalizeGlyph,classifyGlyph,decodeGlyphMask,rotateKnightfallGrey} from "../public/chaos-textract-native-ocr.mjs";
import {extractTextract,TEXTRACT_ENGINE} from "../public/chaos-textract-core.mjs";
import {readKnightfallImageDimensions,readKnightfallUpstreamImage,MAX_IMAGE_PIXELS,orderKnightfallPdfTextItems,extractKnightfallPdfTableRows,mergeKnightfallPdfOcrText,resolveKnightfallTesseractCreateWorker,TEXTRACT_OCR_LANGUAGES,resolveTextractOcrLanguage} from "../public/chaos-textract-upstream.mjs";
import {readFileSync} from "node:fs";

function crc32(bytes){let crc=0xFFFFFFFF;for(const byte of bytes){crc^=byte;for(let bit=0;bit<8;bit++)crc=(crc>>>1)^((crc&1)?0xEDB88320:0);}return (crc^0xFFFFFFFF)>>>0;}
function zipStored(name,source,method=0){
 const encoder=new TextEncoder(),filename=encoder.encode(name),data=encoder.encode(source);
 const packed=method===8?deflateRawSync(data):data,checksum=crc32(data);
 const local=new Uint8Array(30+filename.length+packed.length);
 const view=new DataView(local.buffer);
 view.setUint32(0,0x04034b50,true);view.setUint16(4,20,true);view.setUint16(8,method,true);
 view.setUint32(14,checksum,true);view.setUint32(18,packed.length,true);view.setUint32(22,data.length,true);
 view.setUint16(26,filename.length,true);local.set(filename,30);local.set(packed,30+filename.length);
 const center=new Uint8Array(46+filename.length),c=new DataView(center.buffer);
 c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);
 c.setUint16(10,method,true);c.setUint32(16,checksum,true);c.setUint32(20,packed.length,true);c.setUint32(24,data.length,true);
 c.setUint16(28,filename.length,true);center.set(filename,46);
 const footer=new Uint8Array(22),e=new DataView(footer.buffer);
 e.setUint32(0,0x06054b50,true);e.setUint16(8,1,true);e.setUint16(10,1,true);
 e.setUint32(12,center.length,true);e.setUint32(16,local.length,true);
 const combined=new Uint8Array(local.length+center.length+footer.length);
 combined.set(local);combined.set(center,local.length);combined.set(footer,local.length+center.length);
 return combined;
}
test("Knightfall native ZIP reads stored files and detects corruption",async()=>{
 const buffer=zipStored("word/document.xml","<w:document>KNIGHTFALL</w:document>");
 const index=listKnightfallZipEntries(buffer);
 assert.equal(index.size,1);
 const zip=await openKnightfallZip(buffer);
 assert.equal(await zip.read("word/document.xml"),"<w:document>KNIGHTFALL</w:document>");
 assert.throws(()=>listKnightfallZipEntries(new Uint8Array(22)),/directory not found/);
 const corrupted=buffer.slice();corrupted[30+"word/document.xml".length]^=1;
 const damaged=await openKnightfallZip(corrupted);
 await assert.rejects(()=>damaged.read("word/document.xml"),/CRC integrity verification/);
});
test("Knightfall native ZIP decompresses deflate without third-party library",async()=>{
 const buffer=zipStored("word/document.xml","hello native office engine",8);
 const zip=await openKnightfallZip(buffer);
 assert.equal(await zip.read("word/document.xml"),"hello native office engine");
});
test("original PDF parser reads text operators and a standard uncompressed page",async()=>{
 assert.match(extractKnightfallPdfOperators("BT (Hello Knightfall) Tj ET"),/Hello Knightfall/);
 assert.match(extractKnightfallPdfOperators("BT <00480069> Tj ET"),/Hi/);
 const stream="BT /F1 12 Tf 72 72 Td (Hello Knightfall) Tj ET";
 const pdf="%PDF-1.4\n1 0 obj\n<< /Type /Page /Contents 2 0 R >>\nendobj\n"+
  "2 0 obj\n<< /Length "+stream.length+" >>\nstream\n"+stream+"\nendstream\nendobj\n%%EOF";
 const data=new TextEncoder().encode(pdf);
 const result=await readKnightfallPdf({arrayBuffer:async()=>data.buffer});
 assert.match(result,/Page 1/);assert.match(result,/Hello Knightfall/);
});
test("PDF text extraction separates backward-positioned column blocks",()=>{
 const columns="BT 1 0 0 1 300 700 Tm (Right column) Tj 1 0 0 1 72 700 Tm (Left column) Tj ET";
 assert.equal(extractKnightfallPdfOperators(columns),"Right column\nLeft column");
 const inline="BT 1 0 0 1 72 700 Tm (First) Tj 1 0 0 1 120 700 Tm (Second) Tj ET";
 assert.equal(extractKnightfallPdfOperators(inline),"First Second");
});
test("PDF Td horizontal resets separate columns while forward moves preserve inline text",()=>{
 const columns="BT 1 0 0 1 300 700 Tm (Right column) Tj -228 0 Td (Left column) Tj ET";
 assert.equal(extractKnightfallPdfOperators(columns),"Right column\nLeft column");
 const inline="BT 1 0 0 1 72 700 Tm (First) Tj 48 0 Td (Second) Tj ET";
 assert.equal(extractKnightfallPdfOperators(inline),"First Second");
});

test("Tesseract 6.0.1 worker API resolves the real default-export bundle and interop variants",()=>{
 const createWorker=function(){return "worker-created";};
 assert.equal(resolveKnightfallTesseractCreateWorker({default:{createWorker}}).createWorker,createWorker);
 assert.equal(resolveKnightfallTesseractCreateWorker({createWorker}).createWorker,createWorker);
 assert.equal(resolveKnightfallTesseractCreateWorker({default:{default:{createWorker}}}).createWorker,createWorker);
 assert.equal(resolveKnightfallTesseractCreateWorker({default:createWorker}).createWorker,createWorker);
 assert.equal(resolveKnightfallTesseractCreateWorker({default:{createWorker:null}}),null);
 assert.equal(resolveKnightfallTesseractCreateWorker(null),null);
});

test("Tesseract worker initialization uses the pinned same-origin runtime and model paths",()=>{
 const source=readFileSync(new URL("../public/chaos-textract-upstream.mjs",import.meta.url),"utf8");
 assert.match(source,/resolveKnightfallTesseractCreateWorker\(tesseract\)/);
 assert.match(source,/api\.createWorker\.call\(api\.owner,language,1/);
 assert.match(source,/worker\.reinitialize\(language,1\)/);
 assert.match(source,/TEXTRACT_OCR_LANGUAGES/);
 assert.match(source,/workerPath:BASE\+"\/tesseract\/worker\.min\.js"/);
 assert.match(source,/corePath:BASE\+"\/tesseract-core\//);
 assert.match(source,/langPath:BASE\+"\/lang\//);
 assert.match(source,/gzip:false/);
});

test("PDF.js reading order groups clear columns top-to-bottom and preserves ambiguous layouts",()=>{
 const item=(str,x,y,width=110)=>({str,width,transform:[10,0,0,10,x,y]});
 const columns=[
  item("Right top",320,700),item("Left top",72,700),
  item("Right lower",320,680),item("Left lower",72,680)
 ];
 assert.equal(orderKnightfallPdfTextItems(columns,612),
  "Left top\nLeft lower\n\nRight top\nRight lower");
 const single=[
  item("First paragraph",72,700),item("Continued line",82,680),
  item("Last line",72,660)
 ];
 assert.equal(orderKnightfallPdfTextItems(single,612),
  "First paragraph\nContinued line\nLast line");
});
test("PDF.js column reading order preserves full-width page headings and footers",()=>{
 const item=(str,x,y,width)=>({str,width,transform:[10,0,0,10,x,y]});
 const items=[
  item("Annual Report 2026",72,760,468),
  item("Left top",72,740,110),item("Right top",320,740,110),
  item("Section Two",72,720,468),
  item("Left lower",72,700,110),item("Right lower",320,700,110),
  item("Confidential",72,660,468)
 ];
 assert.equal(orderKnightfallPdfTextItems(items,612),
  "Annual Report 2026\n\nLeft top\n\nRight top\n\nSection Two\n\nLeft lower\n\nRight lower\n\nConfidential");
});
test("mixed PDF OCR keeps distinct single-word labels without duplicating selectable text",()=>{
 assert.equal(mergeKnightfallPdfOcrText("Invoice total 125","Invoice total 125\nPAID\nSubtotal 100\nSubtotal 100"),
  "Invoice total 125\n\n[Additional text detected in embedded page image]\nPAID\nSubtotal 100");
 assert.equal(mergeKnightfallPdfOcrText("Name Address","Name Address\nID\nX\n123"),
  "Name Address\n\n[Additional text detected in embedded page image]\nID\n123");
 assert.equal(mergeKnightfallPdfOcrText("Résumé","Résumé\nRésumé\n東京\n東京"),
  "Résumé\n\n[Additional text detected in embedded page image]\n東京");
 assert.equal(mergeKnightfallPdfOcrText("Name","Name: Ronnie\nName: Ronnie\nTotal 5\nTotal 6"),
  "Name\n\n[Additional text detected in embedded page image]\nName: Ronnie\nTotal 5\nTotal 6");
});
test("PDF.js column reading order retains isolated notes between column bands",()=>{
 const item=(str,x,y,width)=>({str,width,transform:[10,0,0,10,x,y]});
 const items=[
  item("Left top",72,740,110),item("Right top",320,740,110),
  item("Margin note",520,730,65),
  item("Left lower",72,700,110),item("Right lower",320,700,110)
 ];
 assert.equal(orderKnightfallPdfTextItems(items,612),
  "Left top\nLeft lower\n\nRight top\nMargin note\nRight lower");
});
test("PDF.js reading order supports three clear columns without interleaving rows",()=>{
 const item=(str,x,y,width=105)=>({str,width,transform:[10,0,0,10,x,y]});
 const items=[
  item("Middle top",240,740),item("Right top",408,740),item("Left top",72,740),
  item("Right middle",408,720),item("Left middle",72,720),item("Middle middle",240,720),
  item("Middle bottom",240,700),item("Left bottom",72,700),item("Right bottom",408,700)
 ];
 assert.equal(orderKnightfallPdfTextItems(items,612),
  "Left top\nLeft middle\nLeft bottom\n\nMiddle top\nMiddle middle\nMiddle bottom\n\nRight top\nRight middle\nRight bottom");
});
test("PDF OCR reads multiple embedded scan tiles within a shared safety budget",async()=>{
 const jpeg=String.fromCharCode(0xff,0xd8,0xff,...new Array(125).fill(0x11));
 const image=id=>id+" 0 obj\n<< /Subtype /Image /Filter /DCTDecode /Width 200 /Height 200 /Length "+jpeg.length+" >>\nstream\n"+jpeg+"\nendstream\nendobj\n";
 const content="/ImA Do /ImB Do";
 const pdf="%PDF-1.4\n"+
  "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n"+
  "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n"+
  "3 0 obj\n<< /Type /Page /Parent 2 0 R /Resources 4 0 R /Contents 5 0 R >>\nendobj\n"+
  "4 0 obj\n<< /XObject << /ImA 6 0 R /ImB 7 0 R >> >>\nendobj\n"+
  "5 0 obj\n<< /Length "+content.length+" >>\nstream\n"+content+"\nendstream\nendobj\n"+
  image(6)+image(7)+"%%EOF";
 let calls=0;
 const result=await readKnightfallPdf({arrayBuffer:async()=>Uint8Array.from(pdf,c=>c.charCodeAt(0)).buffer},{
  ocrImage:async()=>({text:"Tile "+(++calls)}),
  rasterizeImage:async()=>{throw Error("JPEG path should not rasterize");}
 });
 assert.equal(calls,2);
 assert.match(result,/Tile 1/);
 assert.match(result,/Tile 2/);
});
test("PDF scan-tile OCR stops at four images and reports skipped tiles",async()=>{
 const jpeg=String.fromCharCode(0xff,0xd8,0xff,...new Array(125).fill(0x22));
 const names=["A","B","C","D","E"];
 const content=names.map(name=>"/Im"+name+" Do").join(" ");
 const objects=names.map((name,index)=>{
  const id=6+index;
  return id+" 0 obj\n<< /Subtype /Image /Filter /DCTDecode /Width 200 /Height 200 /Length "+jpeg.length+" >>\nstream\n"+jpeg+"\nendstream\nendobj\n";
 }).join("");
 const resources=names.map((name,index)=>"/Im"+name+" "+(6+index)+" 0 R").join(" ");
 const pdf="%PDF-1.4\n"+
  "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n"+
  "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n"+
  "3 0 obj\n<< /Type /Page /Parent 2 0 R /Resources 4 0 R /Contents 5 0 R >>\nendobj\n"+
  "4 0 obj\n<< /XObject << "+resources+" >> >>\nendobj\n"+
  "5 0 obj\n<< /Length "+content.length+" >>\nstream\n"+content+"\nendstream\nendobj\n"+
  objects+"%%EOF";
 let calls=0;
 const result=await readKnightfallPdf({arrayBuffer:async()=>Uint8Array.from(pdf,c=>c.charCodeAt(0)).buffer},{
  ocrImage:async()=>({text:"Tile "+(++calls)})
 });
 assert.equal(calls,4);
 assert.match(result,/Tile 4/);
 assert.match(result,/1 additional embedded page image\(s\) were skipped/);
});
test("PDF OCR enforces the aggregate 24-million-pixel budget across image tiles",async()=>{
 const jpeg=String.fromCharCode(0xff,0xd8,0xff,...new Array(125).fill(0x33));
 const names=["A","B","C"];
 const content=names.map(name=>"/Im"+name+" Do").join(" ");
 const objects=names.map((name,index)=>{
  const id=6+index;
  return id+" 0 obj\n<< /Subtype /Image /Filter /DCTDecode /Width 3000 /Height 3000 /Length "+jpeg.length+" >>\nstream\n"+jpeg+"\nendstream\nendobj\n";
 }).join("");
 const resources=names.map((name,index)=>"/Im"+name+" "+(6+index)+" 0 R").join(" ");
 const pdf="%PDF-1.4\n"+
  "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n"+
  "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n"+
  "3 0 obj\n<< /Type /Page /Parent 2 0 R /Resources 4 0 R /Contents 5 0 R >>\nendobj\n"+
  "4 0 obj\n<< /XObject << "+resources+" >> >>\nendobj\n"+
  "5 0 obj\n<< /Length "+content.length+" >>\nstream\n"+content+"\nendstream\nendobj\n"+
  objects+"%%EOF";
 let calls=0;
 const result=await readKnightfallPdf({arrayBuffer:async()=>Uint8Array.from(pdf,c=>c.charCodeAt(0)).buffer},{
  ocrImage:async()=>({text:"Budget tile "+(++calls)})
 });
 assert.equal(calls,2,"two 9MP tiles fit, but a third would exceed the shared 24MP budget");
 assert.match(result,/1 additional embedded page image\(s\) were skipped/);
});
test("PDF OCR cancellation stops immediately after an OCR callback requests cancellation",async()=>{
 const jpeg=String.fromCharCode(0xff,0xd8,0xff,...new Array(125).fill(0x44));
 const content="/ImA Do /ImB Do";
 const image=id=>id+" 0 obj\n<< /Subtype /Image /Filter /DCTDecode /Width 200 /Height 200 /Length "+jpeg.length+" >>\nstream\n"+jpeg+"\nendstream\nendobj\n";
 const pdf="%PDF-1.4\n"+
  "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n"+
  "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n"+
  "3 0 obj\n<< /Type /Page /Parent 2 0 R /Resources 4 0 R /Contents 5 0 R >>\nendobj\n"+
  "4 0 obj\n<< /XObject << /ImA 6 0 R /ImB 7 0 R >> >>\nendobj\n"+
  "5 0 obj\n<< /Length "+content.length+" >>\nstream\n"+content+"\nendstream\nendobj\n"+
  image(6)+image(7)+"%%EOF";
 let calls=0,stop=false;
 await assert.rejects(()=>readKnightfallPdf({arrayBuffer:async()=>Uint8Array.from(pdf,c=>c.charCodeAt(0)).buffer},{
  cancelled:()=>stop,
  ocrImage:async()=>{calls++;stop=true;return {text:"first tile"};}
 }),/Extraction cancelled/);
 assert.equal(calls,1,"the second image must never start after cancellation");
});
test("original pattern OCR components are deterministic and support synthetic glyphs",()=>{
 const sample=new Uint8Array([0,0,0,0,0,255,255,0,0,255,255,0]);
 const threshold=otsuThreshold(sample);
 assert.ok(threshold>=0&&threshold<=255);
 const mask=Uint8Array.from([0,1,0,1,1,1,0,1,0]);
 const template={letter:"A",ratio:1,grid:normalizeGlyph(mask,3,3)};
 const match=classifyGlyph(mask,3,3,[template]);
 assert.equal(match.letter,"A");assert.ok(match.confidence>.8);
 const recognized=decodeGlyphMask(mask,3,3,[template]);
 assert.ok(typeof recognized.text==="string");
});
test("Textract text dispatch remains local and independent of OCR engine downloads",async()=>{
 const result=await extractTextract({name:"notes.txt",size:8,text:async()=>"Hello native chaos!"});
 assert.equal(result.text,"Hello native chaos!");
 assert.equal(result.engine,TEXTRACT_ENGINE);
 for(const path of ["public/chaos-textract-core.mjs","public/chaos-textract-native-zip.mjs",
  "public/chaos-textract-native-pdf.mjs","public/chaos-textract-native-ocr.mjs"]){
  const content=readFileSync(new URL("../"+path,import.meta.url),"utf8");
  assert.doesNotMatch(content,/\b(?:fetch|importScripts|XMLHttpRequest)\s*\(/);
  if(path!=="public/chaos-textract-core.mjs")assert.doesNotMatch(content,/pdfjs|tesseract(?:\.js)?|jszip|cdn\./i);
 }
});


test("original OCR separates touching printed glyphs and preserves larger word gaps",()=>{
 const shapes={
  F:["111111","100000","111110","100000","100000","100000"],
  A:["011110","100001","100001","111111","100001","100001"]
 };
 const masks=Object.fromEntries(Object.entries(shapes).map(([name,rows])=>
  [name,Uint8Array.from(rows.join("").split("").map(Number))]));
 const templates=Object.entries(masks).map(([letter,mask])=>
  ({letter,ratio:1,grid:normalizeGlyph(mask,6,6)}));
 const width=33,height=6,joined=new Uint8Array(width*height);
 for(let y=0;y<height;y++)for(let x=0;x<6;x++){
  joined[y*width+x]=masks.F[y*6+x];
  joined[y*width+x+6]=masks.A[y*6+x];
  joined[y*width+x+21]=masks.F[y*6+x];
  joined[y*width+x+27]=masks.A[y*6+x];
 }
 const result=decodeGlyphMask(joined,width,height,templates);
 assert.equal(result.text,"FA FA");
 assert.ok(result.confidence>.9);
});


test("offline OCR separates three touching letters without removing the real space",()=>{
 const shapes={W:["100001","100001","100001","101101","110011","100001"],
  M:["100001","110011","101101","100001","100001","100001"]};
 const masks=Object.fromEntries(Object.entries(shapes).map(([key,lines])=>
  [key,Uint8Array.from(lines.join("").split("").map(Number))]));
 const templates=Object.entries(masks).map(([letter,mask])=>({letter,ratio:1,grid:normalizeGlyph(mask,6,6)}));
 const width=47,height=6,joined=new Uint8Array(width*height);
 for(let y=0;y<height;y++)for(let x=0;x<6;x++)for(let n=0;n<3;n++){
  joined[y*width+n*6+x]=masks.W[y*6+x];
  joined[y*width+29+n*6+x]=masks.M[y*6+x];
 }
 const result=decodeGlyphMask(joined,width,height,templates);
 assert.equal(result.text,"WWW MMM");
 assert.ok(result.confidence>.9);
});

test("local adaptive OCR threshold keeps printed strokes across uneven photo lighting",()=>{
 const width=64,height=40,grey=new Uint8Array(width*height);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const background=95+Math.round(2*x);
  const stroke=y>=10&&y<30&&((x>=16&&x<=18)||(x>=44&&x<=46));
  grey[y*width+x]=background-(stroke?72:0);
 }
 const mask=adaptiveInkMask(grey,width,height,{radius:9});
 assert.equal(mask[15*width+17],1,"dark stroke in the shadowed half");
 assert.equal(mask[15*width+45],1,"dark stroke in the bright half");
 assert.equal(mask[5*width+17],0,"shadow background stays clean");
 assert.equal(mask[5*width+45],0,"bright background stays clean");
 const inverted=Uint8Array.from(grey,value=>255-value);
 const light=adaptiveInkMask(inverted,width,height,{radius:9,lightText:true});
 assert.equal(light[15*width+17],1,"light lettering on a dark image");
 assert.equal(light[5*width+17],0,"dark image background is not text");
 assert.throws(()=>adaptiveInkMask(new Uint8Array(8),width,height),/Invalid image dimensions/);
});


test("local OCR rotates sideways and upside-down photo pixels without losing characters",()=>{
 const src=Uint8Array.of(1,2,3,4,5,6);
 const ninety=rotateKnightfallGrey(src,3,2,90);
 assert.equal(ninety.width,2);assert.equal(ninety.height,3);
 assert.deepEqual([...ninety.grey],[4,1,5,2,6,3]);
 const oneEighty=rotateKnightfallGrey(src,3,2,180);
 assert.deepEqual([...oneEighty.grey],[6,5,4,3,2,1]);
 const twoSeventy=rotateKnightfallGrey(src,3,2,270);
 assert.deepEqual([...twoSeventy.grey],[3,6,2,5,1,4]);
 assert.deepEqual([...rotateKnightfallGrey(ninety.grey,2,3,270).grey],[...src]);
 assert.equal(rotateKnightfallGrey(src,3,2,0).grey,src);
 assert.throws(()=>rotateKnightfallGrey(src,3,2,45),/Invalid local OCR rotation/);
 assert.throws(()=>rotateKnightfallGrey(src,3,3,90),/Invalid local OCR rotation/);
 assert.throws(()=>rotateKnightfallGrey(src,1.5,4,90),/Invalid local OCR rotation/);
});
test("photo orientation selector is exposed only to image extraction and rejects stale previews",()=>{
 const html=readFileSync(new URL("../public/chaos-textract.html",import.meta.url),"utf8");
 const ui=readFileSync(new URL("../public/chaos-textract.mjs",import.meta.url),"utf8");
 const core=readFileSync(new URL("../public/chaos-textract-core.mjs",import.meta.url),"utf8");
 assert.match(html,/id="textract-photo-rotation"/);
 assert.match(html,/id="textract-photo-orientation" hidden/);
 assert.match(html,/value="auto"/);assert.match(html,/value="270"/);
 assert.match(ui,/imageRotation:rotationControl\.value/);
 assert.match(ui,/rotationControl\.addEventListener\("change"/);
 assert.match(ui,/rotationSection\.hidden/);
 assert.match(ui,/rotationSection\.hidden=true;rotationControl\.value="auto"/);
 assert.match(ui,/compareStatus\.textContent="The photo orientation changed/);
 assert.match(ui,/compareToken\+\+;compareBusy=false;secondFile=null/);
 assert.match(core,/rotation:imageRotation/);
});

test("image OCR releases decoded bitmap and canvas on every exit path",()=>{
 const source=readFileSync(new URL("../public/chaos-textract-native-ocr.mjs",import.meta.url),"utf8");
 assert.match(source,/let canvas=null;/);
 assert.match(source,/finally\s*\{\s*\/\/ Release decoded pixels on success, cancellation, and every thrown error\./);
 assert.match(source,/if\(canvas\)\{canvas\.width=0;canvas\.height=0;\}/);
 assert.match(source,/bitmap\.close\(\);/);
});

test("image header dimensions are checked before large pixel decode",()=>{
 const png=new Uint8Array(24);png.set([137,80,78,71,13,10,26,10]);
 const p=new DataView(png.buffer);p.setUint32(16,6000);p.setUint32(20,5000);
 assert.deepEqual(readKnightfallImageDimensions(png),{width:6000,height:5000,format:"png"});
 assert.ok(6000*5000>MAX_IMAGE_PIXELS);
 const gif=new Uint8Array(10);gif.set(new TextEncoder().encode("GIF89a"));
 const gifView=new DataView(gif.buffer);gifView.setUint16(6,320,true);gifView.setUint16(8,240,true);
 assert.deepEqual(readKnightfallImageDimensions(gif),{width:320,height:240,format:"gif"});
 const bmp=new Uint8Array(26);bmp[0]=66;bmp[1]=77;const bmpView=new DataView(bmp.buffer);bmpView.setUint32(18,320,true);bmpView.setInt32(22,-240,true);assert.deepEqual(readKnightfallImageDimensions(bmp),{width:320,height:240,format:"bmp"});
 const jpeg=Uint8Array.of(0xff,0xd8,0xff,0xc0,0,7,8,0x13,0x88,0x17,0x70,0,0);
 assert.deepEqual(readKnightfallImageDimensions(jpeg),{width:6000,height:5000,format:"jpeg"});
 const webp=new Uint8Array(30);webp.set(new TextEncoder().encode("RIFF"));webp.set(new TextEncoder().encode("WEBP"),8);webp.set(new TextEncoder().encode("VP8X"),12);
 webp[24]=0x6f;webp[25]=0x17;webp[27]=0x87;webp[28]=0x13;
 assert.deepEqual(readKnightfallImageDimensions(webp),{width:6000,height:5000,format:"webp"});
 assert.equal(readKnightfallImageDimensions(new Uint8Array(12)),null);
});

test("oversized image preflight reads only a bounded header, never the full file",async()=>{
 const png=new Uint8Array(24);png.set([137,80,78,71,13,10,26,10]);
 const view=new DataView(png.buffer);view.setUint32(16,6000);view.setUint32(20,5000);
 let fullReads=0;
 const file={
  size:40_000_000,
  slice(start,end){
   assert.equal(start,0);
   assert.equal(end,1024*1024);
   return {arrayBuffer:async()=>png.buffer};
  },
  async arrayBuffer(){fullReads++;throw Error("full image buffer must not be read");}
 };
 await assert.rejects(()=>readKnightfallUpstreamImage(file),/too large to OCR safely/);
 assert.equal(fullReads,0);
});

test("HEIF and AVIF dimensions are read only from bounded ISO-BMFF ispe boxes",()=>{
 const box=(type,payload)=>{
  const out=new Uint8Array(8+payload.length),view=new DataView(out.buffer);
  view.setUint32(0,out.length,false);out.set(new TextEncoder().encode(type),4);out.set(payload,8);return out;
 };
 const join=(...parts)=>{const out=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let at=0;for(const p of parts){out.set(p,at);at+=p.length;}return out;};
 const dimensions=new Uint8Array(12),view=new DataView(dimensions.buffer);
 view.setUint32(4,6400,false);view.setUint32(8,4800,false);
 const ispe=box("ispe",dimensions),ipco=box("ipco",ispe),iprp=box("iprp",ipco);
 const meta=box("meta",join(new Uint8Array(4),iprp));
 const file=join(box("ftyp",new Uint8Array(8)),meta);
 assert.deepEqual(readKnightfallImageDimensions(file),{width:6400,height:4800,format:"isobmff"});
 const payload=new Uint8Array(32);payload.set(new TextEncoder().encode("ispe"),8);
 new DataView(payload.buffer).setUint32(12,6400,false);
 new DataView(payload.buffer).setUint32(16,4800,false);
 assert.equal(readKnightfallImageDimensions(box("mdat",payload)),null);
});

test("ISO-BMFF extended-size boxes parse safely and malformed lengths are rejected",()=>{
 const u32=(n)=>Uint8Array.of((n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255);
 const join=(...parts)=>{const out=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let at=0;for(const p of parts){out.set(p,at);at+=p.length;}return out;};
 const type=s=>new TextEncoder().encode(s);
 const dimensions=join(new Uint8Array(4),u32(2048),u32(1536));
 const ispe=join(u32(8+dimensions.length),type("ispe"),dimensions);
 const ipco=join(u32(8+ispe.length),type("ipco"),ispe);
 const iprp=join(u32(8+ipco.length),type("iprp"),ipco);
 const meta=join(u32(8+4+iprp.length),type("meta"),new Uint8Array(4),iprp);
 assert.deepEqual(readKnightfallImageDimensions(meta),{width:2048,height:1536,format:"isobmff"});
 const malformed=join(u32(0x7fffffff),type("meta"),new Uint8Array(4),iprp);
 assert.equal(readKnightfallImageDimensions(malformed),null);
});


test("native PDF OCR preserves selectable text and also reads embedded scan tiles on mixed pages",async()=>{
 const jpeg=String.fromCharCode(0xff,0xd8,0xff,...new Array(125).fill(0x55));
 const content="BT /F1 12 Tf 72 720 Td (Digital heading) Tj ET /ImA Do";
 const pdf="%PDF-1.4\n"+
  "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n"+
  "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n"+
  "3 0 obj\n<< /Type /Page /Parent 2 0 R /Resources 4 0 R /Contents 5 0 R >>\nendobj\n"+
  "4 0 obj\n<< /XObject << /ImA 6 0 R >> >>\nendobj\n"+
  "5 0 obj\n<< /Length "+content.length+" >>\nstream\n"+content+"\nendstream\nendobj\n"+
  "6 0 obj\n<< /Subtype /Image /Filter /DCTDecode /Width 200 /Height 200 /Length "+jpeg.length+" >>\nstream\n"+jpeg+"\nendstream\nendobj\n%%EOF";
 let calls=0;
 const result=await readKnightfallPdf({arrayBuffer:async()=>Uint8Array.from(pdf,c=>c.charCodeAt(0)).buffer},{
  ocrImage:async()=>({text:"Scanned body content "+(++calls)})
 });
 assert.equal(calls,1,"the embedded scan image must be OCRed even when the page has selectable text");
 assert.match(result,/Digital heading/);
 assert.match(result,/Scanned body content 1/);
});


function zipArchive(files){
 const encoder=new TextEncoder(),locals=[],centrals=[];let offset=0;
 for(const [name,source] of Object.entries(files)){
  const filename=encoder.encode(name),data=encoder.encode(source),packed=deflateRawSync(data),checksum=crc32(data);
  const local=new Uint8Array(30+filename.length+packed.length),lv=new DataView(local.buffer);
  lv.setUint32(0,0x04034b50,true);lv.setUint16(4,20,true);lv.setUint16(8,8,true);
  lv.setUint32(14,checksum,true);lv.setUint32(18,packed.length,true);lv.setUint32(22,data.length,true);
  lv.setUint16(26,filename.length,true);local.set(filename,30);local.set(packed,30+filename.length);
  const central=new Uint8Array(46+filename.length),cv=new DataView(central.buffer);
  cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);
  cv.setUint16(10,8,true);cv.setUint32(16,checksum,true);cv.setUint32(20,packed.length,true);cv.setUint32(24,data.length,true);
  cv.setUint16(28,filename.length,true);cv.setUint32(42,offset,true);central.set(filename,46);
  locals.push(local);centrals.push(central);offset+=local.length;
 }
 const directoryLength=centrals.reduce((sum,item)=>sum+item.length,0);
 const end=new Uint8Array(22),ev=new DataView(end.buffer);
 ev.setUint32(0,0x06054b50,true);ev.setUint16(8,centrals.length,true);ev.setUint16(10,centrals.length,true);
 ev.setUint32(12,directoryLength,true);ev.setUint32(16,offset,true);
 const result=new Uint8Array(offset+directoryLength+end.length);let cursor=0;
 for(const item of locals){result.set(item,cursor);cursor+=item.length;}
 for(const item of centrals){result.set(item,cursor);cursor+=item.length;}
 result.set(end,cursor);return result;
}
test("Excel extraction preserves cached formulas, uncached formulas, worksheet range and merged cells",async()=>{
 const archive=zipArchive({
  "xl/workbook.xml":'<workbook xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Summary" sheetId="1" state="veryHidden" r:id="rId1"/></sheets></workbook>',
  "xl/_rels/workbook.xml.rels":'<Relationships><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
  "xl/sharedStrings.xml":'<sst><si><t>Revenue</t></si></sst>',
  "xl/worksheets/sheet1.xml":'<worksheet><dimension ref="A1:B4"/><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="inlineStr"><is><t>FY2026</t></is></c></row><row r="2"><c r="A2"><v>100</v></c></row><row r="3"><c r="A3"><f>SUM(A1:A2)</f><v>100</v></c></row><row r="4"><c r="A4"><f>AVERAGE(A1:A3)</f></c></row></sheetData><mergeCells><mergeCell ref="A1:B1"/></mergeCells></worksheet>'
 });
 const result=await readKnightfallOffice(archive,"xlsx");
 assert.match(result,/Sheet 1 · Summary/);
 assert.match(result,/\[Visibility: veryHidden\]/);
 assert.match(result,/\[Range: A1:B4\]/);
 assert.match(result,/\[Merged cells: A1:B1\]/);
 assert.match(result,/A3=100 \[formula: SUM\(A1:A2\)\]/);
 assert.match(result,/A4=\[Formula value not cached: AVERAGE\(A1:A3\)\]/);
});


test("PDF.js detects coordinate-aligned tables with repeated numeric columns",()=>{
 const item=(str,x,y,width)=>({str,width,transform:[10,0,0,10,x,y]});
 const rows=[
  ["Item","Amount",700],["Repairs","$125.00",680],["Parts","$42.50",660]
 ];
 const items=rows.flatMap(([label,value,y])=>[
  item(label,72,y,label.length*7),item(value,340,y,value.length*7)
 ]);
 assert.equal(extractKnightfallPdfTableRows(items,612),
  "Item\tAmount\nRepairs\t$125.00\nParts\t$42.50");
});

test("PDF.js detects compact text-only tables with stable three-column alignment",()=>{
 const item=(str,x,y,width=70)=>({str,width,transform:[10,0,0,10,x,y]});
 const rows=[
  ["Name","Role","Office"],
  ["Alice","Engineer","Des Moines"],
  ["Bob","Designer","Indianola"],
  ["Casey","Analyst","Ankeny"]
 ];
 const items=rows.flatMap((row,index)=>row.map((value,column)=>item(value,[72,230,390][column],700-index*20)));
 assert.equal(extractKnightfallPdfTableRows(items,612),
  "Name\tRole\tOffice\nAlice\tEngineer\tDes Moines\nBob\tDesigner\tIndianola\nCasey\tAnalyst\tAnkeny");
});

test("PDF table supplements use real line breaks instead of literal backslash sequences",()=>{
 const source=readFileSync(new URL("../public/chaos-textract-upstream.mjs",import.meta.url),"utf8");
 const expected='readingOrder+"\\n\\n[Detected coordinate-aligned table; verify cell boundaries]\\n"+table:';
 assert.ok(source.includes(expected));
});
test("PDF.js does not misclassify ordinary two-column prose as a numeric table",()=>{
 const item=(str,x,y,width=150)=>({str,width,transform:[10,0,0,10,x,y]});
 const items=[
  item("The first paragraph continues",72,700),item("The second paragraph continues",320,700),
  item("with additional explanation",72,680),item("and more explanation",320,680),
  item("across the next line",72,660),item("across another line",320,660)
 ];
 assert.equal(extractKnightfallPdfTableRows(items,612),null);
});

test("Scribe exposes only the four pinned local OCR languages and safely defaults unknown values",()=>{
 assert.deepEqual(TEXTRACT_OCR_LANGUAGES,{eng:"English",spa:"Spanish",fra:"French",deu:"German"});
 for(const language of ["eng","spa","fra","deu"])assert.equal(resolveTextractOcrLanguage(language),language);
 for(const invalid of ["","ita","eng+spa","../../spa","undefined",null])assert.equal(resolveTextractOcrLanguage(invalid),"eng");
});
test("Scribe vendor builder and workflow pin every selected traineddata model",()=>{
 const builder=readFileSync(new URL("../scripts/build-textract-vendor.mjs",import.meta.url),"utf8");
 const workflow=readFileSync(new URL("../.github/workflows/textract-vendor.yml",import.meta.url),"utf8");
 for(const language of ["eng","spa","fra","deu"]){
  assert.ok(builder.includes('"'+language+'"'));
  assert.ok(workflow.includes("for language in eng spa fra deu"));
 }
 assert.match(builder,/SHA-256/);
 assert.match(builder,/MODEL-PROVENANCE\.txt/);
});

test("selected OCR language reaches both image and scanned-PDF dispatch paths",()=>{
 const core=readFileSync(new URL("../public/chaos-textract-core.mjs",import.meta.url),"utf8");
 const ui=readFileSync(new URL("../public/chaos-textract.mjs",import.meta.url),"utf8");
 assert.match(core,/readKnightfallUpstreamPdf\(file,\{notify,cancelled,maxPages:TEXTRACT_LIMITS\.pdfPages,language:imageLanguage\}\)/);
 assert.match(core,/readKnightfallUpstreamImage\(file,\{notify,cancelled,rotation:imageRotation===\"auto\"\?0:imageRotation,language:imageLanguage\}\)/);
 assert.match(ui,/imageLanguage:languageControl\?\.value\|\|\"eng\"/);
});
