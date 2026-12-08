-- Cover unread message counts with the conversation, visibility, and message cursor range.
-- The prior index placed sender_id before id, preventing an efficient range seek when sender_id is excluded.
CREATE INDEX IF NOT EXISTS idx_messages_unread_range
  ON messages(conversation_id,deleted_at,id,sender_id,created_at);
