const encoder = new TextEncoder();
const hex = bytes => [...new Uint8Array(bytes)].map(value => value.toString(16).padStart(2,"0")).join("");
async function digest(value) {
  return hex(await crypto.subtle.digest("SHA-256", encoder.encode(value)));
}
function bounded(value, max) { return String(value || "").slice(0, max); }

export async function recordSecurityEvent(env, request, {
  eventType, outcome, actorId = null, details = {}
}) {
  try {
    const createdAt = new Date().toISOString();
    const path = bounded(new URL(request.url).pathname, 240);
    const sourceIp = bounded(request.headers.get("CF-Connecting-IP"), 64) || null;
    const userAgent = bounded(request.headers.get("User-Agent"), 384) || null;
    const cfRay = bounded(request.headers.get("CF-Ray"), 96) || null;
    const edgeCountry = bounded(request.headers.get("CF-IPCountry"), 2).toUpperCase() || null;
    const connection = {
      http_method: bounded(request.method, 12),
      ip_country_hint: edgeCountry,
      cloudflare_ray_id: cfRay
    };
    const safeDetails = JSON.stringify({
      ...(details && typeof details === "object" && !Array.isArray(details) ? details : {}),
      connection
    }).slice(0, 1500);
    const canonical = JSON.stringify({
      event_type: bounded(eventType, 80), outcome: bounded(outcome, 40),
      actor_id: actorId == null ? null : Number(actorId), source_ip: sourceIp,
      user_agent: userAgent, request_path: path, details: safeDetails, created_at: createdAt
    });
    const eventHash = await digest(canonical);
    await env.DB.prepare(
      "INSERT INTO security_events (event_type,outcome,actor_id,source_ip,user_agent,request_path,details,event_hash,created_at) VALUES (?,?,?,?,?,?,?,?,?)"
    ).bind(
      bounded(eventType, 80), bounded(outcome, 40),
      actorId != null && Number.isSafeInteger(Number(actorId)) ? Number(actorId) : null,
      sourceIp, userAgent, path, safeDetails, eventHash, createdAt
    ).run();
  } catch (error) {
    console.error("security_event_write_failed", String(error));
  }
}

export async function listSecurityEvents(env, limit = 50) {
  const boundedLimit = Math.max(1, Math.min(100, Math.trunc(Number(limit) || 50)));
  const rows = await env.DB.prepare(
    "SELECT id,event_type,outcome,actor_id,source_ip,user_agent,request_path,details,event_hash,created_at FROM security_events ORDER BY id DESC LIMIT ?"
  ).bind(boundedLimit).all();
  return rows.results || [];
}
