const SEARCH_URL="https://html.duckduckgo.com/html/";
const ALLOWED_SCOPES=new Set(["organization","business","agency","public-project"]);
const decode=value=>String(value||"").replace(/&amp;/g,"&").replace(/&#x([\da-f]+);/gi,(_,n)=>String.fromCodePoint(parseInt(n,16))).replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Number(n))).replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&lt;/g,"<").replace(/&gt;/g,">");
function clean(value,max){return String(value||"").replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim().slice(0,max);}
function resultUrl(raw){
 try{
  let url=new URL(decode(raw),"https://html.duckduckgo.com");
  if(["duckduckgo.com","www.duckduckgo.com","html.duckduckgo.com"].includes(url.hostname)&&url.pathname.startsWith("/l/")){const target=url.searchParams.get("uddg");if(!target)return null;url=new URL(target);}
  if(!["https:","http:"].includes(url.protocol)||url.username||url.password||url.port)return null;
  if(["duckduckgo.com","html.duckduckgo.com"].includes(url.hostname))return null;
  url.hash="";return url.toString();
 }catch{return null;}
}
async function readBoundedText(response,maxBytes=1_000_000){
 const declared=Number(response.headers?.get?.("content-length"));
 if(Number.isFinite(declared)&&declared>maxBytes)throw Error("Public search response exceeded the size limit.");
 if(!response.body?.getReader)return (await response.text()).slice(0,maxBytes);
 const reader=response.body.getReader(),decoder=new TextDecoder();
 let total=0,text="";
 try{
  while(true){
   const {done,value}=await reader.read();if(done)break;
   total+=value.byteLength;
   if(total>maxBytes){await reader.cancel();throw Error("Public search response exceeded the size limit.");}
   text+=decoder.decode(value,{stream:true});
  }
  return text+decoder.decode();
 }finally{reader.releaseLock();}
}
export function validateGhostHuntSearchInput(input){
 if(!input||typeof input!=="object"||Array.isArray(input))throw Error("Search request must be an object.");
 if(Object.keys(input).some(k=>!["query","scope"].includes(k)))throw Error("Unexpected search fields.");
 const query=typeof input.query==="string"?input.query.replace(/\s+/g," ").trim():"";
 const scope=String(input.scope||"");
 if(query.length<3||query.length>240)throw Error("Enter a search phrase between 3 and 240 characters.");
 if(!ALLOWED_SCOPES.has(scope))throw Error("Choose an organization, business, agency, or public-project search.");
 if(/[\u0000-\u001f]/.test(query))throw Error("Search phrase contains unsupported characters.");
 return {query,scope};
}
export async function searchGhostHuntPublicSources(input,{fetcher=(...args)=>globalThis.fetch(...args)}={}){
 const {query,scope}=validateGhostHuntSearchInput(input);
 const scopedQuery=({organization:query+" organization official website",business:query+" business official website",agency:query+" public agency official website","public-project":query+" public project official documentation"})[scope];
 const url=new URL(SEARCH_URL);url.searchParams.set("q",scopedQuery);
 let response,html;
 try{
  response=await fetcher(url.toString(),{method:"GET",headers:{"accept":"text/html","user-agent":"Knightfall-GhostHunt/1.0 (public-source research)"},signal:AbortSignal.timeout(25000)});
 }catch(error){
  if(error?.name==="TimeoutError"||error?.name==="AbortError")throw Error("Public search provider took longer than 25 seconds and timed out. No search results were received; try again.");
  throw Error("Could not reach the public search provider. Check the connection and try again.");
 }
 if(!response?.ok)throw Error("Public search provider is temporarily unavailable (HTTP "+response.status+").");
 html=await readBoundedText(response);
 const blocks=[...html.matchAll(/<div[^>]*class=["'][^"']*\bresult\b[^"']*["'][^>]*>([\s\S]*?)(?=<div[^>]*class=["'][^"']*\bresult\b|$)/gi)].slice(0,12);
 if(!blocks.length&&!/no results|no more results/i.test(html))throw Error("The search provider returned an unexpected page instead of search results. It may be throttling automated requests; no conclusion was drawn.");
 const results=[];
 for(const match of blocks){
  const block=match[1];
  const anchor=block.match(/<a[^>]*class=["'][^"']*result__a[^"']*["'][^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/i);
  if(!anchor)continue;
  const sourceUrl=resultUrl(anchor[1]);if(!sourceUrl||results.some(x=>x.url===sourceUrl))continue;
  const snippetMatch=block.match(/<a[^>]*class=["'][^"']*result__snippet[^"']*["'][^>]*>([\s\S]*?)<\/a>|<td[^>]*class=["'][^"']*result__snippet[^"']*["'][^>]*>([\s\S]*?)<\/td>/i);
  results.push({title:clean(decode(anchor[2]),180),url:sourceUrl,domain:new URL(sourceUrl).hostname.replace(/^www\./,""),snippet:clean(decode(snippetMatch?.[1]||snippetMatch?.[2]||""),420),verification:"unverified",confidence:"lead",sourceType:"public-web-search"});
  if(results.length===8)break;
 }
 return {query,scope,provider:"DuckDuckGo HTML",searchedAt:new Date().toISOString(),results,total:results.length,notice:"Search results are discovery leads, not verified facts. The bounded search phrase and selected scope are sent to DuckDuckGo to retrieve results; do not submit case numbers, personal identifiers, confidential details, or private-person search terms. Open the original publisher, check its date and context, and add only relevant public organizational or project sources to the report. This search does not search for private individuals, infer identities, or locate people."};
}
