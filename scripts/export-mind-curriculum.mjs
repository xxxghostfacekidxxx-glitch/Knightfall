// Export authored local science references for training review, never for acceptance tests.
import {createHash} from "node:crypto";
import {mkdirSync,readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
import {pathToFileURL} from "node:url";
import {sharedScienceReferences} from "../backend/src/mind-of-madness.mjs";
const hash=value=>createHash("sha256").update(value,"utf8").digest("hex");

export function researchCandidates(references=sharedScienceReferences){
 const seen=new Set();
 return references.filter(r=>r.category!=="Military history").map(r=>{
  if(!/^[a-z0-9-]+$/.test(r.id)||seen.has(r.id)||new URL(r.url).protocol!=="https:"||typeof r.description!=="string"||!r.description.trim())throw Error("Invalid local reference");
  seen.add(r.id);
  const group=r.id.startsWith("sydney-")?"sydney-incident":r.category==="Artificial Intelligence Research"?"ai-research-foundations":r.category==="Quantum physics"?"quantum-foundations":r.category==="Particle physics"?"particle-physics":"astronomy-cosmology";
  const note={id:r.id,group,split:"train",prompt:"Summarize the local study reference: "+r.title,answer:r.description,source:r.url};
  return {...note,sha256:hash(JSON.stringify(note)),rights:"review-required"};
 }).sort((a,b)=>a.id.localeCompare(b.id));
}

export function reviewedTrainingRecords(candidates,review){
 if(!Array.isArray(review))throw Error("Review manifest must be an array");
 const byId=new Map(candidates.map(r=>[r.id,r])),seen=new Set(),out=[];
 for(const item of review){
  const r=byId.get(item?.id);
  if(!r||seen.has(r.id)||item.sha256!==r.sha256||item.rights!=="original-project-authored"||typeof item.reviewedBy!=="string"||!item.reviewedBy.trim())throw Error("Unknown, stale, duplicate or unreviewed record");
  seen.add(r.id);
  const {sha256,...note}=r;
  out.push({...note,rights:item.rights});
 }
 return out;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [out,reviewFile,...extra]=process.argv.slice(2);
 if(!out||extra.length)throw Error("Usage: node scripts/export-mind-curriculum.mjs OUTPUT_DIR [REVIEW_JSON]");
 const candidates=researchCandidates(),review=reviewFile?JSON.parse(readFileSync(reviewFile,"utf8")):[];
 const reviewed=reviewedTrainingRecords(candidates,review);
 mkdirSync(out,{recursive:false});
 writeFileSync(join(out,"candidates.json"),JSON.stringify(candidates,null,2)+"\n",{flag:"wx"});
 writeFileSync(join(out,"reviewed-train.json"),JSON.stringify(reviewed,null,2)+"\n",{flag:"wx"});
 console.log(JSON.stringify({candidates:candidates.length,reviewed:reviewed.length,split:"train-only",evaluation:"separate independently authored topic groups required"}));
}
