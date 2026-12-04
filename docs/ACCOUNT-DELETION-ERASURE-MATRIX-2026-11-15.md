# Account erasure implementation and acceptance matrix

**Snapshot:** November 15, 2026. **Evidence:** read-only aggregate/schema queries against production Cloudflare D1 `knightfall-forum`; source inspection of account deletion request endpoints, public assistance page, and Android release notes. No member data or deletion actions were accessed or changed.

## Release status: NOT COMPLETE

The authenticated account settings page allows a password-confirmed deletion **request**. A public `/account-deletion.html` page allows users without access to their account to request *assistance*; this is not identity verification. Staff can review pending requests, but a request status is **not proof** of erasing account data. A fully verified cross-store data erasure flow is still an Android/Google Play release blocker. Do not flip any "completed" UI status merely because a request was received.

A fresh read-only DDL scan on December 4 found **108 candidate tables** with common user/owner/sender/recipient/actor/creator fields. The candidate list and table-level FK indicators are recorded in `docs/ACCOUNT-DELETION-PRODUCTION-INVENTORY-2026-12-04.md`; it is intentionally labeled heuristic and is not safe to drive deletion by itself.

The production database query found **159 non-internal tables**. A column-declaration-aware DDL scan identified **115 candidate tables** containing common user/owner/sender/recipient/actor/creator/reviewer/moderator/learner/mentor/uploader fields, spanning **127 candidate columns**. The per-column report maps **116 declared foreign-key relationships** and flags **11 columns without a direct FK declaration**. This remains a heuristic inventory, not a complete relationship graph: indirect links, JSON-embedded identifiers, application-level ownership, Durable Objects, R2/KV and external processors still require review.

**Deletion request queue at review:** 0 records. This does not include separate public privacy-assistance requests held in KV.

## Implementation progress · December 4, 2026

The account-deletion request's staff transition to `in_progress` now locks the target account by changing only an active account to `deletion_pending`, revokes all KV sessions across paginated listings, removes push subscriptions, and revokes per-account AI handoff bridge keys. The operation is idempotent and retryable: if a storage step fails, the request remains in progress and the account remains locked; staff can retry. Rejecting an in-progress request restores only an account still marked `deletion_pending`, never an independently suspended account. Regression tests cover successful revocation, partial D1 failure, retry safety, and conditional restoration.

This is **access revocation only**, not data erasure. The current production schema inventory has no dedicated OAuth account-link table; the AI bridge keys are separate credentials and are now revoked. The current Worker source has no OAuth sign-in/link callback, and production D1 has no OAuth account-link table. If provider linking is introduced later, add provider-token revocation to this flow before release. D1 content deletion/anonymization, R2/KV content inventory, legal retention, resumable erasure checkpoints, staging isolation tests and Android acceptance remain open. The release status remains **NOT COMPLETE**.

## Current production Worker storage bindings · December 4, 2026

Verified against `backend/wrangler.jsonc` and the deployed Worker source:

| Binding | Current use | Erasure implication |
|---|---|---|
| D1 `DB` | Knightfall relational data | Inventory all direct and indirect user-linked rows; preserve legally required transaction/moderation records only under an approved retention policy |
| KV `SESSIONS` | `session:` records | Fully paginated session revocation is now implemented during deletion processing |
| R2 `PROFILE_MEDIA` | Member profile/gallery photo objects | Resolve keys from `profile_photos.object_key`; delete original and any generated variants after retention review |
| R2 `MESSAGE_ATTACHMENTS` | Private conversation attachments | Resolve keys from `message_attachments.object_key`; abandoned pending uploads are now leased and cleaned after 7 days (migration 0220); attached message records still follow the message/content retention policy and conversation membership implications |
| R2 `PUBLIC_ASSETS` | Public game/art assets | `public_asset_releases` records uploader and object key; do not blindly delete shared licensed/public game assets without ownership and continuity review |
| R2 `CREATOR_MEDIA` | Private Miss Chaos artwork originals | `chaos_artwork_archive` stores owner and object metadata; originals use `miss-chaos-originals/{owner_id}/{id}`. This is not a public creator-publishing pipeline. Account erasure must resolve and delete the owner's objects and D1 metadata under the approved retention policy |
| R2 `VAULT` | Osiris-only private admin vault | Owner-only data, not member-owned media; do not erase as part of a member request |
| Durable Object `MESSAGE_LIVE` | Live message sockets/presence | Ephemeral connection state; ensure deleted users cannot reconnect after status lock and allow stale room membership to expire |
| Durable Object `IMP_INFERNO_ROOMS` | Live game rooms | Inspect participant IDs and room retention; clear or expire deleted accounts from active rooms |
| Workers AI `AI` | Model inference binding | Not a member-data store by itself; inspect prompt/diagnostic persistence separately |

The current API Worker config binds only `SESSIONS` as KV; no `MEMORY` KV namespace is bound in this Worker. Miss Chaos memory is represented in D1 tables such as `chaos_memories` and `personal_bot_memory`. Other Workers and connected providers must be inventoried separately before a global erasure claim.

## Explicit table review before writing a deletion executor

| Table | Reason for focused review | Proposed handling, pending policy/legal review |
|---|---|---|
| `account_deletion_requests` | Uses `user_id` with `ON DELETE SET NULL`; stores username/email snapshots | Keep only the minimal justified operational confirmation record for an explicit documented retention period; remove unnecessary identifiers after verification |
| `god_bot_accounts` | Links bot identity to user without a literal cascade | Reject deletion of protected service/system identities unless a separate secure migration plan exists |
| `member_shop_fulfillments` | Links owner and purchase history without literal cascade | Review legal tax/refund/accounting retention, anonymize associated customer identity where possible; never silently drop financial obligations |
| `personal_bot_chat_messages` | Contains `user_id`, no literal cascade | Remove private chat content and related bot history; verify there are no orphan bot messages |
| `personal_bot_memory` | Contains `owner_id`, no literal cascade | Remove private bot memories and retained prompts alongside bot configuration |
| `profile_layouts` | Contains `user_id`, no literal cascade | Remove stored layout and profile customizations |
| `threads` | Contains `user_id`, no literal cascade | Decide delete versus public-content anonymization consistently with published policy, moderation needs and member expectations |

## Other coverage, not exhausted by D1

- Identity: email, password hashes, sessions and refresh tokens, verification/reset tokens, OAuth account links, banned/deleted account remnants, admin role references
- Communication: conversation membership, direct/group messages, reactions, notifications, memo mail, push subscriptions and retry receipts
- Private creative data: Die-ary, moon journal, shadow-work data, astrology birth-chart details, personal bots, prompts, Miss Chaos conversations and memories
- Public identity/content: profile data, uploads, albums, friendships, social and forum posts, dating profiles and likes, creator assets and submitted content
- Gameplay and entitlements: saves, high scores, Cinders balances, pets, owned avatars, unlocked cosmetics, purchases and gift/transaction histories
- Infrastructure outside D1: Cloudflare KV namespaces (including SESSIONS and AI memory), R2 media/image objects and variants, third-party processors/fulfillment providers, backups and diagnostic logs

## Safe implementation sequence

1. **Build a production-schema inventory and legal retention classification.** Map all foreign keys, non-FK user IDs, indirect parent relationships, KV/R2 object-key patterns and external data processors. Document what is deleted, anonymized, or retained and for how long.
2. **Prove ownership and protect special identities.** Use a recent authenticated password challenge or verified alternative for OAuth-only accounts. Never accept a client-supplied victim user ID. Do not permit a GOD/system or another member's account to be deleted through an ordinary member endpoint.
3. **Complete the durable, resumable erasure state machine.** The first access-revocation checkpoint is implemented: deletion processing locks the account, revokes sessions, removes push endpoints and revokes AI bridge keys. Add idempotent checkpoints for D1 content deletion/anonymization, remaining KV/R2 objects and external processors. Handle retries and partial provider failures without falsely claiming success.
4. **Test deletion and preservation rules in staging.** Create isolated accounts and content across every supported module. Test private data erasure, public-content policy, intact unrelated accounts, financial retention, role boundaries, concurrent updates, pending-request cancellation, and resuming failed jobs.
5. **Expose truthful progress and completion proof.** Staff may mark a request completed only after evidence confirms all required stores have been processed. Show honest pending/error states. Record minimal operational audit data without copying deleted content into logs.
6. **Publish accurate policy and verify.** Update privacy/account-deletion disclosures and Play Data safety forms, test the public external request page, real Android flow, help-queue operations and backup retention rules. Only then consider the Play release blocker cleared.

## Verification gate

- [ ] Complete table-by-table D1 erasure/retention map, including unowned orphan content
- [ ] KV/R2 object scans and delete/anonymize handlers, plus backup policy
- [x] Current Worker session and push invalidation; AI bridge keys revoked. No OAuth provider-link table or callback exists in the current implementation; re-evaluate if provider linking is introduced.
- [ ] Legal retention decisions for commerce, moderation and payment disputes
- [ ] Idempotent, resumable deletion executor with error-safe evidence
- [ ] Staging tests proving cross-account isolation and end-to-end erasure
- [ ] Public policy, external deletion-request flow and Play disclosures match code
- [ ] Physical Android account deletion acceptance

**Never test erasure on a real member's live account. Never treat a ticket status update as data erasure.**
