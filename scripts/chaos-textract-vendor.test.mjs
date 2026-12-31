import test from "node:test";
import assert from "node:assert/strict";
import {stat,readFile} from "node:fs/promises";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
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
 for(const language of ["eng","spa","fra","deu"])await required("lang/"+language+".traineddata",1000000);
 await required("pdfjs/pdf.mjs",100000);
 await required("pdfjs/pdf.worker.mjs",100000);
 await required("pdfjs/cmaps/78-EUC-H.bcmap",100);
 await required("pdfjs/standard_fonts/FoxitSans.pfb",1000).catch(()=>required("pdfjs/standard_fonts/LiberationSans-Regular.ttf",1000));
 await assert.rejects(()=>stat(asset("jszip/jszip.min.js")),{code:"ENOENT"});
 await required("THIRD-PARTY-NOTICES.md",100);
 await required("lang/MODEL-PROVENANCE.txt",100);
 await required("licenses/tesseract-core/INDEX.txt",100);
 await required("licenses/tesseract-core/PROVENANCE.txt",100);
 await required("licenses/tesseract-core/zlib/zlib-LICENSE.txt",500);
 await required("licenses/emscripten-LICENSE",1000);
 await required("licenses/NPM-DEPENDENCIES.md",100);
 await required("pdfjs/standard_fonts/LICENSE_LIBERATION",1000);
 await required("pdfjs/standard_fonts/LICENSE_FOXIT",1000);
 await required("pdfjs/cmaps/LICENSE",1000);
 const provenance=await readFile(asset("lang/MODEL-PROVENANCE.txt"),"utf8");
 assert.match(provenance,/87416418657359cb625c412a48b6e1d6d41c29bd/);
 for(const language of ["eng","spa","fra","deu"]){
  const record=provenance.match(new RegExp("File: "+language+"\\.traineddata\\nSHA-256: ([a-f0-9]{64})"));
  assert.ok(record,"missing provenance record for "+language);
  const model=await readFile(asset("lang/"+language+".traineddata"));
  assert.equal(createHash("sha256").update(model).digest("hex"),record[1],
   language+" traineddata must match its recorded SHA-256");
 }
 const coreProvenance=await readFile(asset("licenses/tesseract-core/PROVENANCE.txt"),"utf8");
 assert.match(coreProvenance,/Core commit: [a-f0-9]{40}/);
 assert.match(coreProvenance,/Submodule revisions:/);
 for(const component of ["leptonica","libjpeg","giflib","libpng","libtiff","libwebp","zlib","tesseract","openlibm"]){
  assert.match(coreProvenance,new RegExp("third_party/"+component));
 }
 const index=await readFile(asset("licenses/tesseract-core/INDEX.txt"),"utf8");
 for(const component of ["leptonica","libjpeg","giflib","libpng","libtiff","libwebp","zlib","tesseract","openlibm"]){
  assert.match(index,new RegExp("tesseract-core/"+component+"/"),"missing legal files for "+component);
 }
 assert.doesNotMatch(index,/patent\.png/i);
 const npmInventory=await readFile(asset("licenses/NPM-DEPENDENCIES.md"),"utf8");
 const notice=await readFile(asset("THIRD-PARTY-NOTICES.md"),"utf8");
 assert.match(notice,/English, Spanish, French and German `tessdata_fast` models/);
 for(const component of ["Leptonica","libjpeg","giflib","libpng","libtiff","libwebp","zlib","OpenLibm"]){
  assert.match(notice,new RegExp(component,"i"));
 }
 assert.match(notice,/based in part on the work of the Independent JPEG Group/);
});
test("Textract vendor runtime versions and local-only URLs match the source integration",()=>{
 const manifest=JSON.parse(readFileSync(path.join(root,"package.json"),"utf8"));
 assert.equal(manifest.dependencies["tesseract.js"],"6.0.1");
 assert.equal(manifest.dependencies["tesseract.js-core"],"6.0.0");
 assert.equal(manifest.dependencies["pdfjs-dist"],"4.10.38");
 assert.equal(manifest.dependencies.jszip,undefined);
 const source=readFileSync(path.join(root,"public/chaos-textract-upstream.mjs"),"utf8");
 assert.match(source,/\/vendor\/textract/);
 assert.doesNotMatch(source,/https?:\/\/|\bfetch\s*\(/);
});
test("Office extraction does not ship or load the redundant JSZip browser bundle",async()=>{
 await assert.rejects(()=>stat(asset("jszip/jszip.min.js")),{code:"ENOENT"});
 const source=readFileSync(path.join(root,"public/chaos-textract-upstream.mjs"),"utf8");
 assert.doesNotMatch(source,/JSZip\.loadAsync|checkCRC32/);
 assert.match(source,/Knightfall\x27s bounded ZIP reader/);
 const zip=readFileSync(path.join(root,"public/chaos-textract-native-zip.mjs"),"utf8");
 assert.match(zip,/crc32\(plain\)!==item\.checksum/);
});
