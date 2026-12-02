import argparse,hashlib,json,random,time,sys
from pathlib import Path
import torch
from torch.nn import functional as F
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'chaos-core-006'))
from chaos_core_006 import restore,load_splits,example,batch,evaluate,generate
p=argparse.ArgumentParser();p.add_argument('parent');p.add_argument('corpus');p.add_argument('out');p.add_argument('--steps',type=int,default=1200);p.add_argument('--seed',type=int,default=7007);a=p.parse_args()
torch.set_num_threads(2);torch.manual_seed(a.seed);rng=random.Random(a.seed);m=restore(a.parent);d=load_splits(a.corpus);ctx=m.config['context'];rows={k:[example(x,y,ctx) for x,y in v] for k,v in d.items()};base=evaluate(m,rows['validation'],'cpu');print('incumbent',base,flush=True);best=base['loss'];state={k:v.clone() for k,v in m.state_dict().items()};step=0;hist=[];opt=torch.optim.AdamW(m.parameters(),lr=.0006);start=time.monotonic()
for i in range(1,a.steps+1):
 m.train();x,y=batch([rng.choice(rows['train']) for _ in range(8)],'cpu');opt.zero_grad(set_to_none=True);loss=F.cross_entropy(m(x).flatten(0,1),y.flatten());assert torch.isfinite(loss);loss.backward();torch.nn.utils.clip_grad_norm_(m.parameters(),1);opt.step()
 if i%30==0 or i==a.steps:
  v=evaluate(m,rows['validation'],'cpu');hist.append(dict(step=i,**v));print(hist[-1],flush=True)
  if v['loss']<best:best=v['loss'];step=i;state={k:v.clone() for k,v in m.state_dict().items()}
m.load_state_dict(state);out=Path(a.out);out.mkdir(exist_ok=False);torch.save(state,out/'weights.pt');report=dict(schema='chaos-core-007',config=m.config,parameters=sum(p.numel() for p in m.parameters()),parent_sha256=hashlib.sha256((Path(a.parent)/'weights.pt').read_bytes()).hexdigest(),weights_sha256=hashlib.sha256((out/'weights.pt').read_bytes()).hexdigest(),corpus_sha256=hashlib.sha256(Path(a.corpus).read_bytes()).hexdigest(),rows={k:len(v) for k,v in rows.items()},seed=a.seed,steps=a.steps,best_step=step,validation_before=base,validation=evaluate(m,rows['validation'],'cpu'),test=evaluate(m,rows['test'],'cpu'),history=hist,seconds=time.monotonic()-start,samples=[{'prompt':x,'generated':generate(m,x,80)} for x,y in d['test'][:5]],promotion='research-only; old validation/test reused for comparability, not novel capability proof')
(out/'report.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report,indent=2),flush=True)
