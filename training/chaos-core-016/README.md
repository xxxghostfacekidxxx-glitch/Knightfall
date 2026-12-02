# Core 016 — full-pass reference-language continuation

Actual CPU training from the original Core 015 checkpoint: 326 steps over every retained training window from the installed Python 3.13.5 reference. The private archive retains weights, tokenizer, optimizer resume state, exact corpus/manifest, original source modules, full report, diagnostic and license notices. See evaluation.json. Trainer inputs are pinned. Run with the Core 008 modules on PYTHONPATH, Python 3.13.5 and PyTorch; `python train_reference.py PARENT OLD RECENT VOICE OUTPUT --chunk 80` resumes until the full pass is complete. No private checkpoint is published to the public repository.

The normal verified Osiris chat now selects recognized native computations before hosted inference (no photo/forge/explicit engine route override). Six local Node test suites passed; production deployment and full CI remain unverified. The original neural model still fails the reused free-generation diagnostic; do not promote. A public-domain reading-corpus transfer workflow was added, but no run was visible, so the larger literary corpus remains staged.

Next acceptance requires substantially broader natural-language training and actual held-out generation; loss alone is not release evidence.
