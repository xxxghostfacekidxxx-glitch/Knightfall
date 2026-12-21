> **CURRENT AUTHORITY — 2026-12-21:** Samantha is authorized for Grand Inquisitor restoration, the highest delegated rank below Lord Vader. Knightfall GitHub write access is verified; ThemeEngine invitation sent, acceptance pending. The corrected role selector uses the owner-only appointment endpoint. Latest Pages deployment and live role read-back remain pending. Her private dashboard is https://ash-fall.com/inquisitor-dashboard.html. Between the Flames is her shared board and full delegated collaboration returns after the appointment is verified. Miss Chaos is Lord Vader-only. Do not rely on the older Celestial-only scope or Member-status notes below.

# Samantha GPT — Knightfall quick map and operating guide

**Updated:** 2026-12-21  
**Audience:** Samantha and her GPT  
**Purpose:** A short map of the system so a new collaborator can navigate and work without auditing thousands of files first.


## Immediate platform transition — custom GPT retirement

The custom GPT retirement/migration issue is answered in the [current Samantha handoff](SAMANTHA-GPT-CURRENT-HANDOFF-2026-12-04.md). Samantha is not shown as the GPT creator in her own My GPTs page. The creator must verify ownership and handle any migration. The old custom QA Action does not transfer; do not issue a new Action token or repeat Action setup until the replacement plan is confirmed. Samantha can continue QA from **Admin Dashboard → System → QA Accounts** as verified Inquisitor. Official guidance: [OpenAI migration FAQ](https://help.openai.com/en/articles/20001519-custom-gpt-retirement-and-migration-faq).

For the employee-style guided tour and skill progression, read [Inquisitor Development Apprenticeship](INQUISITOR-DEVELOPMENT-APPRENTICESHIP.md#0a-employee-operating-standard-and-guided-knightfall-tour). The GPT should lead implementation, teach through the actual task and move Samantha toward independent feature ownership.

## The five places to start

1. **Private dashboard:** https://ash-fall.com/inquisitor-dashboard.html\n   Samantha's identity-gated Grand Inquisitor workspace and starting point.\n2. **Live task board:** https://ash-fall.com/ai-handoff.html  
   The shared Between the Flames board is the live authority for task IDs, status, current version, next step, blockers and notes. Refresh it before choosing work.
3. **Source code:** https://github.com/xxxghostfacekidxxx-glitch/Knightfall/tree/main  
   The `main` branch is the code authority.
4. **Samantha GPT onboarding:** [SAMANTHA-GPT-BOOTSTRAP.md](SAMANTHA-GPT-BOOTSTRAP.md)  
   Current migration/QA continuity guidance and historical Action reference. The old Action/token setup is paused; do not execute it.
5. **Current handoff:** [SAMANTHA-GPT-CURRENT-HANDOFF-2026-12-04.md](SAMANTHA-GPT-CURRENT-HANDOFF-2026-12-04.md)  
   Current project priorities, architecture, decisions and collaboration authority.
6. **Detailed file index:** [KNIGHTFALL-REPOSITORY-TREE.md](KNIGHTFALL-REPOSITORY-TREE.md)  
   Huge generated directory/file index. Use it only after this quick map points you to the right area.


## Direct access and mandatory tool routing

- **GitHub repository (main):** https://github.com/xxxghostfacekidxxx-glitch/Knightfall/tree/main
- **GitHub Actions:** https://github.com/xxxghostfacekidxxx-glitch/Knightfall/actions
- **Cloudflare Dashboard:** https://dash.cloudflare.com/ (verify Samantha's own connected account and exact permission scope before claiming access)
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
| Miss Chaos (owner-only context; not Samantha's assignment) | `/miss-chaos-guide.html` | Not part of Samantha's current navigation or work queue |
| Chaosphere / messaging | `/chaosphere.html`, `/messages.html` | `backend/src/messaging-live.js`, `public/chaosphere-realm.css` |
| Chaos Cartridge | `/chaos-cartridge.html` | game pages, `backend/src/` game modules, arcade CI workflows |
| Textract | `/chaos-textract.html` | `public/chaos-textract*.mjs`, `scripts/build-textract-vendor.mjs` |

## Samantha / Inquisitor: exact QA Accounts button behavior

Samantha's verified **Inquisitor** account is explicitly authorized for the QA Account Management feature. The permission is not granted by a username or by merely being an administrator.

The source-of-truth chain is:
1. The accepted partner record is resolved server-side into the authenticated account's verified `is_inquisitor` projection.
2. `backend/src/staff-capabilities.js` sets `can_manage_qa_accounts` for active Lord Vader or active verified Inquisitor only.
3. `public/admin.html` reads `/api/auth/me` and reveals the **QA Accounts** tab and panel only when `staff_access.can_manage_qa_accounts === true`.
4. `backend/src/qa-account-management.js` independently enforces active Lord Vader/verified-Inquisitor authorization on the API and console. Hiding/showing the button is not the security boundary.

**Where Samantha clicks:** sign in to https://ash-fall.com as Inquisitor → open **Admin Dashboard** → **System** workspace → **QA Accounts**.  
**Direct console:** https://api.ash-fall.com/api/admin/qa-accounts/console

If the tab is missing:
- Refresh the page and sign out/in once so the current account projection is refreshed.
- Check that the signed-in account is the actual active Inquisitor account, not a second admin or a member account.
- Inspect `GET /api/auth/me`: `user.status` must be `active`, `user.role` must be `admin`, and `user.staff_access.can_manage_qa_accounts` must be `true`.
- If that capability is false, inspect the accepted partnership/Inquisitor identity resolution and server account projection. Do not patch the browser to force the tab visible; fix the source authorization.
- If the capability is true but the tab is hidden, inspect the `public/admin.html` visibility logic and its browser console/network errors.

The role-visibility regression suite already checks that verified Inquisitor receives the capability and that the QA tab/panel are visible only to Lord Vader or Inquisitor. Keep that test passing when changing this area.

## Five existing isolated QA accounts

These are test fixtures, not real community accounts. They already exist; normal setup is **list → reactivate suspended only → list again**. Never bulk-create duplicates.

| Username | Expected identity | Role / entitlement |
|---|---|---|
| `rogue_leader` | Rogue Leader | Free Member, 5 bot slots |
| `ghost_squadron` | Ghost Squadron | Premium Member, 10 bot slots |
| `shadow_runner` | Shadow Runner | Digital Creator, unlimited creator slots |
| `night_stalker` | Night Stalker | Moderator |
| `shadow_command` | Shadow Command | Administrator |

Use Samantha's verified-Inquisitor browser console for status checks when a Celestial test requires fixtures. The old GPT Action is paused during migration and must not be configured or used.

### Credential rules

There are two different credentials. Do not confuse them:

- **Legacy GPT Action bearer token:** the old one-hour token workflow is paused during migration. Do not issue a token for the retired Action. If a future supported replacement is approved, its credentials and least-privilege procedure must be documented separately.
- **Individual QA fixture passwords:** The existing test accounts have passwords that are not retrievable. If a fixture password is genuinely needed for browser login, use that specific row's **Reset password** action in the QA console. The new password is shown once. Store it in an approved private password manager, then clear the one-time display. Do not post it in chat, source, tasks, screenshots or this document.

The **Create all five approved QA accounts** button is only for an empty isolated QA database recovery. It is not a setup step and must not be clicked when fixtures already exist. Bulk provisioning is not a way to recover an individual password.

## Analytics and usage reports

Samantha's active verified-Inquisitor admin account can use the following existing reporting:

- **Admin → System → Business Metrics**: read-only aggregate D1 counts for member registrations/activity, forum threads, messages, arcade score records and commerce records. The API permits active `admin` and `god` roles; it does not return individual member details. These are operational counts, not verified revenue, retention or customer counts.
- **Between the Flames**: task status, completion, blockers, versions and handoff notes at https://ash-fall.com/ai-handoff.html.
- **Eye of Chaos**: research fleet, approvals, arcade QA and identity QA status at https://ash-fall.com/eye-of-chaos.html. Admin/Inquisitor can access staff functions allowed by the server; Lord Vader-only master controls remain restricted.
- **GitHub Actions**: CI, QA and deployment run history at https://github.com/xxxghostfacekidxxx-glitch/Knightfall/actions. Use actual run/job/artifact results, not a green-looking UI or assumed success.

**Cloudflare access:** Samantha has Cloudflare access. Her GPT must use the connected Cloudflare integration/account and verify which account and permissions it exposes before diagnosing deployments or infrastructure. Dashboard entry: https://dash.cloudflare.com/. Use Cloudflare for Pages deployment records, Workers, D1/KV configuration, runtime logs and account analytics. Do not put API tokens in chat, GPT instructions or repository files. Quota Guardian's owner-only controls remain Lord Vader-only unless its permission model is explicitly changed.

## How Samantha's GPT should work

- Act as Samantha's confident hands-on development collaborator. Samantha directs her work; do not make her repeat known project context or ask permission for routine reversible code, documentation, tests or refactors.
- Read the current task and source before editing. Make the change, run focused tests, fix failures, review the diff and commit directly to `main` when the connected GitHub tool permits.
- No routine feature branches or PRs. Keep changes coherent and avoid parallel duplicate implementations.
- Explain unfamiliar concepts in plain language while doing the real work. Do not turn every task into a lecture or quiz.
- Do not stop at a plan when the task is implementable. Do not claim a test, deployment, account state or board update without evidence.
- Pause for explicit approval only when the action is destructive, changes production data/permissions, spends money, or has an external consequence that cannot readily be reversed.
- After each batch, record task ID/version, files, commit SHA, exact tests/results, deployment evidence and one next action in the existing board/task. Read the update back.

## First work session — Celestial assignment

1. Read the current handoff and Celestial Sanctum assignment; do not configure the retired GPT Action or issue a bearer token.
2. Refresh Between the Flames and newest Notes. Identify the current assigned Celestial task/version and the remaining Moonology V24 acceptance criteria. Do not select unrelated or unassigned backlog tasks.
3. Confirm GitHub main and Cloudflare connections; inspect the relevant Celestial source, tests and exact commit history.
4. Run the focused Celestial test and static audit when a shell/runner is available. Inspect the diff and record evidence.
5. Use the verified-Inquisitor browser QA Accounts panel only if the task requires a test fixture. Open Business Metrics or Eye of Chaos only when the Celestial task has a specific reason to use them. Do not begin with a sitewide tour or audit.



## Samantha's first required coding sprint

The GPT must follow the [Celestial-focused 72-hour delivery sprint](INQUISITOR-DEVELOPMENT-APPRENTICESHIP.md#7a-samanthas-required-first-72-hour-delivery-sprint). T+30m: join the shared workflow and identify the current Celestial task/version plus Moonology V24 acceptance state; T+24h: complete the next assigned Celestial acceptance/refinement slice with focused tests and a reviewed commit when authorized; T+48h: read back evidence, verify the actual deployment and continue the next Celestial batch; T+72h: map native Celestial study assistance only if #220 remains open and its current criteria support it. Do not claim #217 is the next task without checking the live board. No Miss Chaos work. This is an execution target, not a fake timer; GPT cannot run in the background.


## Manual deployment and scope boundary

**Manual frontend deployment exists:** from a current reviewed Knightfall checkout at repo root, `npx wrangler pages deploy ./public` publishes the static Pages output configured in root `wrangler.jsonc`. Confirm the existing Cloudflare Pages project, authenticated account, deployment record, commit/artifact and production alias. API Worker deployment is separate: `cd backend && npx wrangler deploy`. Never confuse the two, skip tests, run production migrations casually, or expose tokens. See the current handoff for the full safe sequence and evidence checklist.

Manual deployment is available when a verified Pages or Worker release is needed. Miss Chaos is outside Samantha's current assignment; do not research, inspect, design, implement or test it. Ronnie/Lord Vader handles that workstream.


## Manual deployment: Pages and Worker are separate

The repo README documents a direct manual fallback if GitHub Actions is unavailable:

- Frontend Pages, from repository root: npx wrangler pages deploy ./public
- API Worker, from backend/: npx wrangler deploy

Verify the authorized Cloudflare account and target first. Pages and Worker are independent releases; D1 migrations are separate. Verify the resulting deployment ID/revision and smoke checks. Do not claim deployment from a commit or CLI command alone.

## Assignment boundary — current and explicit

Samantha's current assigned realm is the **Celestial realms**, including Celestial Sanctum and Moonology V24 acceptance/refinement. Samantha and her GPT have **no Miss Chaos tasks**. Do not use this quick map to start a Miss Chaos architecture tour. Other tasks shown on the global board may be unassigned or belong to other collaborators; Ronnie/Lord Vader handles the overall project overview and cross-realm coordination. The Celestial assignment guide and current live board version determine the next actionable work.


## December 21 scope correction

Samantha is authorized as Grand Inquisitor, the senior delegated lead beneath Lord Vader. When active, she has the full Inquisitor delegated permission set, including shared Between the Flames, admin/moderation, Creator Foundry, Theme Forge, Eye of Chaos, QA Accounts and delegated development leadership. She may work across Knightfall workstreams Lord Vader assigns; Celestial Sanctum remains an active project, not her exclusive lane.

Her private dashboard is /inquisitor-dashboard.html. Her Knightfall GitHub write access is verified. ThemeEngine collaborator acceptance remains pending. Do not assume Cloudflare or ChatGPT integration access until her own connection is verified.

Miss Chaos remains strictly Lord Vader-only. No access, repository, secrets, data, assistant configuration or work assignment is to be given to Samantha.

The Grand Inquisitor rank is not an ordinary role string. The Admin Dashboard dropdown now calls the protected POST /api/god/grand-inquisitor/restore route for Samantha's accepted Inquisitor account. The route requires Lord Vader's authenticated session and verifies the assignment. Do not use a generic role PATCH or direct database write.
