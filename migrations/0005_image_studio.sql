-- ChatDOG v2.10.0 AI Image Studio storage & daily $0 free-tier safety quota

CREATE TABLE IF NOT EXISTS generated_images (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  prompt TEXT NOT NULL,
  revised_prompt TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  data_b64 TEXT NOT NULL,
  bytes INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_generated_images_user_created
  ON generated_images (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS image_quota_daily (
  scope_key TEXT PRIMARY KEY,
  count INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);
