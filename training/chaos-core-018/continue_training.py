"""Evaluate whether broader wording transfers beyond the Core 017 task templates."""
import argparse
from collections import defaultdict
from dataclasses import asdict
import json
from pathlib import Path
from random import Random
import shutil

import torch
from core import evaluate, restore, row, sha
from curriculum import balanced_subset, canonical, make_examples
from phrasing import generate, versioned_sample
from train import decode, objective, score, write_json

PINS = {
    "report.json":"8ebd4cd43c57901ac6e0565c31ebe0b46e537294f1917607027b981c756d6110",
    "weights.pt":"bd41234435d92b083936158f8ccb5a22d121a90a321fee6a4059c7b733e9fafe",
    "tokenizer.json":"5d1249efb19352cb96ba9213a1ffc08dd11669648c50afa7cdaf7e5b7e7b0456",
}
REPLAY_PIN = "21a56654d773c8d080a0034e9da095d39041b42affa0b591b909990fd12fd3c1"
SCHEMA = "chaos-core-018-phrasing"

def compare(net,tok,probes):
    totals=defaultdict(lambda:{"correct":0,"total":0})
    variants=defaultdict(lambda:{"correct":0,"total":0})
    rows=[]
    for probe, answer in zip(probes,decode(net,tok,[p.prompt for p in probes]),strict=True):
        correct=canonical(answer)==canonical(probe.answer)
        for counts in (totals[probe.family],variants[probe.variant]):
            counts["total"]+=1
            counts["correct"]+=int(correct)
        rows.append({**asdict(probe),"generated":answer,"correct":correct})
    return {"total":len(rows),"correct":sum(p["correct"] for p in rows),
            "families":dict(totals),"variants":dict(variants)},rows

def run(parent,replay,output,steps=400,threads=3,seed=18018):
    parent,replay,out=Path(parent),Path(replay),Path(output)
    if not 40<=steps<=2400 or not 1<=threads<=8:
        raise ValueError("invalid training budget")
    if any(sha(parent/name)!=pin for name,pin in PINS.items()) or sha(replay)!=REPLAY_PIN:
        raise ValueError("untrusted parent or replay artifact")
    out.mkdir(mode=0o700)
    torch.set_num_threads(threads)
    torch.manual_seed(seed)
    rng=Random(seed)
    net,tok=restore(parent)
    corpus=generate()
    ref=json.loads(replay.read_text())
    val=versioned_sample(corpus["validation"],8,seed+1)
    opt=torch.optim.AdamW(net.parameters(),lr=.00042,weight_decay=.02)
    best=(-1,float("-inf"))
    best_step=0
    history=[]
    losses=[]
    seen=set()
    for step in range(1,steps+1):
        probes=[rng.choice(v) for v in corpus["train"].values()]
        probes += [rng.choice(corpus["train"][k]) for k in ("add","subtract","drop_count")]
        seen.update(p.prompt for p in probes)
        batch=[row(tok,p.prompt,p.answer,net.config["context"]) for p in probes]
        net.train()
        opt.zero_grad(set_to_none=True)
        loss=objective(net,batch,rng.sample(ref["train"],2))
        if not torch.isfinite(loss):
            raise ValueError("nonfinite training objective")
        loss.backward()
        torch.nn.utils.clip_grad_norm_(net.parameters(),1.0)
        opt.param_groups[0]["lr"]=.00042*min(1,step/30)*(1-.45*step/steps)
        opt.step()
        losses.append(loss.item())
        if step % 80 == 0 or step == steps:
            result,_=compare(net,tok,val)
            mean=sum(losses)/len(losses)
            losses.clear()
            history.append(dict(step=step,loss=mean,validation=result))
            mark=(result["correct"],-mean)
            if mark>best:
                best=mark
                best_step=step
                temp=out/"weights.tmp"
                torch.save(net.state_dict(),temp)
                temp.replace(out/"weights.pt")
            print(f"Step {step}: validation {result['correct']}/{result['total']}, loss {mean:.3f}",flush=True)

    # Held-out results are computed only after the candidate is selected.
    net.load_state_dict(torch.load(out/"weights.pt",weights_only=True,map_location="cpu"))
    baseline,_=restore(parent)
    test=versioned_sample(corpus["test"],8,seed+2)
    previous=balanced_subset(make_examples()["test"],12,17019)
    ref_test=Random(seed+3).sample(ref["test"],64)
    metrics,receipts={},{}
    for name,m in (("parent",baseline),("candidate",net)):
        fresh, fresh_rows=compare(m,tok,test)
        prior, prior_rows=score(m,tok,previous)
        metrics[name]=dict(fresh=fresh, prior=prior,
            reference_bits_per_byte=evaluate(m,ref_test,tok)["bits_per_byte"])
        receipts[name]=dict(fresh=fresh_rows,prior=prior_rows)
    shutil.copyfile(parent/"tokenizer.json",out/"tokenizer.json")
    report=dict(schema=SCHEMA,config=net.config,steps=steps,selected_step=best_step,
        seed=seed,threads=threads,unique_sampled_training_prompts=len(seen),
        source_sha256=sha(Path(__file__).with_name("phrasing.py")),
        weights_sha256=sha(out/"weights.pt"),tokenizer_sha256=sha(out/"tokenizer.json"),
        parent=PINS,replay_sha256=REPLAY_PIN,history=history,metrics=metrics,
        production_ready=False,external_inference=False,
        limitations="Synthetic prompt families and held-out input combinations, not unconstrained chat. No live promotion.")
    write_json(out/"report.json",report)
    write_json(out/"generation-receipts.json",receipts)
    print(json.dumps(metrics),flush=True)

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for key in ("parent","replay","output"):p.add_argument(key)
    p.add_argument("--steps",type=int,default=400)
    p.add_argument("--threads",type=int,default=3)
    p.add_argument("--seed",type=int,default=18018)
    run(**vars(p.parse_args()))
