import json,tempfile,unittest
from pathlib import Path
import torch
from continue_train import load_corpus,expand
from core import Core,Tokenizer

class ArchitectureTests(unittest.TestCase):
    def test_expansion(self):
        torch.set_num_threads(2);torch.manual_seed(1010)
        original=Core(1024,width=128,heads=4,layers=8,context=768)
        candidate=expand(original,layers=12,context=1024)
        self.assertEqual(sum(p.numel() for p in candidate.parameters()),2690176)
        x=torch.tensor([[257,5,7,8]])
        with torch.no_grad():
            torch.testing.assert_close(original(x),candidate(x),atol=1e-5,rtol=1e-5)
        candidate(x).sum().backward()
        self.assertGreater(float(candidate.blocks[-1].out.weight.grad.abs().sum()),0)
    def test_overlap(self):
        tok=Tokenizer([])
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/"corpus.json"
            p.write_text(json.dumps({"train":[["one","a"]],"validation":[[" ONE ","b"]],"test":[["three","c"]]}))
            with self.assertRaisesRegex(ValueError,"overlap"):load_corpus(p,tok,768)
            p.write_text(json.dumps({"train":[["","first"]],"validation":[["","second"]],"test":[["","third"]]}))
            _,rows=load_corpus(p,tok,768)
            self.assertEqual(len(rows["test"]),1)
if __name__=="__main__":unittest.main()
