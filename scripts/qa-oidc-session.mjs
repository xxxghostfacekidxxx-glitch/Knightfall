const QA_HOST = "knightfall-api-qa.knightfall-450.workers.dev";
const configuredApi = new URL(process.env.KNIGHTFALL_QA_API_BASE_URL || "https://" + QA_HOST);
if (configuredApi.protocol !== "https:" || configuredApi.hostname !== QA_HOST || configuredApi.pathname !== "/" || configuredApi.search || configuredApi.hash) throw new Error("QA fixture sessions are restricted to the isolated Knightfall QA Worker.");
const API = configuredApi.origin;
let activeOidcToken = null;

export async function getQaFixtureCookies() {
  const requestUrl = process.env.ACTIONS_ID_TOKEN_REQUEST_URL;
  const requestToken = process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN;
  if (!requestUrl || !requestToken) throw new Error("GitHub Actions OIDC identity is unavailable; enable id-token: write for this job.");
  const oidcUrl = new URL(requestUrl);
  oidcUrl.searchParams.set("audience", "knightfall-qa-audit");
  const oidcResponse = await fetch(oidcUrl, {
    headers: { Authorization: "Bearer " + requestToken, accept: "application/json" },
    redirect: "error",
    signal: AbortSignal.timeout(10000)
  });
  if (!oidcResponse.ok) throw new Error("GitHub OIDC token request failed: HTTP " + oidcResponse.status);
  const oidcBody = await oidcResponse.json();
  if (typeof oidcBody.value !== "string" || !oidcBody.value) throw new Error("GitHub OIDC response did not contain a token.");
  activeOidcToken = oidcBody.value;
  const exchange = await fetch(API + "/api/qa-audit/sessions", {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(15000),
    headers: { Authorization: "Bearer " + oidcBody.value, "content-type": "application/json" },
    body: "{}"
  });
  const body = await exchange.json().catch(() => ({}));
  if (!exchange.ok) throw new Error("QA Worker rejected workload identity: HTTP " + exchange.status + " " + String(body.error || "").slice(0, 160));
  if (!body.sessions || typeof body.sessions !== "object") throw new Error("QA Worker did not issue fixture sessions.");
  const expected = ["rogue_leader", "ghost_squadron", "shadow_runner", "night_stalker", "shadow_command"];
  for (const username of expected) if (typeof body.sessions[username] !== "string" || !/^[a-f0-9]{64}$/.test(body.sessions[username])) throw new Error("QA Worker omitted a valid session for " + username + ".");
  return Object.fromEntries(expected.map(username => [username, "knightfall_session=" + body.sessions[username]]));
}


export async function cleanupQaAuditFixtures({thread_id=0,category_id=0,diary_id=0}={}) {
  if (!activeOidcToken) throw new Error("No active GitHub OIDC identity is available for QA cleanup.");
  const response = await fetch(API + "/api/qa-audit/cleanup", {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(15000),
    headers: { Authorization: "Bearer " + activeOidcToken, "content-type": "application/json" },
    body: JSON.stringify({thread_id,category_id,diary_id})
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || body.ok !== true) throw new Error("QA cleanup rejected: HTTP " + response.status + " " + String(body.error || "").slice(0,160));
  return body.cleaned || {};
}
