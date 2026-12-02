"""Original from-scratch transformer with train-only byte BPE, RoPE, RMSNorm and SwiGLU."""
import collections,json,math,random,re,hashlib,time,argparse
from pathlib import Path
import torch
from torch import nn
from torch.nn import functional as F
PAD,BOS,SEP,EOS=256,257,258,259
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
def pieces(s):return re.findall(r' ?[\w]+|[^\w\s]+|\s+',s)
class Tokenizer:
 def __init__(self,merges):
  self.merges=[tuple(p) for p in merges];self.rank={p:i for i,p in enumerate(self.merges)};self.table={i:bytes([i]) for i in range(256)}
  for i,(a,b) in enumerate(self.merges):
   if a not in self.table or b not in self.table or self.rank[(a,b)]!=i:raise ValueError('invalid merge')
   self.table[260+i]=self.table[a]+self.table[b]
  self.size=260+len(merges)
 @staticmethod
 def merge(seq,pair,k):
  out=[];i=0
  while i<len(seq):
   if i+1<len(seq) and (seq[i],seq[i+1])==pair:out.append(k);i+=2
   else:out.append(seq[i]);i+=1
  return out
 @classmethod
 def fit(cls,texts,limit=1024):
  counts=collections.Counter(tuple(p.encode()) for s in texts for p in pieces(s));merges=[]
  for i in range(limit-260):
   pairs=collections.Counter()
   for seq,n in counts.items():
    for p in zip(seq,seq[1:]):pairs[p]+=n
   if not pairs:break
   pair,n=min(pairs.items(),key=lambda kv:(-kv[1],kv[0]))
   if n<2:break
   merges.append(pair);new=collections.Counter()
   for seq,n in counts.items():new[tuple(cls.merge(seq,pair,260+i))]+=n
   counts=new
  return cls(merges)
 def encode(self,s):
  out=[]
  for p in pieces(s):
   seq=list(p.encode())
   while len(seq)>1:
    r=min((self.rank.get(p,10**9) for p in zip(seq,seq[1:])),default=10**9)
    if r==10**9:break
    seq=self.merge(seq,self.merges[r],260+r)
   out.extend(seq)
  return out
 def decode(self,ids):return b''.join(self.table[i] for i in ids if i in self.table).decode('utf8',errors='replace')
class RMS(nn.Module):
 def __init__(self,d):super().__init__();self.weight=nn.Parameter(torch.ones(d))
 def forward(self,x):return x*torch.rsqrt(x.square().mean(-1,keepdim=True)+1e-6)*self.weight
class Block(nn.Module):
 def __init__(self,d,h):
  super().__init__();self.h=h;self.n1=RMS(d);self.n2=RMS(d);self.qkv=nn.Linear(d,3*d,bias=False);self.out=nn.Linear(d,d,bias=False);self.gate=nn.Linear(d,3*d,bias=False);self.up=nn.Linear(d,3*d,bias=False);self.down=nn.Linear(3*d,d,bias=False)
 def forward(self,x,cos,sin):
  b,t,d=x.shape;q,k,v=self.qkv(self.n1(x)).reshape(b,t,3,self.h,d//self.h).permute(2,0,3,1,4).unbind(0)
  def rotate(z):
   a,c=z.chunk(2,-1);return torch.cat((a*cos-c*sin,c*cos+a*sin),-1)
  q,k=rotate(q),rotate(k);y=F.scaled_dot_product_attention(q,k,v,is_causal=True);x=x+self.out(y.transpose(1,2).reshape(b,t,d));n=self.n2(x);return x+self.down(F.silu(self.gate(n))*self.up(n))
class Core(nn.Module):
 def __init__(self,vocab,width=128,heads=4,layers=4,context=384):
  super().__init__();assert width%heads==0 and (width//heads)%2==0;self.config=dict(vocab=vocab,width=width,heads=heads,layers=layers,context=context);self.embedding=nn.Embedding(vocab,width);self.blocks=nn.ModuleList(Block(width,heads) for _ in range(layers));self.norm=RMS(width);self.output=nn.Linear(width,vocab,bias=False);self.output.weight=self.embedding.weight;self.apply(lambda m:nn.init.normal_(m.weight,std=.02) if isinstance(m,(nn.Linear,nn.Embedding)) else None)
  angles=torch.arange(context)[:,None]*10000**(-torch.arange(0,width//heads,2)/(width//heads));self.register_buffer('cos',angles.cos()[None,None],persistent=False);self.register_buffer('sin',angles.sin()[None,None],persistent=False)
 def forward(self,x):
  if x.shape[1]>self.config['context']:raise ValueError('context exceeded')
  t=x.shape[1];h=self.embedding(x)
  for block in self.blocks:h=block(h,self.cos[:,:,:t],self.sin[:,:,:t])
  return self.output(self.norm(h))
def row(tok,p,a,ctx):
 prefix=[BOS]+tok.encode(p)+[SEP];ids=prefix+tok.encode(a)+[EOS];y=[-100]*(len(prefix)-1)+ids[len(prefix):];assert len(ids)-1<=ctx;return ids[:-1],y
def batch(rows):
 n=max(len(x) for x,y in rows);return torch.tensor([x+[PAD]*(n-len(x)) for x,y in rows]),torch.tensor([y+[-100]*(n-len(y)) for x,y in rows])
@torch.no_grad()
def evaluate(m,rows,tok):
 m.eval();loss=correct=count=byte_count=0
 for i in range(0,len(rows),16):
  x,y=batch(rows[i:i+16]);z=m(x);mask=y!=-100;loss+=F.cross_entropy(z.flatten(0,1),y.flatten(),reduction='sum').item();correct+=((z.argmax(-1)==y)&mask).sum().item();count+=mask.sum().item();byte_count+=sum(len(tok.table.get(int(k),b'')) for k in y[mask])
 return dict(loss=loss/count,accuracy=correct/count,tokens=count,target_bytes=byte_count,bits_per_byte=loss/math.log(2)/byte_count)
@torch.no_grad()
def generate(m,tok,prompt,max_tokens=64):
 m.eval();seq=[BOS]+tok.encode(prompt)+[SEP];out=[]
 if len(seq)>=m.config['context']:raise ValueError('prompt too long')
 for _ in range(min(max_tokens,m.config['context']-len(seq))):
  z=m(torch.tensor([seq]))[0,-1];z[[PAD,BOS,SEP]]=-torch.inf;k=int(z.argmax())
  if k==EOS:break
  out.append(k);seq.append(k)
 return tok.decode(out)
def restore(path):
 p=Path(path);r=json.loads((p/'report.json').read_text());assert sha(p/'weights.pt')==r['weights_sha256'];assert sha(p/'tokenizer.json')==r['tokenizer_sha256'];tok=Tokenizer(json.loads((p/'tokenizer.json').read_text()));m=Core(**r['config']);assert tok.size==m.config['vocab'];m.load_state_dict(torch.load(p/'weights.pt',weights_only=True,map_location='cpu'));return m,tok

def train(args):
 torch.set_num_threads(args.threads);torch.manual_seed(args.seed);rng=random.Random(args.seed);d=json.loads(Path(args.corpus).read_text());tok=Tokenizer.fit([s for p,a in d['train'] for s in [p,a]],args.vocab);m=Core(tok.size,width=args.width,layers=args.layers,context=args.context);rows={k:[row(tok,p,a,args.context) for p,a in v] for k,v in d.items()};opt=torch.optim.AdamW(m.parameters(),lr=.001,weight_decay=.02);before=evaluate(m,rows['validation'],tok);best=before['loss'];state=None;step=0;history=[];start=time.monotonic();print('initial',before,'params',sum(p.numel() for p in m.parameters()),'vocab',tok.size,flush=True)
 for i in range(1,args.steps+1):
  m.train();x,y=batch(rng.choices(rows['train'],k=args.batch));opt.zero_grad(set_to_none=True);z=m(x);loss=F.cross_entropy(z.flatten(0,1),y.flatten());assert torch.isfinite(loss);loss.backward();nn.utils.clip_grad_norm_(m.parameters(),1);opt.param_groups[0]['lr']=.001*min(1,i/30)*(.2+.8*(1+math.cos(math.pi*i/args.steps))/2);opt.step()
  if i%args.eval_every==0 or i==args.steps:
   v=evaluate(m,rows['validation'],tok);history.append(dict(step=i,**v));print(history[-1],flush=True)
   if v['loss']<best:best=v['loss'];step=i;state={k:v.detach().clone() for k,v in m.state_dict().items()}
 if state is None:raise ValueError('no validation improvement')
 m.load_state_dict(state);out=Path(args.out);out.mkdir(exist_ok=False);torch.save(state,out/'weights.pt');(out/'tokenizer.json').write_text(json.dumps(tok.merges));scores={k:evaluate(m,rows[k],tok) for k in ['validation','test','fresh_test']};samples=[dict(prompt=p,expected=a,generated=generate(m,tok,p,48)) for p,a in d['fresh_test']];numeric=samples[6:];exact=sum(x['generated'].strip()==x['expected'] for x in numeric);report=dict(schema='chaos-core-008',config=m.config,parameters=sum(p.numel() for p in m.parameters()),seed=args.seed,steps=args.steps,best_step=step,rows={k:len(v) for k,v in rows.items()},training_tokens=sum(sum(y!=-100 for y in r[1]) for r in rows['train']),training_input_tokens=sum(len(r[0]) for r in rows['train']),corpus_sha256=sha(args.corpus),weights_sha256=sha(out/'weights.pt'),tokenizer_sha256=sha(out/'tokenizer.json'),initial_validation=before,scores=scores,history=history,fresh_structured_exact=dict(passed=exact,total=len(numeric)),samples=samples,elapsed_seconds=time.monotonic()-start,production_ready=False,external_inference=False);(out/'report.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2),flush=True)
def selftest():
 torch.set_num_threads(2);torch.manual_seed(4);tok=Tokenizer.fit(['the cat','the dog','café ☄'],280);assert tok.decode(tok.encode('café ☄\n  hello  世界'))=='café ☄\n  hello  世界';m=Core(tok.size,32,4,2,64);a=torch.tensor([[BOS,2,3,4]]);b=a.clone();b[0,-1]=5;assert torch.allclose(m(a)[:,:-1],m(b)[:,:-1],atol=1e-6);x,y=row(tok,'a','b',64);assert y[-1]==EOS and y[:2]==[-100,-100];x,y=batch([row(tok,'a','b',64),row(tok,'abc','def',64)]);assert y[0,-1]==-100;loss=F.cross_entropy(m(x).flatten(0,1),y.flatten());loss.backward();assert all(p.grad is not None and torch.isfinite(p.grad).all() for p in m.parameters());assert m.output.weight is m.embedding.weight;print('6/6 architecture checks passed')
if __name__=='__main__':
 p=argparse.ArgumentParser();s=p.add_subparsers(dest='cmd',required=True);t=s.add_parser('train');t.add_argument('corpus');t.add_argument('out')
 for k,v in [('steps',500),('batch',16),('width',128),('layers',4),('context',384),('vocab',1024),('seed',8008),('threads',4),('eval-every',50)]:t.add_argument('--'+k,type=int,default=v)
 s.add_parser('selftest');g=s.add_parser('generate');g.add_argument('checkpoint');g.add_argument('prompt');a=p.parse_args()
 if a.cmd=='train':train(a)
 elif a.cmd=='selftest':selftest()
 else:
  torch.set_num_threads(2);m,tok=restore(a.checkpoint);print(generate(m,tok,a.prompt))
