import sqlite3, pathlib
root=pathlib.Path(__file__).resolve().parents[1]
db=sqlite3.connect(":memory:")
db.execute("PRAGMA foreign_keys=ON")
db.executescript("CREATE TABLE users(id INTEGER PRIMARY KEY); CREATE TABLE social_groups(id TEXT PRIMARY KEY);")
db.executescript((root/"backend/migrations/0152_social_group_invitations.sql").read_text())
db.execute("INSERT INTO users(id) VALUES(1),(2),(3)")
db.execute("INSERT INTO social_groups(id) VALUES('group-12345678')")
db.execute("INSERT INTO social_group_invitations(group_id,invited_by,invitee_id,status) VALUES('group-12345678',1,2,'pending')")
try:
 db.execute("INSERT INTO social_group_invitations(group_id,invited_by,invitee_id,status) VALUES('group-12345678',3,2,'pending')")
 raise AssertionError("duplicate pending invitation accepted")
except sqlite3.IntegrityError: pass
db.execute("UPDATE social_group_invitations SET status='declined',responded_at=CURRENT_TIMESTAMP WHERE invitee_id=2")
db.execute("INSERT INTO social_group_invitations(group_id,invited_by,invitee_id,status) VALUES('group-12345678',3,2,'pending')")
assert db.execute("SELECT COUNT(*) FROM social_group_invitations WHERE invitee_id=2 AND status='pending'").fetchone()[0]==1
assert db.execute("SELECT COUNT(*) FROM social_group_invitations WHERE invitee_id=2 AND status='declined'").fetchone()[0]==1
assert db.execute("PRAGMA foreign_key_check").fetchall()==[]
print("Group invitation schema checks passed.")
