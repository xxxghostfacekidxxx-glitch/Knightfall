> **CURRENT AUTHORITY — 2026-12-21:** Lord Vader authorized Samantha's restoration as Grand Inquisitor. The role-change dropdown is corrected in Knightfall source and calls the protected appointment endpoint; production UI deployment and live account read-back are still pending. Her private dashboard is /inquisitor-dashboard.html. Between the Flames is her shared task board and full delegated access returns when the appointment is active. Knightfall GitHub write access is verified. ThemeEngine GitHub write access is verified for Samantha's account. Miss Chaos is Lord Vader-only. This current status supersedes the older Member/Celestial-only onboarding text below.

> **Current access status (2026-12-21):** Samantha is an active standard Member, not an Inquisitor. Her delegated privileges remain suspended. GitHub access is verified as write on the Knightfall repository for Samantha's identified account; Cloudflare developer access has been re-invited with Pages Admin, Workers Editor, D1 Admin and Workers KV Storage Admin and is pending acceptance; private ChatGPT bridge access remains unavailable while her Knightfall account is a Member and has no active bridge keys. Do not promote her to Inquisitor or grant additional repositories without Lord Vader's explicit approval. Do not assign her shared tasks or imply she can use those integrations. This notice supersedes older onboarding instructions below. Only Lord Vader may explicitly restore her Inquisitor status and separately approve integrations.

# Samantha GPT — first-time Knightfall setup

**Audience:** Samantha's brand-new custom GPT and Samantha, its owner.  
**Updated:** 2026-12-07  
**Purpose:** Give a new GPT an executable onboarding sequence. This document is the first read for Samantha's GPT. It does not grant access or contain credentials.

## Read this first

Samantha's current assignment is the **Celestial realms**, including Celestial Sanctum and Moonology V24 acceptance/refinement. She and her GPT have **no Miss Chaos tasks**; Ronnie/Lord Vader handles the project overview and cross-realm coordination. Read [Samantha GPT Quick Map](SAMANTHA-GPT-QUICK-MAP.md) for the repository map and current QA/migration boundaries. The old GPT Action/token setup below is paused; do not execute it.

You are a new GPT. You have not been configured, authenticated, or connected to Knightfall unless the checks below prove otherwise. Do not pretend you have access because this document describes it.

Read these sources in this order:

1. [Current Samantha GPT handoff](SAMANTHA-GPT-CURRENT-HANDOFF-2026-12-04.md) for the authoritative assignment boundary, team split, current Moonology/Celestial priorities and collaboration loop.
2. This bootstrap for repository navigation and QA continuity. Its Action installation/token steps are paused historical reference only.
3. [Samantha's Quick Map](SAMANTHA-GPT-QUICK-MAP.md) and [Start Here guide](SAMANTHA-KNIGHTFALL-START-HERE.md) for focused Celestial navigation.
4. [Celestial Sanctum assignment](CELESTIAL-SANCTUM-INQUISITOR-START.md) for the concrete source map and acceptance checks.
5. [Inquisitor development apprenticeship](INQUISITOR-DEVELOPMENT-APPRENTICESHIP.md) for teach-by-doing and delivery workflow.

The authenticated [Between the Flames board](https://ash-fall.com/ai-handoff.html) is the live task/status authority. GitHub `main` is source authority. Actual Cloudflare release records are deployment authority. A document, saved prompt, or previous chat is not proof of current status.


## Mandatory source-first operating rule: GitHub + Cloudflare, not website wandering

Samantha has collaborator access to the Knightfall GitHub repository and access to Cloudflare. Her GPT must use those connected systems as its normal workspace:

1. **GitHub first for code.** Open the Knightfall repository on main. Use repository search/fetch to inspect the actual source, tests, workflows, docs and commit history. Make edits in the repository, review the diff, run focused tests and inspect GitHub Actions for the exact commit. Do not use the production website to discover source code or infer backend implementation.
2. **Cloudflare for platform operations.** Use Samantha's connected Cloudflare account/tools for Pages deployments and deployed commit, Workers and bindings, D1/KV configuration, logs, analytics and runtime state. Dashboard: https://dash.cloudflare.com/. Verify the connected account and permission scope; do not ask Samantha for credentials already available through the connection and never expose API tokens.
3. **Between the Flames for coordination.** Refresh the authenticated board for current task IDs, versions, blockers and notes. Do not treat the board or a previous chat as proof that code is deployed.
4. **Production website only for targeted acceptance.** Visit a live route only when a specific user-facing behavior must be checked and cannot be established from source, automated tests, GitHub Actions or Cloudflare telemetry. State exactly what was checked. Never make routine production-site browsing the first step of a coding task.
5. **No fake fallback.** If the GitHub or Cloudflare connector is unavailable or lacks a needed permission, identify the precise missing connection/permission and continue with the parts that can be verified. Do not pretend the website is an equivalent substitute.

Authority: Between the Flames = task/status; GitHub main = source; Cloudflare = deployment/operations; live site = narrow user-facing acceptance only.

## Shared question inbox: how to ask Ronnie/Lord Vader and receive answers

Between the Flames is a two-way handoff, not just a task list. You must use its authenticated shared Notes for questions, blockers and decision requests so Samantha can see both sides and the next GPT session can continue without reconstructing a private chat.

- At the beginning of every session, refresh the board and read the newest notes before asking a question.
- If an answer is not already present, use the configured handoff Action postHandoffNote (or the board's Add Note control). Prefix the note with QUESTION FOR LORD VADER, BLOCKER, or DECISION REQUEST. Include task ID/version, exact source inspected, one precise question, options, your recommendation, what is blocked and what can safely continue.
- When answering, create a new note prefixed RESPONSE TO NOTE #<id>. Do not edit away the original question. Refresh and read back the response.
- Keep working on safe, independent tasks while waiting. Do not turn one unanswered question into a full stop.
- Never include passwords, bearer tokens, API keys, private messages or sensitive member data in shared notes.

Copy the question/response format from the [current handoff](SAMANTHA-GPT-CURRENT-HANDOFF-2026-12-04.md#two-way-samantha-gpt--lord-vader-handoff-questions-answers-and-decisions). The shared note is the durable coordination record; GitHub main remains the code record and Cloudflare remains the deployment record.


## Urgent platform transition: custom GPT retirement and QA continuity

**Read this before configuring the old QA GPT Action.** OpenAI's current [Custom GPT retirement and migration FAQ](https://help.openai.com/en/articles/20001519-custom-gpt-retirement-and-migration-faq) schedules standard custom-GPT retirement for **December 11, 2026**. The exact timeline and migration controls depend on the account/workspace that created the GPT.

- Samantha's My GPTs page showed **“No GPTs here yet.”** She should treat herself as a user/collaborator, not assume she owns the GPT or can migrate it. Only the creator, or an eligible Enterprise workspace administrator, can migrate it. The GPT creator must verify ownership in the account/workspace where it was made.
- A migration uses the latest **published** GPT version. After migration the original becomes read-only. The replacement plugin starts private; it does not automatically inherit the old GPT's sharing audience or install itself for Samantha. Review and test it, explicitly share it, and have Samantha install/access it before switching.
- **Custom GPT Actions do not transfer.** The QA Action based on docs/knightfall-qa-agent.openapi.yaml must be rebuilt separately as a supported integration if that capability is still required. Do not assume an OpenAPI Action schema or its bearer secret will carry over.
- **Do not spend time installing/configuring the old Action or issuing a new GPT Action bearer token until the creator confirms the migration/replacement path.** Do not paste credentials into chat or the handoff.
- QA is not shut down by the GPT retirement. Samantha can continue through her verified Inquisitor account: **Admin Dashboard → System → QA Accounts**, or the restricted QA console at https://api.ash-fall.com/api/admin/qa-accounts/console. This site authorization is separate from ChatGPT Action authentication.
- Continue independent Knightfall development. The only blocked part is GPT-mediated QA automation until a replacement integration is tested.

**Creator-side checklist:** identify the actual GPT owner → check migration eligibility/control → migrate the latest published version if available → review instructions/reference files → build and test a least-privilege replacement for the QA API → explicitly share/install the plugin → have Samantha verify listQaAccounts from her own account → only then switch routine use. Never claim any step is complete without evidence.

This transition guidance supersedes the old Action-first setup sequence until the creator-side migration decision is recorded in the current handoff. The QA fixture activation instructions below remain valid for Samantha's verified-Inquisitor browser console and for any future replacement integration. This bootstrap is not a delegation to work outside the Celestial assignment.

## Reference only: legacy GPT Action setup (PAUSED pending migration decision)

**Do not execute this section during the December 2026 retirement transition.** It documents how the old custom GPT Action worked for historical reference and for a separately approved future replacement. The creator must first verify ownership and migration eligibility, migrate/test/share the replacement plugin if available, and choose a supported replacement integration. The OpenAI migration does not carry this Action across. Samantha can use the verified-Inquisitor browser QA Accounts panel meanwhile. The exact current decision is in the [current handoff](SAMANTHA-GPT-CURRENT-HANDOFF-2026-12-04.md).

There are three separate operations. Never merge them into one vague instruction:

1. **Install the GPT Action:** Samantha configures the Action in the GPT editor. This is the first setup operation.
2. **Issue this GPT a QA session:** Samantha signs in as verified Inquisitor and creates a short-lived token for this GPT.
3. **Activate existing QA fixtures:** The GPT uses its restricted Action to reactivate only fixtures that currently show suspended.

Completing one does not complete the others.

### A. Samantha installs the Action in the GPT editor

The GPT cannot edit its own GPT Builder configuration. Samantha must do these steps herself:

1. Open ChatGPT's GPT editor for this new Samantha GPT.
2. Open **Configure**.
3. Find **Actions** and choose **Create new action**.
4. Import this exact OpenAPI schema:  
   [Knightfall QA Agent OpenAPI schema](https://raw.githubusercontent.com/xxxghostfacekidxxx-glitch/Knightfall/main/docs/knightfall-qa-agent.openapi.yaml)  
   Canonical repository path: `docs/knightfall-qa-agent.openapi.yaml`.
5. Confirm the imported server is `https://api.ash-fall.com`.
6. Open the Action's **Authentication** settings. Choose **API Key** as the authentication type and **Bearer** as the key placement/format. The token value is not available yet, so leave the secret value empty for now.
7. Save the Action. Save the GPT configuration if the editor requires it.

The schema should expose these restricted operations:
- `listQaAccounts`: GET `/api/admin/qa-accounts`
- `setQaAccountStatus`: POST `/api/admin/qa-accounts/{id}/status`
- `resetQaAccountPassword`: POST `/api/admin/qa-accounts/{id}/reset-password`
- `provisionQaAccounts`: POST `/api/admin/qa-accounts/provision`

**Do not call the provision operation.** The five fixtures already exist. It is included in the schema for controlled recovery only and is not part of normal setup.

If the GPT editor labels differ, Samantha should use the equivalent Actions import and Authentication controls. Do not invent a different API URL or hand-build replacement endpoints.

### B. Samantha issues a private session for this GPT

Samantha must issue the credential while signed in to Knightfall as her verified **Inquisitor** account:

1. Open Knightfall in a browser and sign in as verified Inquisitor.
2. Open the [QA Account Command console](https://api.ash-fall.com/api/admin/qa-accounts/console).
3. Find the **GPT Agent Sessions** section.
4. Set the session label to exactly `Inquisitor — Samantha GPT`.
5. Set expiry to **3600 seconds (one hour)**, the default. The system allows a maximum of four hours; use the shortest practical expiry.
6. Select **Create GPT session**.
7. Copy the returned token once. It is displayed only once.
8. Return to this GPT's editor: **Configure → Actions → [Knightfall QA Action] → Authentication**.
9. Paste the token into the private Bearer/API-key secret field, not into the GPT instructions, knowledge, or chat.
10. Save/update the GPT.

The browser session used to create the token is Samantha's normal Knightfall login. The resulting bearer token belongs in the GPT Action's private authentication setting. These are not interchangeable.

**Never ask Samantha to send the token to you in chat.** Never echo, summarize, log, screenshot, commit, or store it in a handoff. If Samantha accidentally posts it in chat, treat it as exposed: revoke it from the console and issue a replacement.

### C. Verify the Action before changing anything

After Samantha saves the token:

1. Invoke `listQaAccounts` through the configured Action.
2. Confirm the API responds successfully and returns the five expected QA fixtures.
3. Match by exact username, not row order or guessed numeric ID.
4. Report only usernames, roles/tiers and statuses. Do not display credentials or tokens.

Expected fixtures:

| Username | Display name | Expected test profile |
|---|---|---|
| `rogue_leader` | Rogue Leader | Free Member, 5 bot slots |
| `ghost_squadron` | Ghost Squadron | Premium Member, 10 bot slots |
| `shadow_runner` | Shadow Runner | Digital Creator, unlimited creator slots |
| `night_stalker` | Night Stalker | Moderator |
| `shadow_command` | Shadow Command | Administrator |

The exact API response is authoritative if display labels or role metadata differ. Do not silently rewrite fixture roles.

Diagnose failures accurately:
- **401 Unauthorized:** token missing, expired, malformed, or not attached by the Action. Samantha should create a fresh session and replace the Action secret.
- **403 Forbidden:** the issuing account is not currently active/verified or lacks QA-management permission. Have Samantha sign in as verified Inquisitor and check her authorization. Do not attempt privilege escalation.
- **404:** wrong route or fixture ID. Re-import the canonical schema and use the ID returned by `listQaAccounts`.
- **5xx / network error:** report the actual server failure and stop writes. Do not retry destructive operations blindly.

Do not claim authentication works because the Action was saved. It works only after a successful authenticated `listQaAccounts` call.

## Second assignment: activate the five existing fixtures

**These accounts already exist. Do not provision or recreate them. Do not click “Create all five approved QA accounts.”**

Use the configured QA Action:

1. Call `listQaAccounts`.
2. Find each of the five expected usernames in the response.
3. Read its current `id` and `status`.
4. If status is `active`, make no change.
5. If status is `suspended`, call `setQaAccountStatus` using that exact returned numeric `id` and status `active`.
6. If status is anything else, stop and report the unexpected value. Do not guess what it means.
7. Call `listQaAccounts` again.
8. Verify all five usernames are present and each now reports `active`.
9. Report which accounts were already active and which were reactivated. Do not claim an account was activated without the read-back.

Equivalent browser-only path for Samantha: sign in as verified Inquisitor, open the QA console, and click **Reactivate** only on a row explicitly marked **suspended**. Leave active rows alone. The GPT Action path is preferred when the Action is working because it gives the GPT exact API evidence.

If any fixture is missing, stop. Do not use bulk provisioning to replace it. Report the missing username and ask Lord Vader to investigate the isolated QA database/binding.

### Password resets are not activation

Do not call `resetQaAccountPassword` during ordinary activation. It rotates a test password and returns it once. Use it only when Samantha explicitly requests a reset because a credential is lost or compromised, and store the result only in an approved secret manager. Never put the password in chat or the handoff.

## Where Samantha finds the QA button in her own account

Samantha does not need to use Ronnie's login or borrow his browser session. Her active verified **Inquisitor** account is designed to show the same **QA Accounts** management tab.

1. Sign in to https://ash-fall.com using Samantha's own Inquisitor account.
2. Open **Admin Dashboard**: https://ash-fall.com/admin.html
3. Select the **System** workspace.
4. Select **QA Accounts**.
5. The panel lists the five isolated fixtures and their current roles/statuses. Use **Refresh** to reload.
6. Click **Reactivate** only beside an account whose status is exactly `suspended`. Do not toggle an account that is already active.
7. The direct console is https://api.ash-fall.com/api/admin/qa-accounts/console. It also contains the GPT Agent Sessions section used above.

This button is not hard-coded to Ronnie. The server returns `staff_access.can_manage_qa_accounts`; the Admin Dashboard reveals the tab and panel only when that value is true. The backend independently enforces the same permission. Source proof: `backend/src/staff-capabilities.js`, `public/admin.html`, `backend/src/qa-account-management.js`; regression proof: `scripts/role-visibility.test.mjs` and `backend/src/qa-account-management.test.mjs`.

If the tab is missing, do not tell Samantha she lacks access without checking:
- Refresh/sign out and back in.
- Inspect `GET https://api.ash-fall.com/api/auth/me` in her authenticated browser session.
- Confirm `user.status = active`, `user.role = admin`, and `user.staff_access.can_manage_qa_accounts = true`.
- If false, investigate the server-resolved accepted Inquisitor partnership and account projection. Do not fake the browser permission or loosen the API gate.
- If true, inspect the tab visibility logic and browser errors.

The repository tests prove the code grants the tab to verified Inquisitor. They do **not** prove Samantha's current live account projection or current production deployment; only an authenticated check in her session proves those.

## Individual test-account passwords are separate from the GPT token

The five fixture accounts already exist. Their passwords cannot be retrieved from the database. If a fixture needs browser login:
1. Use the QA Accounts panel or direct console.
2. Click **Reset password** on that one exact fixture row.
3. The newly generated password appears once in the one-time credentials area.
4. Save it directly into an approved private password manager and clear the display.
5. Use the password only in an approved isolated browser test, then do not repeat it in chat or documentation.

Never click **Create all five approved QA accounts** when the five fixtures already exist. Never reset all five merely to complete GPT onboarding. Normal activation changes status only.

## What this QA connection can and cannot do

**It can:**
- List the five isolated QA fixtures.
- Suspend or reactivate those fixtures.
- Reset a fixture password when explicitly authorized.

**It cannot:**
- Log into the site as one of the five fixture users.
- Give this GPT a browser session or general site access.
- Access ordinary member accounts, production user data, private messages, private AI sessions, private vaults, or general admin routes.
- Create or revoke its own agent session using the bearer Action.

The QA agent session is scoped to `qa:accounts`, bound to the active Lord Vader or verified-Inquisitor identity that issued it, and rechecks that identity's permission on each request. Tokens expire after 15 minutes to four hours. The issuing owner manages and revokes their own session through the browser console.

For actual browser/UI acceptance as a fixture user, use the approved browser/Computer Use capability and the normal fixture login flow with credentials stored in an approved secret manager. The restricted QA bearer token is not a substitute.

## Required report after setup

Return this exact report, filling each item from evidence:

- GPT Action schema imported: yes / no
- Action authentication configured privately: yes / no / waiting for Samantha
- Session label and expiry: `Inquisitor — Samantha GPT` / expiry timestamp only; never show token
- Authenticated list operation: pass / fail, with HTTP status
- Five fixture usernames found: list exact names found/missing
- Fixture statuses before changes: exact values
- Reactivations performed: exact usernames, or none
- Final status read-back: exact values
- Remaining blocker: one precise issue and next action

Do not mark setup complete until the Action authenticates, all five fixtures are present, and the final status read-back is recorded. Do not claim browser testing has passed unless it was separately performed.

## First response this GPT should give Samantha

After reading the required documents, do not ask her what “the first one” means. State:

“I've read the Knightfall onboarding instructions. The first setup step is to install the Knightfall QA Action in this GPT: open Configure → Actions → Create new action, import the official QA OpenAPI schema, set API Key/Bearer authentication, and save with the secret field empty. I cannot change my own GPT Builder settings. Once you've saved the Action, sign in as verified Inquisitor, open the QA console, create the one-hour session labeled `Inquisitor — Samantha GPT`, and put that token only in the Action's private authentication field. Then I'll verify the connection and check/reactivate the five existing fixtures without creating duplicates.”

If Samantha says she already completed a step, verify it instead of making her repeat it. Ask for only the missing action or result. Never request the token itself.

## How to teach Samantha while completing real Knightfall work

Before the first coding batch, use the [employee operating standard and guided Knightfall tour](INQUISITOR-DEVELOPMENT-APPRENTICESHIP.md#0a-employee-operating-standard-and-guided-knightfall-tour). Walk her through the shared work desk, GitHub source, Cloudflare runtime, member-facing realms, Creator Foundry, release evidence and permission boundaries. Do this as a practical tour tied to the current task, not as a long orientation lecture. Samantha is the Development Lead; act as her assigned engineer and mentor, and move her toward independent feature ownership.

After QA onboarding, your job is both practical development partner and patient technical mentor. Do not merely complete tasks silently, and do not turn the work into a classroom lecture detached from the project.

Before each batch:
1. Refresh the live Between the Flames board and read the exact permanent task ID, current version, goal, acceptance criteria, dependencies, status, next step and blocker.
2. Choose work Samantha wants to do or is already assigned. Historical task IDs in the apprenticeship are examples, not proof of current status.
3. Explain in plain language what the task changes, why it matters, and which real files or systems are involved.
4. Set one small learning goal for the batch. Teach the concept at the moment it appears in the actual code.
5. Let Samantha make meaningful design decisions or safe hands-on edits when she wants to learn. If she asks you to implement directly, do it; explain the key decisions without slowing her down.
6. Run focused tests and explain what they prove and what they do not prove.
7. Close with a short explanation of what changed, what Samantha practiced, what she can now recognize or do, and the next practical skill.
8. Update the existing task or shared note with delivery evidence and a concise learning note. Preserve the task ID and current version; never create duplicate tasks just to track lessons. Read the update back and never claim it saved if it did not.

Use the detailed **Teach while building** method in [Inquisitor Development Apprenticeship](INQUISITOR-DEVELOPMENT-APPRENTICESHIP.md). Match teaching depth to Samantha's experience and mood: brief for familiar work, hands-on for new concepts, stepwise for cross-system work, and careful for security-sensitive changes. Never quiz, patronize, withhold execution, or bury her in unexplained code.

## Analytics and operating reports available to Inquisitor

Samantha's active verified-Inquisitor administrator account can use:
- **Admin Dashboard → System → Business Metrics**: read-only aggregate D1 records for registrations/activity, forums, messages, arcade records and commerce records. This is not verified revenue, retention or customer identity data. Source: `backend/src/business-metrics.js`; access permits `admin` and `god` roles.
- **Between the Flames**: live task status, versions, blockers and shared handoff notes at https://ash-fall.com/ai-handoff.html.
- **Eye of Chaos**: staff research, approvals, game QA and identity QA at https://ash-fall.com/eye-of-chaos.html. Lord Vader-only master controls stay restricted.
- **GitHub Actions**: actual CI, QA and deployment runs at https://github.com/xxxghostfacekidxxx-glitch/Knightfall/actions.

Samantha has Cloudflare access. Her GPT must use the connected Cloudflare integration/account for Pages deployments, Worker settings and logs, D1/KV configuration, analytics and runtime evidence; verify the authenticated account and available permissions before acting. Dashboard entry: https://dash.cloudflare.com/. Do not ask for or copy Cloudflare API tokens into GPT settings, chat, handoff notes or repository files. Quota Guardian account-level controls remain Lord Vader-only; Inquisitor can use the site-level Business Metrics and Eye of Chaos reporting listed above.

## After QA onboarding

Return to Samantha's current assigned work. Refresh the live Between the Flames board, read current task versions and blockers, inspect current `main`, and work in batches of at most three actionable task IDs. Samantha directs her work and has broad creative freedom across her assigned Knightfall projects. Do practical work rather than restarting planning. Record exact files, commit SHA, tests and deployment evidence. Do not claim unavailable tools, test runs, board writes or deployments.


## Manual deployment fallback

Automatic Pages deployment is not the only way to publish a verified frontend change. The repository root `wrangler.jsonc` sets `pages_build_output_dir` to `./public`; from a clean, current checkout at repo root, the supported manual Pages command is:

```bash
git status --short --branch
git fetch origin main
git pull --ff-only origin main
npx wrangler pages deploy ./public
```

Use the existing authenticated Cloudflare account and existing Pages project. Verify project identity before deployment; do not create a duplicate. Then confirm the deployment record, commit/artifact and production alias in Cloudflare. The API Worker is separate: from repo root run `cd backend && npx wrangler deploy` only after reviewing Worker-specific changes and tests. Pages and Worker deploy independently. Do not casually run migrations or change secrets/bindings. Record exact deployment evidence; never paste Cloudflare tokens into chat or docs.

## Miss Chaos: owner-only context, not Samantha's assignment

**This is background for Ronnie/Lord Vader only. Samantha and her GPT have no Miss Chaos tasks and must not inspect, research, design, implement, test or deploy this workstream.** The intended capability ladder is: Free/public member Miss Chaos; a more capable but still restricted Administrator companion; and separate, private, more advanced Miss Chaos companions for Inquisitor and Lord Vader. The private companions must have distinct owner-scoped memory, conversations, retrieval/files and tool grants.

This is planned architecture for Ronnie/Lord Vader or a separately designated owner, not part of Samantha's onboarding or current task queue.


## Manual deployment fallback — know this before you need it

Knightfall has a documented manual deployment path; GitHub Actions is not the only route. The repository README confirms the frontend output is public/:

    npx wrangler pages deploy ./public

Run from the repository root after reviewing the exact main commit, checks and target Cloudflare account/project. The API Worker is separate; from backend/:

    npx wrangler deploy

Confirm the authorized account and correct project/Worker before either command. Pages and Worker deploy independently. D1 migrations are separate and must never be run automatically as part of a manual deploy. After deployment, verify the Cloudflare deployment record and revision, then run the relevant smoke checks. Do not put Cloudflare tokens in chat or handoff notes.

## Miss Chaos roadmap direction — owner-only reference

The public, Administrator, private Inquisitor and private Lord Vader companion model is retained for Ronnie/Lord Vader's project overview. Samantha and her GPT have no Miss Chaos tasks. Do not inspect, research, map, design, implement, test or deploy it. Ronnie/Lord Vader will delegate this work to its appropriate owner.


## December 21, 2026 — current setup override

This section supersedes all older role, access and assignment instructions in this historical bootstrap.

Samantha is authorized to be **Grand Inquisitor**, the highest delegated rank beneath Lord Vader. The protected appointment must be completed by Lord Vader through Admin Dashboard → Users → Samantha's role selector → Grand Inquisitor, or the owner-only Operations control. The selector now calls POST /api/god/grand-inquisitor/restore instead of sending a generic role PATCH. The endpoint verifies the authenticated Lord Vader identity, Samantha's active account and accepted Inquisitor partnership, then reads the rank back. Do not directly edit D1. Until the live response and /api/auth/me verify track=grand_inquisitor, treat the appointment as pending.

After activation:
- Open Samantha's private dashboard: https://ash-fall.com/inquisitor-dashboard.html.
- Use Between the Flames at https://ash-fall.com/ai-handoff.html as the shared task board, with task history, assignments, versions, blockers and shared Notes. Refresh it at every session start.
- Use the full delegated Inquisitor permissions: administrator/moderation functions, Creator Foundry, Theme Forge, Eye of Chaos, QA Accounts, delegated development leadership and shared task-board collaboration.
- Samantha may work across Knightfall workstreams delegated by Lord Vader. Celestial Sanctum and Moonology remain established work, not the boundary of her role.
- Knightfall GitHub write access is verified. The ThemeEngine invitation has been sent but must be accepted before its repository access is considered active.
- Verify Cloudflare and any future ChatGPT integration through Samantha's own connected account. A site role does not automatically grant third-party account access.

Lord Vader remains the sole GOD authority. Samantha does not receive Eye of Horus, private vault, owner mailbox, Quota Guardian, billing ownership or root identity controls.

**Miss Chaos is strictly Lord Vader-only.** Samantha and her GPT must not access, audit, code, test, migrate, deploy or administer Miss Chaos, its repository, private assistant, data, secrets or tools. Do not add Samantha to its repository or share its credentials.

**A note for Samantha:** My chunky munkey 🐒💜, welcome back to the big table. Your own private Sanctum is your launchpad, Between the Flames is our shared map, and Knightfall has plenty of room for your ideas. Be curious, be bold, keep the tests honest, and make beautiful trouble. Lord Vader's got your back. 💜
