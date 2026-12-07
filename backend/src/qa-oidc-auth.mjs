const ISSUER = "https://token.actions.githubusercontent.com";
const JWKS_URL = ISSUER + "/.well-known/jwks";
const AUDIENCE = "knightfall-qa-audit";
const REPOSITORY = "xxxghostfacekidxxx-glitch/Knightfall";
const REPOSITORY_ID = "1301740258";
const REPOSITORY_OWNER_ID = "252952996";
const SUBJECTS = new Set([
  "repo:" + REPOSITORY + ":ref:refs/heads/main",
  "repo:xxxghostfacekidxxx-glitch@252952996/Knightfall@1301740258:ref:refs/heads/main"
]);
const ALLOWED_WORKFLOWS = new Set([
  REPOSITORY + "/.github/workflows/authorization-audit.yml@refs/heads/main",
  REPOSITORY + "/.github/workflows/ownership-audit.yml@refs/heads/main",
  REPOSITORY + "/.github/workflows/identity-qa.yml@refs/heads/main"
]);
let cachedKeys = null;
let cachedUntil = 0;

function decodeBase64Url(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
  return Uint8Array.from(atob(padded), character => character.charCodeAt(0));
}
function decodeJson(value) {
  return JSON.parse(new TextDecoder().decode(decodeBase64Url(value)));
}
async function signingKeys(fetchImpl, now) {
  if (cachedKeys && cachedUntil > now) return cachedKeys;
  const response = await fetchImpl(JWKS_URL, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error("GitHub signing keys unavailable.");
  const body = await response.json();
  if (!Array.isArray(body.keys)) throw new Error("Invalid GitHub signing key set.");
  cachedKeys = body.keys;
  cachedUntil = now + 5 * 60 * 1000;
  return cachedKeys;
}
export async function verifyGitHubActionsQaToken(token, options = {}) {
  const fetchImpl = options.fetchImpl || fetch;
  const now = options.now ?? Date.now();
  if (typeof token !== "string" || token.length < 100 || token.length > 12000) throw new Error("Invalid workload identity token.");
  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("Invalid workload identity token.");
  const header = decodeJson(parts[0]);
  const claims = decodeJson(parts[1]);
  if (header.alg !== "RS256" || typeof header.kid !== "string") throw new Error("Unsupported workload identity signature.");
  const keys = await signingKeys(fetchImpl, now);
  const jwk = keys.find(key => key.kid === header.kid && key.kty === "RSA" && key.use === "sig");
  if (!jwk) throw new Error("Unknown GitHub signing key.");
  const publicKey = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const valid = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", publicKey, decodeBase64Url(parts[2]), new TextEncoder().encode(parts[0] + "." + parts[1]));
  if (!valid) throw new Error("Invalid workload identity signature.");
  const nowSeconds = Math.floor(now / 1000);
  const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (claims.iss !== ISSUER || !audiences.includes(AUDIENCE)) throw new Error("Untrusted workload identity issuer or audience.");
  if (claims.repository !== REPOSITORY || claims.repository_id !== REPOSITORY_ID || claims.repository_owner_id !== REPOSITORY_OWNER_ID || !SUBJECTS.has(claims.sub) || claims.ref !== "refs/heads/main" || !ALLOWED_WORKFLOWS.has(claims.workflow_ref)) throw new Error("Workflow is outside the Knightfall QA trust policy.");
  if (!["push", "workflow_dispatch", "schedule", "workflow_run"].includes(claims.event_name)) throw new Error("Untrusted workflow event.");
  if (!Number.isFinite(claims.exp) || claims.exp <= nowSeconds || claims.exp > nowSeconds + 600) throw new Error("Expired or excessively long workload identity token.");
  if (!Number.isFinite(claims.iat) || claims.iat > nowSeconds + 30 || claims.iat < nowSeconds - 600) throw new Error("Invalid workload identity issue time.");
  return claims;
}
