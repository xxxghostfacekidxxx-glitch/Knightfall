import test from "node:test";
import assert from "node:assert/strict";
import {dispatchApprovedCandidate} from "./chaos-integration-dispatch.mjs";

test("approved backend research candidates dispatch the exact reviewed payload up to 16 KB",async()=>{
 const candidate="x".repeat(9000),row={status:"approved",path:"backend/src/order66-ingest.mjs",source_sha:"a".repeat(40),candidate};
 let request;
 const result=await dispatchApprovedCandidate({CHAOS_INTEGRATION_TOKEN:"fixture-token"},row,{fetcher:async(url,options)=>{request={url,options};return{ok:true};}});
 assert.equal(result.status,"dispatch_accepted");
 assert.equal(request.url,"https://api.github.com/repos/xxxghostfacekidxxx-glitch/Knightfall/actions/workflows/miss-chaos-approved-integration.yml/dispatches");
 const body=JSON.parse(request.options.body);
 assert.equal(body.ref,"main");
 assert.equal(body.inputs.path,row.path);
 assert.equal(body.inputs.base_sha,row.source_sha);
 assert.equal(body.inputs.confirmation,"APPLY TO MAIN");
 assert.equal(Buffer.from(body.inputs.candidate_base64,"base64").toString("utf8"),candidate);
 assert.match(body.inputs.candidate_sha256,/^[a-f0-9]{64}$/);
});
test("pending, unallowlisted and oversized candidates never dispatch",async()=>{
 let calls=0;const fetcher=async()=>{calls++;return{ok:true};};
 const base={status:"approved",path:"backend/src/order66-ingest.mjs",source_sha:"a".repeat(40),candidate:"safe"};
 await assert.rejects(dispatchApprovedCandidate({CHAOS_INTEGRATION_TOKEN:"fixture"}, {...base,status:"pending"},{fetcher}),/Approved candidate/);
 await assert.rejects(dispatchApprovedCandidate({CHAOS_INTEGRATION_TOKEN:"fixture"}, {...base,path:"backend/src/index.js"},{fetcher}),/Approved candidate/);
 await assert.rejects(dispatchApprovedCandidate({CHAOS_INTEGRATION_TOKEN:"fixture"}, {...base,candidate:"x".repeat(16001)},{fetcher}),/16 KB/);
 assert.equal(calls,0);
});
