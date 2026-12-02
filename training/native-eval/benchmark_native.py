"""Offline native model benchmark. No external weights, APIs, or package downloads."""
import argparse, hashlib, json, math, re, sys, unicodedata
from pathlib import Path
import torch
from torch.nn import functional as F
# Original Core modules, supplied by the checked-out repo or a trusted archive.
from core import restore, row, batch, sha
from expand import generate_cached


def canonical(text):
    return ' '.join(unicodedata.normalize('NFKC', text).casefold().split())


def load_suite(path):
    suite=json.loads(Path(path).read_text(encoding='utf-8'))
    if suite.get('schema')!='chaos-native-eval-v1':raise ValueError('suite schema')
    tasks=suite['tasks'];ids=set();prompts=set()
    if not 1<=len(tasks)<=500:raise ValueError('suite size')
    for t in tasks:
        if set(t)!={'id','domain','prompt','choices','answer'}:raise ValueError('task fields')
        if not all(isinstance(t[k],str) and t[k].strip() for k in ('id','domain','prompt','answer')):raise ValueError('task text')
        if t['id'] in ids or canonical(t['prompt']) in prompts:raise ValueError('duplicate task')
        if len(t['prompt'].encode())>896 or not isinstance(t['choices'],list) or len(t['choices'])!=4 or any(not isinstance(c,str) or not c.strip() or len(c.encode())>160 for c in t['choices']):raise ValueError('task bounds')
        if len(set(map(canonical,t['choices'])))!=4 or t['answer'] not in t['choices']:raise ValueError('invalid choices or answer')
        ids.add(t['id']);prompts.add(canonical(t['prompt']))
    return tasks


@torch.no_grad()
def choice_scores(model,tok,prompt,choices):
    model.eval();rows=[row(tok,prompt,c,model.config['context']) for c in choices];x,y=batch(rows)
    logp=F.log_softmax(model(x).float(),dim=-1);mask=y.ne(-100)
    values=logp.gather(-1,y.masked_fill(~mask,0).unsqueeze(-1)).squeeze(-1).masked_fill(~mask,0)
    out=[]
    for c,total,count in zip(choices,values.sum(1).tolist(),mask.sum(1).tolist()):
        if not math.isfinite(total) or count<1:raise ValueError('invalid model score')
        out.append({'choice':c,'sum_logp':total,'mean_token_logp':total/count,'mean_byte_logp':total/len(c.encode('utf-8')),'target_tokens':count})
    return out


def predict(scores,key):
    ranked=sorted(scores,key=lambda s:s[key],reverse=True)
    gap=ranked[0][key]-ranked[1][key]
    return (ranked[0]['choice'] if gap>1e-8 else None),gap


def run(checkpoint,weights_pin,tokenizer_pin,suite_path,output,max_tokens=24):
    checkpoint=Path(checkpoint);output=Path(output)
    if output.exists() or not 1<=max_tokens<=64:raise ValueError('invalid output or generation limit')
    if any(not re.fullmatch(r'[a-f0-9]{64}',s) for s in (weights_pin,tokenizer_pin)) or sha(checkpoint/'weights.pt')!=weights_pin or sha(checkpoint/'tokenizer.json')!=tokenizer_pin:raise ValueError('checkpoint pin mismatch')
    torch.set_num_threads(2);model,tok=restore(checkpoint);tasks=load_suite(suite_path);domains={};samples=[]
    for t in tasks:
        scores=choice_scores(model,tok,t['prompt'],t['choices']);raw,_=predict(scores,'sum_logp');mean,gap=predict(scores,'mean_token_logp');byte,_=predict(scores,'mean_byte_logp')
        generated=generate_cached(model,tok,t['prompt'],max_tokens).strip()
        result={'raw_choice':raw==t['answer'],'token_choice':mean==t['answer'],'byte_choice':byte==t['answer'],'free_exact':canonical(generated)==canonical(t['answer'])}
        d=domains.setdefault(t['domain'],{'total':0,'raw_choice':0,'token_choice':0,'byte_choice':0,'free_exact':0});d['total']+=1
        for k,v in result.items():d[k]+=int(v)
        samples.append({'id':t['id'],'domain':t['domain'],'answer':t['answer'],'generated':generated,'token_choice':mean,'token_score_gap':gap,'scores':scores,'correct':result})
    totals={k:sum(d[k] for d in domains.values()) for k in ('total','raw_choice','token_choice','byte_choice','free_exact')}
    report={'schema':'chaos-native-eval-result-v1','weights_sha256':weights_pin,'tokenizer_sha256':tokenizer_pin,'suite_sha256':sha(suite_path),'max_generation_tokens':max_tokens,'totals':totals,'domains':domains,'samples':samples,'external_inference':False,'production_ready':False,'limitations':'Developer-authored diagnostic probes; multiple-choice likelihood is not generation accuracy or calibrated confidence. Chance baseline 25% for a uniformly random choice. Repeated use compromises independent acceptance. No training performed.'}
    output.write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n',encoding='utf-8');return report


if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('checkpoint');p.add_argument('weights_pin');p.add_argument('tokenizer_pin');p.add_argument('suite_path');p.add_argument('output');p.add_argument('--max-tokens',type=int,default=24);a=p.parse_args();print(run(**vars(a))['totals'])
