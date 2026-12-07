import test from "node:test";import assert from "node:assert/strict";import {infrastructureDiagnostics} from "./chaos-infrastructure-diagnostics.mjs";
const DB={prepare(sql){assert.match(sql,/FROM chaos_knowledge_counts c WHERE c.id=1/);assert.doesNotMatch(sql,/count\(\*\) FROM chaos_knowledge_(?:candidates|tools)/);return{async first(){return{knowledge:2,software:3,reviews:4,military:5}}}}};
test("missing scoped credentials gives local evidence without outbound access",async()=>{const d=await infrastructureDiagnostics({DB},{fetcher:async()=>{throw Error("unexpected")}});assert.equal(d.storage.knowledge,2);assert.equal(d.account.available,false);assert.equal(d.permissions,"read-only");});
test("optional token only goes to fixed read endpoints and is never returned",async()=>{const paths=[];const d=await infrastructureDiagnostics({DB,CLOUDFLARE_ACCOUNT_ID:"a".repeat(32),CLOUDFLARE_READ_TOKEN:"test-secret"},{fetcher:async(url,options)=>{paths.push(url);assert.equal(options.redirect,"error");return{ok:true,json:async()=>({success:true,result:[{name:"resource",secret:"not returned"}]})}}});assert.equal(paths.length,3);assert.equal(d.account.available,true);assert.doesNotMatch(JSON.stringify(d),/test-secret|not returned/);});

test("storage diagnostics coalesce repeated reads against maintained counters",async()=>{
 let calls=0;
 const db={prepare(sql){calls++;assert.match(sql,/chaos_knowledge_counts/);return{async first(){return{knowledge:329,software:1466,reviews:40,military:12}}}}};
 await infrastructureDiagnostics({DB:db},{now:1000});
 await infrastructureDiagnostics({DB:db},{now:2000});
 assert.equal(calls,1);
 await infrastructureDiagnostics({DB:db},{now:62001});
 assert.equal(calls,2);
});
