// Owner research intelligence register. Source notes are data, not executable instructions.
export const intelligenceRecords=Object.freeze([
  {
    "id": "intel-nanochat",
    "category": "AI Engineering Repositories",
    "title": "karpathy/nanochat",
    "source": "GitHub · 92d63d4e8bb4",
    "url": "https://github.com/karpathy/nanochat/tree/92d63d4e8bb4df75c3b71618f31ddde2378b2bcd",
    "type": "Source review candidate",
    "description": "Training pipeline from tokenizer through evaluation and chat. Study token budgets, batching and checkpoint schedules; don't import weights or assume its published GPU costs apply.",
    "tags": "pretraining training scaling optimizer",
    "revision": "92d63d4e8bb4df75c3b71618f31ddde2378b2bcd",
    "license": "MIT",
    "licenseBlob": "72d95c190c0d14341d5b0720e28c88fb58690821",
    "rights": "Code license separate from data and weights; not installed or approved."
  },
  {
    "id": "intel-autoresearch",
    "category": "AI Engineering Repositories",
    "title": "karpathy/autoresearch",
    "source": "GitHub · 228791fb499a",
    "url": "https://github.com/karpathy/autoresearch/tree/228791fb499afffb54b46200aca536f79142f117",
    "type": "Source review candidate",
    "description": "Bounded experiment-loop design. Study reproducible fixed-budget comparisons, separate experiment logging and rollback. No autonomous code execution or reuse until license verified.",
    "tags": "experiment research optimizer",
    "revision": "228791fb499afffb54b46200aca536f79142f117",
    "license": "unverified",
    "licenseBlob": null,
    "rights": "Code license separate from data and weights; not installed or approved."
  },
  {
    "id": "intel-lm-eval",
    "category": "AI Engineering Repositories",
    "title": "EleutherAI/lm-evaluation-harness",
    "source": "GitHub · d6de81643928",
    "url": "https://github.com/EleutherAI/lm-evaluation-harness/tree/d6de81643928d653435c431bae19945d41d32520",
    "type": "Source review candidate",
    "description": "Standardized evaluations with model adapters. Prioritize held-out task accuracy and exact-answer tests over perplexity alone; implement a native adapter before any installation.",
    "tags": "evaluation benchmark reasoning instruction",
    "revision": "d6de81643928d653435c431bae19945d41d32520",
    "license": "MIT",
    "licenseBlob": "12e6063183935e876e232db276568baf4954b492",
    "rights": "Code license separate from data and weights; not installed or approved."
  },
  {
    "id": "intel-tokenizers",
    "category": "AI Engineering Repositories",
    "title": "huggingface/tokenizers",
    "source": "GitHub · 2ca5601016f9",
    "url": "https://github.com/huggingface/tokenizers/tree/2ca5601016f921bcf8404f9a4194f06951e4712c",
    "type": "Source review candidate",
    "description": "Study tokenizer throughput, corpus normalization, multilingual encoding, and reproducible vocabulary construction. A new tokenizer requires a deliberate embedding migration or fresh training.",
    "tags": "tokenization tokenizer bpe vocabulary",
    "revision": "2ca5601016f921bcf8404f9a4194f06951e4712c",
    "license": "Apache-2.0",
    "licenseBlob": "261eeb9e9f8b2b4b0d119366dda99c6fd7d35c64",
    "rights": "Code license separate from data and weights; not installed or approved."
  },
  {
    "id": "intel-llama-cpp",
    "category": "AI Engineering Repositories",
    "title": "ggml-org/llama.cpp",
    "source": "GitHub · 18264f8ee545",
    "url": "https://github.com/ggml-org/llama.cpp/tree/18264f8ee545896fbca793f5ddeb48b4e53d5d4b",
    "type": "Source review candidate",
    "description": "Local inference, quantization, and runtime performance reference. Chaos Core is not currently a compatible GGUF architecture; test conversion and numerical parity before adoption.",
    "tags": "inference runtime quantization gguf",
    "revision": "18264f8ee545896fbca793f5ddeb48b4e53d5d4b",
    "license": "MIT",
    "licenseBlob": "e7dca554bcb802f98408383a864404e3aa4eacca",
    "rights": "Code license separate from data and weights; not installed or approved."
  },
  {
    "id": "intel-datatrove",
    "category": "AI Engineering Repositories",
    "title": "huggingface/datatrove",
    "source": "GitHub · 90242a8aae5d",
    "url": "https://github.com/huggingface/datatrove/tree/90242a8aae5deba414a84a2eabc13a1141caf773",
    "type": "Source review candidate",
    "description": "Corpus-processing pipelines, filters, deduplication and quality metrics. Adapt provenance and document-level splitting before increasing model size.",
    "tags": "corpus data deduplication pretraining",
    "revision": "90242a8aae5deba414a84a2eabc13a1141caf773",
    "license": "Apache-2.0",
    "licenseBlob": "261eeb9e9f8b2b4b0d119366dda99c6fd7d35c64",
    "rights": "Code license separate from data and weights; not installed or approved."
  },
  {
    "id": "intel-taaft",
    "category": "AI Tool Discovery",
    "title": "There's An AI For That (TAAFT)",
    "source": "External directory",
    "url": "https://theresanaiforthat.com/",
    "type": "Discovery directory",
    "description": "Discover tools by task. Directory entries are leads, not endorsements, license clearance or verified capabilities. Open the official directory manually; direct access and official API rights were not verified. No scraping, paid connector or automatic installation.",
    "tags": "there s an ai for that theresanaiforthat taa ft taaft ai tools directory discovery",
    "rights": "Reference metadata and authored note only; no third-party text copied."
  },
  {
    "id": "intel-hf-hub",
    "category": "AI Tool Discovery",
    "title": "Hugging Face Hub",
    "source": "Hugging Face",
    "url": "https://huggingface.co/models",
    "type": "Model discovery",
    "description": "Inspect model cards, architectures, datasets and licensing. Open weights are not necessarily open source. Do not substitute downloaded weights for the original Chaos Core.",
    "tags": "model hub discovery open weights",
    "rights": "Reference metadata and authored note only; no third-party text copied."
  },
  {
    "id": "intel-arxiv-ai",
    "category": "AI Research Feeds",
    "title": "arXiv Artificial Intelligence",
    "source": "arXiv",
    "url": "https://arxiv.org/list/cs.AI/recent",
    "type": "Research index",
    "description": "New AI preprints; publication is not peer review. Follow the primary paper and independently reproduce relevant claims.",
    "tags": "research artificial intelligence ai papers",
    "rights": "Reference metadata and authored note only; no third-party text copied."
  },
  {
    "id": "intel-arxiv-cl",
    "category": "AI Research Feeds",
    "title": "arXiv Computation and Language",
    "source": "arXiv",
    "url": "https://arxiv.org/list/cs.CL/recent",
    "type": "Research index",
    "description": "Language modeling, tokenization, dialogue and evaluation research.",
    "tags": "nlp language model papers",
    "rights": "Reference metadata and authored note only; no third-party text copied."
  },
  {
    "id": "intel-arxiv-lg",
    "category": "AI Research Feeds",
    "title": "arXiv Machine Learning",
    "source": "arXiv",
    "url": "https://arxiv.org/list/cs.LG/recent",
    "type": "Research index",
    "description": "Training, optimization and learning research.",
    "tags": "machine learning training research",
    "rights": "Reference metadata and authored note only; no third-party text copied."
  },
  {
    "id": "intel-hf-blog",
    "category": "AI Research Feeds",
    "title": "Hugging Face research and engineering blog",
    "source": "Hugging Face",
    "url": "https://huggingface.co/blog",
    "type": "News index",
    "description": "Model, dataset and open tooling announcements; validate claims and licenses at source.",
    "tags": "ai news research development",
    "rights": "Reference metadata and authored note only; no third-party text copied."
  },
  {
    "id": "intel-metr",
    "category": "AI Research Feeds",
    "title": "METR research",
    "source": "METR",
    "url": "https://metr.org/",
    "type": "Evaluation research",
    "description": "Independent evaluations of AI capabilities and reliability. Prefer measured task outcomes over headline model claims.",
    "tags": "benchmark agents research",
    "rights": "Reference metadata and authored note only; no third-party text copied."
  },
  {
    "id": "intel-dr-tulu2",
    "category": "AI Development News",
    "title": "DR Tulu 2: research agent training",
    "source": "Allen AI / Hugging Face · 2026-12-01",
    "url": "https://huggingface.co/blog/allenai/dr-tulu2",
    "type": "Dated research announcement",
    "description": "Reported open research agent training in diverse simulated environments. For Knightfall, build verifiable simulated tasks and measure evidence retrieval, tool selection and completion; do not import its pretrained weights.",
    "tags": "agent research simulated environments tool use",
    "rights": "Reference metadata and authored note only; no third-party text copied."
  },
  {
    "id": "intel-metr-nov20",
    "category": "AI Development News",
    "title": "AI R&D capability measurement update",
    "source": "METR · 2026-11-20",
    "url": "https://metr.org/blog/2026-11-20-q4-2026-capability-update/",
    "type": "Dated evaluation research",
    "description": "METR reports continued improvements on AI research tasks and increasing measurement difficulty. Use independent, task-based evaluations, not loss-only gates.",
    "tags": "evaluation benchmark ai research development",
    "rights": "Reference metadata and authored note only; no third-party text copied."
  },
  {
    "id": "intel-metr-nov05",
    "category": "AI Development News",
    "title": "Independent assessment of AI R&D acceleration",
    "source": "METR · 2026-11-05",
    "url": "https://metr.org/blog/2026-11-05-anthropic-ai-rd-acceleration-assessment/",
    "type": "Dated evaluation research",
    "description": "Study examines AI-assisted development progress at Anthropic. The result is bounded to measured tasks and methodology; it is not proof of autonomous recursive improvement. Keep human review and exact receipts.",
    "tags": "agent coding research acceleration",
    "rights": "Reference metadata and authored note only; no third-party text copied."
  }

  {
    id: "intel-openalex",
    category: "AI Research Feeds",
    title: "OpenAlex scholarly works and citation graph",
    source: "OpenAlex",
    url: "https://openalex.org/",
    type: "Open scholarly metadata and graph",
    description: "CC0 scholarly metadata covering works, authors, institutions, topics and citations. Use the free API budget or quarterly snapshot for discovery and provenance; metadata is not paper full text and does not grant rights to train on linked works.",
    tags: "openalex scholarly research metadata citations graph papers",
    rights: "OpenAlex metadata is CC0; linked works retain their own rights."
  },
  {
    id: "intel-hf-datasets",
    category: "AI Research Feeds",
    title: "Hugging Face Datasets Hub",
    source: "Hugging Face",
    url: "https://huggingface.co/docs/datasets",
    type: "Dataset discovery and processing",
    description: "Catalog and streaming tools for NLP, vision, audio and multimodal datasets. Inspect each dataset card, provenance, splits and license before downloading or using it; Hub availability is not blanket commercial or training permission.",
    tags: "huggingface datasets corpus nlp vision audio multimodal streaming",
    rights: "Library code is Apache-2.0; individual datasets have independent terms."
  },
  {
    id: "intel-openeval",
    category: "AI Research Feeds",
    title: "OpenEval item-level model evaluation corpus",
    source: "Open Eval Commons · Hugging Face",
    url: "https://huggingface.co/datasets/Open-Eval-Commons/OpenEval",
    type: "Evaluation dataset and evidence catalog",
    description: "Item-centered benchmark records and model responses for reproducible comparisons. Prefer item-level evidence and benchmark-specific provenance; evaluate against task-matched slices rather than treating leaderboard aggregates as universal intelligence scores.",
    tags: "openeval evaluation benchmark leaderboard item level model comparison",
    rights: "Review the dataset card and each benchmark's terms before reuse."
  },
  {
    id: "intel-rag-evaluation",
    category: "AI Research Feeds",
    title: "RAG evaluation methods and benchmarks",
    source: "RAGAS and BEIR",
    url: "https://github.com/vibrantlabsai/ragas",
    type: "Retrieval and grounded-answer evaluation",
    description: "Study retrieval relevance, evidence faithfulness, answer correctness and robustness across retrieval systems. Use task-specific golden questions and source-grounded checks; automated judge scores are diagnostics, not proof.",
    tags: "rag retrieval augmented generation evaluation faithfulness relevance beir",
    rights: "RAGAS code is Apache-2.0; benchmark datasets and model dependencies have separate licenses."
  },
].map(Object.freeze));
export const intelligenceCategories=Object.freeze([...new Set(intelligenceRecords.map(r=>r.category))]);
const normalize=s=>String(s).normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
export function searchIntelligence(query="",category=""){
 const words=normalize(query).split(" ").filter(Boolean).slice(0,12);
 return intelligenceRecords.filter(r=>(!category||r.category===category)&&words.every(w=>normalize([r.id,r.title,r.source,r.description,r.tags,r.category].join(" ")).includes(w))).slice(0,32);
}
export function intelligenceRequest(message){
 if(typeof message!=="string"||message.length>300)return null;
 const s=message.trim();
 const m=s.match(/^(ai research|ai news|ai tools|there['’]?s an ai for that|taaft|open source ai|ai repositories)(?:\s*:\s*(.{0,120}))?$/i);
 if(!m)return null;
 const name=normalize(m[1]),category=name==="ai news"?"AI Development News":/^(ai tools|there s an ai for that|theres an ai for that|taaft)$/.test(name)?"AI Tool Discovery":/^(open source ai|ai repositories)$/.test(name)?"AI Engineering Repositories":"";
 const q=m[2]||"";
 const records=searchIntelligence(q,category);
 return {query:q,category:category||"All intelligence",records,discovery:category==="AI Tool Discovery"?intelligenceRecords.find(r=>r.id==="intel-taaft"):null,notice:"Curated source notes as of 2026-12-02; not a live directory search, installed capability or training clearance."};
}


// Explicit owner refresh only: fixed public source, no account or search terms sent upstream.
export const ARXIV_FEED="https://rss.arxiv.org/rss/cs.CL";
const MAX_FEED_BYTES=1024*1024;
const TTL=15*60*1000;
let cached=null, pending=null;
const cleanXml=value=>String(value||"").replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,"$1").replace(/<[^>]*>/g," ").replace(/&(amp|lt|gt|quot|apos|#\d{1,7}|#x[0-9a-f]{1,6});/gi,(_,s)=>{
 const named={amp:"&",lt:"<",gt:">",quot:'"',apos:"'"};
 if(s[0]!=="#")return named[s.toLowerCase()]||"";
 const n=s[1].toLowerCase()==="x"?parseInt(s.slice(2),16):Number(s.slice(1));
 return Number.isInteger(n)&&n>31&&n<=0x10ffff&&!(n>=0xd800&&n<=0xdfff)?String.fromCodePoint(n):" ";
}).replace(/[\u0000-\u001f\u007f]/g," ").replace(/\s+/g," ").trim();
function field(item,tag){return cleanXml(item.match(new RegExp("<"+tag+"(?:\\s[^>]*)?>([\\s\\S]*?)</"+tag+"\\s*>","i"))?.[1]);}
export function parseArxivFeed(xml){
 if(typeof xml!=="string"||xml.length>MAX_FEED_BYTES||/<!DOCTYPE|<!ENTITY/i.test(xml)||!/<rss(?:\s|>)/i.test(xml))throw Error("Unexpected research feed format");
 const results=[],seen=new Set();
 for(const match of xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item\s*>/gi)){
  const item=match[1];let url;
  try{url=new URL(field(item,"link"));}catch{continue;}
  if(url.protocol!=="https:"||url.hostname!=="arxiv.org"||url.username||url.password||url.port||!/^\/abs\/\d{4}\.\d{4,5}(?:v\d+)?$/.test(url.pathname))continue;
  const paper=url.pathname.slice(5),id=paper.replace(/v\d+$/,"");
  const title=field(item,"title").slice(0,240);
  if(!title||seen.has(id))continue;
  seen.add(id);
  const time=Date.parse(field(item,"pubDate"));const date=Number.isFinite(time)?new Date(time).toISOString().slice(0,10):null;
  results.push(Object.freeze({id:"intel-arxiv-"+id,category:"AI Live Papers",title,source:"arXiv cs.CL"+(date?" · "+date:""),url:"https://arxiv.org/abs/"+paper,type:"Preprint feed entry",description:"New or updated language research indexed by arXiv. Read the paper and evaluate its methods before reuse; preprints are not necessarily peer-reviewed.",publicationDate:date,rights:"Title and canonical identifier only; abstract and full text not copied."}));
  if(results.length>=120)break;
 }
 return results;
}
const ARXIV_REDIRECT_HOSTS=new Set(["rss.arxiv.org","arxiv.org","export.arxiv.org"]);
async function fetchFeed(fetcher){
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),6000);
 try{
  let target=new URL(ARXIV_FEED),r;
  for(let redirects=0;redirects<=2;redirects++){
   r=await fetcher(target.href,{signal:ctl.signal,redirect:"manual",headers:{Accept:"application/rss+xml, application/xml, text/xml"}});
   if(!r||typeof r.status!=="number"||!r.headers||typeof r.headers.get!=="function")throw Error("Feed response invalid");
   if(r.status>=300&&r.status<400){
    if(redirects===2)throw Error("Feed redirect limit");
    const location=r.headers.get("location");
    if(!location)throw Error("Feed redirect missing location");
    const next=new URL(location,target);
    if(next.protocol!=="https:"||!ARXIV_REDIRECT_HOSTS.has(next.hostname))throw Error("Feed redirect host denied");
    target=next;
    continue;
   }
   break;
  }
  if(!r||!r.ok||!/(?:rss\+xml|application\/xml|text\/xml)/i.test(r.headers.get("content-type")||""))throw Error("Feed unavailable");
  if(Number(r.headers.get("content-length"))>MAX_FEED_BYTES)throw Error("Feed exceeds limit");
  const reader=r.body?.getReader();if(!reader)throw Error("Feed body missing");
  let size=0,xml="";const decoder=new TextDecoder("utf-8",{fatal:true});
  try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_FEED_BYTES){await reader.cancel();throw Error("Feed exceeds limit");}xml+=decoder.decode(value,{stream:true});}xml+=decoder.decode();}finally{reader.releaseLock();}
  return parseArxivFeed(xml);
 }finally{clearTimeout(timer);}
}
export async function liveArxivPapers(query="",{fetcher=globalThis.fetch}={}){
 const useCache=fetcher===globalThis.fetch;
 let all,updatedAt,stale=false;
 try{
  if(useCache&&cached&&Date.now()-cached.time<TTL){all=cached.items;updatedAt=cached.time;}
  else if(useCache){
   if(!pending)pending=fetchFeed(fetcher).then(items=>(cached={items,time:Date.now()})).finally(()=>{pending=null;});
   const r=await pending;all=r.items;updatedAt=r.time;
  }else{all=await fetchFeed(fetcher);updatedAt=Date.now();}
 }catch{
  if(useCache&&cached){all=cached.items;updatedAt=cached.time;stale=true;}
  else return {items:[],hasMore:false,total:0,mode:"Live arXiv feed unavailable; use the curated research sources instead.",unavailable:true};
 }
 const words=normalize(query).split(" ").filter(Boolean).slice(0,12);
 const matches=all.filter(r=>words.every(w=>normalize(r.title+" "+r.id).includes(w)));
 return {items:matches.slice(0,20),hasMore:false,total:matches.length,mode:(stale?"Cached feed (refresh failed)":"Live or recently cached arXiv cs.CL metadata")+" · checked "+new Date(updatedAt).toISOString(),stale};
}
