-- GOD accounts are unrestricted. The old trigger blocked idempotent INSERT OR IGNORE
-- seed migrations when the owner already had the maximum number of bots, because
-- SQLite runs BEFORE INSERT triggers before resolving uniqueness conflicts.
DROP TRIGGER IF EXISTS personal_bots_owner_limit;
CREATE TRIGGER personal_bots_owner_limit
BEFORE INSERT ON personal_bots
WHEN COALESCE((SELECT role FROM users WHERE id=NEW.owner_id),'') <> 'god'
 AND (SELECT COUNT(*) FROM personal_bots WHERE owner_id=NEW.owner_id) >=
  (COALESCE((SELECT CASE role WHEN 'admin' THEN 10 WHEN 'moderator' THEN 5 ELSE 2 END FROM users WHERE id=NEW.owner_id),0)
   + COALESCE((SELECT extra_bot_slots FROM member_shop_entitlements WHERE user_id=NEW.owner_id),0))
BEGIN
  SELECT RAISE(ABORT,'personal_bot_limit_reached');
END;
