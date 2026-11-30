# Order 100 evidence sampling and checkpoint diagnostics

Historical training evidence now selects recent distinct learner/program receipts and interleaves learner ranks before applying the 1,000-row read limit. Invalid JSON is filtered before extraction; receipts still undergo independent oracle validation. The learning cap, existing pause guard, and per-task promotion gate remain unchanged. The change does not guarantee stronger scores or introduce general neural training.

The checkpoint status now includes candidateTransfer separately from active transfer results, and contradictory abstention evidence is rejected. No new permissions, billing changes, autonomous code deployment, schema changes, or arcade fleet modifications.

Local SQLite verification (synthetic data): 1,200 receipts across 100 learners, plus a malformed receipt; the query returned 1,000 valid rows, 10 recent rows per learner. JavaScript regression tests added; production and CI results must be verified independently.
