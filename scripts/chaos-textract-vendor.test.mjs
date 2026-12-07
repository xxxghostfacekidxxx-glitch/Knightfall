import test from "node:test";
import assert from "node:assert/strict";
import {stat,readFile} from "node:fs/promises";
import {readFileSync} from "node:fs";
import path from "node:path";
const root=process.cwd();
const asset=relative=>path.join(root,"public/vendor/textract",relative);
async function required(relative,minBytes=1){
 const file=asset(relative),info=await stat(file);
 assert.ok(info.isFile(),relative+" must be a self-hosted file");
 assert.ok(info.size>=minBytes,relative+" is unexpectedly small");
 return file;
}
test("Textract ships its complete same-origin OCR, PDF and Office runtime",async()=>{
 await required("tesseract/tesseract.esm.min.js",10000);
 await required("tesseract/worker.min.js",10000);
 await required("tesseract-core/tesseract-core.wasm.js",10000);
 await required("tesseract-core/tesseract-core.wasm",10000);
 await required("tesseract-core/tesseract-core-simd-lstm.wasm",10000);
 await required("lang/eng.traineddata",1000000);
 await required("pdfjs/pdf.mjs",100000);
 await required("pdfjs/pdf.worker.mjs",100000);
 await required("pdfjs/cmaps/Identity-H.bcmap",100);
 await required("pdfjs/standard_fonts/FoxitSans.pfb",1000).catch(()=>required("pdfjs/standard_fonts/LiberationSans-Regular.ttf",1000));
 await required("jszip/jszip.min.js",10000);
 await required("THIRD-PARTY-NOTICES.md",100);
});
test("Textract vendor runtime versions and local-only URLs match the source integration",()=>{
 const manifest=JSON.parse(readFileSync(path.join(root,"package.json"),"utf8"));
 assert.equal(manifest.dependencies["tesseract.js"],"6.0.1");
 assert.equal(manifest.dependencies["tesseract.js-core"],"6.0.0");
 assert.equal(manifest.dependencies["pdfjs-dist"],"4.10.38");
 assert.equal(manifest.dependencies.jszip,"3.10.1");
 const source=readFileSync(path.join(root,"public/chaos-textract-upstream.mjs"),"utf8");
 assert.match(source,/\/vendor\/textract/);
 assert.doesNotMatch(source,/https?:\/\/|\bfetch\s*\(/);
});
test("JSZip local browser bundle initializes and opens an OOXML ZIP archive",async()=>{
 await import(pathToFileURL(await required("jszip/jszip.min.js",10000)));
 const JSZip=globalThis.JSZip;
 assert.equal(typeof JSZip?.loadAsync,"function");
 const zip=new JSZip();zip.file("word/document.xml","<w:document>KNIGHTFALL</w:document>");
 const bytes=await zip.generateAsync({type:"uint8array"});
 const loaded=await JSZip.loadAsync(bytes,{checkCRC32:true});
 assert.match(await loaded.file("word/document.xml").async("string"),/KNIGHTFALL/);
});
import {pathToFileURL} from "node:url";
