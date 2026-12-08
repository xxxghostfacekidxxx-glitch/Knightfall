-- Replace repeated peer-history aggregates with trigger-maintained per-course counters.
-- The initial seed is a one-time bounded scan; normal reads become one indexed row lookup.
CREATE TABLE IF NOT EXISTS chaos_knowledge_peer_course_metrics (
  course TEXT PRIMARY KEY,
  exchanges INTEGER NOT NULL DEFAULT 0,
  learners INTEGER NOT NULL DEFAULT 0,
  teachers INTEGER NOT NULL DEFAULT 0,
  passed INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS chaos_knowledge_peer_course_members (
  course TEXT NOT NULL,
  member_type TEXT NOT NULL CHECK (member_type IN ('learner','teacher')),
  member_key TEXT NOT NULL,
  PRIMARY KEY (course, member_type, member_key)
);
INSERT OR IGNORE INTO chaos_knowledge_peer_course_metrics(course,exchanges,learners,teachers,passed)
SELECT course,COUNT(*),COUNT(DISTINCT learner_key),COUNT(DISTINCT teacher_key),
       COALESCE(SUM(CAST(json_extract(receipt_json,'$.passed') AS INTEGER)),0)
FROM chaos_coding_peer_history GROUP BY course;
INSERT OR IGNORE INTO chaos_knowledge_peer_course_members(course,member_type,member_key)
SELECT DISTINCT course,'learner',learner_key FROM chaos_coding_peer_history;
INSERT OR IGNORE INTO chaos_knowledge_peer_course_members(course,member_type,member_key)
SELECT DISTINCT course,'teacher',teacher_key FROM chaos_coding_peer_history;
CREATE TRIGGER IF NOT EXISTS chaos_peer_course_metrics_insert
AFTER INSERT ON chaos_coding_peer_history
BEGIN
  INSERT OR IGNORE INTO chaos_knowledge_peer_course_metrics(course) VALUES(NEW.course);
  UPDATE chaos_knowledge_peer_course_metrics
    SET exchanges=exchanges+1,
        passed=passed+COALESCE(CAST(json_extract(NEW.receipt_json,'$.passed') AS INTEGER),0)
    WHERE course=NEW.course;
  INSERT OR IGNORE INTO chaos_knowledge_peer_course_members(course,member_type,member_key)
    VALUES(NEW.course,'learner',NEW.learner_key);
  UPDATE chaos_knowledge_peer_course_metrics SET learners=learners+changes() WHERE course=NEW.course;
  INSERT OR IGNORE INTO chaos_knowledge_peer_course_members(course,member_type,member_key)
    VALUES(NEW.course,'teacher',NEW.teacher_key);
  UPDATE chaos_knowledge_peer_course_metrics SET teachers=teachers+changes() WHERE course=NEW.course;
END;
CREATE TRIGGER IF NOT EXISTS chaos_peer_course_metrics_delete
AFTER DELETE ON chaos_coding_peer_history
BEGIN
  UPDATE chaos_knowledge_peer_course_metrics
    SET exchanges=MAX(0,exchanges-1),
        passed=MAX(0,passed-COALESCE(CAST(json_extract(OLD.receipt_json,'$.passed') AS INTEGER),0))
    WHERE course=OLD.course;
  DELETE FROM chaos_knowledge_peer_course_members
    WHERE course=OLD.course AND member_type='learner' AND member_key=OLD.learner_key
      AND NOT EXISTS (SELECT 1 FROM chaos_coding_peer_history WHERE course=OLD.course AND learner_key=OLD.learner_key);
  UPDATE chaos_knowledge_peer_course_metrics SET learners=MAX(0,learners-changes()) WHERE course=OLD.course;
  DELETE FROM chaos_knowledge_peer_course_members
    WHERE course=OLD.course AND member_type='teacher' AND member_key=OLD.teacher_key
      AND NOT EXISTS (SELECT 1 FROM chaos_coding_peer_history WHERE course=OLD.course AND teacher_key=OLD.teacher_key);
  UPDATE chaos_knowledge_peer_course_metrics SET teachers=MAX(0,teachers-changes()) WHERE course=OLD.course;
END;

-- Hot-path indexes: recent history, message retrieval/unread checks, and forum pagination/replies.
CREATE INDEX IF NOT EXISTS chaos_peer_history_learned_at_idx
  ON chaos_coding_peer_history(learned_at);
CREATE INDEX IF NOT EXISTS chaos_peer_history_course_recent_idx
  ON chaos_coding_peer_history(course,learned_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_latest
  ON messages(conversation_id,id DESC);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_unread
  ON messages(conversation_id,sender_id,id,deleted_at);
CREATE INDEX IF NOT EXISTS idx_threads_visible_feed
  ON threads(deleted_at,pinned DESC,updated_at DESC,id);
CREATE INDEX IF NOT EXISTS idx_posts_thread_visible
  ON posts(thread_id,deleted_at);
CREATE INDEX IF NOT EXISTS idx_knowledge_run_diagnostics_failure
  ON chaos_knowledge_run_diagnostics(primary_failure,error_code);
