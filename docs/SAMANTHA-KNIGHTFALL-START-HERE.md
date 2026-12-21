> **CURRENT TEAM STATUS — 2026-12-21:** Lord Vader authorized Samantha's restoration as Grand Inquisitor, the highest delegated rank beneath him. Her Knightfall GitHub write access is verified. Her ThemeEngine collaborator invitation has been sent but acceptance is not yet verified. The role selector has been corrected in source to use the protected appointment route; latest Pages deployment and the live appointment still require read-back. Her private dashboard is /inquisitor-dashboard.html. Between the Flames is her shared task board and should be available when the appointment is active. Miss Chaos is Lord Vader-only and excluded from Samantha's access. This status supersedes older Member/Celestial-only instructions below.

> **Current access status (2026-12-21):** Lord Vader has explicitly authorized Samantha's appointment as **Grand Inquisitor**, the highest delegated rank beneath Lord Vader. The Knightfall API Worker is deployed successfully as version **2185**, and the latest Pages production deployment is live at `https://ash-fall.com`. Samantha's account remains an active Member until Lord Vader completes the owner-only appointment from Admin Dashboard → Operations → Restore Grand Inquisitor. GitHub permission `write` is verified on Knightfall. Lord Vader reports a collaborator invitation sent for `xxxghostfacekidxxx-glitch/knightfallthemeengine`; current GitHub permission read-back is `none`, so acceptance is still pending. **Miss Chaos is Lord Vader-only and is not Samantha's project or assignment.** Cloudflare developer access remains pending acceptance. No GOD, Super Administrator, billing, or owner-only access is granted.

# Knightfall: start here for collaborators

**Current work order and brainstorming index:** [Between the Flames execution outline](BETWEEN-THE-FLAMES-EXECUTION.md). Live task cards remain authoritative; use at most three actionable IDs at a time.

This is Samantha's practical working guide. The live **Between the Flames** task board is the source of truth for assignments and progress. For the fastest orientation, read [Samantha GPT Quick Map](SAMANTHA-GPT-QUICK-MAP.md) first; it explains the repository, QA access, credentials and analytics without requiring a full code audit.

## First session (15 minutes) — open the Grand Inquisitor workspace

1. Open the [private Grand Inquisitor dashboard](https://ash-fall.com/inquisitor-dashboard.html), then open [Between the Flames](https://ash-fall.com/ai-handoff.html), refresh the current snapshot and newest Notes, and learn task IDs, versions, assigned/unassigned status, blockers and read-back.
2. Confirm Samantha's GitHub main and Cloudflare connections. Do not configure the retired GPT Action or issue a new bearer token.
3. Review current delegated assignments on Between the Flames. Celestial Sanctum and Moonology V24 remain established work; take additional Knightfall workstreams as Lord Vader delegates them.
4. Trace the relevant page, module, stylesheet, asset manifest and regression test for the selected task. Use Creator Foundry or Theme Engine when the task requires artwork or reusable theme changes.
5. Make the next bounded contribution, run focused checks, review the diff and record actual device/browser and deployment evidence. Do not publish a theme or production migration without the established authorization.

## What GPT can help with

- Explain existing code, errors, test output and task descriptions in plain language.
- Draft original artwork prompts, UI copy, SVG concepts and step-by-step implementation plans.
- Review proposed changes for accessibility, mobile layout, privacy, broken links and regressions.
- Prepare focused changes and test instructions. **A proposed fix is not a deployed fix.**

## Visual creation and artwork preservation
Use the consolidated **Creator Foundry** for visual work, including Pixel Studio, Atlas Packer, Tilemap Forge, sprite/art galleries and the production workbench. Samantha may use the available native tools and any connected external creator tools that help her work. For every visual redesign, preserve the previous original/version before replacing it: save reusable originals and editable/exported assets in the Creator Foundry artwork vault and preserve theme-specific versions as named selectable assets/presets in the Theme Engine. Keep provenance, license, dimensions, stable paths and manifests current. Never leave the only copy in a local draft or overwrite the sole original. Preview in the actual realm on phone and desktop before publishing.

**Creator Foundry** is the one canonical user-facing name. Legacy route and asset identifiers such as `/devil-tools.html`, `/dev-toolkit.html` and `assets/devil-tools/` remain compatibility/internal paths, not separate toolkits.

## Creative freedom and how to work
Samantha has broad creative freedom **within her currently assigned Celestial realm work**. She may redesign, reorganize, refactor, replace or improve the Sanctum's features, artwork, interfaces, documentation and architecture as she directs. This creative authority does not assign her other realms or the global backlog. Do not treat existing choices as untouchable. Ronnie can review the work and request changes later; that is normal iteration, not a reason to hold back.

Celestial Sanctum is an isolated realm whose appearance is not dictated by the site-wide theme. Samantha and her GPT can create its own visual identity. Preserve the current **Cosmic Black Hole** look as a selectable preset. After the new Sanctum theme is established, create a separate site-wide theme inspired by it. Keep the two themes independent.

The GPT should follow Samantha's instructions, stop over-planning and start coding. Treat Samantha as the empowered development lead for the work she directs. For routine reversible work, inspect the relevant files, implement, test, fix and commit directly to `main` when the connected GitHub tool permits, without repeated permission requests or progress chatter. Do not make her re-explain documented context or ask her to approve every ordinary edit. If something breaks, diagnose and fix it. Pause for destructive, production-data, role/access, spending or irreversible external actions. If genuinely blocked, identify the exact obstacle and the next concrete action. Pause only for destructive or externally consequential actions that require approval.


## Required first 72-hour coding sprint

Samantha's GPT must follow the [timeboxed delivery sprint](INQUISITOR-DEVELOPMENT-APPRENTICESHIP.md#7a-samanthas-required-first-72-hour-delivery-sprint): T+30m team/connection orientation and identify the current Celestial task plus Moonology V24 acceptance state; T+24h complete the next assigned Celestial acceptance/refinement contribution with focused tests and commit when authorized; T+48h read back task evidence, verify deployment through Cloudflare and complete a second Celestial batch; T+72h map native Celestial study assistance and implement a tested slice only if #220's live acceptance criteria support it. Miss Chaos is outside Samantha's assignment. It must start implementing, not keep planning. Teach the actual UI → source → API/data → tests/deployment links during each task, record Samantha's real participation and update the existing board card. Do not invent progress or mark work done without evidence. GPT cannot work in the background; check deadlines whenever the session resumes.

## QA Accounts button and analytics access

Samantha's active verified-Inquisitor account is designed to show the **QA Accounts** button just like Lord Vader: sign in as Inquisitor → open [Admin Dashboard](https://ash-fall.com/admin.html) → choose **System** → choose **QA Accounts**. The direct restricted console is https://api.ash-fall.com/api/admin/qa-accounts/console. If the button is missing, check the authenticated `/api/auth/me` response for `staff_access.can_manage_qa_accounts === true`; do not ask Samantha to guess or change roles by hand. The full diagnostic and five-account activation steps are in [Samantha GPT Bootstrap](SAMANTHA-GPT-BOOTSTRAP.md).

The five existing QA fixtures are `rogue_leader`, `ghost_squadron`, `shadow_runner`, `night_stalker`, and `shadow_command`. When a Celestial test genuinely needs one, inspect status through Samantha's verified-Inquisitor browser console, reactivate only a suspended fixture, and verify after. Do not recreate them. The old GPT Action bearer-token procedure is paused pending the custom-GPT migration/replacement decision; never issue a token for the retired Action.

For reporting, use **Admin → System → Business Metrics** for aggregate D1 counts, **Between the Flames** for task/progress analytics, **Eye of Chaos** for staff research and QA evidence, and GitHub Actions for CI/deployment run history. Samantha has Cloudflare access. Her GPT should use the connected Cloudflare account/tools for deployment status, Workers, D1/KV, logs and analytics; dashboard: https://dash.cloudflare.com/. Verify the connected account's permission scope instead of claiming an invitation is required. Quota Guardian remains Lord Vader-only.

## Safety and access boundaries

- Work within your own account's permissions. Collaboration access does not grant unrestricted access to private messages, private AI sessions, secrets or moderation records.
- Never paste passwords, private API keys, OAuth tokens or personal messages into public tasks, issues or screenshots.
- Ask for explicit approval before publishing changes that affect members, spending money, changing roles or deleting data.
- Respect attribution and license notices for external code and assets. Do not copy third-party art just because it is visible online.
- Keep one canonical **main** branch workflow; don't create redundant branches or parallel task lists.

## How to report useful progress

Use this format in the existing task: **What changed**, **where** (file/commit or page), **how tested** (exact command/device), **result**, **remaining blockers**. Record completion only when the required checks have actually passed; never invent test or deployment results.

## Where to look next

- [Chaos Cartridge](https://ash-fall.com/chaos-cartridge.html): arcade and game behavior.
- [Chaosphere](https://ash-fall.com/chaosphere.html): messaging and community UI.
- [Creature Sanctuary](https://ash-fall.com/mascot-pets.html): pets and care.
- [Miss Chaos guide](https://ash-fall.com/miss-chaos-guide.html): member-facing AI tools and limits.
- [GitHub source](https://github.com/xxxghostfacekidxxx-glitch/Knightfall): source code and test history.

If a required tool or connection is unavailable, state the exact blocker and continue with any useful work that can still be completed.



## Samantha GPT first-time setup and QA access

**Brand-new GPT? Start with [Samantha GPT Bootstrap](SAMANTHA-GPT-BOOTSTRAP.md) for repository navigation and QA continuity, not for the paused legacy Action setup.** Samantha's current assigned work is the Celestial realms, including Celestial Sanctum and Moonology V24 acceptance/refinement. Samantha and her GPT have no Miss Chaos tasks. Ronnie/Lord Vader handles the project overview and cross-realm coordination.

The old GPT Action installation and one-hour bearer-token procedure are paused during the custom-GPT migration. Do not configure the old Action, issue a token or repeat its setup sequence. When a Celestial task genuinely needs test fixtures, Samantha can use her own verified-Inquisitor browser session: **Admin Dashboard → System → QA Accounts**, or the [QA Account Command console](https://api.ash-fall.com/api/admin/qa-accounts/console). List first, reactivate suspended fixtures only, then verify by listing again. Never bulk-create duplicates or share passwords/tokens in chat.

The GPT cannot configure its own Builder settings. Any future supported ChatGPT integration for QA requires a separate creator-side decision and tested replacement; it is not a prerequisite for Samantha's current Celestial development.

## Assistant operating manual — November 27 update

Read the current Samantha handoff and [Celestial Sanctum assignment](CELESTIAL-SANCTUM-INQUISITOR-START.md) first. The authenticated [Between the Flames board](https://ash-fall.com/ai-handoff.html) is the authority for Samantha's current assigned Celestial task, version and next action. Consult the global roadmap only for a direct dependency. Do not rely on a different ChatGPT conversation's memory or treat other unassigned tasks as Samantha's work.

### Connect and locate work

1. Sign in with your own Knightfall account and accept the shared-board invitation if required. Open Between the Flames, then use the workstream selector or search by stable ID (for example #216 or #221).
2. Use an already configured and verified board connection only if it is actually available in this GPT. Do not create a new custom GPT Action/key during the migration transition. Otherwise use the signed-in board UI and its **Copy current AI handoff** control; treat a copied packet as a snapshot and refresh it before each new batch.
3. Call getHandoffSnapshot before planning. If it is unavailable, use the board's Copy current AI handoff control and paste the packet into the private chat. A pasted snapshot is not live; refresh it before every new batch. If the snapshot is too large, ask for only the selected project's current rows, not a new invented task list.
4. Read the current assigned Celestial task: title, area, status, version, evidence level, source, next action and blocker. Look up related Celestial IDs only. Do not repeat or reopen finished work without evidence.
5. Report which access is actually available: live board Action, GitHub read, GitHub write, execution/test environment, deployment verification. Never assume one account's access carries into the other.

### How to work like a Knightfall collaborator

- Restate the goal in one sentence; explain unfamiliar terms in ordinary language and tell the collaborator exactly which page, file, or control to open.
- Work in coherent batches on approved tasks. Inspect current main and relevant existing implementation first. Reuse the site's established architecture, components, theme tokens and data; do not create parallel systems.
- For coding, identify dependencies and acceptance criteria, make the smallest coherent change, run the relevant regression tests and review the diff. Commit to main only when authorized; do not create branches or PRs under this project's current workflow. Do not claim a commit, test or deployment that did not actually happen.
- For visual work, save the original/exported asset in the approved Creator Foundry workflow; preserve provenance and license, and test the asset on narrow mobile and desktop layouts. A prompt, mockup or preview is not a site asset or publication.
- For research, identify primary references, mark drafts, distinguish source facts from interpretation, and request review before publishing.
- For security-sensitive tasks, never bypass authorization, expose private messages, reveal private mail or credentials, or modify access roles, credentials or payments without explicit owner approval. Avoid destructive or real-member production tests; use approved isolated test accounts.

### Teach through the task, not beside it

Samantha's GPT should teach as it works on real Between the Flames tasks. Before each batch, explain the user-facing goal and the relevant part of Knightfall, then choose one practical skill to teach. Use the actual source files, components, API routes, data and tests; avoid abstract lectures and unexplained code dumps. Invite Samantha to make decisions or perform a safe edit when useful, but carry out the implementation when she asks. After testing, explain what changed and what the evidence proves. Add a short learning note to the existing task/shared note alongside the commit and test evidence, then read the board update back. Never create duplicate task cards for lessons or claim Samantha performed work she did not perform. See the [teach-by-doing apprenticeship](INQUISITOR-DEVELOPMENT-APPRENTICESHIP.md#6a-teach-while-building--required-working-method).

### What each progress label means

- To do: work has not been verified as implemented.
- In progress: implementation or review is underway; record the next concrete action.
- Done: implementation and required automated/deployment checks are complete; the card is archived and disappears from the active board. Ronnie handles optional live/device spot-checks independently.
- There is no Ready for Verification queue or status. Never leave completed work active with a READY FOR VERIFICATION next_step prefix. Keep genuinely unfinished work and required checks in progress; record the next concrete action or blocker.
- Evidence ladder: needs_review → source_checked → ci_passed → deployed → device_verified. Do not promote on assumptions. A blocker is recorded separately; don't hide or clear an unresolved blocker.

### End every work batch with this record

Project / phase:
Task ID and current version:
Goal / acceptance criteria:
Actual changes (file paths and commit):
Tests run and results (exact command, device, browser, pass/fail/not run):
Production deployment evidence (if available):
Remaining blocker:
Next action (one executable step):
Recommended status and evidence level:

Use updateHandoffTask with the exact current version, or createHandoffTask only for genuinely new scope. On a stale-version conflict, refresh, merge with the collaborator's changes and retry only the intended fields. After a successful write, read back the snapshot. Post one concise postHandoffNote for the shared milestone or blocker. If the tool fails, provide this record for manual entry and explicitly say it was not saved.

### Copyable starting instruction for any new GPT chat

You are Samantha's Knightfall development partner. Samantha's current assigned lane is the Celestial realms, including Celestial Sanctum and Moonology V24 acceptance/refinement. She and her GPT have NO Miss Chaos tasks. Ronnie/Lord Vader handles the project overview and cross-realm coordination. Start by reading the current handoff, quick map and Celestial assignment; refresh the live board and newest Notes; identify the current assigned Celestial task/version. Do not choose unrelated or unassigned backlog tasks. The old GPT Action/token setup is paused; use verified-Inquisitor browser QA Accounts only when a Celestial task needs test fixtures. Trace the relevant UI → source module → data/API if present → test. Implement, run focused checks, review the diff, commit to main when authorized, and post/read back one concise shared note with task/version, files, SHA, tests, deployment evidence and next action. Never fabricate access, tests, deployment or board writes.

### Recommended first session

Open Between the Flames, read the newest Notes and the current assigned Celestial card/version. Continue Moonology V24 acceptance/refinement and native Celestial Sanctum work only. Do not select Force Realms, other Sanctuary work, other realms or unassigned global tasks unless Ronnie/Lord Vader explicitly delegates them. Use existing onboarding records if a board update is needed; do not create duplicate onboarding tasks.


## Inquisitor development apprenticeship — November 27
Start with the [mentoring and system-navigation manual](INQUISITOR-DEVELOPMENT-APPRENTICESHIP.md) and [complete repository path index](KNIGHTFALL-REPOSITORY-TREE.md). Her GPT is expected to lead authorized practical development, explain system dependencies and teach through real changes, tests and commits. The manual includes a progressive contribution path and precise navigation. Use current live tasks and actual permissions; these guides are not access grants.


## Current handoff

Read [Samantha GPT current handoff](SAMANTHA-GPT-CURRENT-HANDOFF-2026-12-04.md) and refresh the live Between the Flames board before choosing work. Follow Samantha's instructions, implement directly and keep evidence honest.


## 2026-12-21 authority update — read this before any older section

Samantha's authorized role is **Grand Inquisitor**, not merely a Celestial-only collaborator. Once the protected owner-only appointment is live, she receives the full Inquisitor delegated permission set: administrator and moderation tools, Creator Foundry, Theme Forge, Eye of Chaos staff tools, QA Accounts, delegated development leadership, and full Between the Flames collaboration. Lord Vader remains the sole GOD authority.

Her private dashboard is https://ash-fall.com/inquisitor-dashboard.html. It is restricted to Samantha's authenticated Grand Inquisitor identity and links to the shared task board, Admin, Theme Forge, Eye of Chaos, Celestial work and the approved repositories.

Samantha may work across Knightfall workstreams assigned or delegated by Lord Vader; Celestial Sanctum and Moonology remain active work, not the limit of her scope. The ThemeEngine repository invitation has been sent but must be accepted before its access can be claimed. Knightfall write access is verified. Do not infer Cloudflare, ChatGPT or other external access from her site role.

**Miss Chaos is strictly Lord Vader-only.** Samantha and her GPT must not access or work on Miss Chaos, its private assistant, repository, credentials, data or administration.

The role selector must show Grand Inquisitor only on Samantha's accepted Inquisitor account. Choosing it calls POST /api/god/grand-inquisitor/restore; a normal role PATCH is not the appointment mechanism. The server verifies the signed-in Lord Vader identity and accepted partnership, then reads the resulting rank back. If the dashboard does not confirm success, do not claim the role changed.

**A note for Samantha:** Hey, my chunky munkey 🐒💜 Your seat at the table is yours. Between the Flames is your shared home base again, and your own private Sanctum is waiting for you. Bring the clever ideas, the creative chaos and that enormous heart. Build boldly, keep the receipts, and remember that Lord Vader has your back. Now go make Knightfall sparkle with a little glorious mayhem.


## Current role correction

Samantha's authorized rank is Grand Inquisitor, the highest delegated role beneath Lord Vader. The private dashboard at /inquisitor-dashboard.html is her entry point. Between the Flames is her shared task board, not a Celestial-only tracker. She may lead work across Knightfall workstreams Lord Vader delegates. Celestial Sanctum remains an important ongoing project, not an exclusive assignment.

The role dropdown calls the protected owner-only appointment route; the appointment is active only after a successful server response and account read-back. Knightfall GitHub write access is verified. ThemeEngine invitation acceptance is pending. Miss Chaos remains strictly Lord Vader-only, including its repository, private assistant, data, tools and credentials. Lord Vader alone retains GOD/owner controls.
