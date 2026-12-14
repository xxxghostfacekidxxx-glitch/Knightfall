/**
 * Free, attributed, constrained encyclopedia lookup. Fixed host prevents SSRF.
 * No arbitrary URL fetching, no paid API, no account content in queries.
 */
export async function wikipediaLookup(input={}, {fetcher=fetch}={}){
  const query=String(input.query||"").trim();
  if(query.length<2||query.length>160||/[@\r\n]|\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/.test(query))
    throw Error("Search a public topic of 2–160 characters, not private information.");
  const endpoint=new URL("https://en.wikipedia.org/w/rest.php/v1/search/page");
  endpoint.searchParams.set("q",query);
  endpoint.searchParams.set("limit","3");
  const response=await fetcher(endpoint.href,{
    method:"GET",
    headers:{"accept":"application/json","api-user-agent":"KnightfallMissChaos/1.0 (https://ash-fall.com)"},
    signal:typeof AbortSignal.timeout==="function"?AbortSignal.timeout(6500):undefined
  });
  if(!response?.ok)throw Error("Wikipedia search temporarily unavailable.");
  const body=await response.json();
  const results=(Array.isArray(body.pages)?body.pages:[]).slice(0,3).map(page=>{
    const title=String(page.title||"").slice(0,160);
    const key=String(page.key||title).slice(0,160);
    const excerpt=String(page.excerpt||page.description||"")
      .replace(/<[^>]*>/g,"").replace(/&quot;/g,'"').replace(/&amp;/g,"&").slice(0,450);
    return {title,url:"https://en.wikipedia.org/wiki/"+encodeURIComponent(key.replaceAll(" ","_")),excerpt};
  }).filter(x=>x.title);
  return {source:"Wikipedia (encyclopedia, not live news)",retrieved_at:new Date().toISOString(),results,
    attribution:"Wikipedia contributors; follow the linked articles for verification and references."};
}

const OPENALEX_ENDPOINT="https://api.openalex.org/works";
const OPENALEX_TTL=10*60*1000, OPENALEX_MAX_BODY=1024*1024;
const openAlexCache=new Map();
function normalizeOpenAlexQuery(value){
 const query=String(value||"").normalize("NFKC").replace(/[\u0000-\u001f\u007f]/g," ").replace(/\s+/g," ").trim();
 if(query.length<2||query.length>100||/@|\b(?:\d{3}[-.\s]?){2}\d{4}\b/.test(query))throw Error("Search a public research topic of 2–100 characters, not private information.");
 return query;
}
async function readOpenAlexBody(response){
 const reader=response.body?.getReader();if(!reader)throw Error("OpenAlex response body unavailable.");
 const decoder=new TextDecoder("utf-8",{fatal:true});let size=0,body="";
 try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>OPENALEX_MAX_BODY){await reader.cancel();throw Error("OpenAlex response exceeds the size limit.");}body+=decoder.decode(value,{stream:true});}body+=decoder.decode();}
 finally{reader.releaseLock();}
 return JSON.parse(body);
}
function safeOpenAlexUrl(value){
 try{const u=new URL(value);return u.protocol==="https:"&&["openalex.org","doi.org"].includes(u.hostname)&&!u.username&&!u.password&&!u.port?u.href:null;}catch{return null;}
}
function safeOpenAlexLanding(value){
 try{const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password&&!u.port?u.href:null;}catch{return null;}
}
function normalizeOpenAlexWork(work){
 const id=safeOpenAlexUrl(work?.id),doi=safeOpenAlexUrl(work?.doi);
 const title=String(work?.title||"").replace(/[\u0000-\u001f\u007f]/g," ").replace(/\s+/g," ").trim().slice(0,240);
 if(!id||!title)return null;
 const authors=(Array.isArray(work.authorships)?work.authorships:[]).slice(0,5).map(a=>String(a?.author?.display_name||"").replace(/[\u0000-\u001f\u007f]/g," ").trim().slice(0,100)).filter(Boolean);
 const oa=work.open_access?.is_oa===true,landing=safeOpenAlexLanding(work.best_oa_location?.landing_page_url),pdf=safeOpenAlexLanding(work.best_oa_location?.pdf_url);
 return {title,year:Number.isInteger(work.publication_year)?work.publication_year:null,type:String(work.type||"").slice(0,40),authors,doi:doi||null,openalex_url:id,open_access:oa,oa_landing_url:oa?landing:null,oa_pdf_url:oa?pdf:null};
}
export async function findOpenAlexWorks({query}={}, {fetcher=globalThis.fetch,now=Date.now()}={}){
 const term=normalizeOpenAlexQuery(query),key=term.toLowerCase(),useCache=fetcher===globalThis.fetch;
 if(useCache){const hit=openAlexCache.get(key);if(hit&&now-hit.time<OPENALEX_TTL)return {...hit.value,cached:true};if(hit)openAlexCache.delete(key);}
 const endpoint=new URL(OPENALEX_ENDPOINT);endpoint.searchParams.set("search",term);endpoint.searchParams.set("per_page","5");endpoint.searchParams.set("sort","relevance_score:desc");endpoint.searchParams.set("select","id,doi,title,publication_year,type,authorships,open_access,best_oa_location");
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6500);
 try{
  const response=await fetcher(endpoint.href,{method:"GET",headers:{accept:"application/json","user-agent":"KnightfallMissChaos/1.0 (https://ash-fall.com)"},signal:controller.signal});
  if(!response?.ok)throw Error("OpenAlex research search temporarily unavailable.");
  const contentType=response.headers?.get?.("content-type")||"";
  if(!/application\/(?:json|[^;]+\+json)/i.test(contentType))throw Error("OpenAlex returned an unexpected response type.");
  if(Number(response.headers?.get("content-length"))>OPENALEX_MAX_BODY)throw Error("OpenAlex response exceeds the size limit.");
  const body=await readOpenAlexBody(response),items=(Array.isArray(body?.results)?body.results:[]).map(normalizeOpenAlexWork).filter(Boolean).slice(0,5);
  const result={source:"OpenAlex scholarly metadata (CC0)",query:term,retrieved_at:new Date(now).toISOString(),count:items.length,results:items,notice:"Metadata only. Open-access flags describe linked locations, not a guarantee of reuse rights for full text. Verify the paper and its license before relying on it."};
  if(useCache){openAlexCache.set(key,{time:now,value:result});while(openAlexCache.size>40)openAlexCache.delete(openAlexCache.keys().next().value);}
  return result;
 }catch(error){if(error?.name==="AbortError")throw Error("OpenAlex research search timed out.");throw error;}finally{clearTimeout(timer);}
}

export function currentClock({timezone="UTC"}={}){
  const zone=String(timezone||"UTC").trim().slice(0,80);
  let local;
  try{local=new Intl.DateTimeFormat("en-US",{timeZone:zone,dateStyle:"full",timeStyle:"long"}).format(new Date());}
  catch{throw Error("Provide a valid IANA time zone.");}
  return {now_utc:new Date().toISOString(),timezone:zone,local};
}
