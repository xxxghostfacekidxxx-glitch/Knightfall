-- Bounded, per-specialist episodic records. Only verified outcomes can become reusable lessons.
CREATE TABLE IF NOT EXISTS chaos_order100_experiences(
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 agent_key TEXT NOT NULL,
 event_key TEXT NOT NULL UNIQUE,
 task_text TEXT NOT NULL CHECK(length(task_text)<=1200),
 approach TEXT NOT NULL CHECK(length(approach)<=1200),
 outcome TEXT NOT NULL CHECK(length(outcome)<=1200),
 evidence_json TEXT NOT NULL CHECK(length(evidence_json)<=6000),
 verified INTEGER NOT NULL CHECK(verified IN (0,1)),
 quality INTEGER NOT NULL CHECK(quality BETWEEN 0 AND 100),
 created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_order100_experiences_agent_time ON chaos_order100_experiences(agent_key,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order100_experiences_verified ON chaos_order100_experiences(agent_key,verified,quality DESC);
