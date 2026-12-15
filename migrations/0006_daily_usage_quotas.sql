-- ChatDOG v2.11.0 Per-Account Daily Chat & DOG Bark Usage Quotas

CREATE TABLE IF NOT EXISTS chat_quota_daily (
  scope_key TEXT PRIMARY KEY,
  count INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS usage_limits (
  user_id TEXT PRIMARY KEY,
  chat_limit INTEGER,
  image_limit INTEGER,
  updated_at INTEGER NOT NULL
);
