# Knightfall Member Experience
**Workstream:** Identity & Social / Member Experience  
**Owner:** Ronnie / Lord Vader  
**Status:** Active project brief; implementation and live-board task linkage must be verified separately  
**Scope note:** Email infrastructure and email-address planning are explicitly deferred by Ronnie. Do not add email work to this project phase.

## Outcome
Make Knightfall feel like a place people belong, not a collection of disconnected pages. A new member should understand what to do, find people and interests, experience a useful first session, and have meaningful reasons to return. Existing members should find their people, conversations, creative work, games and community activity without hunting through navigation.

The free experience must remain genuinely useful. Premium and Creator capabilities may add value, but core community participation, safety, identity and discovery must not be paywalled.

## Product principles
- **Useful before flashy:** reliable navigation, fast pages, readable mobile layouts and working interactions outrank decorative effects.
- **One connected world:** dashboard, profiles, member directory, groups, Madhouse, Chaosphere, Chaos Cartridge, Creator Foundry and notifications should cross-link naturally.
- **Member control:** clear privacy choices for profile visibility, activity, presence, messages and notifications.
- **Safe by design:** blocking, reporting, moderation, age-appropriate defaults, accessible controls and server-side authorization.
- **No fake activity:** show real counts and events only; label unavailable data honestly. Never fabricate online users, trending posts, achievements or retention metrics.
- **No duplicate systems:** inspect existing pages, APIs, tasks and data models before adding features. Extend current implementations where possible.
- **Free-tier first:** avoid new paid services or infrastructure unless explicitly approved.

## Experience map and delivery phases

### Phase 0 — Baseline and reconciliation
1. Read current Between the Flames tasks and notes; identify existing IDs covering onboarding, profiles, member directory, groups/activity, notifications, messaging, forum/community and public discovery.
2. Inspect current source and tests for `public/index.html`, `public/nav.js`, `public/members.html`, `public/social.html`, profile pages, notifications, Madhouse and Chaosphere, plus their backend routes.
3. Record what already works, what is incomplete, what is duplicated and what is broken. Preserve current task IDs and statuses; do not create duplicate cards.
4. Establish mobile-first baseline and focused acceptance checks before UI changes.

### Phase 1 — First-session onboarding and member home
- Create a clear signed-in member home/dashboard using existing account and activity data.
- Add a concise welcome state with next actions: complete profile, choose interests, discover a group, visit Madhouse, start a game, find members and open Chaosphere.
- Show a small, useful personal summary: unread messages/notifications, recent activity, relevant community updates and saved/ongoing items where existing APIs support them.
- Provide dismissible, resumable onboarding; do not block access to the site or force unnecessary profile disclosure.
- Make every card/link actionable and hide unavailable capabilities rather than advertising unfinished features.

**Acceptance:** new and returning members can identify their next useful action quickly; dashboard works at narrow Android/iOS widths and desktop; no private data leaks across accounts; empty/error/loading states are clear; all displayed counts come from real authorized sources.

### Phase 2 — Identity and discovery
- Improve member directory search and filters using only fields members have chosen to expose.
- Make profiles useful: biography, interests, creative portfolio, public posts and safe links, with explicit visibility controls.
- Connect member profiles to groups, public creations and community participation.
- Improve friend/follow discovery and requests with clear pending/accepted/blocked states.
- Keep private journals, private messages, uploads and sensitive account data out of public profile responses.

**Acceptance:** directory and profile privacy are enforced by the API, not just hidden in the browser; blocked users cannot use alternate routes to interact; search is bounded and responsive.

### Phase 3 — Groups and community activity
- Make Groups & Activity a clear home for member-created or curated interest spaces.
- Add group discovery, membership state, group descriptions, moderation roles and activity feeds where supported.
- Connect Madhouse categories and threads to relevant groups without duplicating forum systems.
- Add community polls, prompts and member showcases only with clear ownership, moderation and reporting.

**Acceptance:** group membership and moderation checks are server-side; activity is paginated; no cross-group or cross-account data exposure.

### Phase 4 — Engagement and progression
- Add daily/weekly challenges, community events and achievement milestones based on real participation.
- Keep rewards cosmetic or participation-based; no pay-to-win progression and no manipulative streak penalties.
- Add reputation for helpful contributions, with abuse resistance and moderation appeal paths.
- Surface real upcoming events and recent community activity on the member home.

**Acceptance:** duplicate submissions and replayed requests cannot mint rewards; all award rules are auditable; opt-out and reduced-notification choices are respected.

### Phase 5 — Creator and entertainment connections
- Connect Creator Foundry portfolios and published creations to member profiles with ownership and visibility controls.
- Improve discovery paths from public games and leaderboards to member profiles and community spaces.
- Add shareable public pages only where members explicitly opt in.
- Keep shop/marketplace features browse-only until payments, fulfillment, moderation and rights checks are verified.

**Acceptance:** creators control publication; original assets and attribution are preserved; no unverified monetization claims.

### Phase 6 — Measurement and growth
- Use privacy-conscious aggregate measures: registration-to-first-action, first game starts, profile completion (optional), first community interaction, weekly active members, returning members and feature engagement.
- Separate internal staff and test-fixture activity from genuine external members.
- Use aggregate trends to improve onboarding and discovery; no invasive individual profiling or tracking pixels.
- Improve public landing pages, search indexing and share previews for content members choose to publish.

**Acceptance:** metric definitions are documented, data sources are real, test accounts are excluded where possible, and privacy disclosures match actual collection.

## Cross-cutting requirements
- Mobile-first responsive behavior, keyboard access, screen-reader labels, reduced motion and usable contrast.
- Fast startup, lazy loading and bounded/paginated APIs; do not load every feed or member record at once.
- Server-side authorization, ownership checks, rate limits, CSRF/Origin protections and safe output rendering.
- Preserve existing Knightfall themes and route-scoped CSS; do not stack theme systems or cause global style regressions.
- Keep current role boundaries and free/Premium/Creator entitlements intact unless a separate approved decision changes them.
- Keep existing data and URLs compatible; use additive migrations only when necessary and tested.
- Add focused regression tests for every changed permission, route and user-visible interaction.

## First implementation batch
1. Map the existing member entry points and task IDs before choosing the first production code slice.
2. Fix the highest-impact existing member-home/onboarding friction using current data and components rather than introducing a parallel dashboard.
3. Add a small set of direct, contextual links between the member home, directory, groups/activity, Madhouse, Chaosphere and Chaos Cartridge.
4. Run focused tests and inspect desktop plus narrow-mobile behavior. Record exact files, commit, test results and any deployment evidence.

## Implementation log

### December 15, 2026 — first source batch
- Added this project brief as the canonical scope document.
- Added a responsive `/member-home.html` launchpad with first-session guidance and direct paths to the existing profile editor, member directory, Madhouse, groups/activity, friends, notifications, Chaosphere, Chaos Cartridge and Library.
- The page reads the existing authenticated `/api/auth/me` response for a personalized greeting and fails gracefully to a public preview when signed out or when the identity request is unavailable. It does not invent activity counts or expose private member data.
- Added **My Knightfall Home** to the signed-in My Account navigation.
- Added a direct project-breakdown link to the Between the Flames Project directory in `public/ai-handoff.js`.
- Source commits: `f88d3085` (project brief), `744b8bee` (Between the Flames project-directory link), `a496593a` (member-home page), `9c78b7fc` (responsive styles), `4701dc02` (identity greeting), `9dc18525` (signed-in navigation), `843cdfe7` (remove restricted Creator Foundry link from general member home), `8edfbcd3` (reuse shared identity bootstrap), `cc6e6e90` (keyboard focus and color fallback).
- Verification: the 17 focused smoke/regression tests passed on the earlier run, but the overall job failed because the Pages release guard found duplicate `/members.html` and `/messages.html` destinations on the new page. The hero actions were changed to distinct profile/settings destinations in commit `e00b4138`. Push workflows for that fix were pending at the last read-back; no successful final CI, Pages deployment or live-device acceptance has yet been confirmed.
- The Between the Flames project-directory link is committed in source; it will appear on the live board only after the corresponding Pages deployment. No live D1 task record was created or altered in this batch.

### Production release read-back
- Cloudflare Pages project `knightfall` reports canonical production deployment `c61e013a-9b0c-46dc-8329-24ade9616dcb` from commit `e00b4138185d30b042d93af5d5b4cdea9cba3b38`, with successful deploy stage and production aliases `https://ash-fall.com` and `https://www.ash-fall.com`. This release includes the member-home page and the Between the Flames project-directory link.
- Follow-up asset cache-version commit `5427a8203493afcbb4b84dae13e6bdf5523fa51d` was in the Pages build stage at the last read-back; it is not yet confirmed as canonical.
- GitHub smoke/regression workflow for `e00b4138` completed with a failure outside this project: `backend/src/mind-of-madness.mjs` throws a TypeError while loading its case-record data, which prevents two unrelated test files from importing. The 17 focused social/member regression tests had passed in the earlier run. The CSS/navigation release guard's duplicate-link complaint was addressed by `e00b4138`; the Pages preflight workflow was cancelled by a subsequent push. Cloudflare's canonical successful Pages deployment confirms its configured build command completed for `e00b4138`.
- No live Android/iOS/desktop browser acceptance has been performed in this batch.

### December 15, 2026 — member command-center expansion
- Reworked the member home from a static link launchpad into an authenticated, data-backed member command center.
- Added a private member pulse panel using existing production endpoints: unread notification count from `GET /api/notifications?unread=true&limit=1`, privacy-filtered community posts from `GET /api/social/activity?limit=5`, and public/joined group discovery from `GET /api/social/groups`.
- Reused the shared `window.KnightfallIdentity` bootstrap. Guest accounts see a public preview and do not receive personalized panels; inactive or unavailable sessions fail closed for personalized content.
- Added text-only DOM rendering for member-generated content, bounded feed rendering, empty/error states, and a manual refresh control. No raw HTML is inserted from member content, no synthetic counts are shown, and the home does not add background polling.
- Added a dismissible, resumable first-session checklist for profile setup, member discovery, Madhouse participation and group discovery. Progress is stored locally per username; storage failures are handled without blocking navigation.
- Added responsive layouts for pulse cards, activity and group panels, mobile checklist rows, keyboard focus states and reduced-motion support.
- Added `scripts/member-home-experience.test.mjs` and wired it into `.github/workflows/knightfall-regression.yml` for syntax and experience regression coverage.
- Source commits in this batch: `296e73cd` (personalized pulse and onboarding markup), `47d36165` (authenticated data and UI behavior), `88b3cf17` (responsive styles), `e2367fd5` (regression tests), `663acc5a` (CI integration), `2ad4003a` (per-account checklist state isolation).
- Read-back confirmed all changed source and test files exist on the default branch. The workflow run for the CI integration commit was not yet returned by GitHub at the time of this check; tests are wired but not claimed as executed or passing. Cloudflare production deployment and live-device acceptance for this batch remain unverified.
- Email work remains explicitly deferred. No migration, paid service, email setting or entitlement was changed.

### December 15, 2026 — group detail, roster, and private activity
- Added a dedicated `/group.html?id=...` experience linked from every discovery card.
- Added group detail API with public-group metadata access and private-group visibility restricted to active members.
- Added active-member-only roster endpoint, with banned/inactive accounts and either-direction blocked relationships excluded from results.
- Added group-only activity retrieval and posting. The API verifies active membership on both reads and writes, scopes every post to its group, rate-limits publishing, and never mixes group posts into the public status feed.
- The page displays membership state, join/request controls, group activity, and member roles; guests and pending members cannot see the roster or group feed. Members can leave or cancel a pending request; owners are protected from accidentally orphaning their group. Profile-visibility settings are respected in roster and activity queries.
- Regression coverage added for the authorization boundaries and client script parsing. Deployment and CI verification pending.

### December 15, 2026 — group discovery and membership actions
- Extended the existing authenticated group-discovery response with each viewer's membership state, using the existing group-membership table and viewer ID. The response now distinguishes active members, pending requests and banned members without exposing private groups to non-members.
- Added direct Join group / Request to join actions to the member-home group cards. Invite-only groups remain non-joinable from the public listing. Successful joins update the card in place; failed requests remain retryable with an announced error.
- Hardened the existing group-join endpoint: banned members now receive a server-side 403 and cannot overwrite their banned membership row by submitting another join request. Existing active memberships and pending approval requests are idempotent. Join attempts are rate-limited per member.
- No new database migration was needed; this uses the existing social-group schema.
- Source commits: `9d7978e5` (membership-state API and banned-member guard), `9a7b29b2` (member-home join/request actions), `703bb3d0` (responsive action styling), `d2700236`, `3692eaf4`, and `5dc958c3` (membership, banned-member, rate-limit regression coverage and corrected route assertion); `372cba6d` (join-attempt rate limiting).
- The focused test is included in the Knightfall regression workflow. Its execution result and the latest Pages deployment are still pending read-back; no production success is claimed yet.

### December 15, 2026 — release-guard cleanup
- The first Pages preflight for the new group-membership API failed at the existing site-wide internal-navigation guard, not at the new API or member-home logic. It identified repeated static destinations in the expanded dashboard (`/social.html`, `/notifications.html`, `/profile-edit.html`, `/members.html`, `/community.html`).
- Removed repeated static anchors while preserving the actions as accessible buttons bound to safe same-site paths. The static anchor regression now checks that every member-home anchor destination is unique.
- Follow-up commits: `6094db88` (remove repeated static destinations), `9d66bb55` (button-based navigation), `5bc74ff7` (button styling), `8b216bf8` and `097ca47d` (duplicate-destination test and assertion correction).
- The failed preflight ran 62 of 63 checks successfully; the sole failure was the duplicate-anchor audit. A new Pages deployment was queued after the correction. Successful rerun and production promotion remain pending read-back.

## Definition of done
A phase is not complete because a design or source commit exists. It requires:
- implementation in the canonical source;
- focused automated tests passing;
- permission/privacy and accessibility checks;
- responsive UI review;
- CI and deployment evidence when released;
- a live-board task update with exact version, next step and evidence;
- no claims of production/device acceptance without actual checks.

## Explicit exclusions for this phase
- Email addresses, mailboxes, routing, transactional email and email marketing: **deferred**.
- New paid infrastructure or subscriptions: not authorized.
- Unverified marketplace payments, autonomous posting or fabricated social activity: excluded.
- Replacing the existing member/forum/messaging systems wholesale: not authorized without evidence that incremental work cannot solve the problem.


### December 15, 2026 — bounded member discovery
- Replaced the directory's serial crawl of up to 10,000 profiles with a single 50-member request per page using the existing authenticated /api/discover endpoint and offset contract.
- Added an accessible Load more members control and live pagination status. Search starts a fresh first page; presence and sort filters continue to operate on the loaded set without triggering network requests.
- Added abort/stale-response protection so a new search supersedes an in-flight page request, and append failures preserve already-loaded cards with a retry path.
- Added scripts/member-directory-pagination.test.mjs and wired it into the Knightfall regression workflow.
- Source commits: b0a4fae7 (pagination control), e4cdc932 (bounded page loading), 45cd1392 (pagination styling), 079e2dba (regression coverage), ba606833 (CI integration), and 7b81ae45 (allow new searches to supersede in-flight pagination).
- Verification: the latest Pages deployment for 7b81ae45 was queued at read-back. GitHub had not yet returned a workflow run for the latest commit. Automated test execution, deployment success and live-device acceptance are not yet confirmed.


### December 15, 2026 — profile connection states
- Extended the existing profile response with the signed-in viewer's relationship to the profile owner: accepted friendship, pending incoming/outgoing request, no request, and whether either account has blocked the other. This is viewer-scoped and adds no public exposure of another member's relationship graph.
- Profile connection controls now reflect actual server state. Members can accept an incoming request, cancel their own pending request, send a new request, and see accepted friendships accurately. Following and messaging are disabled when either account has blocked the other; a member's own block remains reversible.
- Added a focused profile connection regression test and included it in the existing regression workflow.
- This change uses the existing friend_requests and user_blocks tables and endpoints; no schema migration or new service is introduced. CI and deployment are pending verification.


### December 15, 2026 — member directory connections
- Extended the authenticated /api/discover response with viewer-scoped friend status, request ID/direction, follow state, and whether the listed member has blocked the viewer. Guest responses receive neutral relationship fields and no viewer ID.
- Added Add friend, Accept request, Cancel request, and Friends states to directory cards. The card action uses the existing friend-request endpoints, updates the loaded card in place, and does not create a separate friendship path.
- The directory hides connection actions for guests and the viewer's own profile, and disables actions when the listed member has blocked the viewer. Server-side friend-request validation remains authoritative.
- Added regression coverage for relationship fields, request actions, block state, and script parsing.


### December 15, 2026 — directory follow actions
- Added Follow / Following controls to each eligible member directory card, reusing the existing authenticated `/api/users/:username/follow` POST/DELETE endpoints.
- Follow state comes from the viewer-scoped `is_following` field already returned by `/api/discover`; successful actions update the card and follower count in place without a page reload.
- Follow controls are hidden for guests and the viewer's own card, and disabled when the other member has blocked the viewer. Existing server-side block checks remain authoritative.
- Added matching responsive button styling and regression assertions. No new API route, database table, migration, paid service or email work was introduced.


### December 15, 2026 — relationship-aware member discovery
- Added server-side directory filters for all members, accepted friends, accounts the viewer follows, and members with no accepted friendship or outgoing follow relationship.
- Relationship filters require authentication and are hidden from guests after the directory identity response. Invalid filter values are rejected by the API. Filtering occurs before SQL pagination, so pages are filtered across the full directory rather than only the currently loaded 50 cards.
- Changing the relationship filter starts a fresh request and resets pagination; existing search, presence, sorting, follow and friend controls remain intact.
- Regression coverage checks the UI options, authenticated filter gate, SQL relationship predicates and pagination-reset behavior.
- Source commit: `58dcce4a` adds the API filter. UI, CSS, tests and documentation are completed in this batch; production deployment and full regression results remain unverified.


### December 15, 2026 — group discovery and membership actions
- Expanded the existing `/api/social/groups` GET route with sort modes (`popular`, `recent`, `name`) and an authenticated `mine` scope. The default remains public discovery and joined-group visibility; private groups are never listed to non-members.
- Added group-hub controls for Discover groups / My groups and Most members / Recently created / Name A–Z.
- Group cards now show real membership state and provide Join group or Request to join actions through the existing server-side join endpoint. Pending requests and current memberships are displayed without duplicate actions.
- Search requests are aborted when superseded, preventing stale responses from replacing newer results. Group card rendering uses DOM text nodes rather than interpolated member/group HTML.
- No schema changes, new endpoint, paid service or email integration. Regression and deployment checks pending.

### December 15, 2026 — shared community context in member discovery
- Added a viewer-scoped shared-group count to directory results. It counts only groups where both the viewer and listed member have active memberships and the group itself is active; private or invite-only groups are not exposed to non-members.
- Member cards now show a small “groups in common” indicator when a shared active group exists. Guests receive a neutral zero count, and no group names or membership graph are disclosed.
- Uses the existing `social_group_members` and `social_groups` tables; no migration, new endpoint, paid service or email integration was added.
- Added regression assertions for the active-membership and active-group privacy predicates. Directory count display is now complemented by a profile section listing up to eight group names only when the profile viewer and profile owner are both active members of those active groups. Blocked relationships do not receive this context. The profile uses text-only DOM construction. Deployment and complete CI verification are pending.


### December 15, 2026 — group moderation
- Added owner/moderator-only access to pending join requests and audited approve, decline, and member-removal actions.
- Owners and moderators can review pending requests. Moderators may remove regular members; only owners may remove moderators. The owner account is protected from member-removal actions.
- Moderation actions are authenticated, rate-limited, role-checked server-side, and recorded in the existing audit stream. Members receive in-app notifications when requests are approved or declined or membership is removed. Request and roster details continue to honor profile visibility and block relationships.
- Added a group detail moderation panel, request controls, and eligible member-removal controls. Owners can also edit the group name, description, visibility and join policy from the group page. Settings writes are owner-only, validated, rate-limited and audited. No schema migration or paid service was introduced. Deployment and CI verification remain pending.


- Group owners can appoint active members as moderators and return moderators to regular member status. Only owners can change moderator roles; owners cannot demote or remove themselves through member controls. Both changes notify the affected member and are recorded in the audit stream.


### December 15, 2026 — group safety reporting
- Added a signed-in member-facing **Report group** control to the group detail page. It submits a bounded reason through the existing authenticated `/api/social/report` endpoint using `object_type: "group"` and the group's ID.
- Reports enter the existing `safety_reports` queue for administrator review; the UI confirms submission and exposes server-side rate-limit or validation errors. Guests do not see the control.
- Reused the existing safety-report schema and moderation queue. No migration, paid service, email integration or new reporting system was added.
- Added focused regression coverage for the route contract, queue insertion and report control. CI and Pages deployment verification remain pending.


### December 16, 2026 — group invitations (source implementation)
- Added a dedicated D1 invitation table with pending-only uniqueness, inbox and group indexes, and terminal response states. Migration: `backend/migrations/0152_social_group_invitations.sql`.
- Active group owners and moderators can invite existing active members by username. Sends are rate-limited, audited, block-aware, reject self-invites, existing active members, banned members and duplicate pending invitations, and notify the recipient.
- Recipients can view pending invitations and explicitly accept or decline. Private/invite-only group details are visible to the invitee only while a pending invitation exists. Acceptance creates active membership; decline does not. The social hub now includes a pending-invitation inbox with accept/decline controls, so invitations remain actionable even after the original notification is missed.
- Added invitation controls to the group detail page and a focused SQLite migration regression test. The API fails closed with a clear 503 until migration 0152 is applied.
- **Release boundary:** migration 0152 is source-only at this stage. Review and apply it through the protected D1 migration workflow before enabling production invitation use. Worker CI and Pages deployment checks are pending. No email service or paid dependency added.


### December 16, 2026 — verification read-back and regression repair
- Confirmed the current `main` head before repair was `f96a9144b5b259da04cf0e4a0f622b1a9ab0ca56`. Cloudflare Pages deployed that commit successfully; the corresponding live-smoke check passed. The broader regression workflow did not pass: the 17 social/Chaospheres tests and all 7 member-home tests passed, but `scripts/member-directory-pagination.test.mjs` failed to parse because its group-report route assertion used an incorrectly escaped regular expression. The group-invitation schema test was skipped because the test job stopped at that earlier failure.
- Fixed the assertion by replacing the malformed regular expression with a literal source-string assertion. Repair commit: `490f6bad30484389b33d8d23b7a91087079ee45f`. The new CI run is pending read-back; this commit is not yet claimed as passing.
- Read-only inspection of production D1 database `knightfall-forum` confirmed `d1_migrations` does not contain `0152_social_group_invitations.sql`, and `sqlite_master` contains no `social_group_invitations` table. The invitation API therefore remains fail-closed in production. Do not apply the migration directly or bypass the protected migration review workflow.
- Updated the existing live Between the Flames task **#184 — Build onboarding and community retention loop** from version 3 to version 4. It remains `in_progress` / `needs_review`; no duplicate task was created. The live task now points to repair commit `490f6bad` and records the migration, CI and mobile-acceptance blockers.
- Next sequence: read back the new CI run; review and apply migration 0152 only through the protected D1 migration workflow; verify invitation send, accept, decline, duplicate, blocked-user and private-group cases; then complete real Android/iOS/desktop acceptance. After the core loop is verified, implement privacy-preserving aggregate retention metrics.
- Email infrastructure remains explicitly deferred. No paid service, new subscription or entitlement change was introduced.


### December 16, 2026 — server-earned member milestones
- Added an additive D1 ledger migration, `backend/migrations/20261216_member_achievement_awards.sql`, with a per-member/per-achievement unique constraint, constrained achievement/evidence keys, account-deletion cascade and a member/time index.
- Added authenticated `GET /api/member/achievements` and rate-limited `POST /api/member/achievements/sync`. The server derives progress from existing profile, accepted-friend, member-status, active-group and Madhouse-thread records. Clients cannot submit counts, award keys or another member's ID. Award inserts are idempotent and newly earned milestones are audited.
- Added seven participation milestones: profile foundation, first friend, five-member circle, first status update, five status updates, first active group and first Madhouse thread. Rewards are recognition only: no currency, paid boosts, streak penalties or pay-to-win progression.
- Added a responsive milestone panel to My Knightfall Home. It renders server-provided text safely, shows bounded progress bars, earned state and timestamps, offers manual refresh, and degrades gracefully when the API or migration is not available.
- Added Node regression coverage for authentication, server-derived evidence, idempotency, audit behavior, safe rendering and reduced-motion layout; added a SQLite migration test for uniqueness, allowed keys, foreign keys, index and account deletion; wired both into the main Knightfall regression workflow.
- **Release boundary:** the migration is source-only until reviewed and applied through the protected D1 migration workflow. The API fails closed while the ledger is absent. Worker deployment and live account acceptance are not claimed by the source commit alone.



### December 15, 2026 — milestone refresh and graceful fallback
- Updated the member-home milestone refresh control to request a fresh server-side sync, so activity completed after first page load can earn its milestone without requiring a sign-out or full-page reload.
- If the sync endpoint rate-limits a refresh, the page falls back to the read-only earned-award endpoint and keeps previously saved milestones visible. The server remains the sole authority for eligibility and awards.
- Added regression assertions for explicit resync and the rate-limit fallback. Latest test-fix commit: `0863073b500bafc010ff5e1dcc53ffce2394f7fc`.
- GitHub Actions for the latest source revision were still queued at the time of this note; no passing CI or Worker deployment is claimed.

### December 16, 2026 — privacy-preserving member return signals (source implementation)
- Added admin/GOD-only `GET /api/admin/member-experience-metrics`, using existing member accounts, last-seen pings, public social activity, forum threads/replies, accepted friend connections and active group memberships. No new database table or migration is required.
- The endpoint returns aggregate counts and signup-week cohorts only. It returns no usernames, account IDs, email addresses, message bodies, post text or profile fields. Any aggregate cell below five, including a small returned subgroup or its small complement, suppresses the entire return bucket. The endpoint is rate-limited and records an aggregate-read audit event.
- Reports registration and recent-seen counts, public community contributors, accepted friend connections, group joins, and coarse 7+/30+ day return signals by signup cohort.
- **Interpretation limit:** `last_seen_at` stores the latest activity ping, not a complete visit history. The 7+/30+ measures mean an account has a recorded ping at least that long after signup; they are not exact day-7/day-30 retention. The UI explains this and does not label the figures as exact retention.
- Added a responsive Member Experience report under Admin Dashboard → System → Business Metrics, including cohort table and small-group suppression labels. Added a focused regression suite for access control, rate limiting, suppression, aggregate-only output and failure behavior.
- **Release boundary:** source code and Pages UI do not prove the API Worker has deployed. The route uses existing tables and does not depend on new schema; production Worker deployment and authenticated administrator read-back remain pending.

### December 16, 2026 — optional profile showcase controls (source implementation)
- Extended the existing cross-device `profile_layouts` preference instead of adding a table or migration. Members can independently show or hide **Featured creations** and **Milestones & achievements** from Profile Studio → Profile layout.
- New showcase sections default to hidden for profiles with no saved layout and for legacy four-section layouts. Existing saved section order and visibility remain intact. The Profile Studio editor normalizes older layouts in the browser by appending both optional sections as hidden; the **Showcase** preset explicitly enables both.
- The authenticated layout API continues accepting the legacy four required sections and now also accepts either or both optional showcase sections. Null entries, duplicate IDs, unknown sections and non-boolean visibility flags are rejected.
- Public profile rendering applies the saved layout after the asynchronous showcase module mounts, so the saved preference is not accidentally overwritten by dynamically created sections.
- This is a display preference only. It does not grant access to private content or change profile visibility, photo permissions, friend-only access or API privacy checks.
- Added static regression coverage for API validation, legacy layout compatibility, hidden defaults, the Showcase preset and dynamic profile rendering. Added the same checks to the production Worker pre-deploy validation.
- **Remaining dependency:** the seven new member-home award-ledger milestones still need the reviewed production D1 migration before their awards can be wired into this public profile showcase. The existing profile milestone panel remains distinct.


### December 16, 2026 — profile showcase browser-smoke correction
- Runtime smoke #11391 passed its static audit and deployed-arcade check, but its local profile browser job failed because the Playwright test used the default visible wait for optional showcase sections that are intentionally hidden for legacy and unsaved layouts.
- The product behavior is correct and covered by layout tests: both optional sections default hidden unless the saved layout explicitly enables them. Updated the browser smoke to wait for DOM attachment, then assert visibility from the saved layout, including opted-in showcase.
- Re-run browser acceptance before claiming the full runtime smoke green. No profile access or layout defaults were changed by this test-only correction.

### December 16, 2026 — metrics privacy hardening and deployed browser acceptance
- Changed the aggregate summary suppression helper so **zero, one, two, three and four** are all hidden, matching the documented minimum group size. Added API regression coverage for zero and 1–4 summary counts; the cohort return buckets already suppress when the returned or complementary subgroup is below five.
- Added the member-experience API check suite to the production Worker pre-deploy workflow. Regression run #8627 passed.
- Read-only production D1 execution of all six aggregate queries succeeded with no writes; this confirms query/schema compatibility, not a member-level data export. Production Worker deployment #2249 succeeded at 100% on version `90f39a18-d2ed-473f-aa4e-922786d0c8b3`.
- Runtime smoke #11392 passed, including profile owner/visitor showcase visibility on desktop and Android-sized Chromium, Profile Studio, PWA, static and live API smoke, and deployed arcade browser checks. This is browser emulation, not physical iOS-device acceptance.
- Runtime smoke #11395 is running with additional unauthenticated production checks expecting 401 from the member-experience metrics and achievement endpoints. Authenticated admin/member production read-back remains outstanding.
- Production D1 still does not contain `social_group_invitations` or `member_achievement_awards`. Do not expose invitation or award-ledger dependent behavior until the protected migration process is explicitly approved and completed.

### December 16, 2026 — member-scope and report completeness pass
- Tightened the 7-day accepted-connection aggregate to require both endpoints to be active member accounts. Tightened active group-join totals to active member accounts only; staff, GOD and inactive accounts no longer inflate member experience counts. The exact updated queries were run read-only against production D1 and returned successfully.
- Added a regression assertion for member-role and active-status scoping on both aggregates.
- Added the already-returned 30-day activity count to the Admin → System → Business Metrics → Member Experience summary cards, with a corresponding UI regression assertion. This closes the gap where the API supplied the figure but the report did not display it.
- Production smoke #11395 passed: anonymous requests to both `/api/admin/member-experience-metrics` and `/api/member/achievements` returned 401 after Worker deployment #2249. Runtime browser smoke #11392 also passed all jobs.
- Latest source commits: `c8e4dc3f` (member-only aggregate scoping), `87078aba` (query tests), `ca563a31` (30-day UI card), `5f8ecc04` (UI test). Regression #8633 and Pages preflight #3302 are queued; Worker deployment #2251 is pending the backend validation gate.


### December 16, 2026 — first-session checklist recovery and core-path expansion
- Fixed a real dismissal-state bug: when a member hid the first-session checklist and later reloaded the page, the checklist stayed hidden but the restore control was not recreated. The member home now restores the **Show first-steps checklist** control from the saved per-member, per-device state on every load.
- Expanded the checklist from four to six useful actions: profile setup, member discovery, Madhouse participation, group discovery, opening Chaosphere, and trying Chaos Cartridge. The progress count is derived from the actual checklist items.
- Corrected the checklist structure so navigation buttons are siblings of their labels instead of interactive descendants of a label. Updated the desktop/mobile grid treatment and cache-busted the stylesheet reference.
- Clarified that checklist progress is saved on the current device. It is not represented as a cross-device server preference.
- Updated `scripts/member-home-experience.test.mjs` to cover persisted dismissal restoration, all six actions, and valid label/button structure.
- Verification: regression **#8642** passed on `bc9c308f`; Pages preflight **#3311** passed. Cloudflare Pages production deployment `f499479f-561a-427b-af46-2df92c398cef` completed successfully for ancestor commit `d938bbac`, which includes the complete HTML/CSS/JS checklist batch, and carries the production aliases `https://ash-fall.com` and `https://www.ash-fall.com`.
- The latest API Worker remains deployed at 100% traffic on version `92e36b22-e58a-4c7e-9e88-93f5eecc7fe4` from Worker deployment **#2251**. No new backend migration or paid service was introduced by this onboarding batch.
- Remaining acceptance: authenticated production Admin-versus-member read-back and physical Android/iOS device testing. Existing browser emulation is not a substitute for physical device testing. Keep `social_group_invitations` and `member_achievement_awards` fail-closed until their protected migrations are explicitly approved and applied.


### December 16, 2026 — group detail navigation and authenticated QA role coverage
- Made member-home group names direct links to `/group.html?id=<encoded group id>`. Links render only when the group record has an ID; the ID is encoded with `encodeURIComponent`. The existing group-detail page remains responsible for its own membership, invite, reporting and moderation authorization.
- Added a cache-busted member-home script and stylesheet version for the group-card link change.
- Added `scripts/member-home-browser-smoke.mjs` and wired it into the existing Chromium runtime smoke workflow. It covers signed-in mock member data at 390px and 1440px, real rendering of the notification/activity/group panels, group-detail navigation, joining a public group, checklist persistence and restore after reload, and the guest privacy boundary. The browser fixture uses local source files and mocked API responses; it does not write production member data.
- Added a regression assertion for the browser-smoke wiring and a syntax check for the new Playwright script. Regression **#8655** passed and Pages preflight **#3324** passed.
- Extended the isolated QA OIDC authorization audit to include `GET /api/admin/member-experience-metrics`. Authorization audit **#2595** passed: anonymous 401, Member/Premium/Creator/Moderator 403, Admin 200. This is authenticated testing against the isolated QA Worker, not a claim of production-account authentication.
- Cloudflare Pages production deployment for commit `46fdbe89` completed successfully and has the `https://ash-fall.com` and `https://www.ash-fall.com` aliases. The deployment includes the member-home group-link source and cache-busted assets. The Worker remains on version `92e36b22-e58a-4c7e-9e88-93f5eecc7fe4` at 100% traffic from deployment **#2251**.
- Runtime browser acceptance **#11410** is queued behind the earlier long-running runtime smoke **#11409**. Do not mark the member-home Playwright suite passed until #11410 completes.
- Remaining acceptance: authenticated Admin/member read-back against production and physical Android/iOS device testing. The QA role matrix and Chromium emulation do not replace either. Production migrations `0152_social_group_invitations.sql` and `20261216_member_achievement_awards.sql` remain unapplied; continue to keep their features fail-closed unless explicitly approved through the protected migration workflow.
