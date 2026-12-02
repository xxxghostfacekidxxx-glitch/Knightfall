import test from "node:test";import assert from "node:assert/strict";import {standaloneChaosReply} from "./chaos-standalone.mjs";
const pin="a".repeat(64);
test("standalone returns only pinned local inference without invoking hosted AI",async()=>{let hosted=0,local=0;const env={AI:{run(){hosted++;throw Error("hosted forbidden");}},CHAOS_LOCAL_CHECKPOINT_SHA256:pin,CHAOS_LOCAL:{async fetch(req){local++;assert.equal(new URL(req.url).hostname,"chaos-local.internal");assert.deepEqual(await req.json(),{prompt:"hi",checkpoint:pin});return Response.json({response:"local",checkpoint:pin,externalInference:false});}}};assert.equal((await standaloneChaosReply(env,"hi")).answer,"local");assert.equal(hosted,0);assert.equal(local,1);});
test("missing binding, pin, failures and mismatched checkpoints never fall back",async()=>{let hosted=0;const AI={run(){hosted++;}};for(const env of [{AI},{AI,CHAOS_LOCAL:{fetch(){throw Error("must not call");}}},{AI,CHAOS_LOCAL_CHECKPOINT_SHA256:pin,CHAOS_LOCAL:{fetch(){throw Error("offline");}}},{AI,CHAOS_LOCAL_CHECKPOINT_SHA256:pin,CHAOS_LOCAL:{fetch(){return Response.json({response:"bad",checkpoint:"b".repeat(64),externalInference:false});}}},{AI,CHAOS_LOCAL_CHECKPOINT_SHA256:pin,CHAOS_LOCAL:{fetch(){return Response.json({response:"bad",checkpoint:pin,externalInference:true});}}}])await assert.rejects(standaloneChaosReply(env,"hi"));assert.equal(hosted,0);});
test("UTF-8 prompt limit enforced before local service calls",async()=>{await assert.rejects(standaloneChaosReply({},"😀".repeat(36)),/140 UTF-8/);});


test("Core 008 requires both pins and authenticates the declared model response",async()=>{const token="b".repeat(64);let calls=0,hosted=0;const env={AI:{run(){hosted++;}},CHAOS_LOCAL_MODEL:"chaos-core-008",CHAOS_LOCAL_CHECKPOINT_SHA256:pin,CHAOS_LOCAL_TOKENIZER_SHA256:token,CHAOS_LOCAL:{async fetch(req){calls++;assert.deepEqual(await req.json(),{prompt:"hi",checkpoint:pin,tokenizer:token});return Response.json({model:"chaos-core-008",response:"local",checkpoint:pin,tokenizer:token,externalInference:false});}}};assert.equal((await standaloneChaosReply(env,"hi")).method,"chaos-core-008");assert.equal(calls,1);for(const config of [{CHAOS_LOCAL_TOKENIZER_SHA256:undefined},{CHAOS_LOCAL_MODEL:"unknown"}])await assert.rejects(standaloneChaosReply({...env,...config},"hi"));assert.equal(calls,1);for(const bad of [{model:"chaos-core-007"},{tokenizer:"c".repeat(64)},{externalInference:true}])await assert.rejects(standaloneChaosReply({...env,CHAOS_LOCAL:{fetch:()=>Response.json({model:"chaos-core-008",response:"local",checkpoint:pin,tokenizer:token,externalInference:false,...bad})}},"hi"));assert.equal(hosted,0);});


test("Core 009 pinning is strict and never calls a hosted engine",async()=>{const token="b".repeat(64),model="chaos-core-009";let calls=0,hosted=0;const env={AI:{run(){hosted++;}},CHAOS_LOCAL_MODEL:model,CHAOS_LOCAL_CHECKPOINT_SHA256:pin,CHAOS_LOCAL_TOKENIZER_SHA256:token,CHAOS_LOCAL:{async fetch(req){calls++;assert.deepEqual(await req.json(),{prompt:"hi",checkpoint:pin,tokenizer:token});return Response.json({model,response:"local",checkpoint:pin,tokenizer:token,externalInference:false});}}};assert.equal((await standaloneChaosReply(env,"hi")).method,model);await assert.rejects(standaloneChaosReply({...env,CHAOS_LOCAL_TOKENIZER_SHA256:undefined},"hi"));assert.equal(calls,1);for(const bad of [{model:"chaos-core-008"},{tokenizer:"c".repeat(64)},{checkpoint:"c".repeat(64)},{externalInference:true}])await assert.rejects(standaloneChaosReply({...env,CHAOS_LOCAL:{fetch:()=>Response.json({model,response:"local",checkpoint:pin,tokenizer:token,externalInference:false,...bad})}},"hi"));assert.equal(hosted,0);});

const token="b".repeat(64),backupPin="c".repeat(64),backupToken="d".repeat(64);
function setup(primary,backup){
 const calls=[];const env={AI:{run(){assert.fail("hosted forbidden");}},CHAOS_LOCAL_MODEL:"chaos-core-009",CHAOS_LOCAL_CHECKPOINT_SHA256:pin,CHAOS_LOCAL_TOKENIZER_SHA256:token,CHAOS_LOCAL_BACKUP_MODEL:"chaos-core-008",CHAOS_LOCAL_BACKUP_CHECKPOINT_SHA256:backupPin,CHAOS_LOCAL_BACKUP_TOKENIZER_SHA256:backupToken,CHAOS_LOCAL_RECOVERY:"enabled"};
 if(primary)env.CHAOS_LOCAL={fetch:async req=>{calls.push(["primary",await req.json()]);return primary();}};
 if(backup)env.CHAOS_LOCAL_BACKUP={fetch:async req=>{calls.push(["backup",await req.json()]);return backup();}};
 return {env,calls};
}
const good=(model,checkpoint,tokenizer)=>Response.json({response:"verified local",model,checkpoint,tokenizer,externalInference:false});
test("healthy primary never calls backup",async()=>{const {env,calls}=setup(()=>good("chaos-core-009",pin,token),()=>assert.fail("backup called"));const r=await standaloneChaosReply(env,"hi");assert.equal(r.route,"primary");assert.equal(r.fallback,false);assert.equal(calls.length,1);});
test("transient primary failure selects separately pinned original backup",async()=>{for(const failure of [()=>new Response(null,{status:503}),()=>{throw Error("transport");}]){const {env,calls}=setup(failure,()=>good("chaos-core-008",backupPin,backupToken));const r=await standaloneChaosReply(env,"hi");assert.equal(r.route,"backup");assert.equal(r.fallback,true);assert.deepEqual(calls,[["primary",{prompt:"hi",checkpoint:pin,tokenizer:token}],["backup",{prompt:"hi",checkpoint:backupPin,tokenizer:backupToken}]]);}});
test("backup works with absent primary binding",async()=>{const {env,calls}=setup(null,()=>good("chaos-core-008",backupPin,backupToken));assert.equal((await standaloneChaosReply(env,"hi")).route,"backup");assert.equal(calls.length,1);});
test("integrity and authorization errors never trigger backup or recovery",async()=>{for(const bad of [()=>new Response(null,{status:403}),()=>new Response(null,{status:409}),()=>new Response(null,{status:429}),()=>good("chaos-core-008",pin,token),()=>Response.json({response:"fake",model:"chaos-core-009",checkpoint:pin,tokenizer:token,externalInference:true}),()=>new Response("x".repeat(16385)),()=>new Response("invalid json")]){const {env,calls}=setup(bad,()=>assert.fail("backup called"));await assert.rejects(standaloneChaosReply(env,"calculate: 2+2"));assert.equal(calls.length,1);}});
test("bad backup configuration rejected before primary receives prompt",async()=>{const {env,calls}=setup(()=>good("chaos-core-009",pin,token),()=>good("chaos-core-008",backupPin,backupToken));env.CHAOS_LOCAL_BACKUP_TOKENIZER_SHA256="bad";await assert.rejects(standaloneChaosReply(env,"hi"),/tokenizer/);assert.equal(calls.length,0);});
test("total local outage permits explicitly supported deterministic tasks only",async()=>{const {env}=setup(null,null);for(const [q,expected] of [["calculate: (2+3)*4","20"],["word count: one two","2 words"],["convert 10 in to cm","25.4"],["recovery help","Independent Core"]]){const r=await standaloneChaosReply(env,q);assert.equal(r.route,"recovery");assert.equal(r.externalInference,false);assert.equal(r.checkpoint,null);assert.ok(r.answer.includes(expected));}await assert.rejects(standaloneChaosReply(env,"Invent a scientific result"));await assert.rejects(standaloneChaosReply(env,"calculate: 1/0"));});
test("recovery is disabled unless explicitly configured",async()=>{await assert.rejects(standaloneChaosReply({},"calculate: 2+2"));});
test("both unavailable services reach recovery, at most two calls",async()=>{const {env,calls}=setup(()=>new Response(null,{status:503}),()=>new Response(null,{status:504}));assert.equal((await standaloneChaosReply(env,"calculate: 2+2")).route,"recovery");assert.equal(calls.length,2);});

test("explicit bundled original generation works without any service binding",async()=>{const {env}=setup(null,null);const r=await standaloneChaosReply(env,"generate local: explain testing");assert.equal(r.method,"chaos-core-005");assert.equal(r.route,"bundled-original");assert.equal(r.externalInference,false);assert.match(r.answer,/unverified generation/);});


test("Core 010 accepts only its pinned original weights and tokenizer",async()=>{const {env,calls}=setup(()=>good("chaos-core-010",pin,token),()=>assert.fail("unexpected standby"));env.CHAOS_LOCAL_MODEL="chaos-core-010";const reply=await standaloneChaosReply(env,"hi");assert.equal(reply.method,"chaos-core-010");assert.equal(reply.externalInference,false);assert.equal(reply.fallback,false);assert.equal(calls.length,1);env.CHAOS_LOCAL={fetch:()=>good("chaos-core-009",pin,token)};await assert.rejects(standaloneChaosReply(env,"hi"),/Invalid standalone/);});

test("explicit research is available even when both local hosts are offline",async()=>{
 const forbidden=()=>assert.fail("inference must not be called");
 const env={AI:{run:forbidden},CHAOS_LOCAL:{fetch:forbidden},CHAOS_LOCAL_BACKUP:{fetch:forbidden}};
 for(const [q,id] of [["research: Sydney","sydney-roose-transcript"],["study reference: double slit","electron-double-slit"],["research: ai-rag","ai-rag"]]){
  const r=await standaloneChaosReply(env,q);assert.equal(r.route,"reference");assert.equal(r.neuralGeneration,false);assert.equal(r.externalInference,false);assert.ok(r.evidence.some(x=>x.id===id));assert.match(r.answer,/https:\/\//);
 }
 const miss=await standaloneChaosReply(env,"research: nonexistentxyz");assert.equal(miss.status,"not-found");assert.deepEqual(miss.evidence,[]);
 const military=await standaloneChaosReply(env,"research: military history");assert.equal(military.status,"not-found");
});
test("Core 011 pinning and no external inference",async()=>{
 const {env,calls}=setup(()=>good("chaos-core-011",pin,token),()=>assert.fail("unexpected standby"));env.CHAOS_LOCAL_MODEL="chaos-core-011";
 const r=await standaloneChaosReply(env,"hi");assert.equal(r.method,"chaos-core-011");assert.equal(r.externalInference,false);assert.equal(calls.length,1);
 env.CHAOS_LOCAL={fetch:()=>good("chaos-core-010",pin,token)};await assert.rejects(standaloneChaosReply(env,"hi"),/Invalid standalone/);
});

test("Core 012 remains an explicitly pinned experimental route",async()=>{
 const {env,calls}=setup(()=>good("chaos-core-012",pin,token),()=>assert.fail("unexpected standby"));env.CHAOS_LOCAL_MODEL="chaos-core-012";
 const r=await standaloneChaosReply(env,"hi");assert.equal(r.method,"chaos-core-012");assert.equal(r.experimental,true);assert.equal(r.externalInference,false);assert.equal(calls.length,1);
});

test("Core 013 longer prompts require compatible configured routes",async()=>{
 const {env,calls}=setup(()=>good("chaos-core-013",pin,token),()=>good("chaos-core-013",backupPin,backupToken));
 env.CHAOS_LOCAL_MODEL="chaos-core-013";env.CHAOS_LOCAL_BACKUP_MODEL="chaos-core-013";
 const long="é".repeat(448);assert.equal((await standaloneChaosReply(env,long)).method,"chaos-core-013");
 assert.equal(calls[0][1].prompt,long);
 await assert.rejects(standaloneChaosReply(env,long+"é"),/896 UTF-8/);
 env.CHAOS_LOCAL_BACKUP_MODEL="chaos-core-012";
 await assert.rejects(standaloneChaosReply(env,long),/140 UTF-8/);
 assert.equal(calls.length,1);
});

test("native reasoning is explicit local computation even during inference outage",async()=>{
 const env={AI:{run(){assert.fail("external inference forbidden");}},CHAOS_LOCAL:{fetch(){assert.fail("neural inference not required");}}};
 const r=await standaloneChaosReply(env,"next number in sequence: 3, 6, 9");assert.equal(r.answer,"12");assert.equal(r.route,"native-reasoning");assert.equal(r.neuralGeneration,false);assert.equal(r.externalInference,false);
 assert.equal((await standaloneChaosReply(env,"reason: not json")).status,"invalid-input");
});
