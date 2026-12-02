"""Original prose/dialogue curriculum; no copied paper text, private chat or network calls."""
import argparse, hashlib, json, re, sys, unicodedata
from pathlib import Path
from collections import defaultdict

def norm(s):return ' '.join(unicodedata.normalize('NFKC',s).casefold().split())
def digest(s):return hashlib.sha256(s.encode('utf-8')).hexdigest()
def shingles(s):
    w=re.findall(r'\w+',norm(s));return set(zip(w,w[1:],w[2:]))

def build(records, previous):
    groups={};ids=set();seen={};out={k:[] for k in ('train','validation','test')};receipts=[]
    for item in records:
        required={'id','group','split','prompt','answer','source','rights'}
        if set(item)!=required or any(not isinstance(v,str) or not v.strip() for v in item.values()):raise ValueError('invalid curriculum record')
        i,g,k,p,a,source,rights=(item[x] for x in ('id','group','split','prompt','answer','source','rights'))
        if k not in out or rights!='original-project-authored' or i in ids or not source.startswith(('https://','urn:knightfall:')):raise ValueError('invalid provenance')
        if g in groups and groups[g]!=k:raise ValueError('topic-family overlap')
        groups[g]=k;ids.add(i)
        q=norm(p);key=(q,norm(a));
        if q in seen:raise ValueError('repeated prompt')
        seen[q]=k;out[k].append([p,a]);receipts.append({'id':i,'group':g,'split':k,'source':source,'rights':rights,'sha256':digest(json.dumps([p,a],ensure_ascii=False,separators=(',',':')))})
    if any(not rs for rs in out.values()):raise ValueError('all splits required')
    # Existing evaluation vs new training; all old data vs new heldouts; new train vs new heldouts.
    old_train=previous['train'];old_held=[r for k,rs in previous.items() if k!='train' for r in rs]
    old_prompts={norm(p) for p,a in old_train+old_held if p.strip()}
    if any(norm(p) in old_prompts for rs in out.values() for p,a in rs):raise ValueError('old prompt overlap')
    def audit(candidates,protected):
        idx=defaultdict(set);sets=[];long_answers={norm(a) for p,a in protected if len(norm(a).split())>=8}
        for p,a in protected:
            for s in (p,a):
                g=shingles(s)
                if len(g)<5:continue
                i=len(sets);sets.append(g)
                for t in g:idx[t].add(i)
        for p,a in candidates:
            if norm(a) in long_answers:raise ValueError('exact long-answer overlap')
            for s in (p,a):
                g=shingles(s)
                if len(g)<5:continue
                possible=set().union(*(idx[t] for t in g if t in idx))
                if any(len(g&sets[i])/len(g|sets[i])>=.65 for i in possible):raise ValueError('lexical near-duplicate: '+p[:90])
    audit(out['train'],old_held+out['validation']+out['test']);audit(out['validation']+out['test'],old_train);audit(out['test'],out['validation'])
    return out,{'schema':'chaos-curriculum-v1','rows':{k:len(v) for k,v in out.items()},'groups':groups,'records':receipts,'limitations':'Original authored candidate prose; source links are provenance, not reproduced full text or independently verified training rights. Topic-family and lexical checks do not establish historical or semantic independence. Developer-authored holdouts are not final acceptance.'}
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('records');p.add_argument('previous');p.add_argument('out');a=p.parse_args();out=Path(a.out);rows,manifest=build(json.loads(Path(a.records).read_text()),json.loads(Path(a.previous).read_text()));out.mkdir(exist_ok=False);(out/'corpus.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n');(out/'provenance.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n');print(manifest['rows'])
