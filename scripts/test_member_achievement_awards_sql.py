import pathlib
import sqlite3

root = pathlib.Path(__file__).resolve().parents[1]
db = sqlite3.connect(":memory:")
db.execute("PRAGMA foreign_keys=ON")
db.executescript("CREATE TABLE users(id INTEGER PRIMARY KEY);")
db.executescript((root / "backend/migrations/20261216_member_achievement_awards.sql").read_text())
db.execute("INSERT INTO users(id) VALUES (1),(2)")
db.execute(
    "INSERT INTO member_achievement_awards(user_id,achievement_key,evidence_type) VALUES (1,'first_friend','friendship')"
)
try:
    db.execute(
        "INSERT INTO member_achievement_awards(user_id,achievement_key,evidence_type) VALUES (1,'first_friend','friendship')"
    )
    raise AssertionError("duplicate member achievement was accepted")
except sqlite3.IntegrityError:
    pass
try:
    db.execute(
        "INSERT INTO member_achievement_awards(user_id,achievement_key,evidence_type) VALUES (1,'unknown_award','profile')"
    )
    raise AssertionError("unknown achievement key was accepted")
except sqlite3.IntegrityError:
    pass
db.execute(
    "INSERT OR IGNORE INTO member_achievement_awards(user_id,achievement_key,evidence_type) VALUES (1,'first_friend','friendship')"
)
assert db.execute(
    "SELECT COUNT(*) FROM member_achievement_awards WHERE user_id=1 AND achievement_key='first_friend'"
).fetchone()[0] == 1
assert db.execute("PRAGMA foreign_key_check").fetchall() == []
db.execute("DELETE FROM users WHERE id=1")
assert db.execute(
    "SELECT COUNT(*) FROM member_achievement_awards WHERE user_id=1"
).fetchone()[0] == 0
indexes = {row[1] for row in db.execute("PRAGMA index_list(member_achievement_awards)")}
assert "idx_member_achievement_awards_user" in indexes
print("Member achievement ledger checks passed.")
