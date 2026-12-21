import { AppError } from "./http.js";
import { randomToken } from "./crypto.js";
import { buildAuditLogStatement } from "./db.js";

export const SECURITY_DEFENSE_LEVELS = ["normal", "elevated", "lockdown"];

const ALLOWED_HTTP_METHODS = new Set(["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]);
const MAX_REQUEST_URI_LENGTH = 2048;
const SECURITY_POLICY_CACHE_TTL_MS = 5000;
const SECURITY_EVENT_RETENTION_MS = 7 * 24 * 60 * 60 * 1000;
const WAF_STRIKE_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_WINDOW_MS = 30 * 60 * 1000;

const SCANNER_PATH_RE =
  /(?:^|\/)(?:\.env(?:\.|$)|\.git(?:\/|$)|\.svn(?:\/|$)|\.hg(?:\/|$)|\.aws(?:\/|$)|\.ssh(?:\/|$)|\.htaccess$|\.htpasswd$|\.ds_store$|wp-admin(?:\/|$)|wp-login\.php$|wp-content(?:\/|$)|wp-includes(?:\/|$)|xmlrpc\.php$|phpmyadmin(?:\/|$)|pma(?:\/|$)|cgi-bin(?:\/|$)|actuator(?:\/|$)|vendor\/phpunit|config\.php$|backup\.sql$|dump\.sql$|etc\/passwd$|proc\/self\/environ$|server-status$)/i;
const PATH_TRAVERSAL_RE = /(?:\.\.[/\\]|%2e%2e(?:%2f|%5c|\/|\\)|%252e%252e)/i;
const INJECTION_PROBE_RE =
  /(?:\bunion\s+(?:all\s+)?select\b|\binformation_schema\b|\bsleep\s*\(\s*\d|\bbenchmark\s*\(\s*\d|<\s*script\b|javascript\s*:|on(?:error|load|mouseover)\s*=|\bexec\s*\(\s*['"]|\/\*!\d{4,5})/i;
const BAD_BOT_UA_RE =
  /(?:sqlmap|nikto|nmap|masscan|zgrab|acunetix|nessus|nuclei|dirbuster|gobuster|wpscan|hydra|havij|wfuzz|ffuf\/)/i;
const VALID_IP_RE =
  /^(?:(?:\d{1,3}\.){3}\d{1,3}|[0-9a-f:]{3,45})$/i;

const securitySchemaByDb = new WeakSet();
const securityPolicyCacheByDb = new WeakMap();

export function resetSecuritySchemaCacheForTests() {
  // WeakSet/WeakMap automatically isolate per DB instance; no global state leaks across tests
}

export async function ensureSecuritySchema(db) {
  if (!db || securitySchemaByDb.has(db)) return;
  await db.batch([
    db.prepare(
      "CREATE TABLE IF NOT EXISTS security_policy (" +
        "id INTEGER PRIMARY KEY CHECK (id = 1), " +
        "defense_level TEXT NOT NULL DEFAULT 'normal', " +
        "updated_at INTEGER NOT NULL, " +
        "updated_by TEXT)"
    ),
    db.prepare(
      "CREATE TABLE IF NOT EXISTS security_lockouts (" +
        "lock_key TEXT PRIMARY KEY, " +
        "failures INTEGER NOT NULL DEFAULT 0, " +
        "locked_until INTEGER NOT NULL DEFAULT 0, " +
        "reason TEXT, " +
        "updated_at INTEGER NOT NULL)"
    ),
    db.prepare("CREATE INDEX IF NOT EXISTS idx_security_lockouts_until ON security_lockouts(locked_until)"),
    db.prepare(
      "CREATE TABLE IF NOT EXISTS security_events (" +
        "id TEXT PRIMARY KEY, " +
        "severity TEXT NOT NULL, " +
        "event_type TEXT NOT NULL, " +
        "ip TEXT, " +
        "username TEXT, " +
        "path TEXT, " +
        "detail TEXT, " +
        "created_at INTEGER NOT NULL)"
    ),
    db.prepare("CREATE INDEX IF NOT EXISTS idx_security_events_created ON security_events(created_at DESC)")
  ]);
  securitySchemaByDb.add(db);
}

export function inspectEdgeWafRequest(request, url) {
  const method = String(request?.method || "GET").toUpperCase();
  if (!ALLOWED_HTTP_METHODS.has(method)) {
    return {
      blocked: true,
      status: 405,
      code: "method_not_allowed",
      message: "不支援此 HTTP 請求方法。",
      eventType: "illegal_method",
      severity: "medium",
      detail: `Blocked HTTP method ${method}`
    };
  }

  const rawUrl = String(request?.url || "");
  if (rawUrl.length > MAX_REQUEST_URI_LENGTH) {
    return {
      blocked: true,
      status: 414,
      code: "uri_too_long",
      message: "請求網址過長，已被安全防火牆攔截。",
      eventType: "uri_too_long",
      severity: "medium",
      detail: `URI length ${rawUrl.length} exceeded ${MAX_REQUEST_URI_LENGTH}`
    };
  }

  const rawPath = String(url?.pathname || "/");
  const rawSearch = String(url?.search || "");
  const combinedRaw = `${rawPath}${rawSearch}`;

  if (/%00|[\x00-\x1f\x7f]/.test(combinedRaw)) {
    return {
      blocked: true,
      status: 400,
      code: "security_blocked",
      message: "偵測到異常控制字元，請求已被安全防火牆攔截。",
      eventType: "null_byte_probe",
      severity: "high",
      detail: "Control char or null-byte injection attempt"
    };
  }

  if (PATH_TRAVERSAL_RE.test(combinedRaw)) {
    return {
      blocked: true,
      status: 403,
      code: "security_blocked",
      message: "偵測到路徑穿越企圖，請求已被安全防火牆攔截。",
      eventType: "path_traversal",
      severity: "high",
      detail: `Path traversal probe: ${rawPath.slice(0, 120)}`
    };
  }

  let decodedCombined = combinedRaw;
  try {
    decodedCombined = decodeURIComponent(combinedRaw);
  } catch {
    // Keep raw value; malformed URI segments are still checked by routes/handlers
  }

  if (SCANNER_PATH_RE.test(rawPath) || SCANNER_PATH_RE.test(decodedCombined.split("?")[0])) {
    return {
      blocked: true,
      status: 403,
      code: "security_blocked",
      message: "偵測到敏感檔案或漏洞掃描，請求已被安全防火牆攔截。",
      eventType: "waf_scanner_probe",
      severity: "high",
      detail: `Blocked scanner target: ${rawPath.slice(0, 120)}`
    };
  }

  if (INJECTION_PROBE_RE.test(decodedCombined) || INJECTION_PROBE_RE.test(combinedRaw)) {
    return {
      blocked: true,
      status: 403,
      code: "security_blocked",
      message: "偵測到惡意注入特徵，請求已被安全防火牆攔截。",
      eventType: "waf_injection_probe",
      severity: "critical",
      detail: `Injection signature in ${rawPath.slice(0, 120)}`
    };
  }

  const ua = String(request?.headers?.get("User-Agent") || "");
  if (ua && BAD_BOT_UA_RE.test(ua)) {
    return {
      blocked: true,
      status: 403,
      code: "security_blocked",
      message: "偵測到自動化漏洞掃描工具，請求已被安全防火牆攔截。",
      eventType: "waf_bad_bot",
      severity: "high",
      detail: `Blocked exploit scanner UA: ${ua.slice(0, 80)}`
    };
  }

  return { blocked: false };
}

export async function getSecurityPolicy(db, now = Date.now()) {
  if (!db) {
    return { defenseLevel: "normal", updatedAt: 0, updatedBy: null };
  }
  const cached = securityPolicyCacheByDb.get(db);
  if (cached && now - cached.fetchedAt < SECURITY_POLICY_CACHE_TTL_MS) {
    return cached.value;
  }
  let row = null;
  try {
    row = await db
      .prepare("SELECT defense_level, updated_at, updated_by FROM security_policy WHERE id = 1 LIMIT 1")
      .first();
    securitySchemaByDb.add(db);
  } catch (err) {
    if (!securitySchemaByDb.has(db) && /no such table/i.test(String(err?.message || ""))) {
      await ensureSecuritySchema(db);
      row = await db
        .prepare("SELECT defense_level, updated_at, updated_by FROM security_policy WHERE id = 1 LIMIT 1")
        .first()
        .catch(() => null);
    }
  }
  const rawLevel = String(row?.defense_level || "normal").trim().toLowerCase();
  const value = {
    defenseLevel: SECURITY_DEFENSE_LEVELS.includes(rawLevel) ? rawLevel : "normal",
    updatedAt: Number(row?.updated_at || 0),
    updatedBy: row?.updated_by || null
  };
  securityPolicyCacheByDb.set(db, { fetchedAt: now, value });
  return value;
}

export async function updateSecurityPolicy(db, defenseLevel, auditCtx = null, now = Date.now()) {
  await ensureSecuritySchema(db);
  const cleanLevel = String(defenseLevel || "").trim().toLowerCase();
  if (!SECURITY_DEFENSE_LEVELS.includes(cleanLevel)) {
    throw new AppError("invalid_security_policy", "防禦模式必須為 normal、elevated 或 lockdown。", 400);
  }
  const actorName = auditCtx?.actor?.username || null;
  const statements = [
    db
      .prepare(
        "INSERT INTO security_policy (id, defense_level, updated_at, updated_by) VALUES (1, ?, ?, ?) " +
          "ON CONFLICT(id) DO UPDATE SET defense_level = excluded.defense_level, updated_at = excluded.updated_at, updated_by = excluded.updated_by"
      )
      .bind(cleanLevel, now, actorName)
  ];
  if (auditCtx?.actor) {
    statements.push(
      buildAuditLogStatement(db, {
        actor: auditCtx.actor,
        action: "update_security_policy",
        detail: `切換企業安全防禦等級為 ${cleanLevel}`,
        ip: auditCtx.ip,
        now
      })
    );
  }
  await db.batch(statements);
  securityPolicyCacheByDb.delete(db);
  return getSecurityPolicy(db, now);
}

export async function recordSecurityEvent(
  db,
  { severity = "medium", eventType = "security_event", ip = "", username = null, path = "", detail = "" } = {},
  now = Date.now()
) {
  if (!db) return;
  await ensureSecuritySchema(db);
  const id = randomToken(12);
  const pruneBefore = now - SECURITY_EVENT_RETENTION_MS;
  await db
    .batch([
      db
        .prepare(
          "INSERT INTO security_events (id, severity, event_type, ip, username, path, detail, created_at) " +
            "VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
        )
        .bind(
          id,
          String(severity || "medium").slice(0, 16),
          String(eventType || "security_event").slice(0, 48),
          String(ip || "").slice(0, 64),
          username ? String(username).slice(0, 64) : null,
          String(path || "").slice(0, 200),
          String(detail || "").slice(0, 260),
          now
        ),
      db.prepare("DELETE FROM security_events WHERE created_at < ?").bind(pruneBefore)
    ])
    .catch(() => {});
}

export async function checkIpSecurityBlock(db, ip, now = Date.now()) {
  if (!db || !ip || ip === "local") return { blocked: false, retryAfterSeconds: 0, reason: "" };
  let row = null;
  try {
    row = await db
      .prepare("SELECT locked_until, reason FROM security_lockouts WHERE lock_key = ? LIMIT 1")
      .bind(`waf_ip:${ip}`)
      .first();
    securitySchemaByDb.add(db);
  } catch (err) {
    if (!securitySchemaByDb.has(db) && /no such table/i.test(String(err?.message || ""))) {
      await ensureSecuritySchema(db);
      row = await db
        .prepare("SELECT locked_until, reason FROM security_lockouts WHERE lock_key = ? LIMIT 1")
        .bind(`waf_ip:${ip}`)
        .first()
        .catch(() => null);
    }
  }
  const lockedUntil = Number(row?.locked_until || 0);
  if (lockedUntil > now) {
    return {
      blocked: true,
      retryAfterSeconds: Math.max(1, Math.ceil((lockedUntil - now) / 1000)),
      reason: String(row?.reason || "waf_auto_ban")
    };
  }
  return { blocked: false, retryAfterSeconds: 0, reason: "" };
}

export async function recordWafViolation(
  db,
  { ip = "", path = "", eventType = "waf_probe", severity = "high", detail = "", defenseLevel = "normal" } = {},
  now = Date.now()
) {
  if (!db) return { banned: false, strikes: 0 };
  await ensureSecuritySchema(db);
  await recordSecurityEvent(db, { severity, eventType, ip, path, detail }, now);
  if (!ip || ip === "local") return { banned: false, strikes: 0 };

  const lockKey = `waf_ip:${ip}`;
  const existing = await db
    .prepare("SELECT failures, locked_until, updated_at FROM security_lockouts WHERE lock_key = ? LIMIT 1")
    .bind(lockKey)
    .first()
    .catch(() => null);

  const prevUpdatedAt = Number(existing?.updated_at || 0);
  const prevFailures = now - prevUpdatedAt <= WAF_STRIKE_WINDOW_MS ? Number(existing?.failures || 0) : 0;
  const nextFailures = prevFailures + 1;
  const strikeThreshold = defenseLevel === "normal" ? 3 : 2;
  let lockedUntil = Number(existing?.locked_until || 0);
  if (nextFailures >= strikeThreshold) {
    const banMinutes = nextFailures >= strikeThreshold + 3 ? 60 : defenseLevel === "normal" ? 15 : 30;
    lockedUntil = Math.max(lockedUntil, now + banMinutes * 60 * 1000);
  }
  const reason = `WAF 自動封鎖（${eventType} · ${nextFailures} 次違規）`;

  await db
    .prepare(
      "INSERT INTO security_lockouts (lock_key, failures, locked_until, reason, updated_at) VALUES (?, ?, ?, ?, ?) " +
        "ON CONFLICT(lock_key) DO UPDATE SET failures = excluded.failures, locked_until = excluded.locked_until, reason = excluded.reason, updated_at = excluded.updated_at"
    )
    .bind(lockKey, nextFailures, lockedUntil, reason, now)
    .run()
    .catch(() => {});

  return { banned: lockedUntil > now, strikes: nextFailures, lockedUntil };
}

export async function checkLoginLockout(db, ip, normalizedUsername, now = Date.now()) {
  if (!db) return { locked: false, retryAfterSeconds: 0 };
  await ensureSecuritySchema(db);
  const keys = [];
  if (normalizedUsername) keys.push(`login_user:${normalizedUsername}`);
  if (ip && ip !== "local") keys.push(`login_ip:${ip}`);
  if (!keys.length) return { locked: false, retryAfterSeconds: 0 };

  const stmts = keys.map(k =>
    db.prepare("SELECT lock_key, locked_until, reason FROM security_lockouts WHERE lock_key = ? LIMIT 1").bind(k)
  );
  const results = await db.batch(stmts).catch(() => []);
  let maxLockedUntil = 0;
  let reason = "";
  for (const res of results) {
    const row = res?.results?.[0];
    const until = Number(row?.locked_until || 0);
    if (until > maxLockedUntil) {
      maxLockedUntil = until;
      reason = String(row?.reason || "login_lockout");
    }
  }
  if (maxLockedUntil > now) {
    return {
      locked: true,
      retryAfterSeconds: Math.max(1, Math.ceil((maxLockedUntil - now) / 1000)),
      reason
    };
  }
  return { locked: false, retryAfterSeconds: 0 };
}

async function incrementLoginLockRow(db, lockKey, { threshold1, dur1Min, threshold2, dur2Min, threshold3, dur3Min, reasonLabel }, now) {
  const existing = await db
    .prepare("SELECT failures, locked_until, updated_at FROM security_lockouts WHERE lock_key = ? LIMIT 1")
    .bind(lockKey)
    .first()
    .catch(() => null);
  const prevUpdatedAt = Number(existing?.updated_at || 0);
  const prevFailures = now - prevUpdatedAt <= LOGIN_WINDOW_MS ? Number(existing?.failures || 0) : 0;
  const failures = prevFailures + 1;
  let lockedUntil = Number(existing?.locked_until || 0);
  if (failures >= threshold3) {
    lockedUntil = Math.max(lockedUntil, now + dur3Min * 60 * 1000);
  } else if (failures >= threshold2) {
    lockedUntil = Math.max(lockedUntil, now + dur2Min * 60 * 1000);
  } else if (failures >= threshold1) {
    lockedUntil = Math.max(lockedUntil, now + dur1Min * 60 * 1000);
  }
  await db
    .prepare(
      "INSERT INTO security_lockouts (lock_key, failures, locked_until, reason, updated_at) VALUES (?, ?, ?, ?, ?) " +
        "ON CONFLICT(lock_key) DO UPDATE SET failures = excluded.failures, locked_until = excluded.locked_until, reason = excluded.reason, updated_at = excluded.updated_at"
    )
    .bind(lockKey, failures, lockedUntil, `${reasonLabel}（連續失敗 ${failures} 次）`, now)
    .run()
    .catch(() => {});
  return { failures, lockedUntil };
}

export async function recordLoginFailure(
  db,
  { ip = "", username = "", isAdminFailure = false, path = "/api/auth/login", detail = "" } = {},
  now = Date.now()
) {
  if (!db) return;
  await ensureSecuritySchema(db);
  const cleanUser = String(username || "").trim().toLowerCase();
  let userResult = { failures: 0, lockedUntil: 0 };

  if (cleanUser) {
    userResult = await incrementLoginLockRow(
      db,
      `login_user:${cleanUser}`,
      isAdminFailure
        ? { threshold1: 3, dur1Min: 15, threshold2: 6, dur2Min: 60, threshold3: 10, dur3Min: 180, reasonLabel: "管理員驗證保護鎖定" }
        : { threshold1: 5, dur1Min: 3, threshold2: 8, dur2Min: 15, threshold3: 12, dur3Min: 60, reasonLabel: "帳戶防暴力破解鎖定" },
      now
    );
  }

  if (ip && ip !== "local") {
    await incrementLoginLockRow(
      db,
      `login_ip:${ip}`,
      { threshold1: 12, dur1Min: 10, threshold2: 20, dur2Min: 30, threshold3: 30, dur3Min: 120, reasonLabel: "來源 IP 防撞庫鎖定" },
      now
    );
  }

  if (isAdminFailure || userResult.lockedUntil > now) {
    await recordSecurityEvent(
      db,
      {
        severity: isAdminFailure ? "critical" : "high",
        eventType: isAdminFailure ? "admin_auth_failed" : "login_lockout",
        ip,
        username: cleanUser || null,
        path,
        detail: detail || (isAdminFailure ? "管理員驗證失敗" : `連續登入失敗 ${userResult.failures} 次觸發鎖定`)
      },
      now
    );
  }
}

export async function clearLoginFailures(db, username) {
  if (!db) return;
  const cleanUser = String(username || "").trim().toLowerCase();
  if (!cleanUser) return;
  await ensureSecuritySchema(db);
  await db
    .prepare("DELETE FROM security_lockouts WHERE lock_key = ?")
    .bind(`login_user:${cleanUser}`)
    .run()
    .catch(() => {});
}

export async function blockIpManually(
  db,
  rawIp,
  { durationMinutes = 60, reason = "管理員手動封鎖", actor = null, actorIp = "" } = {},
  now = Date.now()
) {
  await ensureSecuritySchema(db);
  const ip = String(rawIp || "").trim().slice(0, 64);
  if (!ip || ip === "local" || !VALID_IP_RE.test(ip)) {
    throw new AppError("invalid_ip", "請輸入有效嘅 IPv4 或 IPv6 位址。", 400);
  }
  if (actorIp && ip === actorIp) {
    throw new AppError("invalid_ip", "唔可以封鎖你目前自己正在使用嘅管理員 IP。", 400);
  }
  const mins = Number.isFinite(Number(durationMinutes))
    ? Math.max(5, Math.min(1440, Math.trunc(Number(durationMinutes))))
    : 60;
  const lockedUntil = now + mins * 60 * 1000;
  const lockKey = `waf_ip:${ip}`;
  const cleanReason = String(reason || "管理員手動封鎖").trim().slice(0, 120) || "管理員手動封鎖";
  const statements = [
    db
      .prepare(
        "INSERT INTO security_lockouts (lock_key, failures, locked_until, reason, updated_at) VALUES (?, 99, ?, ?, ?) " +
          "ON CONFLICT(lock_key) DO UPDATE SET failures = 99, locked_until = excluded.locked_until, reason = excluded.reason, updated_at = excluded.updated_at"
      )
      .bind(lockKey, lockedUntil, cleanReason, now)
  ];
  if (actor) {
    statements.push(
      buildAuditLogStatement(db, {
        actor,
        action: "security_block_ip",
        detail: `手動封鎖 IP ${ip}（${mins} 分鐘：${cleanReason}）`,
        ip: actorIp,
        now
      })
    );
  }
  await db.batch(statements);
  await recordSecurityEvent(
    db,
    {
      severity: "high",
      eventType: "manual_ip_block",
      ip,
      username: actor?.username || null,
      path: "/api/admin/security/block-ip",
      detail: `${cleanReason}（${mins} 分鐘）`
    },
    now
  );
  return { lockKey, ip, lockedUntil, durationMinutes: mins, reason: cleanReason };
}

export async function unlockSecurityLockout(db, rawLockKey, { actor = null, actorIp = "" } = {}, now = Date.now()) {
  await ensureSecuritySchema(db);
  const lockKey = String(rawLockKey || "").trim().slice(0, 128);
  if (!lockKey || !/^(?:waf_ip|login_ip|login_user):/.test(lockKey)) {
    throw new AppError("invalid_target", "無效嘅鎖定目標識別碼。", 400);
  }
  const statements = [db.prepare("DELETE FROM security_lockouts WHERE lock_key = ?").bind(lockKey)];
  if (actor) {
    statements.push(
      buildAuditLogStatement(db, {
        actor,
        action: "security_unlock",
        detail: `解除安全鎖定 ${lockKey}`,
        ip: actorIp,
        now
      })
    );
  }
  await db.batch(statements);
  return { unlocked: lockKey };
}

export async function getSecurityDashboardSnapshot(db, env, now = Date.now()) {
  const policy = await getSecurityPolicy(db, now);
  const since24h = now - 24 * 60 * 60 * 1000;
  let blocked24h = 0;
  let critical24h = 0;
  let activeLockouts = [];
  let recentEvents = [];

  if (db) {
    await ensureSecuritySchema(db);
    const [count24Res, crit24Res, lockoutsRes, eventsRes] = await db.batch([
      db.prepare("SELECT COUNT(*) AS n FROM security_events WHERE created_at >= ?").bind(since24h),
      db
        .prepare("SELECT COUNT(*) AS n FROM security_events WHERE created_at >= ? AND severity = 'critical'")
        .bind(since24h),
      db
        .prepare(
          "SELECT lock_key, failures, locked_until, reason, updated_at FROM security_lockouts " +
            "WHERE locked_until > ? ORDER BY locked_until DESC LIMIT 30"
        )
        .bind(now),
      db
        .prepare(
          "SELECT id, severity, event_type, ip, username, path, detail, created_at FROM security_events " +
            "ORDER BY created_at DESC LIMIT 25"
        )
    ]);
    blocked24h = Number(count24Res?.results?.[0]?.n || 0);
    critical24h = Number(crit24Res?.results?.[0]?.n || 0);
    activeLockouts = (lockoutsRes?.results || []).map(row => ({
      lockKey: row.lock_key,
      failures: Number(row.failures || 0),
      lockedUntil: Number(row.locked_until || 0),
      remainingSec: Math.max(0, Math.ceil((Number(row.locked_until || 0) - now) / 1000)),
      reason: row.reason || "",
      updatedAt: Number(row.updated_at || 0)
    }));
    recentEvents = (eventsRes?.results || []).map(row => ({
      id: row.id,
      severity: row.severity,
      eventType: row.event_type,
      ip: row.ip || "",
      username: row.username || null,
      path: row.path || "",
      detail: row.detail || "",
      createdAt: Number(row.created_at || 0)
    }));
  }

  return {
    defenseLevel: policy.defenseLevel,
    updatedAt: policy.updatedAt,
    updatedBy: policy.updatedBy,
    blocked24h,
    critical24h,
    activeLockoutsCount: activeLockouts.length,
    activeLockouts,
    recentEvents,
    layers: {
      hstsPreload: true,
      corpCoopIsolation: true,
      cspObjectNone: true,
      edgeWafScannerShield: true,
      jsonProtoSanitizer: true,
      d1DistributedLockout: Boolean(db),
      timingSafeAuth: true,
      turnstileBotDefense: Boolean(env?.TURNSTILE_SECRET && env?.TURNSTILE_SITEKEY)
    }
  };
}
