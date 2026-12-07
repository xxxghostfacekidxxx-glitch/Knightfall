# Samantha GPT — Knightfall quick map and operating guide

**Updated:** 2026-12-07  
**Audience:** Samantha and her GPT  
**Purpose:** A short map of the system so a new collaborator can navigate and work without auditing thousands of files first.


## Immediate platform transition — custom GPT retirement

The custom GPT retirement/migration issue is answered in the [current Samantha handoff](SAMANTHA-GPT-CURRENT-HANDOFF-2026-12-04.md). Samantha is not shown as the GPT creator in her own My GPTs page. The creator must verify ownership and handle any migration. The old custom QA Action does not transfer; do not issue a new Action token or repeat Action setup until the replacement plan is confirmed. Samantha can continue QA from **Admin Dashboard → System → QA Accounts** as verified Isis. Official guidance: [OpenAI migration FAQ](https://help.openai.com/en/articles/20001519-custom-gpt-retirement-and-migration-faq).

For the employee-style guided tour and skill progression, read [Isis Development Apprenticeship](ISIS-DEVELOPMENT-APPRENTICESHIP.md#0a-employee-operating-standard-and-guided-knightfall-tour). The GPT should lead implementation, teach through the actual task and move Samantha toward independent feature ownership.

## The five places to start

1. **Live task board:** https://ash-fall.com/ai-handoff.html  
   The shared Between the Flames board is the live authority for task IDs, status, current version, next step, blockers and notes. Refresh it before choosing work.
2. **Source code:** https://github.com/xxxghostfacekidxxx-glitch/Knightfall/tree/main  
   The `main` branch is the code authority.
3. **Samantha GPT onboarding:** [SAMANTHA-GPT-BOOTSTRAP.md](SAMANTHA-GPT-BOOTSTRAP.md)  
   Exact QA Action setup, Isis session issuance, test-account activation and credentials handling.
4. **Current handoff:** [SAMANTHA-GPT-CURRENT-HANDOFF-2026-12-04.md](SAMANTHA-GPT-CURRENT-HANDOFF-2026-12-04.md)  
   Current project priorities, architecture, decisions and collaboration authority.
5. **Detailed file index:** [KNIGHTFALL-REPOSITORY-TREE.md](KNIGHTFALL-REPOSITORY-TREE.md)  
   Huge generated directory/file index. Use it only after this quick map points you to the right area.


## Direct access and mandatory tool routing

- **GitHub repository (main):** https://github.com/xxxghostfacekidxxx-glitch/Knightfall/tree/main
- **GitHub Actions:** https://github.com/xxxghostfacekidxxx-glitch/Knightfall/actions
- **Cloudflare Dashboard:** https://dash.cloudflare.com/ (Samantha has access; use the connected Cloudflare integration/tools for API-level inspection and operations)
- **QA Account Command console:** https://api.ash-fall.com/api/admin/qa-accounts/console
- **GPT setup / QA instructions:** [SAMANTHA-GPT-BOOTSTRAP.md](SAMANTHA-GPT-BOOTSTRAP.md)

**Do not use the production website as a code browser.** For source, architecture, bugs, dependencies, tests and implementation, inspect the connected GitHub repository first. Use GitHub search/fetch for files, commit coherent changes to main when authorized, and inspect Actions for the exact commit. For deployments, Worker settings, logs, D1/KV and analytics, use Samantha's connected Cloudflare account. The live site is only for a specific final UI/acceptance check after source and platform evidence are checked. If a GitHub or Cloudflare connection is missing, report the exact missing permission or connection instead of wandering around the public website. Keep the authority split clear: Between the Flames = task status; GitHub = source; Cloudflare = deployment and operations.

## Repository tree — simplified

```text
Knightfall/
├── public/                 Website pages, browser UI, CSS, images and static assets
│   ├── admin.html          Admin Dashboard, QA Accounts button, Business Metrics
│   ├── ai-handoff.html     Between the Flames shared task board
│   ├── eye-of-chaos.html   Staff research / agent / game QA console
│   ├── theme.css           Shared theme entry point
│   └── [feature].html/js   Feature pages and browser-side behavior
├── backend/
│   ├── src/                Cloudflare Worker API, authorization and feature logic
│   ├── migrations/         D1 database schema changes
│   └── wrangler*.jsonc     Worker environments and bindings
├── scripts/                Regression tests, audits, build and maintenance scripts
├── .github/workflows/      CI, QA, build and deployment automation
├── docs/                   Handoffs, architecture, runbooks, roadmaps and licenses
├── android/                Android app wrapper and native build configuration
├── arcade-overrides/       Game-specific source overrides and assets
├── assets/                 Shared images, artwork, icons and other media
└── package.json            Root tooling/build dependencies where present
```

**Simple rule:** page/UI issue → start in `public/`; API, permissions or data issue → start in `backend/src/`; database structure → `backend/migrations/`; test or automation → `scripts/` and `.github/workflows/`; project decision or instructions → `docs/`.

Do not assume every feature has only one file. Follow its page imports, API route, database queries, styles and tests before editing.

## Main systems and where to find them

| System | User entry | Source starting points |
|---|---|---|
| Between the Flames | `/ai-handoff.html` | `backend/src/ai-handoff.js`, `backend/migrations/0147–0150*` |
| Admin Dashboard | `/admin.html` | `public/admin.html`, `backend/src/index.js`, feature modules in `backend/src/` |
| QA test accounts | Admin → System → QA Accounts; direct console below | `backend/src/qa-account-management.js`, `backend/src/staff-capabilities.js`, `docs/IDENTITY-QA.md` |
| Business Metrics | Admin → System → Business Metrics | `backend/src/business-metrics.js`, `backend/src/business-metrics.test.mjs` |
| Eye of Chaos | `/eye-of-chaos.html` | `public/eye-of-chaos.js`, `backend/src/eye-of-chaos.js` |
| Creator Foundry | `/devil-tools.html` (canonical product name: Creator Foundry) | `public/devil-tools.html`, relevant `backend/src/chaos-*` tools |
| Theme Engine | Theme Crew: `/theme-crew.html` | `public/theme.css`, `public/theme-crew-runtime.js`, `backend/src/theme-crew.js` |
| Miss Chaos | `/miss-chaos-guide.html` and private companion route | `backend/src/chaos-companion.mjs`, chat/AI modules |
| Chaosphere / messaging | `/chaosphere.html`, `/messages.html` | `backend/src/messaging-live.js`, `public/chaosphere-realm.css` |
| Chaos Cartridge | `/chaos-cartridge.html` | game pages, `backend/src/` game modules, arcade CI workflows |
| Textract | `/chaos-textract.html` | `public/chaos-textract*.mjs`, `scripts/build-textract-vendor.mjs` |

## Samantha / Isis: exact QA Accounts button behavior

Samantha's verified **Isis** account is explicitly authorized for the QA Account Management feature. The permission is not granted by a username or by merely being an administrator.

The source-of-truth chain is:
1. The accepted partner record is resolved server-side into the authenticated account's verified `is_isis` status.
2. `backend/src/staff-capabilities.js` sets `can_manage_qa_accounts` for active Osiris or active verified Isis only.
3. `public/admin.html` reads `/api/auth/me` and reveals the **QA Accounts** tab and panel only when `staff_access.can_manage_qa_accounts === true`.
4. `backend/src/qa-account-management.js` independently enforces active Osiris/verified-Isis authorization on the API and console. Hiding/showing the button is not the security boundary.

**Where Samantha clicks:** sign in to https://ash-fall.com as Isis → open **Admin Dashboard** → **System** workspace → **QA Accounts**.  
**Direct console:** https://api.ash-fall.com/api/admin/qa-accounts/console

If the tab is missing:
- Refresh the page and sign out/in once so the current account projection is refreshed.
- Check that the signed-in account is the actual active Isis account, not a second admin or a member account.
- Inspect `GET /api/auth/me`: `user.status` must be `active`, `user.role` must be `admin`, and `user.staff_access.can_manage_qa_accounts` must be `true`.
- If that capability is false, inspect the accepted partnership/Isis identity resolution and server account projection. Do not patch the browser to force the tab visible; fix the source authorization.
- If the capability is true but the tab is hidden, inspect the `public/admin.html` visibility logic and its browser console/network errors.

The role-visibility regression suite already checks that verified Isis receives the capability and that the QA tab/panel are visible only to Osiris or Isis. Keep that test passing when changing this area.

## Five existing isolated QA accounts

These are test fixtures, not real community accounts. They already exist; normal setup is **list → reactivate suspended only → list again**. Never bulk-create duplicates.

| Username | Expected identity | Role / entitlement |
|---|---|---|
| `rogue_leader` | Rogue Leader | Free Member, 5 bot slots |
| `ghost_squadron` | Ghost Squadron | Premium Member, 10 bot slots |
| `shadow_runner` | Shadow Runner | Digital Creator, unlimited creator slots |
| `night_stalker` | Night Stalker | Moderator |
| `shadow_command` | Shadow Command | Administrator |

Use the restricted GPT Action from the bootstrap for status checks. The browser console can also show each row's current status and offers **Reactivate**, **Suspend**, and **Reset password**.

### Credential rules

There are two different credentials. Do not confuse them:

- **Samantha GPT Action bearer token:** Samantha signs in as Isis, creates a short-lived session labelled `Isis — Samantha GPT` (normally one hour), and puts the one-time token only in the GPT Action's private Bearer authentication secret. Never paste it into chat or handoff notes.
- **Individual QA fixture passwords:** The existing test accounts have passwords that are not retrievable. If a fixture password is genuinely needed for browser login, use that specific row's **Reset password** action in the QA console. The new password is shown once. Store it in an approved private password manager, then clear the one-time display. Do not post it in chat, source, tasks, screenshots or this document.

The **Create all five approved QA accounts** button is only for an empty isolated QA database recovery. It is not a setup step and must not be clicked when fixtures already exist. Bulk provisioning is not a way to recover an individual password.

## Analytics and usage reports

Samantha's active verified-Isis admin account can use the following existing reporting:

- **Admin → System → Business Metrics**: read-only aggregate D1 counts for member registrations/activity, forum threads, messages, arcade score records and commerce records. The API permits active `admin` and `god` roles; it does not return individual member details. These are operational counts, not verified revenue, retention or customer counts.
- **Between the Flames**: task status, completion, blockers, versions and handoff notes at https://ash-fall.com/ai-handoff.html.
- **Eye of Chaos**: research fleet, approvals, arcade QA and identity QA status at https://ash-fall.com/eye-of-chaos.html. Admin/Isis can access staff functions allowed by the server; Osiris-only master controls remain restricted.
- **GitHub Actions**: CI, QA and deployment run history at https://github.com/xxxghostfacekidxxx-glitch/Knightfall/actions. Use actual run/job/artifact results, not a green-looking UI or assumed success.

**Cloudflare access:** Samantha has Cloudflare access. Her GPT must use the connected Cloudflare integration/account and verify which account and permissions it exposes before diagnosing deployments or infrastructure. Dashboard entry: https://dash.cloudflare.com/. Use Cloudflare for Pages deployment records, Workers, D1/KV configuration, runtime logs and account analytics. Do not put API tokens in chat, GPT instructions or repository files. Quota Guardian's owner-only controls remain Osiris-only unless its permission model is explicitly changed.

## How Samantha's GPT should work

- Act as Samantha's confident hands-on development collaborator. Samantha directs her work; do not make her repeat known project context or ask permission for routine reversible code, documentation, tests or refactors.
- Read the current task and source before editing. Make the change, run focused tests, fix failures, review the diff and commit directly to `main` when the connected GitHub tool permits.
- No routine feature branches or PRs. Keep changes coherent and avoid parallel duplicate implementations.
- Explain unfamiliar concepts in plain language while doing the real work. Do not turn every task into a lecture or quiz.
- Do not stop at a plan when the task is implementable. Do not claim a test, deployment, account state or board update without evidence.
- Pause for explicit approval only when the action is destructive, changes production data/permissions, spends money, or has an external consequence that cannot readily be reversed.
- After each batch, record task ID/version, files, commit SHA, exact tests/results, deployment evidence and one next action in the existing board/task. Read the update back.

## First work session

1. Finish the GPT Action connection and five-fixture status check in [Samantha GPT Bootstrap](SAMANTHA-GPT-BOOTSTRAP.md).
2. Verify the QA Accounts tab is visible in Samantha's signed-in Isis Admin Dashboard using the capability check above.
3. Open Business Metrics and Eye of Chaos; identify which analytics and QA evidence is available.
4. Refresh Between the Flames and choose up to three current actionable task IDs.
5. Inspect only the relevant source/tests and start implementation. Do not begin by auditing all 5,800+ files.



## Samantha's first required coding sprint

The GPT must follow the [72-hour delivery sprint](ISIS-DEVELOPMENT-APPRENTICESHIP.md#7a-samanthas-required-first-72-hour-delivery-sprint) and the exact [Celestial Sanctum #217 assignment](CELESTIAL-SANCTUM-ISIS-START.md). T+30m: access and claim #217; T+24h: first source-verified code/test/commit contribution; T+48h: board read-back, Cloudflare deployment proof and next bounded batch; T+72h: #220 dependency map and a tested slice if justified. This is an execution deadline, not optional reading. Teach through the real files and dependencies, and record what Samantha actually handled. No fake completion. GPT cannot run in the background, so check elapsed deadlines on each resumed session.


## Manual deployment and Miss Chaos direction

**Manual frontend deployment exists:** from a current reviewed Knightfall checkout at repo root, `npx wrangler pages deploy ./public` publishes the static Pages output configured in root `wrangler.jsonc`. Confirm the existing Cloudflare Pages project, authenticated account, deployment record, commit/artifact and production alias. API Worker deployment is separate: `cd backend && npx wrangler deploy`. Never confuse the two, skip tests, run production migrations casually, or expose tokens. See the current handoff for the full safe sequence and evidence checklist.

Miss Chaos's intended capability ladder is Free/public member, Administrator (more capable than Free but still restricted), then separate private advanced companions for Isis and Osiris. Private means separate owner-scoped memories, conversations, retrieval/files and tool permissions, enforced server-side. Isis gets delegated Development Lead capabilities; Osiris retains owner-only controls. This is an approved direction for future implementation, not a claim that it is already deployed.


## Manual deployment: Pages and Worker are separate

The repo README documents a direct manual fallback if GitHub Actions is unavailable:

- Frontend Pages, from repository root: npx wrangler pages deploy ./public
- API Worker, from backend/: npx wrangler deploy

Verify the authorized Cloudflare account and target first. Pages and Worker are independent releases; D1 migrations are separate. Verify the resulting deployment ID/revision and smoke checks. Do not claim deployment from a commit or CLI command alone.

## Miss Chaos: planned four-tier architecture

Target capability order: **Public < Administrator < Private Isis / Private Osiris**. Public is the most constrained. Administrator gets a useful middle tier above public/free but remains below the private companions. Samantha's Private Isis Miss Chaos and Ronnie's Private Osiris Miss Chaos are intended to be separate, more advanced companions with isolated identities, memories, conversations and tool permissions. Isis has delegated partner/development capabilities; Osiris has owner/GOD controls. These are roadmap goals, not claims that the private companions are already live. Enforce all separation server-side; never use a front-end toggle or shared memory pool as a substitute for authorization.

For the implementation tour, start with the existing Miss Chaos mode resolution, authenticated Worker routes, memory/conversation stores and tool registry. Identify the existing roadmap task IDs, map dependencies and add cross-instance isolation tests before enabling the new instances.
