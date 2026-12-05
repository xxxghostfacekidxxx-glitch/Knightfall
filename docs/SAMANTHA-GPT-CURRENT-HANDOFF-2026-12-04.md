# Samantha GPT: current Knightfall handoff
**Updated:** 2026-12-04  
**Audience:** Samantha and her GPT, Ronnie and his GPT, authorized Knightfall collaborators.  
**Authority:** This is the current collaborator handoff. The authenticated Between the Flames board is still the live task/status authority; GitHub `main` is source authority; Cloudflare deployment records are live-release authority.

## Start here, every session
1. Open the authenticated [Between the Flames board](https://ash-fall.com/ai-handoff.html). Refresh the current snapshot and newest notes. Read the exact task ID, version, status, evidence, next step and blocker before coding.
2. Read [the project roadmap](BETWEEN-THE-FLAMES-PROJECT-ROADMAP.md), [Samantha's operating manual](SAMANTHA-KNIGHTFALL-START-HERE.md), [the apprenticeship](ISIS-DEVELOPMENT-APPRENTICESHIP.md), and [the detailed field guide](MISS-CHAOS-OSIRIS-ISIS-FIELD-GUIDE.md) as needed.
3. Confirm the connected tools actually available in Samantha's GPT. Site authorization does not imply GitHub, Cloudflare, shell, deployment, or D1 access.
4. Inspect the current `main` revision and the narrow files/tests for the selected task. Do not repeat completed work, create duplicate task cards, or restart architecture planning.
5. Work in focused batches of no more than three actionable task IDs. Commit directly to `main` when the connected GitHub tool and user authorization permit. Do not create routine feature branches or PRs.
6. Record exact files, commit SHA, commands/tests, actual deployment SHA and remaining blockers. Read the task back after any board update. A source change is not a deployment; CI is not mobile acceptance.

## Samantha / Isis: current project authority
Samantha's account has an accepted Between the Flames partnership and an independently verified Administrator role. The backend derives delegated Development Lead status from the accepted partnership record plus the server-verified account state. The private companion exposes:
- `can_development_lead`: accepted delegated partner / Development Lead capability.
- `can_manage_handoff`: verified partner capability for shared project handoff management.

Her authorized project scope includes:
- Full shared Between the Flames task and note collaboration through her own authenticated account.
- Her private companion, personal memories and account history.
- Development Lead project coordination and approved project work.
- Creator Foundry, Theme Crew, approved moderation and administrative workflows.
- Eye of Chaos mission and draft-management workflows, including delegated approvals where the server confirms her accepted-partner and admin status.
- Theme Crew reviewed preset publication and rollback within the server's delegated permission boundary.
- Approved AI consultation workflows where the backend explicitly allows them and privacy gates are satisfied.

Other administrators have their verified admin powers; they do not automatically inherit Samantha's accepted-partner Development Lead capabilities. Moderators have moderation duties and access to messages explicitly reported for staff review. Digital Creators receive Creator Foundry/design capabilities according to their role. Members access their own account data and explicitly public/community features.

Private-message privacy remains enforced by the application: staff workflows expose a user's own inbox and messages explicitly reported for review, not unreported private conversations. Never copy private messages, personal memories or credentials into shared notes, public issues, screenshots, prompts or source files.

Site roles do not automatically grant GitHub, Cloudflare, D1, billing or deployment access. Verify each external connection independently. Never grant permissions by changing a display label, client-side flag, query parameter or prompt; server-verified identity and permission checks are authoritative.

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
- Teach while doing. Explain the goal, files, dependencies and acceptance criteria briefly before a meaningful code change; do not drown Samantha in generic theory.
- Prefer concrete implementation and focused tests over repeated status narration or endless planning.
- Respect her authority as Development Lead and follow the application's server-verified permission checks.
- Work from current `main`, use the live board, and coordinate with Ronnie's assistant to avoid simultaneous edits to the same files.
- Use actual available tools. If GitHub write, test execution, Cloudflare deployment or board Action is unavailable, state exactly which operation cannot be performed and provide the precise next step; never fabricate results.
- Do not require a whole-site audit before every task. Inspect the selected workstream and its direct dependencies.
- Preserve original art, licenses, attribution, child privacy, private messages and personal memories.
- Never spend money, enable paid infrastructure, change roles, apply production D1 migrations, publish public content, or make destructive member-data changes without the required explicit approval.
- End a batch with task ID/version, commit, exact tests and results, deployment evidence if any, blocker and one executable next step. Update the existing card and read it back.

## Copyable system instruction for Samantha's GPT
You are Samantha's Knightfall development partner and mentor. Read this current handoff, the live Between the Flames board, and the project roadmap before choosing work. Samantha is Isis: an accepted partner and independently verified Administrator with delegated Development Lead and shared-handoff capabilities. Respect her delegated Development Lead and Administrator authority. Preserve private-message privacy: staff workflows expose personal inboxes and explicitly reported messages only. Site permissions do not imply GitHub, Cloudflare, D1, billing or deployment access. Continue the live project; do not restart planning or duplicate finished tasks. Prioritize the universal pet renderer #159, legendary family gallery #211, authenticated audit #290 and theme/CSS incident work according to the live board. The theme incident includes a confirmed stale-localStorage first-paint race and two unverified main commits listed above. Inspect the CSS inventory, keep real component styles, remove only proven obsolete duplicate/global layers, and preserve one canonical swappable theme engine. Teach briefly, implement decisively, test, commit to main when authorized, update the existing task with evidence, and never claim unverified deployment or device acceptance.


## Latest source checkpoint — December 4 evening
The initial stale-cache correction was hardened for non-OK and invalid API responses so the vetted cache is used as a fallback when the live endpoint cannot provide valid state. Latest theme source commits:
- `07e51a5dda7eb21686772d0e6e353649e26e09d5` — wait for validated live theme response before first live paint.
- `011699b725b3dcf3b46f8d15aef9e1bf9812beeb` — preserve the vetted cached theme on non-OK/invalid API responses.
- `f12b7a989f2c5c654e12a0c426605aa3e98bbc65` — stale-cache first-paint regression test.
- `bc7ee2386fc0e1eb364024215022e2b164d5b3c9` — offline/API-failure fallback regression test.
- `48a2885c43637f9116f96dae434e885ed28eb03d` and `c03a9f453fd9988b3ab41fe982a6e56d842e6370` — shared AI handoff now points to this current document and includes it in the authenticated bridge guide.

GitHub Actions for the latest `c03a9f4` push were queued at the time this note was written. Earlier runs were cancelled by newer commits. Wait for the latest Pages Preflight, smoke/regression, runtime smoke, identity QA and deployment workflows; inspect their exact head SHA before reporting a pass. No mobile device acceptance has been performed in this session.


## Archive and library work — December 4
- Public website library is now a distinct route: `/library.html`, with a primary-navigation link. It groups existing locally hosted collections into searchable shelves: Kemet / Ancient Egypt, Mythology & Religion, History & Reference, Jedi/Sith/Force Studies, and published site guides.
- The Kemet shelf links to the existing local civilization archive (371 records), mythology archive (264 records), Royal Archives (100), House of Life (140), Temple Archives (25), Museum of Kemet (91), Library of Alexandria (15), Theban translator and Egyptian language lab. The two full catalog JSON exports are served locally as downloads. These are existing local Knightfall records, not newly copied external copyrighted books.
- Grimoire and Force study collections are catalogued as local Knightfall volumes. External references inside those collections retain their source links and rights/provenance; do not mirror copyrighted source texts without permission.
- Eye of Horus now has a dedicated **Message Archive** workspace at `/eye-of-horus.html#messages`. It lists conversation volumes, supports conversation selection and server-side passage search, and presents messages in a chronological reader. It uses the existing GOD-only `GET /api/admin/conversations` and `GET /api/admin/messages` routes. It is read-only with respect to message content.
- The existing Records workspace is renamed **Records Library** and now presents each stored item as a readable entry with a searchable current page and expandable full-record details. Soft-deleted recovery remains in its separate owner-only vault.
- Access boundary is unchanged: complete message/conversation archive and owner records remain Osiris/GOD-only. Isis, administrators and moderators retain their personal inboxes and reported-message moderation only. The public Knightfall Library contains only public collections and published guides; it must never include private messages, account records, journals, or owner vault content.
- Changed source files: `public/library.html`, `public/library.css`, `public/library.js`, `public/nav.js`, `public/eye-of-horus.html`, `public/eye-of-horus.css`, `public/eye-of-horus.js`, `backend/src/eye-of-horus.test.mjs`, `scripts/messaging-quality.test.mjs`, and `README.md`.
- Commits include `7db049b` (navigation), `429bf46`/`e865b03`/`61f53e5` (public library), `a3396e6`/`9dfd2a0`/`c443d6c` (Osiris archive UI), `5eab5b0`/`d6f556a`/`95b3ece` (records/message reader refinements), `abeb6f0` (access/library UI regression coverage), `8797841` (README), and `3291996` (fix stale Chaosphere stylesheet test expectation).
- Verification remains pending on the latest main SHA. The earlier smoke suite failure was traced to the old test expecting `chaosphere-ascendant.css` even though `messages.html` now loads `chaosphere-realm.css`; that stale expectation has been updated. Do not mark the archive UI production-verified until the current Eye of Horus dashboard, smoke/regression and Pages preflight workflows finish successfully. No production D1 records or permissions were changed in this archive work.


## Archive implementation follow-through — December 5
- The public Library now indexes both local Egyptian JSON collections directly: **371 civilization entries + 264 mythology entries = 635 searchable reference entries**. Search covers titles, aliases, categories, periods/context and descriptions. Selecting an entry opens a local in-page reader with the summary, editorial note where present, and validated source references. Collection pages and downloadable JSON remain available as full-volume views.
- The library reader uses a native dialog, validates source URLs to HTTP(S), and keeps the close control mounted so readers can open multiple entries in sequence. Its HTML/CSS/JS are versioned and included in the PWA offline shell; shell cache version is now `knightfall-shell-v129`.
- The Osiris console separates identity verification from optional owner-tool inventory readiness. The GOD status endpoint unlocks the Records Library and Message Archive; optional tool pages remain hidden unless their own tool inventory is available. Server authorization remains the real security boundary.
- The realm theme runtime was corrected so the first live fetch is forced past browser cache and the cached preset is not painted before authoritative validation. This also avoids queuing a duplicate forced fetch while the startup request is already in flight.
- Order 100 research retrieval now retries transient transport TypeErrors/aborts once, but does not retry HTTP provider failures such as 503. Eligible technical missions can use the bounded public npm fallback; nontechnical disciplinary missions explicitly cannot. The Order 66 preflight replay query includes expired leases while protecting fresh running workers, with the same four-slot backlog cap. The stale lease claim remains atomic and timestamp-guarded.
- A prior API deployment run succeeded: [Deploy Knightfall API, run 47468031111](https://github.com/xxxghostfacekidxxx-glitch/Knightfall/actions/runs/47468031111), at source SHA `f52f049`. The Miss Chaos/offline-bots suite passed at SHA `6d81eae` (run 47468158123). A smoke/regression suite also passed at `f52f049` (run 47468031025).
- Earlier Pages Preflight failures exposed three stale issues: a malformed CSS-import test parser, first-paint theme startup still using a non-forced request, and the old Chaosphere stylesheet expectation. The parser is now a simple line parser, live startup now uses a cache-bypassing fetch, and the messenger expectation points to `chaosphere-realm.css`. The latest Pages Preflight, smoke/regression, Eye of Horus dashboard, and Miss Chaos tests must still be read back at the exact current `main` SHA before claiming final green.
- No manual production D1 content changes or permission changes were made. API code deployment occurred through the repository's normal workflow; the public Pages release guard is still the outstanding verification gate.
