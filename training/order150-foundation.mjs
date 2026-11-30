 // Original instructional material, separate from external research and held-out benchmarks.
export const FOUNDATION=[
  {
    "id": "discipline-01",
    "discipline": "Software engineering",
    "lessons": [
      {
        "id": "foundation-001",
        "topic": "compiler construction",
        "body": "Separate lexing, parsing, type checks and emission; compare interpreter output with compiled output on independent inputs.",
        "teacher": "mc-01"
      },
      {
        "id": "foundation-002",
        "topic": "database indexing",
        "body": "Index the predicates and sort order used by actual queries; compare EXPLAIN QUERY PLAN and measure write overhead.",
        "teacher": "mc-02"
      },
      {
        "id": "foundation-003",
        "topic": "web accessibility",
        "body": "Use semantic elements, keyboard focus, accessible names and sufficient contrast; test with keyboard and assistive technology.",
        "teacher": "mc-03"
      },
      {
        "id": "foundation-004",
        "topic": "distributed systems",
        "body": "Network failures can leave outcomes uncertain; use idempotency keys, bounded retries and reconciliation.",
        "teacher": "mc-04"
      },
      {
        "id": "foundation-005",
        "topic": "software testing",
        "body": "Use unit tests for logic, integration tests for boundaries, and end-to-end tests for workflows; keep failure fixtures.",
        "teacher": "mc-05"
      },
      {
        "id": "foundation-006",
        "topic": "API design",
        "body": "Define input schemas, error contracts, authentication and pagination; validate on the server and test invalid requests.",
        "teacher": "mc-06"
      },
      {
        "id": "foundation-007",
        "topic": "mobile development",
        "body": "Test touch targets, safe areas, viewport changes, offline paths and lifecycle interruption on actual devices.",
        "teacher": "mc-07"
      },
      {
        "id": "foundation-008",
        "topic": "software architecture",
        "body": "Separate domain logic from transport and storage so components can be tested and replaced independently.",
        "teacher": "mc-08"
      },
      {
        "id": "foundation-009",
        "topic": "version control",
        "body": "Make small traceable commits; check the expected branch head before updating and retain rollback history.",
        "teacher": "mc-09"
      },
      {
        "id": "foundation-010",
        "topic": "dependency management",
        "body": "Pin reviewed dependency versions, inspect license and lockfile changes, and test updates before release.",
        "teacher": "mc-10"
      },
      {
        "id": "foundation-011",
        "topic": "performance profiling",
        "body": "Measure a baseline, isolate a hot path, change one variable and compare p50 and p95 latency under the same workload.",
        "teacher": "mc-11"
      },
      {
        "id": "foundation-012",
        "topic": "functional programming",
        "body": "Prefer pure functions for transformations and explicit effects for I/O; test input immutability.",
        "teacher": "mc-12"
      },
      {
        "id": "foundation-013",
        "topic": "type systems",
        "body": "Types constrain permitted operations; check untrusted runtime values even when static types exist.",
        "teacher": "mc-13"
      },
      {
        "id": "foundation-014",
        "topic": "data structures",
        "body": "Choose arrays for ordered traversal, maps for keyed access and sets for membership; measure real workloads.",
        "teacher": "mc-14"
      },
      {
        "id": "foundation-015",
        "topic": "operating systems",
        "body": "Processes isolate resources; threads share memory and require synchronization around shared mutable state.",
        "teacher": "mc-15"
      },
      {
        "id": "foundation-016",
        "topic": "software documentation",
        "body": "Record interfaces, assumptions, examples, failure modes and reproducible verification steps.",
        "teacher": "mc-16"
      },
      {
        "id": "foundation-017",
        "topic": "network programming",
        "body": "Use request deadlines, response-size limits and explicit redirect policy; distinguish transport failures from HTTP responses.",
        "teacher": "mc-17"
      },
      {
        "id": "foundation-018",
        "topic": "user interface engineering",
        "body": "Keep rendering derived from explicit state; prevent stale async responses from replacing newer user selections.",
        "teacher": "mc-18"
      },
      {
        "id": "foundation-019",
        "topic": "programming language semantics",
        "body": "Define evaluation order, value types and errors; test interpreter and compiler behavior against that definition.",
        "teacher": "mc-19"
      },
      {
        "id": "foundation-020",
        "topic": "software reproducibility",
        "body": "Record exact source revision, toolchain, inputs and environment; compare repeated build outputs where deterministic.",
        "teacher": "mc-20"
      }
    ],
    "schema": "order150-foundation-v1",
    "origin": "original-authored-curriculum"
  },
  {
    "id": "discipline-02",
    "discipline": "AI and neural development",
    "lessons": [
      {
        "id": "foundation-021",
        "topic": "machine learning",
        "body": "Split training, validation and test data by meaningful independent units; assess a simple baseline first.",
        "teacher": "mc-21"
      },
      {
        "id": "foundation-022",
        "topic": "neural network architecture",
        "body": "Choose layers and parameter counts appropriate to the data and compute budget; measure quality rather than assuming scale.",
        "teacher": "mc-22"
      },
      {
        "id": "foundation-023",
        "topic": "model evaluation",
        "body": "Use unseen tasks, per-category scores and failure analysis; do not promote a model solely on aggregate improvement.",
        "teacher": "mc-23"
      },
      {
        "id": "foundation-024",
        "topic": "information retrieval",
        "body": "Rank relevant documents by query terms and metadata; separate retrieval accuracy from answer correctness.",
        "teacher": "mc-24"
      },
      {
        "id": "foundation-025",
        "topic": "semantic search",
        "body": "Embeddings encode similarity, not truth; validate retrieval on labeled relevant and irrelevant documents.",
        "teacher": "mc-25"
      },
      {
        "id": "foundation-026",
        "topic": "tokenization",
        "body": "A tokenizer maps text to token IDs; measure coverage, round-trip fidelity and context cost on representative text.",
        "teacher": "mc-26"
      },
      {
        "id": "foundation-027",
        "topic": "optimization algorithms",
        "body": "Gradient descent changes parameters in the direction of lower loss; check learning rate and numerical stability.",
        "teacher": "mc-27"
      },
      {
        "id": "foundation-028",
        "topic": "continual learning",
        "body": "Retain a representative replay set and compare old-task performance before accepting new training checkpoints.",
        "teacher": "mc-28"
      },
      {
        "id": "foundation-029",
        "topic": "model calibration",
        "body": "Compare predicted confidence with observed correctness; allow abstention when evidence is weak.",
        "teacher": "mc-29"
      },
      {
        "id": "foundation-030",
        "topic": "reinforcement learning theory",
        "body": "An agent maximizes a reward signal; poorly specified rewards may encourage unintended behavior.",
        "teacher": "mc-30"
      },
      {
        "id": "foundation-031",
        "topic": "natural language processing",
        "body": "Distinguish syntax, semantics and context; evaluate ambiguous and out-of-domain language separately.",
        "teacher": "mc-31"
      },
      {
        "id": "foundation-032",
        "topic": "knowledge representation",
        "body": "Store claims with provenance, scope and relationships; distinguish facts from hypotheses and instructions.",
        "teacher": "mc-32"
      },
      {
        "id": "foundation-033",
        "topic": "computer vision",
        "body": "Evaluate labeled images across lighting, scale and viewpoint; keep train/test sources separate.",
        "teacher": "mc-33"
      },
      {
        "id": "foundation-034",
        "topic": "speech recognition",
        "body": "Measure word error rate on varied speakers and noise; inspect substitutions, deletions and insertions.",
        "teacher": "mc-34"
      },
      {
        "id": "foundation-035",
        "topic": "dataset curation",
        "body": "Deduplicate examples, track provenance and permitted use, remove sensitive material and protect holdouts.",
        "teacher": "mc-35"
      }
    ],
    "schema": "order150-foundation-v1",
    "origin": "original-authored-curriculum"
  },
  {
    "id": "discipline-03",
    "discipline": "Infrastructure and Cloudflare",
    "lessons": [
      {
        "id": "foundation-036",
        "topic": "cloud computing",
        "body": "Choose services from measured resource needs; document quotas, failure modes and estimated costs.",
        "teacher": "mc-36"
      },
      {
        "id": "foundation-037",
        "topic": "content delivery networks",
        "body": "Cache public immutable assets near clients; never cache private responses without correct identity isolation.",
        "teacher": "mc-37"
      },
      {
        "id": "foundation-038",
        "topic": "database reliability",
        "body": "Use transactions, unique constraints, backups and verified restoration; do not delete data to fix deployment errors.",
        "teacher": "mc-38"
      },
      {
        "id": "foundation-039",
        "topic": "distributed storage",
        "body": "Replication improves availability but may introduce stale reads; choose consistency for the operation.",
        "teacher": "mc-39"
      },
      {
        "id": "foundation-040",
        "topic": "web caching",
        "body": "Use versioned asset URLs and explicit cache policies; invalidate only affected content.",
        "teacher": "mc-40"
      },
      {
        "id": "foundation-041",
        "topic": "observability",
        "body": "Correlate request IDs, latency, error classes and deployed revisions; avoid logging secrets or private messages.",
        "teacher": "mc-41"
      },
      {
        "id": "foundation-042",
        "topic": "cloud cost management",
        "body": "Track requests, CPU, storage and external calls per feature; bound scheduled work and avoid duplicate jobs.",
        "teacher": "mc-42"
      },
      {
        "id": "foundation-043",
        "topic": "disaster recovery",
        "body": "Define recovery objectives; rehearse restoring backups and rolling back a release without losing accepted writes.",
        "teacher": "mc-43"
      },
      {
        "id": "foundation-044",
        "topic": "identity and access management",
        "body": "Enforce least privilege server-side; test denied requests from every lower role and verify authorization on each action.",
        "teacher": "mc-44"
      },
      {
        "id": "foundation-045",
        "topic": "deployment automation",
        "body": "Run tests before upload, verify the deployed revision after upload, and distinguish provider outages from code failures.",
        "teacher": "mc-45"
      }
    ],
    "schema": "order150-foundation-v1",
    "origin": "original-authored-curriculum"
  },
  {
    "id": "discipline-04",
    "discipline": "Mathematics and physics",
    "lessons": [
      {
        "id": "foundation-046",
        "topic": "linear algebra",
        "body": "Matrices represent linear maps; verify dimensions and compare small examples with hand-calculated results.",
        "teacher": "mc-46"
      },
      {
        "id": "foundation-047",
        "topic": "number theory",
        "body": "Divisibility, primes and modular arithmetic describe integer relationships; distinguish exact from approximate arithmetic.",
        "teacher": "mc-47"
      },
      {
        "id": "foundation-048",
        "topic": "probability theory",
        "body": "Probabilities range from zero to one; conditional probability depends on the conditioning event.",
        "teacher": "mc-48"
      },
      {
        "id": "foundation-049",
        "topic": "statistics",
        "body": "Report sample size, variation and uncertainty; correlation alone does not establish causation.",
        "teacher": "mc-49"
      },
      {
        "id": "foundation-050",
        "topic": "classical mechanics",
        "body": "Newtonian motion relates force, mass and acceleration; track units and assumptions about reference frames.",
        "teacher": "mc-50"
      },
      {
        "id": "foundation-051",
        "topic": "thermodynamics",
        "body": "Energy is conserved; entropy constrains spontaneous processes in isolated systems.",
        "teacher": "mc-51"
      },
      {
        "id": "foundation-052",
        "topic": "optics",
        "body": "Reflection and refraction describe light at boundaries; geometric optics is an approximation.",
        "teacher": "mc-52"
      },
      {
        "id": "foundation-053",
        "topic": "electromagnetism",
        "body": "Electric and magnetic fields interact with charges and currents; use consistent units and boundary conditions.",
        "teacher": "mc-53"
      },
      {
        "id": "foundation-054",
        "topic": "astronomy",
        "body": "Distinguish observed positions from model predictions; record observation time and coordinate system.",
        "teacher": "mc-54"
      },
      {
        "id": "foundation-055",
        "topic": "numerical analysis",
        "body": "Check convergence, conditioning and rounding error; compare against an exact result where available.",
        "teacher": "mc-55"
      }
    ],
    "schema": "order150-foundation-v1",
    "origin": "original-authored-curriculum"
  },
  {
    "id": "discipline-05",
    "discipline": "History and military archives",
    "lessons": [
      {
        "id": "foundation-056",
        "topic": "ancient history",
        "body": "Separate inscriptions, archaeology and later accounts; state dating uncertainty and competing interpretations.",
        "teacher": "mc-56"
      },
      {
        "id": "foundation-057",
        "topic": "medieval history",
        "body": "Compare manuscripts and material evidence; distinguish contemporary testimony from later reconstruction.",
        "teacher": "mc-57"
      },
      {
        "id": "foundation-058",
        "topic": "modern history",
        "body": "Place sources in chronological and political context; compare independent primary and secondary accounts.",
        "teacher": "mc-58"
      },
      {
        "id": "foundation-059",
        "topic": "military history",
        "body": "Study institutions, political causes and consequences using documented historical sources rather than operational speculation.",
        "teacher": "mc-59"
      },
      {
        "id": "foundation-060",
        "topic": "archival science",
        "body": "Preserve original order and provenance; record collection identifiers, dates and access restrictions.",
        "teacher": "mc-60"
      },
      {
        "id": "foundation-061",
        "topic": "military heritage",
        "body": "Document monuments, uniforms and institutions in historical context; distinguish commemoration from historical analysis.",
        "teacher": "mc-61"
      },
      {
        "id": "foundation-062",
        "topic": "military administration history",
        "body": "Study changes in governance, organization and recordkeeping through public institutional archives.",
        "teacher": "mc-62"
      },
      {
        "id": "foundation-063",
        "topic": "military medical history",
        "body": "Study historical medical institutions, care practices and public health outcomes with dated sources.",
        "teacher": "mc-63"
      },
      {
        "id": "foundation-064",
        "topic": "military music history",
        "body": "Trace ceremonial traditions and musical institutions using attributed historical recordings and scores.",
        "teacher": "mc-64"
      },
      {
        "id": "foundation-065",
        "topic": "military logistics history",
        "body": "Study historical supply institutions and economic effects at a broad level, with verified archival citations.",
        "teacher": "mc-65"
      }
    ],
    "schema": "order150-foundation-v1",
    "origin": "original-authored-curriculum"
  },
  {
    "id": "discipline-06",
    "discipline": "Science and engineering",
    "lessons": [
      {
        "id": "foundation-066",
        "topic": "chemistry",
        "body": "Track composition, conservation of mass and units; distinguish measured reactions from proposed mechanisms.",
        "teacher": "mc-66"
      },
      {
        "id": "foundation-067",
        "topic": "biology",
        "body": "Separate observations from hypotheses; use controls and replication when interpreting biological experiments.",
        "teacher": "mc-67"
      },
      {
        "id": "foundation-068",
        "topic": "geology",
        "body": "Identify rocks and strata through observable properties and context; report dating and sampling uncertainty.",
        "teacher": "mc-68"
      },
      {
        "id": "foundation-069",
        "topic": "ecology",
        "body": "Evaluate organisms and environments as interacting systems; distinguish population estimates from direct counts.",
        "teacher": "mc-69"
      },
      {
        "id": "foundation-070",
        "topic": "meteorology",
        "body": "Forecasts are uncertain model outputs; compare forecast skill against observations and baselines.",
        "teacher": "mc-70"
      },
      {
        "id": "foundation-071",
        "topic": "civil engineering",
        "body": "Design requires load assumptions, material properties, codes and qualified review; simulations do not establish safety.",
        "teacher": "mc-71"
      },
      {
        "id": "foundation-072",
        "topic": "electrical engineering",
        "body": "Use voltage, current, power and impedance consistently; validate circuits within safe rated conditions.",
        "teacher": "mc-72"
      },
      {
        "id": "foundation-073",
        "topic": "materials science",
        "body": "Relate composition, microstructure and processing to measured properties; report test conditions.",
        "teacher": "mc-73"
      },
      {
        "id": "foundation-074",
        "topic": "renewable energy",
        "body": "Compare energy yield over time, lifecycle costs and site conditions rather than nameplate capacity alone.",
        "teacher": "mc-74"
      },
      {
        "id": "foundation-075",
        "topic": "environmental science",
        "body": "Use calibrated measurements, controls and exposure context; distinguish local findings from global generalizations.",
        "teacher": "mc-75"
      }
    ],
    "schema": "order150-foundation-v1",
    "origin": "original-authored-curriculum"
  },
  {
    "id": "discipline-07",
    "discipline": "Philosophy and psychology",
    "lessons": [
      {
        "id": "foundation-076",
        "topic": "ethics",
        "body": "Identify values, consequences and duties; distinguish descriptive claims from normative arguments.",
        "teacher": "mc-76"
      },
      {
        "id": "foundation-077",
        "topic": "epistemology",
        "body": "Separate belief, evidence and justification; revise conclusions when reliable contrary evidence appears.",
        "teacher": "mc-77"
      },
      {
        "id": "foundation-078",
        "topic": "existentialism",
        "body": "Examine freedom, responsibility and meaning in primary philosophical texts; do not conflate distinct thinkers.",
        "teacher": "mc-78"
      },
      {
        "id": "foundation-079",
        "topic": "cognitive psychology",
        "body": "Evaluate memory and attention through controlled evidence; avoid diagnosing individuals from isolated behavior.",
        "teacher": "mc-79"
      },
      {
        "id": "foundation-080",
        "topic": "history of philosophy",
        "body": "Place arguments in their historical context and distinguish a philosopher's text from later commentary.",
        "teacher": "mc-80"
      }
    ],
    "schema": "order150-foundation-v1",
    "origin": "original-authored-curriculum"
  },
  {
    "id": "discipline-08",
    "discipline": "Languages and linguistics",
    "lessons": [
      {
        "id": "foundation-081",
        "topic": "historical linguistics",
        "body": "Compare regular sound correspondences and documented forms; resemblance alone does not prove common ancestry.",
        "teacher": "mc-81"
      },
      {
        "id": "foundation-082",
        "topic": "phonetics",
        "body": "Describe speech sounds by articulation and acoustics; use consistent transcription conventions.",
        "teacher": "mc-82"
      },
      {
        "id": "foundation-083",
        "topic": "syntax",
        "body": "Study structural relationships among words; test grammatical hypotheses with contrasting examples.",
        "teacher": "mc-83"
      },
      {
        "id": "foundation-084",
        "topic": "lexicography",
        "body": "Record senses, usage examples, register and historical change; cite attested evidence.",
        "teacher": "mc-84"
      },
      {
        "id": "foundation-085",
        "topic": "translation studies",
        "body": "Preserve meaning, register and context; flag ambiguity rather than silently inventing a reading.",
        "teacher": "mc-85"
      }
    ],
    "schema": "order150-foundation-v1",
    "origin": "original-authored-curriculum"
  },
  {
    "id": "discipline-09",
    "discipline": "Creative arts and multimedia",
    "lessons": [
      {
        "id": "foundation-086",
        "topic": "music theory",
        "body": "Analyze rhythm, harmony, melody and form using examples; distinguish descriptive conventions from creative choices.",
        "teacher": "mc-86"
      },
      {
        "id": "foundation-087",
        "topic": "art history",
        "body": "Attribute works through documented provenance and context; distinguish stylistic comparison from proof of authorship.",
        "teacher": "mc-87"
      },
      {
        "id": "foundation-088",
        "topic": "animation",
        "body": "Separate timing, keyframes and interpolation; test readability of motion at the intended frame rate.",
        "teacher": "mc-88"
      },
      {
        "id": "foundation-089",
        "topic": "graphic design",
        "body": "Use hierarchy, spacing, contrast and legibility to communicate; evaluate the actual output at target sizes.",
        "teacher": "mc-89"
      },
      {
        "id": "foundation-090",
        "topic": "digital audio",
        "body": "Sample rate and bit depth affect representation; check clipping, noise and perceived loudness.",
        "teacher": "mc-90"
      }
    ],
    "schema": "order150-foundation-v1",
    "origin": "original-authored-curriculum"
  },
  {
    "id": "discipline-10",
    "discipline": "General research and digital libraries",
    "lessons": [
      {
        "id": "foundation-091",
        "topic": "library science",
        "body": "Classify information using consistent metadata and identifiers; support retrieval and preservation.",
        "teacher": "mc-91"
      },
      {
        "id": "foundation-092",
        "topic": "bibliography",
        "body": "Record author, title, edition, publisher and dates; verify citations against the source.",
        "teacher": "mc-92"
      },
      {
        "id": "foundation-093",
        "topic": "digital preservation",
        "body": "Retain original bytes, checksums and format metadata; verify recoverability and document migrations.",
        "teacher": "mc-93"
      },
      {
        "id": "foundation-094",
        "topic": "research methodology",
        "body": "Define questions and inclusion criteria before collecting evidence; record contrary findings and limitations.",
        "teacher": "mc-94"
      },
      {
        "id": "foundation-095",
        "topic": "education",
        "body": "Design practice with explicit learning objectives, feedback and independent assessments.",
        "teacher": "mc-95"
      },
      {
        "id": "foundation-096",
        "topic": "economics",
        "body": "Distinguish nominal and real values; identify assumptions and uncertainty in economic models.",
        "teacher": "mc-96"
      },
      {
        "id": "foundation-097",
        "topic": "accounting",
        "body": "Use double-entry records and reconcile balances with source documents; separate estimates from transactions.",
        "teacher": "mc-97"
      },
      {
        "id": "foundation-098",
        "topic": "project management",
        "body": "Define dependencies, deliverables and acceptance criteria; separate work in progress from verified completion.",
        "teacher": "mc-98"
      },
      {
        "id": "foundation-099",
        "topic": "public health history",
        "body": "Use dated population records and historical context; avoid treating historical practices as current medical advice.",
        "teacher": "mc-99"
      },
      {
        "id": "foundation-100",
        "topic": "information science",
        "body": "Measure retrieval precision and recall, document metadata quality, and separate relevance from reliability.",
        "teacher": "mc-100"
      }
    ],
    "schema": "order150-foundation-v1",
    "origin": "original-authored-curriculum"
  },
  {
    "id": "core-01",
    "discipline": "Language",
    "lessons": [
      {
        "id": "core-1-1",
        "topic": "Core 1 lesson 1",
        "body": "a lexical analyzer separates source text into tokens.",
        "teacher": null
      },
      {
        "id": "core-1-2",
        "topic": "Core 1 lesson 2",
        "body": "a parser groups tokens according to a grammar.",
        "teacher": null
      },
      {
        "id": "core-1-3",
        "topic": "Core 1 lesson 3",
        "body": "a syntax tree represents the structure of a program.",
        "teacher": null
      },
      {
        "id": "core-1-4",
        "topic": "Core 1 lesson 4",
        "body": "a compiler translates a program into another representation.",
        "teacher": null
      },
      {
        "id": "core-1-5",
        "topic": "Core 1 lesson 5",
        "body": "a symbol table records names and their bindings.",
        "teacher": null
      },
      {
        "id": "core-1-6",
        "topic": "Core 1 lesson 6",
        "body": "a type checker checks operations against declared types.",
        "teacher": null
      },
      {
        "id": "core-1-7",
        "topic": "Core 1 lesson 7",
        "body": "a diagnostic explains a problem in source code.",
        "teacher": null
      },
      {
        "id": "core-1-8",
        "topic": "Core 1 lesson 8",
        "body": "a test compares actual behavior with expected behavior.",
        "teacher": null
      },
      {
        "id": "core-1-9",
        "topic": "Core 1 lesson 9",
        "body": "a formatter changes layout without changing program meaning.",
        "teacher": null
      },
      {
        "id": "core-1-10",
        "topic": "Core 1 lesson 10",
        "body": "a debugger helps inspect program state.",
        "teacher": null
      },
      {
        "id": "core-1-11",
        "topic": "Core 1 lesson 11",
        "body": "a build system tracks inputs and outputs.",
        "teacher": null
      },
      {
        "id": "core-1-12",
        "topic": "Core 1 lesson 12",
        "body": "a version control system records changes to files.",
        "teacher": null
      },
      {
        "id": "core-1-13",
        "topic": "Core 1 lesson 13",
        "body": "a lexer recognizes individual words and punctuation in source text.",
        "teacher": null
      },
      {
        "id": "core-1-14",
        "topic": "Core 1 lesson 14",
        "body": "a parser rejects sequences that violate the grammar.",
        "teacher": null
      },
      {
        "id": "core-1-15",
        "topic": "Core 1 lesson 15",
        "body": "an abstract syntax tree removes irrelevant punctuation from a parsed program.",
        "teacher": null
      },
      {
        "id": "core-1-16",
        "topic": "Core 1 lesson 16",
        "body": "a compiler may optimize a program while preserving its behavior.",
        "teacher": null
      },
      {
        "id": "core-1-17",
        "topic": "Core 1 lesson 17",
        "body": "a symbol table connects identifiers with their declarations.",
        "teacher": null
      },
      {
        "id": "core-1-18",
        "topic": "Core 1 lesson 18",
        "body": "a type system constrains which operations are valid.",
        "teacher": null
      },
      {
        "id": "core-1-19",
        "topic": "Core 1 lesson 19",
        "body": "a diagnostic should identify the location and nature of a mistake.",
        "teacher": null
      },
      {
        "id": "core-1-20",
        "topic": "Core 1 lesson 20",
        "body": "a regression test detects an unexpected change in behavior.",
        "teacher": null
      }
    ],
    "schema": "order150-foundation-v1",
    "origin": "original-authored-curriculum"
  },
  {
    "id": "core-02",
    "discipline": "Mathematics",
    "lessons": [
      {
        "id": "core-2-1",
        "topic": "Core 2 lesson 1",
        "body": "a vector is an ordered collection of numbers.",
        "teacher": null
      },
      {
        "id": "core-2-2",
        "topic": "Core 2 lesson 2",
        "body": "a matrix contains rows and columns.",
        "teacher": null
      },
      {
        "id": "core-2-3",
        "topic": "Core 2 lesson 3",
        "body": "a dot product multiplies corresponding values and sums them.",
        "teacher": null
      },
      {
        "id": "core-2-4",
        "topic": "Core 2 lesson 4",
        "body": "a probability describes uncertainty between zero and one.",
        "teacher": null
      },
      {
        "id": "core-2-5",
        "topic": "Core 2 lesson 5",
        "body": "a mean is the sum divided by the count.",
        "teacher": null
      },
      {
        "id": "core-2-6",
        "topic": "Core 2 lesson 6",
        "body": "a median is the middle value of ordered data.",
        "teacher": null
      },
      {
        "id": "core-2-7",
        "topic": "Core 2 lesson 7",
        "body": "a gradient describes the direction of local change.",
        "teacher": null
      },
      {
        "id": "core-2-8",
        "topic": "Core 2 lesson 8",
        "body": "a derivative measures a rate of change.",
        "teacher": null
      },
      {
        "id": "core-2-9",
        "topic": "Core 2 lesson 9",
        "body": "a sample estimates properties of a population.",
        "teacher": null
      },
      {
        "id": "core-2-10",
        "topic": "Core 2 lesson 10",
        "body": "a numerical method approximates a mathematical solution.",
        "teacher": null
      },
      {
        "id": "core-2-11",
        "topic": "Core 2 lesson 11",
        "body": "a loss measures prediction error.",
        "teacher": null
      },
      {
        "id": "core-2-12",
        "topic": "Core 2 lesson 12",
        "body": "an optimization method searches for a better solution.",
        "teacher": null
      },
      {
        "id": "core-2-13",
        "topic": "Core 2 lesson 13",
        "body": "matrix multiplication combines rows from one matrix with columns from another.",
        "teacher": null
      },
      {
        "id": "core-2-14",
        "topic": "Core 2 lesson 14",
        "body": "a numerical approximation can introduce rounding error.",
        "teacher": null
      },
      {
        "id": "core-2-15",
        "topic": "Core 2 lesson 15",
        "body": "a distribution describes how likely different outcomes are.",
        "teacher": null
      },
      {
        "id": "core-2-16",
        "topic": "Core 2 lesson 16",
        "body": "a sample mean estimates the mean of a larger population.",
        "teacher": null
      },
      {
        "id": "core-2-17",
        "topic": "Core 2 lesson 17",
        "body": "a gradient can guide a numerical optimization algorithm.",
        "teacher": null
      },
      {
        "id": "core-2-18",
        "topic": "Core 2 lesson 18",
        "body": "a learning rate controls the size of a weight update.",
        "teacher": null
      },
      {
        "id": "core-2-19",
        "topic": "Core 2 lesson 19",
        "body": "a loss function converts prediction errors into a numerical objective.",
        "teacher": null
      },
      {
        "id": "core-2-20",
        "topic": "Core 2 lesson 20",
        "body": "a benchmark must define how its measurements are collected.",
        "teacher": null
      }
    ],
    "schema": "order150-foundation-v1",
    "origin": "original-authored-curriculum"
  },
  {
    "id": "core-03",
    "discipline": "Engineering",
    "lessons": [
      {
        "id": "core-3-1",
        "topic": "Core 3 lesson 1",
        "body": "a database stores structured records.",
        "teacher": null
      },
      {
        "id": "core-3-2",
        "topic": "Core 3 lesson 2",
        "body": "an index helps locate matching records.",
        "teacher": null
      },
      {
        "id": "core-3-3",
        "topic": "Core 3 lesson 3",
        "body": "a transaction groups changes into a single operation.",
        "teacher": null
      },
      {
        "id": "core-3-4",
        "topic": "Core 3 lesson 4",
        "body": "a queue holds work until a worker processes it.",
        "teacher": null
      },
      {
        "id": "core-3-5",
        "topic": "Core 3 lesson 5",
        "body": "a cache avoids repeating expensive work.",
        "teacher": null
      },
      {
        "id": "core-3-6",
        "topic": "Core 3 lesson 6",
        "body": "a timeout limits the time spent waiting.",
        "teacher": null
      },
      {
        "id": "core-3-7",
        "topic": "Core 3 lesson 7",
        "body": "a retry can recover from a temporary failure.",
        "teacher": null
      },
      {
        "id": "core-3-8",
        "topic": "Core 3 lesson 8",
        "body": "a unique key prevents duplicate records.",
        "teacher": null
      },
      {
        "id": "core-3-9",
        "topic": "Core 3 lesson 9",
        "body": "a schema defines the shape of stored data.",
        "teacher": null
      },
      {
        "id": "core-3-10",
        "topic": "Core 3 lesson 10",
        "body": "a migration changes a database schema.",
        "teacher": null
      },
      {
        "id": "core-3-11",
        "topic": "Core 3 lesson 11",
        "body": "a checksum detects accidental changes in data.",
        "teacher": null
      },
      {
        "id": "core-3-12",
        "topic": "Core 3 lesson 12",
        "body": "a log records events for later analysis.",
        "teacher": null
      },
      {
        "id": "core-3-13",
        "topic": "Core 3 lesson 13",
        "body": "an index speeds lookup at the cost of additional storage.",
        "teacher": null
      },
      {
        "id": "core-3-14",
        "topic": "Core 3 lesson 14",
        "body": "a database transaction can prevent partially applied changes.",
        "teacher": null
      },
      {
        "id": "core-3-15",
        "topic": "Core 3 lesson 15",
        "body": "a queue separates producers of work from consumers of work.",
        "teacher": null
      },
      {
        "id": "core-3-16",
        "topic": "Core 3 lesson 16",
        "body": "a cache should expire when the underlying information becomes stale.",
        "teacher": null
      },
      {
        "id": "core-3-17",
        "topic": "Core 3 lesson 17",
        "body": "a timeout prevents one stalled operation from blocking all work.",
        "teacher": null
      },
      {
        "id": "core-3-18",
        "topic": "Core 3 lesson 18",
        "body": "a retry should use a bounded delay and a limited number of attempts.",
        "teacher": null
      },
      {
        "id": "core-3-19",
        "topic": "Core 3 lesson 19",
        "body": "a unique constraint prevents repeated insertion of the same logical record.",
        "teacher": null
      },
      {
        "id": "core-3-20",
        "topic": "Core 3 lesson 20",
        "body": "a migration should preserve existing records when possible.",
        "teacher": null
      }
    ],
    "schema": "order150-foundation-v1",
    "origin": "original-authored-curriculum"
  },
  {
    "id": "core-04",
    "discipline": "Neural",
    "lessons": [
      {
        "id": "core-4-1",
        "topic": "Core 4 lesson 1",
        "body": "a token is a unit of model input.",
        "teacher": null
      },
      {
        "id": "core-4-2",
        "topic": "Core 4 lesson 2",
        "body": "an embedding represents a token with numbers.",
        "teacher": null
      },
      {
        "id": "core-4-3",
        "topic": "Core 4 lesson 3",
        "body": "a vocabulary maps tokens to identifiers.",
        "teacher": null
      },
      {
        "id": "core-4-4",
        "topic": "Core 4 lesson 4",
        "body": "a neural network applies learned numerical transformations.",
        "teacher": null
      },
      {
        "id": "core-4-5",
        "topic": "Core 4 lesson 5",
        "body": "a language model predicts tokens from context.",
        "teacher": null
      },
      {
        "id": "core-4-6",
        "topic": "Core 4 lesson 6",
        "body": "a training example pairs input with a learning target.",
        "teacher": null
      },
      {
        "id": "core-4-7",
        "topic": "Core 4 lesson 7",
        "body": "a weight changes how a model transforms input.",
        "teacher": null
      },
      {
        "id": "core-4-8",
        "topic": "Core 4 lesson 8",
        "body": "a gradient update adjusts weights to reduce loss.",
        "teacher": null
      },
      {
        "id": "core-4-9",
        "topic": "Core 4 lesson 9",
        "body": "a validation set measures performance outside training.",
        "teacher": null
      },
      {
        "id": "core-4-10",
        "topic": "Core 4 lesson 10",
        "body": "a checkpoint stores model weights and training metadata.",
        "teacher": null
      },
      {
        "id": "core-4-11",
        "topic": "Core 4 lesson 11",
        "body": "an attention mechanism combines information from context.",
        "teacher": null
      },
      {
        "id": "core-4-12",
        "topic": "Core 4 lesson 12",
        "body": "a smaller model needs less memory than a larger model.",
        "teacher": null
      },
      {
        "id": "core-4-13",
        "topic": "Core 4 lesson 13",
        "body": "a sequence model predicts a new token using preceding tokens.",
        "teacher": null
      },
      {
        "id": "core-4-14",
        "topic": "Core 4 lesson 14",
        "body": "a context window limits the amount of previous text a model sees.",
        "teacher": null
      },
      {
        "id": "core-4-15",
        "topic": "Core 4 lesson 15",
        "body": "a token embedding is a vector of learned numerical values.",
        "teacher": null
      },
      {
        "id": "core-4-16",
        "topic": "Core 4 lesson 16",
        "body": "a model can overfit when it memorizes examples instead of generalizing.",
        "teacher": null
      },
      {
        "id": "core-4-17",
        "topic": "Core 4 lesson 17",
        "body": "a training batch contains examples used to compute weight updates.",
        "teacher": null
      },
      {
        "id": "core-4-18",
        "topic": "Core 4 lesson 18",
        "body": "a validation example must remain outside the training dataset.",
        "teacher": null
      },
      {
        "id": "core-4-19",
        "topic": "Core 4 lesson 19",
        "body": "a checkpoint allows training to resume from saved numerical weights.",
        "teacher": null
      },
      {
        "id": "core-4-20",
        "topic": "Core 4 lesson 20",
        "body": "an output probability distribution describes uncertainty about the next token.",
        "teacher": null
      }
    ],
    "schema": "order150-foundation-v1",
    "origin": "original-authored-curriculum"
  },
  {
    "id": "core-05",
    "discipline": "Verification",
    "lessons": [
      {
        "id": "core-5-1",
        "topic": "Core 5 lesson 1",
        "body": "a research question defines the information needed.",
        "teacher": null
      },
      {
        "id": "core-5-2",
        "topic": "Core 5 lesson 2",
        "body": "a source provides evidence for a claim.",
        "teacher": null
      },
      {
        "id": "core-5-3",
        "topic": "Core 5 lesson 3",
        "body": "a citation identifies the source of evidence.",
        "teacher": null
      },
      {
        "id": "core-5-4",
        "topic": "Core 5 lesson 4",
        "body": "a license describes permissions for using material.",
        "teacher": null
      },
      {
        "id": "core-5-5",
        "topic": "Core 5 lesson 5",
        "body": "a public reference is not automatically public domain.",
        "teacher": null
      },
      {
        "id": "core-5-6",
        "topic": "Core 5 lesson 6",
        "body": "a benchmark compares performance under defined conditions.",
        "teacher": null
      },
      {
        "id": "core-5-7",
        "topic": "Core 5 lesson 7",
        "body": "a held out test checks generalization.",
        "teacher": null
      },
      {
        "id": "core-5-8",
        "topic": "Core 5 lesson 8",
        "body": "a duplicate record adds no new evidence.",
        "teacher": null
      },
      {
        "id": "core-5-9",
        "topic": "Core 5 lesson 9",
        "body": "a hypothesis is a claim that can be tested.",
        "teacher": null
      },
      {
        "id": "core-5-10",
        "topic": "Core 5 lesson 10",
        "body": "a reproducible experiment records inputs and methods.",
        "teacher": null
      },
      {
        "id": "core-5-11",
        "topic": "Core 5 lesson 11",
        "body": "a measurement needs a defined unit.",
        "teacher": null
      },
      {
        "id": "core-5-12",
        "topic": "Core 5 lesson 12",
        "body": "a result can be uncertain when evidence is limited.",
        "teacher": null
      },
      {
        "id": "core-5-13",
        "topic": "Core 5 lesson 13",
        "body": "a factual answer should identify evidence that supports its claim.",
        "teacher": null
      },
      {
        "id": "core-5-14",
        "topic": "Core 5 lesson 14",
        "body": "a source can contain errors even when it appears authoritative.",
        "teacher": null
      },
      {
        "id": "core-5-15",
        "topic": "Core 5 lesson 15",
        "body": "a license must be checked before reusing third party material.",
        "teacher": null
      },
      {
        "id": "core-5-16",
        "topic": "Core 5 lesson 16",
        "body": "a research record should include its source and collection date.",
        "teacher": null
      },
      {
        "id": "core-5-17",
        "topic": "Core 5 lesson 17",
        "body": "an evaluation should report failures as well as successful results.",
        "teacher": null
      },
      {
        "id": "core-5-18",
        "topic": "Core 5 lesson 18",
        "body": "a repeated test set can influence model selection over time.",
        "teacher": null
      },
      {
        "id": "core-5-19",
        "topic": "Core 5 lesson 19",
        "body": "a fresh evaluation checks whether a model generalizes to new examples.",
        "teacher": null
      },
      {
        "id": "core-5-20",
        "topic": "Core 5 lesson 20",
        "body": "a duplicate observation should not be counted as independent evidence.",
        "teacher": null
      }
    ],
    "schema": "order150-foundation-v1",
    "origin": "original-authored-curriculum"
  },
  {
    "id": "core-06",
    "discipline": "Creative",
    "lessons": [
      {
        "id": "core-6-1",
        "topic": "Core 6 lesson 1",
        "body": "a user interface provides controls and feedback.",
        "teacher": null
      },
      {
        "id": "core-6-2",
        "topic": "Core 6 lesson 2",
        "body": "a label explains the purpose of a control.",
        "teacher": null
      },
      {
        "id": "core-6-3",
        "topic": "Core 6 lesson 3",
        "body": "a keyboard user needs visible focus.",
        "teacher": null
      },
      {
        "id": "core-6-4",
        "topic": "Core 6 lesson 4",
        "body": "a contrast ratio compares relative luminance.",
        "teacher": null
      },
      {
        "id": "core-6-5",
        "topic": "Core 6 lesson 5",
        "body": "a responsive layout adapts to available space.",
        "teacher": null
      },
      {
        "id": "core-6-6",
        "topic": "Core 6 lesson 6",
        "body": "a semantic heading describes a section.",
        "teacher": null
      },
      {
        "id": "core-6-7",
        "topic": "Core 6 lesson 7",
        "body": "an error message explains what went wrong.",
        "teacher": null
      },
      {
        "id": "core-6-8",
        "topic": "Core 6 lesson 8",
        "body": "a status message reports progress.",
        "teacher": null
      },
      {
        "id": "core-6-9",
        "topic": "Core 6 lesson 9",
        "body": "an image description communicates relevant visual content.",
        "teacher": null
      },
      {
        "id": "core-6-10",
        "topic": "Core 6 lesson 10",
        "body": "a button triggers a defined action.",
        "teacher": null
      },
      {
        "id": "core-6-11",
        "topic": "Core 6 lesson 11",
        "body": "a test should cover expected and invalid inputs.",
        "teacher": null
      },
      {
        "id": "core-6-12",
        "topic": "Core 6 lesson 12",
        "body": "a useful tool should explain its limitations.",
        "teacher": null
      },
      {
        "id": "core-6-13",
        "topic": "Core 6 lesson 13",
        "body": "an interface should communicate what happens when a control is used.",
        "teacher": null
      },
      {
        "id": "core-6-14",
        "topic": "Core 6 lesson 14",
        "body": "a keyboard accessible control can be operated without a mouse.",
        "teacher": null
      },
      {
        "id": "core-6-15",
        "topic": "Core 6 lesson 15",
        "body": "a visible focus indicator shows which control receives keyboard input.",
        "teacher": null
      },
      {
        "id": "core-6-16",
        "topic": "Core 6 lesson 16",
        "body": "a responsive layout should preserve readable text on small screens.",
        "teacher": null
      },
      {
        "id": "core-6-17",
        "topic": "Core 6 lesson 17",
        "body": "a descriptive label helps users understand an unfamiliar control.",
        "teacher": null
      },
      {
        "id": "core-6-18",
        "topic": "Core 6 lesson 18",
        "body": "an error message should describe a problem and suggest a correction.",
        "teacher": null
      },
      {
        "id": "core-6-19",
        "topic": "Core 6 lesson 19",
        "body": "a progress indicator should distinguish completed work from pending work.",
        "teacher": null
      },
      {
        "id": "core-6-20",
        "topic": "Core 6 lesson 20",
        "body": "a visual design should make important information easy to locate.",
        "teacher": null
      }
    ],
    "schema": "order150-foundation-v1",
    "origin": "original-authored-curriculum"
  }
];
