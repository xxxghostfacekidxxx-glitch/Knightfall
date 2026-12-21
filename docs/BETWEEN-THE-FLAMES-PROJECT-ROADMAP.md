# Between the Flames — project roadmap and continuation register
Updated 2026-11-27. Start here for both project collaborators and their assistants.

> **Current role and access policy (2026-12-21):** Lord Vader is the sole GOD-mode authority. Inquisitor is the current delegated rank and retains its full permission set, including Theme Crew editing, publishing, rollback, delegated development review, and approved project workflows. Inquisitor requires both the accepted partner record and active Administrator status. Members may select available themes and customize only their own profile. The live account check found one active GOD account and no active Inquisitor; the former partner account remains a standard Member with delegated access suspended. Its accepted partnership record is retained for history and grants no Inquisitor/shared-handoff powers while the account is a Member. GitHub access is verified as write on the Knightfall repository for Samantha's identified account; Cloudflare developer access has been re-invited with Pages Admin, Workers Editor, D1 Admin and Workers KV Storage Admin and is pending acceptance; private ChatGPT bridge access remains unavailable while her Knightfall account is a Member and has no active bridge keys. Do not promote her to Inquisitor or grant additional repositories without Lord Vader's explicit approval. Retired role labels are historical only and grant no permissions.

**Current work order and brainstorming index:** [Between the Flames execution outline](BETWEEN-THE-FLAMES-EXECUTION.md). Live task cards remain authoritative; use at most three actionable IDs at a time.

**Canonical live assignments:** https://ash-fall.com/ai-handoff.html (accepted accounts only). This is the project directory and phase history, not a competing task board. Search by permanent ID or workstream, not a card's temporary display position. The production D1 read-back after reconciliation was 199 active tasks: 7 done, 82 in progress, 110 to do. This is a dated snapshot, not a live counter. No feature acceptance was inferred from documentation.

## Work order and gates
P0: Restore performance, navigation, role isolation and messaging reliability; verify live collaboration. P1: Finish and verify committed realm expansions, themes, arcade and creator tools. P2: new features, commerce and growth once their dependencies are satisfied. Priorities here are recommended sequencing, not reassignment or a change to existing task priorities.
Every project follows: inspect current source and live tasks → recover previous scope → implement → targeted regression checks → main commit → CI → deployed revision → signed-in/device acceptance → close. Projects can have additional domain phases below. A phase marked source-present is not necessarily shipped. Use existing tasks, preserve history and cross-reference related work rather than copying it.

## Project index and phases
### 1. Platform stability, theme architecture and permissions
Tasks #6–7, #11–13, #15–23, #26, #43–46, #139, #183, #185, #191, #198, #200, #230.
- Prior reported Phase III: navigation/performance, ticker and dropdown separation, mobile hiding, PWA/cache/startup. Phase V: restore swappable independent realm themes and global control; 14 presets reported. Phase VI: consolidate CSS, recover deployment. Earlier phase labels not recovered; do not invent them. Previous reported measurements/CI require independent confirmation.
- Current: measure cold/warm load, long tasks and network; verify ticker never clips dropdowns, mobile sticky header, no inaccessible controls. Test signed-out, member, creator, moderator, admin, Inquisitor and Lord Vader with server denial as well as UI concealment. Owner-only mailbox and secrets never available to partner/admin.
- Next: actual device/browser checks and verified deployment; fix owning CSS rather than piling on overrides. Separate site, Madhouse, Arcade, Chaosphere and Admin scopes; preserve theme assets, choices and inheritance.

### 2. Chaosphere and asynchronous games
Tasks #34, #35, #37–42 (existing IDs only), #179; #72–76 for cards/turn games; #24, #28 for social safety.
- Phase 1 recover baseline inbox/history/recipient isolation; phase 2 rebuild responsive composer, avatar bubbles, replies, photo attachments, emoji design and dock; phase 3 notification/read-state, multiplayer turn delivery and reliability; phase 4 signed-in two-account and real-device acceptance. This phase grouping is reconstructed from requests, not a claim that every milestone is implemented.
- Current: prior source/test evidence on composer and history; verify floating messenger and Miss Chaos collisions, long history, switching races, photos, pushes and emoji quality. Never reopen completed black-screen overlay fix without regression evidence.
- Cards Against Chaos: one to four humans with AI fill, four seats, async turns, expansion entitlements, hidden hands, versioned actions. Verify private data and fair scoring.

### 3. Miss Chaos / Chaos Collective
Tasks #93–96, #99–101, #168–169, #171, #229; collaboration #147–151, #201, #231.
- Phase 1 account-private chat, memo and memory; phase 2 site routing and source-aware tools, builder permissions, distinct portraits/themes; phase 3 approved agent research, review, budgets and public directory; phase 4 real-account and mobile acceptance.
- Current: Chaos Collective is a hub, not another model or database. Preserve private workspaces and owner-only controls. Check tools and route permissions, not only visible buttons; no autonomous publishing without approval.
- Next: verify existing hub/bot filters and role-controlled creator builder; repair floating UI and test private memory isolation. Guide: [Miss Chaos field guide](MISS-CHAOS-LORD-VADER-INQUISITOR-FIELD-GUIDE.md).

- December 2, 2026: independent inference resilience source now includes separately pinned first-party primary/standby routing, deterministic recovery and explicit bundled Core 005 reserve, plus a shared CPU serving implementation for Core 008/009. Track under existing Miss Chaos independent-model workstream; no duplicate task. JavaScript regression job for both commits succeeded; targeted Python serving CI and private service provisioning remain pending. General-purpose model quality gate remains open. See [independent core](MISS-CHAOS-INDEPENDENT-CORE.md).

- December 2 continuation: prior private serving and Miss Chaos CI passed; API deploy workflow succeeded. Added content-addressed checkpoint backup/restore and Core 010 candidate trainer (12 blocks, 1,024 context); new tests pending, no checkpoint recovery or training claim. Existing independent-model workstream remains open.

- Miss Chaos now has a dedicated [eight-wave project outline and granular task register](MISS-CHAOS-PROJECT-WAVES.md), with 32 individual child tasks. Existing parent task evidence is preserved; use stable MC-W identifiers and live D1 numerical IDs.

### 4. Celestial Sanctum
Tasks #216–220. Source: [Realm hubs and six expansion batches](KNIGHTFALL-REALM-HUBS.md).
- I: Observatory, date numerology, Major Arcana, study archive and existing Moonology/journal/shadow work destinations.
- II: 78-card deck, five-card spreads, zodiac wheel, UTC natal/transit comparison, personal year/name numerology, equinox/solstice.
- III: 33-entry archive, 24 runes, four geometry constructions, lunar quarters/global eclipse peaks.
- IV: 16 deity profiles, signs/houses, seven planetary metals, alchemy reflections, 42 SVG emblems.
- V: 56 unique pip/court assets, twelve-chamber navigation constellation, synastry, 98-asset manifest.
- VI: ten guided Egyptian/Hermetic lessons (Library of Mysteries), planetary hours (Clock of the Seven), four moderated study circles (Circle of Seekers), direct Miss Chaos entry.
- Current: six source-documented phases; five live tasks already existed, now have explicit acceptance steps. Next #220 specialized AI study context; #217 citation/art vault review; #218 verify D1 forum categories; #219 verify CI, actual deployment and mobile. Keep private inputs local and distinguish symbolic interpretations from astronomy; no fabricated natal houses or local eclipse predictions.

### 5. Force Realms — Jedi Temple and Order of the Sith
Tasks #193, #221–223. [Detailed register](FORCE-REALMS-TASK-REGISTER.md).
- 1 archive, Council/Holocron, 60 draft readings, eight master profiles and 36 research leads.
- 2 original manuscripts, canon/Legends timeline and encyclopedia; source label and primary-reference review.
- 3 daily practices, training plans, Academy assessment mapping, account-private journal.
- 4 living charters, voluntary vows, traditions and ceremony hall; authorized rank/mentorship workflows remain to implement/verify.
- 5 CI, deployment, mobile art/theme and signed-in acceptance.
- Current: source register includes readers and original content, production/browser verification incomplete. Existing #193 retained for curriculum/forum work; #221 archive and #222 practice/governance and #223 release now separate. Both orders must remain distinct, no coercive membership requirements. Do not link Sanctuary as a subrealm.

### 6. Sanctuary — The Eternal Archives
Tasks #224–225, related forum content #174. [Detailed register](SANCTUARY-TASK-REGISTER.md).
- 1 standalone entrance/navigation and scoped identity; 2 searchable fictional religious mythology, theology, bestiary, geography, chronology and lore; 3 check primary sources, novels, campaign outcomes and cross-links; 4 release and mobile acceptance.
- Current: archive/reader and several editorial draft batches in source; citations and actual release remain unverified. Do not create academies, ranks or mentor fleet. Approved tagline: Heaven promises salvation. Hell promises power. Sanctuary bears the consequences.

### 7. Chaos Cartridge and game families
Tasks #1, #48–76, #176–178, #188, #226–227 (use actual existing rows).
- Phase 1 consolidate catalog, remove duplicates and preserve old work; phase 2 playable original mechanics and art; phase 3 persistence, scores and network turns; phase 4 fullscreen/touch and release acceptance.
- Cosmic Ascension #226: original asteroid to galactic nucleus, absorption, satellite capture, hazards and reciprocal gravity source migration. Next catalog, growth testing, orbital systems and visuals; never assert deployed without proof.
- Neon Surge #227: dash, chains, Overdrive, bosses, hazards and collision math documented. Prior Shattershot identity is unconfirmed; reconcile catalog/identity before renaming or creating another cabinet. Test bosses at waves 5/10/15 and weapon milestones 40/80/120/160.
- Archived #177 was consolidated into #57 Imp Inferno, #58 Hex & Whisk, #59 City of Cinders and #82–84 Cinderwild; inherited requirements are retained in those tasks. Other cabinets have their own IDs. #1 black-screen overlay resolved per owner; #48 remains for independent cases, not duplication.

### 8. Creature Sanctuary, Misfit avatars and creature RPGs
Tasks #77–92, #156–160, #202, #206–207, #210–211 (existing IDs only).
- 1 inventory pets and stable IDs; 2 original art, adoption and earned evolutions; 3 care, reactions and avatar articulation; 4 fair opt-in arena and server-owned RPG combat; 5 acceptance on devices.
- Four equal legendary companions: Boogie (black fox ears/three tails, tagline “Too legendary for ordinary.”) + Specter (white wolf, pink/green); Minion Mouse (red fox ears/three tails) + Bubblemaw (pink axolotl); Mini Villain + Nox (black dragon); The Eddie + Ruckus (original whirlwind beast). Companions are theme illustration partners, not combat mounts. #210 duo theme integration; #211 gallery and care acceptance; #206 Boogie adoption/animation.
- Preserve the Midnight & Mayhem and Tiny Tyrants themes and existing assets. Verify all account entitlements through approved test accounts; do not publish real family data. Arena #207 separate. RPG #77–84 has staged multiplayer/server-authoritative gates.

### 9. Creator Foundry, artwork, Open Source Arsenal and Theme Crew
Tasks #102–118, #161–164, #166, #196–197, #200, #209.
- 1 inspect existing tool and asset catalog; 2 create or refine original SVG, sprites, maps and patterns; 3 validate/export, provenance, accessible preview; 4 authorized publishing and swappable themes; 5 device/release QA.
- Current: Pixel Studio, Atlas Packer and Tilemap Forge available in source, asset inventory and recovered art remain ongoing. Use original assets, retain originals and licenses. Do not claim artwork from a chat is imported without path/hash and Vault registration. Keep theme engine global/per-realm controls; theme previews do not publish.
- First collaborator work: small private sprite/asset, export, inspect metadata, record exact tool and test results. No secrets or production writes required.

### 10. Madhouse / social / Serrated Signal
Tasks #24–33, #167, #170, #173–175, #184, #189, #193, #205, #228.
- 1 hierarchy and news-first discovery; 2 source-backed drafts and moderated agent queue; 3 profile, albums, community onboarding and safety; 4 verified publishing and participation.
- Serrated Signal #228: hub and original tap-tempo/metronome first; next link/no-autoplay/mobile verification; then band profiles/release discovery; licensed uploads and streaming only after rights/moderation review. Keep music autoposting excluded from agent seeding.
- Verify public versus private data, report/block/mute and attribution; no duplicate forum or bot directories.

### 11. Commerce and legal launch
Tasks #119–130, #146, #182, #212–215.
- 1 Iowa sole proprietor/trade name, appropriate tax setup; 2 live merchant identity/bank and isolated Stripe credentials; 3 server-priced checkout, signed idempotent webhook, entitlements, billing portals; 4 tax reconciliation, refunds, policies and sandbox/live acceptance; 5 storefronts, supplier and Connect prototypes, metrics.
- Proposed pricing (not approved production catalog): free standard; VIP $4.99/month or $39.99/year; card skins $1–1.99; additional slots, pets, themes, expansions TBD; support custom amount. Do not activate payments, file registrations, spend or sign agreements without owner approval and verified prerequisites.

### 12. Sanctum of Inferno and creative world
Tasks #142–144, #186–187, #203.
- 1 preserve existing codex, oath, commandments, ranks, symbols and memorial art; 2 editorial review and original visual identity; 3 separate optional realm and authorized publishing; 4 release acceptance. Keep independent from fictional Sanctuary and Force Realms.
- #143 manuscripts/symbolism; archived #186 preservation scope moved into #143 and #142 (with #90 pet art reference); #142 separate memorial acceptance. Keep the existing branding direction: “We control chaos”; homepage tagline “The world is a beautiful disaster.”

### 13. Email, mobile, operations and collaboration
Tasks #134–140, #147–152, #181, #198, #201, #231.
- Recovery sender #136 implementation is complete and archived from the active board. Ronnie may independently spot-check controlled receipt, expiration, one-time use and session revocation. #181 owner-only mailbox, newsletters and unsubscribe remain separate; verified sending does not establish receiving.
- Mobile OAuth, PWA, Google Play policy/account deletion, queue, backup and free-tier monitoring: inspect evidence and real release before closing.
- Collaboration: separate accounts, accepted invitation, private Action keys only if supported, snapshot before each batch, version-aware write, read-back and note. No shared ChatGPT memory assumption.

## Consolidation rules and source links
Read [historical alias register](backlog-consolidation-2026-11-24.md) before using old IDs. Never renumber or permanently delete existing records. Keep work that requires independent acceptance separate; cross-link umbrellas. Archived #177 and #186 are retained as aliases; #210 is theme artwork (not battle mechanics), #211 is gallery/device acceptance. #148 remains open for historical gaps. New records #221–231 were inserted after checking existing titles, and existing #193 was moved to Force Realms, #143/#186 to Sanctum of Inferno, #147 to AI Collaboration. #177 and #186 were soft-archived after transferring their requirements; other statuses preserved. Live handoff note #6 links this roadmap and the collaborator guide.
Use [Start Here](SAMANTHA-KNIGHTFALL-START-HERE.md) for assistant onboarding. Before any project batch, open the live record, read its current version, source, blocker, and concrete next step. After each batch, save actual evidence, next step, and blocker to the same record and post one shared handoff note. If tools are unavailable, supply a clearly labeled copyable update for the authorized collaborator; never claim it was saved.


## Inquisitor development apprenticeship — November 27
Start with the [mentoring and system-navigation manual](INQUISITOR-DEVELOPMENT-APPRENTICESHIP.md) and [complete repository path index](KNIGHTFALL-REPOSITORY-TREE.md). Her GPT is expected to lead authorized practical development, explain system dependencies and teach through real changes, tests and commits. The manual includes a progressive contribution path and precise navigation. Use current live tasks and actual permissions; these guides are not access grants.


## Assigned starting workstream — November 27
Lord Vader has designated Celestial Sanctum as Samantha and her GPT's first development project. Follow the [Celestial Sanctum assignment and first coding task](CELESTIAL-SANCTUM-INQUISITOR-START.md), starting with #217's verified source-metadata gap, then #216–220. This supersedes generic example starter tasks; coordinate overlapping changes with the other development assistant. No role/access changes or completion claims are implied.


### 14. The Veil — Kemet and occult reference collections
[Dedicated project register](THE-VEIL-PROJECT-REGISTER.md). Kemet: 371 civilization and 264 mythology records, five room pages and Theban studio source-present; new phases for evidence review, chronology, science, language, archaeology and religion. Grimoire: #232–235, 117 searchable records, seven seal previews, with proposed pentacle/Enochian/reader/assistant expansions. World mythologies, world religions, esoteric movements and witchcraft/mysticism are planned collections. Use current live records for IDs and status. Timestamp display uses permanent note IDs, America/Chicago and canonical UTC; original history remains intact.


### 15. Philosophy
[Project register](PHILOSOPHY-AND-LANGUAGES-REGISTER.md). Independent philosopher archive and Nietzsche-first extended collection: 25 introductions, 18 Nietzsche concepts and 11 works. Expand textual commentary, author dossiers, schools, comparative arguments and acceptance.

### 16. Languages and Sound Studio
[Project register](PHILOSOPHY-AND-LANGUAGES-REGISTER.md). Independent language hub, 24-sign Egyptian laboratory, keyboard, recognition practice, historical script guides and six modern speech samples. Expand script/grammar, documented pronunciation, audio and language modules. Cross-reference Kemet #238 without duplicating implementation. Production acceptance remains open.


### Miss Chaos — urgent experience recovery (November 27)
[Dedicated experience roadmap](MISS-CHAOS-EXPERIENCE-ROADMAP.md). Existing #45/#93/#94/#95/#169: chat-first layout, rounded portrait-led replies, mobile history, disclosure-based tools/privacy, Bubblegum Havoc, warmer adaptive voice, character art/expressions and actual audience acceptance. Source implementation and checks recorded; release and feedback remain open. Philosophy #250–253, Languages #254–258, Kemet #236–242 and The Veil #232–235/#243–248 retain their respective registers and roadmap.


### Miss Chaos — The 66 dedicated research corps
[Project register](MISS-CHAOS-66-RESEARCH-CORPS.md). Six divisions, 66 new research identities, retiring the previous shared-fleet research assignments. Public source discovery, verified evidence retrieval, peer ledger, tool evaluation queue, original model training. Preserve original 32 duties. Candidate training and deployment gates remain independent.

## November 27 — Alien Eyes and native model verification
- Alien Eyes public project inspector: source committed and direct fixture checks passed; browser and deployment verification pending. See [implementation](ALIEN-EYES-PUBLIC-PROJECT-INSPECTOR.md).
- Miss Chaos experiment 003: conditioning audit reproduced from checkpoint; regression suite and independent CI job committed. Model remains research-only; quality insufficient for production. See [model record](MISS-CHAOS-ORIGINAL-MODEL.md).
- Six-character collective: current label unchanged pending name selection; prior expanded cast preserved. Live Between the Flames records not synchronized from this source-only session.

## November 27 — Fractured Mind and tool quarantine
- Fractured Mind: owner-selected name committed in console and archive response.
- Alien Eyes: moved to verified Lord Vader-only Worker execution, owner decision state and review UI. Ten direct mocked authorization/state checks passed. Public/Inquisitor release requires separately verified access adapter; scrapping disables execution. Live Worker/Pages and CI verification pending.
- Candidate review currently contains Alien Eyes only. Existing previously public tools remain unchanged. Live task board not synchronized.

## November 27 — executable compiler and code interpretation
- Iron Crucible: real WebAssembly emitter, no-import execution, VM comparison and binary export. Six native emitter fixtures passed on Node 22.16.0; full integration and deployment pending.
- Miss Chaos existing code inspection: structural AST summaries, functions/classes/loops/branches/import/export counts, async signatures, regression fixtures committed; dependency-backed tests pending CI.
- Lord Vader tool quarantine: six individually reviewable source candidates (Tree-sitter, Pyright, Tokenizers, llama.cpp, LM Evaluation Harness, Wasmtime). No installation or publication. Alien Eyes remains software-project inspection, not personal account correlation.
- Research roster cadence remains three assignments per hour (72/day maximum attempted, 22 hours per rotation); live successful run rate and neural quality not verified. No live task board write.

## November 28 — Lord Vader-only authorization and Order 66 activation
- All seven registered tools authorized for Lord Vader only; prior distribution intents normalize to Lord Vader, and explicitly scrapped tools remain disabled. Six upstream readiness checks and owner-only per-agent evidence ledger implemented; six external engines still require installation and runtime integration.
- Dedicated collector activation migration, peer sharing independent of successful network collection, daily synthetic training cadence. Global master pause retained. Live migration, authenticated runtime, actual learning counts and CI remain pending. See [implementation record](LORD-VADER-ORDER66-2026-11-28.md).

## November 28 — Order 66 live bootstrap and continuation
- D1 confirmed 462 manual-curation delivery receipts (7 concepts for each of 66 agents); do not count as independent discoveries or comprehension. Teacher attribution remains original evidence source.
- Continued 175-parameter format model from checkpoint 001 for 35,640 training steps; held-out 500-row synthetic loss 0.292457 to 0.105292, accuracy remained 100%. Checkpoint 002 integrated into owner-only advisory classification endpoint and console; general chat weights unchanged. Daily candidate continuation uses distinct run seeds and cached prior checkpoint, regression-gated, not automatically deployed.

- Six pinned external engines now have isolated GitHub Actions installation and execution acceptance jobs (fixed synthetic fixtures only). Native Linux runner success is not production Worker integration. Random GGUF fixture is Apache-2.0 and checksum-pinned; no model output promoted. No private site data or deployment credentials are passed into these jobs.

- Private owner Miss Chaos can retrieve reviewed Order 66 evidence automatically on relevant coding prompts and run the trained classifier on explicit format requests; the owner learning ledger exposes each agent's actual curriculum. These local retrieval paths do not send private chat data to research sources. Deployment and live owner acceptance pending.

- Alien Eyes full software report adds languages, license file declaration, latest release, manifest inventory, source links, partial failure status, scheduled owner-only six-project catalog, and explicit private Miss Chaos commands. External engine acceptance now repeats weekly. Actual authenticated browser acceptance and successful autonomous collection remain to be verified.

- Six live project catalog reports bootstrapped from GitHub metadata, explicitly marked manual and partial. Owner coding questions automatically retrieve relevant catalog evidence. Independent hourly GitHub Actions research fallback reuses existing bounded D1 collector and retries failed current-hour claims once, preserving original error provenance. Runtime credential acceptance and autonomous successful discovery remain pending.

- Direct D1 fallback credentials returned HTTP 403. Replaced with exact-repository/workflow/main-branch GitHub OIDC, fixed current-slot public discovery results, canonical source validation, replay reservation, pause enforcement and one retry per failed claim. No runner database credential or arbitrary SQL access. Production OIDC acceptance pending.

- Restored dedicated Alien Eyes software workspace with owner verification, readable metadata, catalog cards, report export and direct Lord Vader link. Research fallback first deployed upload returned HTTP 401; added boolean-only runner OIDC diagnostics. Do not claim automatic collection successful before production readback.

- All six native engine acceptance jobs confirmed successful at run 46112183898, including the corrected llama.cpp headless build and fixture inference. This confirms isolated runner execution, not production callable integration.

- Confirmed first autonomous Order 66 research upload run 46112608482: 3 complete, 0 failed, 9 pending public software metadata records; 462 manual-curation lesson receipts unchanged. Added original local next-token model checkpoint 001 and owner-only inference panel, with daily candidate training and loss regression gate. Model and UI deployment pending verification; not general conversational replacement.

- Autonomous run returned nine records across three agents, but production found counts establish three unique new records (six prior manual-curation entries were already present; do not count as autonomous). Added bounded 66-roster metadata reference fanout, excluding source agent, preserving pending/rejected distinction, pause and idempotency. No automatic package execution or neural training on unreviewed metadata.

- Order 66 research throughput: retain 3 assignments/hour, 66 identities and bounded source calls. Replaced six repeated division queries with 66 distinct technical specialist queries plus alternate curriculum rotation. Uploads report actual unique vs returned/duplicate records; runner query validated when provided. Source acceptance and full-cycle uniqueness tests added. No increase in external request budget.

- Specialist model v2: six distinct original curricula, 72 authored training sentences, 12 validation and six additional evaluation sentences. Expanded vocabulary while preserving original weight blocks; six groups of eleven simulated clients use 75% specialty and 25% common replay. Trained 42,240 steps; metrics recorded in checkpoint. Daily continued candidates with two loss gates, no automatic production promotion.

- Specialist 002 owner inference selection added alongside Local 001 (existing default API retained for compatibility; UI defaults to experimental specialist). No primary chat replacement, external inference or automatic promotion. Validation 104 tokens, loss 4.37017→3.91440, secondary 46 tokens loss 4.23814→3.74779; unknown targets present and accuracy modest. Tests and deployment pending.

- Research efficiency: authenticated read-only preflight skips paused, already accepted and fully completed Worker slots before public-source requests. Removed pre-deployment push trigger; successful API deployment, hourly schedule and manual dispatch retained. Existing write-side replay protection remains. No paid dependencies or added source budget.

- Original specialist trainer optimization: sequentially accumulate client weights into one Float64Array instead of holding 66 full model copies; typed numeric buffers and allocation-light softmax. All 66 client updates and existing summation order retained. Checkpoint format unchanged; numeric parity and workflow verification required. No paid compute.

- Original curriculum tutor: deterministic BM25-style retrieval over 72 authored lessons with evidence IDs and abstention for unsupported terms. Independent of external AI and third-party libraries. Explicit Lord Vader-only endpoint and console; no replacement of public chat, no account-scanning functions. Test/deployment pending.

- Context 003 original eight-position language model: 120 authored technical sentences, separate validation and one-time initial evaluation; transfer previous two-position weights, train 66 simulated clients, streaming aggregation. Candidate gate requires lower known-token loss and nondecreasing known-token accuracy. Initial test not used for daily selection. No external model or paid compute. Checkpoint and actual initial metrics in repository; serving remains unchanged.

- Context 003 added as explicit owner console checkpoint option, API default unchanged. Curriculum tutor expanded to 120 authored lessons and now requires every meaningful query term to occur in the same retrieved lesson. No primary chat replacement; tests and deployment pending.

- Endless Chaos: preserve 66 identities and add 34 unique technical specialists, 100 total. New 5-minute two-agent slots (up to 576 assignments/day; rotation 250 minutes). GitHub fallback scheduled five minutes, no added paid services; Cloudflare catalog refresh remains hourly. Shared software broadcasts now store one row per reference rather than physical copies per learner; old receipts preserved. Historical hour column holds new five-minute IDs, disjoint from legacy hourly rows. Tutor database-index alias fixes strict matching regression. Deployment and live cadence pending.

- Shared reviewed corpus immediately accessible to all 100 identities and owner tutor (exact-title lookup, canonical attribution). Original curriculum preferred; unreviewed discoveries not treated as factual training data. Context trainer now supports 100 simulated clients with balanced six-division assignment and 48,000 steps per four-round continuation. Previous checkpoint untouched. Updated roster/API regression fixtures.

- Completed 100th-agent route compatibility and invalid identity regression fixtures; result metrics distinguish shared broadcast rows from historical physical receipts.

- First 100-client continuation actually executed 48,000 steps (run 46116189858). Last round known accuracy regressed 33.62%→32.76% despite loss improvement; prior retained. Trainer now retains best eligible intermediate round, preserving strict accuracy/loss requirements while avoiding discarded earlier improvements.


## November 28 — Messaging recovery and Order 66 continuation
- Main commits 0bc4aa1, 97b2b2b, 9c770f0, 92303b4, e141f08, 570b893, 7b8d3a4 and 1045eee: global theme publishing UI (sequential, not atomic), notification reply draft retention, keyed native reply retries, message-ID confirmation, socket handshake recovery, reduced background polling, attachment preview retention and incremental draft display. Source changes committed; physical Android shade reply, signed-in attachment and production acceptance still required.
- Main commits 20dc042, d632a47, e0b2d95 and af673af: 100 coding specialists, all four provider rotations verified over 200 slots; four approved peer evidence references per assignment with a single bounded, pause-guarded D1 insert. Research remains two assignments per five-minute slot; no claim of 100 concurrent bots or neural-weight updates.
- Main commit 2a9fd1e: seven additional native math instructions, pi/e constants, arity and finite-domain checks. Six VM execution and seven rejection fixtures passed in direct checks; native WebAssembly regression suite awaits CI.
- Deployment run 46119002899 failed on incomplete provider rotations; corrected in af673af. Authorization/ownership audit runs 46119002816 and 46119002890 could not run without authenticated audit credentials. Do not mark production verification complete until fresh deployment and account checks succeed. Trouble artwork remains open.

## Chaos Core attention candidate — November 28
- Actual independent 004 training: 6,000 Adam steps, 32-token attention context, 28,981 parameters, 152 training examples; selected step 5,000 by validation loss. Code, original corpus, checkpoint, sample failures, owner-only explicit selection, and regression tests recorded. Validation loss 4.139118; separate initial test accuracy 31.18%. Candidate is not production ready. Repository implementation ready for code verification; live model replacement and authenticated acceptance remain open. No paid compute or new dependencies.

## Chaos Core Recall 001 — evidence retrieval research
Original sparse hashed word/character/bigram softmax classifier trained with 44250 updates on 590 examples (including repeated features), 35910 parameters. 69 authored concepts, 207 aliases. Held-out alias test: neural top-1 45/69, accepted neural 44/69; hybrid exact-alias lookup 69/69, unsupported abstention 22/22. Exact aliases are curated, not unseen factual generalization. Prior exploratory ranker reached 42/69 accepted and failed the 70% floor. This hybrid explicitly reports neural agreement vs deterministic fallback; no neural-only promotion. Source lesson IDs and authored text returned, no external inference. Existing public chat and generative checkpoint defaults unchanged. Research references: https://arxiv.org/abs/2005.11401 and https://arxiv.org/abs/2109.01652 (architectural inspiration, no imported weights or claims of reproducing their results). CI and live deployment pending.

## Chaos Core engineering evidence and byte tokenizer — November 28
- 45 newly authored engineering/ML lessons added to the 69 existing concepts (114 concepts, 342 unique explicit aliases). Compiler, decompiler, WebAssembly, testing, concurrency, deployment, tokenization and verification topics. Independent council supports bounded comparison of two distinct concepts and lists of up to four definitions; only exact reviewed-in-code aliases compose evidence, unknown comparisons abstain, no neural synthesis claim. All 18 direct routing/abstention fixtures passed before commit.
- Trained a deterministic byte-pair tokenizer with 256 learned merges, vocabulary 512, on 228 authored text strings. Training corpus 9,013 UTF-8 bytes → 3,760 tokens. Seven lossless source, multilingual, whitespace and empty-string round trips passed directly. This tokenizer is a research artifact for future checkpoints; existing word-token models are not compatible and remain unchanged. Reproduce with `node scripts/train-chaos-core-byte-bpe.mjs /new/tokenizer.json`. No external weights, new paid compute, or production chat replacement. CI and authenticated live verification pending. Research background: https://aclanthology.org/D19-1410/ (learned semantic retrieval; not implemented SBERT), https://arxiv.org/abs/1508.07909 (subword BPE).

## Chaos Core 005 — original prompt-conditioned byte-pair checkpoint
Actual training run: 16,000 SGD updates from random seed 28006, width 32, 64-token prompt pooling, six positional autoregressive history tokens, 514 IDs including start/end markers, 132,130 parameters. 213 original training pairs including 29 JavaScript/Python/JSON examples, 13 validation pairs, 13 separate test pairs. Selected step 14,000 by validation loss (6.244888 to 4.822838; 15.13% token accuracy). Separate test loss 6.241792 to 4.656411; accuracy 20.55%. Tokenizer fixed from prior 114-concept corpus, so held-out concept text may have influenced token merges; it was excluded from neural weight training. Sample code and definitions are invalid or incoherent, no production promotion and no automatic execution. Original causal attention 004 remains separate; 005 uses a simpler pooled prompt/positional architecture, not a longer autoregressive attention window. Reproduce with `node scripts/train-chaos-core-005.mjs /new/checkpoint.json`. Explicit owner selection `generate chaos core 005: ...`; 003 remains default. All samples preserved, no third-party weights or new paid services. CI and live verification pending.

## Chaos Core scalar script synthesis — November 28
- Original bounded grammar of 171 scalar arithmetic candidates. Three to sixteen distinct two-integer examples, optional disjoint validation, JavaScript/Python emission, ambiguity probes and explicit no-match. All typed interpreter checks in two simulated 100-specialist peer rounds passed (1,200/1,200 cases, four ambiguous sets each round). Not live bot activity or neural weight training. CI adds native Node and isolated Python interpreter checks for fixed generated source; those CI checks have not yet run in this session.
- `synthesize scalar: {"language":"python","examples":[{"input":[0,0],"output":3},{"input":[1,5],"output":5},{"input":[-2,1],"output":-1}],"validation":[{"input":[10,7],"output":23}]}`. `build scalar script:` uses identical input and creates an owner-scoped expiring .py/.mjs attachment only if one candidate remains and at least one validation input was supplied. No arbitrary code execution, external model, or deployment. `scalar training status` runs the bounded simulated benchmark. Existing models remain unchanged; native CI and authenticated live download pending.

## Chaos Core text pipeline synthesis — November 28
- 15 original ASCII text operations, depth 1–3, exhaustive 3,166 candidate search at depth 3, independent validation, disambiguating probes. Two simulated 100-specialist rounds (0 and 52), each 500/500 held-out typed interpreter checks; 12 oracle families, five ambiguous and 79 probe-agreement sets per round. Probe agreement does not prove equivalence. Four-step lowercase/trim/whitespace-collapse/hyphen slug example failed within depth 3; preserved in evaluation. No live bot activity or neural weight updates.
- `synthesize text:` accepts JSON `{language,examples:[{input,output}],validation:[{input,output}],maxDepth}`. `build text script:` requires disjoint validation and a unique grammar match or explicitly supplied `operations` list that matches every example; returns owner-only expiring .py/.mjs artifact. ASCII input bound 256 characters chosen for matching cross-language behavior; Unicode not supported by this tool. `text training status` reports simulated benchmark. Native JavaScript/Python execution tests authored; live CI/download verification pending. No third-party inference or paid dependencies.

## Chaos Core control synthesis — November 28
- 438 original branch/loop candidates; two integer inputs -32..32, bounded loops, safe-integer overflow rejection, independent validation. 1200/1200 interpreter oracle checks passed across two simulated 100-specialist rounds. Multiple matching programs compared across the complete 4,225-point bounded domain when no disagreement is found; distinct counterexamples otherwise. Native runtime regression tests authored, not executed in this session. Commands: `synthesize control:`, `build control script:`, `control training status`. Owner artifact requires validation and explicit selection if ambiguous. No neural weight updates or live bot activity; existing compiler tools unchanged. CI and live deployment pending.

## Original numeric composition
Owner command `build composed script:` accepts explicit acyclic steps (add/sub/mul/min/max, references to inputs or earlier results), three training examples and disjoint validation. Up to 12 steps; bounded integers and overflow checks; JS/Python output. Direct interpreter checks passed for both languages and three rejection cases. Native execution regression added; CI/live pending. No neural training or autonomous composition claimed.

## Automatic composition discovery
`discover composed script:` searches up to three arithmetic operations from examples and separate validation. Reports shortest matching programs, ambiguity probes and no-match. Explicit `build composed script:` remains the download path. Four direct search fixtures passed 12 held-out interpreter checks. Search is bounded and probe agreement is not proof; no neural training. Native CI/live pending.

## Compiler-feedback curriculum and Chaos Core Program Selector 001
- Original typed repair engine mutates operation and operand references, traces failures, searches at most two edits/1,024 candidates, selects only a unique minimum-edit training match and gates on disjoint validation. 100/100 deliberate single-operation faults repaired and 400/400 held-out checks passed in direct execution; not arbitrary-source repair. Commands `repair composed script:` and `build repaired script:` (owner-scoped source attachment only on accepted repair).
- 240 verified lessons across 20 known arithmetic program families; 160 training, 40 validation, 40 test; 2,400 independent-oracle interpreter checks. Splits use different seeded example sets, but share program families, so this is not novel algorithm generalization. Actual neural selector training: 24,000 SGD updates, 23 derived numeric features, 48 hidden units, 20 outputs, 2,132 parameters; step 6,000 selected by validation loss. Held-out top-1 22/40 vs 1/40 untrained; top-3 36/40 vs 3/40; validation loss 2.99219 to 1.04347. Full 20-template deterministic verification accepted 40/40 held-out tasks, 160/160 separate cases, not neural accuracy. Original weights saved with reproducible trainer. Commands `plan numeric script:`, `build planned script:`, `program selector status`. No production model replacement or live agent activity. Native-runtime CI and authenticated deployment verification pending.

## Source compiler repair and cross-language translation
- New owner commands `repair numeric source:`, `build repaired source:`, `translate numeric source:`, `build translated source:`. Restricted JavaScript/Python numeric source; `language`, `source`, `fields`, 3–12 `examples` and 1–12 disjoint `validation` rows `{values,expected}`. Translation additionally requires `target`. Source repair tries a single conservative edit only after compile failure, validates unique candidate on separate cases, never runs submitted source. 60 Python repairs and 120 held-out cases passed using actual repository Python frontend, formula compiler and VM in a restricted test harness. JS frontend integration remains unverified locally (Acorn not installed). Translation emits from compiled opcodes, supports arithmetic, assignment, if/else and counted loops; names regenerated. Three fixtures: 528 native generated-JS checks in V8, 528 Python recompile/VM checks, 1,056 total. No arbitrary-language translation, arbitrary runtime equivalence or neural weight training. Native CI and deployment pending. Existing structured repair now marks truncated search layers incomplete rather than claiming uniqueness.


### 2026-11-29 platform stability repair evidence
- Miss Chaos renderer convergence, streaming popup, context query batching, offline navigation and parser dependency fixes: commits `44769433`, `b1e9b9ec`; production Pages and API deployment confirmed on `b1e9b9ec`; Miss Chaos Tests 4/4 successful. Scheduled Order 66 fallback passed. Keep device acceptance open.
- Mobile notifications, installer label, Foundry access/navigation, role fixtures, Stripe test and chart import repairs: `ede9a3a`. Stripe CI and Miss Chaos CI passed; API deployment and Pages preflight passed. Follow-up chart storage fixture and Chaosphere composer tests updated to current contracts. No payment flags enabled or role permissions changed.
- Site startup now shares initial verified identity lookup with floating Miss Chaos; fresh mode checks still apply. Server chat timings record only durations, not private content. Measure real first-delta and persistence times before closing performance tasks.
- Approved integration queue remains blocked by missing production migration `0151_chaos_dev_reviews.sql`; use dedicated reviewed migration process. Auth/ownership workflows require dedicated credentials. Keep affected tasks open until authenticated/device acceptance and complete CI readback.


### 2026-11-29 Order 100 production recovery
- Production database inspection: 100 specialist identities, 74 successful public research assignments across 54 specialists, 2,293 failed; 2,241 failures classified as fetch/runtime TypeError across npm, GitHub and GitLab. Local coding tables confirmed present (600 verified course records across 100 specialists; 9,505 verified peer exchanges across 100 learners/teachers). Distinguish local program synthesis from general model training. Public-source runner recovered 5/5 in run 46308852087.
- Bounded authenticated runner recovery covers two additional missed slots per run (last 100 minutes); no expanded source hosts, no automated tool approvals or execution, no unbounded catch-up. Owner-facing knowledge dashboard shows actual 24-hour outcomes and verified coding evidence. Coding prior queries parallelized and capped at 1,000 historical unique receipts.
- No production schema changes performed here. Integration approval queue still requires reviewed migration 0151; preserve separate migration approval. Do not close device latency or fleet reliability until live follow-up evidence.

- Follow-up stabilization: parallel independent specialist practice receipts and archive counts, same-request private companion scope reuse (no permission changes), standalone Cinder Sequences provenance inventory includes its actual module and shared deck assets. Hourly read-only Fist of Chaos monitoring configured. Production recovery run 46312658118 processed 15/15 assignments; latest readback 89 successful, 67 specialists with success, 214 tool references and 9,525 coding peer exchanges. Runtime/arcade CI still subject to full verification.

### 2026-11-29 Eye of Horus command center
- Overview, Forge, AI laboratory, Art studio, Fist of Chaos, Integrations, Fractured Mind and Records separated into lazy-loaded workspaces. No default retained member-record query. Existing Lord Vader tool gate and GOD records gate preserved. Local workbench uses Acorn, original numeric Python frontend, original BPE tokenizer, Chaos Core inference, authored benchmark and WebAssembly validation. Six upstream runtimes remain uninstalled; exact source intake remains through Build Insight. No submitted code executed; no publication or role changes. Native CI and real browser acceptance pending.

### 2026-11-29 continued command center cleanup
- Preserved all 59 Forge command examples, searchable categories, draft-safe filters and upload race guard. Artifact list refresh only when a result creates an artifact.
- Visual Lab waits for actual SVG decoding and invalidates outdated vector requests. Miss Chaos dock uses measured visible-area geometry and waits for core styles before initial positioning. Browser regressions retained; full device verification remains open.
- Build Insight failed-draft reservation now has a five-minute retry lease and preserves global one-minute cooldown; generated modules parsed with Acorn before storage (not execution or functional verification). Staging dashboard has exact state counters and filters. Existing approval digest checks unchanged. No third-party runtime installation or production schema migration in this batch.

### 2026-11-29 runtime stabilization follow-up
- Corrected theme VM browser API fixture and dock click contract assertions following the previous failed release guard. Eye of Horus uses in-flight read coalescing, read-only 20s deadline, and page-local request timing counters. Scope remains server-authorized. Hidden/offline floating chat polling is stopped and resumed without altering realtime transport. Quiet unchanged handoff snapshots no longer rebuild the task DOM. Order 100 council reuses immutable mission tokens; scheduled research batch size unchanged. Mobile Eye styles scoped to the dashboard. Live task-board acceptance, Worker/KV usage metrics and physical-device latency remain unverified. Do not mark completed before CI and deployment readback.

### 2026-11-29 Fist of Chaos command center
- Eye of Horus #fleet consolidates Order 100 research operations, manual bounded runs, evidence and software review, export, master control, specialist learning ledger, local council and coding coverage. Both staff and owner dashboards use one shared research component; staff retains existing delegated permissions. Private tooling remains Lord Vader-gated. Existing Forge, model, native integration and art workbenches are reused rather than duplicated. Per-specialist independent D1 reads run concurrently. Actual upstream installation, live device and deployment checks remain pending.

### Correction: strict separation of the Eyes
Eye of Chaos retains shared staff operations and existing Lord Vader/Inquisitor approvals. Order 100 research UI is exclusive to Eye of Horus; legacy research API paths reject non-GOD users, including delegated Inquisitor. Arcade QA remains independent. This supersedes the earlier shared research component decision.

### Private repository implementation workbench
Moved the developer docket and repository intake from Eye of Chaos to Eye of Horus. Miss Chaos chat points to the private workbench. Repository URLs trigger pinned intake and compatible candidate preparation, with explicit review before the existing isolated CI queue applies to main. Large upstream repositories fall back to bounded partial inventory; Python/Rust/C/C++ source can be reviewed for adaptation. Native upstream installation is not established by this change.

- Follow-up: private review lists now show real integration queue receipts, selected alternative source files remain pinned to the original upstream commit, and visual workflow modules are included among automatic tested-target choices. Added partial-inventory and private docket regression tests.

### Production review schema and upstream evidence
- Applied only migration 0151 to production D1, verified both tables, all three indexes and foreign key, then recorded the migration in the existing ledger (2026-11-30 03:23 UTC). No unrelated pending migrations applied.
- Staged six real upstream revisions in the verified owner repository intake queue. Five contain a selected bounded public source and exact license text; Pyright remains license-review-required because repository metadata is NOASSERTION. All are partial source inventories, not installed runtimes or approved code changes.
- Preserve upstream provenance in server-generated proposal summaries; retain pinned inventory when automatic source fetch fails; display exact license and intake provenance on the private dashboard. Existing approval and isolated CI gates remain unchanged.

### 2026-11-30 Order 150 release quality gate
- Worker-native advanced composition training shipped on `80807e8`; live receipts independently confirmed. Typed practice and private verified program reuse are source-present on `1b98d33` and `ca1b1e2`; CI passed, Cloudflare upload failed with upstream/API errors, production acceptance remains open.
- Added an offline 100-specialist release audit across the ten existing research disciplines, requiring independent course validation, emitted JavaScript execution and typed source round-trips. One report per existing CI job, no new paid model, roles, or scheduler. Test corpus is restricted and does not establish general coding ability. Release deployment gated on actual results; live task-board status remains unchanged pending production verification.

### Order 150 shared foundation
- Added 100 original discipline-specific lessons and incorporated 120 existing authored core lessons into a shared 220-lesson, 16-bundle library. Every research specialist has a distinct assigned foundation and access to all lessons. Private council supports shared knowledge queries; support cycle includes bounded failure diagnosis and links to curriculum. Seed separately from unreviewed catalog metadata; no external auto-approval or neural weight claims. Production activation requires verified deployment.

### Knowledge admission policy
- Owner directive: archive bots automatically admit safe source-bound CC0 Wikidata metadata, reject malformed or unsafe records, preserve existing human dispositions, and share admitted references through existing peer learning. Relevance warnings do not block general archive admission. Metadata screening is not factual corroboration. Software, program installation and repository integration approvals remain unchanged. Knowledge backlog is processed in bounded batches using the existing pause control; provenance records the archive council actor.

### Shared archive distribution
- Automatic admission deployed successfully on `5938a59`; production approved count increased beyond the manually backfilled 220. Added bounded next-slot pre-sharing for five specialists, oldest-first within discipline to avoid starvation, current approved-reference coverage (including zero-coverage specialists), and private `specialist knowledge: mc-01` retrieval. References retain teacher/source attribution and are not proof of factual mastery. Software approval remains separate.

### Shared archive streamlining and repair briefs
- Indexed specialist reference retrieval by learner and newest receipt, with deterministic entity tie-breaker. Added exact outstanding metadata review counts independent of unrelated archive reviews, evidence-derived repair briefs with explicit verification and no automatic code execution, and aligned peer knowledge labels with automatic archive screening. No software permission changes.

### Mind of Madness — Lord Vader research atlas (2026-11-30)
- Source-present: owner-only research workspace, existing live military catalog, quantum/particle physics, astrophysics and cosmology reference collection, shared science references for specialist learning views, topic-based Miss Chaos retrieval. [Scope and verification](MIND-OF-MADNESS.md).
- Next: verify CI, deployed route and role denial, mobile acceptance; inventory further owner-designated collections with provenance. Do not claim live task-board synchronization until verified.


## December 1 — Creature Sanctuary QT overhaul and military-reference expansion
- [Creature Sanctuary full virtual-pet world and QT register](CREATURE-SANCTUARY-QT-ROADMAP.md): existing #158 umbrella, #159 renderer and full art, #85/#86/#88/#89/#90/#156/#157/#206/#210/#211 species and visual acceptance, #202 economy, #207 arena. No duplicate pet project or separate Diablo/Arcade scope. Hollow Harvest deployed and gifted; pantry activation remains unverified.
- [Mind of Madness public military reference register](MIND-OF-MADNESS-MILITARY-ROADMAP.md): #99/#260/#262/#93 and conditional distinct content task. Safe source metadata, public history/administrative corpus, citations and shared retrieval; software approval unchanged. Keep 75% research cutoff.
- Live board snapshot returned 232 active (121 todo, 104 in progress, 7 done); subsequent D1 request hit error 7500. Source-only reconciliation staged in `backend/migrations/20261201_qt_research_handoff.sql`; verify existing details length, conditional insert and live readback after quota recovery. No statuses closed and no task IDs renumbered. This roadmap is current for this batch, not a claim of a complete fresh audit of all 232 tasks.


## December 1 — QT Renderer V6 (2D animation and atlas foundation)
- Tasks #159 and #85: V5 shared sprite core extended with validated time-based animation clips, source-bounded atlas frame drawing, normalized accessory placement geometry, a manifest-derived pose registry (27 animated entries), and race-safe care reactions. Existing rooms and Sanctuary use explicit pose resolution; static premium art uses brief CSS reaction motion with reduced-motion support. No polling, API requests, WebGL or 3D runtime. Original assets/ownership preserved.
- Eleven isolated renderer checks passed in the JavaScript harness. V5 full Sanctuary CI failed three stale version assertions; these are corrected to V6/current cache references. Full V6 CI, production readback, actual character-specific anchor calibration, new illustrated poses/atlases and device testing remain outstanding. Separate future 3D engine is outside the pet project. Do not mark #159 or #85 complete.


## December 1 — QT V7–V10 runtime batch
Shared QT2D composition module, validated clip compilation and binary-search sampling, bounded static sprite cache, actor pose transitions, layer ordering, atlas grid geometry and capped high-density Canvas2D surfaces. Both minigames use the actor path; pet cards, profile and rooms have opt-in anchor adapter (unreviewed gear keeps original geometry). Confirmed reactions consumed once. Six new harness cases passed. No 3D, database calls, paid services or character art changes. Full CI, actual artwork calibration and authoring workbench acceptance remain open.


## December 1 — QT Character Lab and V10 follow-up
Added QT Character Lab to the existing Creator Production Lab tabs; lazy-loads selected existing art only, previews 40 manifest characters (34 adoption-catalog species plus six preview identities), per-form gear placement drafts, declared-pose atlas PNG/JSON export using bounded Canvas2D. No upload or automatic publishing. Seven QT2D harness cases passed (including reviewed-anchor validation). Actual calibrated placements are not yet approved, and no new original artwork was generated. Live browser/device QA and full deployment readback pending. Existing general Atlas Packer remains intact.


## December 1 — actual atlas pilot and form inventory
Hexgourd (pippa) now has a 520x520 transparent vector atlas of its four existing poses, with namespaced SVG IDs, matching frame JSON and a game actor path that selects source rectangles from one image, with idle fallback after atlas error. The workbench distinguishes 34 catalog species from six art-only previews, includes legacy stage mappings and flags shared base art; all four Hollow Harvest forms retained. Eight QT2D harness cases passed, plus eleven prior renderer cases. This repacks existing art, not a new QT illustration. Production/browser atlas rendering, individual accessory calibration and remaining new poses are not verified.


## December 1 — Universal renderer rollout / first premium art replacements
Tasks #159/#158/#85/#86/#89/#156/#207: centralized local asset validation across Sanctuary, profiles, rooms and trials, removed direct stretched-sprite branches in Trials and Cinder Catch, arena consumes shared current pet records without another API call. Trouble and Skunk Riot now use original generated transparent QT art at four responsive sizes; checksummed blobs committed, server species records and Creator Foundry synchronized. Trouble's masked raccoon identity matches authoritative gameplay record; conflicting imp art retained only as legacy archive. Original masters stored in personal Library /Knightfall/QT Trouble and /Knightfall/QT Skunk Riot. Existing ownership untouched. 1024 variants are upscaled from sheet crops; static premium art uses reaction motion until bespoke poses and gear fit are authored. Butters and Crush first drafts rejected as identity-inaccurate. Two new species art replacements only; all remaining art/expressions/anchor calibration/production visual QA remain open. No new D1 usage. Renderer harness 12 checks passed; first rollout API deployment and Pages preflight passed; older SVG-only assertions failed and updated for actual transparent WebP validation; final CI pending. No unrelated task closed.


## December 1 — QT universal image lifecycle and roster gap audit
- Tasks #159/#85/#89/#156/#158: Sanctuary cards, public profiles, room images and Trials portrait now share the renderer image setter with context-specific responsive sizing, stage-preserving local source validation, cache revisions and same-source reaction protection. Repeated room drag redraws no longer replace unchanged sources; replacing or clearing a sprite cancels pending reaction restoration. No ownership, economy or D1 changes.
- Current QT catalog: 40 identities, 34 adoption species, six preview identities. Three adoption species have premium base artwork (Trouble, Skunk Riot, Pumpkin Bandit); 31 still have legacy vector base artwork. Hollow Harvest has four premium forms; Trouble and Skunk Riot reuse their current art across growth stages. All other original artwork, custom expressions, distinct growth forms and gear calibration remain open. No new artwork claimed in this runtime pass. CI and device verification pending.


## December 1 — QT storybook reaction continuity
Tasks #159/#85/#86/#88/#89/#90/#156/#157/#206: 21 reaction SVGs rebuilt for Lydibug, Minion Mouse, Mini Villain, The Eddie, Boo Thang, Chunky Monkey and Crush from their current 512px storybook masters. Feed/play use hop/wiggle motion; five characters have new closed-eye geometry, Mini Villain and Crush nod instead. Reduced motion retains the original art. Shared renderer, Character Lab catalog and artwork manifest synchronized; retired stale Trouble/Skunk Riot vector pose mappings. Added regression coverage and page cache revisions. No ownership, progression, economy or database changes. This is vector reaction work, not a new premium raster redraw. CI, device visual checks, bespoke atlases and gear calibration remain pending; no task closed.


## December 1 — QT accessory state and Miss Chaos evidence budget
- Creature Sanctuary #159/#85: reused equipment elements now clear all prior QT calibration CSS properties when moving to an uncalibrated form or invalid asset. Source commit 0a908e77; regression 58da8898. Isolated JavaScript readback check passed against committed renderer modules. No new art or gear calibrations claimed in this pass; existing owners and progression unchanged.
- Miss Chaos: bounded tool evidence now reserves space for each of up to three results; oversized payloads are explicitly marked partial and serialized as valid JSON. Later sources and failure notices survive; direct, fallback and planner paths share the formatter. Source 61d4e909; regression 4d08bbfa. Isolated oversized/escaped evidence and later success/failure check passed against committed source. No model promotion, permission changes, additional inference calls or D1 requests.
- Full CI, production revision, authenticated device checks and live Between the Flames synchronization not yet verified. Keep relevant tasks open; repository register is not proof of live board changes. Continue distinct QT artwork and expression production, anchor review, and independent-model quality gates.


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


## December 1 — full QT2D adoption base roster atlas coverage
All 34 adoption species now use QT-compatible first-form artwork (31 new transparent vector sets and 3 existing premium raster sets). All 31 vector base sets and five new earned evolution sets have actual four-pose QT2D game atlases and frame metadata; added full-roster regression guard. Four missing early atlases for Vexwing, Cryptglow, Butters and Crush are now committed. Creator Character Lab exports per-form declared poses. Remaining work: distinct intermediate stages, bespoke premium raster reactions, preview-only art, individually calibrated gear, production/device acceptance and CI. No ownership/economy changes; #159/#85 remain open.


## December 1 — QT2D all 40 catalog identities base art coverage
Six previously static art-preview identities (Havoc, Rascal, Foxfire, Rosie Gills, Mayhem and Riot) receive 24 original transparent pose SVGs and six four-pose atlases. Availability remains preview-only; no new adoption, unlock or owner records. All 40 catalog identities now use QT-compatible base artwork: 37 vector sets (31 adoption + six previews), and three existing premium raster adoption sets. All 37 vector base sets and five earned evolved sets have actual atlas-backed QT2D paths. Character Lab and gallery synchronized; prior artwork archived. Intermediate growth forms, premium bespoke expressions, calibrated gear and device-level visual acceptance still open; no task closed.


## December 1 — QT2D Boogie growth artwork
#159/#85/#210/#211: distinct Static Heart and Eclipse Encore growth costumes/signature layers authored on the approved base silhouette, eight SVG pose assets and two actual QT2D atlas sheets with metadata. All three tails, tagline, eligibility, unlock thresholds and owners preserved. Exact earned stage selected server-side, synchronized with Character Lab and QT2D actor. Not a full base redraw. CI, visual QA, other growth forms and premium bespoke expressions remain open; no task closure.


## December 1 — QT2D Chunky Monkey growth artwork
#159/#85/#89/#156: distinct Canopy Cruiser and Jungle Heart growth costumes/signature layers authored on existing silhouette, eight SVG pose assets and two actual QT2D atlas sheets with metadata. Earned stage selection, Character Lab and game actor mappings synchronized. No ownership or database changes. Not full original redraws; CI, visual QA, other growth forms and premium bespoke expressions remain open.


## December 2 — QT2D five Starborn lineages' intermediate growth art
#159/#85/#210/#211: Tinker Mouse, Cape Cadet, Night Guard, Moonheart and Lanternbug receive distinct signature outfits, 20 transparent pose SVGs and five actual atlas sheets with metadata. Existing base silhouettes and final earned Starborn artwork retained. Server-owned intermediate selection, Character Lab and game actor synchronized. No ownership or unlock changes. Interim layered art, device sign-off and remaining growth forms still open.


## December 2 — Chaos Core 006: standalone scalable causal decoder
Original 3-block, 4-head causal attention decoder with tied embeddings, byte vocabulary 260, context 192 and 179,008 trainable parameters. CPU training actually performed from random weights on 55 new authored multi-domain QA pairs, 8 validation and 8 held-out test pairs; 200 AdamW updates, step 150 selected by validation loss. Validation 5.603576 → 2.690674; 24.54% byte accuracy, blind 23.26% (559 target bytes including EOS). At step 200 validation worsened to 2.897035, so rejected. Greedy samples incoherent; no production promotion. Five selftests passed locally (causality, masking, UTF-8, padding, finite gradients). Source, exact corpus and evaluation stored in training/chaos-core-006/. Actual binary weights delivered separately as a downloadable checkpoint; not deployed or committed. PyTorch is local tensor software, not a remote model. Reproduce with `python training/chaos-core-006/chaos_core_006.py train training/chaos-core-006/corpus.json /new/checkpoint --steps 200 --eval-every 50 --width 64 --layers 3 --context 192 --batch 8 --threads 2`. No private conversations, imported weights, hosted AI requests, new paid compute or role changes. Next: provenance-controlled much larger general text corpus, tokenizer and scalable pretraining, held-out task/safety evaluation, then separate owner-only local inference service; production replacement only after functional parity, capacity and rollback checks. Original 003 remains default.


## December 2 — Strict standalone text-chat preview
Verified Lord Vader owner chat supports engine=standalone using fixed private CHAOS_LOCAL service binding and SHA-256 pinned checkpoint. Server CHAOS_INFERENCE_MODE=standalone forces this branch and rejects non-owner access in this experimental phase. Missing binding, missing pin, bad checkpoint, offline service, oversize prompt, empty result and photos fail closed; no hosted model, tool planner, retry or external inference. Existing hosted adapter explicitly rejects standalone mode. Local service only receives the current bounded prompt, not private memory/history or account credentials. Standard chat configuration remains unchanged until deployment and quality acceptance. Binding and hosted infrastructure not yet configured; no production replacement claim. Unit tests cover successful local response and zero hosted fallback on errors.


## December 2 — Chaos Core 007 continued base-model training
Loaded original 006 weights (verified SHA-256), expanded 55 to 275 rows: 50 authored multi-domain texts, their question/answer and unconditioned variants, and 120 synthetic arithmetic drills. The eight validation and eight test rows are reused for comparability, not fresh task evaluation. Actual 1,200 CPU AdamW updates at seed 7007. Best validation step 120, loss 2.690674→2.592823; validation accuracy 24.54%→23.30%; test loss 2.745226→2.651083 but accuracy 23.26%→22.00%. Step 1,200 validation loss 3.701923 (overfit); retained step 120 as research artifact only, 006 remains preserved. Greedy responses still incoherent. New loopback-only local inference service verified 5/5 HTTP tests using actual saved weights, plus five decoder checks. Service is not deployed or connected to production. Fixed Worker binding preview fails closed with no hosted fallback; owner-only, current prompt only, no image or general agent support. Reproducible source and concise measured evidence committed in training/chaos-core-007/. No external AI inference, pretrained weights, private training data or paid compute. Binary weights and full log provided separately. Need substantially broader licensed corpus, larger architecture/context, fresh task-level evaluations and controlled hosting before production cutover.


## December 2 — QT2D Butters, Crush, Moxie and Bloop earned growth
#159/#85/#210/#211: Cozy Scout/Hearthkeeper, Reef Rider/Tidebreaker Crush, Moonwing/Astral Vexwing and Miregill/Abyssal Gillrot have distinct authored costume/signature layers, 32 transparent pose files and eight actual atlas sheets plus frame metadata. Server selection, Character Lab and game actors synchronized. Existing silhouettes and ownership retained. Interim layered art; visual/device QA and remaining forms stay open.


## December 2 — Chaos Core 008 larger original decoder
Actual local CPU training from random initialization: 984,192 parameters, width 128, four blocks/four heads, 384-token context, 1,024 byte-BPE tokens learned only on training data. RoPE, RMSNorm, SwiGLU, tied embeddings and causal scaled dot-product attention. Corpus expanded 275→1,361 examples (64,154 UTF-8 prompt/answer bytes; 14,986 target tokens); original authored multidisciplinary lessons and many synthetic numeric/format exercises, not a general-purpose pretraining corpus. Validation 16, previous test 8, fresh test 12. 500 optimizer steps, retained step 300. Same-target bits/byte including EOS loss: 007→008 validation 3.8459→2.9732, previous test 3.8802→3.0937, fresh test 4.3857→3.0738. Fresh exact structured tasks 0/6; prose remains unreliable; no promotion. Six architecture and six loopback HTTP checks passed; no hosted inference, private chat data or paid resources. Full training source, dataset, comparison logs, tokenizer and binary checkpoint preserved in downloadable research package; GitHub records evaluation hashes and serving protocol. Owner-only Worker can now explicitly select 008 with CHAOS_LOCAL_MODEL and both SHA-256 pins. Existing 007 protocol remains supported; missing or mismatched pins/model or failures cannot fall back to hosted models. Production binding is not provisioned; no cutover. Next: much larger provenance-controlled natural text corpus, pretraining/continuation infrastructure, independently scored task suites and deployment resources.


## December 2 — Chaos Core 009 depth expansion and continued training
Original 008 weights preserved and extended to eight residual transformer blocks, context limit 768, 1,837,184 parameters and unchanged 1,024-token BPE. Before training, the expanded model reproduced the parent's logits exactly on the measured probe. 1,699 training rows (38 newly authored prose passages and 300 structured drills). Exact prompt/pair screening, not topic or near-duplicate independence. 80 real CPU AdamW steps, step 60 selected on two validation splits. Same-target bits/byte decreased on all five suites: original validation 2.973199→2.939134, original test 3.093731→2.992476, prior fresh test 3.073823→2.975915, new prose validation 3.081133→2.748876, new test 3.232372→2.765606. Both candidates 0/12 exact new structured answers; general competence unproven. New request-local KV cache logit difference 2.38e-6 and identical greedy output on checked prompts; one three-repeat CPU comparison showed 1.78x speedup, not a universal performance claim. Six architecture and six local HTTP checks passed. No hosted inference, private data or paid resources. Owner preview now supports Core 009 with both pins; existing 007/008 selections preserved, no fallback, no production service configured. Full corpus, original weights, trainer, service, logs and benchmark saved in standalone package; repository includes evaluation and expansion code. No production promotion or task closure. Larger provenance-controlled corpus and genuinely novel task evaluations remain required. Pet work not modified this individual model pass.

## December 4, 2026 — current continuation checkpoint

For Samantha and her GPT, use [the current GPT handoff](SAMANTHA-GPT-CURRENT-HANDOFF-2026-12-04.md) as the current permission, project-state and technical continuation guide. This roadmap remains a phase index; the live D1 board remains the only task-status authority.

Recent task knockout: #183 (Lord Vader/Inquisitor permission reconciliation), #206 (Boogie legendary pet) and #25 (public profiles/custom themes) are done and archived from the active board. Last read-back after those closures: 195 active tasks. #290 remains in progress pending dedicated authenticated ownership/authorization audit credentials; do not close it based on role-matrix or UI-only checks.

Next focused workstreams: #159 universal pet renderer, #211 legendary family gallery/Creator Foundry indexing, #290 authenticated audit, and #44 sitewide Gothic theme audit. Refresh live task versions and choose no more than three actionable IDs.

Theme engine note: a stale-cache first-paint race was found in `public/theme-crew-runtime.js`; changes landed in `07e51a5dda7eb21686772d0e6e353649e26e09d5` with regression coverage in `f12b7a989f2c5c654e12a0c426605aa3e98bbc65`. CI, deployment SHA and mobile acceptance are pending. See the current handoff and Theme Forge runbook.

