-- Member-to-member interest group invitations. Apply only through the reviewed D1 migration workflow.
CREATE TABLE IF NOT EXISTS social_group_invitations (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 group_id TEXT NOT NULL REFERENCES social_groups(id) ON DELETE CASCADE,
 invited_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 invitee_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','accepted','declined','revoked','expired')),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 responded_at TEXT,
 CHECK(invited_by <> invitee_id)
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_social_group_invitation_pending ON social_group_invitations(group_id,invitee_id) WHERE status='pending';
CREATE INDEX IF NOT EXISTS idx_social_group_invitations_inbox ON social_group_invitations(invitee_id,status,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_social_group_invitations_group ON social_group_invitations(group_id,status,created_at DESC);
