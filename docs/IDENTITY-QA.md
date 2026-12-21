# Identity QA — The Black Key Syndicate

## Isolated test environment

All live role and ownership audits run against the dedicated QA Worker:

`https://knightfall-api-qa.knightfall-450.workers.dev`

The Worker binds the isolated `knightfall-qa-accounts` D1 database as `DB` and uses its own session namespace. Audit scripts hard-reject any non-QA API host. The production API and production D1 data are not used by the live audits.

## Five approved QA fixtures

The isolated QA database contains five role fixtures:

| Fixture | Internal role | Entitlement |
|---|---|---|
| Rogue Leader | Member | Free, 5 bot slots |
| Ghost Squadron | Member | Premium, 10 bot slots |
| Shadow Runner | Member | Digital Creator |
| Night Stalker | Moderator | Moderator |
| Shadow Command | Admin | Administrator |

These are QA-only identities, not public community accounts. No Lord Vader or Inquisitor test account is created. The owner and partner retain their real identities and permissions.

## Passwordless CI authentication

The authorization, ownership and scheduled identity audits no longer require ten static GitHub Actions username/password secrets.

1. The authorized GitHub Actions job requests a short-lived OIDC identity token from GitHub with audience `knightfall-qa-audit`.
2. The QA Worker validates the token signature against GitHub's published signing keys.
3. The Worker enforces an exact trust policy: repository `xxxghostfacekidxxx-glitch/Knightfall`, stable GitHub repository ID `1301740258`, owner ID `252952996`, the exact legacy or immutable `sub` claim for `refs/heads/main`, and only the named authorization, ownership or identity workflow files. Pull-request workflows, renamed/recreated repositories, other owners and other branches are rejected.
4. The Worker checks that all five fixture records exist, are active, and still have their approved roles.
5. It issues five ordinary QA session cookies with a ten-minute expiry. The session values are returned only to the authenticated CI job and are never written to logs or artifacts.
6. Session records expire automatically in the isolated QA session namespace. The existing QA accounts are not reset and their passwords are not needed by CI.
7. The ownership workflow has a second OIDC-only cleanup route. It can permanently remove only soft-deleted audit fixtures with the exact test labels, owned by the Rogue Leader fixture; it cannot purge arbitrary member content or use the GOD trash API. The route exists only in the isolated QA Worker.

Only the isolated QA Worker accepts this broker route. The route returns 404 outside `QA_ENVIRONMENT=true`. OIDC signing keys are fetched from GitHub and cached briefly; an unavailable key service fails closed.

The audits run after a successful QA Worker deployment, avoiding a race where tests could target code that has not yet reached QA.

## GPT agent sessions and account management

The separate **Admin Dashboard → QA Account Command** remains restricted server-side to active Lord Vader or verified Inquisitor. It can list, provision, suspend, reactivate or reset the five QA fixtures through the dedicated QA database. Its existing GPT agent sessions are short-lived, scoped to `qa:accounts`, and are separate from GitHub Actions OIDC sessions.

A GPT agent session is not a production administrator session and cannot access the Lord Vader message archive. The GitHub OIDC broker does not create or share GPT bearer tokens. Never paste bearer tokens or passwords into chat, commits, issues, workflow output, or this document.

## What each audit does

- **Null Saint / capability matrix:** offline tests for role capabilities, QA account isolation and access-control rules.
- **Vesper Vile / browser visibility:** mobile and desktop browser checks using simulated identities.
- **Deadbolt.exe / live authentication:** uses ephemeral OIDC-issued fixture sessions to check the five actual QA roles, their server-reported capabilities, protected read-only routes and session invalidation.
- **Ownership audit:** creates a temporary forum category/thread and private-journal fixture, verifies account isolation, then soft-deletes and permanently purges only those specifically labeled QA fixtures through the OIDC-only cleanup route.
- **Authorization audit:** checks admin and moderator endpoint boundaries. The full message archive endpoints `/api/admin/messages` and `/api/admin/conversations` must deny all five non-owner fixtures.

The ownership audit intentionally performs temporary writes, but only in the isolated QA database. It must never be pointed at `https://api.ash-fall.com` or any production host.

## Run policy

- Authenticated authorization and ownership audits run after successful QA Worker deployments, on manual dispatch, and on their scheduled checks.
- Identity QA's live authentication job runs on manual dispatch and its scheduled check. Its capability and browser jobs run independently.
- A missing OIDC token, rejected workflow identity, unavailable fixture, or unavailable QA session store is a failure. A skipped live test is never a pass.
- OIDC permissions are scoped to the individual authenticated CI job, not granted to unrelated workflow jobs.
- The OIDC trust policy must be reviewed whenever repository names, branches or workflow paths change.

No production D1 migration, production fixture, production account, production permission change, or production deployment is part of this QA design.


## Instructions for collaborating GPT agents

- Do not ask Ronnie to reset QA passwords or copy fixture credentials. The standard live audits do not use passwords or GitHub Actions secrets.
- For code changes affecting the Worker, push the change to `main` through the repository's authorized GitHub integration. The isolated QA deployment runs its preflight tests, then the authorization and ownership audits run after a successful QA deployment.
- For changes limited to an audit script or its workflow, the corresponding audit runs from the main-branch push trigger.
- Read the resulting GitHub Actions run and job conclusion. A queued, skipped, cancelled or failed run is not a pass.
- Keep the five approved fixture names and roles stable. If a fixture is missing, inactive or has a role mismatch, the OIDC broker fails closed. Do not create duplicate accounts.
- The OIDC sessions exist only for the CI job and expire after ten minutes. They are not credentials to copy into another GPT or chat.
- The separate owner/partner GPT agent session is only for the restricted QA Account Command API. It is not required for the automated role matrix and does not grant access to the Lord Vader archive or production data.
- Never change the OIDC allowlist to trust a fork, pull-request workflow, feature branch, unrelated repository or arbitrary workflow file. Any trust-policy change requires an explicit security review.
