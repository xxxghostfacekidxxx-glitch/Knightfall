# Chaos Core 011 — research only

See evaluation.json for the actual pinned checkpoint and measurements. The private owner Library archive at Knightfall/Chaos Core Backups/Chaos-Core-011-standalone.zip contains weights, tokenizer, corpus, quarantine ledger, generator, trainer, recovery evaluation script and logs. No member messages or external LLM inference used for this experiment.

Run the archived `build_corpus.py /path/to/core010/corpus.json data-new`, then `train.py /path/to/core010/checkpoint data-new/corpus.json checkpoint-new --steps 120 --replay 1979` using Python and PyTorch 2.10 CPU. Training completed; the command timed out during final evaluation. The archived finish_eval.py recovered metrics from saved weights; it assumes the recorded directory layout. The 12 fresh probes were run with a 16-token generation budget. Core architecture self-tests 6/6 and checkpoint restore/cached-logit agreement passed.

## Acceptance decision

- New reasoning validation loss improved, but legacy loss worsened, and fresh exact tasks remained 0/12. No production promotion.
- 10,145 retained training rows are mostly templated procedural examples, not a broad language corpus. 6,598 proposed rows quarantined. Exact prompt, long answer and lexical trigram overlap checks are not semantic independence; prior weights may have seen overlapping text.
- Next training wave: ingest diverse rights-reviewed documents and conversations; strengthen provenance, document/topic-family separation, exact and semantic audit, then use replay-balanced training with a legacy regression limit. Freeze a separately authored acceptance suite outside the training archive and evaluate only after candidate selection.
- Permanent independently controlled inference hosts, authenticated bindings, outage drills and owner canary remain open. No paid resource or production routing changes made.
