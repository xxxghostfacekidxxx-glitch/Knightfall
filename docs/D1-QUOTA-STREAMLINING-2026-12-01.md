# D1 quota protection — December 1, 2026
Cloudflare rejected the pantry migration with D1 daily row-read quota error 7500. No paid upgrade, account splitting or data deletion is authorized or performed. Cloudflare daily quota is account-wide and resets at midnight UTC.

## Committed
- Remove duplicate pantry import/route/section and load its script before the initial Sanctuary render.
- Shared page-local GET broker for seven pet clients; one concurrent request per endpoint, 1.5-second private response reuse, 5-minute static catalog reuse, mutation invalidation, clear on pagehide. No shared CDN/session cache for account data.
- Arena, passport and pantry defer loading until near viewport; bulk care emits one refresh event. Existing care and inventory transactions remain authoritative.
- Full support report once per hour instead of 20 minutes, with the learning checkpoint status read deferred until a report is due. Research rotation itself remains five minutes when budget allows.
- Account-wide D1 GraphQL telemetry via existing server credentials, five-minute per-isolate cache and UTC day separation. Known 50% row-read OR row-write usage stops new optional knowledge collection, including runner preflight and ingestion, reserving headroom for user-facing functions. Unknown telemetry is reported honestly; this is a soft guard, not a hard cap. No changes to member authentication or role checks. New AI research references are stored in the Osiris-only Mind of Madness archive.

## Remaining
Verify deployment and measured D1 analytics; use D1 query insights to rank expensive SQL, then tune indexes and catalog counts. Pantry migration remains blocked until D1 accepts it; do not mark live until verified. Run committed regression tests and authenticated browser testing. Check any unrelated workflow failures separately. No guaranteed savings until live measured comparison.

## December 7 implementation and verification
- Production history confirms actual D1 overruns: December 1 reached 5,802,962 rows read and 100,971 rows written; December 5 reached 5,094,637 rows read. December 6 used 4,223,632 rows read.
- Background research now stops at 50% of either the daily D1 read/write allowance or the account-wide Workers request allowance. The Worker request guard uses account-wide analytics, not one script's traffic.
- Added `chaos_coding_peer_history_recent_idx` and bounded the coding-history lookup to the newest ten receipts per learner. A production before/after sample fell from 15,627 rows read to 1,595.
- Replaced repeated candidate/tool full-table counts with the trigger-maintained `chaos_knowledge_counts` row; its stored totals were verified against actual table counts.
- Replaced the remaining peer-history count scan in the knowledge-status path with the verified counter plus the 600-row coding-practice table.
- Removed the duplicate daily research invocation; the GitHub fallback now runs hourly and the approved integration queue checks every 30 minutes. The API deployment workflow deploys once after its test gate.
- Cloudflare Workers rejected `redirect: "error"` under the project's current compatibility date. Research source fetches now use manual redirects with HTTPS and trusted-host allowlists; the separate arXiv feed received the same fix.
- Post-fix research slots completed all five assignments without transport TypeErrors. Unique discoveries were still zero in the first two verified slots; returned-versus-duplicate counts are now logged for diagnosis. The first post-fix hourly arXiv refresh remains pending.
- The index build was a one-time write cost. No paid Cloudflare tier change was made.
