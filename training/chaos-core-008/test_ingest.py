import json,tempfile,hashlib
from pathlib import Path
from ingest import ingest,pack
with tempfile.TemporaryDirectory() as t:
 p=Path(t);raw='A local document. A second sentence.\n'.encode();(p/'doc.txt').write_bytes(raw);item=dict(path='doc.txt',sha256=hashlib.sha256(raw).hexdigest(),source='authored test fixture',rights='original-authorized',group='fixture book');m=p/'manifest.json';m.write_text(json.dumps([item]));r=ingest(m,p/'ok',32);assert sum(map(len,r.values()))>=1;assert all(len(a.encode())<=32 for rows in r.values() for q,a in rows);assert (p/'ok/provenance.json').exists()
 for i,bad in enumerate([dict(item,sha256='0'*64),dict(item,rights='unknown'),dict(item,path='../outside.txt')]):
  m.write_text(json.dumps([bad]));
  try:ingest(m,p/f'bad{i}');raise AssertionError('must reject')
  except ValueError:pass
 print('6 intake checks passed: output, chunk limit, provenance, wrong hash, unknown rights, path escape')
