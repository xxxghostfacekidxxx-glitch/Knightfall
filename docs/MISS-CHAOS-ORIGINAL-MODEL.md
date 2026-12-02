# Miss Chaos original model — experiment 001
November 27, 2026. User requested independently owned weights trained from scratch, not only switching provider models. This is the first reproducible research checkpoint, **not a production-ready general language model**.

A dependency-free JavaScript neural next-token predictor uses a 24-unit tanh hidden layer, learned two-token embeddings, learned topic embeddings and softmax output. Train by stochastic gradient descent from seeded random initialization, on original synthetic examples only. Keyword-based prompt routing chooses a topic; the network generates the response token-by-token. It has no external inference calls, no pre-trained weights, no account data and no private conversation training. No claim of consciousness or unrestricted competence.

Training metrics (calculated on rounded committed checkpoint):
```json
{
  "trainingRows": 40,
  "heldoutRows": 8,
  "parameters": 14892,
  "vocabulary": 300,
  "steps": 9000,
  "initialTraining": {
    "tokens": 578,
    "loss": 5.702781799470739,
    "perplexity": 299.69994759689666,
    "accuracy": 0
  },
  "finalTraining": {
    "tokens": 578,
    "loss": 2.535606015838425,
    "perplexity": 12.624078922148158,
    "accuracy": 0.4100346020761246
  },
  "heldout": {
    "tokens": 121,
    "loss": 5.346202656020397,
    "perplexity": 209.8100622615018,
    "accuracy": 0.17355371900826447
  },
  "samples": [
    {
      "topic": "chat",
      "text": "i bring me me me what you you. we we can turn talk into chaos a long built chaos a, character a built long."
    },
    {
      "topic": "create",
      "text": "start a bold character a character character a that choice surprising and one that character a character bold with a bold character a character bold and a character character a character character a contradiction, a"
    },
    {
      "topic": "code",
      "text": "i the simplest from the from the from behavior with a time,, a time."
    },
    {
      "topic": "identity",
      "text": "i i from from a claim of from i chaos from a of training."
    }
  ],
  "seed": 491,
  "trainingSeed": 712
}
```
Held-out rows excluded from training and vocabulary; unseen words map to unknown for evaluation, so loss is expected to be high. A tiny dataset encourages memorization. Do not treat training loss as broad conversational quality. No live browser test yet. The existing production assistant is unchanged. Next: substantially expand lawful corpus, tokenizer, context length, transformer architecture, held-out evaluation, reproducibility and resource estimates before replacement. Keep privacy and authorization controls separate. No paid compute purchased.

Reproduce from repo root: `node scripts/train-miss-chaos-native.mjs`. Browser demo: /miss-chaos-model-lab.html.

## Experiment 002 — standalone transformer research artifact
A separate local Python/PyTorch byte-level causal decoder-only transformer was trained from random initialization: 2 attention blocks, 4 heads, width 64, context 128, 141,312 parameters. Original 30-example corpus, 24 training and 6 held out; 400 gradient steps. Training loss 5.7121 → 1.5160; held-out loss 5.7568 → 2.8555. Finite weights, causal attention and seeded inference tests passed. Generated samples remain incoherent. A downloadable package with training/inference script, weights, corpus, metrics and README was produced in the development conversation, not uploaded to GitHub or production. PyTorch supplies tensor operations, not external model weights or an inference API. Next milestone: larger lawful, high-quality corpus; scaling and evaluation; check compute cost before purchasing; integrate only after quality acceptance.

## Original neural tool selector
{
  "parameters": 1509,
  "trainingRows": 50,
  "heldoutRows": 15,
  "steps": 6000,
  "before": {
    "accuracy": 0.2,
    "loss": 1.6095799372661668,
    "count": 15
  },
  "after": {
    "accuracy": 0.9333333333333333,
    "loss": 0.039042509790958684,
    "count": 15
  },
  "train": {
    "accuracy": 1,
    "loss": 0.0033035729906071383,
    "count": 50
  }
}
Train from random initialization on 50 original task descriptions, evaluate on 15 held-out descriptions. Small bag-of-words MLP, not a language model or general intelligence. The Iron Crucible uses it locally to suggest arithmetic, JSON, hex or Base64 tools; explicit user action selects the tool and runs its existing parser. No arbitrary code execution, network or external inference. Held-out templates overlap vocabulary; scores are uncalibrated and not evidence of real-world understanding. Production Miss Chaos chat unchanged.

## Experiment 003 — shared seven-identity native neural checkpoint
Original eight-character context network with position-specific character embeddings, persona and topic embeddings, 32 hidden units and 97 symbols. 28,513 trainable parameters; 136 original authored rows (114 training, 22 held out), 24,000 SGD steps from random initialization. Held-out character loss 4.576147 → 2.401197, accuracy 0.00865 → 0.30472; training loss 2.237700. Not comparable to prior word-level loss. Samples remain incoherent, so no production promotion. Reproduce with `node scripts/train-miss-chaos-v3.mjs`. Browser model lab adds seven identities and eight topics, validates finite weights and dimensions, and performs local generation without external inference. Existing v1 lab and production chat unchanged. Direct training and deterministic sample checks passed; CI and browser deployment not yet verified.

## Experiment 003 conditioning audit
Recomputed held-out character loss on the committed rounded checkpoint: full conditioning 2.401197; persona embeddings zeroed 2.412312; topic embeddings zeroed 2.408407; both zeroed 2.488966. Exact normalized training/held-out text duplicates: zero; near-duplicate and generalization checks remain outstanding. Per-identity held-out samples are only 2 each for the six cast members, 10 for Miss Chaos. Small improvements do not establish stable personalities. Reproducible audit: node scripts/audit-miss-chaos-v3.mjs; stored evidence training/miss-chaos-v3-audit.json. Added independent CI job to check native tools, checkpoint shape, probability normalization, deterministic generation and audit evidence even if other suite steps fail. Full CI not yet verified.

## Chaos Core model family (November 28)
Original checkpoint titles: Chaos Core 001, 002 and 003 (canonical IDs chaos-core-001 through chaos-core-003). Old checkpoint IDs remain valid. The existing verified-Osiris GET /api/god/eye/tools/local-model returns the model catalog; POST defaults to Chaos Core 003 and accepts either canonical or legacy ID. The independent council supports `model status` and `generate chaos core: a compiler` (also retains `generate local:`). These paths run original weights without remote inference. The hosted chat adapter separately identifies its actual provider model and is not represented as independent weights. Chaos Core 003 is still experimental: no live chat replacement, no promotion based on title or parameter count, no new training performed in this change. Production requires evaluated response quality, tool and security parity, latency, and rollback evidence. CI and deployment verification pending.

## Chaos Core 004 — causal-attention experiment (November 28)
Original single-block causal self-attention, learned token/position embeddings, query/key/value/output projections and residual tanh feed-forward layer. Width 24, 32-token context, 517-symbol word vocabulary, 28,981 trainable parameters. No pretrained weights, inference API, or private data. 152 authored training examples, 16 validation, 9 separate initial test. Actual 6,000 Adam updates from seed 28004; selected 5,000-step checkpoint by validation loss. Validation 6.222912→4.139118, accuracy 32.5%; separate test 6.231950→4.376376, accuracy 31.18%, including unknown tokens. Samples confuse compiler/cache/token concepts: not a qualified production model. Reproducible trainer: node scripts/train-chaos-core-004.mjs /new/candidate.json. Exact samples in training/chaos-core-004-samples.json. Osiris local-model POST accepts chaos-core-004; independent council command `generate chaos core 004: what is a compiler`. 003 remains default; production unchanged. Analytic-gradient, checkpoint and authorization tests authored; CI/live acceptance pending. This is a compact transformer-style research architecture, not a full modern LLM.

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


## December 2 — Chaos Core 006: standalone scalable causal decoder
Original 3-block, 4-head causal attention decoder with tied embeddings, byte vocabulary 260, context 192 and 179,008 trainable parameters. CPU training actually performed from random weights on 55 new authored multi-domain QA pairs, 8 validation and 8 held-out test pairs; 200 AdamW updates, step 150 selected by validation loss. Validation 5.603576 → 2.690674; 24.54% byte accuracy, blind 23.26% (559 target bytes including EOS). At step 200 validation worsened to 2.897035, so rejected. Greedy samples incoherent; no production promotion. Five selftests passed locally (causality, masking, UTF-8, padding, finite gradients). Source, exact corpus and evaluation stored in training/chaos-core-006/. Actual binary weights delivered separately as a downloadable checkpoint; not deployed or committed. PyTorch is local tensor software, not a remote model. Reproduce with `python training/chaos-core-006/chaos_core_006.py train training/chaos-core-006/corpus.json /new/checkpoint --steps 200 --eval-every 50 --width 64 --layers 3 --context 192 --batch 8 --threads 2`. No private conversations, imported weights, hosted AI requests, new paid compute or role changes. Next: provenance-controlled much larger general text corpus, tokenizer and scalable pretraining, held-out task/safety evaluation, then separate owner-only local inference service; production replacement only after functional parity, capacity and rollback checks. Original 003 remains default.


## December 2 — Chaos Core 007 continued base-model training
Loaded original 006 weights (verified SHA-256), expanded 55 to 275 rows: 50 authored multi-domain texts, their question/answer and unconditioned variants, and 120 synthetic arithmetic drills. The eight validation and eight test rows are reused for comparability, not fresh task evaluation. Actual 1,200 CPU AdamW updates at seed 7007. Best validation step 120, loss 2.690674→2.592823; validation accuracy 24.54%→23.30%; test loss 2.745226→2.651083 but accuracy 23.26%→22.00%. Step 1,200 validation loss 3.701923 (overfit); retained step 120 as research artifact only, 006 remains preserved. Greedy responses still incoherent. New loopback-only local inference service verified 5/5 HTTP tests using actual saved weights, plus five decoder checks. Service is not deployed or connected to production. Fixed Worker binding preview fails closed with no hosted fallback; owner-only, current prompt only, no image or general agent support. Reproducible source and concise measured evidence committed in training/chaos-core-007/. No external AI inference, pretrained weights, private training data or paid compute. Binary weights and full log provided separately. Need substantially broader licensed corpus, larger architecture/context, fresh task-level evaluations and controlled hosting before production cutover.


## December 2 — Chaos Core 008 larger original decoder
Actual local CPU training from random initialization: 984,192 parameters, width 128, four blocks/four heads, 384-token context, 1,024 byte-BPE tokens learned only on training data. RoPE, RMSNorm, SwiGLU, tied embeddings and causal scaled dot-product attention. Corpus expanded 275→1,361 examples (64,154 UTF-8 prompt/answer bytes; 14,986 target tokens); original authored multidisciplinary lessons and many synthetic numeric/format exercises, not a general-purpose pretraining corpus. Validation 16, previous test 8, fresh test 12. 500 optimizer steps, retained step 300. Same-target bits/byte including EOS loss: 007→008 validation 3.8459→2.9732, previous test 3.8802→3.0937, fresh test 4.3857→3.0738. Fresh exact structured tasks 0/6; prose remains unreliable; no promotion. Six architecture and six loopback HTTP checks passed; no hosted inference, private chat data or paid resources. Full training source, dataset, comparison logs, tokenizer and binary checkpoint preserved in downloadable research package; GitHub records evaluation hashes and serving protocol. Owner-only Worker can now explicitly select 008 with CHAOS_LOCAL_MODEL and both SHA-256 pins. Existing 007 protocol remains supported; missing or mismatched pins/model or failures cannot fall back to hosted models. Production binding is not provisioned; no cutover. Next: much larger provenance-controlled natural text corpus, pretraining/continuation infrastructure, independently scored task suites and deployment resources.

Core 008 decoder, local service and provenance intake code now tracked in training/chaos-core-008/. Six local intake checks passed. Intake is separate from the benchmark corpus and no larger third-party dataset has been imported or trained yet; rights assertions and exact duplicate screening do not prove license validity or near-duplicate independence.


## December 2 — Chaos Core 009 depth expansion and continued training
Original 008 weights preserved and extended to eight residual transformer blocks, context limit 768, 1,837,184 parameters and unchanged 1,024-token BPE. Before training, the expanded model reproduced the parent's logits exactly on the measured probe. 1,699 training rows (38 newly authored prose passages and 300 structured drills). Exact prompt/pair screening, not topic or near-duplicate independence. 80 real CPU AdamW steps, step 60 selected on two validation splits. Same-target bits/byte decreased on all five suites: original validation 2.973199→2.939134, original test 3.093731→2.992476, prior fresh test 3.073823→2.975915, new prose validation 3.081133→2.748876, new test 3.232372→2.765606. Both candidates 0/12 exact new structured answers; general competence unproven. New request-local KV cache logit difference 2.38e-6 and identical greedy output on checked prompts; one three-repeat CPU comparison showed 1.78x speedup, not a universal performance claim. Six architecture and six local HTTP checks passed. No hosted inference, private data or paid resources. Owner preview now supports Core 009 with both pins; existing 007/008 selections preserved, no fallback, no production service configured. Full corpus, original weights, trainer, service, logs and benchmark saved in standalone package; repository includes evaluation and expansion code. No production promotion or task closure. Larger provenance-controlled corpus and genuinely novel task evaluations remain required. Pet work not modified this individual model pass.
