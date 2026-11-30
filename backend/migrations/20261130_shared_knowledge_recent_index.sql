CREATE INDEX IF NOT EXISTS chaos_knowledge_lessons_recent_idx ON chaos_knowledge_lessons(learner_key,received_at DESC,entity_id ASC);
