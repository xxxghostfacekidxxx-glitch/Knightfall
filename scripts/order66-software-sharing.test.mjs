import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {shareSoftwareReferences,agentSoftwareReferences,SHARE_SQL,MARK_SQL,LEGACY_SHARE_SQL} from "../backend/src/order66-software-sharing.mjs";

test("new broadcasts use the partial pending index and atomically mark receipts",async()=>{
 const prepared=[];
 const env={DB:{
  prepare(sql){prepared.push(sql);return{sql,bind(...args){this.args=args;return this;},async run(){return{meta:{changes:0}}}}},
  async batch(statements){assert.equal(statements.length,2);assert.deepEqual(statements.map(s=>s.sql),[SHARE_SQL,MARK_SQL]);assert.deepEqual(statements.map(s=>s.args),[["now"],["now","now"]]);return[{meta:{changes:6}},{meta:{changes:6}}];}
 }};
 assert.equal(await shareSoftwareReferences(env,"now"),6);
 assert.ok(prepared.includes("SELECT software_broadcasted_at FROM chaos_knowledge_tools LIMIT 0"));
 assert.match(SHARE_SQL,/software_broadcasted_at IS NULL/);
 assert.match(SHARE_SQL,/LIMIT 12/);
 assert.match(SHARE_SQL,/k.enabled=1 AND e.paused=0/);
 assert.match(SHARE_SQL,/mc-100/);
 assert.doesNotMatch(SHARE_SQL,/NOT EXISTS/);
});

test("older schemas retain the safe legacy broadcast until the reviewed migration is applied",async()=>{
 const calls=[];
 const env={DB:{prepare(sql){calls.push(sql);if(sql.startsWith("SELECT software_broadcasted_at"))return{async run(){throw Error("no such column")}};return{bind(value){assert.equal(value,"now");return this;},async run(){return{meta:{changes:2}}}}}}};
 assert.equal(await shareSoftwareReferences(env,"now"),2);
 assert.equal(calls[1],LEGACY_SHARE_SQL);
});

test("migration backfills existing receipts and indexes only eligible unbroadcast tools",()=>{
 const sql=readFileSync(new URL("../backend/migrations/20261211_software_broadcast_marker.sql",import.meta.url),"utf8");
 assert.match(sql,/ADD COLUMN software_broadcasted_at TEXT/);
 assert.match(sql,/UPDATE chaos_knowledge_tools\s+SET software_broadcasted_at=/);
 assert.match(sql,/FROM chaos_knowledge_software_broadcasts/);
 assert.match(sql,/WHERE software_broadcasted_at IS NULL\s+AND review_status<>'rejected'/);
 assert.match(sql,/retrieved_at DESC,tool_id ASC/);
});

test("100th agent can retrieve references; rejected records excluded",async()=>{
 let bound;
 const env={DB:{prepare(sql){assert.match(sql,/review_status<>'rejected'/);return{bind(k){bound=k;return this;},async all(){return{results:[]}}}}}};
 await agentSoftwareReferences(env,"mc-100");assert.equal(bound,"mc-100");
 await assert.rejects(agentSoftwareReferences(env,"mc-101"));
});

test("Cloudflare and GitHub research schedulers share the eight-hour cadence",()=>{
 const fleet=readFileSync(new URL("../backend/src/chaos-knowledge-fleet.mjs",import.meta.url),"utf8");
 const wrangler=readFileSync(new URL("../backend/wrangler.jsonc",import.meta.url),"utf8");
 const fallback=readFileSync(new URL("../.github/workflows/order66-research-fallback.yml",import.meta.url),"utf8");
 const ingest=readFileSync(new URL("../backend/src/order66-ingest.mjs",import.meta.url),"utf8");
 assert.match(fleet,/RESEARCH_INTERVAL_SLOTS=96/);
 assert.match(fleet,/KNOWLEDGE_CRON="0 \*\/8 \* \* \*"/);
 assert.match(wrangler,/"0 \*\/8 \* \* \*"/);
 assert.match(wrangler,/"17 3,11,19 \* \* \*"/);
 assert.match(fallback,/cron: '42 \*\/8 \* \* \*'/);
 assert.match(ingest,/reason:"already-accepted"/);
 assert.match(ingest,/reason:"worker-complete"/);
});
