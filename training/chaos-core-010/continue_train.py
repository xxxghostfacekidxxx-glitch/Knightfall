"""Core 010 candidate: depth expansion, continued learning, validation-only selection.

Requires actual original Core 009 weights and a separately approved corpus.
No hosted inference. No automatic production promotion.
"""
import argparse, hashlib, json, math, random, sys
from pathlib import Path
import torch
from torch.nn import functional as F
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"chaos-core-008"))
sys.path.insert(0,str(ROOT/"chaos-core-009"))
from core import restore, row, batch, evaluate, generate
from expand import expand
from checkpoint_vault import verify, digest

def load_corpus(path,tokenizer,context):
    data=json.loads(Path(path).read_text())
    seen={}
    result={}
    for name in ("train","validation","test"):
        records=data.get(name)
        if not isinstance(records,list) or not records:
            raise ValueError("nonempty train, validation and test required")
        result[name]=[]
        for item in records:
            if not isinstance(item,list) or len(item)!=2 or not all(isinstance(x,str) for x in item) or not item[1].strip():
                raise ValueError("invalid prompt/answer row")
            p,a=item
            key=" ".join(p.casefold().split())
            pair=(key," ".join(a.casefold().split()))
            # Nonempty identical prompts, or identical pairs for plain-text pretraining.
            identity=("prompt",key) if key else ("pair",pair)
            if identity in seen and seen[identity]!=name:
                raise ValueError("cross-split exact overlap")
            seen[identity]=name
            if len(tokenizer.encode(p))+len(tokenizer.encode(a))+2>context:
                raise ValueError("oversized corpus row")
            result[name].append(row(tokenizer,p,a,context))
    return data,result

def run(parent,pins,corpus,out,steps=200,seed=1010):
    if not 1<=steps<=10000: raise ValueError("invalid step budget")
    out=Path(out)
    if out.exists(): raise FileExistsError("candidate output exists")
    trusted=json.loads(Path(pins).read_text())
    if trusted.get("schema")!="chaos-core-009": raise ValueError("Core 009 parent required")
    verify(parent,trusted)
    torch.manual_seed(seed);torch.set_num_threads(2)
    rng=random.Random(seed)
    incumbent,tok=restore(parent)
    model=expand(incumbent,layers=12,context=1024)
    probe=torch.tensor([[257,5,6,7]])
    with torch.no_grad():
        delta=float((incumbent(probe)-model(probe)).abs().max())
    if delta>1e-5:raise ValueError("expansion changed parent logits")
    data,rows=load_corpus(corpus,tok,incumbent.config["context"])
    base=evaluate(incumbent,rows["validation"],tok)
    best=base["bits_per_byte"];state=None;best_step=0;history=[]
    opt=torch.optim.AdamW(model.parameters(),lr=0.0003,weight_decay=.02)
    for i in range(1,steps+1):
        model.train();x,y=batch(rng.choices(rows["train"],k=8))
        opt.zero_grad(set_to_none=True)
        loss=F.cross_entropy(model(x).flatten(0,1),y.flatten())
        if not torch.isfinite(loss):raise ValueError("nonfinite training loss")
        loss.backward();torch.nn.utils.clip_grad_norm_(model.parameters(),1)
        opt.param_groups[0]["lr"]=.0003*min(1,i/20)*(.2+.8*(1+math.cos(math.pi*i/steps))/2)
        opt.step()
        if i%20==0 or i==steps:
            score=evaluate(model,rows["validation"],tok)
            history.append(dict(step=i,**score))
            if score["bits_per_byte"]<best:
                best=score["bits_per_byte"];best_step=i
                state={k:v.detach().clone() for k,v in model.state_dict().items()}
    if state is None: return {"status":"no validation improvement","production_ready":False}
    model.load_state_dict(state)
    old_test=evaluate(incumbent,rows["test"],tok)
    new_test=evaluate(model,rows["test"],tok)
    out.mkdir(exist_ok=False)
    torch.save(state,out/"weights.pt")
    (out/"tokenizer.json").write_bytes((Path(parent)/"tokenizer.json").read_bytes())
    report=dict(schema="chaos-core-010",config=model.config,parameters=sum(p.numel() for p in model.parameters()),parent_sha256=trusted["weights_sha256"],weights_sha256=digest(out/"weights.pt"),tokenizer_sha256=digest(out/"tokenizer.json"),corpus_sha256=digest(Path(corpus)),seed=seed,steps=steps,best_step=best_step,initial_logit_delta=delta,rows={k:len(v) for k,v in rows.items()},validation_before=base,validation=evaluate(model,rows["validation"],tok),test_before=old_test,test=new_test,history=history,production_ready=False,external_inference=False,scope="Research candidate; exact overlap check only; independent provenance and task evaluation required.")
    (out/"report.json").write_text(json.dumps(report,indent=2)+"\n")
    return report

if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("parent");p.add_argument("pins");p.add_argument("corpus");p.add_argument("out");p.add_argument("--steps",type=int,default=200);p.add_argument("--seed",type=int,default=1010)
    a=p.parse_args();print(json.dumps(run(a.parent,a.pins,a.corpus,a.out,a.steps,a.seed),indent=2))
