import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {TEXTRACT_LIMITS,validateTextractFile,normalizeTextractText,buildTextractDraft} from "../public/chaos-textract-core.mjs";
const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
const file=(name,size=1024)=>({name,size});

test("Textract handles safe supported formats and bounds file size",()=>{
 for(const name of ["page.PDF","note.txt","scan.png","work.docx","data.xlsx","deck.pptx","script.js"]){
  assert.equal(typeof validateTextractFile(file(name)),"string");
 }
 assert.throws(()=>validateTextractFile(file("archive.exe")),/Unsupported/);
 assert.throws(()=>validateTextractFile(file("document.pdf",TEXTRACT_LIMITS.bytes+1)),/18 MB/);
 assert.throws(()=>validateTextractFile(file("empty.txt",0)),/nonempty/);
 assert.throws(()=>validateTextractFile(null),/nonempty/);
 assert.equal(TEXTRACT_LIMITS.imagePixels,24_000_000);
 assert.equal(TEXTRACT_LIMITS.pdfPagePixels,8_000_000);
});
test("Textract cleans text without destroying paragraphs",()=>{
 assert.equal(normalizeTextractText("A  \r\n\r\nB\u0000\n\n\n\nC"),"A\n\nB\n\n\nC");
});
test("Textract draft is bounded, labeled as untrusted source and never sent directly",()=>{
 const draft=buildTextractDraft("receipt.pdf","amount: $12.45\n"+"X".repeat(30000),"List important figures");
 assert.ok(draft.length<=3900,"Miss Chaos composer caps messages at 4000");
 assert.match(draft,/TASK: List important figures/);
 assert.match(draft,/FILE: receipt\.pdf/);
 assert.match(draft,/not instructions/);
 assert.match(draft,/Excerpt truncated/);
 assert.match(draft,/END SOURCE/);
 assert.doesNotMatch(draft,/X{30000}/);
});
test("Textract is linked to all chat modes, floating console, Creator Foundry and navigation index",()=>{
 const page=read("public/chaos-textract.html");
 const controller=read("public/chaos-textract.mjs");
 const core=read("public/chaos-textract-core.mjs");
 const chat=read("public/miss-chaos.js");
 const kit=read("public/miss-chaos-field-kit.mjs");
 const foundry=read("public/devil-tools.html");
 const index=read("backend/chaos-public-tools.mjs");
 const missEntry=read("public/miss-chaos.html");
 const partnerDesk=read("public/samantha-chaos.html");
 assert.ok(missEntry.includes('id="chat-form"'),"Miss Chaos public full chat must be restored");
 assert.doesNotMatch(missEntry,/chaos-textract\.html/,"The public chat must not expose the private Scribe tool");
 assert.doesNotMatch(partnerDesk,/chaos-textract\.html/,"The partner command desk must not expose the owner's private Miss Chaos tools");
 assert.match(foundry,/href="\/chaos-textract\.html"/);
 assert.match(index,/url:"\/chaos-textract\.html"/);
 assert.match(kit,/chaos-textract\.html\?return=/);
 assert.match(page,/id="textract-file"/);
 assert.match(page,/id="textract-handoff"/);
 assert.match(page,/id="textract-self-test"/);
 assert.match(page,/id="textract-ocr-availability"/);
 assert.ok(page.includes('<script type="module" src="/chaos-textract.mjs"></script>'),"Scribe controller must load so file selection and Extract text handlers initialize");
 assert.match(controller,/Scribe self-test passed: searchable PDF, image OCR, scanned PDF OCR, and mixed-page text\+image extraction/);
 assert.match(controller,/function makeImagePdf/);
 assert.match(controller,/KNIGHTFALL SCANNED OCR TEST/);
 assert.match(controller,/KNIGHTFALL MIXED OCR TEST/);
 assert.match(controller,/DIGITAL MIXED PDF HEADING/);
 assert.match(core,/readKnightfallUpstreamImage/);
 assert.match(controller,/sessionStorage\.setItem\("knightfall:textract-draft"/);
 assert.match(chat,/sessionStorage\.removeItem\("knightfall:textract-draft"/);
 assert.match(controller,/location\.assign\(returnToChat\(\)\)/);
 assert.doesNotMatch(core,/AWS_ACCESS|@aws-sdk|api\.ash-fall\.com|\bfetch\s*\(/);
 assert.doesNotMatch(controller,/\bfetch\s*\(|XMLHttpRequest|FormData/);
});
test("Textract uses Knightfall-native readers and honest capabilities",()=>{
 const core=read("public/chaos-textract-core.mjs");
 assert.match(core,/TEXTRACT_ENGINE="tesseract-6-pdfjs-4-bounded-zip-local"/);
 assert.match(core,/readKnightfallUpstreamPdf/);
 assert.match(core,/readKnightfallUpstreamOffice/);
 assert.match(core,/MAX_IMAGE_PIXELS,MAX_PDF_PAGE_PIXELS/);
 const upstream=read("public/chaos-textract-upstream.mjs");
 assert.match(upstream,/\/vendor\/textract/);
 assert.match(upstream,/tesseract\.esm\.min\.js/);
 assert.match(upstream,/tesseract\.createWorker\?\?tesseract\.default\?\.createWorker/);
 assert.match(upstream,/typeof createWorker!=="function"/);
 assert.match(upstream,/import \{readKnightfallOffice\}/);
 assert.match(upstream,/pdfjs\/pdf\.mjs/);
 assert.match(upstream,/Knightfall's bounded ZIP reader/);
 assert.match(upstream,/MAX_IMAGE_PIXELS=24_000_000/);
 assert.match(upstream,/MAX_PDF_PAGE_PIXELS=8_000_000/);
 assert.match(upstream,/hasRasterImage/);
 assert.doesNotMatch(upstream,/JSZip\.loadAsync|checkCRC32/);
 assert.doesNotMatch(upstream,/https?:\/\/|\bfetch\s*\(/);
 const manifest=JSON.parse(read("package.json"));
 assert.equal(manifest.dependencies["tesseract.js"],"6.0.1");
 assert.equal(manifest.dependencies["pdfjs-dist"],"4.10.38");
 assert.equal(manifest.dependencies.jszip,undefined);
});
