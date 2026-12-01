# D1 quota protection — December 1, 2026
Cloudflare rejected the pantry migration with D1 daily row-read quota error 7500. No paid upgrade, account splitting or data deletion is authorized or performed. Cloudflare daily quota is account-wide and resets at midnight UTC.

## Committed
- Remove duplicate pantry import/route/section and load its script before the initial Sanctuary render.
- Shared page-local GET broker for seven pet clients; one concurrent request per endpoint, 1.5-second private response reuse, 5-minute static catalog reuse, mutation invalidation, clear on pagehide. No shared CDN/session cache for account data.
- Arena, passport and pantry defer loading until near viewport; bulk care emits one refresh event. Existing care and inventory transactions remain authoritative.
- Full support report once per hour instead of 20 minutes, with the learning checkpoint status read deferred until a report is due. Research rotation itself remains five minutes when budget allows.
- Account-wide D1 GraphQL telemetry via existing server credentials, five-minute per-isolate cache and UTC day separation. Known 75% row-read OR row-write usage stops new optional knowledge collection, including runner preflight and ingestion, reserving headroom for user-facing functions. Unknown telemetry is reported honestly; this is a soft guard, not a hard cap. No changes to auth, role checks or stored research.

## Remaining
Verify deployment and measured D1 analytics; use D1 query insights to rank expensive SQL, then tune indexes and catalog counts. Pantry migration remains blocked until D1 accepts it; do not mark live until verified. Run committed regression tests and authenticated browser testing. Check any unrelated workflow failures separately. No guaranteed savings until live measured comparison.
