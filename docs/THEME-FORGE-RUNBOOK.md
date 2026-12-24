# Knightfall Theme Forge: independently switching and adding realm themes
Updated 2026-11-20. CSS ownership migration reviewed in the 2026-11-21 UTC deployment window.

## Switch a published theme (no redeploy)

1. Sign in as Lord Vader/GOD or an explicitly delegated, accepted admin partner.
2. Open **/theme-crew.html** in Knightfall's production domain, then select **Knightfall / Shared**, **The Madhouse**, **Chaos Cartridge**, **Chaosphere**, **Celestial Sanctum**, or **Eye of Chaos / Lord Vader & Inquisitor**.
3. Click one of the reviewed visual cards. The current tab previews it immediately; this is private to this browser session.
4. Use **Open homepage preview** or **Copy preview link** for a full-page example. Query previews cannot publish.
5. Press **Publish selected realm** and confirm. Only that realm changes; untouched realms inherit the shared appearance. The backend enforces Origin, role, revision, and a compare-and-swap database update. Other open tabs on the same device refresh immediately through BroadcastChannel/storage signals; other visible devices check every 20 seconds.
6. Press **Rollback last change** if needed. This restores the previous published preset of the selected realm and records a new realm-specific revision. Refresh live status after concurrency warnings.

Never make theme changes by editing generated HTML or pasting arbitrary CSS into member profiles. The backend has no arbitrary CSS publishing endpoint. The internal preset key `cathedral` remains the stable compatibility alias for **Black Sun Temple** until a data migration is designed and tested.

## Global Design Controls (sitewide shared elements)

The **Global Design Controls** panel appears above independent realm presets. It changes the shared interface *in every realm*, not each realm's chosen colors, identity or artwork. Its currently allowlisted options are:

| Global control | Approved choices | Intended ownership |
| --- | --- | --- |
| Interface spacing | Balanced, Compact, Relaxed | Shared header and navigation spacing |
| Corners | Soft, Angular, Rounded | Shared menus, UI panels and staff controls |
| Shared UI text | Standard, Large, Extra large | Shared navigation labels and staff controls |
| Shared atmosphere | Ceremonial, Subtle, Minimal | Shared panel and chrome shadows |

The controls are stored independently under D1 `site_settings.theme_crew_global_controls`, with their own revision and previous values. The public `GET /api/theme` provides the reviewed `globalControls` map alongside the existing realm presets. The staff `GET /api/god/theme/status` exposes published control state, approved choices, and previous settings for rollback. Authorized staff publish with `POST /api/god/theme/global` using `{controls,expectedRevision}`, or rollback with `POST /api/god/theme/global/rollback` using `{expectedRevision}`. The same Origin, Lord Vader or verified Inquisitor, CSRF-origin and compare-and-swap guards apply. Writes are audited.

**Preview** changes only the current browser tab's approved chrome values, using a separate sessionStorage key. Neither preview nor global publication changes realm-specific presets; users retain their custom profile palettes and hosted game rendering stays out of scope. Reduced-motion OS preferences remain authoritative. Unknown values, extra CSS properties, or stale revisions are rejected. When the Worker has not yet deployed this contract, the UI disables global publication instead of silently sending an unsupported write.

This adds a bounded new global design layer, not a license to keep adding forced global overrides. The older legacy CSS remains to be migrated. New shared components should consume the four `--kf-global-*` tokens from `public/global-design-controls.css` and guard their selectors from user content/gameplay.

## Architecture and ownership

| Responsibility | Owner |
| --- | --- |
| Independent realm theme state, role checks, revision guard, audit log | `backend/src/theme-crew.js`, D1 `site_settings` |
| Live preview and same-device publish broadcast | `public/theme-crew-runtime.js` |
| Staff Theme Forge UI | `public/theme-crew.html`, `public/theme-crew-ui.js` |
| Global shared chrome controls | `backend/src/theme-crew.js`, `public/global-design-controls.css`, `public/theme-crew-ui.js` |
| Preset color and shared presentation recipes | `public/theme-crew.css` |
| Staff-only Theme Forge dashboard CSS | `public/theme-crew-dashboard.css` |
| Realm-specific chrome tokens and staff selector | `public/realm-theme-engine.css`, `public/theme-crew.html`, `public/theme-crew-ui.js` |
| Approved Egyptian Black Sun art and homepage visual | `public/assets/knightfall/black-sun-hero-illustration.webp`, `public/index.html`, `public/knightfall-requiem.css` |
| Scoped shared section foundations | `public/knightfall-section-foundations.css` |
| Gothic base, navigation and shared visual primitives | `public/knightfall-gothic-chrome.css` |
| Original illustrated public realms and page art | `public/knightfall-illustrated-realms.css` |
| Retained architectural section surfaces (historical compatibility filename) | `public/knightfall-unified-theme.css` |
| Canonical root stylesheet, cascade ordering | `public/theme.css`, `public/nav.js` |
| Installable offline cache | `public/sw.js` |
| Static source checks before release | `scripts/theme-forge-fast-switch.test.mjs`, `scripts/pages-release-guard.mjs` |

### Add a new approved theme

1. Create and optimize original, local artwork in `public/assets/knightfall/`. Prefer AVIF or WebP. Include dimensions and meaningful alternative text when placed in HTML. Keep static images reasonably sized for mobile.
2. Add an allowlisted preset with a stable snake_case key to `THEME_CREW_PRESETS` in `backend/src/theme-crew.js`. A color-only or visual preview is **not** permission to publish arbitrary code.
3. Add that key to `KNOWN` in `public/theme-crew-runtime.js`, and the local thumbnail path to `PREVIEW_ART` in `public/theme-crew-ui.js`.
4. Define the theme's colors in one scoped preset block in `public/theme-crew.css`, using existing `--kf-realm-*` and `--kf-crew-*` tokens instead of duplicating 100 selectors. Do not add independent stylesheets for every new preset.
5. If the theme needs different homepage artwork, use the existing controlled artwork treatment and keep real text readable; do not layer permanent pseudo-elements over buttons, chat, or the editor.
6. Add applicable local art to the service worker cache and increment `CACHE_NAME`. Public pages reference stable `/theme.css`, `/nav.js`, and `/theme-crew-runtime.js` URLs, which revalidate at the edge and use network-first PWA caching. Only centralized CSS `@import` versions should change when a child stylesheet changes. Do not restore per-page query-string versions.
7. Update the backend preset, browser `KNOWN` allowlist, preview thumbnail map, and scoped CSS together. The regression test checks that they remain synchronized. Add an accessibility test for the new artwork. Run `node scripts/pages-release-guard.mjs` and browser smoke tests at 390px, 900px and 1366px before calling it production-ready. Verify the actual Cloudflare Pages deployment.

## Celestial Sanctum as an independent realm
Celestial Sanctum is an intentional exception to inherited site styling: it owns an independently selected realm preset and must not be forced to match the shared site theme. The independent `sanctum` scope is registered with its stable preview route `/celestial-sanctum.html` across `THEME_CREW_REALMS`, `validRealm`, the browser runtime's `REALMS` and route resolver, API snapshot/persistence, Theme Crew selector, and the relevant tests. The backend derives its independent D1 key and API snapshot from the realm registry, so no schema migration is required. Confirm that first-edit inheritance, preview, publish, rollback, revision checks, cache behavior and offline shell handling work for this sixth realm. Do not rely on a CSS-only exception that leaves the page outside the theme engine.

Before redesigning the page, capture its current **Cosmic Black Hole** appearance as a separately selectable allowlisted preset. Inspect its actual local styles and artwork; then register the preset in the backend, browser `KNOWN` set, preview-art map, scoped preset CSS and tests. Preserve the existing page-specific structural CSS under `.kf-celestial-page`.

After the Sanctum's new visual identity is complete, create a second, separate site-wide preset inspired by it. Adapt colors, artwork and decorative language to shared chrome and common components; do not load the Sanctum's page CSS across the site. The Sanctum realm preset and site preset must remain independent so either can be changed or rolled back without changing the other. Use Theme Crew preview and the existing authorized publication workflow. Update the service-worker cache and release checks for any new local artwork.

## Limits and safe defaults

- Only Lord Vader and the verified accepted Inquisitor can publish; other admins may inspect and preview.
- Keep `profile-custom-theme`, `#profile[data-theme]`, `.kf-gameplay-page` and `.chaos-glitch-arcade` exclusions. Do not retheme game canvases, private bots, user artwork or their self-selected styles.
- A remembered theme in localStorage is a visual offline fallback, never authorization. The public API remains the authority for the live theme. Query parameters and clipboard preview links never write server state.
- Live switches are instant to signal on the same browser and are normally seen within 20 seconds on other visible clients. Server-side publishing still requires an authorized request and a successful response.
- Keep CSS layering centralized; remove superseded rules rather than adding yet another higher-specificity override.
- Use one `main` branch. Do not create PRs or duplicate feature branches for routine Theme Forge work.

## Realm isolation and API contract

There are six selectors: `site` (shared site), `madhouse`, `arcade`, `chaosphere`, `sanctum` (Celestial Sanctum), and `admin` (Eye of Chaos, Lord Vader and Inquisitor). The public `GET /api/theme` response retains its original top-level preset and revision fields and adds the `realms` map. Realms without a published override inherit the current shared theme. The first independent publish snapshots the inherited preset. Subsequent changes and rollback use a separate `theme_crew_realm_<realm>` row and revision in the existing D1 `site_settings` table.

Authorized staff POST the chosen `realm` and `expectedRevision` to the existing `/api/god/theme/activate` or `/rollback` API. The backend enforces the Lord Vader identity or verified accepted Inquisitor permission, allowed origins, vetted preset names, compare-and-swap, and audit log. The admin **appearance** is shared by Lord Vader and Inquisitor; this is not a new authorization role.

`public/theme-crew-runtime.js` chooses the known realm from the current route, not from user-supplied custom CSS, and applies one active preset. The Sanctum hub, Moonology, Shadow Work, and dedicated astrology/birth-chart routes resolve to `sanctum`; the existing Profile Studio birth-chart tool remains on the profile route so the rest of Profile Studio is not rethemed. Preview state is per-realm and session-only, and preview URLs are accepted only on matching realm routes. Hosted arcade games, individual profile palettes, and offline pages remain isolated. The small new `realm-theme-engine.css` adds scoped chrome identity without adding `!important` rules. Celestial Sanctum uses the existing moon-realm artwork token; its V21 visual preset and page-specific design work are separate future steps. ### Current stylesheet migration and rollback

The original ~103 KB `knightfall-unified-theme.css` monolith was separated in its historical cascade order. The active root now imports:
`design-system.css` → `visual-refresh.css` → `knightfall-section-foundations.css` → `knightfall-gothic-chrome.css` → `knightfall-illustrated-realms.css` → `knightfall-unified-theme.css` → `theme-crew.css` → `theme-crew-dashboard.css` → `knightfall-requiem.css` → `realm-theme-engine.css` → `global-design-controls.css`.

The retained compatibility CSS file is now about 52 KB, but older rules have *not* all been removed: the four extracted architecture layers still contain forced declarations. They are tracked independently, with a combined non-increasing override budget enforced by `scripts/theme-style-ownership.test.mjs`. The staff editor's appearance is owned only by `theme-crew-dashboard.css`, no longer by theme presets. The old hardcoded Chaosphere composer colors were replaced with scoped preset tokens, and the distinct Chaosphere polish stylesheet inherits those tokens for major surfaces. Message text and gameplay rendering remain separately owned.

The Pages `_headers` file uses a single `/knightfall-*` revalidation rule for the Knightfall-named root assets to remain under the 100-rule Cloudflare limit; all four split CSS files still appear explicitly in the PWA shell. Realm routing maps Casino to the arcade realm, Miss Chaos pages to Chaosphere, and continues to exclude hosted game routes.

**Deployment checklist:** run `node scripts/pages-release-guard.mjs`, `node --test scripts/theme-style-ownership.test.mjs scripts/realm-theme-engine.test.mjs`, the Theme Crew Playwright visual matrix (mobile, tablet, desktop), and inspect Cloudflare Pages' production deployment SHA and Worker theme endpoints. The release gate runs automatically; code committed to main is not proof that production published the latest revision. If a regression appears, revert the specific migration commits to restore the previous ordered CSS blocks, rather than loading old CSS and new CSS simultaneously.

The older shared theme rules continue to be consolidated, so this migration is **not yet a complete CSS rewrite**. Do not claim that the entire historical override inventory has been removed.

## December 4, 2026 — first-paint incident and CSS ownership cleanup

The user-visible mobile symptom was traced to a stale-cache first-paint race, not yet to proof that every non-imported CSS file is obsolete. `public/theme-crew-runtime.js` previously initialized its live state from localStorage, painted that cached preset immediately, and then fetched the current `GET /api/theme` state. When the cached preset differed from the published one, mobile visibly painted the old theme and then the new theme.

Source fix: commit `07e51a5dda7eb21686772d0e6e353649e26e09d5` now waits for a validated live API response before the first live paint and uses the cached vetted state only on API failure. Regression test commit: `f12b7a989f2c5c654e12a0c426605aa3e98bbc65` seeds a stale cache and asserts the first live paint uses the API state. **These commits are not yet CI/deployment/device verified.** Verify the push workflow, Pages production SHA, and mobile behavior before declaring the incident resolved.

### CSS ownership rules for the cleanup

- `theme.css` is the one canonical shared-theme entry and owns the ordered imports for shared design tokens, common chrome, realm presets and theme-specific layers.
- `nav.js` canonicalizes the root stylesheet and removes duplicate copies of those imported layers. Do not reintroduce legacy injectors or parallel theme roots.
- `theme-crew-runtime.js` selects exactly one published preset for the current route realm. The supported realms are site, Madhouse, arcade, Chaosphere, admin and Celestial Sanctum. Realm overrides inherit site until independently published.
- `theme-crew-dashboard.css` is local structural CSS for the staff Theme Crew editor. The root entry is now a minimal login-first handoff and no longer loads the retired homepage layout stylesheet.
- Page/component CSS may remain outside the engine when it owns a distinct layout, tool, game or component. Its absence from `theme.css` does not make it an orphan.
- Run `node scripts/css-route-inventory.mjs` and manually inspect every zero-reference root/nested candidate against HTML links, JS-created links, CSS imports, service-worker references, embedded game routes and tests. Remove only confirmed dead duplicates. Update tests, cache and docs in the same change.
- Keep `knightfall-unified-theme.css` as a shrinking compatibility layer until its rules are migrated safely. Do not copy old and new global palettes into the same cascade or add another `!important` override layer to hide conflicts.


Latest follow-up: `011699b725b3dcf3b46f8d15aef9e1bf9812beeb` also falls back to the vetted cached preset when the theme endpoint returns a non-OK response or invalid state; `bc7ee2386fc0e1eb364024215022e2b164d5b3c9` adds the matching failure-path regression. The combined changes still require CI, deployed Pages SHA and real mobile verification.

### Chaosphere and arcade CSS package ownership — December 4
- The Chaosphere inbox previously loaded five separate overlapping presentation sheets directly from `messages.html`. It now loads one `chaosphere-realm.css` package entry, which preserves the reviewed internal order for polish, visual finish, modern layout, selectable palettes/settings and final refinements.
- The package modules remain separate files because they own distinct presentation concerns, but they are no longer independent page-level theme roots. The package's selectable palette module remains authoritative for `data-cs-theme` and inherited Knightfall realm presets.
- The service worker now includes the package entry and every imported module, and the Pages headers revalidate the package files. The theme ownership test and Veil Sentinel audit check the package manifest and offline coverage.
- `chaos-cartridge-theme.css` remains an isolated arcade/game presentation asset. Hosted games own their own visual surface and are deliberately outside the shared site/realm theme cascade; do not merge their game-specific backgrounds into global chrome.


### Streamlining follow-up — December 5, 2026

- Audited the 13 shared theme-layer stylesheets and the seven-file Chaosphere stack for identical selector/property collisions. Both ordered stacks have zero competing declarations after consolidation.
- The first cross-file pass found 105 conflicting selector/property groups. It removed 134 losing declarations while preserving the actual cascade winner by importance and source order, including 46 redundant `!important` declarations.
- `scripts/chaosphere-cascade-ownership.mjs --check` now runs in Theme Crew CI. It checks the ordered shared `theme.css` layers and the `messages.css` + Chaosphere package layers, failing if competing declarations return. `--fix` removes only losing declarations; custom properties, winning-file fallbacks and distinct media scopes are preserved.
- Removed the duplicate Moonology catch-up rule from `celestial-sanctum-theme.css`. Moonology, Shadow Work and Celestial Sanctum use the isolated `sanctum` scope; they must not inherit the legacy `data-kf-realm="moon"` artwork mapping.
- Reused the shared navigation identity bootstrap on the thread composer, Chaosphere chrome, Miss Chaos presence, account/profile editing, staff pages, Creator Foundry and Memo Communications. This is UI bootstrap only; server-side authorization remains authoritative. The Memo Communications asset URL was versioned after the change.
- The theme regression gate and real-browser checks verified the five approved presets, isolated realm switching and inherited/member-selectable Chaosphere appearance. Full release/deployment verification remains tied to the current main-branch workflows; do not treat a commit alone as a production deployment.


### Same-file cascade pruning — December 5, 2026

- Extended the cascade audit to catch repeated selector/property declarations inside the same stylesheet, not only collisions between files.
- The second pass found 195 additional same-file conflict groups: six in the shared theme stack and 189 in Chaosphere. It removed 269 declarations, including 21 more redundant `!important` declarations, retaining the browser's existing winner by `!important` priority and source order. Multiple fallback declarations inside the winning rule are preserved. Across both passes, 403 losing declarations and 67 redundant `!important` declarations were removed. The seven-file Chaosphere payload is now about 12.1 KB (roughly 9%) smaller than its original size.
- The updated Theme Crew guard now checks both cross-file and same-file collisions in both stacks. The goal is one authoritative declaration per selector/property/scope, not another layer of overrides.


## Celestial theme presets
- `cosmic_black_hole` preserves the current Celestial Sanctum lunar/black-hole atmosphere as a named, independently selectable preset.
- `celestial_sanctum` is the companion site-wide adaptation. It translates the Sanctum's near-black space, lunar light, lavender, rose and muted-gold palette to shared Knightfall chrome; it does not reuse Sanctum page layout CSS.
- Both keys are registered in the server allowlist, browser runtime allowlist, Theme Crew preview catalog and canonical Theme Engine stylesheet. They remain independently selectable in the `site` and `sanctum` scopes. Do not overwrite either preset when the Sanctum evolves; add a new named version if the visual identity materially changes.
- Shared publication is available to Lord Vader and the verified Inquisitor; only Lord Vader controls GOD authority and Inquisitor assignments. Profile themes remain member-owned and game canvases remain excluded.
