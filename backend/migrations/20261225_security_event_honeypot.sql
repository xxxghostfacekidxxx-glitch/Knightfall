-- Owner-only defensive security event ledger. No GPS or browser fingerprint collection.
-- actor_id is intentionally not a foreign key so account deletion cannot erase or be blocked by audit history.
CREATE TABLE IF NOT EXISTS security_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_type TEXT NOT NULL,
  outcome TEXT NOT NULL,
  actor_id INTEGER,
  source_ip TEXT,
  user_agent TEXT,
  request_path TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '{}',
  event_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_security_events_created ON security_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_security_events_actor ON security_events(actor_id, created_at DESC);
CREATE TRIGGER IF NOT EXISTS security_events_no_update
BEFORE UPDATE ON security_events BEGIN SELECT RAISE(ABORT, 'security_events are append-only'); END;
CREATE TRIGGER IF NOT EXISTS security_events_no_delete
BEFORE DELETE ON security_events BEGIN SELECT RAISE(ABORT, 'security_events are append-only'); END;
