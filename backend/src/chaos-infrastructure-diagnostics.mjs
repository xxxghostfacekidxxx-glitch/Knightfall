import {readWorkerTraffic} from "./quota-telemetry.js";
// Fixed account read-only endpoints; no arbitrary REST paths, secret disclosure or account mutations.
const safeNumber=x=>Number.isFinite(Number(x))&&Number(x)>=0?Number(x):null;
const storageCache=new WeakMap();
async function readStorage(env,now){
 const db=env.DB;
 if(!db||typeof db!=="object")return null;
 const cached=storageCache.get(db);
 if(cached&&now<cached.until)return cached.value;
 const value=await db.prepare("SELECT c.candidates AS knowledge,c.tools AS software,(SELECT count(*) FROM site_settings WHERE key>='order100_review:' AND key<'order100_review;') AS reviews,(SELECT count(*) FROM site_settings WHERE key>='military_public:' AND key<'military_public;') AS military FROM chaos_knowledge_counts c WHERE c.id=1").first().catch(()=>null);
 storageCache.set(db,{value,until:now+60000});
 return value;
}
export async function infrastructureDiagnostics(env,{fetcher=fetch,now=Date.now()}={}){
 const [storage,traffic]=await Promise.all([
  readStorage(env,now),
  readWorkerTraffic(env,now,fetcher).catch(()=>({available:false,reason:"Analytics unavailable"}))
 ]);
 let account={available:false,reason:"Optional read-only Cloudflare inventory token not configured."};
 const id=env.CLOUDFLARE_ACCOUNT_ID,token=env.CLOUDFLARE_READ_TOKEN;
 if(/^[a-f0-9]{32}$/.test(id||"")&&token){
  const get=async path=>{const res=await fetcher("https://api.cloudflare.com/client/v4/accounts/"+id+path,{headers:{Authorization:"Bearer "+token,Accept:"application/json"},redirect:"error",signal:AbortSignal.timeout(5000)});if(!res.ok)throw Error("inventory unavailable");const d=await res.json();if(d.success!==true)throw Error("inventory rejected");return d.result;};
  const results=await Promise.allSettled([get("/d1/database?per_page=25"),get("/workers/scripts"),get("/pages/projects?per_page=25")]);
  const inventories=results.map((r,i)=>r.status==="fulfilled"&&Array.isArray(r.value)?{available:true,items:r.value.slice(0,25).map(x=>({name:String(x.name||x.id||"").slice(0,100),...(i===0?{bytes:safeNumber(x.file_size)}:{})})),truncated:r.value.length>=25}:{available:false});
  account={available:inventories.some(r=>r.available),databases:inventories[0],workers:inventories[1],pages:inventories[2],scope:"read-only first page; account-wide totals not inferred"};
 }
 return {asOf:new Date(now).toISOString(),storage,traffic,account,scope:"Knightfall bound database and optional scoped Cloudflare account inventory",permissions:"read-only"};
}
