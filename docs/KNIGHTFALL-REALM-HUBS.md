# Knightfall's Three New Public Section Hubs

Updated 2026-11-20. Source of truth for the Celestial Sanctum, Serrated Signal and Chaos Collective navigation.

## Structure

| Section | Canonical page | Existing tools reused | Artwork / identity |
| --- | --- | --- | --- |
| **Celestial Sanctum** | `public/celestial-sanctum.html` | `moonology.html` and lunar journal; `shadow-work.html` and private journal; `profile-edit.html#birth-chart-studio` | Saved `assets/knightfall/realm-moon.svg` and scoped Celestial CSS |
| **Serrated Signal / Music** | `public/music.html` | Public music-category bots in `bots.html?category=Music`; Madhouse discussions; member profile links; Creator's Foundry | Original record and waveform visual composed in `realm-hubs.css` |
| **Chaos Collective / Chatbots** | `public/chatbots.html` | `bots.html` public directory; `personal-bots.html` private builder; `miss-chaos.html`; Creator's Foundry | Saved `assets/knightfall/realm-messages.svg` |

These are actual, distinct pages that share the single `nav.js` menu and canonical `theme.css`. Homepage provides three launch cards. Do not create parallel bot directories, alternate Moon Journals or a second Creator Foundry.

The new `public/realm-hubs.css` owns only `.kf-hub-page` components and consumes the approved `--kf-realm-*` palette tokens. **It introduces no `!important` declarations.** `nav.js` recognizes the new realm identities for navigation and does not mark their custom heroes with the historical `data-kf-art-hero` overlay selector. This avoids importing old forced artwork rules onto newly built content. The existing five Theme Forge publication scopes remain unchanged: site, Madhouse, Arcade, Chaosphere and Admin. These three hubs currently inherit the shared published palette and have their own scoped section motifs. Adding independently publishable Theme Forge slots would require a separately reviewed backend/settings migration, and has not been done here.

## Working features vs future expansion

The Celestial Sanctum connects existing Moonology (all eight phases), a Moon Journal, optional private-default natal charts, and Shadow Work. The 2026-11-26 expansion adds an on-device planetary observatory (geocentric positions, estimated retrogrades, major aspects), a date-digit numerology calculator, a 22-card Major Arcana reflection deck and a searchable nine-entry study archive. Phase two adds a selectable 78-card deck with five-card spreads, a keyboard-inspectable tropical zodiac wheel, UTC natal-transit comparisons, personal-year and Latin-letter name numerology, and annual equinox/solstice calculations. Detailed citations, individual card illustrations, natal houses in this wheel, additional event types and member study circles remain future work. No birth dates or readings are persisted by these tools. Astrological interpretations are presented as symbolic traditions, not science or medical guidance.

Serrated Signal includes an original **tap-tempo and Web Audio metronome** at `public/music-rhythm-lab.js`. It never autoplays, opens no media stream or microphone, uses no third-party audio sample, and pauses when its tab is hidden. Music uploads, streaming, band profiles, release pages and collaboration discovery are planned and should require ownership/licensing, moderation and appropriate member permissions before launch.

Chaos Collective is a hub, not a new chatbot provider. It routes users into the existing role-controlled bot creation and public directories, preserving Miss Chaos and the private Lord Vader/Inquisitor permissions. The Music category deep link filters the existing bots without duplicating its database. It never publishes private bot contents.

## Test and maintenance contract

1. Run `node --test scripts/realm-hubs.test.mjs` before changing the three hubs, their links, their CSS or the original rhythm lab. It checks real links, zero duplicate destinations, accessibility headings, PWA offline shell entries, the scoped cascade and simulated no-autoplay metronome behavior.
2. Run `node scripts/site-link-integrity.mjs` and `node scripts/pages-release-guard.mjs` before production. The latter includes the new hub suite and cannot be bypassed.
3. Run browser smoke tests across 390px, 900px and desktop widths through the Theme Crew CI workflow. The real site's existing member/auth requirements remain in force.
4. If changing shared appearance, edit the owning CSS module rather than adding more forced legacy declarations. The original historic monolith still contains older `!important` declarations. It has been split by concern but **not completely removed**.
5. Preserve original illustrations, CSS-composed artwork and the creator system. The Creations Vault now protects all new hub page sources, their shared CSS and the original rhythm tool in addition to existing artwork and Creator's Foundry sources.

**Deploy rule:** GitHub main commits and configured checks do not prove a Cloudflare Pages deployment is live. Check the actual successful deployment commit before announcing changes as published.

## November 26 expansion verification

`node --test scripts/celestial-sanctum.test.mjs` covers date validation, master numbers, card uniqueness, wraparound motion and aspects, UI IDs and offline entries. Production release guard includes this suite. Existing four tool destinations remain unchanged. Register the expansion and outstanding verification in the authenticated Between the Flames board when available; this document is evidence, not a second live board.

Phase two keeps all calculations local, uses UTC explicitly, shows no invented house cusps, and adds regression coverage for full-deck uniqueness, transit orbs, year/name conventions and seasonal dates. The wheel uses separate radial lanes to distinguish nearby bodies; radius is not astronomical distance.

Phase three expands the archive to 33 entries (new historical entries link museum/university references), adds a 24-character rune gallery with clearly modern prompts and four rotatable geometry constructions, and computes lunar quarter and global eclipse peak events. No new private data persistence, no local eclipse visibility forecasts. Detailed individual artwork and member study circles remain future work. Authenticated task board synchronization and production deployment remain unverified.

Phase four: 16 deity profiles with linked associations, twelve sign and house reference topics, seven planetary metals, four selected alchemical color-stage reflections, and 42 original SVG emblems (22 Major Arcana, four suit emblems and sixteen deity emblems). Minor cards share suit art with rank labels, not 56 distinct illustrations. Source links are historical references, not evidence of predictive efficacy. PWA caches the new artwork. Artwork Vault import, authenticated task board updates, community study circles and production verification are outstanding.

Phase five adds 56 unique pip/court SVGs, a twelve-chamber symbolic navigation constellation, private on-device synastry with selectable 2/4/6-degree aspect orbs and a 98-item Creator Foundry art manifest. Existing suit emblems and deity images are retained. All 78 tarot cards now have distinct vector assets, not painted scenes. Source assets remain under the existing Creations Vault history guard. Live task-board writes and actual deployment still require verification.

Phase six adds ten guided Egyptian/Hermetic studies, a 24-slot planetary-hours calculator using actual sunrise/sunset and the stated UTC weekday convention, four named Madhouse study circles with an idempotent category migration, and a direct Miss Chaos entry. No specialized AI retrieval is claimed. The task-board migration seeds five evidence-based records when applied; production D1 execution is not implied. Source and browser validation remain separate.
