-- Keep the global peer-history total exact without rescanning the 29k+ row archive hourly.
CREATE TABLE IF NOT EXISTS chaos_knowledge_metrics (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  peer_history_count INTEGER NOT NULL DEFAULT 0 CHECK (peer_history_count >= 0)
);

INSERT OR IGNORE INTO chaos_knowledge_metrics (id, peer_history_count)
SELECT 1, COUNT(*) FROM chaos_coding_peer_history;

CREATE TRIGGER IF NOT EXISTS chaos_peer_history_count_insert
AFTER INSERT ON chaos_coding_peer_history
BEGIN
  UPDATE chaos_knowledge_metrics
  SET peer_history_count = peer_history_count + 1
  WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS chaos_peer_history_count_delete
AFTER DELETE ON chaos_coding_peer_history
BEGIN
  UPDATE chaos_knowledge_metrics
  SET peer_history_count = MAX(0, peer_history_count - 1)
  WHERE id = 1;
END;
