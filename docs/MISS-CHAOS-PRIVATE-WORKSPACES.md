# Knightfall private Miss Chaos workspaces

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
