# Ghost Hunt public-source discovery

Ghost Hunt's public discovery endpoint is available only through the existing verified Osiris owner gate.

## Supported research scopes
- Organizations
- Businesses
- Public agencies
- Public projects and software documentation

The browser submits a bounded search phrase and scope to `POST /api/god/eye/tools/ghost-hunt/search`. The Worker performs a server-side DuckDuckGo HTML search and returns up to eight public result links, domains, and snippets. The search phrase and selected scope are sent to DuckDuckGo to retrieve results. They are not written to D1 by this feature. Do not submit case numbers, personal identifiers, or confidential details.

## Evidence handling
- Search results are discovery leads, not verified facts.
- Results are labeled `unverified` and `lead`.
- The operator must open the original publisher, review its date and context, and independently corroborate important claims.
- Added results enter the current browser-tab report draft only.
- The existing official-government reference validator remains separate and continues to fingerprint approved official-source metadata only.
- No report text, search results, or evidence records are persisted by this feature.

## Boundaries
This feature is not a private-person search engine. It does not support private-person dossier building, identity correlation, location searches, device tracking, private-account access, or bulk profile collection. Search output must not be treated as an identity match or proof of a claim.

## Operations
The search provider is a public HTML endpoint and does not require an API key or paid subscription. Provider markup or anti-bot controls can change; on an unavailable or unparseable response, the endpoint returns an error or an empty result set rather than inventing results. The feature uses the existing API Worker and existing Osiris access check; it adds no D1 tables or writes.
