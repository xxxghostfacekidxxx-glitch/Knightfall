# Core 016 — full-pass reference-language continuation

Actual CPU training from the original Core 015 checkpoint: 326 steps over every retained training window from the installed Python 3.13.5 reference. The private archive retains weights, tokenizer, optimizer resume state, exact corpus/manifest, original source modules, full report, diagnostic and license notices. See evaluation.json. Trainer inputs are pinned. Run with the Core 008 modules on PYTHONPATH, Python 3.13.5 and PyTorch; `python train_reference.py PARENT OLD RECENT VOICE OUTPUT --chunk 80` resumes until the full pass is complete. No private checkpoint is published to the public repository.

The normal verified Lord Vader chat now selects recognized native computations before hosted inference (no photo/forge/explicit engine route override). Six local Node test suites passed; production deployment and full CI remain unverified. The original neural model still fails the reused free-generation diagnostic; do not promote. A public-domain reading-corpus transfer workflow was added, but no run was visible, so the larger literary corpus remains staged.

Next acceptance requires substantially broader natural-language training and actual held-out generation; loss alone is not release evidence.

## Offline serving and quality baseline

Core 016 is explicitly recognized by the private CPU server. The external model ID is `chaos-core-016`; the trainer report must identify `chaos-core-016-reference`. The original report, weights and tokenizer stay untouched. The server remains loopback-only, marks results experimental, and never falls back to hosted inference.

```sh
python training/chaos-core-009/local_service.py CHECKPOINT_DIRECTORY \
  --model chaos-core-016 --weights-sha256 WEIGHTS_SHA256 \
  --tokenizer-sha256 TOKENIZER_SHA256
```

Use the directory containing `report.json`, `weights.pt`, and `tokenizer.json`; supply trusted deployment pins, not hashes from untrusted artifacts. December 2 verification loaded the real private checkpoint, confirmed both pins at `/health`, and obtained CPU responses via `/generate`. The serving, checkpoint vault, expansion and native benchmark suites passed locally (14 tests). The existing 20-probe diagnostic reproduced 6/20 raw multiple-choice, 3/20 token-normalized, 2/20 byte-normalized, and 0/20 free exact. This confirms serving, not response quality or production availability.

For subsequent checkpoints, track reference loss and free-generation accuracy as separate curves. Compare the parent and candidate with the same prompts, decoding budget and scoring; keep a new topic-separated instruction/answer suite out of all training and selection. A reused diagnostic can catch regressions but is not promotion evidence. Prioritize instruction-following and short answer coherence before another reference-only continuation. Leave the owner-facing production path unchanged until a new candidate clears quality and private deployment acceptance.
