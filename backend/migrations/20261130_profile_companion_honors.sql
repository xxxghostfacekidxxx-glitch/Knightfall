-- Operator-awarded cosmetic profile honors are separate from earnable Cinders milestones.
CREATE TABLE IF NOT EXISTS mascot_profile_honors (
 user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 badge_id TEXT NOT NULL CHECK(badge_id='pumpkin_pie_thief'),
 awarded_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY(user_id,badge_id)
);
