> **CURRENT AUTHORITY — 2026-12-21:** This remains Samantha's Celestial Sanctum project guide, but it is one workstream within her broader Grand Inquisitor delegation. Lord Vader has authorized her restoration as Grand Inquisitor; the protected appointment and production read-back are still required before site capabilities are treated as active. Her private dashboard is /inquisitor-dashboard.html and Between the Flames is the shared task board. Miss Chaos remains Lord Vader-only and is not part of this project.

> **Current access status (2026-12-21):** Samantha is an active standard Member, not an Inquisitor. Her delegated privileges remain suspended. GitHub access is verified as write on the Knightfall repository for Samantha's identified account; Cloudflare developer access has been re-invited with Pages Admin, Workers Editor, D1 Admin and Workers KV Storage Admin and is pending acceptance; private ChatGPT bridge access remains unavailable while her Knightfall account is a Member and has no active bridge keys. Do not promote her to Inquisitor or grant additional repositories without Lord Vader's explicit approval. The Celestial onboarding plan below is paused and must not be treated as an active assignment unless Lord Vader explicitly reauthorizes her.

# Celestial Sanctum — Inquisitor project assignment
Updated 2026-12-04 | an established Celestial workstream within Samantha's broader Knightfall delegation.
Samantha directs the work. This outline is a starting point, not a limit on what she may improve.

## Start here
1. Open https://ash-fall.com/celestial-sanctum.html and https://ash-fall.com/ai-handoff.html.
2. Read Samantha's current handoff, this guide and the roadmap. Confirm which project tools are connected and usable.
3. Read current versions of #216–220. These are the project's existing records, not five new tasks. Report your intended scope before editing.
4. Inspect the relevant code and tests, then start implementing. Do not audit the entire site before making progress.

## Creator Foundry tools and visual preservation
Use the consolidated **Creator Foundry** at https://ash-fall.com/devil-tools.html for visual changes. Its Pixel Studio, Atlas Packer, Tilemap Forge, artwork galleries and production workbench are the native toolset; connected external creator tools may also be used. Preserve the existing Cosmic Black Hole artwork and styling before redesigning it. Store reusable originals and editable/exported artwork in the Creator Foundry artwork vault, and keep theme-specific versions as named selectable assets/presets in the Theme Engine. Retain old versions, provenance, licenses, dimensions and stable asset references. Never overwrite the only original or leave the only copy in a local draft.

## Visual identity and theme ownership
Celestial Sanctum is an isolated realm, not a page that must inherit Knightfall's site-wide look. Samantha and her GPT have complete creative freedom over its visual identity: palette, atmosphere, typography, artwork, ornament, layout and functionality may be redesigned as she directs. Keep the page's structural CSS scoped to `.kf-celestial-page` and preserve responsive/accessibility behavior.

Add Celestial Sanctum as its own theme-engine realm (suggested key `sanctum`, route `/celestial-sanctum.html`) with independent preview, publish, rollback, persistence and tests. Do not let the site realm's preset overwrite the Sanctum preset. Before replacing the current design, preserve its existing **Cosmic Black Hole** look as a named selectable preset. Inspect the actual current page styles and artwork before encoding that preset; register it consistently in backend presets, runtime allowlist, Theme Crew preview art, scoped CSS and regression coverage.

After Samantha finalizes the Sanctum's new realm theme, derive a separate site-wide theme from that finished design. Adapt it for shared site chrome and common components; do not reuse the Sanctum's page layout CSS globally. Keep both themes selectable and independently published. Follow the existing Theme Forge authorization, preview and rollback workflow, and record the work against the existing #216–220 cards rather than creating duplicates.

## Six existing expansion phases and next work
I: observatory, major arcana, numerology.
II: full 78-card deck, zodiac wheel, transits.
III: 33 archive entries, runes, sacred geometry, lunar/calendar studies.
IV: sixteen deity profiles, zodiac/houses, metals, alchemy and original vector artwork.
V: minor arcana artwork, constellation navigation, synastry and 98-asset manifest.
VI: ten mythology/Hermetic lessons, planetary hours and four study circles. Any Miss Chaos entry or integration is outside Samantha's current assignment and belongs to its separately assigned owner.
Continue native Celestial Sanctum archive, learning and source-aware study features under existing #216–220 records only where they do not require Miss Chaos. #219 remains the release/refinement record, with baseline and regression checks throughout. These continuation labels are a proposed organizing sequence, not historical claims of completed phases.
Keep historical context and modern symbolic interpretation distinct; astronomy calculations are not astrological prediction evidence.

## Exact source map
| File | Teach Samantha |
|---|---|
| public/celestial-sanctum.html | The sections, forms, IDs and accessible controls users see |
| public/celestial-sanctum.css | Realm-scoped presentation; preserve swappable themes |
| public/celestial-core.mjs | Exported reference arrays, validation and pure calculation functions |
| public/celestial-sanctum.mjs | Imports core functions, responds to events, renders DOM cards and results |
| public/moon-widget.mjs | Loads astronomy engine used by observatory |
| public/assets/knightfall/celestial/manifest.json | Original artwork inventory and path contract |
| public/sw.js | Offline asset availability and cache freshness |
| backend/migrations/20261126_celestial_study_circles.sql | Existing named forum category migration; no new migration merely to edit archive text |
| backend/migrations/20261126_celestial_handoff.sql | Existing task registration |
| scripts/celestial-sanctum.test.mjs | Regression assertions for dates, deck, assets, calculations, navigation and studies |

## Example bounded Celestial contribution: #217 archive citation improvement (only if still the live next step)
Historical source inspection on 2026-11-27 confirmed the first nine entries in the exported studies array in celestial-core.mjs each had four fields (tradition, title, description, reflection prompt); subsequent entries could include a fifth source URL. Re-check the current source and live #217 card before treating this as an open gap. This is an example contribution, not an automatic first task or a reason to displace Moonology V24 acceptance work.
- Explain what an array, module export and optional fifth field mean. Find the existing renderer in celestial-sanctum.mjs and verify how the optional source is displayed before editing.
- Find a reputable directly relevant museum, university or primary-text edition source supporting the existing entry. Open and evaluate it; do not use a generic unrelated homepage or invent a URL. Keep original text unless a factual correction is supported.
- Add the verified source URL as the fifth field to the existing record. If the renderer already handles it, do not change the renderer. Preserve the count of 33 archive records, original IDs/labels and existing styling.
- Extend an existing regression assertion or add a focused test for the first archive entry's source metadata, matching project style. Explain why the test protects the change.
- From a real checkout at repo root run: node --test scripts/celestial-sanctum.test.mjs and node scripts/static-audit.mjs. If unable, explicitly record not run. Preview the archive search and source link, check source link, phone layout and unaffected entries.
- Review the exact diff; with authorized write access and suitable tests, commit only the intended files to main. No PR/branch, no force push, no secrets. Otherwise provide a reviewable patch and test plan.
- Update #217 with current version, evidence, next action and one shared note. Do not mark #217 done after one source link: remaining archive/deity/lesson/asset review remains open.

## Existing Celestial work map — not a fixed sequence
The existing #216–220 records describe related Celestial work, but their current board status/version determines what is actually next. Do not treat this list as a sequence or claim an ID without refreshing the live card.
- #216: validate the 15 chambers and tool behavior, including UTC and invalid inputs; keep sensitive calculation input local.
- #217: citations and artwork provenance/manifest review in small reviewed batches, only while the live card remains actionable.
- #218: verify four named forum links, migration state and moderation with authorized test accounts; no unnecessary production writes.
- #219: record actual CI, Pages and Worker revision, migration status, accessibility, desktop and Android/iOS evidence. No claim of live deployment or device acceptance from a commit alone.
- #220: native Celestial Sanctum study assistance only when its current acceptance criteria call for it; distinguish tradition from science and protect private journal/birth data. Any Miss Chaos integration remains with Ronnie/Lord Vader or its separately assigned owner.

## First session handoff
Report the actual current Celestial task ID/version, connection status, what Samantha learned, source URL and why relevant, exact files/diff, test output or blocker, commit SHA if any, remaining work and next assigned Celestial task. Do not add a Miss Chaos follow-up. Acknowledge receipt of this assignment in Between the Flames. If access is unavailable, give Samantha the exact note to post manually.


## Delivery deadline for Samantha's first contribution
The first work session is T0. Within 30 minutes, her GPT must confirm the live board, GitHub main and Cloudflare access, identify the current Celestial task/version and Moonology V24 acceptance state, and post the intended scope. Within 24 hours, complete the next source-verified Celestial acceptance/refinement slice Samantha is assigned (including Moonology V24 where it remains open), with focused regression coverage, tests, reviewed diff and main commit when authorized. Within 48 hours, read back the task evidence, verify the deployed commit through Cloudflare and complete the next bounded Celestial batch or log a precise blocker. Within 72 hours, deliver a source-backed dependency map for native Celestial study assistance and, if supported by #220's current acceptance criteria, one small tested implementation slice. No Miss Chaos work is included. Use the detailed proof requirements in [the Inquisitor development apprenticeship](ISIS-DEVELOPMENT-APPRENTICESHIP.md#7a-samanthas-required-first-72-hour-delivery-sprint). These are elapsed-time targets from Samantha's first working session; GPT cannot run a timer in the background. Check and report overdue work whenever the session resumes. Never invent progress to satisfy a deadline.


## Scope clarification — December 21, 2026

This guide governs the Celestial Sanctum workstream only. It does not restrict Samantha's overall assignment to Celestial. Samantha is authorized as Grand Inquisitor and may lead other Knightfall workstreams Lord Vader delegates, using the same Between the Flames board and her private dashboard. Continue #216–220 only according to their live task versions and acceptance criteria. Miss Chaos and its private assistant remain Lord Vader-only and must not be included in Celestial implementation or assigned to Samantha.
