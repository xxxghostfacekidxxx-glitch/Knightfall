import test from "node:test";
import assert from "node:assert/strict";
import {handleMemberExperienceMetrics,retentionBucket,memberExperienceMetricSql} from "./member-experience-metrics.js";

const ROUTE="/api/admin/member-experience-metrics";
const sample={
 overview:{registrations_30d:12,members_seen_7d:9,members_seen_30d:18},
 contributors:{members:8},connections:{n:5},groups:{n:0},
 returns:{eligible_7d:20,returned_7d_plus:11,eligible_30d:12,returned_30d_plus:6},
 cohorts:{results:[
  {cohort_week:"2026-10-05",eligible_7d:10,returned_7d_plus:5,eligible_30d:8,returned_30d_plus:4},
  {cohort_week:"2026-10-12",eligible_7d:4,returned_7d_plus:2,eligible_30d:2,returned_30d_plus:1},
  {cohort_week:"2026-10-19",eligible_7d:7,returned_7d_plus:2,eligible_30d:0,returned_30d_plus:0}
 ]}
};
function setup(user,options={}){
 const calls=[],audits=[],queries=[];
 const db={prepare(sql){
  queries.push(sql);
  const key=Object.keys(memberExperienceMetricSql).find(k=>memberExperienceMetricSql[k]===sql);
  return {
   first:async()=>{calls.push(key);if(options.failAt===key)throw Error("D1 failure");if(key==="groupJoins"&&Number.isInteger(options.groupCount))return {n:options.groupCount};return sample[key==="groupJoins"?"groups":key]||null},
   all:async()=>{calls.push(key);if(options.failAt===key)throw Error("D1 failure");return sample[key]||{results:[]}}
  };
 }};
 const limits=[];
 const helpers={
  requireUser:async()=>user,
  json:(data,status=200,origin,headers)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json",...(headers||{})}}),
  origin:"https://ash-fall.com",
  rateLimit:async(...args)=>{limits.push(args);return !options.limited},
  audit:async(...args)=>{audits.push(args)}
 };
 const call=(method="GET",path=ROUTE)=>handleMemberExperienceMetrics(
  new Request("https://api.ash-fall.com"+path,{method}),{DB:db},new URL("https://api.ash-fall.com"+path),helpers);
 return {call,calls,queries,audits,limits};
}

test("retention buckets calculate only with at least five eligible accounts",()=>{
 assert.deepEqual(retentionBucket(10,5),{eligible:10,returned:5,rate_percent:50,suppressed:false});
 assert.deepEqual(retentionBucket(4,2),{eligible:null,returned:null,rate_percent:null,suppressed:true});
 assert.equal(retentionBucket(10,2).suppressed,true);
 assert.equal(retentionBucket(10,8).suppressed,true);
 assert.equal(retentionBucket(10,0).suppressed,true);
 assert.equal(retentionBucket(10,10).suppressed,true);
 assert.equal(retentionBucket(0,0).suppressed,true);
});

test("summary aggregate cells suppress zero and one-to-four counts",async()=>{
 for(const groupCount of [0,1,4]){
  const x=setup({id:7,role:"admin"},{groupCount});
  const body=await (await x.call()).json();
  assert.deepEqual(body.overview.active_group_joins_7d,{value:null,suppressed:true});
 }
});

test("anonymous, member and moderator sessions cannot query aggregate metrics",async()=>{
 for(const user of [null,{id:4,role:"member"},{id:5,role:"moderator"}]){
  const x=setup(user);
  const response=await x.call();
  assert.ok([401,403].includes(response.status));
  assert.equal(x.calls.length,0);
  assert.equal(x.limits.length,0);
 }
});

test("admin receives aggregate-only metrics with small counts suppressed",async()=>{
 const x=setup({id:7,role:"admin"});
 const response=await x.call();
 assert.equal(response.status,200);
 const body=await response.json();
 assert.equal(body.minimum_group_size,5);
 assert.equal(body.overview.registrations_30d.value,12);
 assert.equal(body.overview.members_seen_7d.value,9);
 assert.equal(body.overview.public_community_contributors_7d.value,8);
 assert.equal(body.overview.accepted_friend_connections_7d.value,5);
 assert.deepEqual(body.overview.active_group_joins_7d,{value:null,suppressed:true});
 assert.equal(body.retention.seven_plus_day_return.rate_percent,55);
 assert.equal(body.retention.thirty_plus_day_return.rate_percent,50);
 assert.equal(body.cohorts.length,1);
 assert.equal(body.cohorts[0].cohort_week,"2026-10-05");
 const objectKeys=value=>value&&typeof value==="object"?Object.keys(value).concat(...Object.values(value).map(objectKeys)):[];
 assert.equal(objectKeys(body).some(key=>/^(username|email|user_id|display_name|id)$/i.test(key)),false);
 assert.equal(x.calls.length,6);
 assert.equal(x.audits.length,1);
 assert.equal(x.audits[0][1].id,7);
});

test("GOD receives same aggregate-only endpoint and all source queries are aggregate-only",async()=>{
 const x=setup({id:7,role:"god",is_lord_vader:1});
 assert.equal((await x.call()).status,200);
 const sql=x.queries.join(" ");
 assert.match(sql,/COUNT\(DISTINCT activity\.user_id\)/);
 assert.match(sql,/last_seen_at/);
 assert.match(sql,/GROUP BY cohort_week/);
 assert.doesNotMatch(sql,/SELECT\s+(?:u\.)?(?:id|username|email)\b/i);
 assert.doesNotMatch(sql,/SELECT\s+\*/i);
});

test("non-GET, unknown paths and rate-limited refreshes do not query D1",async()=>{
 const x=setup({id:7,role:"god",is_lord_vader:1});
 assert.equal((await x.call("POST")).status,405);
 assert.equal(x.calls.length,0);
 assert.equal(await x.call("GET",ROUTE+"-extra"),null);
 const limited=setup({id:7,role:"admin"},{limited:true});
 assert.equal((await limited.call()).status,429);
 assert.equal(limited.calls.length,0);
});

test("database errors fail closed without replacing missing data with zero",async()=>{
 const x=setup({id:7,role:"admin"},{failAt:"cohorts"});
 const response=await x.call();
 assert.equal(response.status,503);
 assert.deepEqual(await response.json(),{error:"Member experience metrics are unavailable. No figures were substituted."});
});

test("connection and group-join counts exclude staff and inactive accounts",()=>{
 assert.match(memberExperienceMetricSql.connections,/requester\.role='member'/);
 assert.match(memberExperienceMetricSql.connections,/addressee\.role='member'/);
 assert.match(memberExperienceMetricSql.connections,/requester\.status='active'/);
 assert.match(memberExperienceMetricSql.connections,/addressee\.status='active'/);
 assert.match(memberExperienceMetricSql.groupJoins,/u\.role='member'/);
 assert.match(memberExperienceMetricSql.groupJoins,/u\.status='active'/);
});

test("cohort query has a fixed 180-day window and no member detail projection",()=>{
 assert.match(memberExperienceMetricSql.cohorts,/datetime\('now','-180 days'\)/);
 assert.match(memberExperienceMetricSql.cohorts,/GROUP BY cohort_week/);
 assert.doesNotMatch(memberExperienceMetricSql.cohorts,/username|email|SELECT\s+\*/i);
});
