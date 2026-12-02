# Core 016 literary continuation pilot (not promoted)

The pinned five-book corpus is now usable directly from the repository. The run kept three training titles and one distinct title each for validation and test, filtering exact duplicate token windows. It performed 120 CPU optimizer steps from the private Core 016 checkpoint, using 720 unique literature windows and mixing in technical-reference replay. The manifest includes 406,595 source words; the pilot did not train on the full collection.

On a fixed held-out literary sample, bits per byte fell from 3.463 to 3.047 (12.0%). Held-out reference bits per byte fell from 3.305 to 3.158 (4.5%). The reused free-generation diagnostic remained 0/20, and a new 12-prompt short-instruction spot check was also 0/12 for both checkpoints. The raw multiple-choice score fell from 6/20 to 5/20. Keep this as research evidence, not an upgrade for live chat. Next experiment: instruction tuning with balanced replay, evaluated on a separate instruction suite before promotion.

Reproduce from the repository root with local CPU PyTorch and the original Core 016 archive's `trial/` directory:

```sh
export PYTHONPATH=training/chaos-core-008:training/chaos-core-009:training/chaos-core-014:training/chaos-core-016:training/native-eval
python training/chaos-core-literary-pilot/train.py "$PWD" CORE_016_TRIAL_DIR NEW_OUTPUT_DIR
```

The run verifies the Core 016 input pins, source manifests and book-split checks. It writes a separate checkpoint and report, with no hosted inference, deployment or automatic promotion. Checkpoint weights and raw diagnostics are kept privately.
