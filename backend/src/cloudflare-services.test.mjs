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

test("Stream publishing credentials are restricted to Osiris",async()=>{
 const url=new URL("https://api.ash-fall.com/api/creator/live");
 const result=await handleCloudflareServices(new Request(url),{
  KNIGHTFALL_STREAM_KEY:"secret",STREAM_LIVE_INPUT_ID:"live",STREAM_CUSTOMER_CODE:"customer"
 },url,{getUser:async()=>({id:8,username:"ordinary",role:"member"}),json,origin});
 assert.equal(result.status,403);
});

test("Osiris can retrieve configured Stream publishing details",async()=>{
 const url=new URL("https://api.ash-fall.com/api/creator/live");
 const result=await handleCloudflareServices(new Request(url),{
  KNIGHTFALL_STREAM_KEY:"secret",STREAM_LIVE_INPUT_ID:"live",STREAM_CUSTOMER_CODE:"customer"
 },url,{getUser:async()=>({id:1,username:"knightfall",role:"member"}),json,origin});
 assert.equal(result.status,200);
 assert.equal(result.data.stream_key,"secret");
 assert.match(result.data.player_url,/customer-customer\.cloudflarestream\.com\/live\/iframe$/);
});
