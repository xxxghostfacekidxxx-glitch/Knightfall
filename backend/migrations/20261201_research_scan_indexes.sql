-- Cover the measured review-order and bounded approved-window scans.
CREATE INDEX IF NOT EXISTS chaos_knowledge_candidates_retrieved_idx ON chaos_knowledge_candidates(retrieved_at,entity_id);
CREATE INDEX IF NOT EXISTS chaos_knowledge_approved_recent_idx ON chaos_knowledge_candidates(review_status,retrieved_at DESC,entity_id DESC);
CREATE INDEX IF NOT EXISTS chaos_knowledge_tools_retrieved_idx ON chaos_knowledge_tools(retrieved_at,tool_id);
