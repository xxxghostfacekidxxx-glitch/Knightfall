"""Fit a local instruction candidate, never changing the parent or a live model."""
import argparse
from collections import Counter
from dataclasses import asdict
import json
from pathlib import Path
from random import Random
import shutil

import torch
from torch.nn import functional as F

from core import BOS, EOS, PAD, SEP, batch, evaluate, restore, row, sha
from curriculum import OPERATIONS, balanced_subset, canonical, familiar_wording, make_examples

SCHEMA = "chaos-core-017-instruction"
PARENT_PINS = {
    "weights.pt": "b9ae72afb5d0c4f718dfaac5d10090bfb2246c2f229f2d18cf5e047adb9e1105",
    "tokenizer.json": "5d1249efb19352cb96ba9213a1ffc08dd11669648c50afa7cdaf7e5b7e7b0456",
    "reading.json": "21a56654d773c8d080a0034e9da095d39041b42affa0b591b909990fd12fd3c1",
    "report.json": "d302c056c4d7f6f2100fa29089a32582cbecc79b3bad67a855639046b08aea5a",
}

def objective(net, rows, replay):
    x, y = batch(rows + replay)
    loss = F.cross_entropy(net(x).transpose(1, 2), y, ignore_index=-100, reduction="none")
    per_example = loss.sum(-1) / y.ne(-100).sum(-1)
    supervised = per_example[:len(rows)].mean()
    return supervised + .22 * per_example[len(rows):].mean() if replay else supervised

@torch.no_grad()
def decode(net, tokenizer, prompts, max_tokens=12):
    """Greedy free generation, grouped in short batches; no options or target input."""
    if not 1 <= max_tokens <= 64:
        raise ValueError("invalid generation budget")
    net.eval()
    results = []
    for start in range(0, len(prompts), 16):
        group = prompts[start:start + 16]
        seqs = [[BOS]+tokenizer.encode(p)+[SEP] for p in group]
        outputs = [[] for _ in seqs]
        active = list(range(len(seqs)))
        for _ in range(max_tokens):
            active = [i for i in active if len(seqs[i]) < net.config["context"]]
            if not active:
                break
            width = max(len(seqs[i]) for i in active)
            x = torch.tensor([seqs[i]+[PAD]*(width-len(seqs[i])) for i in active])
            logits = net(x)[torch.arange(len(active)), [len(seqs[i])-1 for i in active]]
            logits[:, [PAD, BOS, SEP]] = -torch.inf
            nxt = logits.argmax(-1).tolist()
            keep = []
            for i, token in zip(active, nxt):
                if token != EOS:
                    outputs[i].append(token)
                    seqs[i].append(token)
                    keep.append(i)
            active = keep
        results.extend(tokenizer.decode(ids) for ids in outputs)
    return results

def score(net, tok, probes):
    predictions = decode(net, tok, [x.prompt for x in probes])
    totals = {f: Counter(correct=0, total=0) for f in OPERATIONS}
    receipts = []
    for probe, answer in zip(probes, predictions):
        ok = canonical(answer) == canonical(probe.answer)
        totals[probe.family].update(total=1, correct=int(ok))
        receipts.append({**asdict(probe), "generated": answer, "correct": ok})
    return {"families": totals, "total": len(probes),
            "correct": sum(s["correct"] for s in receipts)}, receipts

def write_json(path, data):
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")
    tmp.replace(path)

def run(parent, output, steps=480, seed=17017, threads=3):
    parent, out = Path(parent), Path(output)
    if not 40 <= steps <= 2400 or not 1 <= threads <= 8:
        raise ValueError("invalid training budget")
    for name, expected in PARENT_PINS.items():
        if sha(parent / name) != expected:
            raise ValueError("parent pin mismatch: " + name)
    out.mkdir(mode=0o700)
    torch.set_num_threads(threads)
    torch.manual_seed(seed)
    rng = Random(seed)
    model, tok = restore(parent)
    data = make_examples(seed)
    val = balanced_subset(data["validation"], 6, seed+1)
    test = balanced_subset(data["test"], 12, seed+2)
    training = {f: [row(tok, x.prompt, x.answer, model.config["context"]) for x in v]
                for f, v in data["train"].items()}
    reference = json.loads((parent / "reading.json").read_text())
    replay = reference["train"]
    ref_probes = Random(seed+3).sample(reference["test"], 64)
    opt = torch.optim.AdamW(model.parameters(), lr=.0006, weight_decay=.02)
    best = (-1, float("-inf"))
    best_step = 0
    history = []
    losses = []
    for step in range(1, steps+1):
        model.train()
        selected = [rng.choice(training[f]) for f in OPERATIONS for _ in range(2)]
        opt.zero_grad(set_to_none=True)
        loss = objective(model, selected, rng.sample(replay, 3))
        if not torch.isfinite(loss):
            raise ValueError("nonfinite training objective")
        loss.backward()
        torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        opt.param_groups[0]["lr"] = .0006 * min(1., step/40) * (1 - .55*step/steps)
        opt.step()
        losses.append(loss.item())
        if step % 80 == 0 or step == steps:
            exact, _ = score(model, tok, val)
            mean_loss = sum(losses)/len(losses)
            losses.clear()
            mark = (exact["correct"], -mean_loss)
            if mark > best:
                best, best_step = mark, step
                tmp = out/"weights.tmp"
                torch.save(model.state_dict(), tmp)
                tmp.replace(out/"weights.pt")
            history.append({"step": step, "training_objective": mean_loss, "validation": exact})
            print(f"step {step}: loss {mean_loss:.3f}, unseen validation wording "
                  f'{exact["correct"]}/{exact["total"]}', flush=True)
    # The test split and reference-test samples are scored only after selection.
    model.load_state_dict(torch.load(out/"weights.pt", weights_only=True, map_location="cpu"))
    original, _ = restore(parent)
    comparisons, details = {}, {}
    for label, probes in (("unseen_wording_and_inputs", test),
                          ("familiar_wording_unseen_inputs", familiar_wording(test))):
        comparisons[label], details[label] = {}, {}
        for name, m in (("parent", original), ("candidate", model)):
            comparisons[label][name], details[label][name] = score(m, tok, probes)
    shutil.copyfile(parent/"tokenizer.json", out/"tokenizer.json")
    report = dict(schema=SCHEMA, config=model.config, weights_sha256=sha(out/"weights.pt"),
                  tokenizer_sha256=sha(out/"tokenizer.json"), parent=PARENT_PINS,
                  curriculum_sha256=sha(Path(__file__).with_name("curriculum.py")),
                  seed=seed, steps=steps, selected_step=best_step, threads=threads,
                  split_sizes={s: {f: len(v) for f, v in families.items()} for s, families in data.items()},
                  history=history, comparisons=comparisons,
                  reference_test_bits_per_byte={name:evaluate(m, ref_probes, tok)["bits_per_byte"]
                                                for name,m in (("parent",original),("candidate",model))},
                  production_ready=False, external_inference=False,
                  limitations="Synthetic tasks only; holdouts use unseen groups and one held-out template per family. No general chat or release claim.")
    write_json(out/"report.json", report)
    write_json(out/"generation-receipts.json", details)
    print(json.dumps({"selected_step":best_step, "comparisons":comparisons,
          "reference_test_bits_per_byte":report["reference_test_bits_per_byte"]}, default=dict), flush=True)
    return report

if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("parent")
    p.add_argument("output")
    p.add_argument("--steps", type=int, default=480)
    p.add_argument("--seed", type=int, default=17017)
    p.add_argument("--threads", type=int, default=3)
    run(**vars(p.parse_args()))
