"""Original model continuation over installed, licensed Python reference text. Resumable CPU experiment."""
import argparse, collections, hashlib, json, math, random, shutil, sys, os
from pathlib import Path
import pydoc_data.topics as reference
import torch
from torch.nn import functional as F
from core import restore, row, batch, evaluate, sha, BOS, EOS
PINS={'weights':'d075b0a1c1d2bec465bf994434aa77020d1d4a1fb890d04a685d704756ef27b5','tokenizer':'5d1249efb19352cb96ba9213a1ffc08dd11669648c50afa7cdaf7e5b7e7b0456','old':'71acee958736e2a815a29c3c9536bf563dd576608c6f1e36ea106266faf3074e','recent':'704d58a6b31432301f331761b06e5d534a1dd6412b472ba6f49bd5b1e33df329','voice':'b9d4a0eeb904b8ed268ccdca61d8d79b3afc8d2d19320eac5ae290930d9a3817'}
VALID={'debugger','import'}; TEST={'formatstrings','execmodel','naming'}
LICENSE=Path('/usr/share/doc/libpython3.13-stdlib/copyright')
def split_for(name):return 'validation' if name in VALID else 'test' if name in TEST else 'train'
def windows(tok,text,width=96):
 ids=[BOS]+tok.encode(text)+[EOS]
 return [(ids[i:i+width],ids[i+1:i+width+1]) for i in range(0,len(ids)-1,width)]
def prepare(tok,topics,width=96):
 groups={'train':[],'validation':[],'test':[]};seen={};meta=[];dropped=collections.Counter();all_words=collections.Counter()
 for name in sorted(topics,key=lambda n:({'test':0,'validation':1,'train':2}[split_for(n)],n)):
  text=topics[name];s=split_for(name);all_words[s]+=len(text.split());n=0
  for x,y in windows(tok,text,width):
   key=tuple(y)
   if key in seen:dropped[s]+=1;continue
   seen[key]=s;groups[s].append((x,y));n+=1
  meta.append({'topic':name,'split':s,'source_sha256':hashlib.sha256(text.encode()).hexdigest(),'words':len(text.split()),'retained_windows':n})
 if not all(groups.values()):raise ValueError('missing split')
 return groups,{'topics':meta,'words':dict(all_words),'windows':{k:len(v) for k,v in groups.items()},'duplicates_removed':dict(dropped),'target_tokens':{k:sum(len(y) for _,y in v) for k,v in groups.items()}}
def atomic_json(p,d):
 t=p.with_suffix('.tmp');t.write_text(json.dumps(d,indent=2)+'\n');os.replace(t,p)
def atomic_save(p,d):
 t=p.with_suffix('.tmp');torch.save(d,t);os.replace(t,p)
def run(parent,old,recent,voice,out,lr=.000045,seed=16016,chunk=20):
 parent,old,recent,voice,out=map(Path,(parent,old,recent,voice,out))
 if not 0<lr<=.001 or not 1<=chunk<=100:raise ValueError('invalid budget')
 for k,p in [('weights',parent/'weights.pt'),('tokenizer',parent/'tokenizer.json'),('old',old),('recent',recent),('voice',voice)]:
  if sha(p)!=PINS[k]:raise ValueError('pin mismatch '+k)
 if sys.version_info[:3]!=(3,13,5) or not LICENSE.is_file():raise ValueError('verified Python 3.13.5 distribution required')
 torch.set_num_threads(3);torch.manual_seed(seed);rng=random.Random(seed)
 m,tok=restore(parent);a,b,c=[json.loads(p.read_text()) for p in (old,recent,voice)];enc=lambda rs:[row(tok,p,t,m.config['context']) for p,t in rs]
 legacy={'legacy':enc(a['validation']),'reasoning':enc(a['validation011']),'recent':enc(b['validation']),'voice':enc(c['validation'])}
 def score(net,sets):return {k:evaluate(net,v,tok)['bits_per_byte'] for k,v in sets.items()}
 state=out/'resume.pt';manifest=out/'source_manifest.json';data=out/'reading.json'
 if not out.exists():
  out.mkdir();reading,meta=prepare(tok,reference.topics);shutil.copyfile(LICENSE,out/'PYTHON-LICENSES.txt')
  atomic_json(data,reading)
  atomic_json(manifest,{'schema':'chaos-python-reference-v1','source':'https://docs.python.org/release/3.13.5/reference/','python':sys.version.split()[0],'source_file_sha256':sha(reference.__file__),'license_sha256':sha(LICENSE),'license':'Python distribution licenses; retained full Debian copyright and notices','split_policy':'whole pydoc topic; exact token-window deduplication; related topics and historical overlap may remain','reading_sha256':sha(data),**meta})
 else:
  meta=json.loads(manifest.read_text());assert meta['source_file_sha256']==sha(reference.__file__) and meta['reading_sha256']==sha(data) and meta['license_sha256']==sha(LICENSE)
  reading=json.loads(data.read_text())
 val={**legacy,'reference':random.Random(seed+1).sample(reading['validation'],min(48,len(reading['validation'])))}
 replay=[r for r in enc(a['train']) if len(r[0])<=160];recent_rows=[r for r in enc(b['train']+c['train']) if len(r[0])<=160];opt=torch.optim.AdamW(m.parameters(),lr=lr,weight_decay=.02)
 order=list(range(len(reading['train'])));random.Random(seed).shuffle(order);steps=math.ceil(len(order)/8)
 if state.exists():
  saved=torch.load(state,weights_only=True,map_location='cpu');report=saved['report'];assert report['source_manifest_sha256']==sha(manifest) and report['lr']==lr and report['seed']==seed
  m.load_state_dict(saved['model']);opt.load_state_dict(saved['optimizer']);rng.setstate(saved['rng']);step=report['steps_completed'];baseline=report['baseline'];best=report.get('best_ratio')
 else:
  baseline=score(m,val);print('source',meta['words'],meta['windows'],meta['target_tokens'],flush=True);print('baseline',baseline,flush=True)
  report={'schema':'chaos-core-016-reference','config':m.config,'parameters':sum(p.numel() for p in m.parameters()),'parent_sha256':PINS['weights'],'tokenizer_sha256':PINS['tokenizer'],'source_manifest_sha256':sha(manifest),'baseline':baseline,'history':[],'steps_planned':steps,'steps_completed':0,'reading_windows_seen':0,'reading_target_tokens_seen':0,'seed':seed,'lr':lr,'external_inference':False,'production_ready':False,'status':'training-incomplete'};step=0;best=None
 for i in range(step,min(step+chunk,steps)):
  indices=order[8*i:8*(i+1)];fresh=[reading['train'][j] for j in indices];m.train();x,y=batch(fresh+rng.choices(replay,k=2)+rng.choices(recent_rows,k=2));opt.zero_grad(set_to_none=True)
  loss=(F.cross_entropy(m(x).transpose(1,2),y,reduction='none',ignore_index=-100).sum(1)/y.ne(-100).sum(1)).mean()
  if not torch.isfinite(loss):raise ValueError('nonfinite loss')
  loss.backward();torch.nn.utils.clip_grad_norm_(m.parameters(),1.);opt.param_groups[0]['lr']=lr*min(1,(i+1)/15)*(.4+.6*(1+math.cos(math.pi*(i+1)/steps))/2);opt.step();report['steps_completed']=i+1;report['reading_windows_seen']+=len(indices);report['reading_target_tokens_seen']+=sum(len(r[1]) for r in fresh)
  if (i+1)%40==0 or i+1==steps:
   scores=score(m,val);ratios={k:scores[k]/baseline[k] for k in scores};eligible=all(ratios[k]<=1.01 for k in legacy) and ratios['reference']<=.98
   receipt=dict(step=i+1,unique_windows=report['reading_windows_seen'],losses=scores,ratios=ratios,eligible=eligible);report['history'].append(receipt);print(receipt,flush=True)
   if eligible and (best is None or ratios['reference']<best):
    best=ratios['reference'];atomic_save(out/'weights.pt',m.state_dict());shutil.copyfile(parent/'tokenizer.json',out/'tokenizer.json');report.update(best_ratio=best,selected_step=i+1,selected_unique_windows=report['reading_windows_seen'],weights_sha256=sha(out/'weights.pt'))
  if (i+1)%10==0 or i+1==steps or i+1==min(step+chunk,steps):
   atomic_save(state,{'model':m.state_dict(),'optimizer':opt.state_dict(),'rng':rng.getstate(),'report':report});atomic_json(out/'report.json',report)
 if report['steps_completed']==steps:
  report['status']='candidate' if best is not None else 'rejected-validation-gate'
  if best is not None:
   m.load_state_dict(torch.load(out/'weights.pt',weights_only=True,map_location='cpu'));inc,_=restore(parent)
   tests={'legacy':enc(a['test']),'reasoning':enc(a['test011']),'recent':enc(b['test']),'voice':enc(c['test']),'reference':random.Random(seed+2).sample(reading['test'],min(96,len(reading['test'])))}
   report['test_parent']=score(inc,tests);report['test_candidate']=score(m,tests)
  atomic_json(out/'report.json',report)
 print(report['status'],report['steps_completed'],steps,report['reading_windows_seen'],flush=True)
 return report
if __name__=='__main__':
 p=argparse.ArgumentParser()
 for name in ('parent','old','recent','voice','out'):p.add_argument(name)
 p.add_argument('--lr',type=float,default=.000045);p.add_argument('--seed',type=int,default=16016);p.add_argument('--chunk',type=int,default=20);run(**vars(p.parse_args()))
