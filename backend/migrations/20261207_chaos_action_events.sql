-- Metadata-only Miss Chaos tool outcome ledger. No prompts, arguments or private result payloads.
CREATE TABLE IF NOT EXISTS chaos_action_events(
 event_id TEXT PRIMARY KEY,
 actor_id INTEGER NOT NULL,
 companion_mode TEXT NOT NULL CHECK(companion_mode IN ('standard','admin','partner','owner')),
 tool_name TEXT NOT NULL CHECK(length(tool_name)<=80),
 status TEXT NOT NULL CHECK(status IN ('success','unavailable','failed')),
 result_class TEXT NOT NULL CHECK(length(result_class)<=40),
 created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_chaos_action_events_actor_time ON chaos_action_events(actor_id,created_at DESC);
