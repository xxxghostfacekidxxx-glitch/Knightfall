# Knightfall QA Agent Authentication

## Purpose
This provides short-lived, revocable QA API sessions for **Lord Vader** and **verified Inquisitor**. It does not share their Knightfall passwords and does not create a public email-verification bypass.

## Create and install a GPT session

**The setup order matters:** first Samantha installs the restricted GPT Action schema, then she creates a session, then she saves the token in the Action's private authentication settings. The GPT cannot edit its own Builder configuration.

1. In Samantha's GPT editor, open **Configure → Actions → Create new action**.
2. Import the canonical `docs/knightfall-qa-agent.openapi.yaml` schema from [the raw GitHub schema](https://raw.githubusercontent.com/xxxghostfacekidxxx-glitch/Knightfall/main/docs/knightfall-qa-agent.openapi.yaml). Confirm the server is `https://api.ash-fall.com`.
3. Open the Action's **Authentication** settings. Select **API Key** and **Bearer**. Leave the secret empty for now and save the Action.
4. Samantha signs in to Knightfall in a browser as **verified Inquisitor** (or Lord Vader for his own separate GPT session).
5. Open the [QA Account Command console](https://api.ash-fall.com/api/admin/qa-accounts/console). In **GPT Agent Sessions**, enter the label `Inquisitor — Samantha GPT`, choose 3600 seconds (one hour; maximum four hours), and select **Create GPT session**.
6. The console creates the session through the authenticated `POST /api/admin/qa-sessions` endpoint. That endpoint requires the normal `knightfall_session` secure browser cookie. The token is displayed once.
7. Copy the token once. Return to **Configure → Actions → Authentication** for the Knightfall QA Action and paste it into the private Bearer/API-key secret field. Save/update the GPT.
8. Verify by invoking `listQaAccounts` through the Action. Do not call any account mutation until the list request succeeds.

The raw session endpoint accepts JSON like `{"label":"Inquisitor — Samantha GPT","expires_in_seconds":3600}`; the console is the recommended interface because it handles the authenticated browser request and displays the one-time token. TTL is clamped to 15 minutes through four hours.

Never paste the token into a GPT prompt, instruction, knowledge file, task-board note, screenshot, source file or ordinary chat message. Never ask Samantha to send it to the GPT in chat.

## Scope and safeguards
- The token is bound to the Lord Vader or Inquisitor account that issued it.
- It can call only `/api/admin/qa-accounts` endpoints. It cannot call general Knightfall APIs, edit the site, access private vaults, or mint/revoke sessions.
- Every request rechecks that the owner account is active and still has the Lord Vader/Inquisitor QA-management capability.
- Tokens expire automatically; default lifetime is one hour, maximum four hours.
- Lord Vader and Inquisitor can each issue their own independent sessions. A session can be revoked by its owner.
- Tokens are stored in the existing Cloudflare SESSIONS KV namespace with TTL. Only token metadata is listed; the raw token is never returned again.
- QA fixture data remains in the dedicated QA D1 database.

## Manage sessions
- List the current owner's active session metadata: `GET /api/admin/qa-sessions`
- Revoke one of that owner's sessions: `DELETE /api/admin/qa-sessions/{session_id}`
- Both management operations require the normal browser cookie, not a bearer token.

## API endpoints
- `POST /api/admin/qa-sessions` creates a token.
- `GET /api/admin/qa-sessions` lists metadata.
- `DELETE /api/admin/qa-sessions/{session_id}` revokes a token.
- The Action schema in this folder exposes the restricted QA account operations.

**Never paste the bearer token into ChatGPT chat.** Configure it only in the GPT Action authentication secret field. Treat it like a password and revoke it immediately if exposed.
