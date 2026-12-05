-- Non-breaking index optimizations for password resets and user queries

CREATE INDEX IF NOT EXISTS idx_reset_requests_approved_expires
  ON password_reset_requests (code_expires_at)
  WHERE status = 'approved' AND code_expires_at IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_reset_requests_user_status_updated
  ON password_reset_requests (user_id, status, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_users_role
  ON users (role);

CREATE INDEX IF NOT EXISTS idx_users_created_at
  ON users (created_at DESC);
