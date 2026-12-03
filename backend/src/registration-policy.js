import { canSendVerification } from "./email-signup.js";
import { databaseRateLimit } from "./database-rate-limit.js";

const publicHosts = new Set(["api.ash-fall.com"]);
const publicOrigins = new Set(["https://ash-fall.com", "https://www.ash-fall.com"]);

export function registrationMode(env, request, now = Date.now()) {
  if (!canSendVerification(env)) return "unavailable";
  if (env.TURNSTILE_SITE_KEY && env.TURNSTILE_SECRET_KEY) return "turnstile";
  // A partial install is a configuration error, never a reason to use the alternate mode.
  if (env.TURNSTILE_SITE_KEY || env.TURNSTILE_SECRET_KEY) return "unavailable";
  const until = Date.parse(env.EMAIL_REGISTRATION_FALLBACK_UNTIL ?? "");
  if (!Number.isFinite(until) || until <= now || !publicHosts.has(new URL(request.url).hostname)) {
    return "unavailable";
  }
  return "email_only";
}

export function allowsEmailOnlyRequest(request) {
  return publicOrigins.has(request.headers.get("Origin")) &&
    Boolean(request.headers.get("CF-Connecting-IP")?.trim());
}

export async function reserveEmailOnlyCapacity(db, clientIp) {
  return Boolean(clientIp) &&
    await databaseRateLimit(db, "rate:signup-continuity:ip:" + clientIp, 2, 900) &&
    await databaseRateLimit(db, "rate:signup-continuity:hour", 30, 3600) &&
    await databaseRateLimit(db, "rate:signup-continuity:day", 100, 86400);
}
