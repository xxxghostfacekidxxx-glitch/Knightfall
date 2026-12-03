# Knightfall request efficiency: shared page startup
The first pass targeted API paths that showed up repeatedly in a 12-hour Worker telemetry sample: identity, badge notifications and presence. The sample includes automated checks; it is not a human traffic estimate or a latency benchmark.

- On a confirmed logged-out request, the site navigation now needs one identity request instead of three. It still retries a possibly propagating login and temporary errors. A request with no session cookie is distinguishable from one with a cookie but no currently readable account. No cookie or token value is returned, and responses are still private and noncacheable.
- The navigation and initial Inbox, Profile, and Miss Chaos views share a single in-memory identity promise in the current document. Protected API calls still authorize every request. Profile lookups share a fallback during a load attempt.
- The inbox uses the shared site presence heartbeat instead of running its own in parallel. The site still skips the heartbeat when hidden or offline and refreshes on resume subject to its existing limit.
- Sanctuary, Profile, Room, Trials and Character Lab point to one cache key per shared pet renderer/style asset, keyed off the file's SHA-256 prefix. The old renderer keys returned identical bytes. This change lets the same cached asset be reused when navigating between those surfaces. When any of the three shared assets changes, refresh all its HTML fingerprint parameters together.

The existing 75 percent background research guard was retained. Connectivity checks and local request-count tests do not establish real-device performance or post-release traffic reduction.
