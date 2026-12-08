// Per-isolate single-flight cache for trigger-maintained peer-history aggregates.
const cache = new WeakMap();
export async function readPeerCourseMetrics(db, course) {
  if (!db || typeof db !== "object") throw new Error("D1 database binding required");
  let entries = cache.get(db);
  if (!entries) { entries = new Map(); cache.set(db, entries); }
  const now = Date.now(), hit = entries.get(course);
  if (hit?.value && now < hit.until) return hit.value;
  if (hit?.promise) return hit.promise;
  const promise = db.prepare(
    "SELECT exchanges,learners,teachers,passed FROM chaos_knowledge_peer_course_metrics WHERE course=?"
  ).bind(course).first().catch(async error => {
    // Keep older deployments functional until the separately approved migration is applied.
    if (!/no such table/i.test(String(error?.message || error))) throw error;
    const legacy = await db.prepare(
      "SELECT COUNT(*) AS exchanges,COUNT(DISTINCT learner_key) AS learners," +
      "COUNT(DISTINCT teacher_key) AS teachers," +
      "COALESCE(SUM(CAST(json_extract(receipt_json,'$.passed') AS INTEGER)),0) AS passed " +
      "FROM chaos_coding_peer_history WHERE course=?"
    ).bind(course).first();
    if (!legacy) throw error;
    return legacy;
  }).then(row => ({
    exchanges: Number(row?.exchanges || 0),
    learners: Number(row?.learners || 0),
    teachers: Number(row?.teachers || 0),
    passed: Number(row?.passed || 0)
  }));
  entries.set(course, { promise, until: now + 5 * 60 * 1000 });
  try {
    const value = await promise;
    entries.set(course, { value, until: Date.now() + 5 * 60 * 1000 });
    return value;
  } catch (error) {
    entries.delete(course);
    throw error;
  }
}
