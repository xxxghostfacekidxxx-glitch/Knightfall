"""Train original Core 014 on verified literature excerpts with instruction replay."""
import argparse,json,math,random,shutil
from pathlib import Path
import torch
from torch.nn import functional as F
from core import restore,row,batch,evaluate,sha,BOS,EOS
PINS={'weights':'a695e1861baf6cf9712feb9ddcd84d436fb34fb665aeeb885b8a01887c7512e0','tokenizer':'5d1249efb19352cb96ba9213a1ffc08dd11669648c50afa7cdaf7e5b7e7b0456','old':'71acee958736e2a815a29c3c9536bf563dd576608c6f1e36ea106266faf3074e','recent':'704d58a6b31432301f331761b06e5d534a1dd6412b472ba6f49bd5b1e33df329'}
def reading_rows(tok,text,width=96):
 ids=[BOS]+tok.encode(text)+[EOS];return [(ids[i:i+width],ids[i+1:i+width+1]) for i in range(0,len(ids)-1,width)]
def run(parent,old,recent,voice,manifest,out,steps=60,lr=.00012,seed=15015):
 parent,old,recent,voice,manifest,out=map(Path,(parent,old,recent,voice,manifest,out))
 if out.exists() or not 1<=steps<=3000 or not 0<lr<=.001:raise ValueError('invalid budget')
 for k,p in [('weights',parent/'weights.pt'),('tokenizer',parent/'tokenizer.json'),('old',old),('recent',recent)]:
  if sha(p)!=PINS[k]:raise ValueError('input pin mismatch '+k)
 torch.set_num_threads(3);torch.manual_seed(seed);rng=random.Random(seed)
 m,tok=restore(parent);a,b,c=[json.loads(p.read_text()) for p in (old,recent,voice)]
 enc=lambda rs:[row(tok,p,t,m.config['context']) for p,t in rs]
 reads={k:[] for k in ('train','validation','test')};seen=set();words={k:0 for k in reads}
 for r in json.loads(manifest.read_text()):
  p=manifest.parent.parent/r['path'];text=p.read_text().strip()
  if r['id'] in seen or sha(p)!=r['sha256'] or len(text.split())!=r['words']:raise ValueError('reading integrity')
  seen.add(r['id']);reads[r['split']]+=reading_rows(tok,text);words[r['split']]+=r['words']
 pools=[reads['train'],enc(a['train']),enc(b['train']+c['train'])]
 validation={'legacy':enc(a['validation']),'reasoning':enc(a['validation011']),'recent':enc(b['validation']),'voice':enc(c['validation']),'reading':reads['validation']}
 def score(net,sets):return {k:evaluate(net,v,tok)['bits_per_byte'] for k,v in sets.items()}
 base=score(m,validation);print('baseline',base,flush=True)
 opt=torch.optim.AdamW(m.parameters(),lr=lr,weight_decay=.02);out.mkdir();history=[];best=None;beststep=None
 report={'schema':'chaos-core-015-reading','parent_sha256':PINS['weights'],'tokenizer_sha256':PINS['tokenizer'],'config':m.config,'parameters':sum(p.numel() for p in m.parameters()),'source_words':words,'reading_windows':{k:len(v) for k,v in reads.items()},'reading_manifest_sha256':sha(manifest),'voice_corpus_sha256':sha(voice),'baseline':base,'history':history,'steps':steps,'seed':seed,'learning_rate':lr,'batch_mix':[3,3,2],'external_inference':False,'production_ready':False,'status':'rejected-validation-gate'}
 for step in range(1,steps+1):
  m.train();x,y=batch([r for pool,n in zip(pools,(3,3,2)) for r in rng.choices(pool,k=n)]);opt.zero_grad(set_to_none=True)
  loss=(F.cross_entropy(m(x).transpose(1,2),y,reduction='none',ignore_index=-100).sum(1)/y.ne(-100).sum(1)).mean()
  if not torch.isfinite(loss):raise ValueError('nonfinite loss')
  loss.backward();torch.nn.utils.clip_grad_norm_(m.parameters(),1.);opt.param_groups[0]['lr']=lr*min(1,step/10)*(.3+.7*(1+math.cos(math.pi*step/steps))/2);opt.step()
  if step%20==0 or step==steps:
   scores=score(m,validation);ratio={k:scores[k]/base[k] for k in scores};eligible=all(ratio[k]<=1.01 for k in scores if k!='reading') and ratio['reading']<=.98
   history.append(dict(step=step,losses=scores,ratios=ratio,eligible=eligible));print(history[-1],flush=True)
   if eligible and (best is None or ratio['reading']<best):
    best=ratio['reading'];beststep=step;torch.save(m.state_dict(),out/'weights.pt');shutil.copyfile(parent/'tokenizer.json',out/'tokenizer.json');report.update(status='candidate',selected_step=step,weights_sha256=sha(out/'weights.pt'))
   (out/'report.json').write_text(json.dumps(report,indent=2)+'\n')
 if beststep is not None:
  m.load_state_dict(torch.load(out/'weights.pt',weights_only=True,map_location='cpu'))
  tests={'legacy':enc(a['test']),'reasoning':enc(a['test011']),'recent':enc(b['test']),'voice':enc(c['test']),'reading':reads['test']}
  report['test_candidate']=score(m,tests);inc,_=restore(parent);report['test_parent']=score(inc,tests)
  (out/'report.json').write_text(json.dumps(report,indent=2)+'\n')
 print(report['status'],flush=True)
if __name__=='__main__':
 p=argparse.ArgumentParser()
 for name in ('parent','old','recent','voice','manifest','out'):p.add_argument(name)
 p.add_argument('--steps',type=int,default=60);p.add_argument('--lr',type=float,default=.00012);p.add_argument('--seed',type=int,default=15015);run(**vars(p.parse_args()))
