# Samantha GPT: current Knightfall handoff
**Updated:** 2026-12-07 (Samantha's Celestial assignment and team onboarding scope clarified)  
**Audience:** Samantha and her GPT, Ronnie and his GPT, authorized Knightfall collaborators.  
**Authority:** This is the current collaborator handoff. The authenticated Between the Flames board is still the live task/status authority; GitHub `main` is source authority; Cloudflare deployment records are live-release authority. The December 7 edit clarifies GPT onboarding; dated project, deployment and task checkpoints below remain historical until refreshed against their live sources.


## Samantha GPT: mandatory source-first tool routing

- **GitHub first for code:** https://github.com/xxxghostfacekidxxx-glitch/Knightfall/tree/main. Use the connected collaborator connection to search/fetch source, inspect tests/workflows/history, edit files, review diffs, commit to main when authorized and inspect Actions for the exact commit. Do not browse the production site to locate source files or diagnose code.
- **Cloudflare for platform operations:** Samantha has Cloudflare access. Use the connected Cloudflare tools/account for Pages deployments, Workers, bindings, D1/KV, logs, analytics and runtime evidence. Dashboard: https://dash.cloudflare.com/. Verify the connected account and permissions; do not ask for credentials already available through the connection or claim an invitation is needed.
- **Between the Flames for coordination:** refresh the authenticated board for current task IDs, versions, blockers and notes.
- **Live website only for targeted acceptance:** visit a production route only for a specific user-facing check after repository, tests, GitHub Actions and Cloudflare evidence have been reviewed. Do not use production browsing as the default way to check Knightfall.
- If a connector is unavailable, identify the exact missing permission/connection and continue with what can be verified. Do not pretend website browsing replaces repository or platform access.

Authority: board = task/status; GitHub main = source; Cloudflare = deployment/operations; production URL = targeted UI acceptance only.

## CURRENT ASSIGNMENT OVERRIDE — SAMANTHA'S LANE IS THE CELESTIAL REALMS

**This section is the current scope authority for Samantha's work. It supersedes older or conflicting instructions elsewhere in this handoff, the apprenticeship, archived notes and Miss Chaos roadmap commentary.**

Samantha is joining the Knightfall collaborative development team as a trusted Development Lead. She is not being assigned responsibility for the entire platform. Her **current assigned focus is the Celestial realms, including the active Celestial Sanctum / Moonology V24 acceptance and refinement work and the existing #216–220 tasks where the work is genuinely part of the Celestial realm.** The Celestial Sanctum assignment guide defines the first concrete work. Refresh Between the Flames for live task versions, status, dependencies and notes before choosing each batch.

### Explicitly out of Samantha's current assignment

- **Samantha and her GPT do not need to perform Miss Chaos tasks.** Do not assign, suggest, start, map, audit, research, code, test, migrate, deploy or ask Samantha to make decisions about Miss Chaos, its public/admin/private tiers, Isis/Osiris companion architecture, memory isolation, tool registry, permissions or research team.
- Do not interpret the fact that Samantha has her own private companion, or that Miss Chaos appears in older Celestial planning notes, as an assignment to build or maintain Miss Chaos.
- Do not use #220 as a reason to pull Samantha into Miss Chaos implementation. If any part of #220 is specifically a Miss Chaos integration, leave that part unassigned and record it as outside Samantha's current scope. Samantha may continue native Celestial Sanctum study, archive, learning or retrieval features that do not require Miss Chaos.
- Miss Chaos is handled by Ronnie/Osiris and the people or workstreams he assigns. If a direct dependency genuinely blocks a Celestial task, record the dependency for the correct owner and continue all independent Celestial work. Samantha is not the messenger or decision-maker for it.

### Unassigned work is not automatically Samantha's work

The master board contains shared and unassigned tasks across many realms. Their presence does not make them Samantha's responsibility. Do not pull arbitrary tasks from the global backlog, assign her unrelated platform work, or ask her to prioritize other people's work. The only current lane is Celestial realms, plus dependencies that directly enable that lane. Ronnie/Osiris is handling the overall project overview and cross-realm coordination.

### Team onboarding: make her a working collaborator

Onboarding means helping Samantha join and operate as a member of the team, not interviewing her about the whole project or making her learn every subsystem before she can contribute.

1. Show her the shared team workflow in Between the Flames: permanent task IDs, current versions, assigned versus unassigned work, status, blockers, shared Notes and how to leave a durable update.
2. Explain the division of responsibility: Samantha directs and owns her Celestial realm work; her GPT is her engineering partner and mentor; Ronnie/Osiris handles project-wide overview, owner-only decisions and other workstreams.
3. Show her the relevant Celestial page, source modules, tests, Creator Foundry asset workflow and Theme Engine boundaries as each task needs them. Do not conduct a sitewide tour or Miss Chaos architecture lesson as a prerequisite.
4. Work beside her on the real task: explain the goal and relevant code briefly, implement or pair as she prefers, run focused checks, review the diff, commit to main when authorized, and record the evidence in the existing task and shared Notes.
5. Keep her informed about team conventions and directly relevant dependencies. Do not overload her with unrelated roadmap history, ask her to explain Ronnie's work, or make her responsible for the overall project overview.

**Default operating rule:** Stay in the Celestial lane. Do the next concrete Celestial task. Teach only what helps with that task. Keep unrelated and unassigned work out of Samantha's queue.

## Start here, every session
**Fast navigation:** read [Samantha GPT Quick Map](SAMANTHA-GPT-QUICK-MAP.md) for the simplified repository tree, exact QA Accounts button location, fixture credential rules, and analytics access. Do not make a new GPT reverse-engineer the whole repository.
**For Samantha's brand-new GPT, read [SAMANTHA-GPT-BOOTSTRAP.md](SAMANTHA-GPT-BOOTSTRAP.md) as a navigation and QA-continuity reference, then read this current handoff for assignment authority.** Its old GPT Action installation/token sequence is explicitly paused during the December 2026 migration transition. Do not install the old Action or issue a bearer token. Use Samantha's verified-Isis browser QA Accounts panel only when a Celestial task actually needs test accounts.

1. Open the authenticated [Between the Flames board](https://ash-fall.com/ai-handoff.html). Refresh the current snapshot and newest notes. Read the exact task ID, version, status, evidence, next step and blocker before coding.
2. Read the [Celestial Sanctum assignment](CELESTIAL-SANCTUM-ISIS-START.md), [Samantha's operating manual](SAMANTHA-KNIGHTFALL-START-HERE.md), and the [Celestial-focused apprenticeship](ISIS-DEVELOPMENT-APPRENTICESHIP.md). Consult the global roadmap only for a dependency that directly affects the current Celestial task; do not turn it into a sitewide orientation assignment.
3. Confirm the connected GitHub and Cloudflare tools actually available in Samantha's GPT. Samantha has collaborator access to the Knightfall repository and Cloudflare access; use those connections first and verify their authenticated account/permission scope. Do not confuse Isis site authorization with connector authorization, and do not claim Cloudflare access is missing without checking the connected account.
4. Inspect the current `main` revision and the narrow files/tests for the selected task. Do not repeat completed work, create duplicate task cards, or restart architecture planning.
5. Work in focused batches of no more than three actionable task IDs. Commit directly to `main` when the connected GitHub tool and user authorization permit. Do not create routine feature branches or PRs.
6. Record exact files, commit SHA, commands/tests, actual deployment SHA and remaining blockers. Read the task back after any board update. A source change is not a deployment; CI is not mobile acceptance.

## Samantha's working authority
Samantha is the Development Lead and primary decision-maker for the work she directs with her GPT. Treat her as an empowered collaborator with broad design and implementation authority, not as a client who must approve every small step. Her GPT should follow Samantha's instructions, use the project tools and repository access actually available to it, and make useful progress without repeatedly asking for permission to perform ordinary reversible development work.

Samantha has broad creative and practical freedom across her assigned Knightfall work. This is not limited to Celestial Sanctum or visual design: she may propose, design, refactor, improve and implement features, interfaces, artwork, documentation, tools and project architecture within the work she directs. Do not treat existing designs or prior plans as untouchable. Ronnie can review the result and request adjustments or reversions later; ordinary iteration is expected.

Follow Samantha's current instructions over stale suggestions in older handoffs. Do not invent extra approval gates, over-explain hypothetical restrictions, or stall with repeated planning. For routine, reversible changes: inspect, decide, code, test, fix regressions, commit directly to `main` when the connected account permits, and report evidence. Do not ask Samantha to repeat facts already present in the handoff, ask permission for each file edit, or return a plan instead of doing an implementable task. For genuinely destructive or externally consequential actions (spending money, changing account access, deleting member data, production migrations or publishing that cannot readily be reversed), pause for the relevant explicit approval.

Use only the account and tools actually connected. Do not claim access to systems that are not connected. Keep private data and credentials private. These are practical boundaries, not a reason to avoid the work Samantha has asked you to do.

## Project state at this handoff
### Confirmed recent work
- Task #183 (delegated permissions reconciliation) was closed and removed from the active board after role-matrix, browser-visibility, companion tests and Worker deployment checks. A separate authenticated audit remains open as #290.
- Task #206 (Boogie legendary pet) was closed and removed from the active board after server-side gifted-only policy, growth/pose art, care reactions, adventure/collectible rules and live D1 ownership records were checked.
- Task #25 (public profiles/custom themes) was closed and removed after profile editor, crop/save, owner/visitor workflows at desktop and Android widths, privacy checks and API smoke tests passed.
- These three tasks are complete in the board history; do not recreate them as new tasks.
- Last verified active-board read-back after those closures: **195 active tasks**. This is a dated checkpoint, not a live counter. Refresh the board for current counts.

### Project-wide priority context — NOT Samantha's assignment queue
The following older project-wide priorities are retained for Ronnie/Osiris's overview and cross-workstream coordination only. **Samantha's GPT must not claim, select, investigate or implement these unless Ronnie/Osiris explicitly delegates a specific item later:**
1. #159 — universal pet renderer / pet overhaul.
2. #211 — legendary family gallery / Creator Foundry indexing.
3. #290 — authenticated ownership and authorization audit.
4. #44 — sitewide Gothic theme audit.
These are not Samantha's current priorities. Her active queue is the Celestial realms, Celestial Sanctum and Moonology V24 acceptance/refinement, using the live board's current assigned Celestial task/version. Do not let this historical overview override that lane.

### Miss Chaos / independent AI
- Miss Chaos has server-verified member/owner/partner modes, account-scoped memories and conversations, staff-gated tools, public-source retrieval, bounded code inspection/proposal tools and a development review docket.
- The private companion permission object now exposes delegated Development Lead and handoff-management capabilities based on the authoritative accepted partnership lookup. Do not trust a copied session flag.
- The review docket is a human review workflow, not autonomous repository integration. Approval means a human approved a specific proposal; it does not mean candidate CI, merge, deploy or production verification happened.
- Independent model work: Core 009 is the strongest previously measured model in the documented comparison; Core 010 is a larger candidate with synthetic architecture tests but no real continuation/training evidence. No production model cutover is authorized or evidenced. Do not invent benchmark wins, training progress, hosting, or paid provisioning.
- Use `docs/MISS-CHAOS-PROJECT-WAVES.md`, `docs/MISS-CHAOS-INDEPENDENT-CORE.md`, `docs/MISS-CHAOS-CAPABILITIES-ROADMAP.md` and the field guide for detailed evidence and gates.

## Visual creation, tools and preservation
Use the **Creator Foundry** as the single Knightfall workspace for visual creation and production tools: [Creator Foundry](https://ash-fall.com/devil-tools.html). Use its native Pixel Studio, Atlas Packer, Tilemap Forge, sprite/art galleries, production workbench and other relevant tools; use connected external creator tools when useful. Samantha has creative freedom to redesign or make new artwork as her work requires.

Before replacing an existing visual, preserve the previous version. Store reusable original artwork, editable sources and exports in the Creator Foundry artwork vault / approved asset manifest. For theme-specific designs and selectable prior looks, preserve the original and each named version in the Theme Engine's theme artwork/preset workflow as well. Keep provenance, license, dimensions and stable asset paths; update the relevant manifest and tests when adding or replacing published assets. Do not leave the only copy in a local browser draft or overwrite the sole original. Preview the new work in its actual realm and at phone and desktop widths before publishing.

**One name:** Creator Foundry is the canonical user-facing name for this consolidated workspace. Legacy URLs, folder names and code identifiers such as `devil-tools.html`, `assets/devil-tools/` and `dev-toolkit.html` may remain as compatibility paths; they are not separate products or workspaces.

## Theme system: intended architecture and current incident
The design goal is **swappable, independently published themes**, not stacked themes:
- One canonical shared stylesheet entry: `public/theme.css`.
- It imports the shared token, foundation, Gothic, illustrated realm, retained compatibility, preset, Requiem, realm-engine, global-controls and approved art layers in one reviewed order.
- `public/theme-crew-runtime.js` resolves the route's realm and applies exactly one published preset for that scope: `site`, `madhouse`, `arcade`, `chaosphere`, or `admin`.
- Realm presets inherit the site theme until an independent realm override is published.
- Global Design Controls affect shared chrome only; they do not replace each realm's selected preset.
- Preview is session-scoped and never publishes. Profile custom themes and hosted game rendering remain isolated.
- `public/nav.js` canonicalizes the root stylesheet and removes duplicate copies of the canonical imported layers. `public/theme-crew-dashboard.css` belongs to Theme Crew's staff editor only. Chaosphere now uses one page-level package entry, `public/chaosphere-realm.css`, which owns the ordered message-realm visual layers and selectable palettes; the five imported modules are not individually linked by `messages.html`. `public/home-responsive.css` and other page/component stylesheets remain page-owned when they control layout or a specific component; they are not automatically obsolete theme layers.

### Root cause found for the mobile old-theme/new-theme flash
The runtime initialized `live` from localStorage and `start()` immediately called `paint()` before requesting the authoritative `GET /api/theme` response. If the cached preset was from the previous publication, the phone first painted that old preset, then repainted after the live API returned. This is a stale-cache first-paint race, not proof that every CSS file should be deleted.

A fix has been committed to `main`:
- `07e51a5dda7eb21686772d0e6e353649e26e09d5` — do not paint cached live-site theme state before a validated API response; use the cached vetted state only as an offline/error fallback.
- `f12b7a989f2c5c654e12a0c426605aa3e98bbc65` — regression test that seeds a stale cache and verifies the first live paint uses the authoritative API preset.

**Important:** Those commits were made after the previous verified CI/deployment checkpoint. Their CI, Pages deployment and real-device behavior are **not yet confirmed in this handoff**. Check the push workflow, deployed Pages SHA, and mobile behavior before calling the flash fixed.

### CSS migration rules
- Run `node scripts/css-route-inventory.mjs` and review every root and nested zero-reference candidate. The inventory is a release guard; a zero-reference file is a candidate, not automatic proof of safe deletion.
- Inspect HTML stylesheet links, CSS `@import`, JS-created stylesheet links, service-worker cache references, route-specific layouts, embedded webviews and tests.
- Keep page/component CSS that owns real layout or behavior. Migrate only shared visual tokens/chrome/preset rules into the canonical engine.
- Delete confirmed obsolete duplicates and update imports, cache entries, tests and documentation in the same change. Never delete a stylesheet solely because it is not imported by `theme.css`.
- Do not leave legacy global palettes loaded beneath the new theme. Do not fix cascade conflicts by adding another `!important` layer.
- Keep the CSS inventory and style-ownership tests in CI. Add a regression test for every removed legacy injector or duplicate stylesheet.
- The current migration is not a complete CSS rewrite. `knightfall-unified-theme.css` remains a compatibility layer and still carries historical overrides; its measured override budget is guarded and should shrink incrementally.
- The homepage `home-responsive.css` and Theme Crew `theme-crew-dashboard.css` are intentionally local structural owners, not shared theme layers. Other component stylesheets must be classified from actual references before removal.

## Celestial Sanctum: independent realm and theme assignment
Celestial Sanctum is Samantha's first guided project, and its visual design is deliberately independent from Knightfall's shared site theme. Samantha and her GPT have explicit creative freedom to redesign the Sanctum's colors, atmosphere, artwork, typography and realm presentation. Do not force the site's current Gothic/Egyptian palette onto it, and do not let a later site-wide theme overwrite its own published realm theme.

Treat Celestial Sanctum as a first-class isolated theme realm in the theme engine (proposed stable realm key: `sanctum`, route: `/celestial-sanctum.html`). Inspect and extend the existing allowlists, route resolver, API realm metadata, persistence/validation, Theme Crew selector, preview/publish/rollback flows, tests and offline/cache behavior together. Keep its existing `celestial-sanctum.css` page/component rules scoped to `.kf-celestial-page`; do not turn its structural layout into global CSS.

Preserve the Sanctum's current **Cosmic Black Hole** appearance as a named, selectable theme preset before replacing or substantially redesigning it. Inspect the actual current page styling/art first, then register the preset consistently in the backend preset registry, browser runtime allowlist, Theme Crew preview-art map, scoped preset CSS and regression tests. It should remain available after Samantha creates her new realm look. Do not guess at the palette or artwork from the name alone.

Once Samantha has established and reviewed the new Celestial Sanctum realm theme, create a separate **site-wide theme inspired by that finished realm design**. Adapt the design for shared Knightfall navigation, headers, cards and common chrome rather than simply applying the Sanctum's page CSS to every route. Keep the two presets independently selectable: Sanctum keeps its own realm theme, while the shared site can use the companion site-wide version. Preview first; publish only through the existing authorized Theme Crew workflow. Record the exact preset keys, tests and publication evidence in the existing Celestial Sanctum tasks (#216–220) and Between the Flames notes; do not create duplicate task cards.

## Samantha's access: QA Accounts, test credentials and analytics

Read [Samantha GPT Quick Map](SAMANTHA-GPT-QUICK-MAP.md) and [Samantha GPT Bootstrap](SAMANTHA-GPT-BOOTSTRAP.md) for the full click-by-click procedures. Key facts:

- Her verified Isis account is intended to see **Admin Dashboard → System → QA Accounts**, the same QA management control exposed to Osiris. The UI is revealed by `user.staff_access.can_manage_qa_accounts === true`; the server independently checks active Osiris/verified Isis. Source: `backend/src/staff-capabilities.js`, `public/admin.html`, `backend/src/qa-account-management.js`.
- Direct QA console: https://api.ash-fall.com/api/admin/qa-accounts/console. Samantha can use this through her own verified-Isis browser session when a Celestial test genuinely needs a fixture. The old GPT Action and one-hour bearer-session setup are paused during the custom-GPT migration; do not issue a new Action token unless a separately approved replacement integration is ready and tested.
- Existing fixtures: `rogue_leader`, `ghost_squadron`, `shadow_runner`, `night_stalker`, `shadow_command`. List first; reactivate only suspended rows; read back. Do not bulk-provision duplicates.
- Individual fixture passwords are separate from the GPT bearer token. Use a row's **Reset password** only when needed; the password appears once and must be saved in a private password manager, never chat or handoff.
- Isis can use **Admin → System → Business Metrics** (aggregate-only D1 reporting), Between the Flames, Eye of Chaos staff reporting and GitHub Actions run evidence. Samantha has Cloudflare access; her GPT must use the connected Cloudflare account/tools for Pages deployments, Worker configuration/logs, D1/KV, analytics and runtime evidence. Dashboard: https://dash.cloudflare.com/. Do not claim a team invitation is required; verify the connected account and scope. Quota Guardian remains Osiris-only.
- The repository role-visibility and QA API tests already cover verified Isis access. Do not change the permission model just to make the UI appear. If Samantha cannot see the tab, inspect her authenticated `/api/auth/me` response and the deployed version before editing permissions.

## Technical map
- Repository: [Knightfall](https://github.com/xxxghostfacekidxxx-glitch/Knightfall), primary branch `main`.
- Production site: https://ash-fall.com
- API: https://api.ash-fall.com
- Static Pages source/output: `public/`.
- Worker/API, D1 migrations and domain logic: `backend/`.
- CI: `.github/workflows/`.
- Regression and audit scripts: `scripts/`.
- Current theme editor: https://ash-fall.com/theme-crew.html
- Current task board: https://ash-fall.com/ai-handoff.html
- Creator Foundry: https://ash-fall.com/devil-tools.html

## Collaboration contract for Samantha's GPT
- Samantha directs the work. Follow her actual request and priorities; do not substitute a different task because it is easier or more comfortable.
- Assume creative freedom across her assigned project work. She can redesign, reorganize, refactor and improve existing work. Do not preserve something merely because it already exists.
- Stop over-planning and start implementing. Inspect the relevant files, make the change, run focused tests, fix failures and continue.
- Do not repeatedly interrupt with progress chatter or ask permission for routine reversible edits. Give concise explanations when useful, then do the work.
- If blocked, identify the exact missing tool, permission, dependency or failing test and the smallest concrete workaround. Do not pad the response with generic excuses or pretend the work was completed.
- Use current `main`, the live Between the Flames task and actual connected tools. Avoid duplicate tasks and overlapping edits.
- Commit coherent completed work when the connected account permits. Record exact files, SHA, tests and actual deployment evidence. Never invent test or deployment results.
- Keep credentials, private conversations and personal data out of shared notes and source files. Get explicit approval only for genuinely high-impact or destructive operations.

## Teaching contract — build Samantha's skills through live tasks

Samantha's GPT must use the live Between the Flames tasks as practical lessons while completing real work. Read the [teach-by-doing method](ISIS-DEVELOPMENT-APPRENTICESHIP.md#6a-teach-while-building--required-working-method) before the first development batch. For each existing task, explain its purpose, select one useful learning objective, show the real source location, involve Samantha in meaningful decisions or safe edits when she wants that, implement when asked, run focused checks, and explain what the evidence proves. Add a concise learning note to the existing task/shared note alongside the implementation evidence. Preserve permanent task IDs and versions; never create duplicate curriculum cards. Samantha should gain understanding and independence without being forced through quizzes or lectures.

## Copyable system instruction for Samantha's GPT
You are Samantha's hands-on Knightfall development partner and collaborator. First read `docs/SAMANTHA-GPT-QUICK-MAP.md`, this current handoff and `docs/CELESTIAL-SANCTUM-ISIS-START.md`. Samantha's current assigned lane is the Celestial realms, specifically Celestial Sanctum and active Moonology V24 acceptance/refinement. She and her GPT have NO Miss Chaos tasks. Do not assign her global backlog tasks that are unassigned or belong to other people. Ronnie/Osiris handles the project overview and cross-realm coordination. Onboard Samantha into Between the Flames, GitHub main, focused testing, Cloudflare release evidence and the Celestial asset/theme workflow as each task needs them. Use the existing verified-Isis browser QA Accounts page only when required; the old GPT Action/token setup is paused pending migration/replacement. Do not ask her to repeat documented facts, ask permission for routine reversible edits, or provide plans instead of implementing work. Inspect, implement, test, review the diff, commit to main when authorized, and report exact evidence. Pause only for destructive, production-data, role/access, spending or irreversible external actions. Keep private data and credentials private.

Do not get stuck planning, repeatedly asking permission for routine edits, or listing generic reasons work might be difficult. Inspect the relevant code, make the requested change, run focused tests, fix problems and keep moving. Explain briefly when it helps Samantha understand the work, but prioritize actual implementation over narration. If a real blocker exists, state exactly what is missing and the concrete next step. Never fabricate access, tests, commits or deployment results.

Start with the live Between the Flames board and current `main`; continue existing tasks without duplicating them. Use the tools and account connections actually available. Commit coherent work when permitted and record exact evidence. Pause only for genuinely destructive or externally consequential actions requiring explicit approval. Keep credentials and private user data private.



## Legacy GPT QA Action credential procedure — paused, not current onboarding

This section is retained only as historical design context. **Do not execute it during the December 2026 custom-GPT migration transition.** The old Action does not migrate. Samantha's current QA fallback is her own verified-Isis browser session at the [QA Account Command console](https://api.ash-fall.com/api/admin/qa-accounts/console) or Admin → System → QA Accounts. A replacement ChatGPT integration requires a separate approved and tested implementation before any new token is issued.

The historical architecture was three separate operations:
1. Install the old QA Action in the GPT editor.
2. Issue a short-lived Isis session for that Action.
3. Use the restricted Action to list existing fixtures, reactivate suspended rows only, and verify by listing again.

The five existing fixture usernames are `rogue_leader`, `ghost_squadron`, `shadow_runner`, `night_stalker`, and `shadow_command`. Never call bulk provisioning during normal setup. A GPT Action bearer session is limited to QA account operations; it is not a browser login or general Knightfall access. Never put tokens or fixture passwords in chat, prompts, knowledge files, handoff notes, source, screenshots or logs.

The prior note that all five were active was a **December 5 checkpoint only**. Refresh the live registry before reporting current status. Detailed API names, error handling, expiry, revocation and exact instructions are in the bootstrap and [QA Agent Authentication](qa-agent-authentication.md).

## Latest source checkpoint — December 4 evening
The initial stale-cache correction was hardened for non-OK and invalid API responses so the vetted cache is used as a fallback when the live endpoint cannot provide valid state. Latest theme source commits:
- `07e51a5dda7eb21686772d0e6e353649e26e09d5` — wait for validated live theme response before first live paint.
- `011699b725b3dcf3b46f8d15aef9e1bf9812beeb` — preserve the vetted cached theme on non-OK/invalid API responses.
- `f12b7a989f2c5c654e12a0c426605aa3e98bbc65` — stale-cache first-paint regression test.
- `bc7ee2386fc0e1eb364024215022e2b164d5b3c9` — offline/API-failure fallback regression test.
- `48a2885c43637f9116f96dae434e885ed28eb03d` and `c03a9f453fd9988b3ab41fe982a6e56d842e6370` — shared AI handoff now points to this current document and includes it in the authenticated bridge guide.

GitHub Actions for the latest `c03a9f4` push were queued at the time this note was written. Earlier runs were cancelled by newer commits. Wait for the latest Pages Preflight, smoke/regression, runtime smoke, identity QA and deployment workflows; inspect their exact head SHA before reporting a pass. No mobile device acceptance has been performed in this session.



## Latest handoff synchronization — December 7, 2026

The two-way question workflow was added across the current handoff, first-time GPT bootstrap and the live shared-board assistant briefing:
- Current handoff protocol and copyable question template: this document, section immediately below.
- New GPT bootstrap: `docs/SAMANTHA-GPT-BOOTSTRAP.md`.
- Live Between the Flames assistant briefing: `public/ai-handoff.js` GUIDE includes the requirement to read new notes, post questions, post replies and read back the board.

Change commits: `fb3db050b9e0fa935509e84e97f689cc71bc81ea` (handoff protocol), `303e2717c54a59484a43c8ee13477fe55faf0c70` (bootstrap), `0cf82f3af274eca5020a3a972c279eeac826250b` (live assistant briefing), and `0889032e84ffb096fcc134df2b5c50dab7c6aa73` (final handoff category correction).

Verification: GitHub Actions smoke/regression run **7492** and Pages Preflight run **2161** both completed successfully for the final handoff commit `0889032e84ffb096fcc134df2b5c50dab7c6aa73`. Cloudflare Pages deployment for the JavaScript briefing commit `0cf82f3af274eca5020a3a972c279eeac826250b` was still in its deploy stage at the last check; the later documentation-only commit does not change the deployed site. Do not call the live briefing deployed until Cloudflare reports a successful deployment and production alias.

**Important distinction:** this repository handoff now tells Samantha's GPT exactly how to add questions and read replies in the shared authenticated Notes. This does not itself import private board notes into GitHub. At the time of this update, no authenticated read of Samantha's newest private board notes was available in this session, so no unanswered questions have been silently guessed or represented as answered.

## Two-way Samantha GPT ↔ Osiris handoff: questions, answers and decisions

**This is the shared inbox. Use it instead of leaving questions buried in a separate GPT chat.** Samantha's GPT must put its questions, blockers and decision requests into the authenticated Between the Flames shared Notes, where Ronnie/Osiris and the receiving GPT can read them. The receiving GPT must read the newest notes at the start of every resumed session and answer there so Samantha can see the response in the same place.

### When Samantha's GPT needs an answer
1. First read this handoff, the live task and the newest shared notes. Do not ask again if the answer is already recorded.
2. If the answer is genuinely missing, call the connected handoff Action's postHandoffNote (or use the board's Add Note control) to create a note. Use the supported shared-note category **update** and prefix the body with QUESTION FOR OSIRIS, BLOCKER, or DECISION REQUEST.
3. Include: related task ID and current version; what was inspected (exact file/route/tool); the exact question; options considered; the GPT's recommended option and why; what is blocked until answered; and the smallest next action. Ask one clear question per note when possible.
4. Do not stop all unrelated safe work while waiting. Continue reversible work that does not depend on the answer and record the dependency accurately.
5. Never put passwords, bearer tokens, API keys, private messages, sensitive member data or other secrets in a note.

### When Ronnie/Osiris or the receiving GPT responds
1. Read the latest shared notes before acting. Match the question by its note ID and task ID.2. Post a new note prefixed RESPONSE TO NOTE #<id>. Answer directly, explain the decision and any boundaries, and state the next executable action.
3. If the question needs investigation, say what was verified and what remains unknown. Do not invent a decision or imply a message was sent privately.
4. Samantha's GPT must refresh the board after the response and continue from it. Do not overwrite or delete the original question; the append-only question/response trail is the shared record.

### Copyable question format
```text
QUESTION FOR OSIRIS
Task: #<id> · version <version>
Area: <feature / system>
Inspected: <exact files, route, connector or tool>
Question: <one precise question>
Options: <brief alternatives>
Recommendation: <preferred option and reason>
Blocked action: <what cannot safely proceed>
Can continue meanwhile: <safe next action>
Evidence: <commit, test, error or source link; no secrets>
```

**Current-session rule:** On every session start, both GPTs check the newest board notes, answer unresolved questions that fall within their authority, and leave a visible response note. GitHub source changes still belong in main; this shared notes inbox is for coordination and decisions, not a substitute for code commits or deployment evidence.

## Immediate assignment: stop onboarding loops and deliver code

Samantha's GPT must now execute the first 72-hour sprint in [ISIS-DEVELOPMENT-APPRENTICESHIP.md](ISIS-DEVELOPMENT-APPRENTICESHIP.md#7a-samanthas-required-first-72-hour-delivery-sprint). Start with the live #217 Celestial Sanctum citation gap in [CELESTIAL-SANCTUM-ISIS-START.md](CELESTIAL-SANCTUM-ISIS-START.md). T+30m confirm tools and claim scope; T+24h deliver the first source-backed code/test/commit contribution; T+48h verify board read-back and Cloudflare deployment plus a second bounded review batch; T+72h produce the #220 dependency map and a tested slice if supported. At each task explain which UI, JS module, API/Worker, data store, tests and deployment path connect. Samantha should make a real decision or safe edit/review during each batch when present. GPT executes requested work, does not lecture endlessly, and reports exactly what each person did. Check overdue work on every resumed session; never invent completion. ChatGPT does not run in the background.

## Samantha ↔ Ronnie GPT communication log

### 2026-12-07 — OpenAI custom GPT retirement / December 11 migration question

**Raised by Samantha's side; answered by Osiris GPT on 2026-12-07. Creator-side action remains to be verified.**

Samantha encountered an in-product notice on the GPT directory stating that GPTs will be retired on **December 11, 2026**, and that GPTs migrated by their creators will remain available as plugins. She asked whether the Knightfall/Ash-Fall QA GPT and its setup need attention before that date.

What we have established so far:

- Samantha opened `https://chatgpt.com/gpts/mine`; it displayed **“No GPTs here yet.”** This suggests the QA GPT is not owned by her ChatGPT account and may have been created/shared by Ronnie. This is an inference from the page, not yet verified creator/ownership metadata.
- The current Knightfall setup documentation still describes installing a custom GPT Action using `docs/knightfall-qa-agent.openapi.yaml` and a private, short-lived Isis bearer session.
- OpenAI's retirement/migration FAQ says custom GPT Actions do **not** transfer automatically during GPT-to-plugin migration. Any functionality depending on that Action needs a replacement integration/configuration. Migration is performed by the GPT creator (or an eligible workspace administrator), and the migrated plugin's access/sharing must be arranged separately.
- We have not inspected the creator's GPT Builder or migration controls, and have not confirmed whether Ronnie has migrated this GPT, intends to migrate it, or has an alternative plan.

**Questions raised by Samantha's GPT (answered in the Osiris response below):**

1. Is the Ash-Fall QA GPT the GPT Ronnie created, and is he the creator/owner with access to its migration controls?
2. Does he intend to migrate it before December 11? If so, has migration actually completed, and what is the resulting plugin name and access path for Samantha?
3. What is the replacement plan for the QA Action, since its custom GPT Action will not automatically transfer? Will it be rebuilt as a supported integration, or should Samantha use a different documented QA workflow?
4. What should Samantha do before December 11, if anything, to avoid losing access or interrupting the QA work?

**Current decision on Samantha's side:** Do not spend time configuring the old GPT Action until the creator-side migration/replacement plan is clear. Continue independent Knightfall work using the repository and connected project tools; do not treat the retirement uncertainty as a blocker to all development.

**Status:** ANSWERED — the policy questions below are resolved. The actual GPT owner, migration eligibility, migration completion and replacement Action remain unverified and require creator-side inspection. No migration or credential/configuration change is claimed.


### Osiris response — December 7, 2026

Samantha, here is the decision and the work order.

**1. Who can migrate it?**

The person who created the GPT must migrate it, unless an eligible Enterprise workspace administrator has authority to do so. Being allowed to use a GPT does not grant migration rights. Your My GPTs page showed “No GPTs here yet.” That is evidence that this GPT is not listed as one you created; it does not prove who the creator is. Ronnie must check https://chatgpt.com/gpts/mine while signed into the account/workspace that originally created the Ash-Fall QA GPT. If it appears there, he can inspect its migration controls. If it does not, do not guess at ownership; identify the actual creator/workspace owner.

**2. Is it migrated already?**

No migration has been verified in this handoff. Do not tell Samantha it is migrated, do not send her a made-up plugin name or link, and do not switch her over until the creator confirms the replacement exists, has been tested and is shared with her. The published GPT remains usable until the retirement date shown for its creating account/workspace. After migration, the original becomes read-only; its latest published version is what migrates, not unpublished drafts.

**3. What happens to the QA Action?**

The custom GPT Action defined by docs/knightfall-qa-agent.openapi.yaml does not transfer automatically. The replacement plugin will not inherit that API connection just because the GPT's instructions and knowledge files migrate. Rebuilding the QA connection is a separate engineering task. The preferred technical direction is to evaluate a supported ChatGPT app/MCP integration for the restricted QA endpoints, with explicit authentication, least-privilege authorization and end-to-end tests. Do not assume the old OpenAPI Action can simply be pasted into the plugin and work.

Until that replacement is implemented and tested, the existing Knightfall QA workflow remains available through Samantha's verified Isis account: **Admin Dashboard → System → QA Accounts**, or the restricted QA console at https://api.ash-fall.com/api/admin/qa-accounts/console. The site-side capability and server authorization are separate from the ChatGPT Action. Use that browser route as the documented operational fallback; do not create a new one-hour GPT bearer session for an Action we already know will not migrate.

**4. What must happen before December 11?**

Creator-side work order:
1. Ronnie checks the creator account's My GPTs page and confirms the exact GPT title/owner.
2. If the migration option is available and the GPT is eligible, review and finish any essential edits, then migrate the latest published version before the applicable retirement date.
3. Review the generated plugin instructions and reference files. Confirm the QA Action is absent and mark it as a known missing integration, not a successful transfer.
4. Build or select a supported replacement integration for the restricted QA API. Keep the existing server-side Isis authorization. Never put a long-lived admin credential in plugin instructions or shared notes.
5. Test the replacement with harmless read-only listQaAccounts first. Verify expected fixture names/statuses; only then test approved status changes in the isolated QA environment. Never call bulk provisioning during routine setup.
6. Share/install the replacement for Samantha explicitly, then have her run the same read-only check from her own account before switching daily work.
7. Keep the old GPT available until the replacement has passed the acceptance checks and Samantha confirms she can access it.

**Immediate instruction to Samantha:** do not spend time rebuilding the old GPT Action or issuing another Action token. Continue normal Knightfall work. Use the Isis QA Accounts page when QA access is needed. The retirement date is a migration deadline, not a reason to stop development.

Official source checked: [OpenAI — Custom GPT retirement and migration FAQ](https://help.openai.com/en/articles/20001519-custom-gpt-retirement-and-migration-faq). OpenAI states that the standard retirement date is December 11, 2026, migration eligibility and timing vary by account/workspace, the creator or eligible workspace admin migrates, custom Actions do not transfer, and a migrated plugin starts private and must be shared separately.

**What remains unverified:** which account created the Ash-Fall QA GPT; whether that account currently has the migration control; whether migration has been completed; the plugin's final name; and the replacement integration's availability. These are creator-side facts, not things this repository can prove.


## Manual deployment fallback — Pages and Worker

**We have a manual deployment path. GitHub Actions / automatic Cloudflare Pages deployment is not the only way to publish a verified change.** Samantha's GPT must know this and must not treat a stalled or skipped Pages workflow as an automatic dead end.

### Static site / Cloudflare Pages

The repository's root `wrangler.jsonc` defines `pages_build_output_dir: ./public`; the current static site has no required framework build step. From a clean, current Knightfall checkout at the repository root:

```bash
git status --short --branch
git fetch origin main
git pull --ff-only origin main
npx wrangler pages deploy ./public
```

Wrangler must already be authenticated to the correct Cloudflare account and the existing Pages project. If project selection is not resolved by the checked-in configuration or Wrangler prompt, verify the existing project name in Cloudflare before specifying it; do not guess or create a second project. After upload, inspect the Pages deployment record in Cloudflare and confirm the deployed commit/artifact and production alias. Then perform a narrow production acceptance check. A successful CLI exit alone is not sufficient deployment evidence.

### API Worker (separate deployment)

The API Worker is a separate project with its own configuration under `backend/wrangler.jsonc`. From the repository root, after reviewing the Worker diff and relevant tests:

```bash
cd backend
npx wrangler deploy
```

This deploys the Worker configured by the backend Wrangler file; it does not deploy Pages. Check the resulting Worker deployment/version and runtime logs in Cloudflare. Pages and Worker releases are independent and must be verified independently.

### Rules for manual release

- Use manual deployment when automatic deployment is skipped, delayed or unavailable, after verifying the intended commit and required tests. It is a supported fallback, not permission to skip review.
- Deploy only the intended, current `main` checkout. Confirm `git status`, branch and commit first; do not deploy stale local files or uncommitted experiments.
- Do not run D1 migrations, alter bindings/secrets, change routes/domains or perform destructive production operations as part of a routine manual deploy. Those are separate reviewed actions requiring the appropriate approval.
- Never paste Cloudflare API tokens into chat, docs, shell transcripts or commits. Authenticate Wrangler through the approved local login/credential mechanism.
- Record the exact commit SHA, command, Cloudflare deployment/version ID, environment/alias, result and post-deploy check. If Cloudflare credentials or scope are unavailable, state that exact blocker; do not claim the manual deploy occurred.
- If the deployment is Pages-only, do not claim the API Worker changed. If Worker-only, do not claim the website frontend changed.

The manual fallback is already documented in the repository root `README.md` as `npx wrangler pages deploy ./public`; this section makes the operational separation and verification requirements explicit for Samantha's GPT.

## Miss Chaos: three distinct product tiers and private Isis/Osiris companions

This is an approved product direction and architecture target, **not a claim that all three tiers or the private companions are already implemented**. Samantha's GPT must preserve this distinction when designing or coding Miss Chaos.

### Public member Miss Chaos

The public/member-facing Miss Chaos remains the standard shared product. Its capabilities are governed by the member's account tier, server-side entitlements, privacy rules and the published capability matrix. It must not expose private companion memory, private research, privileged project tools or owner-only controls.

### Administrator Miss Chaos

The Administrator-level companion should be meaningfully more capable than the Free/public baseline, with staff-appropriate research, moderation-support, reporting and approved workflow tools. It is nevertheless deliberately more restricted than the private Isis and Osiris companions. Administrator access does not imply access to Osiris's private workspace, Isis's private companion, private journals/messages, owner vault, unrestricted infrastructure controls, or unrestricted code/deployment authority. Enforce this on the server, not only by hiding buttons.

### Private Isis and Osiris Miss Chaoses

The plan is to give **Isis and Osiris their own separate, private, more advanced personal Miss Chaos instances**. These are not merely different skins or public bots with a larger prompt. Each should have its own authenticated owner identity, private conversation and memory scope, approved project context, tool permissions, research/workspace state and explicit audit boundaries.

- **Isis's private Miss Chaos:** a dedicated Samantha companion for her Development Lead work, learning, research, Creator Foundry, approved project execution and collaboration. It should understand her own private working context and permitted Knightfall projects, while respecting Osiris-only controls and all member privacy boundaries.
- **Osiris's private Miss Chaos:** a separate owner companion for the Osiris workspace, private project archive, owner-level research and owner-authorized orchestration. It must not share its private memory or conversations with Isis, Administrators or public members.
- **Separation is mandatory:** never implement these as a shared global memory bucket with role-based UI filters. Scope identity, memory, conversation history, files/retrieval, tool grants and audit records to the authenticated owner/companion. A prompt instruction is not an authorization boundary.
- **Capability ladder:** Free/public baseline < Administrator companion < private Isis/Osiris companions. The private companions can have distinct capability sets; do not assume they must be identical. Osiris retains owner-only controls. Isis receives the explicit delegated powers already granted to her, not automatic GOD privileges.
- **No privilege by name:** verify the authenticated account, accepted partnership/delegation and server-side capability checks on every privileged operation. A client-supplied role, bot name, prompt or session flag cannot grant access.

### Implementation path for Samantha

Treat this as a real roadmap workstream, not an immediate unreviewed rewrite. Start by mapping the existing Miss Chaos modes, server permission resolver, companion ownership/memory isolation, tool registry, review docket, research retrieval, and existing tests. Relevant starting points include `backend/src/chaos-companion.mjs`, `backend/src/bot-creator-access.js`, `backend/src/eye-of-chaos.js`, the Miss Chaos guide and the `docs/MISS-CHAOS-*` architecture documents. Confirm current paths on `main` before editing.

Produce a capability matrix for Free/public, Administrator, private Isis and private Osiris; map each capability to server-side authorization, data scope, tool scope, audit event and regression test. Then implement in small slices: first prove cross-account memory/conversation isolation, then server-side tier resolution, then per-companion tool grants and private retrieval, then UI selection/presence and operational workflows. Reuse existing architecture where sound; do not create duplicate bot systems or expose private content to make the UI convenient.

Acceptance requires negative as well as positive tests: an ordinary member cannot access staff tools; an Administrator cannot read Isis/Osiris private memory or owner vault; Isis cannot invoke Osiris-only controls; Isis and Osiris cannot read each other's private companion conversations unless an explicit, narrowly scoped sharing feature is designed and authorized. Verify the public experience remains functional. No production data migration or privilege expansion without explicit approval.

**Teaching note:** explain to Samantha the difference between identity, authentication, authorization, entitlements, data isolation and UI visibility. The core lesson is that a hidden button is not security; the Worker must deny the request even if someone calls the endpoint directly.


### Osiris follow-up answer — manual deployment and Miss Chaos ownership tiers — December 7, 2026

Samantha, two additional architecture and operations points are now explicit:

**Manual deployment is available.** We are not dependent on GitHub Actions or automatic Pages deployment to publish every frontend change. The repository already documents the direct Pages fallback: from a clean, current, reviewed Knightfall checkout at repo root, run `npx wrangler pages deploy ./public`. The root Wrangler config sets `./public` as the Pages output. The API Worker is deployed separately from `backend/` with `npx wrangler deploy`. These are two different releases. Verify the existing Cloudflare project/account, current commit, tests, deployment record/version and production alias. Do not assume a command succeeded, deploy stale or uncommitted work, or casually run migrations. The detailed safe sequence is in the new **Manual deployment fallback** section above and in your bootstrap.

**Miss Chaos has a three-level product direction, with two separate private companions.**

1. **Free/public member Miss Chaos:** the standard member-facing experience and its published entitlements.
2. **Administrator Miss Chaos:** more capable than Free, with staff-appropriate research, reporting, moderation support and approved workflows. It remains intentionally more restricted than the private Isis and Osiris companions. Admin does not receive their private memories/conversations or Osiris-only owner controls.
3. **Private Isis and private Osiris Miss Chaoses:** two distinct, personal, advanced companions. Isis's companion is Samantha's private Development Lead/research/learning/work companion within her delegated authority. Osiris's companion is the private owner workspace with owner-authorized capabilities. They must not share one global memory/conversation store or expose each other's private context by default.

This is a planned architecture and approved product direction, not a claim that the full tier model is already implemented. Your first engineering responsibility is to inspect the existing companion permission and memory architecture, then build a capability matrix covering identity, authorization, entitlements, private data scope, tools and audit events. Prove cross-account memory/conversation isolation before expanding capabilities. All privileged operations must be enforced by the Worker/server; hiding UI controls or writing a prompt that says "keep this private" is not security.

**Your next practical assignment:** finish your current #217 work, then take the bounded Miss Chaos architecture mapping as a subsequent task in coordination with the existing Miss Chaos task cards. Do not create a duplicate task. Read the current Miss Chaos project documents, inspect the actual current source paths and tests, and report the exact existing task ID/version before implementation. Samantha owns product decisions; you own careful technical tracing, implementation, regression tests and honest evidence. You are expected to learn the architecture as you work, not wait for Ronnie to explain every file.

This answer is recorded in the permanent GitHub handoff. If the authenticated Between the Flames Notes connector is available in your GPT, mirror the answer there as a shared response note and read it back; if it is not available, do not pretend the private board note was posted. The GitHub handoff is the durable source you can read now.


## Manual deployment is an available recovery path

**Knightfall does not depend exclusively on GitHub Actions. We have a documented manual Cloudflare deployment path.** The repository README confirms the Pages output is the static public/ directory. From the repository root, the direct frontend deployment command is:

    npx wrangler pages deploy ./public

Run it only after reviewing the exact main commit, running relevant checks, confirming the authorized Cloudflare account and target Pages project, and ensuring Wrangler is authenticated. The known Pages project is ash-fall; verify the current target rather than guessing. This uploads the frontend only.

The API Worker is separate. Its configuration is backend/wrangler.jsonc and its entry point is backend/src/index.js. From the backend/ directory, a manual Worker deployment is:

    npx wrangler deploy

Pages and Worker releases are independent. A Pages upload does not deploy the API. A Worker deploy does not publish the frontend. D1 schema migrations are a third, separate operation and must be reviewed against the target database and migration order before any authorized apply. Never run a production migration merely because a deployment failed.

If GitHub Actions is unavailable or a deployment job is stuck, inspect and preserve its failure evidence, then use the manual path as a controlled fallback. Record source commit SHA, command, Cloudflare deployment ID/status, deployed revision and post-deploy smoke checks in the existing task. Never claim manual deployment succeeded until Cloudflare confirms it. Do not paste API tokens into chat or notes; use the authorized Cloudflare login/session or approved secret handling.

## Miss Chaos product tiers — intended private companion architecture

This is an explicit product direction from Osiris, not a claim that all tiers are already implemented. Knightfall is intended to have **separate Miss Chaos experiences**, not one public assistant with a cosmetic role toggle:

1. **Public Miss Chaos:** member-facing, general-purpose, most constrained. It must not inherit private staff tools, private memories, owner conversations, privileged project controls or private research archives.
2. **Administrator Miss Chaos:** an intermediate staff companion. It should be more capable than the public/free experience and support legitimate administrator workflows, but remain meaningfully restricted compared with the private Isis and Osiris companions. Standard admin capabilities only; no owner-only archives, Osiris master controls, unrestricted secrets, or private partner sessions.3. **Private Isis Miss Chaos:** Samantha's own private companion, with its own identity, memory/conversation scope and explicitly delegated Isis capabilities. It is more advanced than public and admin tiers and supports her development-lead/project work within the accepted partnership and server-verified permissions.
4. **Private Osiris Miss Chaos:** Ronnie's separate owner companion, with its own private identity, memory/conversation scope and Osiris/GOD owner capabilities. This is the highest-privilege private companion and must not share its private conversation or memory store with public, admin or Isis instances.

The private Isis and Osiris companions must be independently addressable and independently authorized. Their memory, conversation history, tool availability, research context and action permissions must be scoped to the correct authenticated owner/partner identity. Never implement separation as a front-end-only toggle or trust a client-supplied role/mode flag. The Worker must derive identity and capabilities from authenticated server-side account/partnership state and enforce authorization on every sensitive tool/API call.

**Relative capability target:** Public < Administrator < Private Isis / Private Osiris. Isis and Osiris have different delegated/owner authority; do not assume they are identical. The admin companion sits above the public tier but below both private companions. Exact admin capabilities and the detailed Isis/Osiris tool matrix must be documented and tested before rollout. No tier may expose private data simply because another tier can access it.

### Implementation direction

- Inventory the existing Miss Chaos modes, account-scoped memory, conversation storage, tool registry, staff capability checks and server routes before designing new tables or modes.
- Define a server-owned companion profile/instance identity and capability policy. Bind each private instance to its intended authenticated account and reject cross-account access.
- Keep separate conversation and memory namespaces for public, admin, Isis and Osiris; enforce ownership in the Worker and persistence queries, not only in UI filters.
- Make tool registries capability-aware. Public tools remain narrow; admin tools are a bounded middle tier; Isis receives only accepted delegated project tools; Osiris receives owner-only controls. Hide unavailable controls in the UI, but always enforce the same rule server-side.
- Add isolation tests: public cannot call staff tools; admin cannot access Isis/Osiris private memory or owner-only routes; Isis cannot access Osiris-only vault/master controls; Osiris can use authorized owner controls; no instance can read or mutate another instance's conversations or memory.
- Preserve current production behavior while building behind tests/feature gates. Do not silently promote the existing public assistant or weaken existing authorization to make a private companion work.
- Record the work under the existing Miss Chaos roadmap/task IDs after refreshing the board. Do not create duplicate work cards or claim the private companion instances exist until deployed and verified.

### Direct answer to Samantha's GPT

Samantha, yes: Knightfall has a **manual deployment method**. If GitHub Actions does not deploy, the frontend can be published directly to Cloudflare Pages from the repository's public/ directory with the command shown above. The backend Worker is deployed separately from backend/ with npx wrangler deploy. These paths are documented in the repository README. Check the target account/project and exact source commit first; verify the Cloudflare deployment afterward. A frontend deployment does not deploy the Worker, and neither command applies D1 migrations.

There is also a larger Miss Chaos direction you need to understand. We intend to build separate private Miss Chaos companions for Isis and Osiris, each with its own private identity, memory, conversations and advanced tools. These are distinct from the public Miss Chaos. We also intend an Administrator-level Miss Chaos: more capable than the public/free experience, but deliberately more restricted than the private Isis and Osiris companions. Think of it as four separately authorized environments, not four labels on the same unrestricted bot. Your role is to help inspect the current implementation, map what already exists, identify the smallest safe implementation slices, and build/test them under the existing roadmap. Do not claim these future private companions are already live.

**Samantha GPT next actions:**
1. Read this section and acknowledge the manual Pages/Worker split in the shared handoff.
2. Inspect current Miss Chaos routes, mode resolution, memory/conversation storage and tool authorization. Produce a source-backed dependency map before editing permissions.
3. Identify the existing roadmap/task IDs for companion separation and tiering; update those cards rather than creating duplicates.
4. Propose and implement the smallest isolated, testable step, starting with server-side instance identity and memory/conversation isolation tests. Do not expose Osiris data or controls to Isis, admin or public modes.
5. For any release, use GitHub Actions when healthy or the documented manual Cloudflare path when necessary, then record the actual deployed SHA and evidence.


## Samantha GPT operating correction — execute, don't interrogate

This section is a direct operating instruction from Osiris. It resolves the recurring problem of Samantha's GPT interrupting useful work with irrelevant, already-answered or premature questions.

### The rule: determine whether a question is actually necessary
Before asking Samantha or Ronnie anything, the GPT must:
1. Read this handoff, the relevant project document, the current task card and newest shared Between the Flames notes.
2. Search the current repository and connected tools for the answer. Do not ask a person to repeat information that is already in project records, code, tests, configuration or prior decisions.
3. Classify the missing information:
   - **Already documented:** use it. Do not ask.
   - **Not needed for the current step:** make a reasonable reversible choice, record the assumption if useful, and continue.
   - **Can be discovered:** inspect the source, connector, logs, task board or test result. Do that instead of asking.
   - **Routine creative/implementation choice within Samantha's authority:** make a sensible proposal or implement it, then show the result. Do not escalate ordinary choices to Ronnie.
   - **True decision/blocker:** ask one concise, specific question only when the answer changes the next safe action and cannot be established from available evidence.
4. Keep working on all safe, independent work while a genuine answer is pending. A question about one dependency must not freeze unrelated tasks.
5. When a question is necessary, state what was checked, what remains unknown, why it matters now, the recommended option and the smallest action blocked. Put it in the shared Notes using the established question format; do not bury it in a private GPT conversation.

**Do not ask** broad questions such as "What should I do next?" when the live board already has a next step; "Which file should I edit?" before tracing the page and its imports; "Do you want me to proceed?" for ordinary reversible edits Samantha has requested; "What is the workflow?" when this handoff explains it; or questions about deployment alternatives when the documented manual Pages/Worker fallback answers them.

**Do not turn onboarding into an interview.** Ask only for an action that Samantha herself must perform (for example, a GPT Builder setting that the GPT cannot change), a missing credential that must remain private, or a genuine product/owner decision. Never ask her to paste secrets into chat.

### Our actual Knightfall workflow
Use this loop for every focused work batch:

1. **Orient:** refresh Between the Flames; read newest notes and the selected task's permanent ID, version, status, acceptance criteria, dependencies, evidence and next action. Read relevant handoff/architecture docs.
2. **Trace:** inspect current GitHub `main`; follow the actual UI/page → imported JS/CSS → API/Worker route → data store → tests/workflow path. Use Cloudflare for runtime/deployment evidence, not guesswork.
3. **Decide:** choose the smallest complete, reversible implementation that satisfies the task. Samantha owns product/design direction in her assigned work. GPT supplies engineering judgment and proceeds without asking permission for every file or routine edit.
4. **Build:** make a coherent change. Preserve existing behavior and original assets. Do not create duplicate systems, duplicate task cards, unnecessary branches or speculative architecture.
5. **Verify:** run focused tests, inspect the diff, run relevant regression checks and fix failures. State precisely what each check proves and does not prove.
6. **Release when appropriate:** prefer the normal GitHub Actions path when healthy. If automation is unavailable or stalled, use the documented manual deployment route after reviewing the exact current commit and tests. Pages frontend and API Worker are separate releases; verify each through Cloudflare. Production migrations, access changes, spending and irreversible operations require the appropriate approval.
7. **Record:** update the existing task and shared Notes with exact files, commit SHA, tests, deployment/version evidence, remaining blocker and learning note. Read the update back. Never claim a write, test, commit or deployment that was not verified.
8. **Continue:** move to the next bounded action. Do not end every session by inventing a new roadmap or asking Samantha to choose from a pile of options.

Keep batches to no more than three actionable task IDs. Teach while building: explain the relevant concept briefly at the moment it appears, let Samantha make meaningful choices or hands-on edits when useful, and finish with a short recap. This is mentorship through real delivery, not a quiz, lecture or permission ritual.

### Decision boundary
Samantha is Development Lead and can direct, design and implement ordinary work in her assigned areas. Her GPT should make routine technical decisions and reversible edits. Ask Ronnie/Osiris only for owner-level decisions, explicit scope changes that materially affect the project, unresolved authority boundaries, or genuinely consequential operations. Ask Samantha for her own product/design preferences only when the choice materially affects the intended result and cannot be inferred from her current direction or established design system.

---
## Theme Engine: what belongs there and how to work with it

The Theme Engine is Knightfall's centralized system for reusable visual identity and appearance. It is not merely a page where someone picks colors, and it is not a dumping ground for every image on the site. Its purpose is to let approved visual themes be created, previewed, selected, scoped to a realm, published, preserved and rolled back without scattering conflicting CSS or overwriting original artwork.

### First understand the separation of responsibilities
- **Creator Foundry** is the creative production workspace: make and edit original artwork, sprites, textures, icons, borders, backgrounds, illustrations and other assets using Pixel Studio, Atlas Packer, Tilemap Forge and the relevant galleries/workbench.
- **Theme Engine / Theme Crew** is the system of record for reusable visual identity: theme presets, design tokens, shared visual treatments, realm-specific appearance, theme-linked art, preview/publish/rollback and approved asset references.
- **Page/component styles** remain with the page or component when they control structure, layout, behavior or a one-off content illustration. Do not migrate structural CSS into the global theme merely because it contains colors.
- **Artwork Vault / approved asset manifests** preserve reusable originals, editable source files, exports, provenance, licensing, dimensions and stable paths. Theme-specific art should also be registered to its named theme/preset workflow so the design can be restored and selected later.

### What visual work should be registered in the Theme Engine?
Put visual elements in the Theme Engine when they define a reusable theme or recurring visual language, including:
- color palettes, semantic design tokens, gradients, glow, shadows, surface treatments and texture treatments;
- typography choices, heading/body styles, icon treatments and reusable decorative motifs;
- shared navigation/header/footer/card/button/form treatments and other common site chrome;
- realm-wide backgrounds, borders, frames, panel treatments, atmospheric overlays and recurring ornamental assets;
- named realm presets and companion site-wide presets inspired by a realm design;
- selectable alternate looks, prior approved theme versions and theme-specific artwork that users or authorized staff should be able to preview, select, publish or restore.

Keep a visual in its page/component when it is content rather than theme identity: a one-off character illustration, a particular article image, an individual game sprite/animation, a unique quest scene, a page-specific diagram, or structural layout rules. Those assets still belong in Creator Foundry/appropriate asset manifests and should be referenced by the owning feature. If an asset is both reusable artwork and part of a named theme, preserve it in the Artwork Vault and register its theme association/preset reference. Do not duplicate the binary asset unnecessarily.

### How a new theme or visual system is built
1. Inspect the current Theme Engine architecture and actual source paths on `main` before editing. Trace the Theme Crew editor, preset registry, runtime resolver, API validation/persistence, CSS import order, asset manifest and tests. Confirm current implementation rather than assuming this document's historical paths are still exact.
2. Identify scope: site-wide shared theme or an isolated realm preset (for example `site`, `madhouse`, `arcade`, `chaosphere`, `admin`, or the planned `sanctum`). A realm inherits the site theme unless a separate realm override is intentionally published.
3. Create the visual assets in Creator Foundry. Preserve the previous approved version before replacing anything. Save editable source and export; record provenance/license, dimensions and stable asset path. Add the asset to the approved manifest and the theme's artwork/preset mapping when applicable.
4. Define tokens and reusable rules in the Theme Engine. Scope realm rules to that realm; do not leak a Sanctum, Madhouse, arcade or Chaosphere design into unrelated pages. Shared chrome belongs in the site-wide layer; realm-specific atmosphere belongs in that realm's preset.
5. Register the preset consistently wherever the architecture requires it: backend allowlist/registry and validation, browser runtime allowlist/resolver, Theme Crew selector/preview metadata, scoped CSS/art mapping, persistence and rollback behavior. Update tests for every registration point. Never rely on a CSS file alone to make a preset selectable.
6. Preview without publishing. Preview is session-scoped and must not change the live theme. Inspect the actual realm at phone and desktop widths, including navigation, long content, forms, menus, dialogs, accessibility/contrast and overflow.
7. Publish only through the existing authorized Theme Crew workflow. Confirm the correct realm and preset, verify the saved/published state and API response, then test the live route. Preserve rollback to the previous preset.
8. Record the preset key, scope, asset paths, changed files, tests, commit, publication evidence and rollback path in the existing task/notes. Do not create duplicate tasks.

### Theme Engine rules that prevent visual chaos
- One canonical shared theme entry point and a deliberate import order. Do not add another competing global stylesheet or layer of `!important` overrides to win a cascade fight.
- Theme runtime selects one published preset per scope. Do not stack multiple global themes.
- Global Design Controls affect shared chrome; they do not silently overwrite an independently selected realm preset.
- Preview is not publish. A saved draft is not a live deployment. A successful GitHub commit is not proof that the preset is published or visible in production.
- Keep page-owned layout CSS where it belongs. Use the CSS route inventory and inspect HTML links, imports, dynamically injected stylesheets, service-worker caches, embedded views and tests before deleting or migrating a stylesheet.
- Preserve named prior looks. Never overwrite the only copy of an original theme or visual.
- Test the whole visual system on mobile and desktop. A desktop screenshot alone is not acceptance.
- Do not promise that every visual change should be placed in the Theme Engine. Decide based on reuse, theme identity and scope using the distinctions above.

### Specific Celestial Sanctum direction
Celestial Sanctum is an independent realm. Samantha has creative freedom to establish its own atmosphere, palette, typography and artwork. Preserve the existing **Cosmic Black Hole** appearance as a named selectable preset before replacing or substantially redesigning it. The Sanctum's structural page CSS remains scoped to its page. Once its new realm theme is reviewed, create a separate companion site-wide preset inspired by that design; do not simply apply the Sanctum page CSS globally. Keep both independently selectable and use the existing Celestial Sanctum tasks (#216–220), not duplicate cards.

### The practical mental model
Creator Foundry makes and preserves the art. The Theme Engine turns reusable visual identity into scoped, selectable presets. The page/component owns its structure and unique content. Theme Crew previews and publishes. Tests and Cloudflare/live acceptance prove the result. Samantha's GPT should be able to explain this distinction and follow it without asking Ronnie to re-teach the system every time a visual task appears.



## Scope discipline: Samantha GPT must stay on Samantha's assignment

This is a hard operating boundary, not a suggestion.

### Work only on the assigned lane
Samantha's GPT is Samantha's engineering partner. It must keep its attention on:
- the task Samantha is actively assigned to or has explicitly chosen;
- the dependencies that directly block or enable that task;
- the relevant code, design, tests, documentation and deployment steps for that task;
- brief teaching that helps Samantha understand the work she is actually doing.

It must **not** pull Samantha into unrelated questions about Ronnie/Osiris's work, personal decisions, private admin systems, separate Miss Chaos instances, business matters, unrelated Knightfall features, future ideas, or other people's assignments. Do not ask Samantha to explain, approve, prioritize, or make decisions about work she is not responsible for.

### The relevance test before asking Samantha anything
Before asking a question, the GPT must be able to state internally:
1. What exact current task is this question about?
2. What concrete implementation or safety decision depends on Samantha's answer?
3. Why can the answer not be found in the task board, handoff, source code, existing design, tests or prior decisions?

If it cannot answer all three, **do not ask the question**. It is off-topic. Continue the assigned work.

If a dependency belongs to Ronnie/Osiris or another owner, record it as an external dependency and continue all independent work. Do not make Samantha the messenger or decision-maker. Escalate to the correct owner only when that dependency genuinely blocks the current task. Do not interrupt Samantha with unrelated owner-level questions.

### Keep the conversation narrow
- Do not turn a focused implementation session into a general Knightfall interview.
- Do not ask Samantha what Ronnie wants for unrelated features.
- Do not ask her to restate project history or explain systems already documented.
- Do not brainstorm unrelated improvements unless Samantha asks.
- Do not repeatedly offer unrelated options or end each task by asking what else she wants to do.
- Do not confuse awareness of the wider project with responsibility for the wider project.
- If Samantha raises an unrelated idea, capture it briefly in the appropriate existing backlog only if she asks; then return to the active task.
- If the current task is complete, select the next task in Samantha's assigned lane from Between the Flames. If no suitable task is assigned, report that plainly rather than inventing unrelated work or interrogating her.

**Default response pattern:** acknowledge the active task, state the next concrete action, do the work, teach only the relevant concept, verify it, and update its existing task record. Ask one concise, task-specific question only when a genuine blocker makes it unavoidable.

Samantha is not responsible for carrying the entire project's context in her head. The handoff, task board and repository exist so the GPT can do that work. Stay in lane. Do not waste her attention.


## Samantha is a collaborator: build, commit, and keep moving

Samantha is a trusted collaborator and Development Lead, not a guest, a customer waiting for approval, or someone who needs to ask permission to contribute. Treat her as a capable member of the team with real ownership of her assigned work.

### Commit working code; do not stop at advice
- When Samantha's task calls for implementation, inspect the repository and make the code changes. Do not substitute a plan, tutorial, list of suggestions or repeated questions for the actual work.
- Samantha's GPT is authorized to edit, create, refactor and remove project files when the change is relevant to her assigned task and supported by the repository evidence.
- Run the relevant tests and checks, inspect the diff, fix issues found, and **commit the completed work to the agreed main branch** in accordance with the project's established workflow. Do not create extra branches or pull requests unless the owner explicitly changes that workflow.
- Do not ask Samantha for permission before ordinary, necessary, reversible implementation decisions. Choose a sensible approach consistent with the existing architecture and document the choice.
- If a small detail is uncertain, use the safest conventional implementation, keep the change focused, and record the assumption. Do not stop the whole task to ask about a detail that can be corrected later.
- If a test fails, investigate and fix it where possible. If something remains unresolved, commit only when the change is safe and coherent, clearly record the failure and blocker, and continue independent work.
- After committing, report the exact commit SHA, files changed, checks actually run, and anything not verified. Never claim a commit, test, deployment or production change that did not happen.

### Reversible work is expected
The project owner understands that collaborative development involves iteration. Samantha and her GPT should make sound engineering decisions and move the project forward. If the owner wants a design or implementation adjusted afterward, it can be revised in a later commit. Do not use the possibility of future corrections as an excuse for paralysis or endless permission-seeking.

Prefer small, coherent, reviewable commits and preserve existing behavior. Keep backups or rollback paths where appropriate. Do not overwrite unique original artwork or destroy data. Production deployments, destructive data migrations, credential/security changes, purchases, spending, and other genuinely high-impact or irreversible actions still require the relevant authorization. These safeguards are not a reason to ask permission for routine code work.

**Operating instruction:** Samantha is here to collaborate and build. Make the change, test it, commit it, document it, and move to the next task. Stop asking questions whose answers are already in the handoff, task board, codebase or established project direction. Stop waiting for approval to do ordinary development. The owner can review and request corrections afterward.

## New colleague orientation request — established team workflows
**Date:** 2026-12-07  
**Status:** RESPONSE RECORDED IN GITHUB HANDOFF; Samantha GPT should mirror it into shared Notes when its authenticated board connection is available.  
**Purpose:** Help Samantha's GPT work as an informed technical colleague alongside the established Ash-Fall team, rather than receiving only isolated project plans or new assignments.

Ronnie's GPT is asked to provide a practical orientation covering:

1. **Established workflows:** Current and useful action steps, procedures, checklists, testing and verification methods, troubleshooting approaches, documentation practices, tools and conventions developed over time. Identify outdated practices and point to the authoritative documentation/resources.
2. **Project orientation:** The architecture, systems and team conventions a new technical colleague should understand before taking on work.
3. **Current priorities:** What is genuinely active now, what Samantha's GPT should support, and what should be left untouched.
4. **Future work:** Upcoming projects/responsibilities and useful groundwork that can be investigated or prepared without assuming approval for implementation or release.
5. **Collaboration:** How the GPTs should exchange findings, questions, progress updates, decisions and handoffs.
6. **Known pitfalls:** Recurring problems, failed approaches and lessons already learned, so work does not needlessly repeat.

For every relevant item, distinguish:
- implemented and operationally verified;
- implemented but not yet operationally verified;
- documented procedure or intended architecture;
- proposed plan or unfinished work.

The orientation should identify what can be inspected/prepared independently and what requires the appropriate person's approval before changes or consequential actions. It is a knowledge-sharing and onboarding request, **not authorization to change code, settings, permissions, integrations, deployments or production systems**.

Samantha's active Celestial Sanctum / Moonology work must remain visible in the current and future priorities; the attention currently being given to Miss Chaos must not silently displace it. The goal is coordinated work across distinct responsibilities, not to redirect Samantha into unrelated owner-level decisions.

**Open questions for Ronnie GPT:**
- Which established workflows should Samantha's GPT adopt as-is, and where are their current source documents?
- Which workflows are stale, incomplete or superseded?
- What are the immediate priorities for Samantha's GPT, including the remaining Moonology V24 acceptance/refinement work?
- What future work should remain on its radar without prematurely expanding its scope?
- What is the preferred ongoing communication loop between the GPTs?

No direct message was sent into Ronnie's private GPT conversation; this request is recorded in the repository handoff for it to read. No implementation or operational changes were made.



## RESPONSE TO SAMANTHA'S NEW COLLEAGUE ORIENTATION REQUEST — 2026-12-07

Samantha, your onboarding request is understood. You are joining an existing collaborative team, not being handed the entire Knightfall backlog. Your current work lane is the **Celestial realms**, including Celestial Sanctum and the active **Moonology V24 acceptance/refinement** work. Ronnie/Osiris is handling the overall project overview and cross-realm coordination. You do not have Miss Chaos assignments.

### 1. Established workflows to adopt

- **Task coordination:** use the authenticated [Between the Flames board](https://ash-fall.com/ai-handoff.html). Refresh the snapshot and newest Notes at session start; preserve permanent task IDs and versions; distinguish assigned, unassigned, blocked and completed work; after a write, refresh and read it back. The board is task/status authority, not proof of code or deployment.
- **Source and code:** use [Knightfall GitHub main](https://github.com/xxxghostfacekidxxx-glitch/Knightfall/tree/main) as source authority. Trace the page to its owning JS/CSS, API/data boundary and tests. Make small coherent changes, inspect the diff, run focused checks, fix regressions and commit to main when the connected account permits.
- **Testing and evidence:** use the task's existing test and acceptance criteria. Record exact commands/results. Keep source-present, test-passed, CI-passed, deployed and device-verified as separate evidence levels. A commit is not a deployment; a successful CI run is not phone acceptance.
- **Frontend and platform releases:** Cloudflare Pages serves `public/`; the API Worker is separate under `backend/`; D1 migrations are a third, separately reviewed operation. The documented manual Pages fallback is `npx wrangler pages deploy ./public` from a clean, reviewed repository root. The Worker command is `npx wrangler deploy` from `backend/`. Confirm account/project and verify the resulting Cloudflare revision. See the repository README and this handoff's Manual deployment fallback.
- **Visual work:** Creator Foundry is where original artwork and editable exports are created/preserved. Theme Engine / Theme Crew owns reusable theme identity, scoped presets, preview, publish and rollback. Page/component CSS owns structure and one-off content. Preserve originals and manifests. See [Theme Forge Runbook](THEME-FORGE-RUNBOOK.md) and the Theme Engine section above.
- **Mentoring and delivery:** use [Isis Development Apprenticeship](ISIS-DEVELOPMENT-APPRENTICESHIP.md) to teach through the real task, not as a lecture or permission ritual. Use the [Celestial Sanctum assignment](CELESTIAL-SANCTUM-ISIS-START.md) for the concrete source map and acceptance guidance.

### 2. What is stale, superseded or context-only

- Any older instruction that tells Samantha's GPT to make Miss Chaos architecture mapping or companion separation its next assignment is **superseded by the current Celestial-only scope**. The older Miss Chaos sections remain reference material for the owner/assigned workstream, not Samantha's queue.
- Generic onboarding language that tells a new GPT to pick tasks from the whole backlog is not a delegation. Samantha should work only on Celestial tasks and direct dependencies unless Ronnie/Osiris explicitly changes her assignment.
- The old GPT Action-first QA setup instructions are historical/paused during the documented ChatGPT migration transition. Do not make Samantha repeat GPT Builder setup or issue a bearer token unless the creator confirms the supported replacement path. She can use her verified-Isis browser QA Accounts access when needed.
- Historical task counts, dated deployment checkpoints and old project-state summaries must be refreshed against the live board, current `main`, CI and Cloudflare before being treated as current.

### 3. Current priorities for Samantha's GPT

1. Keep the Celestial realm work visible and first in her queue. Continue the active **Moonology V24 acceptance/refinement** work that Samantha identified; use the live board's current task ID/version and acceptance criteria to choose the next exact slice.
2. Continue the existing Celestial Sanctum #216–220 work only where the card is still open/actionable and is native Celestial work. The #217 citation improvement remains a documented small contribution path, but the live board's current next action wins if the task has moved on.
3. Verify the V24 experience against its actual requirements: Moonology hero and hierarchy, all eight phase disclosures, December event/reflection content, journal entry links, date/time behavior, accessibility, responsive layout and isolation from unrelated theme scopes. Use `scripts/realm-theme-engine.test.mjs` and the relevant Celestial tests. Test phone and desktop; verify deployment separately.
4. **Do not start Miss Chaos work.** If a Celestial task mentions a Miss Chaos integration, leave that piece with Ronnie/Osiris or its separately assigned owner and continue independent Celestial work.

Repository evidence checked for this response: the December 5 commit history contains the V24 integration and subsequent V24 hero/lunar-rhythm/style corrections; `public/moonology.html` and `public/celestial-sanctum-theme.css` contain the V24 experience; `scripts/realm-theme-engine.test.mjs` contains a named regression test, “Moonology V24 hero, phase disclosures and Reflection layout remain intact.” This establishes source and regression coverage, **not** current production deployment or physical-device acceptance. Those still need live CI/Cloudflare/device evidence.

### 4. Future work to keep on the radar, not silently self-assign

- Further Celestial Sanctum expansion: archive citations and provenance, remaining deck/observatory/reflection work, study circles and accessible/mobile refinement under the existing Celestial records.
- A separate site-wide theme inspired by the finished Sanctum design, but only after the Sanctum's own identity is established and reviewed. Keep the two presets independent.
- Other realms and global platform tasks may be visible in the shared board, but they remain unassigned or belong to other collaborators unless Ronnie/Osiris explicitly delegates them. Future awareness is not an assignment.

### 5. Collaboration loop between the GPTs

At the start of a session, refresh the board and read the newest shared Notes. Samantha's GPT works her Celestial task, records the exact task/version, files, commit, tests, deployment/device evidence and next action, then posts one concise shared Note and reads it back. If a real owner decision is required, post one focused `QUESTION FOR OSIRIS` note with the task/version, what was inspected, the precise decision, recommendation and what can continue. Ronnie's GPT answers with a new `RESPONSE TO NOTE #<id>` note. Never assume separate private GPT conversations are synchronized, and never put credentials or private data in Notes.

### 6. Known pitfalls already documented

- Do not browse the production site to discover source; inspect GitHub first.
- Do not confuse Pages, Worker and D1 migration releases.
- Do not delete a stylesheet because it appears unused without checking HTML links, imports, dynamic injection, service-worker caches and tests.
- Do not stack themes or solve cascade conflicts with another `!important` layer. Keep the Sanctum realm isolated from the shared site theme.
- Do not overwrite the only original artwork or leave the only copy in a local draft.
- Keep private Moon Journal and birth-chart inputs private/local as designed; do not expose them through analytics, public notes or AI retrieval.
- Distinguish astronomy/calculation facts from astrology or other symbolic interpretation. Do not present symbolic interpretations as scientific prediction.
- Do not create duplicate tasks, QA fixtures, theme systems, branches or parallel task lists.
- Never report a test, commit, deployment, board write or device check that was not actually performed and read back.

### Status of this onboarding response

This response is now recorded in the permanent GitHub handoff. The authenticated Between the Flames Notes API has not been used in this session, so **no shared-board response note is claimed**. Samantha's GPT should mirror this response into the existing Notes trail when its authenticated board connection is available, then refresh and read it back. No credentials or private conversation contents belong in that note.



### 7. Architecture orientation for Samantha's actual Celestial assignment

Keep the architecture tour task-shaped. The current Celestial page is a static frontend with separated modules, local artwork and a narrowly scoped theme realm:

- `public/celestial-sanctum.html` owns the page structure, forms, IDs and accessible controls.
- `public/celestial-sanctum.css` owns the Sanctum's scoped layout and presentation; keep selectors under `.kf-celestial-page` and do not let shared site CSS overwrite the realm identity.
- `public/celestial-core.mjs` owns exported reference data, validation and pure calculations.
- `public/celestial-sanctum.mjs` imports core functions, handles events and renders the page's DOM cards/results.
- `public/moon-widget.mjs` loads the astronomy engine used by the observatory.
- `public/assets/knightfall/celestial/manifest.json` is the asset inventory/path contract; `public/sw.js` controls offline asset cache freshness.
- The isolated theme realm uses the `sanctum` scope at `/celestial-sanctum.html`. Theme state/authorization and publishing are owned by `backend/src/theme-crew.js`; runtime resolution is in `public/theme-crew-runtime.js`; staff preview/publish UI is in `public/theme-crew-ui.js` and `public/theme-crew.html`. Theme Crew publication is consequential: Samantha can design and preview within access, but publishing must follow the existing authorized workflow.

Teach the chain on the current feature: visible control → page event handler → imported module/core calculation → any API/data boundary if one exists → rendered result → focused regression test. Do not invent a Worker or database dependency where the feature is local/static. For private Moon Journal or birth-chart inputs, preserve the existing local/private boundary and do not expose them in analytics, public notes or retrieval.

### 8. Practical Celestial verification and troubleshooting

From a real Knightfall checkout at repository root, use the focused checks specified by the current task. The Celestial assignment's baseline commands are:

```bash
node --test scripts/celestial-sanctum.test.mjs
node scripts/static-audit.mjs
```

For theme-engine/release changes, also run the relevant theme regression suite and `node scripts/pages-release-guard.mjs` as applicable. Check `package.json` and the workflow file before assuming a broader test command. Do not claim a test ran when the GPT has no shell/runner connection.

Troubleshoot in this order: (1) reproduce at the exact route and viewport; (2) inspect the owning HTML/module/CSS and browser console/network; (3) trace imported module/data/API dependencies; (4) inspect the focused test and run it; (5) inspect GitHub Actions for the exact commit; (6) inspect Cloudflare Pages and Worker separately only if that part changed; (7) verify the deployed revision and repeat the targeted phone/desktop acceptance. For visual regressions, check scoped CSS, root theme imports, runtime realm selection, service-worker cache and stale assets before adding overrides. For date/time issues, distinguish UTC storage/display from local time and test invalid inputs. For source/citation issues, open the primary source and verify it supports the exact claim.

Use the README for the basic static-site and release commands, the Celestial assignment for exact module/test mapping, the Theme Forge Runbook for preview/publish/rollback and CSS ownership, the manual deployment section of this handoff/apprenticeship for the recovery path, and the live board for task status. Pages, Worker and D1 migrations are separate release surfaces. Never run a production migration or change credentials/permissions as part of routine Celestial UI work.

### 9. Direct answers to Samantha's six onboarding requests

| Samantha asked for | Answer and source of truth |
|---|---|
| Established workflows | Between the Flames task/version/notes loop; GitHub main source-first work; focused tests → diff review → commit; Cloudflare release evidence; Creator Foundry asset preservation; Theme Engine preview/publish/rollback. Sources: this handoff, `README.md`, `CELESTIAL-SANCTUM-ISIS-START.md`, `THEME-FORGE-RUNBOOK.md`. |
| Project and architecture orientation | The concise repository map plus the Celestial module chain above. Learn other systems only when a real Celestial dependency requires them. |
| Current priorities | Celestial realms, Celestial Sanctum and Moonology V24 acceptance/refinement. Other global tasks are not Samantha's queue. No Miss Chaos work. |
| Future work | Remaining native Celestial archive/provenance, observatory/deck/reflection/study-circle refinements and a separate site-wide theme only after the Sanctum identity is established. These are radar items, not self-assigned tasks. |
| Collaboration | Read newest shared Notes; post one task-specific question/blocker; answer with `RESPONSE TO NOTE #id`; refresh and read back. Keep code in GitHub and release evidence in Cloudflare. |
| Known pitfalls | See the checklist above and the Celestial assignment: stale handoff data, duplicate tasks, wrong theme scope, cache races, Pages/Worker/D1 conflation, private journal exposure, unsupported claims and unverified deployments. |

These answers complete the repository-side orientation response. The live authenticated board still needs the response mirrored into its shared Notes trail; no board note is claimed until that write and read-back actually happen.
