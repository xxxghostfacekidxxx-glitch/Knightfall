# Knightfall private Miss Chaos workspaces

## Current production status — December 29, 2026

The public companion and the Lord Vader private assistant are now separate, active experiences:

- **Public Miss Chaos:** Restored in the shared Knightfall navigation and Chaos Collective hub. The public dock is available to signed-in members. Standard conversations and memories remain account-owned in Knightfall's existing API/D1 path.
- **Public API boundary:** The legacy owner-only Cloudflare Access application for `api.ash-fall.com/api/chaos/chat` has been removed so signed-in members can reach the route. The Knightfall API still requires a valid member session, checks the request origin, validates account ownership, and serves Standard only for every Knightfall session; it does not advertise or serve owner, admin or Inquisitor chat modes. Public Standard mode uses legacy account-scoped queries before the additive mode columns exist, uses explicit Standard scoping when both columns exist, and fails closed on a partial migration.
- **Private Lord Vader Miss Chaos:** Remains on the separate `https://miss-chaos.ash-fall.com/` Worker with its own owner-only Cloudflare Access app, second owner JWT check, private D1 database and R2 bucket. The owner-only legacy `/miss-chaos.html` redirect remains protected and points to that private app.
- **Inquisitor boundary:** `/samantha-chaos.html` remains a separate project command desk. The public dock is not injected there, and it does not load Lord Vader's private conversations or memory.
- **Styling:** Public Miss Chaos styling continues through the canonical Theme Engine CSS bridge.

The public frontend and Knightfall API Worker have been deployed. The private Worker and its owner-only Access application were left unchanged.

---

Updated December 7, 2026. Historical architecture and migration notes follow; they must not override the current production status above.


Updated December 7, 2026. This distinguishes implemented authorization from remaining storage and acceptance work.

## Target workspace tiers

The approved capability ladder is **Public < Administrator < Private Inquisitor / Private Lord Vader**. These are four distinct access profiles, not four labels over one shared memory pool.

- **Standard/Public Miss Chaos:** Available to authenticated members. Own-account conversations and memories, standard member tools and no staff/private companion context.
- **Administrator Miss Chaos:** A separate private staff workspace available to an active, server-verified `admin` account. It must provide more tools than Public Miss Chaos: approved staff research, moderation/report assistance, aggregate operational reporting, account/role workflow assistance and other explicitly allowlisted admin capabilities. It must not inherit Inquisitor's delegated Development Lead powers, Lord Vader's owner tools, or either private companion's context. Admin identity alone does not grant Between the Flames.
- **Private Inquisitor Miss Chaos:** Only the signed-in account recorded as the accepted `ai_handoff_partner` and independently verified as an active administrator may select the Inquisitor private workspace. Uses Samantha's own private conversations/memories and her explicitly delegated Development Lead tools, including authorized Between the Flames access. Partnership and admin checks are both required; neither alone is sufficient.
- **Private Lord Vader Miss Chaos:** Only the signed-in GOD owner who is the recorded `invited_by` account of Between the Flames may select the owner workspace. Offers owner-specific guidance, authorized owner diagnostics and owner tools. It must not expose owner secrets or retained data through any other tier.

The existing route `/samantha-chaos.html` is the Inquisitor project command desk. It verifies the accepted partner invitation and active administrator role, but it does not load the Miss Chaos chat client. The legacy `/miss-chaos.html` route redirects to the separate owner-only app.

**Between the Flames is a hard boundary:** only the authenticated Lord Vader owner and accepted Inquisitor partner may read or write its tasks, private notes, handoffs, versions and evidence. Other administrators receive no board access, even through Miss Chaos, Eye of Chaos, staff APIs, alternate URLs or client-supplied IDs.

## Floating switch

Knightfall navigation no longer loads the Miss Chaos floating chat widget. The public chatbots directory labels Miss Chaos as an owner-only workspace. Legacy Knightfall chat, memory and conversation APIs reject Standard, Admin and Partner modes; only the explicit Owner mode can pass authorization, and the old D1 storage remains migration-gated.

Choosing a mode changes the conversation pointer and draft under distinct **account + mode** session-storage keys, updates the visual header, and provides a matching full-chat shortcut. Older messages are loaded only through the existing owner-scoped authenticated conversation endpoint. The server independently validates the mode again on every `POST /api/chaos/chat` request.

**Storage limitation:** Per-user conversations are still in the same account-bound D1 table. The floating widget uses distinct account + mode conversation pointers and drafts. However, the current `chaos_conversations` schema still scopes records by account rather than a durable companion-mode column, so a user who deliberately reuses a conversation ID may cross mode context. A guarded additive migration and endpoint-level mode binding remain required before claiming durable mode isolation. Private here means **private to the signed-in owner**, not hidden from Knightfall's existing audited administrative access policies. Introducing durable mode-specific history requires an additive, deployed migration with end-to-end access tests.

## Security invariants
- The companion role is never taken from query parameters, browser storage, a display name or an email address. It derives from the verified session ID, D1 invitation and active server-side site role.
- Admin mode is granted only by an active, server-verified admin role. It does not imply accepted partner status, Inquisitor identity, or Between the Flames access.
- Private Inquisitor mode requires both accepted partner status and the independently verified admin role. Private Lord Vader mode requires the verified GOD owner plus the recorded owner relationship.
- Every tool, data query, memory retrieval, conversation read/write and shared-board endpoint rechecks its own capability server-side. Mode selection is not a blanket permission grant.
- `/api/chaos/modes` and `/api/chaos/companion` send `Cache-Control: private, no-store`.
- The invited collaborator can use project coordination and individually approved bot access. When the same live account also holds `admin`, the server exposes existing admin controls plus versioned draft approval, audited reviewed theme publishing/rollback, and explicit manual curator-bot profile/post actions. The invitation alone never grants admin.
- Shared handoff edits happen only through authenticated explicit submission; chat replies never auto-publish notes/tasks or execute repository changes.
- Revoking the invitation removes the partner choice on the next mode refresh and blocks partner-mode chat immediately through the Worker, even if an old browser tab still shows the option.
- Server-side limits, per-user data ownership and NSFW/adult verification are not bypassed by a private-mode switch.
- **GOD-only reserves:** Eye of Horus, root ownership and protected-account changes, the master execution lock, and private account/security secrets. A delegated admin cannot transfer ownership. Other administrators are not automatically given Samantha's additional privileges.
- **Publishing conditions:** The approved partner can approve recorded content drafts but cannot auto-publish them; she may publish individually reviewed allowlisted theme presets with revision guards, and make explicit manual curator bot posts. The Worker checks login, accepted invitation, admin role, origin, and request limits; the affected actions are logged.

## How to verify
1. Sign in as GOD owner; selector shows Standard and Private Lord Vader only when owner verification passes. Owner tools remain server-gated.
2. Sign in as an ordinary active admin who is **not** the accepted partner; selector shows Standard and Administrator Miss Chaos only. Verify the Admin full-chat route and chat POST work, but Between the Flames, Inquisitor/Lord Vader memories and owner-only controls all return 403.
3. Sign in as the accepted admin partner; selector shows Standard, Administrator and Private Inquisitor. Inquisitor mode exposes only her delegated tools and authorized Between the Flames access; it does not expose GOD-only data.
4. Sign in as an ordinary member; selector shows Standard only and every admin/Inquisitor/Lord Vader endpoint denies access.
5. Sign in as any unrelated member; no private choices appear. Sending `companion:admin`, `companion:owner` or `companion:partner` directly must return HTTP 403.
6. Revoke the partner invitation; a browser refresh removes Private Inquisitor, and any stale private chat request is denied.
7. Switch modes with unfinished drafts, sign out and sign in to a second account; confirm no cross-mode or cross-account draft/conversation pointer leaks. Verify durable server-side mode binding after its migration is deployed.

Run `node --test backend/chaos-companion.test.mjs` from an environment with backend dependencies installed, plus `node --test scripts/samantha-chaos-ui.test.mjs scripts/miss-chaos-private-switch.test.mjs`. The main CI workflows perform those checks.

## Future work
- Durable mode-bound conversation history with a guarded D1 migration and verified membership checks
- Stronger partner-specific creation tools behind explicit approval and versioned action logs
- Real mobile browser device checks for switching, resizing, voice and offline behavior


## Migration boundary update — 2026-12-21

- `miss-chaos.ash-fall.com` is the only Miss Chaos chat workspace. It is protected by the dedicated Cloudflare Access application and a second owner-email JWT check in the Worker.
- The old Knightfall `/miss-chaos.html` page is now a noindex redirect to the standalone hostname. The public chatbot directory no longer offers Miss Chaos as a public companion.
- Samantha's `/samantha-chaos.html` page is now an Inquisitor Project Command Desk only. Its shared chat UI, Miss Chaos renderer, Radar and image upload controls were removed. Her own ChatGPT and the Between the Flames workflow remain separate.
- Knightfall's old chat/memory API mode resolver now accepts only explicit `owner` mode for the recorded GOD owner. Standard, admin and partner chat modes are denied; the Inquisitor desk's project and bot-fleet endpoints remain separately authorized.
- The old Knightfall D1 workspace schema is still migration-gated. No broad D1 migration was applied as part of this change. The standalone Miss Chaos D1 database remains separate.


## Superseding migration state — 2026-12-22 00:12 UTC

The earlier four-tier Standard/Admin/Partner/Owner description above is historical and no longer describes the active Miss Chaos access model.

- The only Miss Chaos chat and memory workspace is the standalone `https://miss-chaos.ash-fall.com/` application. Its Cloudflare Access app allows only the recorded owner email and has a 12-hour session; the Worker also has an `OWNER_EMAIL` secret and a separate JWT owner check.
- Knightfall's old `/miss-chaos.html` and `/miss-chaos-guide.html` paths are covered by a separate owner-only Cloudflare Access app while the redirect changes await Pages deployment.
- The old API paths `/api/chaos/chat`, `/api/chaos/conversations*`, `/api/chaos/memories*`, `/api/chaos/modes`, and `/api/admin/chaos/conversations*` are covered by a second owner-only Access app. The page Access app also covers the apex domain, `ash-fall.pages.dev`, and wildcard Pages preview subdomains for the two legacy Miss Chaos pages. The API app bypasses only preflight OPTIONS requests; it has no public or wildcard allow policy.
- Source changes on `main` now redirect both old pages to the standalone app, remove Miss Chaos from public chatbot/site discovery, remove the Miss Chaos chat client from Samantha's Inquisitor command desk, and reject Standard/Admin/Partner modes in Knightfall's legacy chat/memory authorization. The Inquisitor project desk, approved bot consultation, and Between the Flames routes remain separate.
- The source changes are committed and **Cloudflare Pages production deployment succeeded** for commit `4e081ba89d13f2c1eef19e6da897d8618d7748ab` (deployment `a7207010-01f4-42b4-b9e9-ef561e26d7e0`, deploy stage success). The legacy redirects, public catalog removal and Inquisitor desk separation are live on `ash-fall.com`. The Knightfall API Worker also has active version `2193` (`96f82f94-ae5d-433d-ac7d-68bc7cee89e2`) at 100%, uploaded at `2026-12-22T00:10:43Z`, after the server-side mode restriction changes. The separate GitHub smoke/regression, Miss Chaos Tests and Pages Preflight workflows still report failures with no exposed steps or downloadable logs, so their test results remain unverified even though the Cloudflare Pages and Worker deployments are active.
- The standalone Worker remains deployed at 100% behind its dedicated Access app. Its active Worker version is `b160688f-188c-4c9d-a8fe-2c1361467834`; its private D1 has 10 conversations, 50 messages, 2 memories and no journal entries; its R2 bucket is empty.
- Remaining acceptance: get a successful Pages deployment, test the owner login in a real browser, verify the standalone chat/history/memory/journal/OCR flows, and confirm backup/restore. Do not run the pending Knightfall D1 migration as part of this standalone cutover.

## Public restoration and private separation — 2026-12-30

The prior owner-only migration note above is historical and is superseded for Knightfall's public companion surface.

- Public Miss Chaos is restored on Knightfall at `/miss-chaos.html` and in the site-wide floating dock. The chatbot hub links directly to the public full chat. Public access requires a signed-in Knightfall account; conversations and memories remain scoped to that member's own user ID.
- Knightfall's public API serves only the `standard` companion mode. It uses the existing per-user `chaos_conversations`, `chaos_messages` and `chaos_memories` records. No member can request owner, partner or admin chat modes through this API.
- Lord Vader's private Miss Chaos remains on `https://miss-chaos.ash-fall.com/`, behind its separate Cloudflare Access owner-only application, separate Worker and private D1/R2 storage. The owner-only Access gate on the legacy Knightfall `/miss-chaos.html` path was removed so the restored public page is reachable; the standalone private hostname's owner-only gate remains active.
- The public full-chat UI does not include the retired cross-user administrator conversation archive. Site-wide public dock links open the restored full chat. No private workspace credentials, conversations or memories are shared with the public instance.
- The public page and API restoration were committed to `main`; Cloudflare Pages production deployment was verified for the restored page/API commit. Follow-on minor link/guard commits are separately queued for deployment and CI verification. Do not describe those follow-on checks as complete until their runs finish.
