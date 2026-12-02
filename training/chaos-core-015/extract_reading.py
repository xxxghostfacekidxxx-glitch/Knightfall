"""Reconstruct the exact verified excerpts from the complete Core 014 reading archive."""
import argparse,hashlib,json
from pathlib import Path
def reconstruct(source,manifest,out):
 source,manifest,out=map(Path,(source,manifest,out))
 if out.exists():raise ValueError('output already exists')
 data=json.loads(manifest.read_text());prepared={}
 for r in data:
  ident=r['id']
  if not ident.isdigit() or r['path']!=f'reading/pg-{ident}.txt':raise ValueError('invalid manifest path')
  raw=(source/f'pg-{ident}.txt').read_bytes()
  if hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()!=r['source_blob']:raise ValueError('source blob mismatch')
  words=raw.decode('utf-8').split();begin=r['word_offset'];text=' '.join(words[begin:begin+r['words']])+'\n';b=text.encode('utf-8')
  if hashlib.sha256(b).hexdigest()!=r['sha256']:raise ValueError('excerpt mismatch')
  prepared[ident]=b
 out.mkdir();(out/'reading').mkdir()
 for ident,raw in prepared.items():(out/'reading'/f'pg-{ident}.txt').write_bytes(raw)
 (out/'reading'/'manifest.json').write_bytes(manifest.read_bytes())
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('source');p.add_argument('manifest');p.add_argument('out');reconstruct(**vars(p.parse_args()))
