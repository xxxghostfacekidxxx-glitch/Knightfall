"""Continued language modeling on pinned public-domain reading chunks.
Run only with an independently verified original checkpoint. No automatic promotion."""
import argparse, hashlib, json, math, random, shutil, sys
from pathlib import Path
import torch
from torch.nn import functional as F
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'chaos-core-008'))
from core import restore, row, batch, evaluate, sha, BOS, EOS
from build_reading import build

def encode_passage(tokenizer,text,context):
    tokens=tokenizer.encode(text)
    if not tokens:raise ValueError('empty passage')
    # The reading objective is next-token prediction, not a fabricated Q&A.
    # Split oversized passages into non-overlapping token windows without dropping tokens.
    result=[]
    for i in range(0,len(tokens),context-1):
        sequence=[BOS]+tokens[i:i+context-1]+([EOS] if i+context-1>=len(tokens) else [])
        result.append((sequence[:-1],sequence[1:]))
    return result

def load_chunks(directory,split,tok,context):
    rows=[];groups=set()
    for line in (Path(directory)/(split+'.jsonl')).read_text().splitlines():
        r=json.loads(line)
        if r['split']!=split or hashlib.sha256(r['text'].encode()).hexdigest()!=r['sha256']:raise ValueError('invalid reading record')
        rows.extend(encode_passage(tok,r['text'],context));groups.add(r['group'])
    if not rows:raise ValueError('empty reading split')
    return rows,groups

def run(parent,weights_pin,tokenizer_pin,manifest,old_corpus,old_pin,out,steps=300,lr=.0001,seed=14141):
    parent,old_corpus,out=map(Path,(parent,old_corpus,out))
    if out.exists() or not 1<=steps<=10000 or not 0<lr<=.001:raise ValueError('invalid budget')
    if tuple(sha(p) for p in (parent/'weights.pt',parent/'tokenizer.json',old_corpus))!=(weights_pin,tokenizer_pin,old_pin):raise ValueError('input integrity mismatch')
    torch.set_num_threads(3);torch.manual_seed(seed);rng=random.Random(seed)
    m,tok=restore(parent);cfg=m.config;ctx=cfg['context'];old=json.loads(old_corpus.read_text())
    out.mkdir();chunks=out/'reading';source_report=build(manifest,chunks)
    train,tg=load_chunks(chunks,'train',tok,ctx);val,vg=load_chunks(chunks,'validation',tok,ctx)
    if tg&vg:raise ValueError('book leakage')
    replay=[row(tok,p,a,ctx) for p,a in old['train']]
    legacy={k:[row(tok,p,a,ctx) for p,a in v] for k,v in old.items() if k.startswith('validation')}
    if not legacy:raise ValueError('missing replay validation')
    # Fixed deterministic subset keeps repeated evaluation bounded on CPU.
    reading_validation=random.Random(seed+1).sample(val,min(len(val),64))
    domains={**legacy,'reading':reading_validation}
    def losses():return {k:evaluate(m,v,tok)['bits_per_byte'] for k,v in domains.items()}
    base=losses();history=[];best=None;selected=None;opt=torch.optim.AdamW(m.parameters(),lr=lr,weight_decay=.02)
    report=dict(schema='chaos-reading-experiment-v1',parent_sha256=weights_pin,tokenizer_sha256=tokenizer_pin,config=cfg,source=source_report,baseline=base,history=history,production_ready=False,external_inference=False,status='rejected-validation-gate')
    for step in range(1,steps+1):
        m.train();x,y=batch(rng.choices(train,k=3)+rng.choices(replay,k=5));opt.zero_grad(set_to_none=True)
        z=m(x);loss=(F.cross_entropy(z.transpose(1,2),y,reduction='none',ignore_index=-100).sum(1)/y.ne(-100).sum(1)).mean()
        if not torch.isfinite(loss):raise ValueError('nonfinite training loss')
        loss.backward();torch.nn.utils.clip_grad_norm_(m.parameters(),1.);opt.param_groups[0]['lr']=lr*min(1,step/20)*(.3+.7*(1+math.cos(math.pi*step/steps))/2);opt.step()
        if step%50==0 or step==steps:
            scores=losses();ratios={k:scores[k]/base[k] for k in scores};eligible=all(ratios[k]<=1.01 for k in legacy) and ratios['reading']<=.98
            history.append(dict(step=step,losses=scores,ratios=ratios,eligible=eligible));print(history[-1],flush=True)
            if eligible and (best is None or ratios['reading']<best):
                best=ratios['reading'];selected=step;torch.save(m.state_dict(),out/'weights.pt');shutil.copyfile(parent/'tokenizer.json',out/'tokenizer.json')
                report.update(status='candidate',selected_step=selected,weights_sha256=sha(out/'weights.pt'))
            (out/'report.json').write_text(json.dumps(report,indent=2)+'\n')
    # Test title is read only after selection, never to choose a checkpoint.
    if selected is not None:
        m.load_state_dict(torch.load(out/'weights.pt',weights_only=True,map_location='cpu'))
        test,sg=load_chunks(chunks,'test',tok,ctx)
        if sg&(tg|vg):raise ValueError('held-out book leakage')
        report['test_reading']=evaluate(m,random.Random(seed+2).sample(test,min(len(test),128)),tok)
        (out/'report.json').write_text(json.dumps(report,indent=2)+'\n')
    return report
if __name__=='__main__':
    p=argparse.ArgumentParser()
    for n in ('parent','weights_pin','tokenizer_pin','manifest','old_corpus','old_pin','out'):p.add_argument(n)
    p.add_argument('--steps',type=int,default=300);p.add_argument('--lr',type=float,default=.0001);p.add_argument('--seed',type=int,default=14141)
    run(**vars(p.parse_args()))
