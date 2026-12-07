import {cp,mkdir,rm,copyFile,stat,writeFile,readdir,readFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import path from "node:path";
const root=process.cwd();
const out=path.join(root,"public/vendor/textract");
async function copy(source,target){
 await mkdir(path.dirname(target),{recursive:true});
 await copyFile(source,target);
}
async function exists(file){try{return (await stat(file)).isFile();}catch{return false;}}
async function isDirectory(dir){try{return (await stat(dir)).isDirectory();}catch{return false;}}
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
const modelHash=createHash("sha256").update(await readFile(trained)).digest("hex");
const modelCommit=process.env.TESSDATA_COMMIT;
if(!modelCommit||! /^[0-9a-f]{40}$/.test(modelCommit))throw new Error("TESSDATA_COMMIT must be a full 40-character upstream commit SHA");
await writeFile(path.join(out,"lang/MODEL-PROVENANCE.txt"),
  `Source: https://github.com/tesseract-ocr/tessdata_fast/tree/${modelCommit}\nFile: eng.traineddata\nSHA-256: ${modelHash}\nLicense: Apache-2.0 (see ../licenses/tessdata_fast-LICENSE)\n`,"utf8");
const coreSource=process.env.CORE_SOURCE_DIR;
if(!coreSource||!await exists(path.join(coreSource,".gitmodules")) )throw new Error("CORE_SOURCE_DIR must point to the recursively checked out tesseract.js-core v6.0.0 source tree");
if(!await exists(path.join(coreSource,"PROVENANCE.txt")))throw new Error("Missing exact Tesseract.js Core and submodule provenance record");
await copy(path.join(coreSource,"PROVENANCE.txt"),path.join(out,"licenses/tesseract-core/PROVENANCE.txt"));
const coreComponents=["leptonica","libjpeg","giflib","libpng","libtiff","libwebp","zlib","tesseract","openlibm"];
const coreLicenseIndex=[];
async function collectLegalFiles(sourceDir,targetDir,relative=""){
 let count=0;
 for(const entry of await readdir(sourceDir,{withFileTypes:true})){
  if(entry.name===".git")continue;
  const source=path.join(sourceDir,entry.name),rel=path.join(relative,entry.name);
  if(entry.isDirectory()){count+=await collectLegalFiles(source,targetDir,rel);continue;}
  const ext=path.extname(entry.name).toLowerCase();
  if(!entry.isFile()||(ext&&![".txt",".md",".markdown",".rst",".html",".htm",".lic",".license"].includes(ext))||!/(license|licence|copying|copyright|notice|patents?)/i.test(entry.name))continue;
  const info=await stat(source);
  if(info.size>2_000_000)continue;
  const destination=path.join(targetDir,rel);
  await copy(source,destination);
  coreLicenseIndex.push(path.relative(path.join(out,"licenses"),destination).split(path.sep).join("/"));
  count++;
 }
 return count;
}
for(const component of coreComponents){
 const source=path.join(coreSource,"third_party",component);
 if(!await isDirectory(source))throw new Error("Missing pinned tesseract.js-core submodule: "+component);
 let count=await collectLegalFiles(source,path.join(out,"licenses/tesseract-core",component));
 if(count===0&&component==="libjpeg"&&await exists(path.join(source,"README"))){
  const readme=await readFile(path.join(source,"README"),"utf8");
  const start=readme.indexOf("LEGAL ISSUES\n");
  const end=readme.indexOf("REFERENCES\n",start+1);
  if(start<0||end<0)throw new Error("Could not isolate the Independent JPEG Group license terms from the pinned libjpeg README");
  const legalText=readme.slice(start,end).trim()+"\n";
  const destination=path.join(out,"licenses/tesseract-core/libjpeg/IJG-LICENSE.txt");
  await mkdir(path.dirname(destination),{recursive:true});
  await writeFile(destination,legalText,"utf8");
  coreLicenseIndex.push("tesseract-core/libjpeg/IJG-LICENSE.txt");count++;
 }
 if(component==="zlib"){
  const header=path.join(source,"zlib.h");
  if(!await exists(header))throw new Error("Pinned zlib submodule is missing zlib.h");
  const headerText=await readFile(header,"utf8");
  const start=headerText.indexOf("/* zlib.h");
  const end=headerText.indexOf("*/",start+2);
  if(start<0||end<0)throw new Error("Could not extract the zlib license from pinned zlib.h");
  const target=path.join(out,"licenses/tesseract-core/zlib/zlib-LICENSE.txt");
  await mkdir(path.dirname(target),{recursive:true});
  await writeFile(target,headerText.slice(start,end+2)+String.fromCharCode(10),"utf8");
  coreLicenseIndex.push("tesseract-core/zlib/zlib-LICENSE.txt");
 }
 if(count===0)throw new Error("No upstream license/notice file found in tesseract.js-core submodule: "+component);
}
await writeFile(path.join(out,"licenses/tesseract-core/INDEX.txt"),
 coreLicenseIndex.sort().join("\n")+"\n","utf8");
const notices=`# Third-party notices

**Knightfall Scribe** is Knightfall's document workbench and integration. The components below remain separately licensed by their respective authors; inclusion does not imply endorsement or affiliation.

## Direct browser packages and model

- Tesseract.js 6.0.1 — Apache-2.0 — https://github.com/naptha/tesseract.js
- tesseract.js-core 6.0.0 — Apache-2.0 for its source package — https://github.com/naptha/tesseract.js-core
- English \`tessdata_fast\` model — Apache-2.0 — https://github.com/tesseract-ocr/tessdata_fast
- PDF.js 4.10.38 — Apache-2.0 — https://github.com/mozilla/pdf.js
- JSZip 3.10.1 — MIT OR GPL-3.0-or-later; Knightfall relies on and preserves the package's MIT license option — https://github.com/Stuk/jszip\n- Emscripten 3.1.38 generated WebAssembly glue — MIT or University of Illinois/NCSA; full dual-license text is included at \`licenses/emscripten-LICENSE\`.

The exact English model commit and SHA-256 are recorded in \`lang/MODEL-PROVENANCE.txt\`. Production npm dependency license metadata and available license texts are inventoried in \`licenses/NPM-DEPENDENCIES.md\`.

## Compiled WebAssembly core: embedded upstream projects

The pinned tesseract.js-core v6.0.0 source tree declares these build dependencies in its \`.gitmodules\` file. Its README says these dependencies are included in the core build and are unmodified except for the Tesseract fork. License/notice files found in the exact recursively checked-out submodule revisions are copied under \`licenses/tesseract-core/\`; see \`licenses/tesseract-core/INDEX.txt\`. The exact Core commit and every recursive submodule SHA are recorded in \`licenses/tesseract-core/PROVENANCE.txt\`.

- Tesseract fork — Apache-2.0
- Leptonica — BSD-2-Clause
- IJG libjpeg — Independent JPEG Group license; required executable attribution: “This software is based in part on the work of the Independent JPEG Group.”
- giflib — MIT
- libpng — PNG Reference Library License
- libtiff — Sam Leffler / Silicon Graphics permissive license
- libwebp — BSD-3-Clause
- zlib — zlib license
- OpenLibm — mixed MIT / ISC / BSD-derived notices

Do not assume the core's Apache license replaces these embedded components' notices. Preserve every copied file when redistributing the WebAssembly artifacts. The core source also documents modifications made by its upstream maintainers to their Tesseract fork; Knightfall does not claim those changes.

## PDF.js bundled fonts and CMaps

The copied PDF.js \`standard_fonts/\` folder includes \`LICENSE_LIBERATION\` (SIL Open Font License 1.1) and \`LICENSE_FOXIT\` (BSD-style). The copied \`cmaps/\` folder includes Adobe's CMap license. These files remain beside the assets. Any license files shipped in the copied PDF.js \`wasm/\` directory are also retained.

## License texts

This distribution includes the package license files, Emscripten's dual-license text, PDF.js font/CMap notices, the npm dependency inventory, and the submodule legal files listed in \`licenses/tesseract-core/INDEX.txt\`. Keep this notice and the complete license files with the vendor assets. This summary is not a substitute for the actual license texts.

Knightfall's original interface, orchestration, extraction workflow, tests, and documentation are separate from these upstream engines. No upstream project name, copyright, or exclusive ownership is claimed by Knightfall.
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
const emscriptenLicense=process.env.EMSCRIPTEN_LICENSE;
if(!emscriptenLicense||!await exists(emscriptenLicense))throw new Error("Missing Emscripten 3.1.38 license file");
await copy(emscriptenLicense,path.join(out,"licenses/emscripten-LICENSE"));
const lock=JSON.parse(await readFile(path.join(root,"package-lock.json"),"utf8"));
const npmInventory=["# npm production dependency license inventory","","Generated from package-lock.json. Package license expressions are reproduced from package metadata; copied license texts are stored alongside this file.",""];
for(const [packagePath,metadata] of Object.entries(lock.packages||{})){
 if(!packagePath.startsWith("node_modules/")||metadata.dev===true)continue;
 const packageDir=path.join(root,packagePath);
 if(!await isDirectory(packageDir))continue;
 const lastNodeModules=packagePath.lastIndexOf("node_modules/");
 const packageName=metadata.name||packagePath.slice(lastNodeModules+"node_modules/".length);
 const license=typeof metadata.license==="string"?metadata.license:JSON.stringify(metadata.license||"not declared in package-lock metadata");
 const legal=[];
 for(const entry of await readdir(packageDir,{withFileTypes:true})){
  if(!entry.isFile()||!/(license|licence|copying|copyright|notice)/i.test(entry.name))continue;
  const source=path.join(packageDir,entry.name),info=await stat(source);
  if(info.size>2_000_000)continue;
  const destination=path.join(out,"licenses/npm-dependencies",packageName,entry.name);
  await copy(source,destination);
  legal.push(path.relative(path.join(out,"licenses"),destination).split(path.sep).join("/"));
 }
 if(packageName==="pako"){
  const zlibLicense=path.join(out,"licenses/tesseract-core/zlib/zlib-LICENSE.txt");
  if(!await exists(zlibLicense))throw new Error("Pako declares the zlib license, but the zlib license text was not collected");
  const target=path.join(out,"licenses/npm-dependencies/pako/zlib-LICENSE.txt");
  await copy(zlibLicense,target);legal.push("npm-dependencies/pako/zlib-LICENSE.txt");
 }
 npmInventory.push(`- ${packageName}@${metadata.version||"unknown"} — ${license} — ${legal.length?legal.join(", "):"no separate license text file in installed package; package metadata recorded"}`);
}
await writeFile(path.join(out,"licenses/NPM-DEPENDENCIES.md"),npmInventory.join("\n")+"\n","utf8");
console.log("Built self-hosted Textract assets:");
console.log("- Tesseract.js 6.0.1 + tesseract.js-core");
console.log("- tessdata_fast English traineddata");
console.log("- PDF.js 4.10.38 with local CMaps, standard fonts and WASM assets");
console.log("- JSZip 3.10.1");
console.log("Output: public/vendor/textract");
