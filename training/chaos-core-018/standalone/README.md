# Miss Chaos standalone Core 018 service

One launcher starts a loopback gateway with two separate CPU workers and independently stored copies of the same pinned Core 018 checkpoint. It requires Python 3.11+ and a working local CPU PyTorch installation (tested with 2.10.0). Once those dependencies and the checkpoint are present, serving, failover and restart need neither internet access nor an external model.

```text
local client → 127.0.0.1:8866 (/answer) → primary CPU process
                                     └─→ standby CPU process
```

Prepare two distinct directories containing the original private checkpoint's `report.json`, `weights.pt`, and `tokenizer.json`. Do not use symlinks or hard links to the same underlying files. Keep copies on separate storage if desired; same-host copies are not a replacement for an independent machine.

```sh
python training/chaos-core-018/standalone/start.py PRIMARY_CHECKPOINT STANDBY_CHECKPOINT \
  --weights-sha256 WEIGHTS_SHA256 --tokenizer-sha256 TOKENIZER_SHA256
```

Use the trusted weights and tokenizer pins from [the outage drill receipt](outage-evaluation.json), not values read from an untrusted archive. Wait for the ready message before making the first request. Ports default to 8866 (gateway), 8867 and 8868 (workers); `--replica-timeout` adjusts the per-attempt socket timeout on a slower host. Stop with Ctrl+C or SIGTERM.

```sh
curl -fsS http://127.0.0.1:8866/health
curl -fsS -H 'Content-Type: application/json' \
  -d '{"prompt":"Take 8 away from 6"}' http://127.0.0.1:8866/answer
```

- With no mode specified, only the exact tools may answer. They return a supported result or 422; a valid decline is never retried as a neural guess.
- Set `"mode":"neural"` explicitly for experimental local text generation. A successful transport response is not a guarantee of answer quality.
- The gateway checks model identity and pinned weights and tokenizer on each response. If a replica is unavailable or unverified, it tries the other replica in the same mode. If both fail, it returns 503 and does not call a hosted model. Successful replies report the serving replica and answer source.
- Worker transitions are visible in `/health`. The launcher restarts an exited worker automatically, up to five consecutive attempts with bounded backoff. A background watchdog checks signed readiness even without client traffic. An already-ready worker that misses at least three checks over at least 12 seconds is stopped and restarted; a newly launched worker gets 30 seconds to load before it can be stopped. Only 30 seconds of successful health checks can replenish the restart budget. An exhausted budget requires a launcher restart; use `--no-auto-restart` to disable the watchdog and restarts for manual maintenance. A long overload can look like a freeze, and the gateway can still wait for the primary socket timeout before trying the standby. Do not expose these development ports to the public internet or other users. This loopback program is not an authenticated owner bridge.

## Verification

Run `python training/chaos-core-018/standalone/test_gateway.py` for the fake-worker protocol tests. To repeat the actual outage test with the private checkpoints, run:

```sh
python training/chaos-core-018/standalone/drill.py PRIMARY_CHECKPOINT STANDBY_CHECKPOINT WEIGHTS_SHA256 TOKENIZER_SHA256
```

The drill uses disposable worker processes and a disposable corrupted copy. It does not edit the supplied checkpoints. It verifies actual primary and standby answers, explicit neural transport after primary loss, local-only failure when both workers are gone, clean restart from the saved copies, automatic recovery from primary exit and an intentionally frozen primary (Linux), and rejection of a corrupt standby. It does not prove failover between computers, availability after gateway failure, general chat quality, or a Knightfall production deployment.

For the checkpoint-integrity and signed-worker review, see [offline integrity review](INTEGRITY.md).

For the shorter launcher and the Python-only Lite package, see [device quickstart](PORTABILITY.md).
