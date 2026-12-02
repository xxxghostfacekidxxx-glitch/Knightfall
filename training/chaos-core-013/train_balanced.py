"""Pinned, replay-balanced Core 013 experiment; never promotes production."""
import argparse,json,math,random,shutil,sys
from pathlib import Path
import torch
from torch.nn import functional as F
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'chaos-core-008'))
from core import restore,row,batch,evaluate,sha,PAD
from expand import generate_cached
PINS=('54aef82a46243da3b61083842f18b6fe2d45b66d2b2e3d50cd1604872c5824e3','5d1249efb19352cb96ba9213a1ffc08dd11669648c50afa7cdaf7e5b7e7b0456','71acee958736e2a815a29c3c9536bf563dd576608c6f1e36ea106266faf3074e','704d58a6b31432301f331761b06e5d534a1dd6412b472ba6f49bd5b1e33df329')
def balanced_loss(z,x,y,prefix_weight=.15):
    if z.shape[:2]!=x.shape or x.shape!=y.shape or not 0<=prefix_weight<=1:raise ValueError('invalid input')
    mask=y.ne(-100);n=mask.sum(1)
    if (n==0).any():raise ValueError('empty completion')
    loss=F.cross_entropy(z.transpose(1,2),y,reduction='none',ignore_index=-100)
    completion=(loss.sum(1)/n).mean()
    targets=torch.full_like(y,-100)
    targets[:,:-1]=torch.where(~mask[:,:-1]&x[:,1:].ne(PAD),x[:,1:],-100)
    pn=targets.ne(-100).sum(1)
    pl=F.cross_entropy(z.transpose(1,2),targets,reduction='none',ignore_index=-100)
    prefix=(pl.sum(1)/pn.clamp_min(1))[pn>0]
    return completion+prefix_weight*(prefix.mean() if prefix.numel() else completion*0)
def run(parent,old,new,out,steps=120,seed=13013,lr=.0003):
    parent,old,new,out=map(Path,(parent,old,new,out))
    if out.exists() or not 1<=steps<=2000 or not 0<lr<=.001:raise ValueError('invalid budget')
    if tuple(sha(p) for p in (parent/'weights.pt',parent/'tokenizer.json',old,new))!=PINS:raise ValueError('input pin mismatch')
    a,b=json.loads(old.read_text()),json.loads(new.read_text());torch.manual_seed(seed);torch.set_num_threads(3);rng=random.Random(seed)
    m,tok=restore(parent);cfg=m.config;enc=lambda rs:[row(tok,p,t,cfg['context']) for p,t in rs]
    short=enc([(p,t) for p,t in a['train'] if len(t)<10]);long=enc([(p,t) for p,t in a['train'] if len(t)>=10]);recent=enc(b['train'])
    val={'legacy':enc(a['validation']),'reasoning':enc(a['validation011']),'recent':enc(b['validation'])}
    def score():return {k:evaluate(m,rs,tok)['bits_per_byte'] for k,rs in val.items()}
    base=score();print('baseline',base,flush=True);history=[];best=None;state=None;opt=torch.optim.AdamW(m.parameters(),lr=lr,weight_decay=.02)
    for step in range(1,steps+1):
        m.train();x,y=batch(rng.choices(short,k=8)+rng.choices(long,k=3)+rng.choices(recent,k=1));opt.zero_grad(set_to_none=True)
        loss=balanced_loss(m(x),x,y)
        if not torch.isfinite(loss):raise ValueError('nonfinite loss')
        loss.backward();torch.nn.utils.clip_grad_norm_(m.parameters(),1.)
        opt.param_groups[0]['lr']=lr*min(1,step/10)*(.3+.7*(1+math.cos(math.pi*step/steps))/2);opt.step()
        if step%30==0 or step==steps:
            scores=score();ratios={k:scores[k]/base[k] for k in scores};eligible=all(ratios[k]<=1.01 for k in ('legacy','recent')) and ratios['reasoning']<=.98
            history.append(dict(step=step,losses=scores,ratios=ratios,eligible=eligible));print(history[-1],flush=True)
            if eligible and (best is None or ratios['reasoning']<best):best=ratios['reasoning'];state={k:v.detach().clone() for k,v in m.state_dict().items()};selected=step
    out.mkdir();report=dict(schema='chaos-core-013',parent_sha256=PINS[0],tokenizer_sha256=PINS[1],config=cfg,parameters=sum(p.numel() for p in m.parameters()),legacy_corpus_sha256=PINS[2],recent_corpus_sha256=PINS[3],seed=seed,steps=steps,lr=lr,training_pool={'short':len(short),'long':len(long),'recent':len(recent)},objective={'completion':'per-example mean','prefix_weight':.15,'batch_mix':[8,3,1]},baseline=base,history=history,production_ready=False,external_inference=False,status='rejected-validation-gate' if state is None else 'candidate')
    if state is not None:
        m.load_state_dict(state);torch.save(state,out/'weights.pt');shutil.copyfile(parent/'tokenizer.json',out/'tokenizer.json');report.update(weights_sha256=sha(out/'weights.pt'),selected_step=selected)
    (out/'report.json').write_text(json.dumps(report,indent=2)+'\n')
    if state is not None:
        report['test_losses']={k:evaluate(m,enc(rs),tok) for k,rs in [('legacy',a['test']),('reasoning',a['test011']),('recent',b['test'])]}
        samples=[dict(prompt=p,expected=t,generated=generate_cached(m,tok,p,max_tokens=24).strip()) for p,t in a['test011']];report['structured_generation']={'passed':sum(r['generated']==r['expected'].strip() for r in samples),'total':len(samples),'examples':samples}
        (out/'report.json').write_text(json.dumps(report,indent=2)+'\n')
    print(report['status'],flush=True);return report
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('parent');p.add_argument('old');p.add_argument('new');p.add_argument('out');p.add_argument('--steps',type=int,default=120);p.add_argument('--seed',type=int,default=13013);p.add_argument('--lr',type=float,default=.0003);run(**vars(p.parse_args()))
