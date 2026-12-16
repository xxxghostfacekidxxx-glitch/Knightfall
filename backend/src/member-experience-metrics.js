// Privacy-preserving, aggregate member return signals. No per-account rows leave D1.
const ROUTE = "/api/admin/member-experience-metrics";
const MIN_GROUP_SIZE = 5;

const SQL = Object.freeze({
  overview: `SELECT
    COALESCE(SUM(CASE WHEN datetime(created_at)>=datetime('now','-30 days') THEN 1 ELSE 0 END),0) AS registrations_30d,
    COALESCE(SUM(CASE WHEN status='active' AND datetime(last_seen_at)>=datetime('now','-7 days') THEN 1 ELSE 0 END),0) AS members_seen_7d,
    COALESCE(SUM(CASE WHEN status='active' AND datetime(last_seen_at)>=datetime('now','-30 days') THEN 1 ELSE 0 END),0) AS members_seen_30d
    FROM users WHERE role='member'`,
  contributors: `SELECT COUNT(DISTINCT activity.user_id) AS members
    FROM (
      SELECT sa.user_id FROM social_activity sa
        WHERE sa.visibility='public' AND sa.deleted_at IS NULL
          AND datetime(sa.created_at)>=datetime('now','-7 days')
      UNION
      SELECT t.user_id FROM threads t
        WHERE t.deleted_at IS NULL AND datetime(t.created_at)>=datetime('now','-7 days')
      UNION
      SELECT p.user_id FROM posts p JOIN threads t ON t.id=p.thread_id
        WHERE p.deleted_at IS NULL AND t.deleted_at IS NULL
          AND datetime(p.created_at)>=datetime('now','-7 days')
    ) activity
    JOIN users u ON u.id=activity.user_id
    WHERE u.role='member' AND u.status='active'`,
  connections: `SELECT COUNT(*) AS n FROM friend_requests fr
    JOIN users requester ON requester.id=fr.requester_id
    JOIN users addressee ON addressee.id=fr.addressee_id
    WHERE fr.status='accepted'
      AND requester.role='member' AND requester.status='active'
      AND addressee.role='member' AND addressee.status='active'
      AND datetime(fr.updated_at)>=datetime('now','-7 days')`,
  groupJoins: `SELECT COUNT(*) AS n FROM social_group_members gm
    JOIN social_groups g ON g.id=gm.group_id
    JOIN users u ON u.id=gm.user_id
    WHERE gm.status='active' AND g.status='active'
      AND u.role='member' AND u.status='active'
      AND datetime(gm.joined_at)>=datetime('now','-7 days')`,
  returns: `SELECT
    COALESCE(SUM(CASE WHEN datetime(created_at)<=datetime('now','-7 days') THEN 1 ELSE 0 END),0) AS eligible_7d,
    COALESCE(SUM(CASE WHEN datetime(created_at)<=datetime('now','-7 days')
      AND status='active' AND last_seen_at IS NOT NULL
      AND datetime(last_seen_at)>=datetime(created_at,'+7 days') THEN 1 ELSE 0 END),0) AS returned_7d_plus,
    COALESCE(SUM(CASE WHEN datetime(created_at)<=datetime('now','-30 days') THEN 1 ELSE 0 END),0) AS eligible_30d,
    COALESCE(SUM(CASE WHEN datetime(created_at)<=datetime('now','-30 days')
      AND status='active' AND last_seen_at IS NOT NULL
      AND datetime(last_seen_at)>=datetime(created_at,'+30 days') THEN 1 ELSE 0 END),0) AS returned_30d_plus
    FROM users WHERE role='member'`,
  cohorts: `SELECT
    date(created_at,'weekday 0','-6 days') AS cohort_week,
    COALESCE(SUM(CASE WHEN datetime(created_at)<=datetime('now','-7 days') THEN 1 ELSE 0 END),0) AS eligible_7d,
    COALESCE(SUM(CASE WHEN datetime(created_at)<=datetime('now','-7 days')
      AND status='active' AND last_seen_at IS NOT NULL
      AND datetime(last_seen_at)>=datetime(created_at,'+7 days') THEN 1 ELSE 0 END),0) AS returned_7d_plus,
    COALESCE(SUM(CASE WHEN datetime(created_at)<=datetime('now','-30 days') THEN 1 ELSE 0 END),0) AS eligible_30d,
    COALESCE(SUM(CASE WHEN datetime(created_at)<=datetime('now','-30 days')
      AND status='active' AND last_seen_at IS NOT NULL
      AND datetime(last_seen_at)>=datetime(created_at,'+30 days') THEN 1 ELSE 0 END),0) AS returned_30d_plus
    FROM users
    WHERE role='member' AND datetime(created_at)>=datetime('now','-180 days')
    GROUP BY cohort_week ORDER BY cohort_week DESC LIMIT 26`
});

const count = value => {
  const n = Number(value);
  return Number.isSafeInteger(n) && n >= 0 ? n : null;
};
const suppress = value => {
  const n = count(value);
  return n !== null && n < MIN_GROUP_SIZE ? null : n;
};
export function retentionBucket(eligibleValue, returnedValue) {
  const eligible = count(eligibleValue), returned = count(returnedValue);
  const safeReturned = eligible === null || returned === null ? null : Math.min(returned, eligible);
  const safeNotReturned = safeReturned === null || eligible === null ? null : eligible - safeReturned;
  if (eligible === null || safeReturned === null || eligible < MIN_GROUP_SIZE
      || safeReturned < MIN_GROUP_SIZE || safeNotReturned < MIN_GROUP_SIZE) {
    return { eligible: null, returned: null, rate_percent: null, suppressed: true };
  }
  return {
    eligible,
    returned: safeReturned,
    rate_percent: Math.round((safeReturned / eligible) * 1000) / 10,
    suppressed: false
  };
}
function publicCount(value) {
  const n = suppress(value);
  return { value: n, suppressed: n === null };
}

export async function handleMemberExperienceMetrics(request, env, url, {requireUser, json, origin, rateLimit, audit}) {
  if (url.pathname !== ROUTE) return null;
  const respond = (data, status = 200) => json(data, status, origin, {"cache-control":"private, no-store"});
  const viewer = await requireUser(request, env);
  if (!viewer) return respond({error:"Sign in to view member experience metrics."}, 401);
  if (!["admin","god"].includes(String(viewer.role || "").toLowerCase())) {
    return respond({error:"Administrator access required."}, 403);
  }
  if (request.method !== "GET") return respond({error:"Method not allowed."}, 405);
  if (!env?.DB) return respond({error:"Member experience metrics are unavailable."}, 503);
  if (rateLimit && !await rateLimit(env, request, "admin-member-experience-metrics", 30, 60, viewer.id)) {
    return respond({error:"Metrics refresh limit reached. Try again shortly."}, 429);
  }
  try {
    const [overviewRow, contributorRow, connectionRow, groupRow, returnRow, cohortRows] = await Promise.all([
      env.DB.prepare(SQL.overview).first(),
      env.DB.prepare(SQL.contributors).first(),
      env.DB.prepare(SQL.connections).first(),
      env.DB.prepare(SQL.groupJoins).first(),
      env.DB.prepare(SQL.returns).first(),
      env.DB.prepare(SQL.cohorts).all()
    ]);
    if (![overviewRow, contributorRow, connectionRow, groupRow, returnRow, cohortRows].every(Boolean)) {
      throw new Error("Missing aggregate result");
    }
    const overview = {
      registrations_30d: publicCount(overviewRow.registrations_30d),
      members_seen_7d: publicCount(overviewRow.members_seen_7d),
      members_seen_30d: publicCount(overviewRow.members_seen_30d),
      public_community_contributors_7d: publicCount(contributorRow.members),
      accepted_friend_connections_7d: publicCount(connectionRow.n),
      active_group_joins_7d: publicCount(groupRow.n)
    };
    const retention = {
      seven_plus_day_return: retentionBucket(returnRow.eligible_7d, returnRow.returned_7d_plus),
      thirty_plus_day_return: retentionBucket(returnRow.eligible_30d, returnRow.returned_30d_plus)
    };
    const cohorts = (cohortRows.results || []).map(row => ({
      cohort_week: String(row.cohort_week || ""),
      seven_plus_day_return: retentionBucket(row.eligible_7d, row.returned_7d_plus),
      thirty_plus_day_return: retentionBucket(row.eligible_30d, row.returned_30d_plus)
    })).filter(row => row.cohort_week && (!row.seven_plus_day_return.suppressed || !row.thirty_plus_day_return.suppressed));
    if (audit) await audit(env, viewer, "member_experience.metrics.read", "member_experience_metrics", null, {cohort_buckets:cohorts.length});
    return respond({
      generated_at:new Date().toISOString(),
      source:"Aggregate counts from existing Knightfall D1 account, social and forum records",
      minimum_group_size:MIN_GROUP_SIZE,
      overview,
      retention,
      cohorts,
      interpretation:{
        seven_plus_day_return:"Among member accounts at least 7 days old, the share with an active account and a recorded last-seen check-in at least 7 days after signup.",
        thirty_plus_day_return:"Among member accounts at least 30 days old, the share with an active account and a recorded last-seen check-in at least 30 days after signup.",
        caveats:[
          "These are coarse return signals, not exact day-7/day-30 event-based retention. last_seen_at stores only the latest activity ping, not a full visit history.",
          "Members registered in the newest 7 or 30 days are excluded from the respective eligible denominator.",
          "Small groups below the privacy threshold are suppressed. No usernames, account IDs, messages, post text or profile fields are returned.",
          "Current active-account status is required for a return signal; suspended or banned accounts remain in cohort denominators but do not count as returned."
        ]
      }
    });
  } catch (error) {
    console.error("admin_member_experience_metrics_failed", error?.message || "query error");
    return respond({error:"Member experience metrics are unavailable. No figures were substituted."}, 503);
  }
}

export const memberExperienceMetricSql = SQL;
