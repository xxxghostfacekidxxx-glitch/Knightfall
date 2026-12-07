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
const notices=`# Third-party notices\n\nTextract bundles the following upstream projects and data:\n\n- Tesseract.js 6.0.1 and tesseract.js-core: Apache License 2.0. https://github.com/naptha/tesseract.js\n- English traineddata_fast: Apache License 2.0. https://github.com/tesseract-ocr/tessdata_fast\n- PDF.js 4.10.38: Apache License 2.0. https://github.com/mozilla/pdf.js\n- JSZip 3.10.1: MIT License. https://github.com/Stuk/jszip\n\nThe project-specific source remains in the upstream repositories. This notice does not replace the license texts distributed by those projects.\n`;
await writeFile(path.join(out,"THIRD-PARTY-NOTICES.md"),notices,"utf8");
for(const [source,target] of [
 [path.join(tesseract,"LICENSE"),path.join(out,"licenses/tesseract.js-LICENSE")],
 [path.join(core,"LICENSE"),path.join(out,"licenses/tesseract.js-core-LICENSE")],
 [path.join(root,"node_modules/pdfjs-dist/LICENSE"),path.join(out,"licenses/pdfjs-dist-LICENSE")],
 [path.join(root,"node_modules/jszip/LICENSE.markdown"),path.join(out,"licenses/jszip-LICENSE")],
 [path.join(tessdata,"LICENSE"),path.join(out,"licenses/tessdata_fast-LICENSE")]
]){try{await copy(source,target);}catch(error){if(error.code!=="ENOENT")throw error;}}
console.log("Built self-hosted Textract assets:");
console.log("- Tesseract.js 6.0.1 + tesseract.js-core");
console.log("- tessdata_fast English traineddata");
console.log("- PDF.js 4.10.38 with local CMaps, standard fonts and WASM assets");
console.log("- JSZip 3.10.1");
console.log("Output: public/vendor/textract");
