import unittest
from dataclasses import replace

from curriculum import make_examples, membership
from phrasing import FORMS, generate, input_answer, validate, versioned_sample


class PhrasingTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.corpus = generate()

    def test_input_groups_never_cross_partitions(self):
        groups={split:{r.group for rows in fs.values() for r in rows}
                for split,fs in self.corpus.items()}
        keys=list(groups)
        for i,a in enumerate(keys):
            for b in keys[i+1:]:
                self.assertFalse(groups[a] & groups[b])
        self.assertTrue(all(membership(g)==s for s,gs in groups.items() for g in gs))

    def test_two_step_targets(self):
        self.assertEqual(input_answer("drop_count",("ash","snow","fern")),"2")
        self.assertEqual(input_answer("higher_next",(5,8)),"9")
        self.assertEqual(input_answer("higher_next",(8,5)),"9")

    def test_train_and_test_phrasings_differ(self):
        for train,val,test in FORMS.values():
            self.assertEqual(len(set((*train,val,*test))),8)

    def test_balanced_fresh_sample_is_reproducible(self):
        probes=versioned_sample(self.corpus["test"],8,18020)
        self.assertEqual(probes,versioned_sample(self.corpus["test"],8,18020))
        self.assertEqual(len(probes),len(FORMS)*16)
        for family in FORMS:
            subset=[p for p in probes if p.family==family]
            self.assertEqual(len({p.group for p in subset}),16)
            self.assertEqual(sum(p.variant=="test-0" for p in subset),8)

    def test_wrong_target_is_detected(self):
        original=self.corpus["test"]["count"][0]
        with self.assertRaisesRegex(ValueError,"incorrect target"):
            validate({"test":{"count":[replace(original,answer="wrong")]}})

    def test_parent_test_examples_remain_held_out(self):
        parent = make_examples()
        parent_heldout = {p.prompt for split in ("validation","test")
                          for rows in parent[split].values() for p in rows}
        current_train = {p.prompt for rows in self.corpus["train"].values() for p in rows}
        self.assertFalse(parent_heldout & current_train)
        self.assertTrue(all(p.variant.startswith("test-") for fs in self.corpus["test"].values() for p in fs))
        self.assertTrue(any(p.variant=="parent-train" for p in self.corpus["train"]["count"]))


if __name__=="__main__":
    unittest.main()
