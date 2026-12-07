-- Bound the expensive peer-history sample and maintain exact discovery totals without full-table COUNT scans.
CREATE INDEX IF NOT EXISTS chaos_coding_peer_history_recent_idx
ON chaos_coding_peer_history(course, learner_key, first_slot DESC, teacher_key);

CREATE TABLE IF NOT EXISTS chaos_knowledge_counts (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  candidates INTEGER NOT NULL DEFAULT 0 CHECK (candidates >= 0),
  tools INTEGER NOT NULL DEFAULT 0 CHECK (tools >= 0)
);

INSERT OR IGNORE INTO chaos_knowledge_counts (id, candidates, tools)
SELECT 1, (SELECT COUNT(*) FROM chaos_knowledge_candidates), (SELECT COUNT(*) FROM chaos_knowledge_tools);

CREATE TRIGGER IF NOT EXISTS chaos_knowledge_candidates_count_insert
AFTER INSERT ON chaos_knowledge_candidates
BEGIN
  UPDATE chaos_knowledge_counts SET candidates = candidates + 1 WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS chaos_knowledge_candidates_count_delete
AFTER DELETE ON chaos_knowledge_candidates
BEGIN
  UPDATE chaos_knowledge_counts SET candidates = MAX(0, candidates - 1) WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS chaos_knowledge_tools_count_insert
AFTER INSERT ON chaos_knowledge_tools
BEGIN
  UPDATE chaos_knowledge_counts SET tools = tools + 1 WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS chaos_knowledge_tools_count_delete
AFTER DELETE ON chaos_knowledge_tools
BEGIN
  UPDATE chaos_knowledge_counts SET tools = MAX(0, tools - 1) WHERE id = 1;
END;
