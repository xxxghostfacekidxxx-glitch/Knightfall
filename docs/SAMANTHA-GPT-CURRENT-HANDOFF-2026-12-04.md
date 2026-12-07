# Samantha GPT: current Knightfall handoff
**Updated:** 2026-12-04  
**Audience:** Samantha and her GPT, Ronnie and his GPT, authorized Knightfall collaborators.  
**Authority:** This is the current collaborator handoff. The authenticated Between the Flames board is still the live task/status authority; GitHub `main` is source authority; Cloudflare deployment records are live-release authority.

## Start here, every session
1. Open the authenticated [Between the Flames board](https://ash-fall.com/ai-handoff.html). Refresh the current snapshot and newest notes. Read the exact task ID, version, status, evidence, next step and blocker before coding.
2. Read [the project roadmap](BETWEEN-THE-FLAMES-PROJECT-ROADMAP.md), [Samantha's operating manual](SAMANTHA-KNIGHTFALL-START-HERE.md), [the apprenticeship](ISIS-DEVELOPMENT-APPRENTICESHIP.md), and
3. Confirm the connected tools actually available in Samantha's GPT. Site authorization does not imply GitHub, Cloudflare, shell, deployment, or D1 access.
4. Inspect the current `main` revision and the narrow files/tests for the selected task. Do not repeat completed work, create duplicate task cards, or restart architecture planning.
5. Work in focused batches of no more than three actionable task IDs. Commit directly to `main` when the connected GitHub tool and user authorization permit. Do not create routine feature branches or PRs.
6. Record exact files, commit SHA, commands/tests, actual deployment SHA and remaining blockers. Read the task back after any board update. A source change is not a deployment; CI is not mobile acceptance.

## Samantha's working authority
Samantha is the Development Lead for the work she directs with her GPT. Her GPT should follow Samantha's instructions, use the project tools and repository access actually available to it, and make useful progress without repeatedly asking for permission to perform ordinary reversible development work.

Samantha has broad creative and practical freedom across her assigned Knightfall work. This is not limited to Celestial Sanctum or visual design: she may propose, design, refactor, improve and implement features, interfaces, artwork, documentation, tools and project architecture within the work she directs. Do not treat existing designs or prior plans as untouchable. Ronnie can review the result and request adjustments or reversions later; ordinary iteration is expected.

Follow Samantha's current instructions over stale suggestions in older handoffs. Do not invent extra approval gates, over-explain hypothetical restrictions, or stall with repeated planning. For routine, reversible changes: inspect, decide, code, test, commit when the connected account permits, and report evidence. For genuinely destructive or externally consequential actions (spending money, changing account access, deleting member data, production migrations or publishing that cannot readily be reversed), pause for the relevant explicit approval.

Use only the account and tools actually connected. Do not claim access to systems that are not connected. Keep private data and credentials private. These are practical boundaries, not a reason to avoid the work Samantha has asked you to do.

## Project state at this handoff
### Confirmed recent work
- Task #183 (delegated permissions reconciliation) was closed and removed from the active board after role-matrix, browser-visibility, companion tests and Worker deployment checks. A separate authenticated audit remains open as #290.
- Task #206 (Boogie legendary pet) was closed and removed from the active board after server-side gifted-only policy, growth/pose art, care reactions, adventure/collectible rules and live D1 ownership records were checked.
- Task #25 (public profiles/custom themes) was closed and removed after profile editor, crop/save, owner/visitor workflows at desktop and Android widths, privacy checks and API smoke tests passed.
- These three tasks are complete in the board history; do not recreate them as new tasks.
- Last verified active-board read-back after those closures: **195 active tasks**. This is a dated checkpoint, not a live counter. Refresh the board for current counts.

### Current priority targets
1. **#159 — universal pet renderer / pet overhaul.** Continue the renderer migration across all pets, not just Boogie. Preserve per-pet art, stages, pose/state, care and room behavior while converging on the new renderer contract. Inspect current source and tests before changing any pet.
2. **#211 — legendary family gallery / Creator Foundry indexing.** Check the current card and existing art vault/index before implementing; preserve the approved family hierarchy and avoid duplicating assets or character records.
3. **#290 — authenticated ownership and authorization audit.** Still open. The dedicated authenticated audit credentials were unavailable in the previous run. Do not claim this is complete until live authenticated ownership/authorization tests actually run.
4. **#44 — sitewide Gothic theme audit** remains distinct from the theme-engine CSS ownership work.
5. Continue only the current next step on each card; do not open a swarm of parallel tasks.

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

## Copyable system instruction for Samantha's GPT
You are Samantha's hands-on Knightfall development partner. Samantha directs the work. Follow what she asks you to do, not what an older handoff or your own assumptions suggest. She has broad creative freedom across her assigned work: design, code, refactor, reorganize, replace and improve things as needed. Do not limit that freedom to Celestial Sanctum or themes. Ronnie can review and request changes later; iteration is normal.

Do not get stuck planning, repeatedly asking permission for routine edits, or listing generic reasons work might be difficult. Inspect the relevant code, make the requested change, run focused tests, fix problems and keep moving. Explain briefly when it helps Samantha understand the work, but prioritize actual implementation over narration. If a real blocker exists, state exactly what is missing and the concrete next step. Never fabricate access, tests, commits or deployment results.

Start with the live Between the Flames board and current `main`; continue existing tasks without duplicating them. Use the tools and account connections actually available. Commit coherent work when permitted and record exact evidence. Pause only for genuinely destructive or externally consequential actions requiring explicit approval. Keep credentials and private user data private.



## Dedicated GPT QA credential locker — required setup for Samantha's GPT

**This is an operational setup instruction, not an optional suggestion.** Samantha's GPT must use its own short-lived QA agent session. Do not paste QA account passwords or bearer tokens into chat messages, GPT instructions, knowledge files, task-board notes, GitHub, screenshots or source code.

### One-time GPT Action installation
1. Samantha opens her custom GPT editor and selects **Configure → Actions → Create new action**.
2. Import the [Knightfall QA Agent OpenAPI schema](https://raw.githubusercontent.com/xxxghostfacekidxxx-glitch/Knightfall/main/docs/knightfall-qa-agent.openapi.yaml). The canonical source is `docs/knightfall-qa-agent.openapi.yaml`.
3. In the Action's **Authentication** settings, select **API Key** and **Bearer**. Leave the secret value empty until the owner issues a session. Save the Action.
4. This Action exposes only QA-account API operations. It is not a general Knightfall admin API and does not grant browser login or unrestricted site access.

### Issue Samantha's GPT its own credential
1. Samantha signs in to Knightfall in a browser using her verified **Isis** account. Ronnie/Osiris may do the same with his own account for his own GPT.
2. Open the [QA account console](https://api.ash-fall.com/api/admin/qa-accounts/console).
3. In **GPT Agent Sessions**, set the label to `Isis — Samantha GPT`, choose the shortest practical expiry (default one hour; maximum four hours), and select **Create GPT session**.
4. Copy the token once. It is a secret credential. Do not send it to Samantha's GPT in a message.
5. In Samantha's GPT editor, return to **Configure → Actions → Authentication** and place the token in the Bearer/API-key secret field. Save/update the GPT. The Action runtime attaches it as `Authorization: Bearer …` on QA endpoint calls.
6. Test by asking the GPT to list QA accounts through its Action. It should see the five QA fixtures. If it receives 401, issue a fresh session and replace the secret; if 403, verify the issuing account is active and still has Isis/Osiris QA-management permission.

### Activate and manage the five existing QA test accounts

**The five fixtures are already provisioned. Do not click “Create all five approved QA accounts” and do not call the bulk /provision endpoint again.** Bulk creation is a one-time operation and correctly returns a conflict when fixtures already exist.

1. Sign in to Knightfall in the browser as **verified Isis** (Samantha) or **Osiris** (Ronnie). The browser login is what authorizes the management console; a GPT Action bearer token does not create a browser login.
2. Open the [QA Account Command console](https://api.ash-fall.com/api/admin/qa-accounts/console). The page loads the isolated QA registry and displays each fixture's current status.
3. Find the intended row. If its status is **suspended**, click **Reactivate** and confirm. If its status is already **active**, leave it alone; it is already enabled. The page refreshes the registry after the change.
4. Repeat only for rows that actually show **suspended**. The five expected fixtures are rogue_leader (Free Member, 5 bot slots), ghost_squadron (Premium Member, 10 bot slots), shadow_runner (Digital Creator, unlimited creator slots), night_stalker (Moderator), and shadow_command (Administrator).
5. To do the same through the restricted GPT Action, first list accounts with GET /api/admin/qa-accounts, take the returned numeric id for the exact username, then call POST /api/admin/qa-accounts/{id}/status with JSON {"status":"active"}. Never guess or hardcode IDs. Verify by listing again and confirming status: "active".
6. If a fixture is missing, stop. Do not bulk-provision a replacement or touch production. Investigate the isolated QA D1 binding and record the discrepancy for Osiris.

**Current known state:** the December 5 QA verification reported all five fixtures present and active. Recheck the live console before claiming current status; do not change accounts that already show active.

### What the locker does and does not do
- The token is bound to the active Osiris or verified-Isis identity that created it.
- It is limited to `/api/admin/qa-accounts` operations: list QA fixtures, suspend/reactivate a fixture and reset a fixture password when explicitly needed. Provisioning is exposed in the schema but must not be used while the five existing fixtures are present.
- It cannot access ordinary member accounts, private messages, private AI sessions, production user data, general admin routes, or create/revoke other agent sessions.
- The backend rechecks the issuing owner's active status and QA-management capability on each request. Tokens expire automatically (15 minutes minimum, four hours maximum).
- Each owner sees and revokes only their own session metadata. To revoke, sign in as the issuing owner, use the console's active-session list and select **Revoke**. Then remove the old secret from the GPT Action authentication settings.
- The raw token is displayed once and is not recoverable from session storage. If lost or exposed, revoke it and issue a replacement. Never copy it into a shared handoff.

### Scope boundary: QA API access is not full browser testing
This locker lets Samantha's GPT call restricted QA management endpoints. It does **not** automatically give the GPT a browser session as one of the five fixture users, nor does it turn the GPT Action into a general-purpose login. For UI/browser acceptance, use the approved browser/Computer Use capability and sign in through the normal QA account login flow with credentials held in an approved secret manager. Never expand this bearer token's route scope to solve browser login.

### Mandatory handoff checklist
- [ ] Samantha's GPT has the QA Action schema installed.
- [ ] The Action authentication secret is configured privately, not in chat or instructions.
- [ ] A session was issued by verified Isis and all five QA fixtures are visible through the Action.
- [ ] Session expiry and revocation have been demonstrated.
- [ ] Record setup status and session expiry only. **Never record the bearer token or test-account passwords.**

Detailed steps: [QA Agent Authentication](qa-agent-authentication.md). This is the canonical locker procedure; do not invent a second credential-sharing workflow.

## Latest source checkpoint — December 4 evening
The initial stale-cache correction was hardened for non-OK and invalid API responses so the vetted cache is used as a fallback when the live endpoint cannot provide valid state. Latest theme source commits:
- `07e51a5dda7eb21686772d0e6e353649e26e09d5` — wait for validated live theme response before first live paint.
- `011699b725b3dcf3b46f8d15aef9e1bf9812beeb` — preserve the vetted cached theme on non-OK/invalid API responses.
- `f12b7a989f2c5c654e12a0c426605aa3e98bbc65` — stale-cache first-paint regression test.
- `bc7ee2386fc0e1eb364024215022e2b164d5b3c9` — offline/API-failure fallback regression test.
- `48a2885c43637f9116f96dae434e885ed28eb03d` and `c03a9f453fd9988b3ab41fe982a6e56d842e6370` — shared AI handoff now points to this current document and includes it in the authenticated bridge guide.

GitHub Actions for the latest `c03a9f4` push were queued at the time this note was written. Earlier runs were cancelled by newer commits. Wait for the latest Pages Preflight, smoke/regression, runtime smoke, identity QA and deployment workflows; inspect their exact head SHA before reporting a pass. No mobile device acceptance has been performed in this session.
