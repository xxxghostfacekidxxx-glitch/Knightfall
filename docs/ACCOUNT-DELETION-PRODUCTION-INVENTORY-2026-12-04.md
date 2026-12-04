# Production D1 user-linked table inventory

**Snapshot:** 2026-12-04  
**Database:** `knightfall-forum` (production D1)  
**Rows returned:** 108 candidate tables  
**Method:** read-only scan of `sqlite_master.sql` for common ownership/actor columns. No user rows, IDs, emails, messages, or object keys were read.

This is a **candidate inventory**, not an erasure plan or a complete foreign-key graph. The `REFERENCES users` and `ON DELETE CASCADE` columns below are table-level indicators: they do not prove that every candidate ownership field is covered by that foreign key or cascade. Composite relationships, indirect ownership, IDs with other names, triggers, Durable Object state, KV, R2, backups and external processors require separate review.

| Table | Candidate user-linked columns | Any `REFERENCES users` | Any `ON DELETE CASCADE` |
|---|---|---:|---:|
| `account_deletion_requests` | `user_id`, `processed_by` | Yes | No |
| `adult_access_verifications` | `user_id` | Yes | Yes |
| `ai_handoff_bridge_keys` | `user_id` | Yes | Yes |
| `ai_handoff_events` | `actor_id` | Yes | No |
| `ai_handoff_partner` | `user_id` | Yes | Yes |
| `ai_handoff_tasks` | `created_by`, `updated_by` | Yes | No |
| `arcade_chaos_card_matches` | `created_by` | Yes | Yes |
| `arcade_deck_cinder_purchases` | `user_id` | Yes | Yes |
| `arcade_deck_entitlements` | `user_id` | Yes | Yes |
| `arcade_deck_events` | `user_id` | Yes | Yes |
| `arcade_deck_paid_entitlements` | `user_id` | Yes | Yes |
| `arcade_deck_profiles` | `user_id` | Yes | Yes |
| `arcade_high_scores` | `user_id` | Yes | Yes |
| `arcade_saves` | `user_id` | Yes | Yes |
| `arcade_turn_matches` | `created_by` | Yes | Yes |
| `audit_logs` | `actor_id` | Yes | No |
| `avatar_relaunch_compensation` | `user_id` | Yes | Yes |
| `chaos_artwork_archive` | `owner_id` | No | No |
| `chaos_conversations` | `user_id` | Yes | Yes |
| `chaos_dev_review_events` | `actor_id` | No | No |
| `chaos_forge_artifacts` | `owner_id` | No | No |
| `chaos_image_usage` | `owner_id` | No | No |
| `chaos_memories` | `user_id` | Yes | Yes |
| `chaos_messages` | `user_id` | Yes | Yes |
| `cinderwild_world_players` | `user_id` | Yes | Yes |
| `cinderwild_world_quests` | `user_id` | Yes | Yes |
| `conversation_members` | `user_id` | Yes | Yes |
| `conversations` | `created_by` | Yes | No |
| `creator_posts` | `creator_id` | Yes | Yes |
| `creator_profiles` | `user_id` | Yes | Yes |
| `creator_subscriptions` | `creator_id` | Yes | Yes |
| `dating_likes` | `from_user_id`, `to_user_id` | Yes | Yes |
| `dating_profiles` | `user_id` | Yes | Yes |
| `die_ary_entries` | `user_id` | Yes | Yes |
| `eye_chaos_controls` | `updated_by` | Yes | No |
| `eye_chaos_events` | `actor_id` | Yes | No |
| `eye_chaos_missions` | `created_by` | Yes | No |
| `follows` | `follower_id`, `following_id` | Yes | Yes |
| `force_academy_enrollments` | `user_id` | Yes | Yes |
| `force_academy_exams` | `user_id`, `reviewer_id` | Yes | Yes |
| `force_academy_journal` | `user_id` | No | Yes |
| `force_academy_mentorship` | `user_id` | No | Yes |
| `force_academy_progress` | `user_id` | No | Yes |
| `force_mentor_directory` | `user_id` | No | Yes |
| `god_bot_accounts` | `user_id` | Yes | No |
| `mascot_acquisitions` | `user_id` | Yes | Yes |
| `mascot_equipment` | `user_id` | Yes | Yes |
| `mascot_habitats` | `user_id` | Yes | Yes |
| `mascot_item_purchases` | `user_id` | Yes | Yes |
| `mascot_passport_claims` | `user_id` | Yes | Yes |
| `mascot_pets` | `user_id` | Yes | Yes |
| `mascot_profile_honors` | `user_id` | Yes | Yes |
| `mascot_quest_claims` | `user_id` | Yes | Yes |
| `mascot_quest_runs` | `user_id` | Yes | Yes |
| `mascot_rescue_eggs` | `user_id` | Yes | Yes |
| `mascot_room_furniture_inventory` | `user_id` | Yes | Yes |
| `mascot_room_furniture_placements` | `user_id` | Yes | Yes |
| `mascot_room_furniture_purchases` | `user_id` | Yes | Yes |
| `mascot_room_layouts` | `user_id` | Yes | Yes |
| `mascot_shell_fragments` | `user_id` | Yes | Yes |
| `mascot_wardrobe` | `user_id` | Yes | Yes |
| `media_albums` | `owner_id` | Yes | Yes |
| `media_photo_favorites` | `user_id` | Yes | Yes |
| `member_bot_creator_privileges` | `user_id` | Yes | Yes |
| `member_memo_mail` | `sender_id`, `recipient_id` | Yes | Yes |
| `member_memos` | `user_id` | Yes | Yes |
| `member_premium_memberships` | `user_id` | Yes | Yes |
| `member_profile_links` | `user_id` | Yes | Yes |
| `member_shop_entitlements` | `user_id` | Yes | Yes |
| `member_shop_fulfillments` | `user_id` | Yes | No |
| `member_shop_orders` | `user_id` | Yes | Yes |
| `message_reactions` | `user_id` | Yes | Yes |
| `message_reports` | `reporter_id` | Yes | Yes |
| `messages` | `sender_id` | Yes | Yes |
| `moon_journal` | `user_id` | Yes | Yes |
| `notification_preferences` | `user_id` | Yes | Yes |
| `notifications` | `user_id`, `actor_id` | Yes | Yes |
| `personal_avatar_entitlements` | `user_id` | Yes | Yes |
| `personal_avatar_slot_purchases` | `user_id` | Yes | Yes |
| `personal_avatars` | `user_id` | Yes | Yes |
| `personal_bot_chat_messages` | `user_id` | No | No |
| `personal_bot_memory` | `owner_id` | No | No |
| `personal_bots` | `owner_id` | Yes | Yes |
| `posts` | `user_id` | Yes | Yes |
| `profile_birth_charts` | `user_id` | Yes | Yes |
| `profile_featured_creations` | `user_id` | Yes | Yes |
| `profile_layouts` | `user_id` | No | No |
| `profile_photos` | `user_id` | Yes | Yes |
| `profile_wall_comments` | `user_id` | Yes | Yes |
| `profile_wall_reactions` | `user_id` | Yes | Yes |
| `push_subscriptions` | `user_id` | Yes | Yes |
| `reports` | `reporter_id`, `moderator_id` | Yes | No |
| `safety_reports` | `reporter_id` | Yes | Yes |
| `shadow_journal` | `user_id` | Yes | Yes |
| `shops` | `owner_id` | Yes | Yes |
| `site_activity_posts` | `user_id` | Yes | Yes |
| `site_settings` | `updated_by` | Yes | No |
| `social_activity` | `user_id` | Yes | Yes |
| `social_bookmarks` | `user_id` | Yes | Yes |
| `social_group_members` | `user_id` | Yes | Yes |
| `social_groups` | `owner_id` | Yes | Yes |
| `spiritual_academy_enrollments` | `user_id` | Yes | Yes |
| `spiritual_academy_journals` | `user_id` | No | Yes |
| `spiritual_academy_progress` | `user_id` | No | Yes |
| `stripe_member_customers` | `user_id` | Yes | Yes |
| `threads` | `user_id` | Yes | No |
| `user_wallets` | `user_id` | Yes | Yes |
| `wallet_ledger` | `user_id` | Yes | Yes |

## Required review before any erasure executor

1. Resolve each candidate column to its exact FK target and deletion behavior; do not infer from table-level flags.
2. Identify indirect relationships, child rows, audit trails, creator/public content, financial records, moderation evidence and service identities.
3. Decide delete versus anonymize versus retain, with documented retention periods and legal review.
4. Map object keys in `PROFILE_MEDIA`, `MESSAGE_ATTACHMENTS`, `PUBLIC_ASSETS`, `CREATOR_MEDIA` and `VAULT`; preserve shared/public assets where required.
5. Add Durable Object cleanup/expiry and all other Workers/providers/backups to the inventory.
6. Implement and prove a resumable dry-run-first executor in isolated staging before any live member deletion.

**Safety:** never use this heuristic report alone to delete data. Never test erasure against a real member's account.
