# Production D1 user-linked column inventory

**Snapshot:** 2026-12-04  
**Database:** `knightfall-forum` (production D1)  
**Total non-internal tables scanned:** 159  
**Candidate tables:** 115  
**Candidate columns:** 127  
**Candidate columns with a declared foreign key:** 116  
**Candidate columns without a direct declared foreign key:** 11

Read-only extraction from `sqlite_master.sql`; no member rows, IDs, emails, messages, or content were queried. Candidate columns are derived from actual column declarations and table-level foreign-key clauses, not from referenced target column names.

| Table | Candidate field | Declared type | Declared FK target | ON DELETE behavior |
|---|---|---|---|---|
| `users` | `id` | `INTEGER` | Root account primary key | Not applicable |
| `account_deletion_requests` | `processed_by` | `INTEGER` | `users` | SET NULL |
| `account_deletion_requests` | `user_id` | `INTEGER` | `users` | SET NULL |
| `adult_access_verifications` | `user_id` | `INTEGER` | `users` | CASCADE |
| `ai_handoff_bridge_keys` | `user_id` | `INTEGER` | `users` | CASCADE |
| `ai_handoff_events` | `actor_id` | `INTEGER` | `users` | RESTRICT |
| `ai_handoff_notes` | `author_id` | `INTEGER` | `users` | RESTRICT |
| `ai_handoff_partner` | `invited_by` | `INTEGER` | `users` | RESTRICT |
| `ai_handoff_partner` | `user_id` | `INTEGER` | `users` | CASCADE |
| `ai_handoff_tasks` | `created_by` | `INTEGER` | `users` | SET NULL |
| `ai_handoff_tasks` | `updated_by` | `INTEGER` | `users` | SET NULL |
| `arcade_chaos_card_matches` | `created_by` | `INTEGER` | `users` | CASCADE |
| `arcade_deck_cinder_purchases` | `user_id` | `INTEGER` | `users` | CASCADE |
| `arcade_deck_entitlements` | `user_id` | `INTEGER` | `users` | CASCADE |
| `arcade_deck_events` | `user_id` | `INTEGER` | `users` | CASCADE |
| `arcade_deck_paid_entitlements` | `user_id` | `INTEGER` | `users` | CASCADE |
| `arcade_deck_profiles` | `user_id` | `INTEGER` | `users` | CASCADE |
| `arcade_high_scores` | `user_id` | `INTEGER` | `users` | CASCADE |
| `arcade_saves` | `user_id` | `INTEGER` | `users` | CASCADE |
| `arcade_turn_matches` | `created_by` | `INTEGER` | `users` | CASCADE |
| `audit_logs` | `actor_id` | `INTEGER` | `users` | NO ACTION |
| `avatar_relaunch_compensation` | `user_id` | `INTEGER` | `users` | CASCADE |
| `chaos_artwork_archive` | `owner_id` | `INTEGER` | No direct FK declared | Review indirect/orphan relationship |
| `chaos_conversations` | `user_id` | `INTEGER` | `users` | CASCADE |
| `chaos_dev_review_events` | `actor_id` | `INTEGER` | No direct FK declared | Review indirect/orphan relationship |
| `chaos_dev_reviews` | `author_id` | `INTEGER` | No direct FK declared | Review indirect/orphan relationship |
| `chaos_dev_reviews` | `reviewer_id` | `INTEGER` | No direct FK declared | Review indirect/orphan relationship |
| `chaos_forge_artifacts` | `owner_id` | `INTEGER` | No direct FK declared | Review indirect/orphan relationship |
| `chaos_image_usage` | `owner_id` | `INTEGER` | No direct FK declared | Review indirect/orphan relationship |
| `chaos_knowledge_candidates` | `reviewed_by` | `TEXT` | No direct FK declared | Review indirect/orphan relationship |
| `chaos_knowledge_tools` | `reviewed_by` | `TEXT` | No direct FK declared | Review indirect/orphan relationship |
| `chaos_memories` | `user_id` | `INTEGER` | `users` | CASCADE |
| `chaos_messages` | `user_id` | `INTEGER` | `users` | CASCADE |
| `cinderwild_world_players` | `user_id` | `INTEGER` | `users` | CASCADE |
| `cinderwild_world_quests` | `user_id` | `INTEGER` | `users` | CASCADE |
| `conversation_members` | `user_id` | `INTEGER` | `users` | CASCADE |
| `conversations` | `created_by` | `INTEGER` | `users` | SET NULL |
| `creator_posts` | `creator_id` | `INTEGER` | `users` | CASCADE |
| `creator_profiles` | `user_id` | `INTEGER` | `users` | CASCADE |
| `creator_subscriptions` | `creator_id` | `INTEGER` | `users` | CASCADE |
| `creator_subscriptions` | `subscriber_id` | `INTEGER` | `users` | CASCADE |
| `dating_likes` | `from_user_id` | `INTEGER` | `users` | CASCADE |
| `dating_likes` | `to_user_id` | `INTEGER` | `users` | CASCADE |
| `dating_profiles` | `user_id` | `INTEGER` | `users` | CASCADE |
| `die_ary_entries` | `user_id` | `INTEGER` | `users` | CASCADE |
| `eye_chaos_controls` | `updated_by` | `INTEGER` | `users` | SET NULL |
| `eye_chaos_drafts` | `approved_by` | `INTEGER` | `users` | SET NULL |
| `eye_chaos_events` | `actor_id` | `INTEGER` | `users` | RESTRICT |
| `eye_chaos_missions` | `created_by` | `INTEGER` | `users` | RESTRICT |
| `follows` | `follower_id` | `INTEGER` | `users` | CASCADE |
| `follows` | `following_id` | `INTEGER` | `users` | CASCADE |
| `force_academy_enrollments` | `user_id` | `INTEGER` | `users` | CASCADE |
| `force_academy_exams` | `reviewer_id` | `INTEGER` | `users` | SET NULL |
| `force_academy_exams` | `user_id` | `INTEGER` | `force_academy_enrollments` | CASCADE |
| `force_academy_journal` | `user_id` | `INTEGER` | `force_academy_enrollments` | CASCADE |
| `force_academy_mentorship` | `learner_id` | `INTEGER` | `force_academy_enrollments` | CASCADE |
| `force_academy_mentorship` | `mentor_id` | `INTEGER` | `force_academy_enrollments` | CASCADE |
| `force_academy_progress` | `user_id` | `INTEGER` | `force_academy_enrollments` | CASCADE |
| `force_mentor_directory` | `user_id` | `INTEGER` | `force_academy_enrollments` | CASCADE |
| `friend_requests` | `requester_id` | `INTEGER` | `users` | CASCADE |
| `god_bot_accounts` | `user_id` | `INTEGER` | `users` | NO ACTION |
| `mascot_acquisitions` | `user_id` | `INTEGER` | `users` | CASCADE |
| `mascot_equipment` | `user_id` | `INTEGER` | `users` | CASCADE |
| `mascot_habitats` | `user_id` | `INTEGER` | `users` | CASCADE |
| `mascot_item_purchases` | `user_id` | `INTEGER` | `users` | CASCADE |
| `mascot_passport_claims` | `user_id` | `INTEGER` | `users` | CASCADE |
| `mascot_pets` | `user_id` | `INTEGER` | `users` | CASCADE |
| `mascot_profile_honors` | `user_id` | `INTEGER` | `users` | CASCADE |
| `mascot_quest_claims` | `user_id` | `INTEGER` | `users` | CASCADE |
| `mascot_quest_runs` | `user_id` | `INTEGER` | `users` | CASCADE |
| `mascot_rescue_eggs` | `user_id` | `INTEGER` | `users` | CASCADE |
| `mascot_room_furniture_inventory` | `user_id` | `INTEGER` | `users` | CASCADE |
| `mascot_room_furniture_placements` | `user_id` | `INTEGER` | `users` | CASCADE |
| `mascot_room_furniture_purchases` | `user_id` | `INTEGER` | `users` | CASCADE |
| `mascot_room_layouts` | `user_id` | `INTEGER` | `users` | CASCADE |
| `mascot_shell_fragments` | `user_id` | `INTEGER` | `users` | CASCADE |
| `mascot_wardrobe` | `user_id` | `INTEGER` | `users` | CASCADE |
| `media_albums` | `owner_id` | `INTEGER` | `users` | CASCADE |
| `media_photo_favorites` | `user_id` | `INTEGER` | `users` | CASCADE |
| `member_bot_creator_privileges` | `user_id` | `INTEGER` | `users` | CASCADE |
| `member_memo_mail` | `recipient_id` | `INTEGER` | `users` | CASCADE |
| `member_memo_mail` | `sender_id` | `INTEGER` | `users` | CASCADE |
| `member_memos` | `user_id` | `INTEGER` | `users` | CASCADE |
| `member_premium_memberships` | `user_id` | `INTEGER` | `users` | CASCADE |
| `member_profile_links` | `user_id` | `INTEGER` | `users` | CASCADE |
| `member_shop_entitlements` | `user_id` | `INTEGER` | `users` | CASCADE |
| `member_shop_fulfillments` | `user_id` | `INTEGER` | `users` | NO ACTION |
| `member_shop_orders` | `user_id` | `INTEGER` | `users` | CASCADE |
| `message_attachments` | `uploader_id` | `INTEGER` | `users` | CASCADE |
| `message_reactions` | `user_id` | `INTEGER` | `users` | CASCADE |
| `message_reports` | `reporter_id` | `INTEGER` | `users` | CASCADE |
| `messages` | `sender_id` | `INTEGER` | `users` | NO ACTION |
| `moon_journal` | `user_id` | `INTEGER` | `users` | CASCADE |
| `notification_preferences` | `user_id` | `INTEGER` | `users` | CASCADE |
| `notifications` | `actor_id` | `INTEGER` | `users` | SET NULL |
| `notifications` | `user_id` | `INTEGER` | `users` | CASCADE |
| `personal_avatar_entitlements` | `user_id` | `INTEGER` | `users` | CASCADE |
| `personal_avatar_slot_purchases` | `user_id` | `INTEGER` | `users` | CASCADE |
| `personal_avatars` | `user_id` | `INTEGER` | `users` | CASCADE |
| `personal_bot_chat_messages` | `user_id` | `INTEGER` | No direct FK declared | Review indirect/orphan relationship |
| `personal_bot_memory` | `owner_id` | `INTEGER` | No direct FK declared | Review indirect/orphan relationship |
| `personal_bots` | `owner_id` | `INTEGER` | `users` | CASCADE |
| `posts` | `user_id` | `INTEGER` | `users` | NO ACTION |
| `profile_birth_charts` | `user_id` | `INTEGER` | `users` | CASCADE |
| `profile_featured_creations` | `user_id` | `INTEGER` | `users` | CASCADE |
| `profile_layouts` | `user_id` | `INTEGER` | No direct FK declared | Review indirect/orphan relationship |
| `profile_photos` | `user_id` | `INTEGER` | `users` | CASCADE |
| `profile_wall_comments` | `user_id` | `INTEGER` | `users` | CASCADE |
| `profile_wall_reactions` | `user_id` | `INTEGER` | `users` | CASCADE |
| `push_subscriptions` | `user_id` | `INTEGER` | `users` | CASCADE |
| `reports` | `moderator_id` | `INTEGER` | `users` | NO ACTION |
| `reports` | `reporter_id` | `INTEGER` | `users` | NO ACTION |
| `safety_reports` | `reporter_id` | `INTEGER` | `users` | CASCADE |
| `shadow_journal` | `user_id` | `INTEGER` | `users` | CASCADE |
| `shops` | `owner_id` | `INTEGER` | `users` | CASCADE |
| `site_activity_posts` | `user_id` | `INTEGER` | `users` | CASCADE |
| `site_settings` | `updated_by` | `INTEGER` | `users` | NO ACTION |
| `social_activity` | `user_id` | `INTEGER` | `users` | CASCADE |
| `social_bookmarks` | `user_id` | `INTEGER` | `users` | CASCADE |
| `social_group_members` | `user_id` | `INTEGER` | `users` | CASCADE |
| `social_groups` | `owner_id` | `INTEGER` | `users` | CASCADE |
| `spiritual_academy_enrollments` | `user_id` | `INTEGER` | `users` | CASCADE |
| `spiritual_academy_journals` | `user_id` | `INTEGER` | `spiritual_academy_enrollments` | CASCADE |
| `spiritual_academy_progress` | `user_id` | `INTEGER` | `spiritual_academy_enrollments` | CASCADE |
| `stripe_member_customers` | `user_id` | `INTEGER` | `users` | CASCADE |
| `threads` | `user_id` | `INTEGER` | `users` | NO ACTION |
| `user_wallets` | `user_id` | `INTEGER` | `users` | CASCADE |
| `wallet_ledger` | `user_id` | `INTEGER` | `users` | CASCADE |
## Focused review of no-direct-FK columns

| Table.field | Source/schema finding | Erasure classification to resolve |
|---|---|---|
| `chaos_artwork_archive.owner_id` | Private originals live in R2 `CREATOR_MEDIA` at `miss-chaos-originals/{owner_id}/{id}`; D1 metadata stores recipe, hash and filename. | Delete the owner's R2 originals and D1 metadata after policy approval; handle rows already in `deleting` idempotently. |
| `chaos_dev_review_events.actor_id` | Append-only approval/rejection audit events reference `chaos_dev_reviews`, not `users`. | Decide minimum audit retention and actor anonymization; preserve decision integrity under an approved policy. |
| `chaos_dev_reviews.author_id` | Private code proposal author; stores original/candidate source and review metadata, without a user FK. | Decide whether to delete proposal content or retain a minimal anonymized audit record. |
| `chaos_dev_reviews.reviewer_id` | Approving/rejecting reviewer user ID; no user FK. | Retain only the minimum review audit required, or anonymize reviewer identity under approved policy. |
| `chaos_forge_artifacts.owner_id` | Temporary compiled artifacts are stored as bounded base64 in D1 with `expires_at`; per-owner cleanup removes expired rows. | Delete all remaining artifacts for the owner during erasure, regardless of expiry. |
| `chaos_image_usage.owner_id` | Per-day hosted image inference attempt counters; not image content. | Delete usage counters with account data; retain only aggregate metrics if truly anonymized. |
| `chaos_knowledge_candidates.reviewed_by` | TEXT reviewer label, not a numeric user FK; actual value semantics must be confirmed from write paths. | Do not treat as a user ID until source/data semantics are proven; retain or anonymize as audit metadata. |
| `chaos_knowledge_tools.reviewed_by` | TEXT reviewer label, not a numeric user FK; actual value semantics must be confirmed from write paths. | Do not treat as a user ID until source/data semantics are proven; retain or anonymize as audit metadata. |
| `personal_bot_chat_messages.user_id` | Private user/assistant chat content, with bot ID and soft-delete timestamp; no user FK. | Delete user-owned chat content and confirm associated bot history is also cleared. |
| `personal_bot_memory.owner_id` | Private notes keyed by bot ID and owner; no user FK. | Delete owner memory and associated personal bot configuration/content. |
| `profile_layouts.user_id` | Profile layout JSON; no user FK. | Delete the profile layout row with the rest of the user's profile data. |

Composite mentorship keys in `force_academy_mentorship` are mapped directly to `force_academy_enrollments(user_id,path)` with `ON DELETE CASCADE`; deleting the relevant enrollment rows should remove both learner and mentor links.

## Read-only row-count preview

A preview CLI now uses the checked-in candidate allowlist and emits only row counts by table/field. It excludes TEXT reviewer labels until their semantics are confirmed.

```bash
node scripts/account-deletion-preview.mjs --user-id 123 --database knightfall-forum
node scripts/account-deletion-preview.mjs --user-id 123 --database knightfall-forum --remote
```

The second command requires `CLOUDFLARE_API_TOKEN` and explicitly runs against remote D1. Use a synthetic staging account for acceptance. The command builds only `SELECT COUNT(*)` statements; it never reads row content or performs deletion. It is a dry-run aid, not a complete erasure preview, because non-numeric reviewer labels, indirect links, R2/KV/DO and external providers remain separately reviewed.

## Interpretation and safety

- A direct FK is not proof that the relationship is safe to cascade; public posts, creator assets, financial records, moderation evidence and shared game assets may require anonymization or retention.
- A field without a direct FK may still be linked indirectly, or be intentionally retained as audit metadata. Trace every read/write path before changing it.
- This inventory does not include non-obvious identifiers, JSON-embedded IDs, R2 object keys, KV records, Durable Object state, third-party processors or backups.
- Do not use this report alone to delete data. The erasure executor remains blocked on retention policy and isolated staging proof.