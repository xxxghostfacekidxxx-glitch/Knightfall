-- Bound the expensive peer-history sample and maintain exact discovery totals without full-table COUNT scans.
ALTER TABLE chaos_knowledge_metrics
  ADD COLUMN knowledge_candidates_count INTEGER NOT NULL DEFAULT 0 CHECK (knowledge_candidates_count >= 0);
ALTER TABLE chaos_knowledge_metrics
  ADD COLUMN knowledge_tools_count INTEGER NOT NULL DEFAULT 0 CHECK (knowledge_tools_count >= 0);

UPDATE chaos_knowledge_metrics
SET knowledge_candidates_count = (SELECT COUNT(*) FROM chaos_knowledge_candidates),
    knowledge_tools_count = (SELECT COUNT(*) FROM chaos_knowledge_tools)
WHERE id = 1;

CREATE TRIGGER IF NOT EXISTS chaos_knowledge_candidates_count_insert
AFTER INSERT ON chaos_knowledge_candidates
BEGIN
  UPDATE chaos_knowledge_metrics
  SET knowledge_candidates_count = knowledge_candidates_count + 1
  WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS chaos_knowledge_candidates_count_delete
AFTER DELETE ON chaos_knowledge_candidates
BEGIN
  UPDATE chaos_knowledge_metrics
  SET knowledge_candidates_count = MAX(0, knowledge_candidates_count - 1)
  WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS chaos_knowledge_tools_count_insert
AFTER INSERT ON chaos_knowledge_tools
BEGIN
  UPDATE chaos_knowledge_metrics
  SET knowledge_tools_count = knowledge_tools_count + 1
  WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS chaos_knowledge_tools_count_delete
AFTER DELETE ON chaos_knowledge_tools
BEGIN
  UPDATE chaos_knowledge_metrics
  SET knowledge_tools_count = MAX(0, knowledge_tools_count - 1)
  WHERE id = 1;
END;

-- Supports one bounded recent sample per learner without sorting the entire course history.
CREATE INDEX IF NOT EXISTS chaos_coding_peer_history_recent_idx
ON chaos_coding_peer_history(course, learner_key, first_slot DESC, teacher_key);
