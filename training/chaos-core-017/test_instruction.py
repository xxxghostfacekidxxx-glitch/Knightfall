import copy
import unittest
from dataclasses import replace

import torch

from core import Core, Tokenizer, row
from curriculum import canonical, familiar_wording, make_examples, validate
from expand import generate_cached
from train import decode, objective, run
from verify import verify


class InstructionTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = make_examples()
        torch.manual_seed(31)
        torch.set_num_threads(2)
        cls.tokenizer = Tokenizer([])
        cls.net = Core(vocab=260, width=32, heads=2, layers=2, context=96)

    def test_heldout_input_and_wording(self):
        train = {r.group for rows in self.data["train"].values() for r in rows}
        heldout = [r for rows in self.data["test"].values() for r in rows]
        self.assertTrue(all(r.group not in train for r in heldout))
        for original, rephrased in zip(heldout, familiar_wording(heldout)):
            self.assertEqual((original.values, original.answer), (rephrased.values, rephrased.answer))
            self.assertNotEqual(original.prompt, rephrased.prompt)

    def test_reversed_number_pair_cannot_cross_splits(self):
        data = copy.deepcopy(self.data)
        example = data["train"]["add"][0]
        data["test"]["add"].append(replace(example, values=example.values[::-1], prompt="separate wording"))
        with self.assertRaisesRegex(ValueError, "split leakage"):
            validate(data)

    def test_decode_matches_runtime_greedy(self):
        prompts = ["A?", "Choose between two things.", "Count: ash, snow.", "Which one?"] * 5
        self.assertEqual(decode(self.net, self.tokenizer, prompts, 5),
                         [generate_cached(self.net, self.tokenizer,p,5) for p in prompts])
        with self.assertRaisesRegex(ValueError, "generation budget"):
            decode(self.net, self.tokenizer, prompts, 0)

    def test_objective_groups_replay_independently(self):
        inst = row(self.tokenizer, "Total?", "Two", self.net.config["context"])
        replay = row(self.tokenizer, "Book", "Text", self.net.config["context"])
        with torch.no_grad():
            expected = objective(self.net, [inst], []) + .22 * objective(self.net, [replay], [])
            torch.testing.assert_close(objective(self.net, [inst], [replay, replay]), expected)

    def test_normalize_only_format_not_content(self):
        self.assertEqual(canonical("  Amber. "), "amber")
        self.assertNotEqual(canonical("The answer is 12."), canonical("12"))
        self.assertNotEqual(canonical("-12"), canonical("12"))

    def test_train_rejects_invalid_budget_before_loading(self):
        with self.assertRaisesRegex(ValueError, "training budget"):
            run("missing", "unused", steps=39)

    def test_verify_rejects_empty_probe_set(self):
        with self.assertRaisesRegex(ValueError, "probes per family"):
            verify("missing", "", "", per_family=0)

if __name__ == "__main__":
    unittest.main()
