import test from "node:test";
import assert from "node:assert/strict";
import {webcrypto} from "node:crypto";
import {mindFileKey,handleMindFile,MAX_MIND_FILE} from "./mind-local-files.mjs";
globalThis.crypto??=webcrypto;
const reply=(body,status=200)=>Response.json(body,{status});
const endpoint="https://api.ash-fall.com/api/god/eye/tools/mind-file/research/sydney";
const owner={id:7};
const request=(body,origin="https://ash-fall.com")=>new Request(endpoint,{method:"POST",headers:{origin,"content-type":"application/pdf"},body});
function vault(){const values=new Map();return {values,async put(key,value,options){if(values.has(key)&&options.onlyIf?.etagDoesNotMatch==="*")return null;values.set(key,{body:value,options});return {};},async get(key){return values.get(key)||null;}};}
test("owner and record namespaces isolate original files",()=>{assert.notEqual(mindFileKey(1,"research","same"),mindFileKey(2,"research","same"));assert.notEqual(mindFileKey(1,"military-curated","same"),mindFileKey(1,"military-archive","same"));assert.equal(mindFileKey(1,"research","../outside"),null);assert.equal(mindFileKey(1,"unknown","same"),null);});
test("private originals require allowed origin and PDF signature",async()=>{const env={VAULT:vault()};assert.equal((await handleMindFile(request("%PDF-test","https://untrusted.example"),env,owner,"research","sydney",reply)).status,403);assert.equal((await handleMindFile(request("not pdf"),env,owner,"research","sydney",reply)).status,400);assert.equal(env.VAULT.values.size,0);assert.equal((await handleMindFile(new Request(endpoint,{method:"POST",headers:{origin:"https://ash-fall.com","content-type":"application/pdf","content-length":String(MAX_MIND_FILE+1)},body:"%PDF-test"}),env,owner,"research","sydney",reply)).status,413);});
test("save, hash, retrieve, no silent overwrite or cross-owner access",async()=>{const env={VAULT:vault()},body="%PDF-test";const stored=await handleMindFile(request(body),env,owner,"research","sydney",reply);assert.equal(stored.status,200);assert.match((await stored.json()).sha256,/^[a-f0-9]{64}$/);assert.equal((await handleMindFile(request(body),env,owner,"research","sydney",reply)).status,409);const got=await handleMindFile(new Request(endpoint),env,owner,"research","sydney",reply);assert.equal(await got.text(),body);assert.equal(got.headers.get("cache-control"),"private, no-store");assert.equal((await handleMindFile(new Request(endpoint),env,{id:8},"research","sydney",reply)).status,404);});
