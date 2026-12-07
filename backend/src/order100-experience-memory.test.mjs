import test from "node:test";
import assert from "node:assert/strict";
import {retrieveExperiences,recordExperience} from "./order100-experience-memory.mjs";

function fakeDb(rows=[]){
 const calls=[];
 return {
  calls,
  prepare(sql){
   return {
    bind(...args){
     return {
      async run(){calls.push({sql,args});return {meta:{changes:1}};},
      async all(){return {results:sql.includes("verified=1")?rows.filter(x=>Number(x.verified)===1):rows};}
     };
    }
   };
  }
 };
}

test("episodic writes require valid specialist identity and complete task evidence",async()=>{
 const DB=fakeDb(),env={DB};
 assert.deepEqual(await recordExperience(env,{agentKey:"mc-101",eventKey:"invalid-key-000",task:"x",approach:"y",outcome:"z"}),{recorded:0});
 const r=await recordExperience(env,{agentKey:"mc-07",eventKey:"coding:mc-07:slot:20",task:"Build parser",approach:"Validate grammar then test",outcome:"All seven oracle cases passed",verified:true,quality:95,evidence:{teacher:"mc-08",tests:7,passed:7,ownVerified:true,verified:true,course:"course-v1",slot:20}});
 assert.equal(r.verified,true);
 const forged=await recordExperience(env,{agentKey:"mc-09",eventKey:"coding:mc-09:slot:20",task:"Claim parser success",approach:"Caller supplied a boolean",outcome:"Claimed success without oracle receipt",verified:true,evidence:{tests:7,passed:7}});
 assert.equal(forged.verified,false);
 assert.equal(forged.quality,0);
 assert.equal(r.recorded,1);
 assert.match(DB.calls[0].sql,/chaos_order100_experiences/);
});

test("retrieval ranks only verified episodes by task overlap",async()=>{
 const DB=fakeDb([
  {task_text:"Build parser grammar",approach:"Validate tokens",outcome:"All tests passed",evidence_json:'{"tests":7}',verified:1,quality:95,created_at:"2026-12-07"},
  {task_text:"Design stained glass theme",approach:"CSS tokens",outcome:"Rendered",evidence_json:"{}",verified:0,quality:0,created_at:"2026-12-06"}
 ]);
 const result=await retrieveExperiences({DB},"mc-07","parser grammar");
 assert.equal(result.length,1);
 assert.equal(result[0].quality,95);
 assert.deepEqual(result[0].evidence,{tests:7});
});

test("programming queries retrieve verified coding-practice episodes",async()=>{
 const DB=fakeDb([{task_text:"Complete assigned peer coding exercise and independent specialist validation",approach:"Use rotating peer curriculum and validate generated programs against teacher and learner oracle cases",outcome:"All seven validation cases passed for both peer and learner exercises.",evidence_json:'{"tests":7}',verified:1,quality:95,created_at:"2026-12-07"}]);
 const result=await retrieveExperiences({DB},"mc-07","programming");
 assert.equal(result.length,1);
 assert.equal(result[0].verified,1);
});
