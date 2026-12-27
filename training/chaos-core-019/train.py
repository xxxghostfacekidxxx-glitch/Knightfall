"""Core 019: original-weight continuation on new compositional instructions.
Research only. Keeps parent immutable and never changes production routing.
"""
import argparse, hashlib, json, math, random, shutil, time
from collections import defaultdict
from dataclasses import asdict
from pathlib import Path
import torch
from torch.nn import functional as F
from core import BOS, EOS, PAD, SEP, batch, evaluate, restore, row, sha
from expand import generate_cached
from curriculum import FORMS, Probe, build, sample_test, sample_validation

PARENT = {
    "weights.pt": "5aecb8d210f97fe0c9e157da2a07561e9159b0b705ce972060eee32711072172",
    "tokenizer.json": "5d1249efb19352cb96ba9213a1ffc08dd11669648c50afa7cdaf7e5b7e7b0456",
}
SCHEMA="chaos-core-019-compositional"

def canon(s): return " ".join(str(s).casefold().strip().replace(".", "").split())

@torch.no_grad()
def predict(model,tok,probes,max_tokens=8):
    model.eval(); out=[]
    for p in probes: out.append(generate_cached(model,tok,p.prompt,max_tokens).strip())
    return out

def score(model,tok,probes,label):
    answers=predict(model,tok,probes)
    by=defaultdict(lambda:{"correct":0,"total":0}); receipts=[]
    for p,got in zip(probes,answers):
        ok=canon(got)==canon(p.answer)
        by[p.family]["total"]+=1;by[p.family]["correct"]+=int(ok)
        receipts.append({**asdict(p),"generated":got,"correct":ok})
    return {"label":label,"total":len(receipts),"correct":sum(x["correct"] for x in receipts),"families":dict(by)},receipts

def reference_loss(model,reading,tok,seed):
    rng=random.Random(seed); selected=[]
    for x,y in reading["test"]:
        n=max((i+1 for i,t in enumerate(y) if t!=-100),default=0)
        if n: selected.append((x[:n],y[:n]))
    selected=rng.sample(selected,min(24,len(selected)))
    return evaluate(model,selected,tok)["bits_per_byte"]

def run(parent,reading_path,output,steps=400,threads=1,seed=19019,per_family=400):
    parent,reading_path,out=map(Path,(parent,reading_path,output))
    if not 40<=steps<=2000 or not 1<=threads<=8 or not 200<=per_family<=10000: raise ValueError("invalid bounded training budget")
    if sha(parent/"weights.pt")!=PARENT["weights.pt"] or sha(parent/"tokenizer.json")!=PARENT["tokenizer.json"]: raise ValueError("Core 018 parent pin mismatch")
    out.mkdir(mode=0o700,parents=True,exist_ok=False)
    torch.set_num_threads(threads);torch.manual_seed(seed);rng=random.Random(seed)
    model,tok=restore(parent); baseline,_=restore(parent)
    data=build(seed,per_family)
    print("curriculum built",flush=True)
    val=sample_validation(data,2,seed+1);test=sample_test(data,1,seed+2)
    train_rows=data["train"]
    reading=json.loads(reading_path.read_text())
    replay=[]
    for x,y in reading["train"]:
        valid=[i+1 for i,t in enumerate(y) if t!=-100]
        n=max(valid,default=0)
        if n: replay.append((x[:n],y[:n]))
    # Trim the archive's fixed 1024-token padding before batching; replay protects reference-language behavior.
    opt=torch.optim.AdamW(model.parameters(),lr=0.00018,weight_decay=0.02)
    best=(-1,float("inf"));best_step=0;history=[];losses=[];started=time.time()
    for step in range(1,steps+1):
        selected_probes=[rng.choice(rows) for rows in train_rows.values()]
        selected=[row(tok,p.prompt,p.answer,model.config["context"]) for p in selected_probes]
        replay_batch=rng.sample(replay,1)
        x,y=batch(selected+replay_batch)
        model.train();opt.zero_grad(set_to_none=True)
        logits=model(x)
        token_loss=F.cross_entropy(logits.transpose(1,2),y,reduction="none",ignore_index=-100)
        token_mask=y.ne(-100); per_row=token_loss.sum(1)/token_mask.sum(1).clamp_min(1)
        supervised=per_row[:len(selected)].mean(); replay_loss=per_row[len(selected):].mean()
        loss=supervised+0.18*replay_loss
        if not torch.isfinite(loss): raise ValueError("non-finite loss")
        loss.backward();torch.nn.utils.clip_grad_norm_(model.parameters(),1.0)
        opt.param_groups[0]["lr"]=0.00018*min(1.0,step/40)*(0.25+0.75*(1+math.cos(math.pi*step/steps))/2)
        opt.step();losses.append(float(loss.detach()))
        if step%100==0 or step==steps:
            val_result,_=score(model,tok,val,"validation")
            mean=sum(losses)/len(losses);losses.clear()
            mark=(val_result["correct"],-mean)
            history.append({"step":step,"loss":mean,"validation":val_result})
            if mark>best:
                best=mark;best_step=step
                tmp=out/"weights.tmp";torch.save(model.state_dict(),tmp);tmp.replace(out/"weights.pt")
            print(f"step {step}/{steps}: validation {val_result['correct']}/{val_result['total']} loss {mean:.4f}",flush=True)
    if best_step==0: raise RuntimeError("no validation-selected checkpoint")
    model.load_state_dict(torch.load(out/"weights.pt",weights_only=True,map_location="cpu"))
    test_parent,parent_rows=score(baseline,tok,test,"parent-new-test")
    test_candidate,candidate_rows=score(model,tok,test,"candidate-new-test")
    # Known public research suites are regression checks only, never training inputs.
    old_receipts=json.loads((parent/"generation-receipts.json").read_text())
    old_test=[Probe(r["family"],tuple(r["values"]),tuple(r.get("group",["legacy",*r["values"]])),r["prompt"],r["answer"],r["variant"]) for i,r in enumerate(old_receipts["parent"]["fresh"]) if i%16==0]
    old_prior=[Probe(r["family"],tuple(r["values"]),tuple(r.get("group",["legacy",*r["values"]])),r["prompt"],r["answer"],"regression") for i,r in enumerate(old_receipts["parent"]["prior"]) if i%16==0]
    old_parent,old_parent_rows=score(baseline,tok,old_test,"core018-parent")
    old_candidate,old_candidate_rows=score(model,tok,old_test,"core018-candidate")
    prior_parent,prior_parent_rows=score(baseline,tok,old_prior,"core017-parent")
    prior_candidate,prior_candidate_rows=score(model,tok,old_prior,"core017-candidate")
    shutil.copyfile(parent/"tokenizer.json",out/"tokenizer.json")
    report={"schema":SCHEMA,"parent":PARENT,"weights_sha256":sha(out/"weights.pt"),"tokenizer_sha256":sha(out/"tokenizer.json"),"seed":seed,"steps":steps,"selected_step":best_step,"threads":threads,"per_family_input_groups":per_family,"unique_training_prompts":sum(len({p.prompt for p in v}) for v in train_rows.values()),"families":list(FORMS),"split_groups":{s:{f:len({p.group for p in rows}) for f,rows in fs.items()} for s,fs in data.items()},"history":history,"new_test":{"parent":test_parent,"candidate":test_candidate},"core018_regression":{"parent":old_parent,"candidate":old_candidate},"core017_regression":{"parent":prior_parent,"candidate":prior_candidate},"reference_test_bits_per_byte":{"parent":reference_loss(baseline,reading,tok,seed+4),"candidate":reference_loss(model,reading,tok,seed+4)},"elapsed_seconds":round(time.time()-started,2),"production_ready":False,"external_inference":False,"automatic_promotion":False,"limitations":"Synthetic compositional instructions; group-held-out inputs and separate wording templates. Not evidence of open-ended conversation or broad reasoning."}
    (out/"report.json").write_text(json.dumps(report,indent=2,ensure_ascii=False)+"\n")
    (out/"generation-receipts.json").write_text(json.dumps({"new_test":{"parent":parent_rows,"candidate":candidate_rows},"core018":{"parent":old_parent_rows,"candidate":old_candidate_rows},"core017":{"parent":prior_parent_rows,"candidate":prior_candidate_rows}},indent=2,ensure_ascii=False)+"\n")
    print(json.dumps({"best_step":best_step,"new_test_parent":test_parent["correct"],"new_test_candidate":test_candidate["correct"],"new_test_total":test_candidate["total"],"core018_parent":old_parent["correct"],"core018_candidate":old_candidate["correct"],"core017_parent":prior_parent["correct"],"core017_candidate":prior_candidate["correct"],"reference_bpb":report["reference_test_bits_per_byte"],"elapsed_seconds":report["elapsed_seconds"]},indent=2),flush=True)
    return report

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("parent");p.add_argument("reading_path");p.add_argument("output")
    p.add_argument("--steps",type=int,default=400);p.add_argument("--threads",type=int,default=1);p.add_argument("--seed",type=int,default=19019);p.add_argument("--per-family",type=int,default=400)
    run(**vars(p.parse_args()))
