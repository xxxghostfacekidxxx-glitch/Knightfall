# Core 015 reading and native reasoning
Two real 60-step CPU trials from original Core 014, on verified excerpts from all five archived books, with separate titles for train/validation/test. First run rejected on reasoning regression; second passed the loss gate. Diagnostic free generation remains 0/20. Do not promote. The full reading archive remains staged, not trained.

Separately, original bounded native reasoning in backend/chaos-native-reasoning.mjs returns exact calculations and strict text/list operations, without inference. The source and test blobs match the local Node-tested files. Wired into standalone and Independent Core; production and full integration verification pending.

Reproduction: `python extract_reading.py ../chaos-core-014/reading excerpts.json prepared` from this directory. With original pinned checkpoints/corpora and Core 008 modules on PYTHONPATH, run `python train_reading.py PARENT OLD RECENT VOICE prepared/reading/manifest.json OUTPUT --steps 60 --lr .00006`. Full local receipts, actual weights, excerpt files, original architecture, and native test logs in the private backup. No paid compute or external model.
