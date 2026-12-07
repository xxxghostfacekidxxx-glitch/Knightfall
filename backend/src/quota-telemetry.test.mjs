import test from "node:test";
import assert from "node:assert/strict";
import { readWorkerTraffic, readD1Traffic, readKvTraffic, d1BackgroundPolicy, workerBackgroundPolicy } from "./quota-telemetry.js";

test("unconfigured analytics never calls provider", async () => {
 const r = await readWorkerTraffic({}, Date.now(), () => { throw Error("unexpected request"); });
 assert.equal(r.available, false);
});
test("configured analytics uses server token, account scope, and UTC day", async () => {
 let request;
 const env = { CLOUDFLARE_ANALYTICS_TOKEN: "private-test-token", CLOUDFLARE_ACCOUNT_ID: "account-test" };
 const r = await readWorkerTraffic(env, Date.UTC(2026,10,21,20,0,0), async (url,options) => {
  request={url,options};
  return { ok:true, async json(){return {data:{viewer:{accounts:[{workersInvocationsAdaptive:[{sum:{requests:42,errors:2,subrequests:9}}]}]}}};} };
 });
 assert.equal(r.available,true);
 assert.equal(r.requests,42);
 assert.equal(r.errors,2);
 assert.equal(r.period_start,"2026-11-21T00:00:00.000Z");
 assert.equal(request.url,"https://api.cloudflare.com/client/v4/graphql");
 assert.equal(request.options.headers.Authorization,"Bearer private-test-token");
 assert.equal(JSON.parse(request.options.body).variables.script,undefined);
 assert.match(JSON.parse(request.options.body).query,/workersInvocationsAdaptive\(limit: 100/);
 assert.equal(r.scope,"account-wide Workers");
 assert.doesNotMatch(JSON.stringify(r),/private-test-token|account-test/);
});

test("account D1 quota is measured without D1 calls, shared within the UTC day, and background work stops at 50 percent",async()=>{
 const env={CLOUDFLARE_ANALYTICS_TOKEN:"private",CLOUDFLARE_ACCOUNT_ID:"d1-test"};
 let calls=0;const now=Date.UTC(2026,11,1,23,59);
 const fetcher=async(url,options)=>{calls++;assert.match(url,/\/graphql$/);const body=JSON.parse(options.body);assert.equal(body.variables.day,new Date(now+(calls===2?60000:0)).toISOString().slice(0,10));assert.equal(body.variables.accountTag,"d1-test");assert.doesNotMatch(body.query,/databaseId/);return {ok:true,json:async()=>({data:{viewer:{accounts:[{d1AnalyticsAdaptiveGroups:[{sum:{rowsRead:3750000,rowsWritten:2}}]}]}}})}};
 const first=await Promise.all([readD1Traffic(env,now,fetcher),readD1Traffic(env,now,fetcher)]);
 assert.equal(calls,1);assert.equal(first[0].rows_read,3750000);assert.equal(d1BackgroundPolicy(first[0]).allow,false);
 await readD1Traffic(env,now+60000,fetcher);assert.equal(calls,2);
 assert.equal(d1BackgroundPolicy({available:true,rows_read:2500000,rows_written:1}).allow,false);
 assert.equal(d1BackgroundPolicy({available:true,rows_read:2000000,rows_written:1}).allow,true);
 assert.equal(d1BackgroundPolicy({available:true,rows_read:1,rows_written:75000}).allow,false);
 assert.equal(d1BackgroundPolicy({available:true,rows_read:1,rows_written:1}).allow,true);
 assert.equal(d1BackgroundPolicy({available:false}).mode,"unknown");
 assert.equal(d1BackgroundPolicy({available:false},true).allow,false);
 assert.equal(d1BackgroundPolicy({available:true,rows_read:null,rows_written:1}).mode,"unknown");
});
test("account-wide Worker request budget stops background work at 50 percent",()=>{
 assert.equal(workerBackgroundPolicy({available:true,requests:50000}).allow,false);
 assert.equal(workerBackgroundPolicy({available:true,requests:50000}).mode,"reserve");
 assert.equal(workerBackgroundPolicy({available:true,requests:40000}).allow,true);
 assert.equal(workerBackgroundPolicy({available:true,requests:40000}).mode,"caution");
 assert.equal(workerBackgroundPolicy({available:false},true).allow,false);
});
test("absent or rejected D1 analytics is not interpreted as zero usage",async()=>{
 const env={CLOUDFLARE_ANALYTICS_TOKEN:"test",CLOUDFLARE_ACCOUNT_ID:"missing-test"};
 const r=await readD1Traffic(env,Date.UTC(2026,11,1),async()=>({ok:true,json:async()=>({success:false,result:[]})}));
 assert.equal(r.available,false);assert.equal(r.rows_read,undefined);
});
test("reports only bounded D1 access diagnostics and still fails closed", async()=>{
 for(const [i,code] of [[401,"http-401"],[403,"http-403"],[429,"http-429"],[500,"http-error"]]){
  const env={CLOUDFLARE_ANALYTICS_TOKEN:"test-token",CLOUDFLARE_ACCOUNT_ID:"test-"+i};
  const r=await readD1Traffic(env,Date.UTC(2026,11,2),async()=>({ok:false,status:i}));
  assert.equal(r.code,code);
  assert.equal(d1BackgroundPolicy(r,true).allow,false);
  assert.doesNotMatch(JSON.stringify(r),/test-token|test-/);
 }
});
test("partial, empty, or malformed account analytics never release background work",async()=>{
 const good={sum:{rowsRead:2000,rowsWritten:4}};
 const samples=[{errors:[{message:"temporary failure"}],data:{viewer:{accounts:[{d1AnalyticsAdaptiveGroups:[good]}]}}},
  {data:{viewer:{accounts:[]}}},{data:{viewer:{accounts:[{d1AnalyticsAdaptiveGroups:[]}]}}},
  {data:{viewer:{accounts:[{d1AnalyticsAdaptiveGroups:[{sum:{rowsRead:1}}]}]}}}];
 for(let i=0;i<samples.length;i++){
  const env={CLOUDFLARE_ANALYTICS_TOKEN:"private",CLOUDFLARE_ACCOUNT_ID:"invalid-"+i};
  const r=await readD1Traffic(env,Date.UTC(2026,11,3),async()=>({ok:true,json:async()=>samples[i]}));
  assert.equal(r.code,"invalid-response");
  assert.equal(d1BackgroundPolicy(r,true).allow,false);
 }
});

test("unconfigured KV analytics never calls provider",async()=>{
 const r=await readKvTraffic({},Date.UTC(2026,11,7),()=>{throw Error("unexpected request");});
 assert.equal(r.available,false);
});
test("KV analytics reports adaptive-sampled namespace totals for the UTC day",async()=>{
 const env={CLOUDFLARE_ANALYTICS_TOKEN:"private-kv-token",CLOUDFLARE_ACCOUNT_ID:"kv-test"};
 let request;
 const now=Date.UTC(2026,11,7,8,0);
 const r=await readKvTraffic(env,now,async(url,options)=>{
  request={url,options};
  return {ok:true,json:async()=>({data:[
   {namespaceId:"namespace-a",actionType:"read",result:"hot_read",httpStatus:"200",samples:"10",estimatedOperations:"100"},
   {namespaceId:"namespace-a",actionType:"write",result:"uploaded",httpStatus:"200",samples:"2",estimatedOperations:"3"},
   {namespaceId:"namespace-b",actionType:"delete",result:"error",httpStatus:"500",samples:"1",estimatedOperations:"1"},
   {namespaceId:"namespace-b",actionType:"list",result:"cold_read",httpStatus:"200",samples:"4",estimatedOperations:"4"}
  ]})};
 });
 assert.equal(r.available,true);
 assert.equal(r.day,"2026-12-07");
 assert.equal(r.reads,100);assert.equal(r.writes,3);assert.equal(r.deletes,1);assert.equal(r.lists,4);
 assert.equal(r.failed_operations,1);
 assert.equal(r.namespaces.length,2);
 assert.equal(r.sampled,true);
 assert.equal(request.options.headers.Authorization,"Bearer private-kv-token");
 assert.match(decodeURIComponent(request.url),/timestamp >= toDateTime\('2026-12-07 00:00:00'\)/);
 assert.doesNotMatch(JSON.stringify(r),/private-kv-token|kv-test/);
});
test("KV analytics cache coalesces same-day requests and never treats rejected data as zero",async()=>{
 const env={CLOUDFLARE_ANALYTICS_TOKEN:"private",CLOUDFLARE_ACCOUNT_ID:"kv-cache-test"};
 const now=Date.UTC(2026,11,6,12);
 let calls=0;
 const fetcher=async()=>{calls++;return {ok:true,json:async()=>({data:[]})};};
 const results=await Promise.all([readKvTraffic(env,now,fetcher),readKvTraffic(env,now,fetcher)]);
 assert.equal(calls,1);assert.equal(results[0].available,true);assert.equal(results[0].reads,0);
 const invalid=await readKvTraffic({CLOUDFLARE_ANALYTICS_TOKEN:"private",CLOUDFLARE_ACCOUNT_ID:"kv-invalid-test"},now,async()=>({ok:true,json:async()=>({success:false,result:[]})}));
 assert.equal(invalid.available,false);assert.equal(invalid.reads,undefined);
});
