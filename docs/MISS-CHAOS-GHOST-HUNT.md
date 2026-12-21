# Miss Chaos Ghost Hunt: safe evidence workflow

Implemented December 9, 2026.

## Current implementation
- `backend/src/ghost-hunt-policy.mjs` defines the private Ghost Hunt capability contract.
- `GET /api/god/eye/tools/ghost-hunt` exposes that contract only after the existing Osiris owner gate succeeds.
- `POST /api/god/eye/tools/ghost-hunt/evidence-reference` accepts a bounded HTTPS source reference from a small allowlist of official government domains and normalizes its source type and timestamps.
- Both routes run inside the existing owner-only Eye of Chaos tool handler. Writes require same-site origin and JSON content type.
- Evidence references are **not persisted**. The route returns `stored:false` and a deterministic SHA-256 fingerprint over normalized source URL, host, source type, and timestamps. The exact-host allowlist includes the Iowa Courts Online, Iowa DPS, Iowa Legislature, Iowa Secretary of State, Iowa DCI criminal-history, Polk County Recorder, and Polk County public-record hosts linked in the Ghost Hunt source desk; arbitrary subdomains and lookalike suffixes remain rejected. Rechecking the same reference reproduces the fingerprint; changed metadata produces a different fingerprint. This is a tamper-evident comparison aid, not a digital signature, trusted timestamp, chain of custody, or proof that a source is authentic.
- Fingerprints are calculated in memory for the response only. No database table, browser storage, or server-side evidence ledger is created.
- No new D1 tables, polling, scheduled jobs, external notifications, or provider charges were introduced. Public-source discovery uses DuckDuckGo HTML search with a Bing RSS fallback when DuckDuckGo serves a challenge or an unparseable response. The bounded search phrase and selected scope are sent to the provider used for that request. Report text and evidence references are not sent.

## Explicit boundaries
- No covert personal-device tracking, phone/account geolocation, IP-based person locating, account access, biometric identification, bulk person search, or cross-platform identity correlation.
- A future agency/vendor location-feed connector is unavailable until a documented provider API and case-scoped authorization model are reviewed. This code does not independently obtain device location.
- No case-subject names, phone numbers, addresses, coordinates, narrative notes, credentials, or tokens are accepted by the evidence-reference validator.
- The endpoint is a provenance formatter, not a legal determination or a substitute for source verification.
- The owner-only navigation link and noindex source-reference page are implemented. The page shell itself is a static asset; every data request is still blocked by the Osiris API gate.
- Encrypted case persistence, retention controls, append-only ledger storage, trusted timestamping, and provider integration are not implemented yet. A SHA-256 metadata fingerprint is implemented, but it is not a substitute for those controls.

## Verification
Run:
`node --test backend/src/ghost-hunt-policy.test.mjs backend/src/ghost-hunt-route.test.mjs backend/src/ghost-hunt-report.test.mjs backend/src/ghost-hunt-search.test.mjs scripts/ghost-hunt-ui.test.mjs`

A passing local or CI test does not prove that the Cloudflare Worker has deployed the new revision.

## Report builder
- The Lord Vader-only Ghost Hunt page includes a client-side report builder for title, case/reference number, receiving agency/unit, preparer, date, executive summary, observations/chronology, and source references.
- Each source is added only after the existing official-domain and timestamp validator responds. The browser keeps report fields and source list in memory only; no report data is posted to the API, saved to local/session storage, or written to D1.
- The user can preview, print/save as PDF through the browser, or download a standalone HTML report. Nothing is emailed or transmitted to an agency.
- Public-source discovery accepts organization, business, public-agency, and public-project scopes. It returns up to eight unverified discovery leads; it does not fetch or authenticate the original publisher content. Search excerpts are retained only in the tab-local draft, explicitly labeled as unverified snippets, and HTML-escaped in the report.
- Reports now include an automatically generated chronology from supplied publication and observation timestamps. Publication dates are publisher-provided; observation timestamps record the preparer's review time. Neither is independently certified, and the report states this limitation.
- Generated reports escape user-entered text and label source status as unverified. They include limitations explaining that metadata hashes are not signatures, trusted timestamps, or certified chain of custody. The report is a user-prepared compilation, not an official agency record.
- Clear Draft removes the in-memory fields and source list from the page. Downloaded copies remain under the user's control.

## Public search safety and disclosure
- The search interface is intended for public organizations, businesses, agencies, and public projects. Do not submit private-person names, personal identifiers, case numbers, confidential material, or location requests. It is not a people-search or location service.
- DuckDuckGo receives only the bounded search phrase and selected scope. The user's report fields, observations, source references, and evidence metadata are not sent to the search provider.
- Search results are discovery leads only. Users must open the original publisher, check date and context, and independently corroborate any factual claim before including it in a report.
- Search requests are limited to 240 characters, use a 25-second timeout per provider request, and reject provider responses larger than 1 MB. If DuckDuckGo returns a challenge page, the Worker attempts the Bing RSS fallback; if that also fails, it returns an explicit error rather than presenting the challenge as an empty result. Search results are not persisted and no D1 writes are performed.
