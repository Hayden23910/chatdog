-- Admin-assisted password reset requests (one-time reset code flow)

CREATE TABLE IF NOT EXISTS password_reset_requests (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  username TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'completed', 'rejected', 'expired')),
  code_hash TEXT,
  code_expires_at INTEGER,
  attempts INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  resolved_by TEXT,
  used_at INTEGER
);

CREATE INDEX IF NOT EXISTS idx_reset_requests_status_created
  ON password_reset_requests (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_reset_requests_user_status
  ON password_reset_requests (user_id, status);
