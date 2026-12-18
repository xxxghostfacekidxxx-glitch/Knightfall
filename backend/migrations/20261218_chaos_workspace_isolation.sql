-- Bind Miss Chaos conversations and saved memories to one verified workspace.
-- Historical records stay in Standard; private workspaces start with clean histories.
ALTER TABLE chaos_conversations ADD COLUMN companion_mode TEXT NOT NULL DEFAULT 'standard'
  CHECK(companion_mode IN ('standard','admin','partner','owner'));
ALTER TABLE chaos_memories ADD COLUMN companion_mode TEXT NOT NULL DEFAULT 'standard'
  CHECK(companion_mode IN ('standard','admin','partner','owner'));
CREATE INDEX IF NOT EXISTS idx_chaos_conversations_user_mode_updated
  ON chaos_conversations(user_id, companion_mode, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_chaos_memories_user_mode_updated
  ON chaos_memories(user_id, companion_mode, updated_at DESC);
