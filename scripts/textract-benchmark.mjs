#!/usr/bin/env node
/**
 * Reproducible offline benchmark for Knightfall Scribe.
 *
 * Manifest JSON:
 * [
 *   { "id": "receipt-01", "file": "samples/receipt.pdf", "truth": "gold/receipt.txt" }
 * ]
 *
 * Paths are relative to the manifest. The source file is never uploaded.
 * Image OCR requires a browser and is intentionally excluded from this Node runner.
 */
import {readFile,writeFile,realpath} from "node:fs/promises";
import path from "node:path";
import {extractTextract} from "../public/chaos-textract-core.mjs";

function normalize(value){
 return String(value??"").normalize("NFKC").toLowerCase()
  .replace(/\r\n?/g,"\n").replace(/[\t ]+/g," ")
  .replace(/ *\n */g,"\n").trim();
}
function words(value){return normalize(value).match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu)||[];}
function editDistance(a,b){
 let previous=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++){
  const current=new Array(b.length+1);current[0]=i;
  for(let j=1;j<=b.length;j++)current[j]=Math.min(
   current[j-1]+1,previous[j]+1,previous[j-1]+(a[i-1]===b[j-1]?0:1));
  previous=current;
 }
 return previous[b.length];
}
function score(actual,expected){
 const a=normalize(actual),e=normalize(expected),aw=words(a),ew=words(e);
 const chars=editDistance([...a],[...e]),wordErrors=editDistance(aw,ew);
 return {
  exact:a===e,
  cer:e.length?chars/e.length:(a.length?1:0),
  wer:ew.length?wordErrors/ew.length:(aw.length?1:0),
  characterErrors:chars,referenceCharacters:e.length,
  wordErrors,referenceWords:ew.length
 };
}
async function main(){
 const args=process.argv.slice(2),manifestArg=args.find(x=>!x.startsWith("--"));
 if(!manifestArg||args.includes("--help")){
  console.log("Usage: node scripts/textract-benchmark.mjs <manifest.json> [--json report.json]");
  process.exitCode=manifestArg?0:2;return;
 }
 const manifestPath=path.resolve(manifestArg),root=await realpath(path.dirname(manifestPath));
 const manifest=JSON.parse(await readFile(manifestPath,"utf8"));
 if(!Array.isArray(manifest)||!manifest.length)throw Error("Benchmark manifest must be a nonempty JSON array.");
 const results=[];
 for(const item of manifest){
  if(!item||typeof item.id!=="string"||typeof item.file!=="string"||typeof item.truth!=="string")
   throw Error("Each sample needs string id, file, and truth fields.");
  if(item.competitors!==undefined&&(!item.competitors||typeof item.competitors!=="object"||Array.isArray(item.competitors)))
   throw Error("competitors must be an object mapping engine names to output paths.");
  const requestedPaths=[path.resolve(root,item.file),path.resolve(root,item.truth)];
  const competitorRequests=Object.entries(item.competitors||{}).map(([engine,file])=>{
   if(!engine.trim()||typeof file!=="string")throw Error("Competitor entries need a nonempty engine name and output path.");
   return [engine,path.resolve(root,file)];
  });
  requestedPaths.push(...competitorRequests.map(([,file])=>file));
  // Reject lexical traversal before resolving paths, including missing targets. Then
  // resolve every path and repeat the check to catch symlinks escaping the corpus.
  for(const candidate of requestedPaths){
   const relative=path.relative(root,candidate);
   if(relative===".."||relative.startsWith(".."+path.sep)||path.isAbsolute(relative))
    throw Error("Sample paths must remain inside the manifest directory, including through symlinks.");
  }
  const resolvedPaths=await Promise.all(requestedPaths.map(candidate=>realpath(candidate)));
  for(const candidate of resolvedPaths){
   const relative=path.relative(root,candidate);
   if(relative===".."||relative.startsWith(".."+path.sep)||path.isAbsolute(relative))
    throw Error("Sample paths must remain inside the manifest directory, including through symlinks.");
  }
  const [source,truth,...competitorTexts]=await Promise.all([
   readFile(resolvedPaths[0]),readFile(resolvedPaths[1],"utf8"),
   ...resolvedPaths.slice(2).map(file=>readFile(file,"utf8"))
  ]);
  const sourcePath=resolvedPaths[0];
  const competitorPaths=competitorRequests.map(([engine],index)=>[engine,resolvedPaths[index+2]]);
  const competitorScores=Object.fromEntries(competitorPaths.map(([engine],index)=>
   [engine,score(competitorTexts[index],truth)]));
  const name=path.basename(sourcePath);
  const input={name,size:source.length,arrayBuffer:async()=>source.buffer.slice(source.byteOffset,source.byteOffset+source.byteLength)};
  const started=performance.now();
  try{
   const extracted=await extractTextract(input);
   results.push({id:item.id,file:item.file,extension:extracted.extension,mode:extracted.mode,
    elapsedMs:Math.round(performance.now()-started),...score(extracted.text,truth),
    extractedCharacters:extracted.characters,warning:extracted.warning??null,
    competitors:competitorScores});
  }catch(error){
   results.push({id:item.id,file:item.file,elapsedMs:Math.round(performance.now()-started),
    failed:true,error:String(error?.message||error)});
  }
  const latest=results.at(-1);
  console.log(latest.failed
   ? "FAIL "+latest.id+": "+latest.error
   : latest.id+" | Scribe CER "+(latest.cer*100).toFixed(2)+"% | WER "+(latest.wer*100).toFixed(2)+"% | "+latest.elapsedMs+" ms"+(latest.warning?" | WARNING":""));
  if(!latest.failed)for(const [engine,metrics] of Object.entries(latest.competitors||{}))
   console.log("  "+engine+" | CER "+(metrics.cer*100).toFixed(2)+"% | WER "+(metrics.wer*100).toFixed(2)+"%");
 }
 const valid=results.filter(x=>!x.failed);
 const engines={scribe:valid};
 for(const result of valid)for(const [engine,metrics] of Object.entries(result.competitors||{}))
  (engines[engine]??=[]).push(metrics);
 const engineSummary=Object.fromEntries(Object.entries(engines).map(([engine,samples])=>{
  const referenceCharacters=samples.reduce((n,x)=>n+x.referenceCharacters,0);
  const referenceWords=samples.reduce((n,x)=>n+x.referenceWords,0);
  return [engine,{
   sampleCount:samples.length,exactMatches:samples.filter(x=>x.exact).length,
   characterErrors:samples.reduce((n,x)=>n+x.characterErrors,0),referenceCharacters,
   wordErrors:samples.reduce((n,x)=>n+x.wordErrors,0),referenceWords,
   corpusCER:referenceCharacters?samples.reduce((n,x)=>n+x.characterErrors,0)/referenceCharacters:null,
   corpusWER:referenceWords?samples.reduce((n,x)=>n+x.wordErrors,0)/referenceWords:null,
   meanCER:referenceCharacters?samples.reduce((n,x)=>n+x.characterErrors,0)/referenceCharacters:null,
   meanWER:referenceWords?samples.reduce((n,x)=>n+x.wordErrors,0)/referenceWords:null
  }];
 }));
 const summary={schema:"knightfall-scribe-benchmark-v1",createdAt:new Date().toISOString(),
  sampleCount:results.length,passed:valid.length,failed:results.length-valid.length,
  exactMatches:valid.filter(x=>x.exact).length,
  meanCER:engineSummary.scribe.corpusCER,meanWER:engineSummary.scribe.corpusWER,
  engines:engineSummary,totalElapsedMs:results.reduce((n,x)=>n+x.elapsedMs,0),results};
 console.log("\nSummary: "+valid.length+"/"+results.length+" extracted; exact matches "+
  summary.exactMatches+"; mean CER "+(summary.meanCER===null?"n/a":(summary.meanCER*100).toFixed(2)+"%")+
  "; mean WER "+(summary.meanWER===null?"n/a":(summary.meanWER*100).toFixed(2)+"%"));
 const jsonIndex=args.indexOf("--json");
 if(jsonIndex>=0){
  const destination=args[jsonIndex+1];
  if(!destination)throw Error("--json requires an output path.");
  await writeFile(path.resolve(destination),JSON.stringify(summary,null,2)+"\n");
 }
 if(summary.failed)process.exitCode=1;
}
main().catch(error=>{console.error("Benchmark error: "+error.message);process.exitCode=1;});
