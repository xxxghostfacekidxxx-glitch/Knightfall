# Miss Chaos Ghost Hunt: safe evidence workflow

Implemented December 9, 2026.

## Current implementation
- `backend/src/ghost-hunt-policy.mjs` defines the private Ghost Hunt capability contract.
- `GET /api/god/eye/tools/ghost-hunt` exposes that contract only after the existing Osiris owner gate succeeds.
- `POST /api/god/eye/tools/ghost-hunt/evidence-reference` accepts a bounded HTTPS source reference from a small allowlist of official government domains and normalizes its source type and timestamps.
- Both routes run inside the existing owner-only Eye of Chaos tool handler. Writes require same-site origin and JSON content type.
- Evidence references are **not persisted**. The route returns `stored:false`; it does not fetch the source, establish its truth, identify a person, establish a current location, or authorize an action.
- No new D1 tables, polling, scheduled jobs, third-party services, external notifications, or provider charges were introduced.

## Explicit boundaries
- No covert personal-device tracking, phone/account geolocation, IP-based person locating, account access, biometric identification, bulk person search, or cross-platform identity correlation.
- A future agency/vendor location-feed connector is unavailable until a documented provider API and case-scoped authorization model are reviewed. This code does not independently obtain device location.
- No case-subject names, phone numbers, addresses, coordinates, narrative notes, credentials, or tokens are accepted by the evidence-reference validator.
- The endpoint is a provenance formatter, not a legal determination or a substitute for source verification.
- The owner-only navigation link and noindex source-reference page are implemented. The page shell itself is a static asset; every data request is still blocked by the Osiris API gate.
- Encrypted case persistence, retention controls, evidence hashing, and provider integration are not implemented yet.

## Verification
Run:
`node --test backend/src/ghost-hunt-policy.test.mjs backend/src/ghost-hunt-route.test.mjs`

A passing local or CI test does not prove that the Cloudflare Worker has deployed the new revision.