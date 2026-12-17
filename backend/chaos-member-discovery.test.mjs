import assert from "node:assert/strict";
import test from "node:test";
import {searchPublicMembers} from "./chaos-member-discovery.mjs";

function database(rows){
 const calls=[];
 return {calls,prepare(sql){return {bind(...args){calls.push({sql,args});return {all:async()=>({results:rows})}}}}};
}
test("member discovery returns only bounded public profile fields",async()=>{
 const db=database([{username:"ember",display_name:"Ember",bio:"I make art",avatar_url:"/uploads/a.png",profile_visibility:"public",status:"active"}]);
 const result=await searchPublicMembers({DB:db},{query:"ember",limit:8},{id:4});
 assert.equal(result.results.length,1);
 assert.deepEqual(result.results[0],{username:"ember",display_name:"Ember",bio:"I make art",avatar_url:"/uploads/a.png",profile_url:"/profile.html?username=ember"});
 assert.match(db.calls[0].sql,/profile_visibility='public'/);
 assert.match(db.calls[0].sql,/user_blocks/);
 assert.equal(db.calls[0].args.at(-1),8);
});
test("member discovery rejects short, empty and oversized queries",async()=>{
 const db=database([]);
 for(const query of ["","a","x".repeat(81)]) await assert.rejects(searchPublicMembers({DB:db},{query},{id:4}),/two to eighty/);
 assert.equal(db.calls.length,0);
});
test("member discovery never accepts missing session identity",async()=>{
 await assert.rejects(searchPublicMembers({DB:database([])},{query:"ember"},null),/Sign in/);
});

test("member discovery clamps excessive result limits and rejects query injection wildcards",async()=>{
 const db=database([]);
 await searchPublicMembers({DB:db},{query:"a%_b",limit:999},{id:9});
 assert.equal(db.calls[0].args.at(-1),8);
 assert.equal(db.calls[0].args[3],"%a\\%\\_b%");
});
test("member discovery excludes the viewer and either direction of a block",async()=>{
 const db=database([]);
 await searchPublicMembers({DB:db},{query:"art"},{id:9});
 assert.match(db.calls[0].sql,/u.id<>\?/);
 assert.match(db.calls[0].sql,/b.blocker_id=\? AND b.blocked_id=u.id/);
 assert.match(db.calls[0].sql,/b.blocker_id=u.id AND b.blocked_id=\?/);
});
