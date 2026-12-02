import unittest
from copy import deepcopy
from build_curriculum import build

def record(i,g,k,p,a):
    return dict(id=i,group=g,split=k,prompt=p,answer=a,source='urn:knightfall:original',rights='original-project-authored')

class CurriculumTests(unittest.TestCase):
    def setUp(self):
        self.old={'train':[['An old prompt','A legacy answer']], 'validation':[['An older validation prompt','A legacy validation answer']]}
        self.rows=[record('1','a','train','Define a prism','A transparent optical element'),record('2','b','validation','Define a glacier','A mass of ice'),record('3','c','test','Define a fjord','A narrow coastal inlet')]
    def test_receipts_and_splits(self):
        rows,manifest=build(self.rows,self.old);self.assertEqual(manifest['rows'],{'train':1,'validation':1,'test':1});self.assertEqual(len(manifest['records'][0]['sha256']),64)
    def test_group_overlap(self):
        self.rows[1]['group']='a';self.assertRaisesRegex(ValueError,'topic-family',build,self.rows,self.old)
    def test_old_prompt(self):
        self.rows[2]['prompt']='An old prompt';self.assertRaisesRegex(ValueError,'old prompt',build,self.rows,self.old)
    def test_bad_rights(self):
        self.rows[0]['rights']='unknown';self.assertRaisesRegex(ValueError,'provenance',build,self.rows,self.old)
    def test_near_duplicate(self):
        self.rows[0]['prompt']='The little animal ran across the wet field toward the wooden bridge.';self.rows[1]['prompt']='The little animal ran across the wet field toward the wooden bridge yesterday.';self.assertRaisesRegex(ValueError,'near-duplicate',build,self.rows,self.old)
    def test_long_answer_overlap(self):
        self.rows[0]['answer']=self.rows[2]['answer']='The answer has more than eight words and repeats identically.';self.assertRaisesRegex(ValueError,'long-answer',build,self.rows,self.old)
if __name__=='__main__':unittest.main()
