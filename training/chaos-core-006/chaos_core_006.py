"""Knightfall original byte-level decoder. No pretrained weights or inference API."""
import argparse, hashlib, json, math, random, re
from pathlib import Path
import torch
from torch import nn
from torch.nn import functional as F

BOS, SEP, EOS, PAD, VOCAB = 256, 257, 258, 259, 260

def encode(text):
    return list(text.encode('utf-8'))

def decode(ids):
    return bytes(i for i in ids if i < 256).decode('utf-8', errors='replace')

class Block(nn.Module):
    def __init__(self, width, heads):
        super().__init__()
        self.norm = nn.LayerNorm(width)
        self.attn = nn.MultiheadAttention(width, heads, batch_first=True)
        self.ff = nn.Sequential(nn.LayerNorm(width), nn.Linear(width, 4*width), nn.GELU(), nn.Linear(4*width, width))
    def forward(self, x, mask):
        h = self.norm(x)
        x = x + self.attn(h,h,h,attn_mask=mask,need_weights=False)[0]
        return x + self.ff(x)

class Core(nn.Module):
    def __init__(self, width=64, heads=4, layers=3, context=256):
        super().__init__()
        if width % heads or min(width,heads,layers,context) < 1: raise ValueError('invalid architecture')
        self.config = dict(width=width,heads=heads,layers=layers,context=context)
        self.token = nn.Embedding(VOCAB,width)
        self.position = nn.Embedding(context,width)
        self.blocks = nn.ModuleList(Block(width,heads) for _ in range(layers))
        self.norm = nn.LayerNorm(width)
        self.output = nn.Linear(width,VOCAB,bias=False)
        self.output.weight = self.token.weight
        self.apply(self.init)
    @staticmethod
    def init(m):
        if isinstance(m,(nn.Linear,nn.Embedding)): nn.init.normal_(m.weight,std=.02)
        if isinstance(m,nn.Linear) and m.bias is not None: nn.init.zeros_(m.bias)
    def forward(self, x):
        t=x.shape[1]
        if t>self.config['context']: raise ValueError('context exceeded')
        h=self.token(x)+self.position(torch.arange(t,device=x.device))
        mask=torch.ones(t,t,device=x.device,dtype=torch.bool).triu(1)
        for block in self.blocks: h=block(h,mask)
        return self.output(self.norm(h))

def normalized(s): return ' '.join(re.findall(r'\w+',s.casefold()))

def load_splits(path):
    data=json.loads(Path(path).read_text(encoding='utf-8'))
    seen_prompt=set(); seen_answer={}; out={}
    for split in ('train','validation','test'):
        rows=data[split]
        if not rows: raise ValueError('empty '+split)
        out[split]=[]
        for row in rows:
            p,a=row
            if not isinstance(p,str) or not isinstance(a,str) or not a.strip(): raise ValueError('invalid row')
            key=normalized(p); answer=normalized(a)
            if key and key in seen_prompt: raise ValueError('duplicate prompt across corpus')
            if answer in seen_answer and seen_answer[answer]!=split: raise ValueError('answer leakage across splits')
            if key: seen_prompt.add(key)
            seen_answer[answer]=split; out[split].append((p,a))
    return out

def example(p,a,context):
    prefix=[BOS]+encode(p)+[SEP]; seq=prefix+encode(a)+[EOS]
    if len(seq)-1>context: raise ValueError('example exceeds context; explicitly segment before training')
    target=[-100]*(len(prefix)-1)+seq[len(prefix):]
    return seq[:-1],target

def batch(rows,device):
    n=max(len(x) for x,_ in rows)
    return (torch.tensor([x+[PAD]*(n-len(x)) for x,_ in rows],device=device),torch.tensor([y+[-100]*(n-len(y)) for _,y in rows],device=device))

def evaluate(model,rows,device):
    model.eval(); loss=correct=count=0
    with torch.no_grad():
        for i in range(0,len(rows),16):
            x,y=batch(rows[i:i+16],device); z=model(x); mask=y!=-100
            loss+=F.cross_entropy(z.flatten(0,1),y.flatten(),reduction='sum').item()
            correct+=((z.argmax(-1)==y)&mask).sum().item(); count+=mask.sum().item()
    return dict(loss=loss/count,accuracy=correct/count,tokens=count,perplexity=math.exp(min(30,loss/count)))

@torch.no_grad()
def generate(model,prompt,max_tokens=96):
    model.eval(); device=next(model.parameters()).device; ctx=model.config['context']; seq=[BOS]+encode(prompt)+[SEP]; out=[]
    if len(seq)>=ctx: raise ValueError('prompt exceeds context')
    for _ in range(min(max_tokens,ctx-len(seq))):
        z=model(torch.tensor([seq],device=device))[0,-1]; z[BOS]=z[SEP]=z[PAD]=-torch.inf; k=int(z.argmax())
        if k==EOS: break
        out.append(k); seq.append(k)
    return decode(out)

def train(args):
    random.seed(args.seed); torch.manual_seed(args.seed); torch.set_num_threads(args.threads)
    device=torch.device(args.device); data=load_splits(args.corpus)
    model=Core(args.width,args.heads,args.layers,args.context).to(device)
    rows={k:[example(p,a,args.context) for p,a in v] for k,v in data.items()}
    opt=torch.optim.AdamW(model.parameters(),lr=args.lr); before=evaluate(model,rows['validation'],device)
    best=before['loss']; state=None; best_step=0; history=[]; rng=random.Random(args.seed)
    for step in range(1,args.steps+1):
        model.train(); x,y=batch([rng.choice(rows['train']) for _ in range(args.batch)],device)
        opt.zero_grad(set_to_none=True); z=model(x); loss=F.cross_entropy(z.flatten(0,1),y.flatten())
        if not torch.isfinite(loss): raise ValueError('nonfinite loss')
        loss.backward(); nn.utils.clip_grad_norm_(model.parameters(),1.0); opt.step()
        if step%args.eval_every==0 or step==args.steps:
            score=evaluate(model,rows['validation'],device); history.append(dict(step=step,**score))
            if score['loss']<best: best=score['loss']; best_step=step; state={k:v.detach().cpu().clone() for k,v in model.state_dict().items()}
    if state is None: raise ValueError('validation did not improve')
    model.load_state_dict(state); out=Path(args.out); out.mkdir(parents=True,exist_ok=False)
    torch.save(state,out/'weights.pt'); report=dict(schema='chaos-core-006',config=model.config,parameters=sum(p.numel() for p in model.parameters()),seed=args.seed,steps=args.steps,best_step=best_step,corpus_sha256=hashlib.sha256(Path(args.corpus).read_bytes()).hexdigest(),rows={k:len(v) for k,v in data.items()},validation_before=before,validation=evaluate(model,rows['validation'],device),test=evaluate(model,rows['test'],device),history=history,weights_sha256=hashlib.sha256((out/'weights.pt').read_bytes()).hexdigest(),samples=[dict(prompt=p,generated=generate(model,p)) for p,_ in data['test'][:5]],promotion='research-only; independent task and safety evaluation required')
    (out/'report.json').write_text(json.dumps(report,indent=2),encoding='utf-8'); print(json.dumps(report,indent=2))

def restore(path,device='cpu'):
    path=Path(path); report=json.loads((path/'report.json').read_text()); weights=path/'weights.pt'
    if hashlib.sha256(weights.read_bytes()).hexdigest()!=report['weights_sha256']: raise ValueError('checkpoint hash mismatch')
    model=Core(**report['config']).to(device); model.load_state_dict(torch.load(weights,map_location=device,weights_only=True)); return model

def selftest():
    torch.manual_seed(42); torch.set_num_threads(1); model=Core(32,4,2,64).eval()
    a=torch.tensor([[BOS,65,66,67]]); b=a.clone(); b[0,-1]=88
    assert torch.allclose(model(a)[:,:-1],model(b)[:,:-1],atol=1e-6)
    x,y=example('a','b',64); assert x==[BOS,97,SEP,98] and y==[-100,-100,98,EOS]
    assert decode(encode('Chaos ☄ café'))=='Chaos ☄ café'
    x,y=batch([example('a','b',64),example('abc','def',64)],'cpu'); assert y[0,-1]==-100 and x[0,-1]==PAD
    model.train(); z=model(x); loss=F.cross_entropy(z.flatten(0,1),y.flatten()); loss.backward(); assert all(p.grad is not None and torch.isfinite(p.grad).all() for p in model.parameters())
    print('5 checks passed: causality, answer mask, UTF-8, padding, finite gradients')

if __name__=='__main__':
    p=argparse.ArgumentParser(); sub=p.add_subparsers(dest='command',required=True); t=sub.add_parser('train'); t.add_argument('corpus'); t.add_argument('out')
    for name,default in [('width',64),('heads',4),('layers',3),('context',256),('steps',300),('batch',8),('eval-every',50),('seed',6006),('threads',2)]: t.add_argument('--'+name,type=int,default=default)
    t.add_argument('--lr',type=float,default=.001); t.add_argument('--device',default='cpu'); g=sub.add_parser('generate'); g.add_argument('checkpoint'); g.add_argument('prompt'); sub.add_parser('selftest'); a=p.parse_args()
    if a.command=='train': train(a)
    elif a.command=='generate': print(generate(restore(a.checkpoint),a.prompt))
    else: selftest()
