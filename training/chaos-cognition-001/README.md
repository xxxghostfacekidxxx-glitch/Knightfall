# Chaos Cognition 001

A first persistent cognition substrate for Miss Chaos. This is deliberately a
separate research layer from the Core 018/019 language-model checkpoints.

## What it implements

- Persistent observations with source and reliability metadata.
- Beliefs linked to explicit evidence IDs, with a transparent provisional /
  supported status and a confidence heuristic.
- Persistent goals with priorities and dependency checks.
- Action proposals gated by explicitly granted capabilities and a configurable
  risk ceiling.
- Separate confirmation for higher-risk proposals.
- Outcome recording so later orchestration can compare plans with results.
- A compact audit report exposing what is stored and whether execution or
  self-modification is enabled.

## What it does not claim

This is not a consciousness detector, a sentience implementation, a neural
network, or proof of independent subjective experience. Confidence is a
heuristic, not a probability calibrated against reality. Evidence sources may
be correlated. The module records action proposals and externally observed
outcomes; it does not execute tools, grant permissions, modify its own code,
or bypass human authorization.

## Run

From the repository root:

```sh
python -m unittest discover -s training/chaos-cognition-001 -p 'test_*.py' -v
```

Use it as a library:

```python
from cognition import CognitiveKernel

mind = CognitiveKernel("private-data/miss-chaos-mind.sqlite")
observation = mind.observe("A test completed successfully.", "ci:run-123", 0.95)
belief = mind.form_belief("The tested change passed CI.", [observation.id])
goal = mind.create_goal("Investigate the next failing evaluation", priority=0.9)
mind.activate_goal(goal.id)
proposal = mind.propose_action(
    goal.id, "Prepare a read-only evaluation report", "eval.read",
    risk=0.05, granted_capabilities={"eval.read"}
)
print(belief, proposal, mind.audit())
```

The caller owns the capability grant. Never pass a broad or implicit capability
set. Keep the database private when observations contain personal or sensitive
information. Use migrations and backup/restore tests before changing this schema.
