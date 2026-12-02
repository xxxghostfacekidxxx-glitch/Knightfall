# Core 018: phrasing and composition pilot

Continues from the pinned Core 017 checkpoint. Seven instruction families receive five new training phrasings each, and two new families combine simple operations: choose the larger number then add one, and remove the first list item then count the rest. The training set remains in the original Core 017 input-group partition, so there is no training on earlier test inputs. New validation and test templates are distinct from training; the test uses two templates per family on disjoint input groups within each family.

Evaluation measures direct neural generation, not the deterministic tools. It compares parent and candidate on a fresh 144-prompt suite and the unchanged Core 017 84-prompt regression suite. The fresh suite is a synthetic template test, not proof of robustness on natural chat or an independent release evaluation. Live chat and hosting are unchanged.

Run from the repository root with a local CPU PyTorch environment and the private Core 017 and Core 016 archives:

```sh
export PYTHONPATH=training/chaos-core-017:training/chaos-core-009:training/chaos-core-008
python training/chaos-core-018/continue_training.py CORE_017_CHECKPOINT CORE_016_TRIAL/reading.json NEW_OUTPUT_DIR
python training/chaos-core-018/probe_loopback.py NEW_OUTPUT_DIR WEIGHTS_SHA256 TOKENIZER_SHA256
```

Use the pins in the evaluation receipt. Keep the checkpoint and per-prompt receipts in private storage. The CPU runtime requires no hosted model and will reject mismatched checkpoint identity.

## Observed results

400 training steps selected the final validation checkpoint (11/72 exact). Compared with Core 017, Core 018 went from **15/144 to 22/144** on the fresh wording-and-input set and from **7/84 to 8/84** on the unchanged regression set. On the two composed families together, it went from **4/32 to 9/32**, led by removing an item and counting the rest (4/16 to 8/16). On new addition and subtraction wording it reached 2/32 jointly, up from zero. First/last selection and simple counting regressed on the fresh suite. This is a research candidate, not a reliable replacement for live chat.

The pinned local API returned all 36 probe responses, rejected a wrong hash, and used no hosted fallback. It answered 4/36 correctly. The general free-answer diagnostic remained 0/20. All 29 local tests passed; no live model or hosting changes were made.

For the opt-in deterministic endpoint and measured coverage, see [Exact tools](EXACT-TOOLS.md).

For the two-worker local launcher and the real outage drill, see [the standalone service guide](standalone/README.md).
