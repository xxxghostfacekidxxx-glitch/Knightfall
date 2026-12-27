import unittest

from acceptance_gate import evaluate


def report(weights, correct_by_domain, suite="a" * 64, budget=24):
    samples = []
    for domain, (correct, total) in correct_by_domain.items():
        for i in range(total):
            samples.append({
                "id": f"{domain}-{i}",
                "domain": domain,
                "correct": {"free_exact": i < correct},
            })
    return {
        "schema": "chaos-native-eval-result-v1",
        "external_inference": False,
        "suite_sha256": suite,
        "weights_sha256": weights * 64,
        "max_generation_tokens": budget,
        "totals": {"total": len(samples)},
        "samples": samples,
    }


class AcceptanceGateTests(unittest.TestCase):
    def setUp(self):
        self.parent = report("1", {
            "instruction": (12, 20), "reasoning": (12, 20),
            "technical": (12, 20), "context": (12, 20),
            "creative": (12, 20),
        })
        self.candidate = report("2", {
            "instruction": (16, 20), "reasoning": (16, 20),
            "technical": (16, 20), "context": (16, 20),
            "creative": (16, 20),
        })

    def test_accepts_same_suite_with_real_quality_gain(self):
        result = evaluate(self.parent, self.candidate)
        self.assertTrue(result["accepted"])
        self.assertEqual(result["tasks"], 100)
        self.assertFalse(result["automatic_promotion"])

    def test_rejects_small_suite_even_with_perfect_answers(self):
        parent = report("1", {"instruction": (1, 2)})
        candidate = report("2", {"instruction": (2, 2)})
        with self.assertRaisesRegex(ValueError, "at least 100"):
            evaluate(parent, candidate)

    def test_rejects_different_suite(self):
        candidate = report("2", {
            "instruction": (16, 20), "reasoning": (16, 20),
            "technical": (16, 20), "context": (16, 20),
            "creative": (16, 20),
        }, suite="b" * 64)
        with self.assertRaisesRegex(ValueError, "identical tasks"):
            evaluate(self.parent, candidate)

    def test_rejects_no_improvement(self):
        candidate = report("2", {
            "instruction": (12, 20), "reasoning": (12, 20),
            "technical": (12, 20), "context": (12, 20),
            "creative": (12, 20),
        })
        result = evaluate(self.parent, candidate)
        self.assertFalse(result["accepted"])
        self.assertTrue(any("gain" in item for item in result["failures"]))

    def test_rejects_domain_regression(self):
        candidate = report("2", {
            "instruction": (20, 20), "reasoning": (20, 20),
            "technical": (20, 20), "context": (20, 20),
            "creative": (0, 20),
        })
        result = evaluate(self.parent, candidate)
        self.assertFalse(result["accepted"])
        self.assertTrue(any("creative" in item for item in result["failures"]))

    def test_rejects_external_or_unverified_inference(self):
        self.candidate["external_inference"] = True
        with self.assertRaisesRegex(ValueError, "local inference"):
            evaluate(self.parent, self.candidate)


if __name__ == "__main__":
    unittest.main()
