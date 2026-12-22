# Knightfall Authority and Permissions Matrix
**Updated:** 2026-12-21  
**Status:** Role refactor and naming changes committed to `main`. Pages labels are live; strict canonical identity and sole-GOD API deployment is still pending.

This is the current implementation reference for the Lord Vader / Inquisitor permission model. It supersedes legacy role wording in older handoffs and historical guides. The live Between the Flames board remains the task/status authority.

## Authority hierarchy

| Rank | Grant | Explicit boundary |
|---|---|---|
| **Lord Vader** | The sole `god` account/rank. Full ownership, GOD controls, shared CSS/theme publication and rollback, Inquisitor management, owner-only tools and private vault/mailbox. | No other account, including an Administrator or Inquisitor, may inherit GOD or owner-only access. |
| **Inquisitor** | An active Administrator account whose identity is independently verified by the accepted `ai_handoff_partner` record. Delegated leadership, authorized admin/Creator Foundry/moderation capabilities, Between the Flames, QA account management, Theme Engine and shared theme publication/rollback. | Cannot access GOD-only Eye of Horus, owner mailbox/private correspondence, private vault, master controls or unrestricted ownership. |
| Administrator | Existing Administrator capabilities, including ordinary admin tools and Eye of Chaos. | No Inquisitor delegation or Theme Engine access unless the accepted Inquisitor record verifies this exact active account. |
| Moderator / Creator / Member | Existing role-specific moderation, Creator Foundry, and member capabilities. All members may use the approved personal profile appearance controls. | No shared stylesheet/theme editing or publication; no access to another member's profile customization. |

## Inquisitor verification

- `backend/src/index.js` projects the accepted partner record as `is_inquisitor` during authenticated account resolution.
- `backend/src/staff-capabilities.js` grants the Inquisitor track only when the account is active, has role `admin`, and carries that server-derived projection.
- `backend/src/chaos-companion.mjs` continues to resolve the accepted partner from the live D1 record. A display name, username, client flag, pending invitation or demoted account is not an authorization grant.
- The legacy `is_isis` projection has been renamed to `is_inquisitor` in active authorization code and its related regression tests.

## Theme and CSS authority

- Shared CSS/theme editing and Theme Engine operations are restricted to Lord Vader and the verified Inquisitor.
- The current Theme Crew API and UI grant both ranks theme planning, preview, publication and rollback. Ordinary administrators, moderators, creators and members are denied server-side.
- Only approved, code-defined theme presets and global interface controls are published. There is no arbitrary CSS upload/write endpoint.
- Personal profile appearance selection remains available to members but is isolated to the signed-in member's own profile and cannot alter shared site CSS or another member's profile.
- Theme publication remains versioned, audited and compare-and-swap guarded.

## Owner-only boundary

Lord Vader alone retains `can_eye_of_horus`, `can_private_vault`, `can_owner_mailbox`, and master-control authority. Inquisitor delegation must never grant those capabilities, even when the Inquisitor has full access to other delegated administration and theme workflows.

## Source changes in this continuation

The following files were updated directly on `main` to align the authenticated permission projection and active labels:
- `backend/src/staff-capabilities.js`
- `backend/src/index.js`
- `backend/src/chaos-companion.mjs`
- `backend/src/qa-account-management.js`
- `public/god-bot-control.html`
- `public/admin-arcade-issues.html`
- `public/devil-tools.html`
- `scripts/role-visibility.test.mjs`
- `backend/src/creator-art-submissions-role.test.mjs`
- `backend/src/qa-account-management.test.mjs`
- `backend/src/staff-capabilities.test.mjs`
- `tests/god-bot-control.test.mjs`

No test identities were created. Existing authorization fixtures test the underlying role rules rather than creating legacy role-name test profiles.

## Verification still required

- Confirm the latest main-branch Actions run completes successfully for the changed authorization and UI tests.
- Inspect any failing job and correct it before claiming the permission refactor is verified.
- Verify the deployed Worker and Pages revisions separately; GitHub commits and CI do not prove production deployment.
- Verify the live Lord Vader and Inquisitor sessions, an ordinary Administrator, a Moderator, a Creator and a Member against both navigation visibility and direct API requests. Do not use fabricated legacy role-name test profiles.


## CI checkpoint — 2026-12-21

The initial push-triggered **Knightfall smoke and regression tests** run (run #8914, commit `3df17239ac32702c409e490ece259d04d3451f1c`) completed with JavaScript syntax validation successful and 36 of 37 focused tests passing. The sole failure was `scripts/message-membership-write-guard.test.mjs:104`: its Inquisitor fixture still used the removed `is_isis` projection, so the expected delegated capability was false.

The fixture was corrected to use `is_inquisitor` and the Lord Vader rank label in commit `e45c55fa4830f8fa76a07924edc6851714545bdb`. Additional active-route naming cleanup followed. GitHub reported no new push workflow run for the later commits, so the correction is **not yet CI-verified**. Do not mark the permission work complete or deployed until a fresh run on current `main` passes.


## Final verification checkpoint — 2026-12-21

- Cloudflare Pages production includes the Lord Vader/Inquisitor labels and updated Between the Flames access instructions.
- Earlier Identity QA, Theme Crew, Pages release-guard, focused Miss Chaos and smoke checks passed before the final canonical-identity hardening.
- The latest strict canonical identity / sole-GOD API deployment is still pending; the current Worker is the prior version from 15:27 UTC.
- The live account check found one active GOD account and zero active Inquisitors; the accepted partner account is still a standard Member. No reactivation was performed.
- Re-run identity, smoke and deployment checks on the latest `main` commit before marking complete.


## Additional protected surfaces and profile boundary

- Owner-only Eye of Horus research now calls the shared `canAccessEyeOfHorus` capability, which requires the explicit Lord Vader identity projection as well as active GOD rank and the paired owner record.
- Cloudflare voice/video meeting override and private broadcast controls use the same Lord Vader capability; a second account carrying a stale `god` role cannot end another member's room.
- Quota Guardian is Lord Vader-only. A verified Inquisitor remains an administrator for delegated workflows but cannot inspect private infrastructure diagnostics.
- The Theme Crew, Eye of Chaos, QA management, and developer review modules consume server-derived capabilities or the accepted active Inquisitor record. They do not accept client-provided role flags.
- Members can update only their own profile's allowlisted `profile_theme`, accent and cover settings through `/api/profile`; the route binds updates to the authenticated account ID. It exposes no CSS text, Theme Crew settings or shared stylesheet writes.
- Member directory and account profile labels now display Lord Vader and Inquisitor rather than generic GOD/admin labels. The shared ticker uses the new leadership labels and setting keys.


## Final hardening pass — December 21

- Staff capability evaluation now requires an explicit `status='active'`; missing status is not treated as an active session.
- All central Worker administrator/moderator checks and Miss Chaos staff/GOD tool scopes use `staffCapabilities`. GOD-only tools require `can_eye_of_horus`, which requires both active status and the immutable Lord Vader projection.
- Owner-only admin archives, deleted-content recovery, private message/conversation archives, quota diagnostics, private Miss Chaos workspaces and the owner mailbox now use the verified Lord Vader capability rather than a raw `role='god'` comparison.
- The private Between the Flames browser and GPT bridge now require the active verified Lord Vader identity or the accepted partner plus active Administrator role. A legacy `isis` value in developer-review delegation no longer aliases to Inquisitor.
- Inquisitor invitation acceptance requires an active Administrator account. Revocation changes the partnership status to `revoked` rather than deleting the row, so it cannot erase the Lord Vader inviter identity.
- Migration `20261221_lord_vader_identity.sql` seeds the immutable `lord_vader_user_id` setting from the existing inviter record. Authenticated account resolution, the private companion and GPT bridge can use this durable identity after the partner row is later removed. The migration must be applied before any manual database cleanup of the existing partner record.
- The Madhouse bot profile editor remains available to Lord Vader and the verified Inquisitor; its Worker endpoints independently enforce either `chaosOwner` or `acceptedAdminPartner`. The Eye of Horus, private vault, quota guardian, owner mailbox and deleted/private archives remain Lord-Vader-only.
- The live account's role is not changed by these code updates. A person only becomes Inquisitor when the accepted partnership and active Administrator role are both present in the live account projection.

- Pending Inquisitor invitees are now protected account targets too: ordinary admins cannot promote them, demote them, reset their passwords or revoke their sessions. Only Lord Vader can manage the invitee and activate the accepted Inquisitor role. This closes the indirect escalation path where an ordinary admin could promote a pending invitee to Administrator and let them self-accept.

## Permission continuation — Theme Crew route-matrix hardening (2026-12-21)

- Expanded `backend/src/theme-crew.test.mjs` to exercise every privileged Theme Crew route against suspended accepted Inquisitors, demoted accepted partners, pending invitations, revoked partnerships, ordinary administrators and a second GOD-role identity.
- The new assertions require every unauthorized route to return 403 and verify that denial creates no theme records and no audit events.
- Added an identity-specific accepted-partner fixture so an otherwise valid Inquisitor session cannot borrow another account's accepted partnership.
- The source authorization remains unchanged: Lord Vader is recognized by the durable owner identity projection; the Inquisitor is resolved from the accepted partnership plus active Administrator role. No live account role or partnership was changed.
- Commits: `2461b5f2` (route matrix), `c7df7d1c` (identity-specific fixture), `7f131191` (pending/revoked partnership states).
- Verification blocker: the latest available Actions runs on the prior main commit, smoke/regression **#9261** and Pages Preflight **#3930**, both failed before executing steps. Their job records contain no step list or log URL. No test assertion output was produced, so this is not evidence of a source-test failure. A push run has not yet appeared for `7f131191`; do not mark the new tests passed until CI actually executes them.
- Production Worker/Pages acceptance and live role-based API checks remain separate from source commits and are not claimed here.
## Role-label cleanup continuation — 2026-12-21

- Updated active Miss Chaos authorization fixtures and regression descriptions to use `Lord Vader` and `Inquisitor` rather than the retired owner/delegate role labels.
- Updated the progress-summary credential boundary and the open-source integration review policy to name the current roles. Egyptian mythology content and historical records retain their proper names; they are not account-role labels.
- Source/test commits: `735d3343`, `a82ad912`, `91cd3896`; documentation commits: `d3ad234f`, `d329b6b1`.
- Read-back confirmed the role-name changes are present on `main`. No new Actions run was returned for the connector-authored commits; the latest available Actions results remain smoke/regression #9261 and Pages Preflight #3930, both with no executed steps or logs. The expanded authorization tests therefore remain unverified.
- Current main at this note: `d329b6b1a5f9ae01ebe40430c2b5ec31c381fed3`. No live role, partner record, production Worker or Pages deployment was changed by this source-only continuation.
## Live deployment and identity read-back — 2026-12-21 17:50 UTC

- Cloudflare Pages project `ash-fall` has an active production deployment for main commit `7d7fcddf38e3895696586f802871973f9dc34141`.
- The live API entry point is the `knightfall-api` Worker on `api.ash-fall.com`; the old `miss-chaos-backend` Worker name is not present in the current Cloudflare account. Production deployment `f4ea662c-daf6-4db0-8e7f-0d17cdea4b69` is 100% on version `30383c87-114d-43d5-a9e7-2ac5be30be7d`, created 15:48:02 UTC.
- Isolated QA Worker `knightfall-api-qa` is 100% on version `5d923e17-cc3a-47ed-9a6f-c12131487a19`, created 16:04:58 UTC. The last three identified runtime authorization commits (`585a72ec`, `1a5c8725`, `3c42e2ce`) landed after that QA version, through 16:05:24 UTC. Therefore neither current Worker deployment is confirmed to contain the complete latest authorization source.
- Read-only production D1 checks against `knightfall-forum` confirmed one active GOD-role account and one active verified Lord Vader identity. The accepted partner row still exists, but its account is an active Member, so the active Inquisitor count is zero. No account role, invitation or privilege was changed.
- Production API routes could not be directly inspected from the available HTTP reader. Worker deployment metadata has no source commit SHA, so do not infer that a deployed version contains a given Git commit from its timestamp alone.
- Release gate remains: run the complete role/authorization suite against the latest source in isolated QA, deploy the verified Worker build, then check unauthenticated, ordinary Admin, verified Inquisitor and Lord Vader API behavior. Do not activate the accepted partner account as Inquisitor as part of a code-only release.
## Samantha connection restoration and CI diagnosis — 2026-12-21

- Cloudflare account membership for Samantha's previously recorded login was absent at read-back. A fresh invitation was sent with the same scoped developer roles recorded for her previous access: Cloudflare Pages Admin, Workers Editor, D1 Admin, and Workers KV Storage Admin. The invitation is now `pending`; she must accept it in her Cloudflare account before the membership becomes active. No Super Administrator, billing, DNS, or account-owner role was granted.
- GitHub identity was resolved from Samantha's authored Knightfall commits as `knightfallsamantha-Glitch`. Current repository permission is already `write` on `xxxghostfacekidxxx-glitch/Knightfall`; no re-invitation is needed there. Read access remains on the retired public `Ash-Fall` repository. The current permission check returns `none` on `miss-chaos`, `Sanctum-of-Infernum`, and `knightfallthemeengine`; no extra repository access was added because the requested restore did not specify those separate projects.
- Production Knightfall account #208 remains active with the Member role. The accepted Inquisitor partnership row is still present, but the account is not an active Administrator. Its private AI bridge has zero keys. This preserves the explicit suspension of Inquisitor privileges; private AI bridge access cannot be re-created for this Member role without Lord Vader deliberately restoring Inquisitor status and Samantha creating a fresh key from her authenticated Knightfall session.
- ChatGPT cannot be connected to Samantha's separate account on her behalf. Her own ChatGPT login must authorize its connection; no ChatGPT account token or credential is available to transfer.
- Diagnosed the earlier real API deploy test failure: `backend/src/staff-access.test.mjs` did not mock the new role-change wallet lookup or session-list cleanup. Added the missing `user_wallets` response and `SESSIONS.list()` mock in commit `44120f8b669b48ba3d35e2fe772e81144e5c86d1`. This is a test-fixture repair; application behavior is unchanged.
- The prior deploy log at commit `3c42e2ce` showed 47/48 staff-access tests passing and the Inquisitor update test returning 500 because the fixture rejected the new wallet query. The fixture has since been repaired. CI reruns for the repaired commit were accepted by GitHub but their jobs again terminated before steps/logs were created (empty step arrays / missing log blobs). No rerun pass or new Worker deployment is claimed.
- Production and QA Worker deployments remain on earlier versions until the exact-current-source suite passes and the deploy workflow completes. The current release gate is a fresh Actions execution of the repaired tests, followed by QA Worker deployment and role-based acceptance.
- Between the Flames live task #290 remains unmodified because the private handoff API requires an authenticated Lord Vader/Inquisitor browser session; no direct D1 write was used to bypass its versioning and audit contract.
## Final continuation checkpoint — 2026-12-21 18:42 UTC

- Renamed the private research retrieval helper and new Order 100 evidence kind to Lord Vader terminology. The new owner route is `/api/god/eye/tools/mind-of-madness/lord-vader-context`; the old `osiris-context` URL remains as a compatibility alias and is covered by a regression test proving non-owner denial. Historical category/evidence values remain recognized only for compatibility.
- Replaced active role labels across the current handoff, theme runbooks, Ghost Hunt, Mind of Madness, Alien Eyes, Miss Chaos, Celestial Sanctum, and task documentation. Canonical guide paths now use Lord Vader/Inquisitor names; old document paths are short compatibility pointers to the canonical guides. ISIS references in historical research about the terrorist organization remain unchanged because they are not account roles.
- Reconfirmed the theme boundary: `backend/src/theme-crew.js` requires Lord Vader identity or the accepted active Inquisitor partner for every staff route. `backend/src/staff-capabilities.js` derives Inquisitor from active Administrator plus accepted partner projection. The profile update route remains account-bound and only accepts the profile theme allowlist; regression checks reject Theme Crew, shared settings, or CSS writes from that route.
- Fixed the actual staff-access test fixture failure by adding the missing `user_wallets` lookup and `SESSIONS.list()` mock. Modified backend modules and tests passed syntax parsing in the available runtime; full Node test execution is still not verified.
- Pinned the API deploy, QA deploy, identity QA, Pages preflight, smoke and regression workflows to `ubuntu-24.04` after GitHub repeatedly failed runner allocation with runner ID 0, empty step arrays and missing log blobs. The pin did not resolve the issue: latest runs on the pinned runner still fail before the first step. This is an external Actions runner/billing/availability blocker, not a test assertion result.
- Pages deployment for commit `41bfb9d84cbf6b65f6ca917f53a5d71b1fc91b5b` was still queued at read-back. Production API Worker remains on version `30383c87-114d-43d5-a9e7-2ac5be30be7d`; QA remains on `5d923e17-cc3a-47ed-9a6f-c12131487a19`. Neither contains the full latest authorization changes as verified source. No Worker deployment is claimed.
- Samantha's GitHub Knightfall write permission is already active; Cloudflare invitation for the prior scoped developer roles is pending acceptance. Her Knightfall account remains a Member with no bridge keys. No Inquisitor promotion or private ChatGPT connection was performed without explicit authorization. Samantha must authorize her own ChatGPT account connection.
- Live Between the Flames task #290 remains open and its old label is not yet reconciled through the authenticated handoff API. No direct D1 write was used to bypass task versioning or audit controls.

## Grand Inquisitor tier (2026-12-21 continuation)

- The rank ladder is Lord Vader (sole GOD/owner) > Grand Inquisitor > Inquisitor > Administrator > Moderator / Creator > Member.
- Grand Inquisitor is a distinct owner-designated tier, not a public title and not a second GOD account. Its capability projection requires BOTH the accepted Inquisitor partnership and the durable `site_settings.grand_inquisitor_user_id` identity match.
- The authenticated account projection now reads that setting as `is_grand_inquisitor`; the staff capability layer only recognizes it when `is_inquisitor=1` and the account is an active Administrator. A stray setting or stale rank on a non-partner/non-admin account cannot elevate it.
- Grand Inquisitor inherits the full delegated Inquisitor permissions and is ranked above ordinary Inquisitors, but never receives Lord Vader-only Eye of Horus, private vault, owner mailbox, or GOD identity capabilities.
- **Live promotion is not yet applied.** The owner-only rank assignment must be made through an authenticated Lord Vader action. No direct D1 write or client-side role edit is permitted. Samantha's existing accepted partnership remains the prerequisite; the setting must be assigned only after the protected route verifies the intended account.
- GitHub Actions currently fails before jobs start, so these source changes have not been runtime-tested or deployed to the API Worker. Do not treat source projection support as an active production promotion.


## Grand Inquisitor appointment execution

Samantha's production identity was checked against the live Knightfall D1 database on 2026-12-21: active account, accepted slot-1 Inquisitor partnership, current database role still `member`, and no Grand Inquisitor assignment yet. Her account is not promoted merely by this source change.

The owner-only route `POST /api/god/grand-inquisitor/restore` verifies Lord Vader's authenticated GOD capability, the exact Samantha account email, the active account, and the accepted partner record before it promotes the account to `admin` and writes `grand_inquisitor_user_id`. It then reads the account back and verifies the derived rank. The Admin Dashboard exposes this action only to Lord Vader under Operations. This route does not grant or modify GOD identity, private vault access, owner mailbox access, or Lord Vader's exclusive powers.

The appointment still requires Lord Vader's authenticated browser session. The API route is deployed in Worker version 2185. The corrected Users → role dropdown now calls the protected appointment route, and the production Pages deployment 6892c11f-fe54-4cf0-af1f-dcf7ed177748 completed successfully with the ash-fall.com alias. The deployed Operations button remains a second path. Do not manually write the D1 setting or claim the appointment is complete.

## Deployment recovery and collaborator scope — 2026-12-21 latest

- **Root cause found:** the Cloudflare Workers Build trigger used `/backend` as its root directory. That directory has a `package.json` but no `package-lock.json`, so Cloudflare's automatic dependency step ran `npm clean-install` and failed with `EUSAGE` before the Wrangler deployment.
- **Fix applied:** the Worker build now starts at repository root `/`, where the checked-in root `package-lock.json` exists; it installs backend dependencies with `npm install --prefix backend --no-audit --no-fund`, then runs `cd backend && npx wrangler deploy --config wrangler.jsonc`. The trigger watches `main` and backend changes.
- **Production deployment verified:** Cloudflare Worker build `9f5eb8c0-78c8-49cc-9a8b-9ab3e1824214` finished with `build_outcome=success`; Wrangler uploaded `knightfall-api` and produced Worker version **2185**. The build log confirmed existing D1, KV, R2, AI, rate-limit and Durable Object bindings were present.
- **Pages verified:** production deployment `6892c11f-fe54-4cf0-af1f-dcf7ed177748` completed all stages successfully and carries the `https://ash-fall.com` alias. Its main commit includes the protected Grand Inquisitor selector, private dashboard page and Admin shortcut. Later documentation-only commits are queued separately.
- **Remaining appointment gate:** live D1 read-back still shows Samantha as active `member`, accepted slot-1 Inquisitor partner, and `is_grand_inquisitor=0`. The owner-only route is deployed, but the actual appointment has not run. Lord Vader must activate it from Admin Dashboard → Operations → Restore Grand Inquisitor using his authenticated session. Never bypass this with a direct D1 write.
- **GitHub Actions is a separate issue:** failed jobs still have no runner assignment, steps or logs. This no longer blocks Worker deployment because Cloudflare Workers Builds now provides the working production route.
- **Collaborator boundaries (latest GitHub read-back):** `knightfallsamantha-glitch` has `write` permission on Knightfall and `knightfallthemeengine`; the permission check returns `none` on `miss-chaos`. This supersedes the earlier invitation-pending snapshot. Repository collaborator permission and GitHub App installation in Samantha's separate GPT are distinct; if her GPT cannot see ThemeEngine, verify that app's repository selection. Miss Chaos remains Lord Vader-only.


## Grand Inquisitor dashboard and role-selector correction — 2026-12-21

- The Users role dropdown previously exposed Grand Inquisitor as an ordinary role value and sent it through the generic /api/admin/users/:id PATCH route. That is the wrong operation because Grand Inquisitor is a separately owner-assigned rank stored in site_settings.
- The selector is now restricted to Samantha's accepted Inquisitor account. Selecting Grand Inquisitor calls the protected POST /api/god/grand-inquisitor/restore endpoint, displays the server result, refreshes the user list, and reloads the account state. It does not send the special rank through the generic role PATCH.
- Samantha's private dashboard has been added at public/inquisitor-dashboard.html and is served at https://ash-fall.com/inquisitor-dashboard.html. It checks the authenticated session and requires Samantha's exact account identity, active Grand Inquisitor track and shared-handoff capability before showing its workspace.
- Admin Operations now links to the private dashboard for users with can_manage_handoff. The dashboard links to Between the Flames, Admin, Theme Forge, Eye of Chaos, Celestial work and the two approved GitHub repositories.
- GitHub collaborator permission read-back now confirms write access for Samantha on both Knightfall and ThemeEngine. Miss Chaos repository permission remains none.
- Latest read-only production D1 check still shows Samantha (user 208) as active member and grand_inquisitor_user_id is null. No promotion has occurred yet.
- Production UI deployment is verified at `https://ash-fall.com` through Pages deployment `6892c11f-fe54-4cf0-af1f-dcf7ed177748`. The role selector and private dashboard are in that successful deployment. Later handoff-document-only commits are queued and do not change the deployed UI.
- JavaScript syntax checks passed for public/admin.html, public/inquisitor-dashboard.html and public/ai-handoff.js. The GitHub Actions regression workflows still fail before creating steps/logs, so automated suite execution remains unverified.
