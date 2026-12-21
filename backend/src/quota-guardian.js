import {canAccessEyeOfHorus} from "./staff-capabilities.js";
import { readWorkerTraffic, readD1Traffic, readKvTraffic, d1BackgroundPolicy, workerBackgroundPolicy } from "./quota-telemetry.js";
// Read-only resource guardian. Never exposes provider credentials or claims live usage
// without a Cloudflare analytics integration.
export const FREE_TIER_BUDGETS = Object.freeze({
  worker_requests_daily: 100000,
  kv_reads_daily: 100000,
  kv_writes_daily: 1000,
  kv_deletes_daily: 1000,
  kv_lists_daily: 1000,
  d1_rows_read_daily: 5000000,
  d1_rows_written_daily: 100000,
  workers_ai_neurons_daily: 10000,
  queues_operations_daily: 10000
});

export function quotaStatus(usage, limit) {
  if (!Number.isFinite(usage) || usage < 0 || !Number.isFinite(limit) || limit <= 0) return "unknown";
  const fraction = usage / limit;
  return fraction >= 1 ? "exhausted" : fraction >= 0.9 ? "critical" : fraction >= 0.75 ? "elevated" : fraction >= 0.5 ? "warning" : "healthy";
}

function kvBudget(traffic, field, limit) {
  if (!traffic?.available || typeof traffic[field] !== "number" || !Number.isFinite(traffic[field]) || traffic[field] < 0)
    return { status: "unknown", reference_limit: limit, thresholds_percent: [50, 75, 90], sampled: true };
  return { used_estimate: traffic[field], reference_limit: limit, status: quotaStatus(traffic[field], limit), thresholds_percent: [50, 75, 90], sampled: true };
}

export async function handleQuotaGuardian(request, env, url, { requireUser, json, origin }) {
  if (url.pathname !== "/api/admin/quota-guardian") return null;
  if (request.method !== "GET") return json({ error: "Method not allowed." }, 405, origin);
  const user = await requireUser(request, env);
  // Lord Vader alone. Inquisitor, admins and staff cannot inspect private infrastructure diagnostics.
  if (!canAccessEyeOfHorus(user)) return json({ error: "Forbidden." }, 403, origin);
  const rows = await env.DB.prepare("SELECT COUNT(*) AS total, SUM(CASE WHEN reset_at <= ? THEN 1 ELSE 0 END) AS expired FROM request_rate_limits").bind(Date.now()).first().catch(()=>null);
  const [workerTraffic,d1Traffic,kvTraffic] = await Promise.all([readWorkerTraffic(env),readD1Traffic(env),readKvTraffic(env)]);
  const workerRequestBudget = workerTraffic.available
    ? {
        used: workerTraffic.requests,
        reference_limit: FREE_TIER_BUDGETS.worker_requests_daily,
        status: quotaStatus(workerTraffic.requests, FREE_TIER_BUDGETS.worker_requests_daily),
        thresholds_percent: [50, 75, 90]
      }
    : { status: "unknown", thresholds_percent: [50, 75, 90] };
  return json({
    ok: true,
    worker_traffic: workerTraffic,
    worker_request_budget: workerRequestBudget,
    kv_traffic: kvTraffic,
    kv_budgets: {
      reads: kvBudget(kvTraffic,"reads",FREE_TIER_BUDGETS.kv_reads_daily),
      writes: kvBudget(kvTraffic,"writes",FREE_TIER_BUDGETS.kv_writes_daily),
      deletes: kvBudget(kvTraffic,"deletes",FREE_TIER_BUDGETS.kv_deletes_daily),
      lists: kvBudget(kvTraffic,"lists",FREE_TIER_BUDGETS.kv_lists_daily)
    },
    kv_usage_available: kvTraffic.available,
    collected_at: new Date().toISOString(),
    d1_traffic: d1Traffic,
    d1_background_policy: d1BackgroundPolicy(d1Traffic,Boolean(env.CLOUDFLARE_ACCOUNT_ID)),
    worker_background_policy: workerBackgroundPolicy(workerTraffic,Boolean(env.CLOUDFLARE_ACCOUNT_ID)),
    worker_usage_available: workerTraffic.available,
    provider_usage_available: d1Traffic.available && workerTraffic.available,
    provider_usage_note: d1Traffic.available && workerTraffic.available
      ? "Account-wide D1 and Worker analytics may be delayed; KV totals are adaptive-sampled estimates, not exact billable counters."
      : "One or more Cloudflare analytics feeds are unavailable. Background guards preserve a 50% reserve when account scope is configured.",
    free_tier_reference: FREE_TIER_BUDGETS,
    local_diagnostics: {
      rate_limit_counter_rows: rows?Number(rows.total||0):null,
      expired_rate_limit_counter_rows: rows?Number(rows.expired||0):null,
      rate_limit_storage: "D1",
      rate_limit_cleanup_batch_size: 500
    },
    configured_services: {
      d1: Boolean(env.DB),
      kv: Boolean(env.SESSIONS),
      ai: Boolean(env.AI),
      native_message_rate_limiter: Boolean(env.MESSAGE_RATE_LIMITER),
      message_live: Boolean(env.MESSAGE_LIVE),
      imp_inferno_rooms: Boolean(env.IMP_INFERNO_ROOMS),
      public_assets: Boolean(env.PUBLIC_ASSETS),
      profile_media: Boolean(env.PROFILE_MEDIA),
      message_attachments: Boolean(env.MESSAGE_ATTACHMENTS),
      creator_media: Boolean(env.CREATOR_MEDIA)
    }
  }, 200, origin);
}
