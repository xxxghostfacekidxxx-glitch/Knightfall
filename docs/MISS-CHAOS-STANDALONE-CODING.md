# Miss Chaos: standalone coding and research
Miss Chaos can build a JavaScript function for integer-array transformations from input/output examples. This runs on Node.js 22 without npm installs, credentials, a database, network access, or another company's model. The chat persona and general language model are separate. This is not a replacement for them.

From the checkout (or the standalone zip):
```sh
node scripts/miss-chaos-standalone-coder.mjs < training/order100-standalone/example.json
node --test scripts/miss-chaos-standalone-coder.test.mjs
node scripts/miss-chaos-coding-research.mjs
```

Give the CLI 3–8 distinct demonstration inputs and 3–8 separate verification inputs. Pass only the JSON keys `examples` and `verify`; each row is `{"input":[1,-2],"output":-2}`. Inputs are arrays of up to 64 integers in [-10000, 10000]. A successful receipt includes JavaScript source. The engine interprets typed operations in memory and never runs the emitted JavaScript. It withholds source for failed checks, unsupported requests, and discovered ambiguity, and suggests an input when it finds two conflicting proposals. Matching supplied cases is not a proof of correctness or uniqueness. It does not install or deploy code.

## Research lane
The existing daily Order 100 workflow now runs a small, original CPU neural model that ranks the next operation. The training sample comes only from deduplicated programs independently checked against curriculum oracles in the local 100-specialist practice simulation. No user messages, network-collected code, or live production data are used. It runs at most 100 epochs per trial, evaluates both rankers under the same 512-candidate search cap, reports per-task outcomes on three separate suites, and records data and model fingerprints. This daily job replays local curriculum; rotating peers does not guarantee new training evidence. Scores from these fixed suites are regression checks, not a blind external benchmark.

The gate disqualifies a candidate that loses any task score or any unsupported-task abstention. A gain without a regression earns candidate status only. No job installs a model or edits the live checkpoint. In rotation 0, 100 validated exchanges plus teacher and authored lessons yielded 25 distinct programs (62 training steps per epoch). The neural candidate improved two tasks but regressed on two, so the verified statistical prior remains the standalone default. This experiment trains operator-ranking weights, not the general language model. General writing and reasoning parity is not demonstrated.

## Online Osiris chat
Type `script from examples` in the owner companion for a copyable example. Paste your JSON after `script from examples:` in a normal or Independent Core chat, within the 3,000-character command limit. The local ranker selects the first demonstrations-only match. If a separate check fails, it does not rerank against the checks. If another matching function differs on an unseen probe, it withholds code and asks for the expected result. Probe agreement is not a proof of equivalence.

To save a successful result, use `independent: build script from examples: <JSON>`. The same checked module is stored as a private seven-day .mjs download using the existing Forge quota and ownership checks. Preview does not save a Forge artifact. The attached examples are saved in the owner’s chat history like other local commands. No hosted model, external tools, runtime training, or emitted code execution is involved.
