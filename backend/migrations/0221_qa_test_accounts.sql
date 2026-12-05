-- Isolated QA fixture registry. Only the dedicated QA D1 database stores rows here.
CREATE TABLE IF NOT EXISTS qa_test_accounts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  username TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('member','moderator','admin')),
  tier TEXT NOT NULL CHECK(tier IN ('free','premium','creator','moderator','administrator')),
  created_by INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_qa_test_accounts_created ON qa_test_accounts(created_at DESC);
