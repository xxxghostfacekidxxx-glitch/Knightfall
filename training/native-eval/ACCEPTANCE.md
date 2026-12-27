# Original model acceptance gate

The native benchmark in `benchmark_native.py` records exact free-generation results separately from multiple-choice likelihood. A candidate must not be promoted on falling token loss or improved multiple-choice scores alone.

Run after benchmarking both checkpoints against the same immutable suite and decoding budget:

```sh
python training/native-eval/acceptance_gate.py PARENT_REPORT CANDIDATE_REPORT
python -m unittest discover -s training/native-eval -p 'test_acceptance_gate.py'
```

Default release thresholds are intentionally strict:

- At least 100 identical held-out tasks.
- At least 70% exact free-generation accuracy overall.
- At least 60% exact accuracy in every domain, with at least 10 tasks per domain.
- At least a five-percentage-point improvement over the parent.
- No domain may regress by more than five percentage points.
- Both reports must identify local inference, the same suite hash, task IDs and generation-token budget, and distinct checkpoint hashes.

A passing result means only **eligible for separate owner review**. It does not deploy, replace a checkpoint, or prove broad intelligence. Keep the evaluation suite out of training and validation, and do not repeatedly tune against it. The current 20-task developer diagnostic is too small for this gate and its reported 0/20 free-generation score is not close to acceptance. Thresholds can be adjusted explicitly for research, but any relaxation must be recorded and must not be described as passing the default release gate.
