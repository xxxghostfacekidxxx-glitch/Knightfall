-- Mark each software catalog item once it has a broadcast receipt.
-- Backfill the marker from the existing receipt table before building the tiny pending-only index.
ALTER TABLE chaos_knowledge_tools ADD COLUMN software_broadcasted_at TEXT;

UPDATE chaos_knowledge_tools
SET software_broadcasted_at=(
  SELECT b.received_at
  FROM chaos_knowledge_software_broadcasts b
  WHERE b.tool_id=chaos_knowledge_tools.tool_id
  LIMIT 1
)
WHERE EXISTS(
  SELECT 1 FROM chaos_knowledge_software_broadcasts b
  WHERE b.tool_id=chaos_knowledge_tools.tool_id
);

CREATE INDEX IF NOT EXISTS chaos_knowledge_tools_unbroadcast_order_idx
ON chaos_knowledge_tools(retrieved_at DESC,tool_id ASC)
WHERE software_broadcasted_at IS NULL
  AND review_status<>'rejected'
  AND (agent_key GLOB 'mc-[0-9][0-9]' OR agent_key='mc-100');
