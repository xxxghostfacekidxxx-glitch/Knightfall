"""Offline continuation pilot from Core 016; never promotes or overwrites the parent."""
import argparse
import json
import random
from pathlib import Path

import torch
from torch.nn import functional as F
from core import restore, sha, evaluate, batch
from build_reading import build
from train_reference import windows
from benchmark_native import run as benchmark

def main(repo, parent, out, steps=120):
    repo, parent, out = map(Path, (repo, parent, out))
    if not 1 <= steps <= 500:
        raise ValueError("pilot budget must be 1–500 steps")
    pins = json.loads((repo / "training/chaos-core-016/evaluation.json").read_text())
    manifest = repo / "training/chaos-core-014/reading/manifest.json"
    original = ("weights.pt", "tokenizer.json", "report.json", "source_manifest.json")
    for filename, key in zip(original, ("weights", "tokenizer", "report", "source_manifest")):
        if sha(parent / filename) != pins[key + "_sha256"]:
            raise ValueError(f"pin mismatch: {filename}")
    ref_manifest = json.loads((parent / "source_manifest.json").read_text())
    if sha(parent / "reading.json") != ref_manifest["reading_sha256"]:
        raise ValueError("reference replay hash mismatch")
    out.mkdir(mode=0o700)
    torch.set_num_threads(3)
    seed = 17017
    torch.manual_seed(seed)
    rng = random.Random(seed)
    net, tok = restore(parent)
    source = build(manifest, out / "chunks")
    order = ("test", "validation", "train")
    rows = {}
    seen = set()
    for split in order:
        rows[split] = []
        for line in (out / "chunks" / (split + ".jsonl")).read_text().splitlines():
            record = json.loads(line)
            for window in windows(tok, record["text"]):
                key = tuple(window[1])
                if key not in seen:
                    rows[split].append(window)
                    seen.add(key)
        if not rows[split]:
            raise ValueError("empty literary split")
    reference = json.loads((parent / "reading.json").read_text())
    # Exact token-window isolation also applies to reference replay.
    holdouts = {tuple(y) for split in ("test", "validation") for _, y in rows[split] + reference[split]}
    rows["train"] = [(x,y) for x,y in rows["train"] if tuple(y) not in holdouts]
    replay = [(x,y) for x,y in reference["train"] if tuple(y) not in holdouts]
    samples = {"literary_validation": rows["validation"], "reference_validation": reference["validation"]}
    samples = {k: random.Random(seed + 1).sample(v, min(128, len(v))) for k,v in samples.items()}
    opt = torch.optim.AdamW(net.parameters(), lr=0.00012, weight_decay=.02)
    indices = rng.sample(range(len(rows["train"])), 6 * steps)
    measure = lambda groups: {k: evaluate(net,v,tok)["bits_per_byte"] for k,v in groups.items()}
    baseline = measure(samples)
    history = []
    print("baseline", baseline, flush=True)
    for step in range(steps):
        fresh = [rows["train"][j] for j in indices[6*step:6*(step+1)]]
        net.train()
        x,y = batch(fresh + rng.sample(replay, 2))
        opt.zero_grad(set_to_none=True)
        losses = F.cross_entropy(net(x).transpose(1,2), y, reduction="none", ignore_index=-100)
        loss = (losses.sum(1) / y.ne(-100).sum(1)).mean()
        if not torch.isfinite(loss):
            raise ValueError("nonfinite loss")
        loss.backward()
        torch.nn.utils.clip_grad_norm_(net.parameters(), 1.)
        opt.param_groups[0]["lr"] = 0.00012 * min(1., (step + 1) / 15)
        opt.step()
        if (step + 1) % 40 == 0 or step + 1 == steps:
            history.append(dict(step=step+1, losses=measure(samples)))
            print(history[-1], flush=True)
    final = history[-1]["losses"]
    test = {"literary_test": rows["test"], "reference_test": reference["test"]}
    test = {k: random.Random(seed + 2).sample(v, min(128, len(v))) for k,v in test.items()}
    after_test = measure(test)
    torch.save(net.state_dict(), out / "weights.pt")
    (out / "tokenizer.json").write_bytes((parent / "tokenizer.json").read_bytes())
    report = dict(schema="chaos-core-literary-pilot-v1", config=net.config,
                  parent_sha256=pins["weights_sha256"], weights_sha256=sha(out/"weights.pt"),
                  tokenizer_sha256=pins["tokenizer_sha256"], source=source, steps=steps,
                  fresh_windows=len(indices), seed=seed, peak_lr=0.00012,
                  baseline=baseline, history=history, test_candidate=after_test,
                  meets_pilot_validation=final["literary_validation"] <= baseline["literary_validation"]*.98
                  and final["reference_validation"] <= baseline["reference_validation"]*1.01,
                  production_ready=False, external_inference=False)
    (out/"report.json").write_text(json.dumps(report,indent=2)+"\n")
    suite = repo/"training/native-eval/suite.json"
    report["diagnostic_candidate"] = benchmark(out, report["weights_sha256"],
        report["tokenizer_sha256"], suite, out/"diagnostic.json")["totals"]
    net,_ = restore(parent)
    report["test_parent"] = measure(test)
    report["diagnostic_parent"] = benchmark(parent, pins["weights_sha256"],
        pins["tokenizer_sha256"], suite, out/"parent-diagnostic.json")["totals"]
    (out/"report.json").write_text(json.dumps(report,indent=2)+"\n")
    print(json.dumps(report,indent=2),flush=True)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for n in ("repo","parent","out"):
        parser.add_argument(n)
    parser.add_argument("--steps",type=int,default=120)
    main(**vars(parser.parse_args()))
