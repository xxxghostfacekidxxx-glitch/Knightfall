"""Local corpus intake: explicit provenance, verified hashes and document-group split.
Manifest JSON array: {path,sha256,source,rights,group}. Paths relative to manifest.
Rights values are operator assertions, not automatic license verification.
Outputs are separate, not appended to published evaluation sets by default.
"""
import argparse,hashlib,json,re,unicodedata
from pathlib import Path
RIGHTS={'public-domain','cc0','cc-by','cc-by-sa','original-authorized'}
sha=lambda b:hashlib.sha256(b).hexdigest()
def normalize(s):return ' '.join(unicodedata.normalize('NFKC',s).casefold().split())
def pack(text,limit=700):
 # Bound UTF-8 bytes, rather than guessing token counts. The caller must still verify model context.
 out=[];buf=''
 for word in re.findall(r'\S+\s*',text):
  if len(word.encode())>limit:raise ValueError('oversized single word; preprocess explicitly')
  if len((buf+word).encode())>limit:
   if buf.strip():out.append(buf.strip())
   buf=''
  buf+=word
 if buf.strip():out.append(buf.strip())
 return out

def ingest(manifest,output,limit=700):
 root=Path(manifest).resolve().parent;items=json.loads(Path(manifest).read_text());assert isinstance(items,list) and items
 splits={'train':[],'validation':[],'test':[]};groups={};seen={};receipts=[]
 for i in items:
  if not all(isinstance(i.get(k),str) and i[k].strip() for k in ['path','sha256','source','rights','group']):raise ValueError('provenance fields required')
  if i['rights'] not in RIGHTS:raise ValueError('unapproved rights assertion')
  p=(root/i['path']).resolve()
  if not p.is_relative_to(root) or not p.is_file():raise ValueError('invalid local source path')
  raw=p.read_bytes()
  if sha(raw)!=i['sha256']:raise ValueError('document SHA-256 mismatch')
  text=raw.decode('utf-8');group=normalize(i['group']);bucket=int(sha(group.encode())[:8],16)%100;split='train' if bucket<90 else 'validation' if bucket<95 else 'test';groups[group]=split
  # Duplicate documents in different groups fail closed; duplicates within one split are skipped.
  digest=sha(normalize(text).encode())
  if digest in seen and seen[digest]!=split:raise ValueError('duplicate document crosses split')
  if digest in seen:continue
  seen[digest]=split
  for chunk in pack(text,limit):splits[split].append(['',chunk])
  receipts.append(dict(source=i['source'],rights=i['rights'],group=group,split=split,sha256=i['sha256'],bytes=len(raw)))
 # Exact chunk duplicates may occur in boilerplate; remove within splits and reject cross-split overlap.
 chunk_seen={}
 for split,rows in splits.items():
  unique=[]
  for row in rows:
   key=sha(normalize(row[1]).encode())
   if key in chunk_seen and chunk_seen[key]!=split:raise ValueError('duplicate chunk crosses split')
   if key not in chunk_seen:unique.append(row)
   chunk_seen[key]=split
  splits[split]=unique
 out=Path(output);out.mkdir(exist_ok=False);(out/'corpus.json').write_text(json.dumps(splits,ensure_ascii=False,indent=2)+'\n');(out/'provenance.json').write_text(json.dumps({'documents':receipts,'groups':groups,'rows':{k:len(v) for k,v in splits.items()},'license_note':'Operator assertions require independent review; no near-duplicate guarantee.'},indent=2)+'\n');return splits
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('manifest');p.add_argument('output');p.add_argument('--max-bytes',type=int,default=700);a=p.parse_args();assert 32<=a.max_bytes<=10000;print({k:len(v) for k,v in ingest(a.manifest,a.output,a.max_bytes).items()})
