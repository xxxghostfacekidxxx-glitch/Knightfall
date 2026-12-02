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
  ["ai-indirect-injection","Artificial Intelligence Research","Compromising LLM-integrated applications with indirect prompt injection","Greshake et al. (2023)","https://arxiv.org/abs/2302.12173","Primary research paper","Retrieved content can contain adversarial instructions that conflict with application intent. For Knightfall: treat research text as data, independently authorize tools and state changes, keep credentials outside prompts, and verify that untrusted documents cannot alter privileges. This is a defensive reference, not an attack recipe.","prompt injection security tool authorization untrusted retrieval"]
];
export const mindResearch=Object.freeze(rows.map(([id,category,title,source,url,type,description,tags])=>Object.freeze({id,category,title,source,url,type,description,tags})));
export function searchMindResearch(query="",category=""){
 const words=String(query).toLowerCase().replace(/[^a-z0-9\s]/g," ").trim().split(/\s+/).filter(Boolean).slice(0,12);
 return mindResearch.filter(r=>(!category||r.category===category)&&words.every(w=>[r.title,r.tags,r.description,r.source,r.category].join(" ").toLowerCase().replaceAll("-"," ").includes(w)));
}
export function relevantMindResearch(message){
 const q=String(message||"").toLowerCase().slice(0,3000);
 const phrases=["double slit","double-slit","electron interference","wave particle","wave-particle","quantum","decoherence","entanglement","bell inequalities","tunneling","black hole","gravitational wave","dark matter","dark energy","cosmology","astrophysics","standard model","cosmic microwave","spacetime","relativity","project sydney","sydney","bing chatbot","bing ai","artificial intelligence research","ai incident","context drift","transformer","attention","chinchilla","scaling laws","compute optimal","training corpus","instruction following","instructgpt","rlhf","conversational intelligence","retrieval augmented generation","rag","long context","lost in the middle","benchmark data contamination","evaluation leakage","sycophancy","calibration","prompt injection","tool authorization"];
 const matches=phrases.filter(x=>q.includes(x));
 return mindResearch.filter(r=>r.category!=="Military history").map(r=>({r,score:matches.reduce((n,x)=>n+([r.title,r.tags,r.description,r.category].join(" ").toLowerCase().replaceAll("-"," ").includes(x.replaceAll("-"," "))?x.length:0),0)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,8).map(x=>x.r);
}

// Shared research references (including AI case studies) are separate from CC0 metadata and private owner collections.
export const sharedScienceReferences=Object.freeze(mindResearch.filter(r=>r.category!=="Military history"));
