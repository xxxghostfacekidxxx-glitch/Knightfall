# Exact tools for the private CPU runtime

Core 018 can opt into a second loopback endpoint that recognizes bounded arithmetic, numeric comparison, first/last item selection, list counts, and two composed instructions. These answers use exact local operations, not a model sample. The command must match an entire supported form; unsupported or ambiguous input returns 422 rather than invoking a fallback. This is not a general language parser: decimals, multi-step prose beyond the two supported compositions, and free-text questions are out of scope.

Start with the Core 018 archive's checkpoint directory and trusted checkpoint/tokenizer pins from `exact-tools-evaluation.json`:

```sh
python training/chaos-core-009/local_service.py CORE_018_CHECKPOINT \
  --model chaos-core-018 --weights-sha256 WEIGHTS_SHA256 \
  --tokenizer-sha256 TOKENIZER_SHA256 --enable-exact-tools
```

Send the same JSON fields as the neural endpoint, to `POST /tools/answer` instead of `POST /generate`:

```json
{"prompt":"Remove the first entry from pearl, amber, jade, then count the rest.","checkpoint":"WEIGHTS_SHA256","tokenizer":"TOKENIZER_SHA256"}
```

The response includes `response: "2"`, `operation: "drop_count"`, `answerSource: "exact-tools"`, and the model identity. No network service or arbitrary code is called. The default server still responds with 404 on this endpoint; existing neural requests are unchanged. The private runtime does not expose these tools on Knightfall's live chat.

## Evidence and rerun

The opt-in route returned 88 correct, 0 wrong, and 56 abstentions on Core 018's existing 144-prompt synthetic suite. Core 018's separate neural evaluation previously returned 22/144 exact on these prompts. This is tool coverage, not improved neural learning. The endpoint also returned all 27 developer-authored positive answers and rejected 30/30 unsupported/malformed examples with no neural calls. These checks are not a blind natural-language benchmark or production approval.

```sh
export PYTHONPATH=training/chaos-core-017:training/chaos-core-009:training/chaos-core-008
python training/chaos-core-018/benchmark_exact.py CORE_018_CHECKPOINT WEIGHTS_SHA256 TOKENIZER_SHA256
```
