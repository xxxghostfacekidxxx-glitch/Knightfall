import json, tempfile, unittest
from pathlib import Path
import torch
from core import Core, Tokenizer
from benchmark_native import canonical, choice_scores, load_suite, predict, run

class NativeTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        torch.manual_seed(4);torch.set_num_threads(2)
        cls.tok=Tokenizer([]);cls.model=Core(260,width=32,heads=4,layers=1,context=128).eval()
    def test_canonical(self):
        self.assertEqual(canonical(' Ａ  B\n '),'a b')
    def test_scores_order_invariant(self):
        options=['yes','no','maybe','unknown'];r=choice_scores(self.model,self.tok,'Question',options);s=choice_scores(self.model,self.tok,'Question',list(reversed(options)))
        for a,b in zip(r,reversed(s)):
            self.assertEqual(a['choice'],b['choice']);self.assertAlmostEqual(a['sum_logp'],b['sum_logp'],places=5);self.assertEqual(a['target_tokens'],len(self.tok.encode(a['choice']))+1)
    def test_padding_and_batch_parity(self):
        a=choice_scores(self.model,self.tok,'Question',['one','a longer candidate'])[0]
        b=choice_scores(self.model,self.tok,'Question',['one'])[0]
        self.assertAlmostEqual(a['sum_logp'],b['sum_logp'],places=5)
    def test_tie_abstains(self):
        self.assertEqual(predict([{'choice':'a','x':1.},{'choice':'b','x':1.}],'x'),(None,0.))
    def test_suite_rejects_duplicate(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/'s.json';t=dict(id='1',domain='x',prompt='Q',choices=['a','b','c','d'],answer='a')
            p.write_text(json.dumps(dict(schema='chaos-native-eval-v1',tasks=[t,t])));self.assertRaisesRegex(ValueError,'duplicate task',load_suite,p)
    def test_pin_rejects_before_loading(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d);(p/'weights.pt').write_bytes(b'not weights');(p/'tokenizer.json').write_text('[]')
            self.assertRaisesRegex(ValueError,'pin mismatch',run,p,'a'*64,'b'*64,p/'suite',p/'out')
if __name__=='__main__':unittest.main()
