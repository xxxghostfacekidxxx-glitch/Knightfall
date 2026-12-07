import {cp,mkdir,rm,copyFile,stat,writeFile} from "node:fs/promises";
import path from "node:path";
const root=process.cwd();
const out=path.join(root,"public/vendor/textract");
async function copy(source,target){
 await mkdir(path.dirname(target),{recursive:true});
 await copyFile(source,target);
}
async function exists(file){try{return (await stat(file)).isFile();}catch{return false;}}
await rm(out,{recursive:true,force:true});
await mkdir(out,{recursive:true});
const tesseract=path.join(root,"node_modules/tesseract.js");
const core=path.join(root,"node_modules/tesseract.js-core");
const pdfjs=path.join(root,"node_modules/pdfjs-dist/legacy/build");
const jszip=path.join(root,"node_modules/jszip/dist/jszip.min.js");
for(const file of [
 path.join(tesseract,"dist/tesseract.esm.min.js"),
 path.join(tesseract,"dist/worker.min.js"),
 path.join(pdfjs,"pdf.mjs"),
 path.join(pdfjs,"pdf.worker.mjs"),
 jszip
]){
 if(!await exists(file))throw new Error("Missing expected upstream distribution file: "+file);
}
await copy(path.join(tesseract,"dist/tesseract.esm.min.js"),path.join(out,"tesseract/tesseract.esm.min.js"));
await copy(path.join(tesseract,"dist/worker.min.js"),path.join(out,"tesseract/worker.min.js"));
await cp(core,path.join(out,"tesseract-core"),{recursive:true});
await copy(path.join(pdfjs,"pdf.mjs"),path.join(out,"pdfjs/pdf.mjs"));
await copy(path.join(pdfjs,"pdf.worker.mjs"),path.join(out,"pdfjs/pdf.worker.mjs"));
const pdfRoot=path.join(root,"node_modules/pdfjs-dist");
for(const folder of ["cmaps","standard_fonts","wasm"]){
 try{await cp(path.join(pdfRoot,folder),path.join(out,"pdfjs",folder),{recursive:true});}
 catch(error){if(error.code!=="ENOENT")throw error;}
}
await copy(jszip,path.join(out,"jszip/jszip.min.js"));
const tessdata=process.env.TESSDATA_DIR||path.join(root,"toolkit/vendor/tessdata_fast");
const trained=path.join(tessdata,"eng.traineddata");
if(!await exists(trained))throw new Error("Missing upstream English OCR model: "+trained);
await copy(trained,path.join(out,"lang/eng.traineddata"));
const notices=`# Third-party notices

**Knightfall Textract** is the Knightfall document workbench and integration. The components below remain separately licensed by their respective authors; their inclusion does not imply endorsement or affiliation.

## Bundled projects

- Tesseract.js 6.0.1 — Apache License 2.0 — https://github.com/naptha/tesseract.js
- tesseract.js-core 6.0.0 — Apache License 2.0 source package — https://github.com/naptha/tesseract.js-core
- English tessdata_fast traineddata — Apache License 2.0 — https://github.com/tesseract-ocr/tessdata_fast
- PDF.js 4.10.38 — Apache License 2.0 — https://github.com/mozilla/pdf.js
- JSZip 3.10.1 — MIT License — https://github.com/Stuk/jszip

## Compiled Tesseract core

The distributed WebAssembly core incorporates upstream components with their own notices, including Tesseract (Apache-2.0), Leptonica (BSD-2-Clause), libwebp (BSD-3-Clause), giflib (MIT), and zlib (zlib license). See the upstream core project and its bundled attribution materials before changing versions.

## License texts

The adjacent \`licenses/\` directory contains the upstream license files available from the pinned package/model distributions. Keep these files and this notice when redistributing the vendor assets. This summary does not replace the complete license texts.

Knightfall's original interface, orchestration, extraction workflow, tests, and documentation are separate from these upstream engines. No upstream project name or copyright is claimed by Knightfall.
`;
await writeFile(path.join(out,"THIRD-PARTY-NOTICES.md"),notices,"utf8");
async function copyFirst(candidates,target){
 for(const source of candidates){if(await exists(source)){await copy(source,target);return;}}
 throw new Error("Missing required upstream license: "+candidates.join(" or "));
}
await copyFirst([path.join(tesseract,"LICENSE"),path.join(tesseract,"LICENSE.md")],path.join(out,"licenses/tesseract.js-LICENSE"));
await copyFirst([path.join(core,"LICENSE"),path.join(core,"LICENSE.md")],path.join(out,"licenses/tesseract.js-core-LICENSE"));
await copyFirst([path.join(root,"node_modules/pdfjs-dist/LICENSE"),path.join(root,"node_modules/pdfjs-dist/LICENSE.txt")],path.join(out,"licenses/pdfjs-dist-LICENSE"));
await copyFirst([path.join(root,"node_modules/jszip/LICENSE.markdown"),path.join(root,"node_modules/jszip/LICENSE"),path.join(root,"node_modules/jszip/LICENSE.txt")],path.join(out,"licenses/jszip-LICENSE"));
await copyFirst([path.join(tessdata,"LICENSE"),path.join(tessdata,"LICENSE.txt")],path.join(out,"licenses/tessdata_fast-LICENSE"));
console.log("Built self-hosted Textract assets:");
console.log("- Tesseract.js 6.0.1 + tesseract.js-core");
console.log("- tessdata_fast English traineddata");
console.log("- PDF.js 4.10.38 with local CMaps, standard fonts and WASM assets");
console.log("- JSZip 3.10.1");
console.log("Output: public/vendor/textract");
