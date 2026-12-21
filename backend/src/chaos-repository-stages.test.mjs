import test from "node:test";
import assert from "node:assert/strict";
import {handleRepositoryStages} from "./chaos-repository-stages.mjs";

async function call(user){
 const request=new Request("https://api.ash-fall.com/api/chaos/repository-stages",{method:"GET"});
 const statement={bind(){return statement},all:async()=>({results:[]}),first:async()=>null,run:async()=>({success:true})};
 const env={DB:{prepare(){return statement}}};
 const url=new URL(request.url);
 return handleRepositoryStages(request,env,url,{
  requireUser:async()=>user,
  json:(body,status=200)=>new Response(JSON.stringify(body),{status}),
  origin:"https://ash-fall.com",
  rateLimit:async()=>false
 });
}

test("repository staging is restricted to the verified Lord Vader identity",async()=>{
 const owner=await call({id:1,role:"god",status:"active",is_lord_vader:1});
 assert.equal(owner.status,200);
 for(const user of [
  {id:2,role:"god",status:"active",is_lord_vader:0},
  {id:3,role:"admin",status:"active",is_inquisitor:1},
  {id:4,role:"admin",status:"active"}
 ]){
  const denied=await call(user);
  assert.equal(denied.status,403);
 }
});
