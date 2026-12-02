# Chaos Core 012 research candidate

Two real 60-step CPU training trials from pinned Core 011. A 50% replay run failed the legacy regression threshold; a 75% replay run passed it at step 60. Actual structured generation remains 0/12; no production promotion. The validation gate allows at most 1% loss regression in every legacy validation domain and requires at least 2% new-domain improvement.

The private standalone archive `Knightfall/Chaos Core Backups/Chaos-Core-012-standalone.zip` contains weights, tokenizer, authored curriculum, generator, provenance receipts, data splits, trainer, both trial reports, logs, architecture source, local inference service and actual-checkpoint tests. Verify the SHA-256 in evaluation.json. Parent Core 011 corpus and weights are in its separate archived package.

Reproduce using the original parent files:
```sh
python build_curriculum.py curriculum.json ../chaos-core-011/data/corpus.json regenerated
python continue_train.py ../chaos-core-011/checkpoint ../chaos-core-011/data/corpus.json regenerated/corpus.json candidate --steps 60 --replay-per-batch 6 --learning-rate .00008
python test_curriculum.py
python test_gate.py
```
The original research notes are not copied third-party texts, and the developer-authored heldouts are not independent acceptance. Core 012 serving compatibility is explicitly experimental, with both weights and tokenizer pinned; private infrastructure and deployment are still unverified.
