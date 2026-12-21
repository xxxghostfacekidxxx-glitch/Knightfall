# Knightfall Cloudflare media and realtime integration

## Current architecture

- Cloudflare Images is reserved for public Creator Foundry artwork up to Cloudflare Images’ 10 MB upload limit. The API creates a one-time direct-upload URL, records the owner in D1, and verifies the image through the Images API before returning delivery variants.
- Private profile photos and message attachments remain in their existing R2 buckets (PROFILE_MEDIA and MESSAGE_ATTACHMENTS). Do not migrate them to public Images delivery without signed-delivery and privacy-preserving authorization.
- Cloudflare Stream uses the existing Knightfall Creator Broadcast live input for Lord Vader-controlled broadcasts and supports direct Creator Foundry video uploads up to 200 MB per basic browser upload. The Worker creates one-time upload URLs, records ownership in D1, and verifies encoding status before returning playback URLs. Its live publish key is returned only by the authenticated /api/creator/live endpoint for the Lord Vader account. Live-input recordings remain disabled.
- RealtimeKit powers Chaosphere conversation calls. Meeting creation and participant tokens are issued by the Worker only after checking current conversation membership. Recording, livestreaming and persistent meeting chat are disabled by default.
- Zaraz is in Preview mode with no third-party tools configured. public/zaraz-events.js only sends a small allowlist of events after explicit local opt-in on /analytics-preferences.html. Never send message bodies, account identifiers, usernames, emails, search text or uploaded filenames.
- Workers Observability / Log Explorer is enabled with query-string redaction and persistent logs. Three saved queries are registered in the Cloudflare account: Worker Event Volume, Error Search, and Messaging Diagnostics.

## Required Worker secrets

Set these as Worker secrets, never as plaintext vars, GitHub files, frontend code, issue comments or handoff notes.

For production Worker knightfall-api:

1. CLOUDFLARE_API_TOKEN — a narrowly scoped account token with Images Write, Realtime Admin, Stream Read, and Stream Write permissions. Scope it to the Knightfall Cloudflare account. The Worker uses it to create/verify Creator Foundry Images uploads, create/join/end RealtimeKit meetings, read the existing live input, and mint one-hour signed playback tokens. Do not use a broad Global API Key.
2. The public viewer is available at /live.html. Playback uses a signed token that expires after one hour and is refreshed automatically.\n\nNo separate Stream publish-key secret is needed. The Worker retrieves the existing live input's RTMPS publishing key from Cloudflare at request time and returns it only to the authenticated Lord Vader account. Public viewers receive short-lived signed playback URLs only, never the publish key.

The Worker already has non-secret configuration values in backend/wrangler.jsonc:
- CLOUDFLARE_ACCOUNT_ID
- REALTIMEKIT_APP_ID
- STREAM_LIVE_INPUT_ID
- STREAM_CUSTOMER_CODE

Add secrets through Cloudflare Dashboard → Workers & Pages → knightfall-api → Settings → Variables and Secrets → Add secret, or with Wrangler from the backend directory:

    npx wrangler secret put CLOUDFLARE_API_TOKEN

Do not paste the token into chat. No separate Stream publish-key secret is required. After setting it, deploy the Worker and verify /api/health, Creator Foundry image upload, and a two-account Chaosphere test call. The image upload feature also depends on the Images product having a non-zero account allowance; verify this in Images → Overview before testing a real upload.

## Routes

- GET /api/creator/images — lists the signed-in creator’s own image assets.\n- POST /api/creator/images/direct-upload — Creator Foundry access required; creates a one-time Images upload URL.
- POST /api/creator/images/:id/complete — verifies the upload belongs to the signed-in creator and confirms delivery variants.
- GET /api/creator/videos — lists the signed-in creator’s own video assets.\n- POST /api/creator/videos/direct-upload — Creator Foundry access required; creates a one-time Stream upload URL with a 15-minute duration reservation.
- GET /api/creator/videos/:id — checks ownership and returns the player URL after Stream finishes encoding.
- GET /api/chaosphere/realtime/conversations?conversation_id=... — checks conversation membership and reports the active room.
- POST /api/chaosphere/realtime/meetings — creates a non-recording room for a conversation member.
- POST /api/chaosphere/realtime/meetings/:id/join — issues a short-lived participant token only to current conversation members.
- POST /api/chaosphere/realtime/meetings/:id/end — room host or Lord Vader can end the room.
- GET /api/creator/live — Lord Vader-only Stream publishing configuration and signed preview URL.\n- GET /api/creator/live/playback — public one-hour signed playback URL; never returns publishing credentials.

## Deployment and verification

The new D1 migration is additive: 20261206_cloudflare_media_realtime.sql. Apply it through the repository's existing guarded migration workflow. Do not manually recreate these tables or skip the migration ledger.

Run:
    node --test backend/src/cloudflare-services.test.mjs

Then run the repository's Worker tests, migration checks, browser checks and production smoke workflow. A GitHub commit is not proof of deployment. Verify the deployed Worker version and test with two real authorized member accounts before announcing voice/video as live.
