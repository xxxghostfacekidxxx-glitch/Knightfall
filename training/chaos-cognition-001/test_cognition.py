import tempfile
import unittest
from pathlib import Path

from cognition import CognitiveKernel, CognitionError


class CognitiveKernelTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.kernel = CognitiveKernel(Path(self.tmp.name) / "mind.sqlite")

    def tearDown(self):
        self.tmp.cleanup()

    def test_observations_and_beliefs_persist(self):
        a = self.kernel.observe("The sky is cloudy.", "sensor:weather", 0.7)
        b = self.kernel.observe("Cloud cover is increasing.", "sensor:weather-2", 0.6)
        belief = self.kernel.form_belief("Cloud cover is increasing", [a.id, b.id])
        reopened = CognitiveKernel(self.kernel.database)
        loaded = reopened.beliefs()[0]
        self.assertEqual(loaded.id, belief.id)
        self.assertEqual(loaded.evidence_ids, (a.id, b.id))
        self.assertGreater(loaded.confidence, 0.8)

    def test_belief_rejects_missing_evidence(self):
        with self.assertRaises(CognitionError):
            self.kernel.form_belief("unsupported", ["obs_missing"])

    def test_goal_dependencies_must_complete_before_activation(self):
        first = self.kernel.create_goal("Gather evidence")
        second = self.kernel.create_goal("Evaluate evidence", dependencies=[first.id])
        with self.assertRaises(CognitionError):
            self.kernel.activate_goal(second.id)
        self.kernel.activate_goal(first.id)
        with self.assertRaises(CognitionError):
            self.kernel.activate_goal(second.id)
        with self.assertRaises(CognitionError):
            self.kernel.complete_goal(first.id, "")
        self.kernel.complete_goal(first.id, "All evidence review checks passed.")
        self.kernel.activate_goal(second.id)

    def test_actions_require_granted_capability_and_active_goal(self):
        goal = self.kernel.create_goal("Summarize local notes")
        self.kernel.activate_goal(goal.id)
        with self.assertRaises(CognitionError):
            self.kernel.propose_action(goal.id, "Read notes", "files.read", 0.1, [])
        proposal = self.kernel.propose_action(
            goal.id, "Summarize notes", "notes.summarize", 0.1, ["notes.summarize"]
        )
        self.assertEqual(proposal.status, "approved_for_review")

    def test_higher_risk_action_requires_confirmation(self):
        goal = self.kernel.create_goal("Prepare a change")
        self.kernel.activate_goal(goal.id)
        proposal = self.kernel.propose_action(
            goal.id, "Prepare deployment", "deploy.prepare", 0.2,
            ["deploy.prepare"], max_risk=0.3
        )
        self.assertEqual(proposal.status, "awaiting_confirmation")
        with self.assertRaises(CognitionError):
            self.kernel.record_outcome(proposal.id, "It ran", True)
        approved = self.kernel.confirm_action(proposal.id, True)
        self.assertEqual(approved.status, "approved_for_review")
        self.assertEqual(self.kernel.record_outcome(proposal.id, "Dry run passed", True), "completed")
        self.assertEqual(self.kernel.complete_goal(goal.id, "Dry-run receipt verified.").status, "completed")

    def test_rejects_invalid_confidence_and_risk(self):
        with self.assertRaises(CognitionError):
            self.kernel.observe("x", "test", 1.1)
        goal = self.kernel.create_goal("Do safe work")
        self.kernel.activate_goal(goal.id)
        with self.assertRaises(CognitionError):
            self.kernel.propose_action(goal.id, "unsafe", "x", 0.9, ["x"], max_risk=0.5)

    def test_audit_makes_non_execution_explicit(self):
        report = self.kernel.audit()
        self.assertFalse(report["execution_enabled"])
        self.assertFalse(report["self_modification_enabled"])


if __name__ == "__main__":
    unittest.main()
