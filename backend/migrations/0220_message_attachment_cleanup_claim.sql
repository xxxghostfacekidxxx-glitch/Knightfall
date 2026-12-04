-- Track a short lease while abandoned message uploads are removed from R2.
-- A message send must not attach an upload once cleanup has claimed it.
ALTER TABLE message_attachments ADD COLUMN cleanup_started_at TEXT;

CREATE INDEX idx_message_attachments_pending_cleanup
ON message_attachments(created_at,cleanup_started_at,id)
WHERE message_id IS NULL;
