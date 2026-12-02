# Core 017: offline instruction pilot

This experiment starts from the original, pinned Core 016 archive. It trains on seven synthetic short-instruction families with equal batch representation: addition, subtraction, larger and smaller selection, first and last list-item selection, and counting. A separate reference-text replay term reduces forgetting. No hosted inference or external weights are used.

Unordered operand pairs and unordered input word sets stay within a single split, including across families. Validation and test use different templates from training and from each other. The result reports exact free generation on new wording/new inputs separately from familiar wording/new inputs. Candidate selection sees validation only. The tests do not establish robustness on arbitrary natural language, unfamiliar words or numbers, open-ended conversation, or production traffic.

Run from the repository root with CPU PyTorch:

```sh
export PYTHONPATH=training/chaos-core-009:training/chaos-core-008
python training/chaos-core-017/test_instruction.py
python training/chaos-core-017/train.py CORE_016_TRIAL_DIR NEW_PRIVATE_OUTPUT_DIR
python training/chaos-core-017/verify.py NEW_PRIVATE_OUTPUT_DIR WEIGHTS_SHA256 TOKENIZER_SHA256
```

The final command exercises real weights over the loopback /health and /generate endpoints and checks that invalid pins are rejected. Use the pinned digests in the evaluation receipt. The runtime is experimental, has no hosted fallback, and is not set as the live chat model. Keep weights, tokenizer and per-prompt receipts in the private archive, not Git.

## Measured run

Training ran for 480 steps; the best validation checkpoint was step 320 (5/42 exact). With new wording and new input combinations, Core 017 answered 7/84 versus Core 016's 0/84. On the same new input combinations with familiar wording, it answered 17/84 versus 2/84. Most familiar-wording gains came from counting, and both addition and subtraction scored 0/12 each when rephrased. The candidate learns some narrow behaviors but is not reliable enough for live chat.

For the next round, use diverse natural phrasing and multi-step examples, test more than one rewording per family, and score separate prompts for arithmetic and general conversation. Keep deterministic arithmetic separate from the neural benchmark so the latter cannot be inflated by scripted tools.

The pinned candidate served all 28 loopback probes with no hosted fallback, rejected a mismatched hash, and answered 1/28 correctly. The pre-existing general free-answer diagnostic stayed at 0/20. Twenty-two local tests passed. The evaluation receipt records both the working runtime and the failed quality checks; no release or production change was made.
