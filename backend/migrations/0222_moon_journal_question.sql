-- Optional per-entry question for Moon Journal reflections.
-- Existing entries are retained and receive NULL until the member chooses a prompt.
ALTER TABLE moon_journal ADD COLUMN prompt_text TEXT;
