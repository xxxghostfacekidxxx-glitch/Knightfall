// Explicit local reference retrieval; no model calls, storage writes, remote fetches or private data.
import {sharedScienceReferences} from "./src/mind-of-madness.mjs";
function normalize(value){return String(value).normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();}
export function researchReply(question, references=sharedScienceReferences){
 if(typeof question!=="string")return null;
 const request=question.match(/^\s*(?:research|study reference)\s*:\s*([\s\S]*)$/i);
 if(!request)return null;
 const base={method:"chaos-local-research",route:"reference",checkpoint:null,experimental:false,fallback:false,externalInference:false,neuralGeneration:false};
 const query=normalize(request[1]);
 if(query.length<3||query.length>120||query.split(" ").length>12)return {...base,answer:"Enter a research topic or exact reference ID (3–120 characters).",evidence:[],status:"invalid-query"};
 const tokens=query.split(" ").filter(t=>!["a","an","the","of","and","in","on","for","to","what","is","explain"].includes(t));
 if(!tokens.length)return {...base,answer:"Enter a specific research topic.",evidence:[],status:"invalid-query"};
 const rank=references.filter(r=>r.category!=="Military history").map(r=>{
  const title=normalize(r.title),tags=normalize(r.tags),id=normalize(r.id),desc=normalize(r.description),hay=" "+[title,tags,id,desc].join(" ")+" ";
  if(!tokens.every(t=>hay.includes(" "+t+" ")))return {r,score:0};
  const exact=id===query||title===query;
  const dossier=/^(research|incident) dossier/i.test(r.description);
  const score=(exact?1000:0)+(title.includes(query)?100:0)+(tags.includes(query)?40:0)+(dossier?12:0)+tokens.reduce((n,t)=>n+((" "+title+" ").includes(" "+t+" ")?6:0)+((" "+tags+" ").includes(" "+t+" ")?3:0),1);
  return {r,score};
 }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.r.id.localeCompare(b.r.id)).slice(0,3);
 if(!rank.length)return {...base,answer:"No matching local study reference. I cannot verify that topic from this catalog.",evidence:[],status:"not-found"};
 const evidence=rank.map(({r})=>({id:r.id,title:r.title,source:r.source,url:r.url,description:r.description}));
 return {...base,answer:"Local research notes (not neural generation):\n\n"+evidence.map((r,i)=>`${i+1}. ${r.title}\n${r.description}\nSource: ${r.source} — ${r.url}`).join("\n\n"),evidence,status:"matched"};
}
