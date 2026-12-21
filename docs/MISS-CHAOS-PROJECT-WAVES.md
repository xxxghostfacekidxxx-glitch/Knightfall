# Miss Chaos — Between the Flames project waves

Updated 2026-12-02. Canonical board: https://ash-fall.com/ai-handoff.html. This is the project breakdown, not a replacement for historical tasks. Keep each wave task individually actionable. Wave codes remain stable; live numerical IDs are assigned by D1. Existing parent tasks #93–96, #99–101, #169, #259–263 retain their full history and status.

## Wave 01 — Foundation and recovery

Recover actual original checkpoint files; establish reproducible backup and test gates.

| Task | Deliverable / acceptance | Current status | Dependencies / existing parent |
|---|---|---|---|
| MC-W01-01 — Checkpoint recovery | Recover Core 008/009 weights, tokenizer, original corpus and reports; verify against recorded SHA-256 pins. Do not substitute new weights under old identities. | done; original archives verified | Core 008/009 archives, weights, tokenizer, corpus hashes and reports recovered; Core 009 restored and 6/6 architecture + 6/6 HTTP checks passed. Parent #259. Independent backup tracked separately in #266. |
| MC-W01-02 — Checkpoint vault and restore drill | Use content-addressed snapshots and verified restoration on an independent storage location. Prove recovery from damaged or missing primary files. | done; actual restore verified | Private Library archives copied back byte-identically; real Core 010 content-addressed vault rejects corrupt primary and restores missing primary; restored model HTTP 6/6. Permanent Knightfall hosting recovery remains #294. |
| MC-W01-03 — Private primary and standby serving | Provision independently controlled CPU inference hosts and authenticated private bindings; configure pinned primary/secondary checkpoints; test loss of each host, timeouts and integrity rejection. | in_progress; ci_passed | Private hosts and bindings not provisioned. Parent: #259. Next: Recover weights, then provision within authorized budget. |
| MC-W01-04 — Offline emergency reserve | Verify bundled Core 005 explicit generation and deterministic calculation, conversion and word count under total inference outage; show actual route and no hosted calls. | in_progress; ci_passed | Production signed-in verification outstanding. Parent: #259. Next: Run authenticated owner-only outage acceptance. |

## Wave 02 — Original model architecture

Build and evaluate the owned neural engine without losing previous training.

| Task | Deliverable / acceptance | Current status | Dependencies / existing parent |
|---|---|---|---|
| MC-W02-01 — Core 010 expansion and training | Continue genuine Core 009 weights into twelve transformer blocks, 2,690,176 parameters and 1,024-token context. Verify function-preserving expansion, train and retain separate candidate. | done; research candidate trained | Actual pinned Core 009 continuation, 12 layers, 80 updates, validation-only selection and archived weights; seven loss sets improved, 0/12 fresh exact tasks. General quality and cutover remain #293/#295. |
| MC-W02-02 — Tokenizer and context expansion | Evaluate larger train-only vocabulary, UTF-8 round trips, compression and longer contexts; preserve old tokenizer and measure compatibility; do not silently resize embeddings. | todo; needs_review | Requires provenance-controlled text corpus. Parent: #259. Next: Benchmark tokenizer alternatives on approved corpus. |
| MC-W02-03 — Model scaling and optimization | Benchmark depth/width, RoPE, RMSNorm, SwiGLU, attention, KV cache, batching, quantization and memory/latency tradeoffs. Measure before expanding. | todo; needs_review | Actual trained artifacts and compute capacity. Parent: #259. Next: Establish baseline CPU and memory budgets. |
| MC-W02-04 — Reproducible training and recovery candidates | Create versioned candidate training with independent original initialization only when needed, optimizer state, seeds, corpus hashes and archived artifacts. Never mislabel a fresh model as a recovered one. | todo; needs_review | Core 009/010 retained in private Library; production retention and optimizer recovery still required. Parent: #263. Next: Implement bounded candidate runs and durable artifact retention. |

## Wave 03 — Knowledge and training corpus

Build a useful, lawful, provenance-controlled knowledge base distinct from neural mastery.

| Task | Deliverable / acceptance | Current status | Dependencies / existing parent |
|---|---|---|---|
| MC-W03-01 — Corpus intake and provenance | Ingest original or appropriately licensed public text; retain source, license, edition, hashes and document groups; exclude private member chats and secrets. | in_progress; source_checked | Original corpus size and provenance coverage limited. Parent: #99, #263. Next: Expand current local intake and review real corpus. |
| MC-W03-02 — Multidisciplinary foundation curriculum | Expand software, AI, infrastructure, math/physics, history, science, philosophy, languages, creative arts and general knowledge through source-backed lessons; retain field-specific evaluation. | todo; needs_review | No general competence evidence yet. Parent: #260, #262. Next: Create separate reviewed lesson sets by discipline. |
| MC-W03-03 — Training split and contamination audit | Add group/topic holdouts, near-duplicate screening, exact overlap checks, immutable evaluation sets and independently authored tasks; document limitations. | todo; needs_review | Semantic leakage has not been ruled out. Parent: #263. Next: Extend exact-only screening. |
| MC-W03-04 — Native knowledge retrieval and citations | Connect approved knowledge and source-linked archive to independent inference through bounded retrieval; verify source citation, contradiction handling and abstention. | in_progress; source_checked | Local neural integration not established. Parent: #93, #259. Next: Integrate retrieval with original serving without sending private history. |

## Wave 04 — Fist of Chaos and continual learning

Improve real research, peer learning and model improvement with measured evidence.

| Task | Deliverable / acceptance | Current status | Dependencies / existing parent |
|---|---|---|---|
| MC-W04-01 — Order 150 operational coverage | Verify 100 collectors, 10 reviewers and 40 support roles across ten disciplines; distinguish the separate 160-role federation and arcade fleet; show freshness, failed slots and budgets. | in_progress; source_checked | Live telemetry needs independent readback. Parent: #260. Next: Verify actual rotation coverage and support snapshots. |
| MC-W04-02 — Shared knowledge and peer teaching | Maintain automatic approved knowledge intake with provenance, deduplication, shared retrieval and peer examples; distinguish program receipts from neural training. | in_progress; source_checked | Deterministic practice is not weight learning. Parent: #262. Next: Verify teaching coverage and transfer benchmarks. |
| MC-W04-03 — Continuous candidate training pipeline | Schedule bounded original-weight training only on approved versioned data, track real steps and checkpoint hashes, keep prior checkpoint on regression and never auto-promote. | in_progress; source_checked | Continuous general-model training not established. Parent: #263. Next: Recover checkpoint artifacts and connect reproducible runner. |
| MC-W04-04 — Independent assessment and repair proposals | Use reviewer and support divisions for failure classification, reproducible test cases, coding competence, curriculum gaps and non-executing repair suggestions; maintain approval for software changes. | in_progress; source_checked | Support roles are not independent general LLMs. Parent: #260, #262. Next: Verify real measured outputs and proposal workflow. |

## Wave 05 — Tools and development intelligence

Move all practical tool orchestration into a first-party, permissioned runtime.

| Task | Deliverable / acceptance | Current status | Dependencies / existing parent |
|---|---|---|---|
| MC-W05-01 — Native tool selection and routing | Audit all 43 registered tools (27 public, 8 member, 3 staff, 5 GOD); train/evaluate original selector, deterministic routing, strict schemas, scopes and abstention. Verify handlers rather than registry presence. | in_progress; source_checked | Not all registered tools are production verified. Parent: #93, #96. Next: Run tool-choice and permission tests without hosted planner. |
| MC-W05-02 — Independent Forge expansion | Broaden supported JavaScript/Python, WASM, stack, formula, typed data, logic, libraries, compilation/decompilation, synthesis, repair and translation; validate actual generated code in isolated tests. | in_progress; source_checked | Bounded grammars; arbitrary software competence unproven. Parent: #96. Next: Benchmark novel programs and cross-language behavior. |
| MC-W05-03 — Application and artifact generation | Improve offline applets, web projects, ZIPs, modules, scripts, eight existing presets and checksum-verified owner downloads; test exports, size limits and isolated execution. | in_progress; source_checked | Live authenticated artifact tests pending. Parent: #96. Next: Verify owner workflow end to end. |
| MC-W05-04 — Software discovery and supervised integration | Review licensed public repositories at pinned commits, stage candidates, verify license/provenance/dependencies, run isolated tests and require authorized program approval before integration. | in_progress; source_checked | No unrestricted self-modification or autonomous deployment. Parent: #261, #96. Next: Verify approved candidate workflow, failure recovery and deployment evidence. |

## Wave 06 — Multimodal systems and creative tools

Advance her own document, visual and audio intelligence.

| Task | Deliverable / acceptance | Current status | Dependencies / existing parent |
|---|---|---|---|
| MC-W06-01 — Textract document intelligence | Verify PDF text, limited scanned PDF/OCR, DOCX, XLSX, PPTX, text, tables, key-value extraction, CSV/JSON and local handoff; improve real-world OCR and device testing. | in_progress; source_checked | Handwriting and complex scans remain limited. Parent: #93, #96. Next: Test representative nonprivate documents on mobile and desktop. |
| MC-W06-02 — Independent image generation | Expand original SVG procedural generation, seed/palette/motif control and original neural-image research. Benchmark actual output; keep hosted generation clearly separate. | in_progress; source_checked | General-purpose independent image generator unproven. Parent: #96. Next: Build and evaluate original visual datasets and model candidates. |
| MC-W06-03 — Independent visual understanding | Design and evaluate original image encoder and image-to-text pipeline with privacy, OCR and observable evidence; avoid unsupported identity inference. | todo; needs_review | Current photo analysis uses hosted inference. Parent: #259, #96. Next: Create licensed test dataset and baseline architecture. |
| MC-W06-04 — Independent voice and creative workbenches | Build original speech recognition/synthesis research, improve character voice, design palettes, contrast, craft patterns and materials; verify Creator Foundry integration without claiming existing independent speech. | todo; needs_review | Voice model and compute not established. Parent: #95, #93. Next: Separate speech model work from UI and deterministic creator tools. |

## Wave 07 — Experience, permissions and platform integration

Keep her identity, tools and private workspaces reliable as inference changes.

| Task | Deliverable / acceptance | Current status | Dependencies / existing parent |
|---|---|---|---|
| MC-W07-01 — Memory, identity and context continuity | Verify personal chat, streaming, memo, journal, approved memories, inbox and notifications; isolate account context and preserve persona across model changes. | in_progress; source_checked | Authenticated audit credentials missing. Parent: #94. Next: Run signed-in account isolation and migration tests. |
| MC-W07-02 — Lord Vader and Inquisitor permission boundaries | Preserve owner-only Eye of Horus and private research/Forge, shared Eye of Chaos, Inquisitor delegated access and member-only personal tools. Verify server authorization and no role escalation. | in_progress; source_checked | Authenticated ownership and authorization audit blocked. Parent: #96, #94. Next: Restore dedicated audit credentials and run role matrix. |
| MC-W07-03 — Site companion and realm interface | Verify dock, guide, navigation, arcade help, lunar radar, shadow-work, theme controls, personal bot builder and accessible mobile/desktop experience. | in_progress; source_checked | Production audience/device acceptance pending. Parent: #93, #95, #101, #169. Next: Run real-device and role-specific acceptance. |
| MC-W07-04 — Observability and operating budgets | Expose actual model/route, checkpoint, tool/fleet outcomes, latency, resource usage, storage and quotas; enforce bounded compute and explicit error reporting. | todo; needs_review | Independent hosting budget and telemetry pending. Parent: #99, #260. Next: Establish baseline dashboards and operational limits. |

## Wave 08 — Verification and independence release

Replace borrowed conversational inference only when original systems earn it.

| Task | Deliverable / acceptance | Current status | Dependencies / existing parent |
|---|---|---|---|
| MC-W08-01 — Benchmark and acceptance gates | Use independent held-out reasoning, conversation, math, coding, retrieval, privacy, tool choice and robustness tests. Track Core 009 0/12 exact new tasks and bits/byte baseline; never use parameter count as intelligence score. | in_progress; source_checked | Core 010 not trained; general task performance unproven. Parent: #263, #259. Next: Define and run candidate-vs-incumbent acceptance matrix. |
| MC-W08-02 — Disaster recovery and rollback acceptance | Exercise corrupted checkpoints, unavailable primary/secondary, total outage, backup restore, wrong identity, timeout and no-hosted-call invariants; keep previous deploy and model intact. | in_progress; ci_passed | Only source/synthetic CI verified so far. Parent: #259. Next: Run real pinned-host and independent storage failure drills. |
| MC-W08-03 — Owner canary and production independence | Deploy original-only owner preview on verified private hosts, measure usefulness and cost, then seek explicit acceptance for staged broader rollout; no silent external fallback. | todo; needs_review | Original conversational competence and hosts not ready. Parent: #259, #263. Next: Complete Waves 01–07 and benchmark gates. |
| MC-W08-04 — Ongoing release verification and handoff | Track exact main commit, CI, actual deployment, authenticated and device acceptance; maintain task statuses, known regressions and evidence in Between the Flames; keep prior tasks/history. | in_progress; source_checked | Do not close implementation-only tasks. Parent: #259, #263. Next: Read back live tasks and check each subsequent release. |

## Capability and evidence inventory

- [43-tool registry](../backend/chaos-capabilities.mjs), [independent Forge](../backend/chaos-independent-forge.mjs), [original model history](MISS-CHAOS-ORIGINAL-MODEL.md), [independent core / benchmark evidence](MISS-CHAOS-INDEPENDENT-CORE.md), [Order 150](ORDER150-COLLECTIVE.md), [Textract](MISS-CHAOS-TEXTRACT.md), [field guide](MISS-CHAOS-LORD-VADER-INQUISITOR-FIELD-GUIDE.md).
- Core 005 132,130 parameters; Core 008 984,192; Core 009 1,837,184, eight blocks, 768 context, 1,024 vocabulary, 1,699 train rows; Core 010 candidate 2,690,176, twelve blocks, 1,024 context. Core 010 synthetic architecture tests passed, no real continuation yet. Core 009 vs 008 bits/byte: 2.939134 vs 2.973199; 2.992476 vs 3.093731; 2.975915 vs 3.073823; 2.748876 vs 3.081133; 2.765606 vs 3.232372; both 0/12 exact new tasks. Cache benchmark 1.78x on one CPU comparison. Original 008/009 binaries not recovered; no production cutover.
- Prior CI: [Core 010 and vault tests](https://github.com/xxxghostfacekidxxx-glitch/Knightfall/actions/runs/46868860636), [Miss Chaos tests](https://github.com/xxxghostfacekidxxx-glitch/Knightfall/actions/runs/46868102284), [API deployment workflow](https://github.com/xxxghostfacekidxxx-glitch/Knightfall/actions/runs/46868102334), [runtime smoke](https://github.com/xxxghostfacekidxxx-glitch/Knightfall/actions/runs/46868298864). [Ownership audit](https://github.com/xxxghostfacekidxxx-glitch/Knightfall/actions/runs/46868102298) and [authorization audit](https://github.com/xxxghostfacekidxxx-glitch/Knightfall/actions/runs/46868102572) blocked by unavailable test-account credentials. No authenticated acceptance claim.
- Wave sequencing: W01 before true continued training/host deployment; W02/W03/W04 parallel where dependencies allow; W05–W07 can proceed independently; W08 gate requires validated evidence, no automatic promotion. No paid provisioning authorized by this outline.

## 2026-12-07 — Wave 05 deterministic routing and usage regression

Existing live task **#281 — MC-W05-01 Native tool selection and routing** remains in progress. Source and CI evidence now cover the following bounded improvement:

- `backend/chaos-intent-router.mjs` routes explicit personal message requests, including “Show my messages”, directly to the signed-in member's read-only `user.inbox` capability. This avoids the optional tool-planner call for that clear request; the normal response generation and server-side capability checks remain in place.
- `backend/chaos-intent-router.test.mjs` now covers direct planner bypass for six private request types: notifications, inbox/messages, profile, personal bots, accepted shared handoff and private journal. Tests assert one model response call, one scoped handler call and the verified session ID.
- The full Miss Chaos test run also exposed a stale expected `researchMethod` string in `backend/chaos-order100-research-curriculum.test.mjs`. The implementation already reported the expanded persisted-arXiv-citation contract; the test expectation was aligned without changing research behavior.

Source commits: `7667ff0313212d2a89a6eb3213f006c4a04bdb9a` (router), `889fc75a8bc2093a6f057756d8b5f847afec2743` (routing tests), and `32f762b0dfaf375d10154da8ffd1efec7ba2cd1f` (stale research assertion).

**Verified:** Miss Chaos and offline-bot tests, Miss Chaos Tests, Knightfall smoke/regression tests, and Pages preflight all completed successfully on `32f762b0dfaf375d10154da8ffd1efec7ba2cd1f`.

**Not yet deployed:** the production API Worker release is a deliberate manual workflow (`.github/workflows/deploy-api.yml`). CI success is not deployment evidence. No D1 migration is required for these code-only changes. Next: run the authorized Worker release, verify its deployed revision, then complete authenticated member/partner/admin/GOD acceptance. Keep task #281 open until that release and acceptance evidence exist.

## December 7 — Knowledge-to-Action integration

Implemented on `main`:
- `backend/src/order100-knowledge-to-action.mjs` routes a substantive query to up to three matching research specialists and assembles a bounded evidence brief from screened references, approved shared lessons, verified episodic experiences, Lord Vader-private archive matches (Lord Vader only), and persisted live-paper metadata.
- `backend/chaos-order66-context.mjs` injects the brief into Lord Vader private companion context. Its exported `sharedKnowledgeToActionContext` supplies the shared-only brief to Admin and accepted Inquisitor/partner private companion modes.
- `backend/src/index.js` wires shared-only retrieval into Admin and Inquisitor companion inference. Public mode does not receive private companion context. Lord Vader-only archive material is not included in the shared brief.
- `/api/god/eye/tools/knowledge/brief` (under the existing Eye tool review authorization) provides a read-only Lord Vader evidence inspection endpoint. It does not train model weights or execute code.
- Verified experience memory remains quality-gated: only records explicitly marked verified are eligible for reuse. Coding exercises can create verified episodes after the independent validation cases pass; research collection and peer metadata assessments are recorded as unverified, advisory history.

Verification:
- CI run `47849360835` Miss Chaos Tests: all jobs passed, including tests, independent native tools, attention and source compiler.
- CI run `47849360641` Miss Chaos/offline bot tests: passed.
- CI run `47849360943` Pages preflight release guard: passed.
- Static/regression checks exposed stale Chaosphere test expectations (literal escaped newlines, old voice-bag name, and an obsolete cache-buster format). Corrected in `134ea4047926a1c72a68857d8e39d57b82059335`, `b3d0b0804a863bcf6918120951e4a6ddccd267f2`, and `da5157bfb433b8fd2f68d4bbdb88d6c86cba1f04`.
- Final CI run `47850142825` static/regression: passed, including JavaScript syntax, Chaosphere checks, stylesheet/catalog checks and focused regression tests.
- Final CI run `47850142963` Pages preflight release guard: passed.
- No production deployment or device-level verification is claimed. Follow the manual release process and verify the deployed Worker/Pages build before marking deployment complete.

Next acceptance work:
1. Complete the latest focused regression run and resolve any remaining failures.
2. Verify the shared and Lord Vader-only retrieval paths against authenticated Admin, Inquisitor and Lord Vader sessions, including negative permission checks.
3. Verify the manual deployment and exercise one substantive request in each private companion; confirm source evidence appears and no Lord Vader-private archive data crosses into Admin/Inquisitor.
4. Keep model-weight training separate. Promote no research metadata or unverified task history into reusable verified experience.
