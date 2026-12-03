# QT art rollout


## December 1 — Universal renderer rollout / first premium art replacements
Tasks #159/#158/#85/#86/#89/#156/#207: centralized local asset validation across Sanctuary, profiles, rooms and trials, removed direct stretched-sprite branches in Trials and Cinder Catch, arena consumes shared current pet records without another API call. Trouble and Skunk Riot now use original generated transparent QT art at four responsive sizes; checksummed blobs committed, server species records and Creator Foundry synchronized. Trouble's masked raccoon identity matches authoritative gameplay record; conflicting imp art retained only as legacy archive. Original masters stored in personal Library /Knightfall/QT Trouble and /Knightfall/QT Skunk Riot. Existing ownership untouched. 1024 variants are upscaled from sheet crops; static premium art uses reaction motion until bespoke poses and gear fit are authored. Butters and Crush first drafts rejected as identity-inaccurate. Two new species art replacements only; all remaining art/expressions/anchor calibration/production visual QA remain open. No new D1 usage. Renderer harness 12 checks passed; first rollout API deployment and Pages preflight passed; older SVG-only assertions failed and updated for actual transparent WebP validation; final CI pending. No unrelated task closed.

## Assets
- Trouble 128: b81d7b6f0acd460d1fa28b25d6f746752c0e741f
- Trouble 256: 3f8153dc42c79d0d509970aa0b8ef82d88ff18db
- Trouble 512: 13def1af82c76beba91458e400b916627149856e
- Trouble 1024: 0b8cd90b738bd4fd6f4b1d464b43e2d404f4f565

Skunk Riot asset commit ee50b759; first-party premium folder. Source art archived in Library. Legacy vectors retained for compatibility and rollback, not active base artwork for the two upgraded pets.


## December 1 — QT universal image lifecycle and roster gap audit
- Tasks #159/#85/#89/#156/#158: Sanctuary cards, public profiles, room images and Trials portrait now share the renderer image setter with context-specific responsive sizing, stage-preserving local source validation, cache revisions and same-source reaction protection. Repeated room drag redraws no longer replace unchanged sources; replacing or clearing a sprite cancels pending reaction restoration. No ownership, economy or D1 changes.
- Current QT catalog: 40 identities, 34 adoption species, six preview identities. Three adoption species have premium base artwork (Trouble, Skunk Riot, Pumpkin Bandit); 31 still have legacy vector base artwork. Hollow Harvest has four premium forms; Trouble and Skunk Riot reuse their current art across growth stages. All other original artwork, custom expressions, distinct growth forms and gear calibration remain open. No new artwork claimed in this runtime pass. CI and device verification pending.


## December 1 — Storybook reaction refresh
21 vector reactions committed for the seven storybook pets (`13e38a2`, `978415d6`); runtime, Character Lab, manifest and cache revisions synchronized in `16cd8432`. Five new blink geometries; two nods; hop and wiggle motion for all seven. Reduced-motion mode retains current master. Mascot Sanctuary Integration Tests, Mascot Art Integrity, Neon Nuisances validation and Pages Preflight passed on `978415d6`. Devil Tools SVG Quality failed its outdated idle-only Lydibug expectation; corrected in `b994d1f5`. Final CI and browser visual QA remain pending. No new premium base art, ownership changes or task closures. Between the Flames repository roadmap updated; live dashboard state not verified.

## December 1 — Butters and Crush QT vector masters staged
Eight new transparent SVG masters (four distinct poses per species) added separately from legacy files; not yet active in the runtime. Preserve the concurrent Storybook reaction refresh. Final WebP sizes and visual review remain open.


## December 1 — Butters and Crush transparent QT vector pass
Tasks #159/#85/#89/#156: original transparent, scalable 512-viewBox vector masters and four authored poses per character, with identity-preserving details (Butters: cream ferret, lavender scarf, shy eyes; Crush: turtle, dark glasses, beaded dreads, pink squid, swallowtail board). Active API, manifest, Character Lab, Sanctuary, profile, rooms and game pose paths point at the new first-form art. Existing legacy files, including the concurrent Storybook reaction refresh, remain available as rollback assets. Transparent vectors use clean premium composition without being labeled raster. These are interim vector masters, not the final illustrated WebP package; 128/256/512/1024 exports, distinct growth forms, asset vault ingestion, individual visual and accessory fit QA, and live board sync remain open. No ownership or D1 changes. Full CI and browser QA pending. No tasks closed.


## December 1 — QT starter quartet artwork migration
Tasks #159/#85/#86/#89/#156: Vexwing, Gillrot, Nocturnib and Cryptglow receive 16 new transparent 512-viewBox vector assets (idle, blink, bounce, mischief), individual silhouettes and signature character features. Active species API, manifest, QT renderer and Character Lab mappings updated together. Existing legacy artwork is retained for compatibility. Shared growth artwork remains explicit; no new raster exports, distinct evolutions, gear calibration, ownership or database changes. CI and visual acceptance are pending; no tasks closed.


## December 1 — QT2D atlas integration
Gillrot and Nocturnib original transparent QT pose art now has two real 520x520 four-pose vector atlases and frame metadata registered in the existing QT2D game actor. Tests added for one-image source rectangle drawing; CI/browser visual QA pending. No ownership or database changes. #159/#85 remain open.


## December 1 — QT2D Sludgebyte, Riotpaws and Cinderfang
Three more original transparent 512-viewBox pet redraws, 12 distinct pose assets plus three new four-pose vector atlases and frame metadata registered in the existing QT2D actor. Updated active species API, manifest, Character Lab and renderer cache paths. Fixed stale Gillrot/Nocturnib test assertions to verify both active and rollback assets. No ownership or database changes. New art is interim vector work, not a final raster or device-approved art package; CI pending. #159/#85 remain open.


## December 1 — QT2D pumpkin, DJ, alien, coffin and cyclops batch
Hexgourd, Gravebyte, Statichex, Rattlepop and Thornriot: 20 authored transparent vector poses, five new four-pose game atlases and metadata; synchronized API, manifest, compositor and Character Lab. Madhouse Memory now loads base art from the shared catalog instead of stale bundled mascot copies; legacy files remain for fallback. Creator artwork gallery portrait links synchronized. No database or ownership changes. Interim SVG art only; final visual sign-off and CI pending. #159/#85 remain open.


## December 1 — QT2D elemental and feral character batch
Volt Imp, Crypt Koi, Casket Pup, Void Sprout and Gutterkit: 20 original transparent 512-viewBox vector poses, five actual atlas sheets and frame metadata registered with QT2D.actor. API, manifest, renderer, Character Lab and Creator gallery updated. No ownership or database changes. Interim vector art; final device visual acceptance and CI pending. #159/#85 remain open.


## December 1 — QT2D five formerly idle-only pets
Sootsnoot, Rumblefluff, Glittergob, Craggle and Prismare now have original 512-viewBox transparent chibi vector art and four distinct poses each, plus actual QT2D atlases. Updated API, manifest, compositor, gallery and Character Lab. Original one-pose art archived. No ownership or database changes. Interim art; CI and device QA pending. #159/#85 remain open.


## December 1 — QT2D complete adoption roster base artwork and earned evolution art
Minion Mouse, Mini Villain, The Eddie, Chunky Monkey, Boo Thang, Lydibug and Boogie received 28 original transparent base pose SVGs. The five existing server-earned Starborn forms also received 20 distinct QT2D pose assets with character-specific extra layers and their own atlases. Family identities, Boogie tagline, three tails, companion metadata, rarity, unlock levels and owner records retained. All 31 non-premium adoption species now use new QT vector base artwork; the existing three premium species retain their raster masters. No database changes. Original legacy storybook and evolved art retained. Interim SVG visual design and distinct intermediate growth forms, premium expression packs, gear calibration, preview-only identities and browser/device acceptance remain open. No task closure.

Vexwing and Cryptglow QT2D atlas sheets and frame metadata committed; Character Lab now packs each form's own declared poses (including earned evolutions), never substitute the baby form. CI pending.


## December 1 — full QT2D adoption base roster atlas coverage
All 34 adoption species now use QT-compatible first-form artwork (31 new transparent vector sets and 3 existing premium raster sets). All 31 vector base sets and five new earned evolution sets have actual four-pose QT2D game atlases and frame metadata; added full-roster regression guard. Four missing early atlases for Vexwing, Cryptglow, Butters and Crush are now committed. Creator Character Lab exports per-form declared poses. Remaining work: distinct intermediate stages, bespoke premium raster reactions, preview-only art, individually calibrated gear, production/device acceptance and CI. No ownership/economy changes; #159/#85 remain open.


## December 1 — QT2D all 40 catalog identities base art coverage
Six previously static art-preview identities (Havoc, Rascal, Foxfire, Rosie Gills, Mayhem and Riot) receive 24 original transparent pose SVGs and six four-pose atlases. Availability remains preview-only; no new adoption, unlock or owner records. All 40 catalog identities now use QT-compatible base artwork: 37 vector sets (31 adoption + six previews), and three existing premium raster adoption sets. All 37 vector base sets and five earned evolved sets have actual atlas-backed QT2D paths. Character Lab and gallery synchronized; prior artwork archived. Intermediate growth forms, premium bespoke expressions, calibrated gear and device-level visual acceptance still open; no task closed.


## December 1 — Boogie QT2D growth art
#159/#85/#210/#211: Static Heart and Eclipse Encore growth-specific artwork (eight transparent pose SVGs, two atlas sheets plus metadata) now selected by earned stage, not by client state. Original body and three tails retained with new costume/emblem layers. Commit f3d95bf9; server, renderer, manifest and Character Lab mappings read back. CI and device visual acceptance pending; no ownership changes or task closure.


## December 1 — Chunky Monkey QT2D growth art
#159/#85/#89/#156: Canopy Cruiser and Jungle Heart growth-specific costume layers with eight transparent pose SVGs and two actual atlases. Commit 006b9907. Server-owned stage, Character Lab, manifest and game actor synchronized. Existing base artwork, unlock thresholds and ownership unchanged. Added stage regression and refreshed runtime cache revisions. CI/device visual acceptance pending; remaining shared growth forms and premium expression packs open.


## December 2 — QT2D five Starborn lineages' intermediate growth art
#159/#85/#210/#211: Tinker Mouse, Cape Cadet, Night Guard, Moonheart and Lanternbug receive distinct signature outfits, 20 transparent pose SVGs and five actual atlas sheets with metadata. Existing base silhouettes and final earned Starborn artwork retained. Server-owned intermediate selection, Character Lab and game actor synchronized. No ownership or unlock changes. Interim layered art, device sign-off and remaining growth forms still open.


## December 2 — QT2D Butters, Crush, Moxie and Bloop earned growth
#159/#85/#210/#211: Cozy Scout/Hearthkeeper, Reef Rider/Tidebreaker Crush, Moonwing/Astral Vexwing and Miregill/Abyssal Gillrot have distinct authored costume/signature layers, 32 transparent pose files and eight actual atlas sheets plus frame metadata. Server selection, Character Lab and game actors synchronized. Existing silhouettes and ownership retained. Interim layered art; visual/device QA and remaining forms stay open.

## December 3 — Distinct earned artwork for every remaining shared form
Replaced all 44 remaining shared-art entries across 22 adopted lineages. Twenty vector families get authored silhouette layers and new stage-specific regalia based on their existing pose masters. Trouble and Skunk Riot keep their premium illustrated bodies with original stage-specific accessories and movement frames. Their premium facial expressions are not separate redraws. Each form has four individual pose assets and a single four-frame QT2D atlas; the premium atlases embed the body once. Catalog, Character Lab, public and owner API responses, and the room/game renderer resolve the same earned form. Base art, unlock rules, gear calibration, ownership and storage were not changed. Rebuild via `python3 scripts/build-qt-earned-growth.py` with ImageMagick installed. Re-render production/device samples before marking the broader artwork overhaul closed.

## December 3 — first-form premium gear fit pilot
Trouble now has a hand-fit Scrap Crown and Midnight Witch Hat; Skunk Riot has a hand-fit Scrap Crown and Cyber Visor. The original inventory SVGs still serve other species and forms. Four square transparent fit layers share the body’s aspect ratio, so a narrow viewport doesn’t distort the gear. The Character Lab starts from the published anchors but still exports separate drafts. The room art and outfits now share the same frame and move once together, including blink and reduced-motion handling. Ownership, gear unlocks and evolution assets are unchanged. This is a four-fit pilot; other gear, growth-stage outfits and physical device acceptance remain open.
