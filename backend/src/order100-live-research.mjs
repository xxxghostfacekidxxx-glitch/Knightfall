// Persistent, bounded arXiv research intake for the owner-only Mind of Madness.
// Stores citation metadata only. It never executes papers, downloads code, or changes model weights.
import {liveArxivPapers} from "./ai-intelligence.mjs";
const PREFIX="mind_ai_live_paper:";
const ID=/^intel-arxiv-\d{4}\.\d{4,5}$/;
const MAX_ITEMS=20;
const cleanText=(v,n)=>typeof v==="string"?v.slice(0,n):"";
export function normalizeLivePaper(raw){
 if(!raw||typeof raw!=="object"||!ID.test(raw.id||""))return null;
 let url;try{url=new URL(raw.url);}catch{return null;}
 const paperId=raw.id.slice("intel-arxiv-".length);
 if(url.protocol!=="https:"||url.hostname!=="arxiv.org"||url.pathname.replace(/v\d+$/,"")!=="/abs/"+paperId)return null;
 const title=cleanText(raw.title,240).trim();
 if(!title||(raw.publicationDate!==null&&raw.publicationDate!==undefined&&!/^\d{4}-\d{2}-\d{2}$/.test(raw.publicationDate)))return null;
 return {id:raw.id,title,url:url.href,source:cleanText(raw.source,100),category:"AI Live Papers",publicationDate:raw.publicationDate,type:"Preprint feed entry",description:"Title and citation metadata from the arXiv cs.CL feed. Read and evaluate the paper before reuse; preprints are not necessarily peer-reviewed.",rights:"Citation metadata only; abstract and full text not copied.",retrievedAt:new Date().toISOString()};
}
export function distributeLivePapers(agentKey,papers){
 const match=/^mc-(\d{2,3})$/.exec(String(agentKey||""));
 if(!match||Number(match[1])<1||Number(match[1])>100)throw Error("Unknown specialist");
 const unique=[...new Map((Array.isArray(papers)?papers:[]).map(normalizeLivePaper).filter(Boolean).map(p=>[p.id,p])).values()].sort((a,b)=>String(b.publicationDate||"").localeCompare(String(a.publicationDate||""))||a.id.localeCompare(b.id));
 if(!unique.length)return [];
 const offset=(Number(match[1])-1)%unique.length;
 return Array.from({length:Math.min(3,unique.length)},(_,i)=>unique[(offset+i)%unique.length]);
}
export async function refreshLiveResearch(env,{fetcher=globalThis.fetch}={}){
 const result=await liveArxivPapers("",{fetcher});
 if(result.unavailable) return {status:"unavailable",stored:0,mode:result.mode};
 const papers=(result.items||[]).map(normalizeLivePaper).filter(Boolean).slice(0,MAX_ITEMS);
 if(!papers.length)return {status:"empty",stored:0,mode:result.mode};
 const now=new Date().toISOString();
 const statements=papers.map(p=>env.DB.prepare("INSERT INTO site_settings(key,value,updated_at) VALUES(?,?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at").bind(PREFIX+p.id,JSON.stringify({...p,retrievedAt:now}),now));
 statements.push(env.DB.prepare("DELETE FROM site_settings WHERE key>=? AND key<? AND updated_at < datetime('now','-30 days')").bind(PREFIX,PREFIX+";"));
 const resultWrites=await env.DB.batch(statements);
 return {status:"stored",stored:resultWrites.slice(0,papers.length).reduce((n,r)=>n+Number(r.meta?.changes||0),0),total:papers.length,mode:result.mode,source:"arXiv cs.CL",storage:"citation metadata only"};
}
export async function allLiveResearch(env){\n const rows=await env.DB.prepare("SELECT value FROM site_settings WHERE key>=? AND key<? ORDER BY updated_at DESC,key LIMIT 120").bind(PREFIX,PREFIX+";").all();\n return (rows.results||[]).flatMap(r=>{try{const p=normalizeLivePaper(JSON.parse(r.value));return p?[p]:[];}catch{return [];}});\n}\nexport async function readLiveResearch(env,agentKey){
 const rows=await env.DB.prepare("SELECT value FROM site_settings WHERE key>=? AND key<? ORDER BY updated_at DESC,key LIMIT 120").bind(PREFIX,PREFIX+";").all();
 const papers=(rows.results||[]).flatMap(r=>{try{const p=normalizeLivePaper(JSON.parse(r.value));return p?[p]:[];}catch{return [];}});
 return distributeLivePapers(agentKey,papers);
}
export async function liveResearchStatus(env){
 const row=await env.DB.prepare("SELECT COUNT(*) AS count,MAX(updated_at) AS updated_at FROM site_settings WHERE key>=? AND key<?").bind(PREFIX,PREFIX+";").first();
 return {storedPapers:Number(row?.count||0),lastRefresh:row?.updated_at||null,source:"arXiv cs.CL",retentionDays:30,storage:"citation metadata only; no abstracts, full text, executable code, or model weights"};
}
