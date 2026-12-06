-- Cloudflare-backed Creator Foundry media and Chaosphere realtime meetings.
CREATE TABLE IF NOT EXISTS cloudflare_image_assets (
  image_id TEXT PRIMARY KEY,
  owner_id INTEGER NOT NULL REFERENCES users(id),
  filename TEXT NOT NULL,
  content_type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','ready','failed')),
  variants_json TEXT,
  created_at TEXT NOT NULL,
  ready_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_cloudflare_image_assets_owner
  ON cloudflare_image_assets(owner_id,status,created_at DESC);

CREATE TABLE IF NOT EXISTS chaosphere_realtime_meetings (
  meeting_id TEXT PRIMARY KEY,
  conversation_id INTEGER NOT NULL REFERENCES conversations(id),
  created_by INTEGER NOT NULL REFERENCES users(id),
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK(status IN ('ACTIVE','INACTIVE')),
  created_at TEXT NOT NULL,
  ended_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_chaosphere_realtime_conversation
  ON chaosphere_realtime_meetings(conversation_id,status,created_at DESC);

CREATE TABLE IF NOT EXISTS cloudflare_stream_videos (
  video_uid TEXT PRIMARY KEY,
  owner_id INTEGER NOT NULL REFERENCES users(id),
  filename TEXT NOT NULL,
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','ready','error')),
  created_at TEXT NOT NULL,
  ready_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_cloudflare_stream_videos_owner
  ON cloudflare_stream_videos(owner_id,status,created_at DESC);
