const fallback = "/profile.html";

export function authDestination(value, origin = "https://ash-fall.com") {
  if (typeof value !== "string" || !value.trim()) return fallback;
  let target;
  try {
    target = new URL(value, origin);
  } catch {
    return fallback;
  }

  if (target.origin !== origin || target.username || target.password) return fallback;
  if (/^\/\/|%2f|%5c/i.test(target.pathname)) return fallback;

  const route = target.pathname.replace(/\/$/, "").replace(/\.html$/, "");
  if (route === "/auth") return fallback;
  // The former public landing pages are retired. Any legacy request to a
  // homepage route now resolves to the signed-in member's own profile.
  if (!route || ["/index", "/homepage", "/welcome"].includes(route)) {
    target.pathname = fallback;
    target.hash = "";
    for (const key of ["next", "mode", "oauth_error"]) target.searchParams.delete(key);
  }
  return target.pathname + target.search + target.hash;
}
