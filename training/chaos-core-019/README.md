# Chaos Core 019 — compositional instruction continuation

Research-only continuation from the pinned Core 018 weights and tokenizer. It adds eleven original task families: three-number addition, multiplication, inclusive range counting, parity, max-plus composition, absolute difference, numeric sorting, second-item selection, middle-item selection, list reversal, and second-largest selection.

The curriculum groups related numeric and sequence inputs across task families before assigning deterministic train/validation/test partitions. Each task has five training phrasings, one separate validation phrasing, and two separate test phrasings. Validation and test use disjoint input groups; prompts are not reused across partitions. The original tokenizer is kept unchanged. A small replay term uses the recovered Core 016 reference-language corpus to monitor forgetting.

Run from the repository root with the private Core 018 archive and Core 016 reference archive:

```sh
export PYTHONPATH=training/chaos-core-008:training/chaos-core-009:training/chaos-core-019
python -m unittest discover -s training/chaos-core-019 -p 'test_*.py' -v
python training/chaos-core-019/train.py CORE_018_CHECKPOINT CORE_016_READING_JSON NEW_PRIVATE_OUTPUT --steps 400 --threads 1 --per-family 400
```

The trainer verifies the exact parent weight/tokenizer pins, writes a separate checkpoint, selects only on validation, compares the parent and candidate on held-out inputs, checks prior Core 017/018 tasks for regression, and measures reference bits-per-byte. It never overwrites the parent or changes production routing. Candidate artifacts belong in private storage; do not commit weights or private corpora.

## Initial measured attempt (rejected)

Seed 19019, 80 updates, 400 input groups per family, 11 families. The validation sample scored 0/22 exact. On a small, separately sampled held-out set, the parent and candidate both scored 0/22. The candidate fell from 2/9 to 1/9 on the sampled Core 018 regression checks and from 1/7 to 0/7 on sampled Core 017 checks. Reference bits-per-byte worsened from 2.7217 to 2.7348 on the recorded sample. This attempt is rejected; Core 018 remains the incumbent. The result is evidence of an unsuccessful training attempt, not a capability improvement.

The small regression samples are diagnostic, not release benchmarks. The full native acceptance gate in `training/native-eval/acceptance_gate.py` remains the required promotion gate; the current 20-task free-generation diagnostic and this small pilot do not meet its minimum evaluation size or quality threshold. No automatic promotion or external inference is permitted.
