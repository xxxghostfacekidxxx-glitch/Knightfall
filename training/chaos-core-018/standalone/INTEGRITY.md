# Offline integrity review

## Fixed in this release

- **Verified data is the data that runs.** The worker reads bounded snapshots of the report, tokenizer, and weights. The trusted hashes are checked against the bytes passed to the decoder, rather than hashing a file and opening the path again to load it. The loader rejects artifact symlinks, non-regular or oversized files, mismatched profiles or pins, incompatible tensor state, and non-finite parameters. PyTorch loads tensors with `weights_only=True`. These checks do not depend on Python assertions.
- **The gateway checks worker messages, not just labels.** The managed launcher creates a fresh key at each start. Requests and replies use message authentication with a per-request nonce. A replica must return a valid signed reply and the correct checkpoint identity before it can be used. The worker ports reject unsigned requests. The public contract of the local gateway does not change; manually launched experimental workers without the internal key are not equivalent to the managed stack.
- **Recovery still works with these checks active.** The real-weight drill rejected unsigned direct access and a damaged standby, served from the healthy reserve when the primary exited, recovered the primary after exit and after a deliberate freeze, and returned a local error when neither replica was available. No hosted model was used. See [the drill receipt](outage-evaluation.json).

## Boundaries that remain

This is a trusted single-machine offline architecture, **not** host-level redundancy or an authenticated Knightfall site deployment. The gateway and both workers share a computer, so a gateway or host failure still requires separate recovery. The watchdog only replaces workers started by the launcher. The internal key is not isolation from a compromised OS or an equally privileged local user, and does not authenticate callers to the gateway. Never expose these development ports publicly. The supplied trusted pins verify checkpoint bytes, not the provenance of a bundle acquired from an untrusted source. No model training or general chat quality change was made.

Follow the [release handoff](RELEASE.md) before attempting a site cutover.
