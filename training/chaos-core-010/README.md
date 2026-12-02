# Chaos Core 010 research candidate

Proposed 12-block, width-128, 1,024-context transformer (2,690,176 parameters with original 1,024-token vocabulary). Depth expansion preserves incumbent logits before training. Requires genuine Core 009 weights; no substitute initialization, automatic promotion or claim of training completion.

```sh
python training/chaos-core-010/checkpoint_vault.py backup /path/core009 --pins training/chaos-core-009/evaluation.json --destination /path/backup-vault
python training/chaos-core-010/checkpoint_vault.py restore /path/backup-vault/<identity> --pins training/chaos-core-009/evaluation.json --destination /path/restored009
python training/chaos-core-010/continue_train.py /path/core009 training/chaos-core-009/evaluation.json /path/approved-corpus.json /path/candidate010
```

Backup directories are content-addressed, copied and rehashed before rename. Keep a second copy on an independent disk or private storage; local snapshot alone cannot protect against host loss. Backup does not encrypt files or provision storage. Use access-controlled directories, trusted pins and no concurrent writers to the same destination. Training requires an independently reviewed corpus and rejects exact cross-split prompt overlap; topic/near-duplicate review remains manual. The held-out test is evaluated only after validation selection. No live model or permissions are changed.
