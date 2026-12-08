-- Keep the frequent live/pending research-status dashboard query off the full runs table.
-- The partial index contains only actionable statuses; completed/failed history stays out.
CREATE INDEX IF NOT EXISTS idx_chaos_knowledge_runs_actionable_status
ON chaos_knowledge_runs(status, started_at)
WHERE status IN ('running','pending','queued');
