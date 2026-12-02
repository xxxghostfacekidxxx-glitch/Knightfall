"""Deterministic public-domain reading corpus builder; offline, source-pinned, whole-book holdouts."""
import argparse,hashlib,json,re
from pathlib import Path
def blob(data):return hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()
def build(manifest_path,output,chunk_words=128):
    manifest_path=Path(manifest_path).resolve();output=Path(output)
    if not 32<=chunk_words<=192 or output.exists():raise ValueError('invalid chunk size or existing output')
    m=json.loads(manifest_path.read_text())
    if m.get('schema')!='chaos-reading-v1':raise ValueError('unknown manifest')
    records=[];groups=set();book_ids=set();fingerprints={};counts={s:0 for s in ('train','validation','test')};words=counts.copy()
    for book in m['books']:
        ident=book['id'];group=book['group'];split=book['split']
        if not re.fullmatch(r'\d+',ident) or ident in book_ids or group in groups or group!='book-'+ident or split not in counts or not book['rights'].startswith('public-domain-in-USA;'):raise ValueError('invalid book provenance')
        book_ids.add(ident);groups.add(group)
        p=manifest_path.parent/('pg-'+ident+'.txt')
        if p.is_symlink():raise ValueError('symlink not permitted')
        raw=p.read_bytes()
        if blob(raw)!=book['local_blob']:raise ValueError('source blob mismatch '+ident)
        text=raw.decode('utf-8');tokens=text.split()
        if len(tokens)!=book['words']:raise ValueError('source count mismatch '+ident)
        for start in range(0,len(tokens),chunk_words):
            chunk=tokens[start:start+chunk_words]
            if len(chunk)<16:continue
            passage=' '.join(chunk);h=hashlib.sha256(passage.encode()).hexdigest()
            if h in fingerprints:
                if fingerprints[h]!=split:raise ValueError('exact cross-split duplicate')
                continue
            fingerprints[h]=split
            records.append(dict(group=group,split=split,source=book['source'],blob=book['local_blob'],word_offset=start,sha256=h,text=passage));counts[split]+=1;words[split]+=len(chunk)
    if any(n==0 for n in counts.values()):raise ValueError('empty split')
    output.mkdir()
    for split in counts:
        with (output/(split+'.jsonl')).open('x',encoding='utf-8') as f:
            for r in records:
                if r['split']==split:f.write(json.dumps(r,ensure_ascii=False)+'\n')
    report=dict(schema='chaos-reading-chunks-v1',manifest_sha256=hashlib.sha256(manifest_path.read_bytes()).hexdigest(),chunks=counts,words=words,chunk_words=chunk_words,limitations='Whole-book split, exact passage deduplication only. Historical and semantic overlap unverified. These are reading examples, not Miss Chaos personality demonstrations.')
    (output/'report.json').write_text(json.dumps(report,indent=2)+'\n')
    return report
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('manifest');p.add_argument('output');p.add_argument('--chunk-words',type=int,default=128);a=p.parse_args();print(json.dumps(build(a.manifest,a.output,a.chunk_words),indent=2))
