# Chaos Core 009
Experimental continued training from original 008 weights. See evaluation.json. `expand.py` imports the original Core 008 model API; the downloadable standalone package contains the matching core.py, corpus builder, full training data, actual weights, trainer, HTTP service, tests and logs. Archive SHA-256 recorded in evaluation.json. No production promotion; the 768-token capacity is not evidence of long-context reasoning. Worker service binding remains unprovisioned. No hosted inference fallback.

## First-party primary and standby service

Run from the repository root, with the original downloaded checkpoint directory and trusted hashes recorded in its corresponding evaluation JSON:
```sh
python training/chaos-core-009/local_service.py /path/to/core009 --model chaos-core-009 --weights-sha256 <009-weights-pin> --tokenizer-sha256 <009-tokenizer-pin> --port 8766
python training/chaos-core-009/local_service.py /path/to/core008 --model chaos-core-008 --weights-sha256 <008-weights-pin> --tokenizer-sha256 <008-tokenizer-pin> --port 8767
python training/chaos-core-009/test_standby.py
```
Requires local Python and PyTorch; use isolated, access-controlled hosts/containers and a private authenticated service bridge. Loopback HTTP is not a Cloudflare Worker binding by itself. No publicly exposed inference route, no outbound hosted inference, no automatic artifact download. A standby on the same host protects only against some process failures, not host loss. Each process verifies actual file hashes and exact architecture before loading. Health endpoint returns only model and pins. Tests use synthetic weights for cache parity, not a quality benchmark.
