import json,tempfile,unittest
from pathlib import Path
from build_reading import build,blob
class ReadingTests(unittest.TestCase):
    def test_split_and_tamper(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d);books=[]
            for i,split in enumerate(('train','validation','test'),1):
                raw=(' '.join(f'word{i}_{n}' for n in range(80))+'\n').encode()
                (root/f'pg-{i}.txt').write_bytes(raw)
                books.append(dict(id=str(i),group=f'book-{i}',split=split,local_blob=blob(raw),source=f'https://example.org/{i}',rights='public-domain-in-USA; test fixture',words=80))
            m=root/'manifest.json';m.write_text(json.dumps(dict(schema='chaos-reading-v1',books=books)))
            r=build(m,root/'out',32);self.assertEqual(r['chunks'],{'train':3,'validation':3,'test':3})
            for split in r['chunks']:
                rows=[json.loads(line) for line in (root/'out'/f'{split}.jsonl').read_text().splitlines()]
                self.assertTrue(all(x['split']==split for x in rows))
            (root/'pg-1.txt').write_text('tampered')
            with self.assertRaisesRegex(ValueError,'source blob mismatch'):build(m,root/'out2',32)
    def test_duplicate_book(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d);raw=('alpha '*80).encode();(root/'pg-1.txt').write_bytes(raw)
            b=dict(id='1',group='book-1',split='train',local_blob=blob(raw),source='https://example.org/1',rights='public-domain-in-USA; fixture',words=80)
            m=root/'manifest.json';m.write_text(json.dumps(dict(schema='chaos-reading-v1',books=[b,{**b,'split':'test'}])))
            with self.assertRaisesRegex(ValueError,'invalid book provenance'):build(m,root/'out')
if __name__=='__main__':unittest.main()
