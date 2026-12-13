-- v2.9.0 D1 query performance indexes + persistent Admin Audit Log

-- 1. Covering index for admin user stats & active session counts (eliminates table lookups)
CREATE INDEX IF NOT EXISTS idx_sessions_user_expires_created
  ON sessions (user_id, expires_at, created_at);

-- 2. Fixed partial index for expiring stale approved reset codes (SQLite planner uses (status, code_expires_at))
CREATE INDEX IF NOT EXISTS idx_reset_requests_status_expires
  ON password_reset_requests (status, code_expires_at)
  WHERE status = 'approved' AND code_expires_at IS NOT NULL;

-- 3. Drop redundant / unused indexes to eliminate write amplification on D1 mutations
DROP INDEX IF EXISTS idx_sessions_user_id;
DROP INDEX IF EXISTS idx_reset_requests_approved_expires;
DROP INDEX IF EXISTS idx_reset_requests_user_status;
DROP INDEX IF EXISTS idx_users_username_nocase;

-- 4. Persistent Admin Audit Log for Studio Console traceability
CREATE TABLE IF NOT EXISTS admin_audit_logs (
  id TEXT PRIMARY KEY,
  actor_id TEXT NOT NULL,
  actor_username TEXT NOT NULL,
  action TEXT NOT NULL,
  target_user_id TEXT,
  target_username TEXT,
  detail TEXT NOT NULL DEFAULT '',
  ip TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_created
  ON admin_audit_logs (created_at DESC);
