# Core 018 release handoff: local complete, site cutover blocked

**Verified offline scope.** Exact arithmetic and list tools, explicit experimental local generation, pinned primary/standby startup, bounded worker restarts, and one loopback entry point. The extracted archive is the runnable handoff. The [outage receipt](outage-evaluation.json) records passing local checks and a real checkpoint drill: standby served while the primary was down, the launcher brought the primary back after both exit and a deliberate freeze, neither worker being available returned a local error, and a corrupt reserve was rejected. See the [launcher guide](README.md).

**Do not switch live chat to Core 018.** Read-only inspection of the running Knightfall API Worker on 2026-12-02 found the existing AI binding but no private service binding for this runtime. The local launcher's two processes share one host; it does not provide host-level resilience or owner authentication. The unchanged Core 018 neural diagnostic still scored 0/20 on general free answers. No production flag, network ingress, credentials, billing, or live chat routing was changed by this release.

The newer [integrity review](INTEGRITY.md) covers what the runtime verifies and the boundaries that still apply.

## Resume only when a site cutover is desired

1. Pick two permanent private hosts with separate storage and failure domains. Use the trusted checkpoint and tokenizer hashes in the outage receipt. Keep raw worker ports private; do not point the site straight at a loopback development port exposed over the internet.
2. Connect a separately authenticated, Lord Vader-only canary without changing regular chat. Confirm an authenticated owner can use exact tools and other roles cannot. Verify degraded mode, failover across hosts, dual outage with no hosted fallback for the canary, and recovery. Record the private binding and canary acceptance on Between the Flames #267, #268, #294 and #295; never put credentials on the board.
3. Keep general neural chat behind a separate release gate (#293). Before any general cutover, require a fresh, independently authored conversation benchmark and rehearsal of rollback to the prior known-good route. If the canary fails, disable its route and leave regular chat alone.

There is no unfinished copy or deployment action waiting on this local release. The next site step is choosing permanent private hosts; it can wait while work moves to another project.
