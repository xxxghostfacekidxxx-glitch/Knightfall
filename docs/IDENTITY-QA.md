# Identity QA — The Black Key Syndicate

## Isolated test environment

All live role and ownership audits run against the dedicated QA Worker:

`https://knightfall-api-qa.knightfall-450.workers.dev`

That Worker binds the isolated `knightfall-qa-accounts` D1 database as `DB` and uses its own session namespace. The QA audit scripts hard-reject the production API hostname. The production API and production D1 data are not used by these audits.

## Five approved QA fixtures

The isolated QA database contains five role fixtures:

| Fixture | Internal role | Entitlement |
|---|---|---|
| Rogue Leader | Member | Free, 5 bot slots |
| Ghost Squadron | Member | Premium, 10 bot slots |
| Shadow Runner | Member | Digital Creator |
| Night Stalker | Moderator | Moderator |
| Shadow Command | Admin | Administrator |

These are QA-only identities, not public community accounts. No Osiris or Isis test account is created. The owner and partner retain their real identities and permissions; the tests verify that non-owner roles cannot cross protected boundaries.

## Account and credential handling

Only active Osiris or verified Isis can access **Admin Dashboard → QA Account Command**. The server enforces this permission; ordinary admins and moderators cannot manage QA accounts.

The console creates or resets QA fixture passwords and displays each password only once. Passwords are stored as hashes in the isolated QA database and cannot be recovered later. If a password is lost, reset that fixture in the QA console and update its GitHub Actions secret.

Store credentials only in repository **Settings → Secrets and variables → Actions**:

- `QA_ROGUE_LEADER_USERNAME` / `QA_ROGUE_LEADER_PASSWORD`
- `QA_GHOST_SQUADRON_USERNAME` / `QA_GHOST_SQUADRON_PASSWORD`
- `QA_SHADOW_RUNNER_USERNAME` / `QA_SHADOW_RUNNER_PASSWORD`
- `QA_NIGHT_STALKER_USERNAME` / `QA_NIGHT_STALKER_PASSWORD`
- `QA_SHADOW_COMMAND_USERNAME` / `QA_SHADOW_COMMAND_PASSWORD`

The live identity workflow and authorization audit use all five fixtures. The ownership audit uses Rogue Leader, Night Stalker, and Shadow Command. Never put passwords or bearer tokens in chat, commits, issues, workflow output, or this document.

## What each audit does

- **Null Saint / capability matrix:** offline unit tests for role capabilities, QA account isolation, and access-control rules.
- **Vesper Vile / browser visibility:** mobile and desktop browser checks using simulated identities.
- **Deadbolt.exe / live authentication:** logs in to all five isolated fixtures, checks server-reported roles and capabilities, verifies read-only protected routes, then logs out and confirms session invalidation.
- **Ownership audit:** creates temporary forum and private-journal fixtures in the QA database, verifies account isolation, then soft-deletes and permanently purges only those QA fixtures.
- **Authorization audit:** checks admin and moderator endpoint boundaries in the QA Worker. The full message archive endpoints `/api/admin/messages` and `/api/admin/conversations` must deny all five non-owner fixtures. The audit does not create an Osiris or Isis identity.

The ownership audit intentionally performs temporary writes, but only in the isolated QA database. It must never be pointed at `https://api.ash-fall.com` or any production host.

## Run policy

Identity QA's authenticated job runs on manual dispatch and its scheduled check. The ownership and authorization workflows run their role checks against the QA Worker when their configured QA credentials are present. Missing credentials mean the live test did not run; a skipped or missing live test is never a pass.

No production D1 migration, production fixture, production account, production permission change, or production deployment is part of this QA workflow.
