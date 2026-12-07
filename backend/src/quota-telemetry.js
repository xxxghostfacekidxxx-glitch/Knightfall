// Read-only, optional Cloudflare GraphQL telemetry.
// Configure CLOUDFLARE_ANALYTICS_TOKEN (Worker secret) and CLOUDFLARE_ACCOUNT_ID
// (Worker variable). No browser credentials, D1 writes or KV polling.
const QUERY = `query KnightfallWorkerTraffic($accountTag: string, $start: string, $end: string, $script: string) {
 viewer { accounts(filter: { accountTag: $accountTag }) {
  workersInvocationsAdaptive(limit: 1, filter: { scriptName: $script, datetime_geq: $start, datetime_leq: $end }) {
   sum { requests errors subrequests }
  }
 } }
}`;
let snapshot = null;
let expires = 0;
export async function readWorkerTraffic(env, now = Date.now(), fetcher = fetch) {
 if (!env.CLOUDFLARE_ANALYTICS_TOKEN || !env.CLOUDFLARE_ACCOUNT_ID)
  return { available: false, reason: "Cloudflare analytics credentials not configured." };
 if (snapshot && now < expires) return snapshot;
 const start = new Date(now); start.setUTCHours(0,0,0,0);
 try {
  const response = await fetcher("https://api.cloudflare.com/client/v4/graphql", {
   method: "POST",
   headers: { Authorization: "Bearer " + env.CLOUDFLARE_ANALYTICS_TOKEN, "content-type": "application/json" },
   body: JSON.stringify({ query: QUERY, variables: {
    accountTag: env.CLOUDFLARE_ACCOUNT_ID,
    start: start.toISOString(),
    end: new Date(now).toISOString(),
    script: "knightfall-api"
   } })
  });
  if (!response.ok) throw Error("Cloudflare analytics returned HTTP " + response.status);
  const payload = await response.json();
  if (payload.errors?.length) throw Error("Cloudflare analytics query rejected");
  const accounts = payload.data?.viewer?.accounts;
  if (!Array.isArray(accounts)) throw Error("Cloudflare analytics response missing account data");
  const sums = (accounts[0]?.workersInvocationsAdaptive || []).map(row => row.sum || {});
  const sum = field => sums.reduce((n,row) => n + Number(row[field] || 0),0);
  snapshot = { available: true, source: "Cloudflare GraphQL Analytics", scope: "knightfall-api only", period_start: start.toISOString(), observed_at: new Date(now).toISOString(), requests: sum("requests"), errors: sum("errors"), subrequests: sum("subrequests"), note: "Analytics estimates are not official billable account totals." };
  expires = now + 5 * 60 * 1000;
  return snapshot;
 } catch(error) {
  // Do not leak GraphQL responses, token, or account details.
  console.warn("quota_analytics_unavailable", error instanceof Error ? error.message : "unknown");
  return { available: false, reason: "Cloudflare analytics temporarily unavailable." };
 }
}

const D1_QUERY=`query KnightfallD1Usage($accountTag: string!, $day: Date!) {
 viewer { accounts(filter: {accountTag: $accountTag}) {
  d1AnalyticsAdaptiveGroups(limit: 1, filter: {date_geq: $day, date_leq: $day}) {
   sum { rowsRead rowsWritten }
  }
 } }
}`;
let d1Cache=null,d1Pending=null;
export async function readD1Traffic(env,now=Date.now(),fetcher=fetch){
 if(!env.CLOUDFLARE_ANALYTICS_TOKEN||!env.CLOUDFLARE_ACCOUNT_ID)return {available:false,code:"not-configured",reason:"Cloudflare analytics credentials not configured."};
 const day=new Date(now).toISOString().slice(0,10),key=env.CLOUDFLARE_ACCOUNT_ID+":"+day;
 if(d1Cache?.key===key&&now<d1Cache.until)return d1Cache.value;
 if(d1Pending?.key===key)return d1Pending.promise;
 const promise=(async()=>{
  let value,code="request-failed";
  try{
   const r=await fetcher("https://api.cloudflare.com/client/v4/graphql",{
    method:"POST",headers:{Authorization:"Bearer "+env.CLOUDFLARE_ANALYTICS_TOKEN,"content-type":"application/json"},
    body:JSON.stringify({query:D1_QUERY,variables:{accountTag:env.CLOUDFLARE_ACCOUNT_ID,day}}),signal:AbortSignal.timeout(8000)
   });
   if(!r.ok){
    code=[401,403,429].includes(r.status)?"http-"+r.status:"http-error";
    throw Error("Analytics request rejected");
   }
   code="invalid-response";
   const p=await r.json(),accounts=p.data?.viewer?.accounts;
   const rows=accounts?.[0]?.d1AnalyticsAdaptiveGroups, total=rows?.[0]?.sum;
   if(p.errors?.length||accounts?.length!==1||rows?.length!==1||
    ![total?.rowsRead,total?.rowsWritten].every(n=>typeof n==="number"&&Number.isFinite(n)&&n>=0))throw Error("D1 analytics unavailable");
   value={available:true,scope:"account-wide D1",day,observed_at:new Date(now).toISOString(),rows_read:total.rowsRead,rows_written:total.rowsWritten};
  }catch{value={available:false,code,reason:"D1 analytics temporarily unavailable."}}
  d1Cache={key,until:now+60000,value};return value;
 })();
 d1Pending={key,promise};
 try{return await promise}finally{if(d1Pending?.promise===promise)d1Pending=null}
}
// Stop optional background work at 50%, reserving half of the free-plan allowance for user traffic.
// Analytics are delayed estimates: this is a conservative soft guard, not a hard quota guarantee.
export function d1BackgroundPolicy(usage,strict=false){
 if(!usage?.available)return {mode:"unknown",allow:!strict};
 if(![usage.rows_read,usage.rows_written].every(v=>typeof v==="number"&&Number.isFinite(v)&&v>=0))return {mode:"unknown",allow:!strict};
 const fraction=Math.max(usage.rows_read/5000000,usage.rows_written/100000);
 if(!Number.isFinite(fraction)||fraction<0)return {mode:"unknown",allow:!strict};
 return {mode:fraction>=.75?"reserve":fraction>=.5?"caution":"normal",allow:fraction<.75,fraction};
}
