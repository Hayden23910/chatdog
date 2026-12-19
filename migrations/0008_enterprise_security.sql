-- ChatDOG v2.13.0 Enterprise Zero-Trust Security Shield

CREATE TABLE IF NOT EXISTS security_policy (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  defense_level TEXT NOT NULL DEFAULT 'normal',
  updated_at INTEGER NOT NULL,
  updated_by TEXT
);

CREATE TABLE IF NOT EXISTS security_lockouts (
  lock_key TEXT PRIMARY KEY,
  failures INTEGER NOT NULL DEFAULT 0,
  locked_until INTEGER NOT NULL DEFAULT 0,
  reason TEXT,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_security_lockouts_until ON security_lockouts(locked_until);

CREATE TABLE IF NOT EXISTS security_events (
  id TEXT PRIMARY KEY,
  severity TEXT NOT NULL,
  event_type TEXT NOT NULL,
  ip TEXT,
  username TEXT,
  path TEXT,
  detail TEXT,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_security_events_created ON security_events(created_at DESC);
