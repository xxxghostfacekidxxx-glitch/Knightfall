-- Server-earned, idempotent member milestones. Apply through the reviewed D1 migration workflow.
CREATE TABLE IF NOT EXISTS member_achievement_awards (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  achievement_key TEXT NOT NULL CHECK (achievement_key IN (
    'profile_foundation',
    'first_friend',
    'circle_builder',
    'first_post',
    'community_voice',
    'first_group',
    'madhouse_voice'
  )),
  awarded_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  evidence_type TEXT NOT NULL CHECK (evidence_type IN (
    'profile',
    'friendship',
    'status',
    'group_membership',
    'forum_thread'
  )),
  UNIQUE(user_id, achievement_key)
);
CREATE INDEX IF NOT EXISTS idx_member_achievement_awards_user
  ON member_achievement_awards(user_id, awarded_at DESC, id DESC);
