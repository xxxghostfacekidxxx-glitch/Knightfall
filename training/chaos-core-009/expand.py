"""Function-preserving depth expansion and request-local KV cache."""
import torch
from torch.nn import functional as F
from core import Core,PAD,BOS,SEP,EOS

def expand(parent,layers=8,context=768):
 cfg=dict(parent.config,layers=layers,context=context);assert layers>=parent.config['layers'] and context>=parent.config['context']
 m=Core(**cfg);missing,unexpected=m.load_state_dict(parent.state_dict(),strict=False)
 assert not unexpected and all(k.startswith('blocks.') and int(k.split('.')[1])>=parent.config['layers'] for k in missing)
 with torch.no_grad():
  for b in m.blocks[parent.config['layers']:]:b.out.weight.zero_();b.down.weight.zero_()
 return m

@torch.no_grad()
def cached_forward(m,x,cache=None):
 m.eval();offset=0 if cache is None else cache[0][0].shape[2];t=x.shape[1]
 if t<1 or offset+t>m.config['context'] or cache is not None and t!=1:raise ValueError('invalid cache step')
 if cache is not None and len(cache)!=len(m.blocks):raise ValueError('invalid cache length')
 h=m.embedding(x);cos=m.cos[:,:,offset:offset+t];sin=m.sin[:,:,offset:offset+t];new=[]
 for i,block in enumerate(m.blocks):
  b,_,d=h.shape;q,k,v=block.qkv(block.n1(h)).reshape(b,t,3,block.h,d//block.h).permute(2,0,3,1,4).unbind(0)
  def rotate(z):
   a,c=z.chunk(2,-1);return torch.cat((a*cos-c*sin,c*cos+a*sin),-1)
  q,k=rotate(q),rotate(k)
  if cache is not None:
   pk,pv=cache[i];k=torch.cat((pk,k),dim=2);v=torch.cat((pv,v),dim=2)
  new.append((k,v));y=F.scaled_dot_product_attention(q,k,v,is_causal=cache is None);h=h+block.out(y.transpose(1,2).reshape(b,t,d));n=block.n2(h);h=h+block.down(F.silu(block.gate(n))*block.up(n))
 return m.output(m.norm(h)),new

@torch.no_grad()
def generate_cached(m,tok,prompt,max_tokens=64):
 seq=[BOS]+tok.encode(prompt)+[SEP];out=[]
 if len(seq)>=m.config['context']:raise ValueError('prompt too long')
 z,cache=cached_forward(m,torch.tensor([seq]))
 for _ in range(min(max_tokens,m.config['context']-len(seq))):
  p=z[0,-1].clone();p[[PAD,BOS,SEP]]=-torch.inf;k=int(p.argmax())
  if k==EOS:break
  out.append(k);z,cache=cached_forward(m,torch.tensor([[k]]),cache)
 return tok.decode(out)
