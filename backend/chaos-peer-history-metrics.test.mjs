import test from "node:test";
import assert from "node:assert/strict";
import {readPeerCourseMetrics} from "./src/peer-history-metrics.mjs";

test("peer course metrics coalesce and cache indexed aggregate reads", async () => {
  let calls=0;
  const db={prepare(sql){return {bind(course){return {async first(){calls++;assert.match(sql,/chaos_knowledge_peer_course_metrics/);assert.equal(course,"course-a");return {exchanges:12,learners:4,teachers:5,passed:80};}};}};}};
  const [a,b]=await Promise.all([readPeerCourseMetrics(db,"course-a"),readPeerCourseMetrics(db,"course-a")]);
  assert.deepEqual(a,{exchanges:12,learners:4,teachers:5,passed:80});
  assert.deepEqual(b,a);
  assert.equal(calls,1);
  assert.deepEqual(await readPeerCourseMetrics(db,"course-a"),a);
  assert.equal(calls,1);
});

test("peer course metrics use legacy aggregate only while migration is absent", async () => {
  const calls=[];
  const db={prepare(sql){return {bind(){return {async first(){calls.push(sql);if(sql.includes("peer_course_metrics"))throw new Error("no such table: chaos_knowledge_peer_course_metrics");return {exchanges:3,learners:2,teachers:2,passed:21};}};}};}};
  assert.deepEqual(await readPeerCourseMetrics(db,"course-b"),{exchanges:3,learners:2,teachers:2,passed:21});
  assert.equal(calls.length,2);
  assert.match(calls[1],/FROM chaos_coding_peer_history/);
});

test("peer course metrics do not retry expensive scans after quota or transient errors", async () => {
  let calls=0;
  const db={prepare(sql){return {bind(){return {async first(){calls++;throw new Error("D1 daily row read quota exceeded");}};}};}};
  await assert.rejects(readPeerCourseMetrics(db,"course-c"),/quota exceeded/);
  assert.equal(calls,1);
});
