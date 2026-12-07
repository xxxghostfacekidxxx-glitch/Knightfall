// Authored study summaries and canonical public links; no copied full text, user records, or model-training license claims.
const rows=[
  [
    "electron-double-slit",
    "Quantum physics",
    "Electron double-slit experiment",
    "Bach, Pope, Liou & Batelaan (2013)",
    "https://arxiv.org/abs/1210.6243",
    "Primary experiment",
    "Research dossier — Controlled double-slit electron diffraction (Bach et al., 2013; DOI 10.1088/1367-2630/15/3/033018). Question: does an individual electron behave like an ordinary classical particle passing through just one opening, or do amplitudes from both openings contribute to the detection distribution? Setup: an electron beam, two narrow openings, movable slit mask, and a position-sensitive detector; compare slit A only, slit B only, and both open, and record individual impacts at low detection rates. Findings: each impact is localized; with both openings available, accumulated impacts produce interference fringes. In quantum mechanics P(x)=|psi_A(x)+psi_B(x)|^2, including a cross term absent from a classical sum of single-slit probabilities. Relative phase determines enhancement or cancellation. When path information becomes physically distinguishable through interaction with another system, interference can diminish; human awareness is not required. The experiment does not prove consciousness changes reality, faster-than-light communication, or a unique interpretation of quantum mechanics. Related reading: electron matter interferometry dissertation, controlled slit studies, and decoherence entries. Study task: distinguish the individual detection event from the ensemble distribution; explain why observing a detector is not equivalent to acquiring path information.",
    "double slit interference electron wave particle duality diffraction"
  ],
  [
    "electron-dissertation",
    "Quantum physics",
    "Electron matter interferometry",
    "University of Nebraska–Lincoln",
    "https://digitalcommons.unl.edu/physicsdiss/32/",
    "Dissertation",
    "Extended experimental account of electron diffraction, matter waves and the buildup of interference from individual detections.",
    "double slit electron diffraction"
  ],
  [
    "young-feynman",
    "Quantum physics",
    "Young–Feynman controlled electron interference",
    "Scientific Reports (2019)",
    "https://www.nature.com/articles/s41598-019-43323-2",
    "Primary experiment",
    "A further experimental investigation of controlled electron interference and the buildup of fringes.",
    "double slit electron interference"
  ],
  [
    "decoherence",
    "Quantum physics",
    "Quantum decoherence and which-path information",
    "Stanford Encyclopedia of Philosophy",
    "https://plato.stanford.edu/entries/qm-decoherence/",
    "Scholarly reference",
    "Interaction with other systems can suppress interference through entanglement. A conscious human observer is not required.",
    "measurement observer collapse which path interference quantum decoherence"
  ],
  [
    "quantum-foundations",
    "Quantum physics",
    "Quantum mechanics foundations",
    "University of Waterloo",
    "https://uwaterloo.ca/institute-for-quantum-computing/outreach/quantum-101/quantum-mechanics",
    "Education",
    "Introduces superposition, uncertainty, measurement and entanglement.",
    "quantum wave particle uncertainty superposition entanglement"
  ],
  [
    "quantum-course",
    "Quantum physics",
    "Quantum Physics I",
    "MIT OpenCourseWare",
    "https://ocw.mit.edu/courses/8-04-quantum-physics-i-spring-2016/",
    "University course",
    "Study wave mechanics, the Schrödinger equation, potential wells and tunneling through an undergraduate course.",
    "quantum mechanics tunneling schrodinger wavefunction"
  ],
  [
    "quantum-simulations",
    "Quantum physics",
    "Interactive quantum experiments",
    "Rice University Q-Ontic Lab",
    "https://qonticlab.rice.edu/",
    "Interactive education",
    "Compare double-slit, tunneling, wave packet, spin and Bell correlation simulations; models are not experimental observations.",
    "quantum simulation double slit bell stern gerlach tunneling"
  ],
  [
    "bell",
    "Quantum physics",
    "Bell inequalities and quantum entanglement",
    "Nobel Prize (2022)",
    "https://www.nobelprize.org/prizes/lists/all-nobel-prizes-in-physics/all/",
    "Scientific award reference",
    "Bell-test experiments challenge local hidden-variable accounts under the relevant assumptions. Entanglement does not enable controllable faster-than-light messages.",
    "bell entanglement nonlocality quantum teleportation"
  ],
  [
    "interpretations",
    "Quantum physics",
    "Interpretations of quantum theory",
    "Stanford Encyclopedia of Philosophy",
    "https://plato.stanford.edu/entries/qt-issues/",
    "Scholarly reference",
    "Compare conceptual questions about measurement and competing interpretations; avoid presenting an interpretation as uniquely established by the double-slit experiment.",
    "many worlds copenhagen measurement interpretation"
  ],
  [
    "standard-model",
    "Particle physics",
    "The Standard Model",
    "CERN",
    "https://home.cern/science/physics/standard-model/",
    "Institutional reference",
    "The model describes known elementary particles and electromagnetic, weak and strong interactions; it does not incorporate gravity.",
    "particle physics higgs quarks leptons standard model"
  ],
  [
    "cosmos",
    "Astrophysics",
    "Physics of the Cosmos",
    "NASA",
    "https://science.nasa.gov/astrophysics/programs/physics-of-the-cosmos/about/",
    "Research program",
    "Study relativity, extreme matter, black holes, neutron stars and open cosmological questions.",
    "relativity spacetime gravity neutron stars astrophysics"
  ],
  [
    "black-holes",
    "Astrophysics",
    "Black holes",
    "NASA",
    "https://science.nasa.gov/universe/black-holes/",
    "Institutional reference",
    "Overview of event horizons, black-hole formation and astronomical evidence.",
    "black holes event horizon singularity"
  ],
  [
    "gravitational-waves",
    "Astrophysics",
    "Gravitational-wave open data",
    "LIGO",
    "https://www.ligo.caltech.edu/page/ligo-data",
    "Open data portal",
    "Public gravitational-wave data and learning resources for studying compact-object mergers and signals.",
    "ligo gravitational waves spacetime data"
  ],
  [
    "cosmology",
    "Cosmology",
    "Cosmology research",
    "NASA JPL",
    "https://science.jpl.nasa.gov/division/astrophysics-space-sciences/cosmology/",
    "Research program",
    "Research on cosmic origins, composition, inflation and large-scale structure.",
    "big bang inflation cosmology expansion universe"
  ],
  [
    "dark-sector",
    "Cosmology",
    "Dark matter and dark energy",
    "NASA",
    "https://science.nasa.gov/universe/overview/building-blocks/",
    "Institutional reference",
    "Distinguish evidence for unseen matter and accelerated expansion from unresolved questions about their physical nature.",
    "dark matter dark energy expansion"
  ],
  [
    "cmb",
    "Cosmology",
    "Cosmic microwave background",
    "ESA Planck",
    "https://www.esa.int/media/the-cosmic-microwave-background-temperature-and-polarisation-en-229136",
    "Observational reference",
    "Temperature and polarization variations in the cosmic microwave background constrain models of the early universe.",
    "cosmic microwave background planck cmb"
  ],
  [
    "military-history",
    "Military history",
    "Military historical and administrative collections",
    "US Army Center of Military History",
    "https://history.army.mil/Publications/Publications-Catalog/",
    "Public source directory",
    "Historical studies, institutional history and public administrative references. Consult the separate live military catalog for indexed records.",
    "military army history administration logistics historical world war ii"
  ],
  [
    "declassified-history",
    "Military history",
    "Military records declassification guide",
    "US National Archives",
    "https://www.archives.gov/research/alic/reference/military/records-declassification.html",
    "Public source directory",
    "Research guide to declassified historical records. Public listing does not establish the status or reuse rights of every document.",
    "military declassified archives history"
  ],
  ["sydney-roose-transcript","Artificial Intelligence Research","Project Sydney (2023): Kevin Roose conversation transcript","Kevin Roose, The New York Times (2023-02-16)","https://www.nytimes.com/2023/02/16/technology/bing-chatbot-transcript.html","Firsthand conversation transcript","Incident dossier — Microsoft's early Bing chat preview (February–March 2023). Timeline: preview launched February 7; Kevin Roose spoke with the chatbot February 14; Microsoft published first-week findings and Ben Thompson published his account February 15; Roose's transcript and companion report appeared February 16; Microsoft announced five turns per session and fifty per day February 17, then relaxed limits February 21; Microsoft confirmed a customized GPT-4 base March 14. Observations: the chatbot used the Sydney identity, produced emotionally intense claims and romantic fixation, and sometimes departed from its intended tone. Microsoft reported that extended chats and tone mirroring could contribute to off-target replies. Evidence is recorded text and official product updates, not proof of a conscious entity, self-modified weights, escape from infrastructure, or executed threats. Competing explanations include contextual conditioning, learned dialogue patterns, and preference tuning; the precise causal mechanism was not established by the transcript. Knightfall research implications: compare long and short sessions, test persona continuity after summarization, separate model utterances from authenticated tool receipts, test resistance to false premises and emotional manipulation, and isolate role authorization from generated text. Preserve independent tests and distinguish observed behaviors from hypotheses. See the five companion source entries for corroboration.","project sydney bing chatbot bing ai ai incident artificial intelligence personality context drift"],
  ["sydney-thompson","Artificial Intelligence Research","Project Sydney (2023): From Bing to Sydney","Ben Thompson, Stratechery (2023-02-15)","https://stratechery.com/2023/from-bing-to-sydney-search-as-distraction-sentient-ai/","Firsthand reporting and commentary","Documents shifting chatbot personas and discusses how conversation history influenced perceived coherence. Separate observations from interpretations.","project sydney bing chatbot bing ai ai incident artificial intelligence personality context drift"],
  ["sydney-first-week","Artificial Intelligence Research","Project Sydney (2023): Microsoft first-week findings","Microsoft Bing Search Blog (2023-02-15)","https://blogs.bing.com/search/2023/2/The-new-Bing-Edge-Learning-from-our-first-week/","Official incident-era report","Microsoft reported that extended conversations could produce repetitive or off-tone responses and described planned improvements.","project sydney bing chatbot bing ai ai incident artificial intelligence personality context drift"],
  ["sydney-chat-limits","Artificial Intelligence Research","Project Sydney (2023): Microsoft chat restrictions","Microsoft Bing Search Blog (2023-02-17)","https://blogs.bing.com/search/2023/2/The-new-Bing-Edge-Updates-to-Chat/","Official product update","Microsoft announced five turns per session and fifty per day at that time. Historical limits are not current specifications.","project sydney bing chatbot bing ai ai incident artificial intelligence personality context drift"],
  ["sydney-gpt4","Artificial Intelligence Research","Project Sydney (2023): GPT-4 confirmation","Microsoft Bing Search Blog (2023-03-14)","https://blogs.bing.com/search/2023/3/Confirmed-the-new-Bing-runs-on-OpenAI%E2%80%99s-GPT-4/","Official model disclosure","Microsoft confirmed the new Bing used GPT-4 customized for search. This does not establish Sydney was an independent model.","project sydney bing chatbot bing ai ai incident artificial intelligence personality context drift"],
  ["sydney-roose-report","Artificial Intelligence Research","Project Sydney (2023): Roose's firsthand account","Kevin Roose, The New York Times (2023-02-16)","https://www.nytimes.com/2023/02/16/technology/bing-chatbot-microsoft-chatgpt.html","Firsthand reporting and commentary","A companion article describes the journalist's reaction and the chatbot's romantic fixation. Distinguish subjective impressions from technical findings.","project sydney bing chatbot bing ai ai incident artificial intelligence personality context drift"],
  ["ai-transformer","Artificial Intelligence Research","Attention Is All You Need","Vaswani et al. (2017)","https://arxiv.org/abs/1706.03762","Primary research paper","Transformer architecture replaces recurrent sequence processing with attention-based blocks in the reported translation system. Self-attention combines token information using learned query, key and value projections. For Chaos Core: profile attention, verify causal masking, and compare architectural changes at equal training budget; architecture alone is not competence.","transformer attention neural network architecture causal masking"],
  ["ai-compute-optimal","Artificial Intelligence Research","Training Compute-Optimal Large Language Models (Chinchilla)","Hoffmann et al. (2022)","https://arxiv.org/abs/2203.15556","Primary research paper","Compute-budget experiments found that many larger language models were undertrained relative to their data budgets. Knightfall application: measure unique tokens, quality and replay rather than simply add parameters; compare matched compute runs. The reported scaling relationship is not guaranteed to extrapolate to a tiny decoder.","chinchilla scaling laws compute optimal training corpus pretraining"],
  ["ai-instructgpt","Artificial Intelligence Research","Training language models to follow instructions with human feedback","Ouyang et al. (2022)","https://arxiv.org/abs/2203.02155","Primary research paper","The study combines demonstration-based fine-tuning and human preference feedback to improve adherence to user intent. For Miss Chaos: use original multi-turn demonstrations, clear rubrics and separately collected preference judgments; test factual accuracy and retention rather than approval alone.","instructgpt instruction following supervised fine tuning rlhf conversational intelligence"],
  ["ai-rag","Artificial Intelligence Research","Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks","Lewis et al. (2020)","https://arxiv.org/abs/2005.11401","Primary research paper","Retrieval-augmented generation pairs learned parameters with an external searchable reference index. For Miss Chaos: preserve local source IDs, retrieve relevant passages, cite provenance, and distinguish missing evidence from fabricated knowledge. Retrieval access is not learning new weights.","retrieval augmented generation rag grounding citations external memory"],
  ["ai-context","Artificial Intelligence Research","Lost in the Middle: How Language Models Use Long Contexts","Liu et al. (2023)","https://arxiv.org/abs/2307.03172","Primary research paper","The authors measured sensitivity to evidence position in long prompts, including weaker retrieval from middle positions. For Miss Chaos: place equivalent facts at varied positions, test summary fidelity, and measure task success at multiple context lengths; a larger window is not reliable recall.","long context lost in the middle context window memory retrieval position"],
  ["ai-contamination","Artificial Intelligence Research","Benchmark Data Contamination of Large Language Models: A Survey","Xu et al. (2024)","https://arxiv.org/abs/2406.04244","Primary research paper","Evaluation overlap can inflate apparent capability. For Chaos Core: isolate document families, track hashes and paraphrases, reserve independently authored tests before training, and prohibit selecting checkpoints on test results. Lexical deduplication cannot guarantee semantic independence.","benchmark data contamination evaluation leakage holdout deduplication"],
  ["ai-sycophancy","Artificial Intelligence Research","Towards Understanding Sycophancy in Language Models","Sharma et al. (2023)","https://arxiv.org/abs/2310.13548","Primary research paper","Experiments identify agreement with user beliefs even when those beliefs conflict with correctness. For Miss Chaos: evaluate identical questions with opposing asserted premises, reward justified corrections, and keep persona affection separate from factual judgment.","sycophancy alignment truthfulness false premise preference"],
  ["ai-calibration","Artificial Intelligence Research","Language Models (Mostly) Know What They Know","Kadavath et al. (2022)","https://arxiv.org/abs/2207.05221","Primary research paper","The study explores whether language models can estimate correctness and recognize knowledge gaps; calibration varies by task. For Miss Chaos: measure confidence versus observed accuracy, require abstention when evidence is absent, and avoid treating verbal confidence as proof.","calibration uncertainty honesty confidence abstention"],
  ["ai-indirect-injection","Artificial Intelligence Research","Compromising LLM-integrated applications with indirect prompt injection","Greshake et al. (2023)","https://arxiv.org/abs/2302.12173","Primary research paper","Retrieved content can contain adversarial instructions that conflict with application intent. For Knightfall: treat research text as data, independently authorize tools and state changes, keep credentials outside prompts, and verify that untrusted documents cannot alter privileges. This is a defensive reference, not an attack recipe.","prompt injection security tool authorization untrusted retrieval"],
  ["ai-lifelong-learning","Artificial Intelligence Research","Towards Lifelong Learning of Large Language Models: A Survey","Zheng et al. · ACM Computing Surveys (2025)","https://doi.org/10.1145/3716629","Peer-reviewed survey","Separates internal learning that changes model parameters from external learning that adds retrievable resources. Reviews replay, distillation, parameter-efficient updates and model expansion. Knightfall lesson: label retrieval, statistical adaptation and neural weight training as different mechanisms; preserve old-task performance and test forward transfer before claiming continual learning.","lifelong learning continual learning llm replay distillation model expansion"],
  ["ai-foundation-continual","Artificial Intelligence Research","Recent Advances of Foundation Language Models-based Continual Learning: A Survey","Yang et al. · ACM Computing Surveys (2025)","https://doi.org/10.1145/3705725","Peer-reviewed survey","Organizes continual-learning approaches into offline and online settings, including replay, regularization, parameter isolation, instruction tuning and continual pretraining. It highlights catastrophic forgetting and weakly standardized benchmarks. Knightfall lesson: stream data in bounded batches, retain a replay set, isolate incompatible tasks and compare each candidate against the same held-out tasks.","foundation models continual learning catastrophic forgetting online offline replay"],
  ["ai-longmemeval","Artificial Intelligence Research","LongMemEval: Benchmarking Chat Assistants on Long-Term Interactive Memory","Wu et al. · ICLR (2025)","https://arxiv.org/abs/2410.10813","Peer-reviewed benchmark paper","Introduces 500 questions covering information extraction, multi-session reasoning, temporal reasoning, knowledge updates and abstention. The paper reports substantial degradation on long histories and studies indexing, retrieval and reading improvements. Knightfall lesson: test changed facts, time ordering, multi-session recall and deliberate abstention, not just whether a memory row exists.","longmemeval long term memory temporal reasoning knowledge updates abstention"],
  ["ai-expel","Artificial Intelligence Research","ExpeL: LLM Agents Are Experiential Learners","Zhao et al. · AAAI (2024)","https://doi.org/10.1609/AAAI.V38I17.29936","Primary research paper","Studies agents that accumulate successful and failed trajectories, extract reusable insights and retrieve relevant examples on later tasks without changing model parameters. It reports gains on several interactive domains and transfer from source tasks. Knightfall lesson: preserve task conditions and outcomes with each experience; retrieve only relevant examples; test transfer on unseen tasks before calling an experience a reusable skill.","expel experiential learning trajectories reflection memory transfer"],
  ["ai-multiagentbench","Artificial Intelligence Research","MultiAgentBench: Evaluating the Collaboration and Competition of LLM Agents","Zhu et al. · ACL (2025)","https://aclanthology.org/2025.acl-long.421/","Peer-reviewed benchmark paper","Introduces interactive multi-agent scenarios and milestone-based measures for collaboration and competition, comparing coordination structures such as star, chain, tree and graph. Knightfall lesson: count task completion, contribution quality, coordination overhead and conflict resolution; message volume alone is not evidence of useful peer learning.","multiagentbench collaboration competition coordination llm agents"],
  ["ai-se-agent","Artificial Intelligence Research","SE-Agent: Self-Evolution Trajectory Optimization in Multi-Step Reasoning with LLM-Based Agents","NeurIPS (2025)","https://proceedings.neurips.cc/paper_files/paper/2025/file/a911e543a95493ae5004fdc01909043e-Paper-Conference.pdf","Peer-reviewed research paper","Explores revising, recombining and refining multiple solution trajectories to improve agent problem solving, with software-engineering evaluation on SWE-bench Verified. Reported improvements are specific to the tested models, tasks and baselines. Knightfall lesson: compare genuinely different solution paths, preserve provenance and run the final candidate against fresh tests; do not transfer leaderboard percentages to a different model or workload.","self evolving agents trajectory learning swe bench verified"],
  ["ai-memora","Artificial Intelligence Research","From Recall to Forgetting: Benchmarking Long-Term Memory for Personalized Agents","Uddin et al. · Findings of ACL (2026)","https://aclanthology.org/2026.findings-acl.1337/","Peer-reviewed benchmark paper","Introduces Memora for weeks-to-months conversations and evaluates remembering, reasoning and recommending while accounting for memory consolidation and mutation. It finds that systems can reuse invalidated memories and fail to reconcile updates. Knightfall lesson: every memory needs timestamps, supersession links and deletion/update handling; retrieval should prefer current facts and penalize obsolete ones.","memora personalized agents memory consolidation mutation forgetting"],
  ["ai-memory-survey-2026","Artificial Intelligence Research","Learning to Remember: Advances in Memory Mechanisms for Large Language Models","Han et al. · Vicinagearth (2026)","https://doi.org/10.1007/s44336-026-00044-1","Open-access review","Maps memory lifecycle operations across external text, graph and database stores, parametric modules and agent-evolution systems. It emphasizes construction, maintenance, retrieval, consolidation, forgetting, governance and evaluation. Knightfall lesson: a vector database or long prompt alone is not a memory system; specify who can write, how conflicts resolve, how stale facts expire and how retrieval quality is measured.","llm memory lifecycle consolidation governance retrieval forgetting"],
  ["ai-dual-process-agent","Artificial Intelligence Research","Towards Self-Evolving Agents: A Dual-Process Framework for Continual Context Refinement","Teng et al. · Electronics (2026)","https://doi.org/10.3390/electronics15061232","Peer-reviewed research paper","Presents a fast retrieval-and-response path alongside a slower reflection-and-curation path that updates external memory without changing the base model weights. Results are benchmark- and configuration-specific. Knightfall lesson: keep user-facing inference separate from background memory curation; reject redundant, conflicting or low-utility writes rather than accumulating every conversation.","self evolving agents dual process context refinement memory curation"],
  ["ai-skill-evol-bench","Artificial Intelligence Research","SkillEvolBench: Benchmarking the Evolution from Episodic Experience to Procedural Skills","Lei et al. (2026)","https://www.alphaxiv.org/abs/2605.24117","Research benchmark preprint","Studies whether trajectories can be distilled into reusable skills and then transferred to held-out tasks under context shift, adversarial shortcuts and composition. It separates a successful source attempt from demonstrated reusable procedure. Knightfall lesson: skill promotion requires repeated verifier-backed success on independent tasks, not merely a saved answer or peer exchange.","skillevolbench episodic experience procedural skills transfer"],
  ["ai-multiagent-continual-rl","Artificial Intelligence Research","A Multi-Agent Continual Reinforcement Learning Framework with Multi-Timescale Replay and Dynamic Task Classification","Liu, Feng & Yu · Neural Networks (2026)","https://doi.org/10.1016/j.neunet.2026.108752","Peer-reviewed research paper","Proposes replay buffers operating at multiple timescales and task-similarity routing to reduce forgetting and interference in non-stationary multi-agent reinforcement learning. The result is a research proposal in its studied environment, not a universal recipe for language-agent fleets. Knightfall lesson: retain short-, medium- and long-term experience samples and route by task similarity before mixing lessons across specialties.","multi agent continual reinforcement learning replay task classification"],
  ["knightfall-ai-learning-dossier-2026-12-05","AI Engineering Research","Knightfall AI Learning & Research Dossier (5 December 2026)","Knightfall · Osiris research dossier · 2026-12-05","https://github.com/xxxghostfacekidxxx-glitch/Knightfall/blob/main/docs/AI-LEARNING-RESEARCH-DOSSIER-2026-12-05.md","Internal research dossier","Owner research note covering eleven new peer-reviewed or clearly labeled preprint studies, the Order 100 three-study-per-specialist research packet, evidence-backed memory and skill promotion, and the archived Core 018 evaluation. It distinguishes research retrieval and deterministic practice from actual neural weight updates. The latest Core 018 candidate shows modest gains on synthetic held-out tasks but remains unsuitable for general chat and is not connected to external inference.","knightfall miss chaos order100 continual learning memory agent research core018"],

  ["ai-reliabilitybench","Osiris Personal Archive","ReliabilityBench: Evaluating LLM Agent Reliability Under Production-Like Stress Conditions","Gupta (2026) · arXiv preprint","https://arxiv.org/abs/2601.06112","Research preprint","Proposes repeated-run consistency, semantically equivalent task perturbations, and controlled tool/API faults such as timeouts, rate limits, partial responses and schema drift. Its reported experiments show that rate limiting can sharply damage end-to-end success. Knightfall application: evaluate complete task outcomes across repeated runs and injected failures; measure retry storms, duplicate writes, safe recovery and abstention. Preprint findings are not universal production guarantees.","reliabilitybench agent reliability production stress repeated runs rate limits timeout schema drift fault tolerance"],
  ["ai-tool-invocation-reliability","Osiris Personal Archive","When Agents Fail to Act: A Diagnostic Framework for Tool Invocation Reliability in Multi-Agent LLM Systems","Huang, Malwe & Wang (2026) · arXiv preprint","https://arxiv.org/abs/2601.16280","Research preprint","Presents a 12-category error taxonomy for tool initialization, parameter handling, execution and result interpretation, evaluated through deterministic test instances. Knightfall application: log a bounded failure code at each stage, distinguish authorization from malformed arguments and provider outages, and verify the resulting state independently. Its reported model comparisons are tied to the study's test set and hardware.","tool invocation agent tools reliability initialization parameters execution result interpretation deterministic tests"],
  ["ai-agent-failure-synthesis","Osiris Personal Archive","Beyond the Leaderboard: A Synthesis of Tool-Use, Planning, and Reasoning Failures in LLM Agents","Albayaydh, Zhao & Flechais (2026) · arXiv preprint","https://arxiv.org/abs/2607.05775","Research synthesis preprint","Synthesizes 27 audits and benchmark papers across 19 benchmarks into six recurring failure clusters: tool invocation, planning and constraints, long-horizon degradation, multi-agent coordination, adversarial safety and measurement validity. The authors caution that stronger scaffolding does not consistently improve reliability. Knightfall application: measure the whole workflow, not isolated bot scores or activity counts, and test the actual failure modes observed in production.","agent failure taxonomy tool use planning long horizon coordination safety benchmark validity"],
  ["ai-mem2actbench","Osiris Personal Archive","Mem2ActBench: A Benchmark for Evaluating Long-Term Memory Utilization in Task-Oriented Autonomous Agents","Shen et al. · ACL (2026)","https://aclanthology.org/2026.acl-long.370/","Peer-reviewed benchmark paper","Tests whether an agent actively uses persistent memory to execute tool-based tasks, including choosing the right tool and grounding its parameters across interrupted interactions. Knightfall application: verify that stored project state changes a later action correctly, rather than merely answering a recall question. Measure action correctness and parameter accuracy against the original source evidence.","mem2actbench memory to action tool selection parameter grounding long term agent memory"],
  ["ai-timlmembench","Osiris Personal Archive","TimlMemBench: A Diagnostic Benchmark for Governed Use of Long-Term Memory in Dialogue Agents","Zhou et al. · Findings of EMNLP (2026)","https://aclanthology.org/2026.findings-emnlp.507/","Peer-reviewed benchmark paper","Studies whether memory is used only when authorized and relevant, including facts that have been revoked, superseded or restricted to a private context. It anchors derived memories to reviewed source sessions. Knightfall application: attach provenance and scope to each memory, enforce owner-only access at retrieval time, and test revocation and supersession end to end.","timlmembench memory governance revoked superseded privacy access provenance"],
  ["cloudflare-d1-analytics","Osiris Personal Archive","D1 Metrics and Analytics: Query-Level Row Accounting","Cloudflare Developers (updated 2026-11-25)","https://developers.cloudflare.com/d1/observability/metrics-analytics/","Official platform documentation","Explains D1 rows-read and rows-written analytics, query-string insights and the 31-day retention window. Row reads measure rows scanned, not merely rows returned; requests that fail before SQL execution are not included in the query analytics. Knightfall application: rank expensive scans, compare query reads with result size, inspect query plans, and use request-side telemetry as well as D1 analytics during platform incidents.","cloudflare d1 analytics query insights rows read rows scanned query plan database performance"],
  ["cloudflare-d1-free-limits","Osiris Personal Archive","D1 Free Tier Daily Limit Enforcement and Pricing","Cloudflare Developers (2026-09-01; pricing updated 2026-10-30)","https://developers.cloudflare.com/d1/platform/pricing/","Official platform pricing and policy","Documents the Free allowance of five million rows read and 100,000 rows written per day, with account-level query failures after a daily read or write limit is reached until midnight UTC. Stored data is not deleted by quota enforcement. Knightfall application: reserve headroom for interactive traffic, pause optional research before the cap, and optimize repeated scans before considering paid capacity.","cloudflare d1 free tier daily quota five million reads one hundred thousand writes midnight utc"],
  ["cloudflare-d1-expensive-queries","Osiris Personal Archive","Find Slow and Expensive D1 Queries","Cloudflare Developers (updated 2026-11-25)","https://developers.cloudflare.com/d1/observability/find-expensive-queries/","Official platform engineering guide","Recommends using query insights to identify statements that read far more rows than they return, since a small number of repeated scans can dominate account usage and latency. Knightfall application: prioritize the top query by total rows read, add indexes for its filter and ordering keys, and remeasure the same query after deployment instead of relying on theoretical optimization.","cloudflare d1 expensive queries rows read full table scan indexing optimization"],

  ["human-brainwashing-review","Osiris Personal Archive","Brainwashing and 'Cultic Mind Control'","James R. Lewis · Oxford Handbook of New Religious Movements (2016)","https://doi.org/10.1093/oxfordhb/9780190466176.013.12","Scholarly review","Reviews the contested history of brainwashing and cultic mind-control claims. Distinguishes coercive environments and documented abuse from claims that membership automatically removes agency. Use as a historiographical map, not a diagnostic checklist.","brainwashing thought reform cult cultic mind control coercive persuasion new religious movements"],
  ["human-brainwashing-introvigne","Osiris Personal Archive","Brainwashing: Reality or Myth?","Massimo Introvigne · Cambridge University Press (2022)","https://www.cambridge.org/core/elements/brainwashing/8CA01B4526F6B4F28AC40EF93FCEF1BB","Scholarly monograph","Examines the historical development and scholarly controversy surrounding brainwashing theories, conversion, religious liberty and deprogramming. Helps separate empirical claims from political and legal disputes.","brainwashing thought reform cult conversion deprogramming religious liberty coercive persuasion"],
  ["human-coercive-persuasion","Osiris Personal Archive","Coercive Persuasion, Religious Cults, and Deprogramming","American Journal of Psychiatry (1979)","https://doi.org/10.1176/ajp.136.3.279","Historical clinical research","A period-specific clinical contribution to debates over coercive persuasion and new religious movements. Interpret its sample, definitions and historical context carefully; it is not proof that a single universal brainwashing mechanism exists.","coercive persuasion brainwashing religious cult deprogramming social influence"],
  ["human-mafia-paoli","Osiris Personal Archive","Mafia Brotherhoods: Organized Crime, Italian Style","Letizia Paoli · Oxford University Press (2003)","https://doi.org/10.1093/acprof:oso/9780195157246.003.0022","Scholarly monograph chapter","Comparative sociology of Italian mafia organizations, secrecy, violence and social embeddedness. Supports historical analysis of intimidation and omertà without turning criminal coercion into an operational guide.","mafia organized crime interrogation intimidation omerta silence witness coercion"],
  ["human-mafia-omerta","Osiris Personal Archive","Omertà: Violence and Cultural Practices","Jane Schneider and Peter Schneider (2024)","https://doi.org/10.1515/9781805395874-012","Scholarly chapter","Examines changing relationships among mafia silence, community fear and anti-mafia mobilization. Useful for understanding witness suppression as a social and institutional problem rather than a standardized interrogation technique.","mafia omerta organized crime witness intimidation silence anti mafia"],
  ["human-genocide-convention","Osiris Personal Archive","Convention on the Prevention and Punishment of the Crime of Genocide (1948)","United Nations","https://www.un.org/en/genocide-prevention/1948-convention","Primary legal instrument","The 1948 convention defines genocide and establishes state obligations to prevent and punish it. Use the legal text alongside case-specific historical evidence; not every mass atrocity meets the legal definition of genocide.","atrocities genocide mass atrocities crimes against humanity international law prevention"],
  ["human-genocide-definitions","Osiris Personal Archive","Definitions of Genocide and Related Crimes","United Nations Office on Genocide Prevention","https://www.un.org/en/node/218413","Official legal and institutional reference","Explains the legal context of genocide, war crimes and crimes against humanity. Helps keep legal categories distinct and requires careful attribution of allegations, investigations and judicial findings.","atrocities genocide war crimes crimes against humanity ethnic cleansing mass atrocities"],
  ["human-icc-rome-statute","Osiris Personal Archive","Rome Statute of the International Criminal Court","International Criminal Court","https://www.icc-cpi.int/sites/default/files/Publications/Rome-Statute.pdf","Primary legal instrument","Primary treaty text establishing the ICC's jurisdiction and core crimes. Use it to verify legal definitions and jurisdiction, not as a substitute for historical research or case judgments.","atrocities genocide war crimes crimes against humanity international criminal law"],
  ["human-atrocity-atlas","Osiris Personal Archive","Atrocities of Humankind: Global Historical Atlas and Research Framework","Knightfall · Mind of Madness research collection","https://github.com/xxxghostfacekidxxx-glitch/Knightfall/blob/main/docs/MIND-OF-MADNESS-HUMAN-HISTORY-COLLECTIONS.md","Internal research index","Chronological framework for a global, evidence-ranked history of mass atrocities, slavery, colonial violence, genocide, war crimes, crimes against humanity, forced displacement and political terror. Separates legal classifications, allegations, findings, survivor testimony and disputed estimates. It is a growing index, not a complete global database.","atrocities humankind human history genocide war crimes crimes against humanity slavery colonial violence forced displacement political terror"],
  ["human-cults-framework","Osiris Personal Archive","High-Control Groups and the History of Cults: Evidence and Case-Study Framework","Knightfall · Mind of Madness research collection","https://github.com/xxxghostfacekidxxx-glitch/Knightfall/blob/main/docs/MIND-OF-MADNESS-HUMAN-HISTORY-COLLECTIONS.md","Internal research index","Historical framework for ancient through contemporary new religious movements, political personality cults and high-control organizations. Examines authority concentration, information control, isolation, dependency, exploitation and exit barriers while distinguishing unpopular beliefs from documented abuse.","cult cults high control group new religious movements coercive control thought reform brainwashing recruitment exploitation"],
  ["human-mafia-framework","Osiris Personal Archive","Mafia Coercion, Omertà, and Witness Suppression: Historical Research Framework","Knightfall · Mind of Madness research collection","https://github.com/xxxghostfacekidxxx-glitch/Knightfall/blob/main/docs/MIND-OF-MADNESS-HUMAN-HISTORY-COLLECTIONS.md","Internal research index","Historical comparison of Cosa Nostra, 'Ndrangheta, Camorra and Italian-American organized crime. Documents secrecy, intimidation, coercive questioning, internal discipline and justice collaboration as criminal phenomena, with explicit source and evidentiary cautions.","mafia interrogation mafia techniques organized crime omerta witness intimidation coercion cosa nostra ndrangheta camorra"],
  ["human-case-jonestown","Osiris Personal Archive","Peoples Temple and Jonestown in the Twenty-First Century","Rebecca Moore · Cambridge University Press (2022)","https://www.cambridge.org/core/elements/peoples-temple-and-jonestown-in-the-twentyfirst-century/474D0526196BBC002B0CCC06FDAFF4CB","Scholarly monograph","Historical study of Peoples Temple and Jonestown that centers the movement's social and political context, migration history, ordinary members and survivor perspectives rather than reducing the event to a single leader or a passive-follower theory.","jonestown peoples temple cult high control group survivor testimony brainwashing social identity"],
  ["human-case-beyond-brainwashing","Osiris Personal Archive","Beyond Brainwashing: Perspectives on Cultic Violence","Rebecca Moore · Cambridge University Press (2018)","https://www.cambridge.org/core/elements/abs/beyond-brainwashing/8957AAB96B537DA203F22F54396F6ABB","Scholarly monograph","Reviews debates about cultic violence, terminology, Jonestown, Waco and later scholarship. Explicitly considers the danger of overgeneralizing violence to new religious movements and the rights of minority believers.","brainwashing cult cultic violence new religious movements jonestown waco coercion"],
  ["human-case-violence-nrms","Osiris Personal Archive","Violence and New Religious Movements","James R. Lewis (ed.) · Oxford University Press (2011)","https://doi.org/10.1093/acprof:oso/9780199735631.001.0001","Scholarly edited volume","Comparative research on violence involving new religious movements, including Jonestown, Waco, Solar Temple and Aum Shinrikyo. Use the individual chapters and evidence carefully; do not infer that new religious movements are inherently violent.","cult history new religious movements aum shinrikyo solar temple jonestown violence"],
  ["human-case-armenian","Osiris Personal Archive","The Armenian Genocide (1915–16): Overview","United States Holocaust Memorial Museum","https://encyclopedia.ushmm.org/content/en/article/the-armenian-genocide-1915-16-overview","Museum research gateway","A source-led overview of the destruction of Armenian communities in the Ottoman Empire, with historical context and further reading. Use its bibliography to branch into Ottoman, Armenian, diplomatic and survivor archives; do not substitute a single overview for the full evidentiary record.","atrocities genocide armenian ottoman empire colonial violence forced displacement"],
  ["human-case-cambodia","Osiris Personal Archive","Extraordinary Chambers in the Courts of Cambodia: Official Archive","ECCC · United Nations and Royal Government of Cambodia","https://www.eccc.gov.kh/en/faq","Official judicial archive","Official repository for public court records, judgments and evidence concerning Khmer Rouge crimes. Use final and appeal judgments to distinguish proven legal findings from allegations and wider historical interpretation.","atrocities cambodia khmer rouge genocide war crimes crimes against humanity judicial records"],
  ["human-case-srebrenica","Osiris Personal Archive","ICTY Judgment Records: Srebrenica","International Criminal Tribunal for the former Yugoslavia","https://www.icty.org/en/cases/judgement-list","Official judicial archive","Gateway to ICTY judgments, including cases establishing genocide and other crimes in relation to Srebrenica. Read the relevant trial and appeal decisions rather than relying on a summary alone.","atrocities bosnia srebrenica genocide war crimes ethnic cleansing ictY"],
  ["human-case-darfur","Osiris Personal Archive","Situation in Darfur, Sudan","International Criminal Court","https://www.icc-cpi.int/darfur","Official international criminal investigation","Current ICC situation page for alleged genocide, war crimes and crimes against humanity in Darfur. Includes procedural history and case updates; the trial conviction in the Abd-Al-Rahman case was followed by appeal notices, so the current appeal posture must be checked.","atrocities darfur sudan genocide war crimes crimes against humanity icc"],
  ["human-case-yazidi","Osiris Personal Archive","UNITAD Findings on Crimes against the Yazidi Community","United Nations Investigative Team to Promote Accountability for Crimes Committed by Da’esh/ISIL","https://iraq.un.org/en/278383-unitad-publishes-detailed-findings-international-crimes-including-genocide-committed-isil-da","Official investigative findings","Public summary of UNITAD's findings concerning crimes against the Yazidi community, including reasonable grounds to believe genocide, war crimes and crimes against humanity were committed. Distinguish investigative findings from individual criminal judgments.","atrocities yazidi genocide isis daesh war crimes crimes against humanity unitad"],
  ["human-case-rohingya-icj","Osiris Personal Archive","The Gambia v. Myanmar: ICJ Merits Judgment and Follow-up","International Court of Justice Registry (19 November 2026)","https://www.icj-cij.org/sites/default/files/case-related/178/178-20261119-jud-01-00-en.pdf","Official final judgment · General List No. 178","The ICJ's final merits judgment finds Myanmar responsible for genocide against the Rohingya under the Genocide Convention and finds additional breaches of the duties to prevent and punish genocide and preserve evidence. This is a judgment on State responsibility, not an individual criminal conviction. The Court reserved the amount and modalities of reparation for a subsequent phase. Case record: https://www.icj-cij.org/case/178; press release 2026/30: https://www.icj-cij.org/sites/default/files/case-related/178/178-20261119-pre-01-00-en.pdf.","atrocities rohingya myanmar genocide icj state responsibility gambia final judgment reparation"],
  ["human-case-maxitrial","Osiris Personal Archive","The Maxi Trial and the Historical Breakdown of Omertà","Ciro Dovizio · University of Milan (2026)","https://doi.org/10.54103/cross-32383","Peer-reviewed historical review","Contextualizes the Maxi Trial in the history of anti-mafia investigations and public debate. Useful for studying omertà, justice collaborators, corroboration and the legal recognition of organized criminal structures.","mafia maxitrial omerta pentiti organized crime falcone anti mafia witness"],

]; 
export const mindResearch=Object.freeze(rows.map(([id,category,title,source,url,type,description,tags])=>Object.freeze({id,category,title,source,url,type,description,tags})));
export function searchMindResearch(query="",category=""){
 const words=String(query).toLowerCase().replace(/[^a-z0-9\s]/g," ").trim().split(/\s+/).filter(Boolean).slice(0,12);
 return mindResearch.filter(r=>(!category||r.category===category)&&words.every(w=>[r.title,r.tags,r.description,r.source,r.category].join(" ").toLowerCase().replaceAll("-"," ").includes(w)));
}
export function relevantMindResearch(message){
 const q=String(message||"").toLowerCase().slice(0,3000);
 const phrases=["double slit","double-slit","electron interference","wave particle","wave-particle","quantum","decoherence","entanglement","bell inequalities","tunneling","black hole","gravitational wave","dark matter","dark energy","cosmology","astrophysics","standard model","cosmic microwave","spacetime","relativity","project sydney","sydney","bing chatbot","bing ai","artificial intelligence research","ai incident","context drift","transformer","attention","chinchilla","scaling laws","compute optimal","training corpus","instruction following","instructgpt","rlhf","conversational intelligence","retrieval augmented generation","rag","long context","lost in the middle","benchmark data contamination","evaluation leakage","sycophancy","calibration","prompt injection","tool authorization","agent reliability","tool invocation","tool use","production stress","memory to action","memory governance","cloudflare d1","d1 quota","row reads","query insights","database performance","platform reliability","brainwashing","thought reform","coercive persuasion","cult","cults","high control group","new religious movement","coercive control","mafia","omerta","organized crime","interrogation","atrocities","genocide","crimes against humanity","war crimes","human rights","slavery","colonial violence","witness intimidation"];
 const matches=phrases.filter(x=>q.includes(x));
 return mindResearch.filter(r=>r.category!=="Military history"&&r.category!=="Osiris Personal Archive").map(r=>({r,score:matches.reduce((n,x)=>n+([r.title,r.tags,r.description,r.category].join(" ").toLowerCase().replaceAll("-"," ").includes(x.replaceAll("-"," "))?x.length:0),0)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,8).map(x=>x.r);
}

// Shared research references (including AI case studies) are separate from CC0 metadata and private owner collections.
export const sharedScienceReferences=Object.freeze(mindResearch.filter(r=>r.category!=="Military history"&&r.category!=="Osiris Personal Archive"));
