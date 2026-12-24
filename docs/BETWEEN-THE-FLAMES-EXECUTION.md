# Between the Flames — execution board

> **Repository stewardship preparation — 2026-12-24:** Lord Vader is preparing to transition the non-Miss-Chaos repositories to Samantha. Initial scope: `Knightfall` and `knightfallthemeengine`; inventory any additional Knightfall/Sanctum repositories before proposing inclusion. **Miss Chaos is explicitly excluded and remains Lord Vader-only.** No ownership transfer has occurred yet. Samantha's GPT must tell her about this preparation when it reads the current handoff. Repository-by-repository readiness review comes next; actual ownership, access, billing, deployment or domain changes require Lord Vader's explicit approval. See `docs/SAMANTHA-GPT-CURRENT-HANDOFF-2026-12-04.md` for the full instructions and safeguards.
Canonical live board: https://ash-fall.com/ai-handoff.html. This outline is a work order, not a status ledger. Current task versions, blockers and acceptance evidence live in D1. No new duplicate cards for the ideas below.

> **Current role and access policy (2026-12-21):** Lord Vader is the sole GOD-mode authority. Samantha is authorized for restoration as **Grand Inquisitor**, the highest delegated rank beneath Lord Vader. Once the protected appointment is applied and verified, she receives the full active Inquisitor permission set, including administrator/moderation operations, Creator Foundry, Theme Forge editing/publishing/rollback, Eye of Chaos staff tools, QA Accounts, delegated development leadership and full shared Between the Flames collaboration. Her private dashboard is https://ash-fall.com/inquisitor-dashboard.html. Knightfall GitHub write access is verified; ThemeEngine GitHub write access is verified for Samantha's account. Miss Chaos and its private assistant infrastructure remain Lord Vader-only and are not Samantha's assignment. The Grand Inquisitor appointment is owner-only and must use POST /api/god/grand-inquisitor/restore; do not write D1 directly or treat a generic role selector PATCH as an appointment. No GOD, owner mailbox, private vault, Eye of Horus, Quota Guardian, billing or owner-only permissions are delegated.

## Work rules
- Both assistants: read the current snapshot and exact main before coding. Pick at most three actionable IDs per session; coordinate overlaps. Finish or explicitly unblock each before opening another. Do not reopen done work without a regression. Do not count a parent and its child as two completed deliverables.
- Put one concise next action and concrete completion condition on each card. Put detailed experiments in project evidence files, not the task description. Verification is part of the work, not a queue. Mark a finished card Done and it disappears from the active board. Record concise evidence with the exact revision when relevant. Preserve the audit trail and create a new task if a regression is reported.
- Main only; verify tests and deployment where relevant. Never invent credentials, commit success, deployed behavior, collaboration or device tests. No automatic production model promotion or paid resource activation. Knowledge intake is automatic after archive checks; executable integrations remain approval-gated.

## Live board organization — realm-first hierarchy

The private board's display and filters use ten top-level realm shelves. Existing task IDs, task history, versions, priority, status, source evidence, blockers and current workstream labels are preserved. The existing `area` value remains the project/workstream; the board derives its top-level realm from that value. Do not rename or flatten workstreams into realm labels, and do not create duplicate tasks to make a card appear under another shelf.

| Top-level shelf | Existing workstreams |
|---|---|
| Core Platform | Release & QA; Mobile & Operations; Security & Accounts |
| AI Realms | Miss Chaos; Miss Chaos AI; GOD Console |
| Community Realms | Identity & Social; Chaos Collective; Serrated Signal |
| Creative Realms | Creator Tools; Open Source Arsenal; Gothic Theme & UX |
| Game Realms | Arcade Reliability; Arcade Originals; Cards & Turn Games |
| Creature Sanctuary | Pets & Avatars; Creatures & RPG |
| Knowledge Realms | Celestial Sanctum; Kemet; The Veil; Philosophy; Languages |
| Force and Lore Realms | Force Realms; Sanctuary Archives; Sanctum of Inferno |
| Business and Launch | Commerce & Launch |
| Shared Development | AI Collaboration; Project & Creative |

Construction and shared engineering belong in Core Platform, not scattered among the feature realms. Theme Engine and visual-system construction live under Creative Realms. A realm's game implementation belongs under Game Realms; pets and RPG creature work belong under Creature Sanctuary. AI assistant construction belongs under AI Realms, while collaborator onboarding and cross-project coordination belong under Shared Development.

The board now provides a realm filter first, then a workstream filter. Task cards are visually grouped by realm and sorted within each realm by priority/progress. New tasks retain their selected workstream and are automatically displayed under its mapped realm. If a new workstream is introduced, update the mapping and this table together. Unknown workstreams temporarily fall under Shared Development until explicitly classified.

## Lord Vader / main development queue
| Order | Existing task IDs | Finish when |
|---|---|---|
| 1 | #265, #266, #269 | Closed: original checkpoints, private backup restore drill, trained Core 010 research candidate. |
| 2 | #273–275, #293 | Provenance-backed training corpus, held-out contamination check and independent task-level evaluation. |
| 3 | #267–268, #294–295 | Private first-party serving and outage tests; no hosted AI fallback; general-purpose quality and owner canary accepted. |
| 4 | #159, #86, #85 | Remaining QT2D growth/reactions, gear placements and physical-device acceptance. |
| 5 | #15, #16, #230 | Restore dedicated audit credentials; pass role isolation; complete a whole-site responsiveness sweep covering route startup, shared navigation polling, floating-dock observers, theme/CSS cost, messaging, image decoding, API request volume and real Android/iOS/desktop latency. Record before/after measurements and close only against physical-device and deployment evidence. |
| Parallel verification | #28, #39, #42, #50, #116, #136 | Verify existing prepared features against their card-specific criteria; close only after acceptance. |

## Grand Inquisitor / Samantha and her GPT

Samantha's role is the senior delegated development and operations lead beneath Lord Vader. Her work is not restricted to the Celestial lane. Lord Vader may assign her work across Knightfall realms and shared platform workstreams; use existing task IDs, coordinate overlaps, and preserve the single Between the Flames task ledger.

Start each session at the private [Grand Inquisitor dashboard](https://ash-fall.com/inquisitor-dashboard.html), then refresh [Between the Flames](https://ash-fall.com/ai-handoff.html) and newest Notes. Samantha has full shared-board collaboration when her appointment is active. Continue existing Celestial Sanctum/Moonology work, and take additional workstreams as Lord Vader delegates them. Use the current task versions and acceptance criteria; never invent status or duplicate task cards.

Her verified GitHub write access is on Knightfall main. GitHub's live collaborator-permission read-back confirms Samantha has `write` access to `knightfallthemeengine` on `main`. If her GPT cannot see it, verify the GitHub app installation/repository selection in her GPT separately. Use Theme Forge for protected theme work and preserve artwork/version history. Her delegated role includes Eye of Chaos, QA Accounts, Creator Foundry and approved administrative workflows once /api/auth/me confirms those capabilities.

**Miss Chaos is excluded.** Samantha and her GPT must not access, audit, code, test, migrate, deploy or administer Miss Chaos, its private assistant, repository, secrets or data. Lord Vader retains that project exclusively.

Grand Inquisitor is not GOD mode. Keep Lord Vader-only Eye of Horus, private vault, owner mailbox, Quota Guardian, billing and root identity controls protected. External repository, Cloudflare and ChatGPT connections remain separately permissioned and must be verified independently.

For routine reversible work, inspect main, implement, run focused checks, review the diff, commit directly to main when authorized, and update/read back the existing board card and shared note. Pause for destructive, financial, production-data, role/access or irreversible external actions that require owner approval.

## Whole-site organization and responsiveness sweep (existing #15, #16, #230)

**Implementation update (2026-12-04):** shared navigation notification/activity polling, the Miss Chaos dock observer, the Theme Crew runtime, lunar header/page refresh, pet-care countdowns, and Sanctuary overview refresh now use foreground-only one-shot scheduling or scoped observation instead of unconditional recurring intervals. Existing visible-page behavior is retained; hidden tabs cancel scheduled work and resume on return. Regression coverage is included in `scripts/site-startup-performance.test.mjs` and is now an independent Pages release-guard check. This reduces known background work; it does not certify that whole-site performance is complete.



Treat this as a whole-platform engineering pass, not another isolated round of cosmetic cleanup. Audit every public route and shared runtime, including the homepage, member/profile flows, Madhouse, Chaosphere, Miss Chaos, Creator Foundry, Theme Engine, Creature Sanctuary, Chaos Cartridge/casino, archives, staff dashboards and offline/PWA paths. Keep the canonical live board as the only task/status ledger; use the existing platform task IDs above and do not create duplicate cleanup cards.

**Audit and fix in this order:**
1. Establish route-by-route startup and interaction baselines on low/mid-range Android, iOS Safari and desktop. Capture script/CSS transfer and execution cost, long tasks, layout shifts, image decode, memory growth, API request count/latency and background wakeups.
2. Remove unnecessary global work first: duplicate script/style ownership, repeated DOM scans, broad MutationObservers, permanent intervals in hidden tabs, redundant API polling, unbounded listeners/timers, and eager loading of optional tools.
3. Reduce per-route payload: load feature code only where needed; defer noncritical work; lazy-load below-fold imagery and heavy modules; keep image dimensions and responsive variants explicit; avoid decoding full-size art for thumbnails.
4. Normalize architecture without breaking contracts: one owner per shared CSS layer, one canonical route/name per feature with compatibility redirects, clear asset manifests, bounded data/API pagination, and documented ownership for every shared runtime.
5. Re-test real flows after each change. A source-level optimization is not accepted as a performance fix until measured on a deployed build and physical devices. Keep before/after evidence, device/browser, network conditions and exact commit SHA.

**December 4 source fixes now in progress:** shared navigation notification/activity refreshes use foreground-only one-shot timers instead of permanent intervals; the site-wide Miss Chaos dock no longer observes every class mutation across the entire document and scopes class observation to modal candidates. Regression assertions were added to `scripts/site-startup-performance.test.mjs`. These are targeted reductions in background wakeups and observer churn, not a claim that the site's overall lag is solved. Continue profiling every route and fix the next measured bottleneck rather than repeating already-completed fixes.

## Brainstorming inventory — grouped by project, not status
| Vision | Existing tracker |
|---|---|
| Independent Miss Chaos: original general LLM, backup, knowledge, local tools, coding, compiler/decompiler, repair, applets, image/voice, research, site guidance, memory, persona; Order 150/Fist of Chaos peer teachers and archive bots; approved open-source intake | #93–101, #169, #171, #229, #259–263, #265–296 |
| Creature Sanctuary: Neopets/Tamagotchi care, evolutions, legendary family companions, Boogie, Butters, Crush, Trouble, Mayhem, fox, raccoon, axolotl, gear, rooms, arena, player shops, collection economy, profile avatar studio and themes | #85–92, #156–160, #202, #206–207, #210–211 |
| Chaos Cartridge: original arcade, full-screen, daily challenges, leaderboards, no duplicate cabinets; NDYA, Rooftop Riot, Gillrot, Nocturnib, Life-style, Cosmic Ascension, Neon Surge, Zelda-style, city builder, zombie/space prototypes | #48–71, #176, #188, #226–227 |
| Casino, cards and async games: Imp Inferno fish table, Cards Against Chaos, After Hours, Deck Locker, board/family games, cross-device turn notifications | #57, #72–76, #178 |
| Hell & High Orbit / Cinderwild: creature capture, evolution, multiplayer combat, quests, map, legendaries, trade, cooperative events and fair PvP | #77–84, #207 |
| Chaosphere / Madhouse: inbox, group messaging, attachments, custom emojis, forum hierarchy, news, social safety, portfolios, onboarding, async games | #24–42, #170, #173–175, #179, #184, #189 |
| Creator Foundry / Chaos Forge / Open Source Arsenal: pixel, atlas, tilemap, animation, craft, character and 3D workflow, asset vault, applets, approved publishing, license-aware imports | #102–118, #166, #196–197, #209 |
| Celestial Sanctum: astrology, Moonology, journal, shadow work, tarot, numerology, runes, geometry, synastry, planetary hours, deity archives, study circles | #31, #167, #216–220 |
| Kemet: independent Egyptian civilization, Cult of Set, medicine, math, astronomy, primary sources, language and Theban lab | #236–242 |
| The Veil / Grimoire Archives: world mythology, occult manuscript library, demonology/angelology, sigil artwork, Enochian records, annotated text and research | #232–235, #243–248 |
| Philosophy: Nietzsche, comparative philosophers and original readings | #250–253 |
| Languages: Sound Studio, Egyptian scripts, world language learning | #254–258 |
| Jedi Temple and Order of the Sith: independent realms, codes, teachings, lightsaber forms, masters, history and voluntary practice | #193, #221–223 |
| Sanctuary Eternal Archives: Diablo fictional lore and independent realm | #224–225 |
| Serrated Signal: alternative music and creative community | #173, #228 |
| Sanctum of Inferno: original Satanic reform, manuscripts, ranks, symbols, codex | #143 |
| Eye of Horus: Mad Court, owner-only research dashboard and tools, Mind of Madness physics/astronomy/history research vault; Eye of Chaos remains the shared staff workspace | #264, #96, #183; Mind of Madness roadmap |
| Theme engine and visual identity: Ancient Egypt, Korriban/Mustafar, Chaos Star, Anarchy, Hex, Hellfire, Celestial, Boogie and legendary family, per-realm scope, global/member controls | #43–46, #161–164, #200 |
| Commerce: membership, shop, donations, creator marketplace, Stripe, Cinders, print-on-demand, Iowa trade/tax and launch compliance | #119–130, #182, #212–215 |
| Platform: performance, mobile/PWA/offline, authentication, notifications, security, privacy, reporting, archive access, release and rollback | #6–23, #134–140, #181, #183, #185, #191, #198, #230 |
| Collaboration: shared live tasks, assistant guidance, private bridge, timestamps, mentorship | #147–152, #201, #231, #249 |
| Branding and community: beautifully unhinged gothic/alt world, “We control chaos,” “The world is a beautiful disaster,” memorials and original artwork | #141–146, #187, #203 |

Recovered ideas are not a claim that every historical conversation is accessible. Preserve all original proposals in the recovered backlog and project registers; add only genuinely missing tasks after matching existing IDs. In particular, do not reintroduce rejected duplicate games or merge Eye of Chaos with Eye of Horus.


## Chaos Cartridge — shared technical modernization (December 5)

Keep this work under the existing Arcade Reliability / Arcade Originals / Cards & Turn Games records. Do not create duplicate cleanup or renderer tasks. The shared QT2D renderer is the character-composition standard; the arcade bridge at `public/arcade/qt-runtime.js` lazy-loads it only for games that need QT2D actors, and supplies consistent logical pointer mapping plus visibility-aware animation scheduling. Do not load the full pet renderer on every cabinet by default: that would trade inconsistent rendering for avoidable startup cost.

**Technical sequence:** (1) shared QT2D adapter and frame-loop lifecycle; (2) per-game migration of character/sprite composition and canvas surfaces; (3) common pointer/touch coordinate and fullscreen/safe-area behavior; (4) background-tab pause/resume, bounded frame deltas and cleanup; (5) deterministic simulation/render separation and save/online-state integrity; (6) asset/cache budgets, reduced-motion cosmetic behavior and offline dependency audit; (7) full catalog route, browser-fleet and Android/iOS/desktop acceptance.

**Acceptance:** every migrated title uses the same QT2D actor/layer/surface contracts where its art is compatible, while retaining its own gameplay rules and original art. No duplicate RAF loops, hidden-tab animation churn, oversized backing buffers, input-coordinate drift, score/save/economy changes, lost multiplayer state, or forced 3D. Keep per-title migration evidence and use the existing ten-shard Arcade Test Bot Fleet. A successful source test is not live/device certification.


## Member experience continuation — December 16, 2026
Source-of-truth implementation log: [Knightfall member experience](KNIGHTFALL-MEMBER-EXPERIENCE.md). The latest code batch adds group reporting and moderator roles, then implements group invitations in source: owners/moderators invite active members by username; recipients accept or decline from the invitation notification's group link. The invitation D1 schema is migration 0152. It is intentionally **not yet production-enabled** until migration 0152 is reviewed and applied through the protected migration workflow and the exact-commit regression/deployment checks pass.

Keep the existing live task IDs and versions authoritative. Do not create a duplicate task from this document. Refresh the authenticated Between the Flames board before changing task status or creating follow-up cards. Next acceptance: verify migration ledger/table/indexes, run invitation send/accept/decline/block/duplicate tests, test private invite links and mobile group page, then reconcile the existing member-experience task with evidence and remaining gaps.


## Member experience verification read-back — December 16, 2026

- The member-experience implementation log is maintained in [KNIGHTFALL-MEMBER-EXPERIENCE.md](KNIGHTFALL-MEMBER-EXPERIENCE.md). Production Pages deployment and live smoke succeeded for commit `f96a9144`; the broad regression run exposed a malformed regex in the member-directory test after the social/Chaospheres (17) and member-home (7) tests passed. The assertion was repaired in `490f6bad`; rerun status is pending.
- Production D1 read-back confirms migration `0152_social_group_invitations.sql` is not applied and the invitation table does not exist. Keep the invitation API fail-closed until the protected migration review/application and behavior tests are complete.
- Existing live task #184 was updated to version 4, remains in progress, and now tracks the regression repair, migration review, invitation behavior verification and mobile acceptance. Do not create a duplicate member-experience task.


## Member experience — participation milestone batch (December 16, 2026)

See [KNIGHTFALL-MEMBER-EXPERIENCE.md](KNIGHTFALL-MEMBER-EXPERIENCE.md) for the full implementation log. The member-home expansion now includes a server-earned, auditable milestone panel and a per-member award ledger migration. Achievements derive from real profile, friendship, post, group and Madhouse records; client-supplied counts/award keys are not accepted. Seven starter milestones provide recognition only, with no currency or streak pressure. CI checks cover the backend contract, UI rendering and migration constraints. Migration `20261216_member_achievement_awards.sql` is source-only until reviewed/applied through the protected D1 workflow; production awards remain unavailable until then. Keep all work under existing member experience task #184.


Member milestone refresh has been hardened: explicit refresh performs a server-side sync, and HTTP 429 falls back to showing saved awards. Regression coverage was added. See the implementation log in [KNIGHTFALL-MEMBER-EXPERIENCE.md](KNIGHTFALL-MEMBER-EXPERIENCE.md). Latest fix commit: `0863073b`; CI remains pending.

## December 16, 2026 — member return metrics implementation
- Added source implementation for admin-only aggregate return signals in `backend/src/member-experience-metrics.js` and a Member Experience report in the Admin Dashboard Business Metrics workspace.
- No new schema or paid dependency. Counts are role-scoped, member-level rows are never returned, and any aggregate return bucket with a count below five, including a small returned subgroup or its complement, is suppressed.
- The return indicators are explicitly coarse: `last_seen_at` is the latest activity ping, not an event history. They are not exact D7/D30 retention. Avoid using them as a performance target or individual-level member score.
- Regression coverage checks anonymous/member/moderator denial, admin/GOD access, rate limits, query failure behavior, cohort suppression and absence of identity fields. Wait for source CI and API deployment read-back before calling the endpoint live.

## December 16, 2026 — opt-in profile showcase layout
- Reused the existing per-member `profile_layouts` store; no schema migration or paid service. Two optional sections were added: Featured creations and Milestones & achievements.
- Both default hidden on profiles without a saved preference or with legacy four-section layouts. Old layouts remain readable and writable; new Profile Studio sessions normalize them by appending the two hidden options. The **Showcase** preset enables both and saves the preference across devices.
- Public profile JavaScript applies the saved preference after the asynchronous showcase component mounts. This avoids a race where a component could be reinserted after the layout had already been applied.
- Hiding sections is presentation only; all underlying profile visibility, friend/block checks and media authorization continue to apply.
- The new seven award-ledger milestones are not yet added to the public profile showcase because the required production D1 migration is still pending its protected approval/application workflow.

## December 16, 2026 — profile showcase runtime-smoke correction
- Diagnosed runtime smoke #11391: profile showcase UI was correctly hidden for legacy/no-layout profiles, but browser test incorrectly waited for visibility before checking preference state.
- Updated scripts/profile-community-browser.mjs to wait for attachment and assert the saved layout controls visibility. Re-run browser smoke is required before marking acceptance complete.

## December 16, 2026 — metrics hardening and runtime browser acceptance
- Full regression #8627 passed after summary counts of zero through four were changed to be suppressed consistently with the minimum cohort threshold.
- Production D1 read-only aggregate query checks succeeded; no rows were written. Worker release #2249 succeeded at 100% for version `90f39a18-d2ed-473f-aa4e-922786d0c8b3`.
- Runtime smoke #11392 passed, including member profile owner/visitor layouts, Profile Studio and PWA browser checks on desktop and Android-sized Chromium, plus the deployed arcade smoke. This is not native iOS device acceptance.
- Runtime smoke #11395 is in progress to check anonymous 401 behavior from the production member-metrics and achievement endpoints. Authenticated role-based production acceptance and protected D1 migrations remain open.

## December 16, 2026 — member metrics scoping and dashboard completeness
- Scoped accepted connections to active member-to-member requests and active group joins to active member accounts, excluding staff and inactive users from member experience counts. Production D1 read-only execution confirmed both revised queries run.
- Added the 30-day active-member activity metric to the report UI and a regression assertion. The API had already supplied this value; it was not previously shown in the summary cards.
- Runtime smoke #11392 and deployed authorization smoke #11395 passed, including anonymous 401 checks for member-experience metrics and achievements. Latest regression #8633 and Pages preflight #3302 are queued; Worker deployment #2251 is pending.


## December 16, 2026 — member-home checklist recovery and six-step onboarding
- Fixed the reload edge case where a dismissed checklist had no restore control on the next visit. Its saved hidden state now recreates the restore button at page initialization.
- Expanded first-session actions to include Chaosphere and Chaos Cartridge, taking the guided checklist from four to six actions. Checklist progress remains per-member and device-local; the page now says so explicitly.
- Corrected invalid interactive nesting by moving navigation buttons outside their associated labels. Added responsive layout and targeted regression assertions.
- Regression **#8642** passed on `bc9c308f`; Pages preflight **#3311** passed. Production Pages deployment `f499479f-561a-427b-af46-2df92c398cef` succeeded for commit `d938bbac` and has both production aliases attached. Worker deployment **#2251** remains at 100% on version `92e36b22-e58a-4c7e-9e88-93f5eecc7fe4`.
- Still open: authenticated Admin/member production acceptance, physical Android/iOS acceptance, and explicit protected migration approval for the group-invitation and achievement-award tables. No migration was applied in this batch.


## December 16, 2026 — group deep links and authenticated member-metrics authorization
- Member-home group titles now link to the existing group detail page using a URL-encoded group ID. Missing IDs produce a plain title instead of a broken link; server-side group authorization remains unchanged.
- Added a dedicated member-home Playwright browser acceptance script for a signed-in member at 390px and 1440px, plus a guest case. It exercises notification/activity/group panels, group detail link, public-group join, checklist state restoration after reload, and guest privacy. The script is integrated into the existing Chromium runtime smoke workflow; its API responses are test fixtures, not production writes.
- Regression **#8655** and Pages preflight **#3324** passed. Production Pages deployment for commit `46fdbe89` completed successfully with both public aliases. Worker #2251 remains at 100% on version `92e36b22-e58a-4c7e-9e88-93f5eecc7fe4`.
- Authorization audit **#2595** passed against the isolated QA Worker using ephemeral OIDC fixture sessions: `/api/admin/member-experience-metrics` returned 401 to anonymous, 403 to Member/Premium/Creator/Moderator, and 200 to Admin.
- Runtime browser run **#11410** is still queued behind run **#11409**; do not count this new Playwright scenario as passed until its run completes.
- Production authenticated read-back and physical Android/iOS acceptance remain open. Group-invitation and achievement-award migrations remain unapplied and must stay behind explicit protected-workflow approval.

## December 21, 2026 — profile-first entry and retired public landing pages
- The canonical root is now a minimal session-aware gateway: an active session is sent directly to `/profile.html`; a visitor is sent to the standalone `/auth.html` login screen. The profile route resolves the authenticated member's own username before rendering, so no shared public homepage is needed.
- The login screen now has its own compact brand/header, focused login/register card, responsive form controls, accessible focus states and reduced-motion handling. It does not load the full shared navigation or floating member tools.
- `/homepage`, `/homepage.html`, `/landing`, `/landing.html`, `/welcome` and `/welcome.html` are retired aliases back to `/`. The former welcome guide is no longer a second public landing page. Deep links to real member destinations remain valid through the existing safe auth-return helper.
- The root retains PWA registration and the iOS app title. The established small offline install shell is preserved; the old homepage CSS is not loaded by the new root or login UI.
- Updated the root-entry, auth-destination, homepage, theme and link-integrity regression contracts. Local auth-destination cases and legacy redirect matcher passed. GitHub Actions regression and Pages preflight were still failing at the time of this note; job-log retrieval returned unavailable blobs, so do not claim CI, Pages deployment or live browser/device acceptance. Recheck the exact current main SHA and diagnose the first actionable workflow failure before treating this as production-verified.
- Follow-up polish: the account navigation now names `/profile.html` as **My Profile** instead of linking to the separate member dashboard as the home destination. The login/register intro changes with the selected tab. Retired homepage and welcome aliases also include trailing-slash variants.
- Latest source-level read-back confirms the root/session redirect, standalone auth markup, PWA shell, profile navigation label and all legacy aliases are present on `main`. The latest GitHub Actions regression and Pages preflight jobs terminate with `runner_id: 0`, no runner name and an empty step list; log downloads return missing blobs. This is a runner/startup failure with no test output, not evidence that the tests passed or that a code assertion failed. Deployment and live browser/device acceptance remain unverified.

## Profile-first entry follow-through — 2026-12-21

- Re-read the live root gateway, standalone authentication page, profile shell, profile loader, redirects, and profile-first regression tests on `main`.
- Confirmed the profile loader resolves the authenticated identity when `/profile.html` has no username, writes the resolved username into the local URL, distinguishes the owner's profile by account ID, and does not use the public-directory fallback to bypass 401/403/404 restrictions.
- Added regression coverage in `scripts/home-start.test.mjs` for those profile-entry guarantees.
- Re-ran the failed smoke/regression and Pages preflight jobs. Both retries again completed in seconds with `runner_id: 0`, blank runner name, and zero executed steps. GitHub Actions runner provisioning remains the blocker; no test pass or deployment acceptance is claimed.
- Live Pages/browser/device behavior remains unverified because the production host could not be inspected from the available session. Recheck the deployed root-to-login/profile flow and CI as soon as the runner environment is available.

## Profile-first session resilience — 2026-12-21

- Hardened the root entry gateway to retry transient session/API/KV reads with bounded delays (0, 600, 1,800 ms), while treating explicit 401/403 and confirmed `session_pending:false` guest responses as definitive sign-out states. A member whose session is briefly not visible is no longer immediately bounced to login.
- Updated the profile loader to reuse the shared navigation identity bootstrap only when it is available, including a confirmed guest result. This avoids issuing a second `/api/auth/me` request just because the shared bootstrap correctly resolved to `null`.
- Expanded `scripts/home-start.test.mjs` to cover retry timing, definitive guest responses, pending-session handling, and shared identity reuse.
- These are source changes committed on `main`; CI runner provisioning and live Pages/browser acceptance remain separate required checks. No deployment or test pass is claimed until those checks actually execute.

## PWA entry freshness — 2026-12-21

- Advanced the service-worker shell to `knightfall-shell-v141` so installed clients receive the entry-routing correction.
- The service worker now bypasses the browser HTTP cache for root, `/index.html`, and standalone `/auth.html` navigations. It remains network-first and retains the cached root only as the offline fallback. This prevents a stale cached public landing document from overriding the new login/profile entry flow while online.
- Added regression assertions for the shell version and fresh-navigation behavior.

- Extended the same bounded session retry behavior to direct visits to `/auth.html`. A member who opens the login URL while the new session is briefly propagating is redirected to the intended destination once verified; confirmed guests remain on the login page. Added corresponding authentication-routing regression assertions.

## Lord Vader / Inquisitor permissions and Samantha connection restoration — December 21, 2026

- Current authority model: Lord Vader is the only GOD account. Inquisitor is the accepted, active delegated Administrator partner. Only Lord Vader and verified Inquisitors can manage or publish shared Theme Crew/global CSS; member theme choices remain profile-scoped.
- Authorization source and regression work is recorded in `docs/KNIGHTFALL-AUTHORITY-MATRIX-2026-12-21.md`. The Theme Crew route matrix now checks inactive, demoted, pending, revoked, ordinary-admin and false-GOD identities, including no-write/no-audit assertions on denied access.
- Fixed the staff account-update test fixture after the deploy log exposed a missing mock for the role-based wallet lookup and session revocation list. Commit: `44120f8b669b48ba3d35e2fe772e81144e5c86d1`.
- GitHub Actions accepted retries but the new attempts again failed before executing steps; no runner output or logs were produced. The earlier actionable 47/48 staff-access failure is fixed in source, but a passing full suite and API Worker deployment are still required.
- Samantha's GitHub identity is `knightfallsamantha-Glitch`; her current `Knightfall` repository permission is already `write`. Her Cloudflare invitation has been reissued with her prior scoped developer roles and is pending acceptance. No broad account administrator access was granted.
- Samantha's Knightfall member account remains active Member with an accepted partner record; no active Inquisitor authority and no private bridge keys are present. Do not silently promote her. Restoring private ChatGPT bridge access requires an explicit Lord Vader Inquisitor activation and a fresh connection key generated from her authenticated session.
- Live task #290 is still the authoritative permissions work item but its retired role label and next-step text remain to be reconciled through the authenticated handoff API. Do not bypass task versioning/audit with direct database writes.