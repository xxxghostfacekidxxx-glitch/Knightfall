#!/usr/bin/env python3
"""Exercise the additive Miss Chaos workspace migration against SQLite."""
from pathlib import Path
import sqlite3

root = Path(__file__).resolve().parents[1]
migration = root / "backend/migrations/20261218_chaos_workspace_isolation.sql"
sql = migration.read_text(encoding="utf-8")

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE users (id INTEGER PRIMARY KEY);
CREATE TABLE chaos_conversations (
 id TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id),
 title TEXT NOT NULL DEFAULT 'New conversation', mood TEXT NOT NULL DEFAULT 'default',
 created_at TEXT NOT NULL, updated_at TEXT NOT NULL, deleted_at TEXT
);
CREATE TABLE chaos_memories (
 id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id),
 memory TEXT NOT NULL, category TEXT NOT NULL DEFAULT 'personal',
 created_at TEXT NOT NULL, updated_at TEXT NOT NULL, deleted_at TEXT
);
INSERT INTO users(id) VALUES (1);
INSERT INTO chaos_conversations(id,user_id,title,mood,created_at,updated_at)
 VALUES ('legacy-conversation',1,'Legacy chat','default','2026-01-01','2026-01-01');
INSERT INTO chaos_memories(user_id,memory,category,created_at,updated_at)
 VALUES (1,'Legacy memory','personal','2026-01-01','2026-01-01');
""")
db.executescript(sql)

assert db.execute("SELECT companion_mode FROM chaos_conversations WHERE id='legacy-conversation'").fetchone() == ("standard",)
assert db.execute("SELECT companion_mode FROM chaos_memories WHERE id=1").fetchone() == ("standard",)

db.execute("""INSERT INTO chaos_conversations
 (id,user_id,title,mood,created_at,updated_at,companion_mode)
 VALUES ('isis-conversation',1,'Isis','default','2026-01-02','2026-01-02','partner')""")
db.execute("""INSERT INTO chaos_memories
 (user_id,memory,category,created_at,updated_at,companion_mode)
 VALUES (1,'Isis memory','personal','2026-01-02','2026-01-02','partner')""")
assert db.execute("SELECT id FROM chaos_conversations WHERE user_id=1 AND companion_mode='standard'").fetchall() == [("legacy-conversation",)]
assert db.execute("SELECT id FROM chaos_conversations WHERE user_id=1 AND companion_mode='partner'").fetchall() == [("isis-conversation",)]
assert db.execute("SELECT memory FROM chaos_memories WHERE user_id=1 AND companion_mode='standard'").fetchall() == [("Legacy memory",)]
assert db.execute("SELECT memory FROM chaos_memories WHERE user_id=1 AND companion_mode='partner'").fetchall() == [("Isis memory",)]

for table, columns in (("chaos_conversations", ("companion_mode",)), ("chaos_memories", ("companion_mode",))):
    names = {row[1] for row in db.execute(f"PRAGMA table_info({table})")}
    assert set(columns).issubset(names), f"{table} missing workspace column"
    indexes = {row[1] for row in db.execute(f"PRAGMA index_list({table})")}
    assert any("user_mode_updated" in name for name in indexes), f"{table} missing scoped lookup index"

for table, fields in (
    ("chaos_conversations", "id,user_id,title,mood,created_at,updated_at,companion_mode"),
    ("chaos_memories", "user_id,memory,category,created_at,updated_at,companion_mode"),
):
    values = ("bad","1","bad","default","2026-01-03","2026-01-03","god") if table == "chaos_conversations" else ("1","bad","personal","2026-01-03","2026-01-03","god")
    placeholders = ",".join("?" for _ in values)
    try:
        db.execute(f"INSERT INTO {table} ({fields}) VALUES ({placeholders})", values)
    except sqlite3.IntegrityError:
        pass
    else:
        raise AssertionError(f"{table} accepted an unsupported workspace value")

print("Miss Chaos workspace migration preserves legacy Standard data and enforces isolated mode values.")
