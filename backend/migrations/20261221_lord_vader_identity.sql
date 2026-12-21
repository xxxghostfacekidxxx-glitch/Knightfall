-- Persist the sole Lord Vader account independently of the revocable Inquisitor invitation.
-- This preserves owner authentication if the partner record is later revoked or deleted.
-- INSERT OR IGNORE makes the migration safe to rerun and never silently changes the owner.
INSERT OR IGNORE INTO site_settings (key,value,updated_by,updated_at)
SELECT 'lord_vader_user_id',CAST(invited_by AS TEXT),invited_by,CURRENT_TIMESTAMP
FROM ai_handoff_partner
WHERE slot=1 AND invited_by IS NOT NULL
LIMIT 1;
