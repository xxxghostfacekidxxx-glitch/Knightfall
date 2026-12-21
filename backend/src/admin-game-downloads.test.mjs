import test from "node:test";
import assert from "node:assert/strict";
import {serveAdminGameArchive} from "./admin-game-downloads.js";

const request=()=>new Request("https://api.ash-fall.com/api/admin/game-downloads/sanctuary-original",{method:"GET",headers:{Origin:"https://ash-fall.com"}});
async function call(user){return serveAdminGameArchive(request(),{},async()=>user);}

test("Lord Vader, Inquisitor and active Administrators may use the admin game archive",async()=>{
 for(const user of [
  {id:1,role:"god",status:"active",is_lord_vader:1},
  {id:2,role:"admin",status:"active",is_inquisitor:1},
  {id:3,role:"admin",status:"active"}
 ]){
  const result=await call(user);
  assert.equal(result.status,503,"authorized identity reaches storage configuration check");
 }
});

test("unverified GOD, Moderator, Member and inactive accounts cannot use the admin game archive",async()=>{
 for(const user of [
  {id:4,role:"god",status:"active",is_lord_vader:0},
  {id:5,role:"moderator",status:"active"},
  {id:6,role:"member",status:"active"},
  {id:7,role:"admin",status:"suspended",is_inquisitor:1}
 ]){
  const result=await call(user);
  assert.equal(result.status,403);
 }
});
