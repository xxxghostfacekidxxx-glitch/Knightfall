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

test("Creator image library returns only the signed-in owner's assets",async()=>{
 const url=new URL("https://api.ash-fall.com/api/creator/images");
 const DB={prepare(sql){return{bind(){return sql.includes("sqlite_master")?{first:async()=>({ok:1})}:{all:async()=>({results:[{image_id:"image-1234567890abcdef",filename:"art.png",content_type:"image/png",status:"ready",variants_json:'["https://imagedelivery.net/demo/image/public"]',created_at:"2026-12-06T00:00:00Z"}]})}}}}};
 const result=await handleCloudflareServices(new Request(url),{DB},url,{getUser:async()=>({id:7,username:"creator",role:"creator"}),json,origin,canAccessCreatorFoundry:()=>true});
 assert.equal(result.status,200);
 assert.equal(result.data.images[0].filename,"art.png");
});

test("Creator video library returns only the signed-in owner's assets",async()=>{
 const url=new URL("https://api.ash-fall.com/api/creator/videos");
 const DB={prepare(sql){return{bind(){return sql.includes("sqlite_master")?{first:async()=>({ok:1})}:{all:async()=>({results:[{video_uid:"1234567890abcdef1234567890abcdef",filename:"clip.mp4",title:"Test clip",status:"ready",created_at:"2026-12-06T00:00:00Z"}]})}}}}};
 const result=await handleCloudflareServices(new Request(url),{DB},url,{getUser:async()=>({id:7,username:"creator",role:"creator"}),json,origin,canAccessCreatorFoundry:()=>true});
 assert.equal(result.status,200);
 assert.equal(result.data.videos[0].title,"Test clip");
});

test("Stream video upload requires Creator Foundry access",async()=>{
 const url=new URL("https://api.ash-fall.com/api/creator/videos/direct-upload");
 const result=await handleCloudflareServices(new Request(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({filename:"clip.mp4",content_type:"video/mp4"})}),{DB:readyDb},url,{
  getUser:async()=>({id:8,username:"member",role:"member"}),json,origin,canAccessCreatorFoundry:()=>false
 });
 assert.equal(result.status,403);
});

test("Stream video upload reports missing API credentials without exposing them",async()=>{
 const url=new URL("https://api.ash-fall.com/api/creator/videos/direct-upload");
 const result=await handleCloudflareServices(new Request(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({filename:"clip.mp4",content_type:"video/mp4"})}),{DB:readyDb,CLOUDFLARE_ACCOUNT_ID:"account"},url,{
  getUser:async()=>({id:8,username:"creator",role:"creator"}),json,origin,rateLimit:async()=>true,canAccessCreatorFoundry:()=>true
 });
 assert.equal(result.status,503);
 assert.match(result.data.error,/not configured yet/i);
});

test("Stream publishing credentials are restricted to Osiris",async()=>{
 const url=new URL("https://api.ash-fall.com/api/creator/live");
 const result=await handleCloudflareServices(new Request(url),{
  KNIGHTFALL_STREAM_KEY:"secret",STREAM_LIVE_INPUT_ID:"live",STREAM_CUSTOMER_CODE:"customer"
 },url,{getUser:async()=>({id:8,username:"ordinary",role:"member"}),json,origin});
 assert.equal(result.status,403);
});

test("Osiris can retrieve protected publishing details and signed preview URLs",async()=>{
 const url=new URL("https://api.ash-fall.com/api/creator/live");
 const originalFetch=globalThis.fetch;
 globalThis.fetch=async(requestUrl)=>new Response(JSON.stringify({
  success:true,result:String(requestUrl).endsWith("/token")?{token:"signed-preview-token"}:{
   enabled:true,rtmps:{url:"rtmps://live.cloudflare.com:443/live/",streamKey:"publish-secret"},
   recording:{mode:"off"},playback:{hls:"https://example.invalid/live.m3u8"}
  }
 }),{status:200,headers:{"content-type":"application/json"}});
 try {
  const result=await handleCloudflareServices(new Request(url),{
   CLOUDFLARE_API_TOKEN:"test-token",CLOUDFLARE_ACCOUNT_ID:"account",
   STREAM_LIVE_INPUT_ID:"1234567890abcdef1234567890abcdef",STREAM_CUSTOMER_CODE:"customer"
  },url,{getUser:async()=>({id:1,username:"knightfall",role:"member"}),json,origin});
  assert.equal(result.status,200);
  assert.equal(result.data.stream_key,"publish-secret");
  assert.match(result.data.player_url,/signed-preview-token\\/iframe$/);
  assert.equal(result.data.recording,"off");
 } finally { globalThis.fetch=originalFetch; }
});

test("public live playback issues signed viewer tokens without revealing the publishing key",async()=>{
 const url=new URL("https://api.ash-fall.com/api/creator/live/playback");
 const originalFetch=globalThis.fetch;
 globalThis.fetch=async(requestUrl)=>new Response(JSON.stringify({
  success:true,result:String(requestUrl).endsWith("/token")?{token:"viewer-token"}:{enabled:true,recording:{mode:"off"}}
 }),{status:200,headers:{"content-type":"application/json"}});
 try {
  const result=await handleCloudflareServices(new Request(url),{
   CLOUDFLARE_API_TOKEN:"test-token",CLOUDFLARE_ACCOUNT_ID:"account",
   STREAM_LIVE_INPUT_ID:"1234567890abcdef1234567890abcdef",STREAM_CUSTOMER_CODE:"customer"
  },url,{json,origin,rateLimit:async()=>true});
  assert.equal(result.status,200);
  assert.match(result.data.player_url,/viewer-token\\/iframe$/);
  assert.equal("stream_key" in result.data,false);
 } finally { globalThis.fetch=originalFetch; }
});
