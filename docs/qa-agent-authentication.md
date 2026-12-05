# Knightfall QA Agent Authentication

## Purpose
This provides short-lived, revocable QA API sessions for **Osiris** and **verified Isis**. It does not share their Knightfall passwords and does not create a public email-verification bypass.

## Create a session
1. Sign in to Knightfall in a browser as Osiris or verified Isis.
2. Send an authenticated POST request to `https://api.ash-fall.com/api/admin/qa-sessions` with JSON:
   ```json
   {"label":"Isis QA GPT","expires_in_seconds":3600}
   ```
   The endpoint requires the normal `knightfall_session` secure browser cookie. TTL is clamped to 15 minutes through 4 hours.
3. Save the returned `access_token` immediately. It is shown once.
4. In the custom GPT editor, open **Configure → Actions → Authentication** and select **API Key**, **Bearer**. Paste the token into the authentication secret field. Do not put it in GPT instructions, knowledge files, or a chat message.
5. Import `knightfall-qa-agent.openapi.yaml` as the GPT Action schema. The Action sends the bearer token in the Authorization header automatically.

## Scope and safeguards
- The token is bound to the Osiris or Isis account that issued it.
- It can call only `/api/admin/qa-accounts` endpoints. It cannot call general Knightfall APIs, edit the site, access private vaults, or mint/revoke sessions.
- Every request rechecks that the owner account is active and still has the Osiris/Isis QA-management capability.
- Tokens expire automatically; default lifetime is one hour, maximum four hours.
- Osiris and Isis can each issue their own independent sessions. A session can be revoked by its owner.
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
