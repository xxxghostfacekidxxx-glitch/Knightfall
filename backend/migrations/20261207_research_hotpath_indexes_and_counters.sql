-- Cover the bounded per-learner recent coding-history query without sorting the full course history.
CREATE INDEX IF NOT EXISTS chaos_coding_peer_history_recent_idx
ON chaos_coding_peer_history(course, learner_key, first_slot DESC, teacher_key);
