-- Keep the broadcast query's mixed-direction ordering index-backed.
-- The existing ascending catalog index remains in place for the review queue.
CREATE INDEX IF NOT EXISTS chaos_knowledge_tools_broadcast_order_idx ON chaos_knowledge_tools(retrieved_at DESC,tool_id ASC);
