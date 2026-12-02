"""Replay-balanced original Core 011 continuation. No hosted inference or auto-promotion."""
import argparse, hashlib, json, math, random, shutil, sys
from pathlib import Path
import torch
from torch.nn import functional as F
HERE=Path(__file__).resolve().parent
for name in ('chaos-core-008','chaos-core-011'):
    sys.path.insert(0,str(HERE.parent/name))
from core import restore, row, batch, evaluate, sha
PARENT='cf71ae54629feade259a3f48dc338e98c0437cfcb4d73bf8f8a8985469b1189b'
TOKEN='5d1249efb19352cb96ba9213a1ffc08dd11669648c50afa7cdaf7e5b7e7b0456'
PARENT_CORPUS='71acee958736e2a815a29c3c9536bf563dd576608c6f1e36ea106266faf3074e'

def assess(base, scores, legacy, new, tolerance=.01, minimum=.02):
    if set(base)!=set(scores) or set(base)!=set(legacy)|{new} or new in legacy or not legacy:
        raise ValueError('unexpected validation domains')
    if not all(math.isfinite(x) and x>0 for d in (base,scores) for x in d.values()):
        raise ValueError('invalid validation loss')
    ratios={k:scores[k]/base[k] for k in base}
    return {'eligible':all(ratios[k]<=1+tolerance for k in legacy) and ratios[new]<=1-minimum,
            'ratios':ratios,'worst_legacy':max(ratios[k] for k in legacy),'new_ratio':ratios[new]}

def run(parent, old_corpus, new_corpus, out, steps=60, seed=12012, replay_per_batch=6, learning_rate=.00008):
    parent,old_corpus,new_corpus,out=map(Path,(parent,old_corpus,new_corpus,out))
    if not 1<=steps<=10000 or not 1<=replay_per_batch<=7 or not 0<learning_rate<=.001 or out.exists():raise ValueError('invalid budget or existing output')
    trusted=json.loads((parent/'report.json').read_text())
    if trusted.get('schema')!='chaos-core-011' or sha(parent/'weights.pt')!=PARENT or sha(parent/'tokenizer.json')!=TOKEN:raise ValueError('parent pin mismatch')
    if sha(old_corpus)!=PARENT_CORPUS or trusted.get('corpus_sha256')!=PARENT_CORPUS:raise ValueError('legacy corpus pin mismatch')
    old=json.loads(old_corpus.read_text());new=json.loads(new_corpus.read_text())
    if set(new)!={'train','validation','test'} or any(not v for v in new.values()):raise ValueError('separate train, validation, test required')
    def key(s):return ' '.join(s.casefold().split())
    seen={key(p) for k,rs in old.items() if k!='train' for p,a in rs if p.strip()}
    old_prompts={key(p) for p,a in old['train'] if p.strip()}
    new_seen=set()
    for split,rs in new.items():
        for p,a in rs:
            if not isinstance(p,str) or not isinstance(a,str) or not p.strip() or not a.strip():raise ValueError('invalid new row')
            q=key(p)
            if q in seen or q in old_prompts or q in new_seen:raise ValueError('duplicate prompt across old/new splits')
            new_seen.add(q)
    # The manifest/audit stage must establish topic groups and near-duplicate isolation before this runner.
    torch.set_num_threads(2);torch.manual_seed(seed);rng=random.Random(seed)
    model,tok=restore(parent);incumbent,_=restore(parent)
    cfg=model.config;enc=lambda rs:[row(tok,p,a,cfg['context']) for p,a in rs]
    replay=enc(old['train']);fresh=enc(new['train']);legacy=[k for k in old if k.startswith('validation')]
    if not legacy:raise ValueError('legacy validation missing')
    validation={k:enc(old[k]) for k in legacy};validation['new']=enc(new['validation'])
    def losses(net):return {k:evaluate(net,rs,tok)['bits_per_byte'] for k,rs in validation.items()}
    baseline=losses(incumbent);history=[];best=None;best_state=None;best_step=0
    print('baseline',baseline,flush=True)
    opt=torch.optim.AdamW(model.parameters(),lr=learning_rate,weight_decay=.02)
    for step in range(1,steps+1):
        # Replay/new sampling; no evaluation samples are used for gradients.
        model.train();x,y=batch(rng.choices(replay,k=replay_per_batch)+rng.choices(fresh,k=8-replay_per_batch));opt.zero_grad(set_to_none=True)
        loss=F.cross_entropy(model(x).flatten(0,1),y.flatten())
        if not torch.isfinite(loss):raise ValueError('nonfinite training loss')
        loss.backward();torch.nn.utils.clip_grad_norm_(model.parameters(),1.)
        opt.param_groups[0]['lr']=learning_rate*min(1,step/10)*(.3+.7*(1+math.cos(math.pi*step/steps))/2);opt.step()
        if step%20==0 or step==steps:
            scores=losses(model);gate=assess(baseline,scores,legacy,'new');history.append({'step':step,'losses':scores,**gate});print(history[-1],flush=True)
            if gate['eligible'] and (best is None or gate['new_ratio']<best):
                best=gate['new_ratio'];best_step=step;best_state={k:v.detach().clone() for k,v in model.state_dict().items()}
    out.mkdir(exist_ok=False)
    report={'schema':'chaos-core-012','parent_sha256':PARENT,'tokenizer_sha256':TOKEN,'config':cfg,'parameters':sum(p.numel() for p in model.parameters()),'legacy_corpus_sha256':sha(old_corpus),'new_corpus_sha256':sha(new_corpus),'new_rows':{k:len(v) for k,v in new.items()},'seed':seed,'replay_per_batch':replay_per_batch,'learning_rate':learning_rate,'steps':steps,'baseline':baseline,'history':history,'selected_step':best_step,'production_ready':False,'external_inference':False,'status':'candidate' if best_state is not None else 'rejected-validation-gate'}
    if best_state is not None:
        model.load_state_dict(best_state);torch.save(best_state,out/'weights.pt');shutil.copyfile(parent/'tokenizer.json',out/'tokenizer.json');report['weights_sha256']=sha(out/'weights.pt')
        # Post-selection only: never use these test values for candidate selection.
        report['test_comparison']={k:{'parent':evaluate(incumbent,rs,tok),'candidate':evaluate(model,rs,tok)} for k,rs in {**{k:enc(v) for k,v in old.items() if k.startswith('test')},'new':enc(new['test'])}.items()}
    (out/'report.json').write_text(json.dumps(report,indent=2)+'\n');print(report['status'],flush=True);return report

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('parent');p.add_argument('old_corpus');p.add_argument('new_corpus');p.add_argument('out');p.add_argument('--steps',type=int,default=60);p.add_argument('--seed',type=int,default=12012);p.add_argument('--replay-per-batch',type=int,default=6);p.add_argument('--learning-rate',type=float,default=.00008);a=p.parse_args();run(**vars(a))
