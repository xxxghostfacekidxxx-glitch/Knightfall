import test from "node:test";
import assert from "node:assert/strict";
import { handleCloudflareServices } from "./cloudflare-services.js";

const json=(data,status=200)=>({data,status});
const origin="https://ash-fall.com";
const readyDb={prepare:()=>({bind:()=>({first:async()=>({ok:1})})})};

test("unrelated routes are not intercepted",async()=>{
 const result=await handleCloudflareServices(new Request("https://api.ash-fall.com/health"),{},new URL("https://api.ash-fall.com/health"),{});
 assert.equal(result,null);
});

test("RealtimeKit conversation lookup requires an authenticated member",async()=>{
 const url=new URL("https://api.ash-fall.com/api/chaosphere/realtime/conversations?conversation_id=2");
 const result=await handleCloudflareServices(new Request(url),{},url,{getUser:async()=>null,json,origin});
 assert.equal(result.status,401);
 assert.equal(result.data.error,"Authentication required.");
});

test("Creator Images direct upload rejects members without Creator Foundry access",async()=>{
 const url=new URL("https://api.ash-fall.com/api/creator/images/direct-upload");
 const result=await handleCloudflareServices(new Request(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({filename:"art.png",content_type:"image/png"})}),{},url,{
  getUser:async()=>({id:7,username:"member",role:"member"}),json,origin,canAccessCreatorFoundry:()=>false
 });
 assert.equal(result.status,403);
});

test("RealtimeKit reports missing secrets instead of exposing provider details",async()=>{
 const url=new URL("https://api.ash-fall.com/api/chaosphere/realtime/meetings");
 const result=await handleCloudflareServices(new Request(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({conversation_id:4})}),{CLOUDFLARE_ACCOUNT_ID:"account",DB:readyDb},url,{
  getUser:async()=>({id:7,username:"member",role:"member"}),json,origin,rateLimit:async()=>true
 });
 assert.equal(result.status,503);
 assert.match(result.data.error,/not configured yet/i);
});

test("Creator Images fails closed before issuing uploads when the migration is pending",async()=>{
 const url=new URL("https://api.ash-fall.com/api/creator/images/direct-upload");
 const result=await handleCloudflareServices(new Request(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({filename:"art.png",content_type:"image/png"})}),{
  CLOUDFLARE_API_TOKEN:"not-used",CLOUDFLARE_ACCOUNT_ID:"account",
  DB:{prepare:()=>({bind:()=>({first:async()=>null})})}
 },url,{getUser:async()=>({id:7,username:"creator",role:"creator"}),json,origin,canAccessCreatorFoundry:()=>true});
 assert.equal(result.status,503);
 assert.match(result.data.error,/migration is not applied/i);
});

test("Creator image library returns only private R2 assets for the signed-in owner",async()=>{
 const url=new URL("https://api.ash-fall.com/api/creator/images");
 const DB={prepare(sql){return{bind(){if(sql.includes("sqlite_master"))return{first:async()=>({ok:1})};return{all:async()=>({results:[{image_id:"r2:12345678-1234-4234-8234-123456789abc",filename:"art.png",content_type:"image/png",status:"ready",variants_json:'{"key":"creator-foundry/7/12345678-1234-4234-8234-123456789abc","size_bytes":1024}',created_at:"2026-12-06T00:00:00Z"}]})}}}}};
 const result=await handleCloudflareServices(new Request(url),{DB},url,{getUser:async()=>({id:7,username:"creator",role:"creator"}),json,origin,canAccessCreatorFoundry:()=>true});
 assert.equal(result.status,200);
 assert.equal(result.data.images[0].filename,"art.png");
 assert.match(result.data.images[0].variants[0],/r2%3A12345678/);
});

test("Cloudflare Stream video library is disabled in free-only mode",async()=>{
 const url=new URL("https://api.ash-fall.com/api/creator/videos");
 const result=await handleCloudflareServices(new Request(url),{},url,{json,origin});
 assert.equal(result.status,410);
 assert.match(result.data.error,/Stream is disabled/i);
});

test("Cloudflare Stream uploads are disabled before provider requests",async()=>{
 const url=new URL("https://api.ash-fall.com/api/creator/videos/direct-upload");
 const result=await handleCloudflareServices(new Request(url,{method:"POST"}),{},url,{json,origin});
 assert.equal(result.status,410);
 assert.match(result.data.error,/Stream is disabled/i);
});

test("Cloudflare Stream video status endpoints are disabled",async()=>{
 const url=new URL("https://api.ash-fall.com/api/creator/videos/1234567890abcdef1234567890abcdef");
 const result=await handleCloudflareServices(new Request(url),{},url,{json,origin});
 assert.equal(result.status,410);
});

test("Cloudflare Stream publishing controls are disabled",async()=>{
 const url=new URL("https://api.ash-fall.com/api/creator/live");
 const result=await handleCloudflareServices(new Request(url),{},url,{json,origin});
 assert.equal(result.status,410);
});

test("Cloudflare Stream live control does not expose or request publishing credentials",async()=>{
 const url=new URL("https://api.ash-fall.com/api/creator/live");
 const result=await handleCloudflareServices(new Request(url),{CLOUDFLARE_API_TOKEN:"unused"},url,{json,origin});
 assert.equal(result.status,410);
});

test("Cloudflare Stream public playback is disabled",async()=>{
 const url=new URL("https://api.ash-fall.com/api/creator/live/playback");
 const result=await handleCloudflareServices(new Request(url),{CLOUDFLARE_API_TOKEN:"unused"},url,{json,origin});
 assert.equal(result.status,410);
});

test("non-owner GOD cannot use the Lord Vader override to end another member's realtime meeting",async()=>{
 const url=new URL("https://api.ash-fall.com/api/chaosphere/realtime/meetings/12345678-1234-1234-1234-123456789abc/end");
 const env={CLOUDFLARE_API_TOKEN:"unused",CLOUDFLARE_ACCOUNT_ID:"account",REALTIMEKIT_APP_ID:"app",DB:{prepare(sql){return{bind(){return{first:async()=>sql.includes("sqlite_master")?{ok:1}:{meeting_id:"12345678-1234-1234-1234-123456789abc",created_by:9,status:"ACTIVE"}}}}}}};
 const result=await handleCloudflareServices(new Request(url,{method:"POST"}),env,url,{
  getUser:async()=>({id:7,role:"god",status:"active",is_lord_vader:0}),json,origin
 });
 assert.equal(result.status,403);
 assert.match(result.data.error,/call host or Lord Vader/);
});
