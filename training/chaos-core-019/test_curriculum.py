import unittest
from curriculum import FORMS, _answer, build

class Core019CurriculumTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = build(seed=19019, per_family=200)

    def test_all_eleven_families_exist_in_each_split(self):
        for split in ("train", "validation", "test"):
            self.assertEqual(set(self.data[split]), set(FORMS))
            self.assertTrue(all(self.data[split][family] for family in FORMS))

    def test_no_input_group_crosses_splits_or_families(self):
        owners = {}
        for split, families in self.data.items():
            for family, rows in families.items():
                for probe in rows:
                    self.assertEqual(_answer(family, probe.values), probe.answer)
                    self.assertEqual(owners.setdefault(probe.group, split), split)

    def test_prompt_variants_are_partitioned(self):
        for family in FORMS:
            train_variants = {p.variant for p in self.data["train"][family]}
            val_variants = {p.variant for p in self.data["validation"][family]}
            test_variants = {p.variant for p in self.data["test"][family]}
            self.assertEqual(len(train_variants), 5)
            self.assertEqual(val_variants, {"validation-0"})
            self.assertEqual(test_variants, {"test-0", "test-1"})

    def test_generation_is_deterministic(self):
        again = build(seed=19019, per_family=200)
        first = [(p.family, p.values, p.prompt, p.answer) for p in self.data["test"]["sum3"]]
        second = [(p.family, p.values, p.prompt, p.answer) for p in again["test"]["sum3"]]
        self.assertEqual(first, second)

    def test_numeric_and_sequence_targets(self):
        cases = [
            ("sum3", (3, 4, 5), "12"), ("multiply", (6, 7), "42"),
            ("range_count", (4, 9), "6"), ("parity", (13,), "odd"),
            ("max_plus", (3, 8, 2), "10"), ("difference", (4, 11), "7"),
            ("sort3", (9, 2, 5), "2, 5, 9"),
            ("second", ("ash", "fern", "mist", "oak"), "fern"),
            ("middle", ("ash", "fern", "mist", "oak", "rain"), "mist"),
            ("reverse3", ("ash", "fern", "mist"), "mist, fern, ash"),
            ("second_largest", (9, 2, 5), "5"),
        ]
        for family, values, expected in cases:
            self.assertEqual(_answer(family, values), expected)

if __name__ == "__main__":
    unittest.main()
