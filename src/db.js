import { AppError } from "./http.js";
import {
  constantTimeEqualBytes,
  constantTimeEqualSecrets,
  fromBase64,
  generateResetCode,
  hashPasswordV2,
  hashResetCode,
  normalizeResetCode,
  randomToken,
  sha256Base64,
  toBase64,
  validatePassword,
  validateUsername
} from "./crypto.js";

export const SESSION_COOKIE_NAME = "chatdog_session";
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;
export const CHAT_DAILY_LIMIT_MEMBER = 40;
export const CHAT_DAILY_LIMIT_ADMIN = 120;
export const IMAGE_DAILY_LIMIT_MEMBER = 8;
export const IMAGE_DAILY_LIMIT_ADMIN = 15;
export const GLOBAL_DAILY_CHAT_BUDGET = 400;
export const GLOBAL_DAILY_IMAGE_BUDGET = 30;
export const SMART_QUOTA_MODES = ["auto", "relaxed", "balanced", "guard"];
const PRESSURE_WINDOW_MS = 15 * 60 * 1000;
const PRESSURE_RECOVERY_MS = 20 * 60 * 1000;
const PRESSURE_GUARD_THRESHOLD = 3;
export const SMART_QUOTA_TIERS = {
  relaxed: {
    key: "relaxed",
    label: "充裕模式",
    memberChat: 80,
    adminChat: 240,
    memberImage: IMAGE_DAILY_LIMIT_MEMBER,
    adminImage: IMAGE_DAILY_LIMIT_ADMIN
  },
  balanced: {
    key: "balanced",
    label: "平衡模式",
    memberChat: CHAT_DAILY_LIMIT_MEMBER,
    adminChat: CHAT_DAILY_LIMIT_ADMIN,
    memberImage: IMAGE_DAILY_LIMIT_MEMBER,
    adminImage: IMAGE_DAILY_LIMIT_ADMIN
  },
  guard: {
    key: "guard",
    label: "保護模式",
    memberChat: 20,
    adminChat: 60,
    memberImage: 4,
    adminImage: 8
  }
};
const MAX_SAFE_MILLIS = 8.64e15;
let usageQuotaSchemaEnsured = false;

export function resetUsageQuotaSchemaCacheForTests() {
  usageQuotaSchemaEnsured = false;
}

export function getQuotaUtcDayKey(now = Date.now()) {
  return new Date(now).toISOString().slice(0, 10);
}

export function getPressureBucketKeys(now = Date.now()) {
  const idx = Math.floor(now / PRESSURE_WINDOW_MS);
  return {
    currentKey: `pressures:15m:${idx}`,
    prevKey: `pressures:15m:${idx - 1}`
  };
}

export function getDefaultDailyLimits(role, tier = "balanced") {
  const cfg = SMART_QUOTA_TIERS[tier] || SMART_QUOTA_TIERS.balanced;
  const isAdmin = role === "admin";
  return {
    chatLimit: isAdmin ? cfg.adminChat : cfg.memberChat,
    imageLimit: isAdmin ? cfg.adminImage : cfg.memberImage
  };
}

export function computeSmartQuotaSnapshot(
  {
    dayKey,
    policyRow = null,
    globalChatUsed = 0,
    globalImageUsed = 0,
    curPressureCount = 0,
    prevPressureCount = 0
  } = {},
  now = Date.now()
) {
  const rawMode = String(policyRow?.mode || "auto").trim().toLowerCase();
  const mode = SMART_QUOTA_MODES.includes(rawMode) ? rawMode : "auto";
  const lastPressureAt = Number(policyRow?.last_pressure_at || 0);
  const ageSincePressure = lastPressureAt > 0 ? Math.max(0, now - lastPressureAt) : Infinity;
  const recentPressures =
    Number(curPressureCount || 0) + (ageSincePressure <= PRESSURE_WINDOW_MS ? Number(prevPressureCount || 0) : 0);

  let effectiveTier = "balanced";
  let reason = "normal_traffic";
  if (mode !== "auto") {
    effectiveTier = mode;
    reason = "manual_override";
  } else if (
    globalChatUsed >= Math.round(GLOBAL_DAILY_CHAT_BUDGET * 0.8) ||
    globalImageUsed >= Math.round(GLOBAL_DAILY_IMAGE_BUDGET * 0.8) ||
    (recentPressures >= PRESSURE_GUARD_THRESHOLD && ageSincePressure < PRESSURE_RECOVERY_MS)
  ) {
    effectiveTier = "guard";
    reason = recentPressures >= PRESSURE_GUARD_THRESHOLD ? "upstream_pressure" : "high_global_usage";
  } else if (
    recentPressures === 0 &&
    globalChatUsed < Math.round(GLOBAL_DAILY_CHAT_BUDGET * 0.5) &&
    globalImageUsed < Math.round(GLOBAL_DAILY_IMAGE_BUDGET * 0.5) &&
    ageSincePressure >= PRESSURE_RECOVERY_MS
  ) {
    effectiveTier = "relaxed";
    reason = "ample_capacity";
  }

  const tierCfg = SMART_QUOTA_TIERS[effectiveTier] || SMART_QUOTA_TIERS.balanced;
  return {
    dayKey: dayKey || getQuotaUtcDayKey(now),
    mode,
    effectiveTier: tierCfg.key,
    tierLabel: tierCfg.label,
    reason,
    globalChatUsed: Number(globalChatUsed || 0),
    globalChatBudget: GLOBAL_DAILY_CHAT_BUDGET,
    globalImageUsed: Number(globalImageUsed || 0),
    globalImageBudget: GLOBAL_DAILY_IMAGE_BUDGET,
    recentPressures,
    lastPressureAt,
    memberChatLimit: tierCfg.memberChat,
    adminChatLimit: tierCfg.adminChat,
    memberImageLimit: tierCfg.memberImage,
    adminImageLimit: tierCfg.adminImage,
    updatedAt: Number(policyRow?.updated_at || 0),
    updatedBy: policyRow?.updated_by || null
  };
}

export async function ensureUsageQuotaSchema(db) {
  if (usageQuotaSchemaEnsured || !db) return;
  await db.batch([
    db.prepare(
      "CREATE TABLE IF NOT EXISTS chat_quota_daily (" +
        "scope_key TEXT PRIMARY KEY, " +
        "count INTEGER NOT NULL DEFAULT 0, " +
        "updated_at INTEGER NOT NULL)"
    ),
    db.prepare(
      "CREATE TABLE IF NOT EXISTS image_quota_daily (" +
        "scope_key TEXT PRIMARY KEY, " +
        "count INTEGER NOT NULL DEFAULT 0, " +
        "updated_at INTEGER NOT NULL)"
    ),
    db.prepare(
      "CREATE TABLE IF NOT EXISTS usage_limits (" +
        "user_id TEXT PRIMARY KEY, " +
        "chat_limit INTEGER, " +
        "image_limit INTEGER, " +
        "updated_at INTEGER NOT NULL)"
    ),
    db.prepare(
      "CREATE TABLE IF NOT EXISTS smart_quota_policy (" +
        "id INTEGER PRIMARY KEY CHECK (id = 1), " +
        "mode TEXT NOT NULL DEFAULT 'auto', " +
        "last_pressure_at INTEGER NOT NULL DEFAULT 0, " +
        "updated_at INTEGER NOT NULL, " +
        "updated_by TEXT)"
    ),
    db.prepare(
      "CREATE TABLE IF NOT EXISTS smart_quota_pressure (" +
        "bucket_key TEXT PRIMARY KEY, " +
        "count INTEGER NOT NULL DEFAULT 0, " +
        "updated_at INTEGER NOT NULL)"
    )
  ]);
  usageQuotaSchemaEnsured = true;
}

export async function getSmartQuotaState(db, now = Date.now()) {
  const dayKey = getQuotaUtcDayKey(now);
  if (!db) return computeSmartQuotaSnapshot({ dayKey }, now);
  await ensureUsageQuotaSchema(db);
  const globalKey = `global:${dayKey}`;
  const { currentKey, prevKey } = getPressureBucketKeys(now);
  const [policyRes, chatRes, imgRes, curPresRes, prevPresRes] = await db.batch([
    db.prepare("SELECT mode, last_pressure_at, updated_at, updated_by FROM smart_quota_policy WHERE id = 1 LIMIT 1"),
    db.prepare("SELECT count FROM chat_quota_daily WHERE scope_key = ? LIMIT 1").bind(globalKey),
    db.prepare("SELECT count FROM image_quota_daily WHERE scope_key = ? LIMIT 1").bind(globalKey),
    db.prepare("SELECT count FROM smart_quota_pressure WHERE bucket_key = ? LIMIT 1").bind(currentKey),
    db.prepare("SELECT count FROM smart_quota_pressure WHERE bucket_key = ? LIMIT 1").bind(prevKey)
  ]);
  return computeSmartQuotaSnapshot(
    {
      dayKey,
      policyRow: policyRes?.results?.[0] || null,
      globalChatUsed: Number(chatRes?.results?.[0]?.count || 0),
      globalImageUsed: Number(imgRes?.results?.[0]?.count || 0),
      curPressureCount: Number(curPresRes?.results?.[0]?.count || 0),
      prevPressureCount: Number(prevPresRes?.results?.[0]?.count || 0)
    },
    now
  );
}

export async function recordUpstreamQuotaPressure(db, now = Date.now()) {
  if (!db) return;
  await ensureUsageQuotaSchema(db);
  const { currentKey } = getPressureBucketKeys(now);
  const staleBefore = now - 2 * 60 * 60 * 1000;
  await db
    .batch([
      db
        .prepare(
          "INSERT INTO smart_quota_pressure (bucket_key, count, updated_at) VALUES (?, 1, ?) " +
            "ON CONFLICT(bucket_key) DO UPDATE SET count = smart_quota_pressure.count + 1, updated_at = excluded.updated_at"
        )
        .bind(currentKey, now),
      db
        .prepare(
          "INSERT INTO smart_quota_policy (id, mode, last_pressure_at, updated_at, updated_by) VALUES (1, 'auto', ?, ?, NULL) " +
            "ON CONFLICT(id) DO UPDATE SET last_pressure_at = excluded.last_pressure_at"
        )
        .bind(now, now),
      db.prepare("DELETE FROM smart_quota_pressure WHERE updated_at < ?").bind(staleBefore)
    ])
    .catch(() => {});
}

export async function updateSmartQuotaMode(db, mode, auditCtx = null, now = Date.now()) {
  await ensureUsageQuotaSchema(db);
  const cleanMode = String(mode || "").trim().toLowerCase();
  if (!SMART_QUOTA_MODES.includes(cleanMode)) {
    throw new AppError("invalid_smart_quota_mode", "智能配額模式必須為 auto、relaxed、balanced 或 guard。", 400);
  }
  const actorName = auditCtx?.actor?.username || null;
  const statements = [
    db
      .prepare(
        "INSERT INTO smart_quota_policy (id, mode, last_pressure_at, updated_at, updated_by) VALUES (1, ?, 0, ?, ?) " +
          "ON CONFLICT(id) DO UPDATE SET mode = excluded.mode, updated_at = excluded.updated_at, updated_by = excluded.updated_by"
      )
      .bind(cleanMode, now, actorName)
  ];
  if (auditCtx?.actor) {
    statements.push(
      buildAuditLogStatement(db, {
        actor: auditCtx.actor,
        action: "update_smart_quota",
        detail: `切換全站智能配額模式為 ${cleanMode}`,
        ip: auditCtx.ip,
        now
      })
    );
  }
  await db.batch(statements);
  return getSmartQuotaState(db, now);
}

export async function getUserEffectiveQuotaLimits(db, user, now = Date.now(), smartState = null) {
  const smart = smartState || (await getSmartQuotaState(db, now).catch(() => computeSmartQuotaSnapshot({}, now)));
  const defaults = getDefaultDailyLimits(user?.role, smart.effectiveTier);
  if (!db || !user?.id) {
    return { ...defaults, custom: false, smartTier: smart.effectiveTier, smartMode: smart.mode };
  }
  await ensureUsageQuotaSchema(db);
  const row = await db
    .prepare("SELECT chat_limit, image_limit FROM usage_limits WHERE user_id = ? LIMIT 1")
    .bind(user.id)
    .first()
    .catch(() => null);
  const customChat = Number.isInteger(row?.chat_limit) && row.chat_limit > 0 ? row.chat_limit : null;
  const customImage = Number.isInteger(row?.image_limit) && row.image_limit > 0 ? row.image_limit : null;
  return {
    chatLimit: customChat ?? defaults.chatLimit,
    imageLimit: customImage ?? defaults.imageLimit,
    custom: Boolean(customChat !== null || customImage !== null),
    smartTier: smart.effectiveTier,
    smartMode: smart.mode
  };
}

export async function reserveDailyChatQuota(db, user, now = Date.now()) {
  if (!db || !user?.id) return null;
  await ensureUsageQuotaSchema(db);
  const dayKey = getQuotaUtcDayKey(now);
  const scopeKey = `user:${user.id}:${dayKey}`;
  const globalKey = `global:${dayKey}`;
  const { chatLimit } = await getUserEffectiveQuotaLimits(db, user, now);

  const res = await db
    .prepare(
      "INSERT INTO chat_quota_daily (scope_key, count, updated_at) VALUES (?, 1, ?) " +
        "ON CONFLICT(scope_key) DO UPDATE SET count = chat_quota_daily.count + 1, updated_at = excluded.updated_at " +
        "WHERE chat_quota_daily.count < ?"
    )
    .bind(scopeKey, now, chatLimit)
    .run();

  if (!res?.meta?.changes) {
    throw new AppError(
      "daily_chat_quota_exceeded",
      `今日帳戶 AI 對話免費額度已用完（每日上限 ${chatLimit} 次），聽日 00:00 UTC 自動重置。`,
      429
    );
  }
  await db
    .prepare(
      "INSERT INTO chat_quota_daily (scope_key, count, updated_at) VALUES (?, 1, ?) " +
        "ON CONFLICT(scope_key) DO UPDATE SET count = chat_quota_daily.count + 1, updated_at = excluded.updated_at"
    )
    .bind(globalKey, now)
    .run()
    .catch(() => {});
  return { scopeKey, globalKey, chatLimit };
}

export async function rollbackDailyChatQuota(db, reservation, now = Date.now()) {
  if (!db || !reservation?.scopeKey) return;
  const stmts = [
    db
      .prepare("UPDATE chat_quota_daily SET count = MAX(0, count - 1), updated_at = ? WHERE scope_key = ?")
      .bind(now, reservation.scopeKey)
  ];
  if (reservation.globalKey) {
    stmts.push(
      db
        .prepare("UPDATE chat_quota_daily SET count = MAX(0, count - 1), updated_at = ? WHERE scope_key = ?")
        .bind(now, reservation.globalKey)
    );
  }
  await db.batch(stmts).catch(() => {});
}

export async function getUserDailyUsageSummary(db, user, now = Date.now(), precomputedSmart = null) {
  const smart = precomputedSmart || (await getSmartQuotaState(db, now).catch(() => computeSmartQuotaSnapshot({}, now)));
  const defaults = getDefaultDailyLimits(user?.role, smart.effectiveTier);
  const dayKey = getQuotaUtcDayKey(now);
  if (!db || !user?.id) {
    return {
      dayKey,
      chatUsed: 0,
      chatLimit: defaults.chatLimit,
      chatRemaining: defaults.chatLimit,
      imageUsed: 0,
      imageLimit: defaults.imageLimit,
      imageRemaining: defaults.imageLimit,
      custom: false,
      smartTier: smart.effectiveTier,
      smartMode: smart.mode
    };
  }
  await ensureUsageQuotaSchema(db);
  const scopeKey = `user:${user.id}:${dayKey}`;
  const [limitsRow, chatRow, imageRow] = await db.batch([
    db.prepare("SELECT chat_limit, image_limit FROM usage_limits WHERE user_id = ? LIMIT 1").bind(user.id),
    db.prepare("SELECT count FROM chat_quota_daily WHERE scope_key = ? LIMIT 1").bind(scopeKey),
    db.prepare("SELECT count FROM image_quota_daily WHERE scope_key = ? LIMIT 1").bind(scopeKey)
  ]);
  const lim = limitsRow?.results?.[0];
  const customChat = Number.isInteger(lim?.chat_limit) && lim.chat_limit > 0 ? lim.chat_limit : null;
  const customImage = Number.isInteger(lim?.image_limit) && lim.image_limit > 0 ? lim.image_limit : null;
  const chatLimit = customChat ?? defaults.chatLimit;
  const imageLimit = customImage ?? defaults.imageLimit;
  const chatUsed = Number(chatRow?.results?.[0]?.count || 0);
  const imageUsed = Number(imageRow?.results?.[0]?.count || 0);
  return {
    dayKey,
    chatUsed,
    chatLimit,
    chatRemaining: Math.max(0, chatLimit - chatUsed),
    imageUsed,
    imageLimit,
    imageRemaining: Math.max(0, imageLimit - imageUsed),
    custom: Boolean(customChat !== null || customImage !== null),
    smartTier: smart.effectiveTier,
    smartMode: smart.mode
  };
}

export function toSafeMillis(value, fallback = Date.now()) {
  if (typeof value === "number") {
    return Number.isFinite(value) && value > 0 && value < MAX_SAFE_MILLIS ? Math.trunc(value) : fallback;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return fallback;
    if (/^\d{1,16}$/.test(trimmed)) {
      const numeric = Number(trimmed);
      return Number.isFinite(numeric) && numeric > 0 && numeric < MAX_SAFE_MILLIS
        ? Math.trunc(numeric)
        : fallback;
    }
    const parsed = Date.parse(trimmed);
    return Number.isFinite(parsed) && parsed > 0 && parsed < MAX_SAFE_MILLIS ? Math.trunc(parsed) : fallback;
  }
  return fallback;
}

export async function assertAdminCode(
  env,
  adminCode,
  { invalidStatus = 403, invalidMessage = "管理員確認密碼不正確。" } = {}
) {
  if (!env?.CHATDOG_ADMIN_PASSWORD) {
    throw new AppError("admin_setup_required", "管理員確認密碼尚未設定，請稍後再試。", 503);
  }
  if (!(await constantTimeEqualSecrets(adminCode, env.CHATDOG_ADMIN_PASSWORD))) {
    throw new AppError("admin_verification_failed", invalidMessage, invalidStatus);
  }
}

export function requireDb(env) {
  if (!env?.DB) {
    throw new AppError("storage_unavailable", "Cloudflare 帳戶資料庫尚未連接。", 503);
  }
  return env.DB;
}

export function toPublicUser(row) {
  return {
    id: row.id,
    username: row.username,
    role: row.role === "admin" ? "admin" : "member",
    status: row.status,
    createdAt: Number(row.created_at) || 0
  };
}

export function readSessionCookie(request) {
  const cookieHeader = request.headers.get("Cookie") || "";
  for (const part of cookieHeader.split(";")) {
    const trimmed = part.trim();
    if (trimmed.startsWith(`${SESSION_COOKIE_NAME}=`)) {
      try {
        return decodeURIComponent(trimmed.slice(SESSION_COOKIE_NAME.length + 1));
      } catch {
        return "";
      }
    }
  }
  return "";
}

export function buildSessionCookieHeader(request, token, maxAgeSeconds = SESSION_MAX_AGE_SECONDS) {
  const isHttps = new URL(request.url).protocol === "https:";
  const attributes = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    `Max-Age=${maxAgeSeconds}`,
    "HttpOnly",
    "SameSite=Lax"
  ];
  if (isHttps) attributes.push("Secure");
  return attributes.join("; ");
}

const SESSION_PRUNE_INTERVAL_MS = 5 * 60 * 1000;
let lastSessionPruneAt = 0;

function scheduleSessionPrune(db, now, ctx) {
  if (!db || !ctx || typeof ctx.waitUntil !== "function") return;
  if (now - lastSessionPruneAt < SESSION_PRUNE_INTERVAL_MS) return;
  lastSessionPruneAt = now;
  ctx.waitUntil(
    db
      .prepare("DELETE FROM sessions WHERE expires_at <= ?")
      .bind(now)
      .run()
      .catch(() => {})
  );
}

export function buildAuditLogStatement(db, { actor, action, targetUserId = null, targetUsername = null, detail = "", ip = "", now = Date.now() }) {
  return db
    .prepare(
      "INSERT INTO admin_audit_logs (id, actor_id, actor_username, action, target_user_id, target_username, detail, ip, created_at) " +
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
    )
    .bind(
      crypto.randomUUID(),
      String(actor?.id || "system"),
      String(actor?.username || "system"),
      String(action || "unknown").slice(0, 48),
      targetUserId ? String(targetUserId) : null,
      targetUsername ? String(targetUsername).slice(0, 64) : null,
      String(detail || "").slice(0, 240),
      String(ip || "").slice(0, 64),
      now
    );
}

export async function createSession(request, db, userId, ctx = null) {
  const now = Date.now();
  const expiresAt = now + SESSION_TTL_MS;
  const token = randomToken(32);
  const tokenHash = await sha256Base64(token);

  await db
    .prepare("INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)")
    .bind(tokenHash, userId, expiresAt, now)
    .run();

  scheduleSessionPrune(db, now, ctx);

  return {
    token,
    cookie: buildSessionCookieHeader(request, token, SESSION_MAX_AGE_SECONDS)
  };
}

export async function buildSessionInsert(request, db, userId, now = Date.now()) {
  const expiresAt = now + SESSION_TTL_MS;
  const token = randomToken(32);
  const tokenHash = await sha256Base64(token);
  return {
    statement: db
      .prepare(
        "INSERT INTO sessions (token_hash, user_id, expires_at, created_at) " +
          "SELECT ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM users WHERE id = ? AND status = 'active')"
      )
      .bind(tokenHash, userId, expiresAt, now, userId),
    session: {
      token,
      cookie: buildSessionCookieHeader(request, token, SESSION_MAX_AGE_SECONDS)
    }
  };
}

export async function deleteSessionByRequest(request, db) {
  const token = readSessionCookie(request);
  if (token && db) {
    const tokenHash = await sha256Base64(token);
    await db.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(tokenHash).run();
  }
  return buildSessionCookieHeader(request, "", 0);
}

export async function getSessionUser(request, env) {
  const token = readSessionCookie(request);
  if (!token || !env?.DB) return null;
  const tokenHash = await sha256Base64(token);
  const row = await env.DB.prepare(
    "SELECT u.id, u.username, u.role, u.status, u.created_at " +
      "FROM sessions s JOIN users u ON u.id = s.user_id " +
      "WHERE s.token_hash = ? AND s.expires_at > ? LIMIT 1"
  )
    .bind(tokenHash, Date.now())
    .first();

  if (!row || row.status !== "active") return null;
  return {
    ...row,
    role: row.role === "admin" ? "admin" : "member"
  };
}

export async function requireAdminUser(request, env) {
  const user = await getSessionUser(request, env);
  if (!user || user.role !== "admin") {
    throw new AppError("admin_only", "只有管理員可以使用後台。", 403);
  }
  return user;
}

export async function createUserAccount(env, rawUsername, rawPassword, adminCode) {
  const db = requireDb(env);
  const cleanUsername = validateUsername(rawUsername);
  const password = validatePassword(rawPassword);

  const isHayden = cleanUsername.toLowerCase() === "hayden";
  if (isHayden) {
    await assertAdminCode(env, adminCode);
  }

  const existing = await db
    .prepare("SELECT id FROM users WHERE username = ? COLLATE NOCASE LIMIT 1")
    .bind(cleanUsername)
    .first();
  if (existing) {
    throw new AppError("username_exists", "呢個用戶名已經存在。", 409);
  }

  const salt = crypto.getRandomValues(new Uint8Array(32));
  const hash = await hashPasswordV2(password, salt);
  const now = Date.now();
  const user = {
    id: crypto.randomUUID(),
    username: isHayden ? "Hayden" : cleanUsername,
    role: isHayden ? "admin" : "member",
    status: "active",
    created_at: now,
    updated_at: now
  };

  try {
    await db
      .prepare(
        "INSERT INTO users (id, username, password_salt, password_hash, role, status, created_at, updated_at) " +
          "VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
      )
      .bind(
        user.id,
        user.username,
        toBase64(salt),
        toBase64(hash),
        user.role,
        user.status,
        now,
        now
      )
      .run();
  } catch (error) {
    const msg = String(error?.message || "");
    if (/unique|constraint/i.test(msg)) {
      throw new AppError("username_exists", "呢個用戶名已經存在。", 409);
    }
    throw new AppError("server_error", "Cloudflare 資料庫寫入失敗，請稍後再試。", 500);
  }

  return user;
}

export async function authenticateUser(env, rawUsername, rawPassword, adminCode) {
  const db = requireDb(env);
  if (typeof rawUsername !== "string" || typeof rawPassword !== "string") {
    throw new AppError("invalid_credentials", "用戶名或密碼不正確。", 401);
  }
  const cleanUsername = rawUsername.trim();
  if (!cleanUsername || cleanUsername.length > 64 || !rawPassword || rawPassword.length > 1024) {
    throw new AppError("invalid_credentials", "用戶名或密碼不正確。", 401);
  }

  const row = await db
    .prepare(
      "SELECT id, username, password_salt, password_hash, role, status, created_at " +
        "FROM users WHERE username = ? COLLATE NOCASE LIMIT 1"
    )
    .bind(cleanUsername)
    .first();

  if (!row) {
    // Constant-time anti-enumeration timing shield: perform dummy PBKDF2 derivation even for unknown usernames
    await hashPasswordV2(rawPassword, new Uint8Array(32).fill(0x5a)).catch(() => {});
    throw new AppError("account_not_found", "搵唔到呢個帳戶，請先建立帳戶。", 404);
  }

  let saltBytes;
  let savedHash;
  try {
    saltBytes = fromBase64(row.password_salt);
    savedHash = fromBase64(row.password_hash);
  } catch {
    throw new AppError("server_error", "帳戶資料格式異常，請聯絡管理員。", 500);
  }

  if (saltBytes.length === 16) {
    throw new AppError(
      "password_upgrade_required",
      "此帳戶需先升級密碼，請開啟 /api/auth/upgrade。",
      409
    );
  }

  // Always verify account password before checking admin secret or account status
  const candidateHash = await hashPasswordV2(rawPassword, saltBytes);
  if (!constantTimeEqualBytes(candidateHash, savedHash)) {
    throw new AppError("invalid_credentials", "用戶名或密碼不正確。", 401);
  }

  if (row.status !== "active") {
    throw new AppError("account_disabled", "呢個帳戶暫時未能使用，請聯絡管理員。", 403);
  }

  if (row.role === "admin") {
    await assertAdminCode(env, adminCode);
  }

  return row;
}

export async function rotatePasswordAndRevokeState(
  request,
  db,
  userId,
  newPassword,
  now = Date.now(),
  ctx = null,
  { prevSalt = null, prevHash = null } = {}
) {
  const salt = crypto.getRandomValues(new Uint8Array(32));
  const hash = await hashPasswordV2(newPassword, salt);
  const { statement: insertSessionStmt, session } = await buildSessionInsert(request, db, userId, now);

  const updateUserStmt =
    prevSalt && prevHash
      ? db
          .prepare(
            "UPDATE users SET password_salt = ?, password_hash = ?, updated_at = ? " +
              "WHERE id = ? AND status = 'active' AND password_salt = ? AND password_hash = ?"
          )
          .bind(toBase64(salt), toBase64(hash), now, userId, prevSalt, prevHash)
      : db
          .prepare("UPDATE users SET password_salt = ?, password_hash = ?, updated_at = ? WHERE id = ? AND status = 'active'")
          .bind(toBase64(salt), toBase64(hash), now, userId);

  const results = await db.batch([
    updateUserStmt,
    db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(userId),
    db
      .prepare(
        "UPDATE password_reset_requests SET status = 'expired', code_hash = NULL, code_expires_at = NULL, updated_at = ? " +
          "WHERE user_id = ? AND status IN ('pending', 'approved')"
      )
      .bind(now, userId),
    insertSessionStmt
  ]);

  if (!results?.[0]?.meta?.changes) {
    if (prevSalt && prevHash) {
      const current = await db.prepare("SELECT status FROM users WHERE id = ? LIMIT 1").bind(userId).first();
      if (current && current.status === "active") {
        throw new AppError("password_conflict", "帳戶密碼已被更改，請重新整理後再試。", 409);
      }
    }
    throw new AppError("account_disabled", "呢個帳戶暫時未能使用，請聯絡管理員。", 403);
  }
  scheduleSessionPrune(db, now, ctx);
  return session;
}

export function normalizeLegacyConversations(entries) {
  const found = new Map();
  const safeEntries = Array.isArray(entries) ? entries.slice(0, 100) : [];
  const defaultNow = Date.now();

  for (const entry of safeEntries) {
    if (found.size >= 100) break;
    const modeFromKey = String(entry?.key || "").toLowerCase().includes("task") ? "task" : "chat";
    const values = Array.isArray(entry?.value)
      ? entry.value
      : Array.isArray(entry?.value?.threads)
        ? entry.value.threads
        : entry?.value && typeof entry.value === "object"
          ? [entry.value]
          : [];

    for (const raw of values) {
      if (found.size >= 100) break;
      if (!raw || typeof raw !== "object") continue;
      const mode = raw.mode === "task" || raw.mode === "chat" ? raw.mode : modeFromKey;
      const messages = [];

      if (Array.isArray(raw.messages)) {
        for (const item of raw.messages.slice(0, 500)) {
          if (!item || !["user", "assistant"].includes(item.role) || typeof item.content !== "string") continue;
          const cleanContent = item.content.trim();
          if (!cleanContent || cleanContent.length > 50000) continue;
          messages.push({
            role: item.role,
            content: cleanContent,
            at: toSafeMillis(item.at, defaultNow)
          });
        }
      } else if (Array.isArray(raw.items)) {
        for (const item of raw.items.slice(0, 500)) {
          if (!item || typeof item !== "object") continue;
          const itemAt = toSafeMillis(item.at, defaultNow);
          if (typeof item.prompt === "string" && item.prompt.trim() && item.prompt.trim().length <= 50000) {
            messages.push({ role: "user", content: item.prompt.trim(), at: itemAt });
          }
          if (typeof item.reply === "string" && item.reply.trim() && item.reply.trim().length <= 50000) {
            messages.push({ role: "assistant", content: item.reply.trim(), at: itemAt });
          }
          if (
            ["user", "assistant"].includes(item.role) &&
            typeof item.content === "string" &&
            item.content.trim() &&
            item.content.trim().length <= 50000
          ) {
            messages.push({ role: item.role, content: item.content.trim(), at: itemAt });
          }
        }
      } else if (typeof raw.prompt === "string" && typeof raw.reply === "string") {
        const prompt = raw.prompt.trim();
        const reply = raw.reply.trim();
        const itemAt = toSafeMillis(raw.at, defaultNow);
        if (prompt && prompt.length <= 50000) messages.push({ role: "user", content: prompt, at: itemAt });
        if (reply && reply.length <= 50000) messages.push({ role: "assistant", content: reply, at: itemAt });
      }

      if (!messages.length) continue;
      const firstUser = messages.find(item => item.role === "user")?.content || "對話記錄";
      const rawId = typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : crypto.randomUUID();
      const id = rawId.slice(0, 100);
      const rawTitle = typeof raw.title === "string" ? raw.title.trim() : "";
      const createdAt = toSafeMillis(raw.createdAt ?? raw.at, defaultNow);
      const updatedAt = toSafeMillis(raw.updatedAt ?? raw.at ?? createdAt, createdAt);
      found.set(id, {
        id,
        mode,
        title: (rawTitle || firstUser).slice(0, 120) || "對話記錄",
        messages: messages.slice(0, 500),
        createdAt,
        updatedAt
      });
    }
  }

  return Array.from(found.values()).slice(0, 100);
}

export async function importLegacyHistoryForUser(db, userId, entries) {
  const conversations = normalizeLegacyConversations(entries);
  const statements = [];
  for (const item of conversations) {
    const payload = JSON.stringify(item.messages);
    if (payload.length > 450000) continue;
    const digest = (await sha256Base64(`${userId}\0${item.id}`))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/g, "");
    const scopedId = `leg_${digest}`;
    statements.push(
      db
        .prepare(
          "INSERT OR IGNORE INTO conversations (id, user_id, mode, title, messages_json, created_at, updated_at) " +
            "VALUES (?, ?, ?, ?, ?, ?, ?)"
        )
        .bind(scopedId, userId, item.mode, item.title, payload, item.createdAt, item.updatedAt)
    );
  }
  if (!statements.length) return 0;

  let importedCount = 0;
  for (let i = 0; i < statements.length; i += 45) {
    const chunk = statements.slice(i, i + 45);
    const results = await db.batch(chunk);
    for (const res of results || []) {
      if (res?.meta?.changes) importedCount += Number(res.meta.changes);
    }
  }
  return importedCount;
}

export const RESET_CODE_TTL_MS = 30 * 60 * 1000;
export const MAX_RESET_ATTEMPTS = 5;

export async function expireStaleResetRequests(db, now = Date.now()) {
  await db
    .prepare(
      "UPDATE password_reset_requests SET status = 'expired', code_hash = NULL, code_expires_at = NULL, updated_at = ? " +
        "WHERE status = 'approved' AND code_expires_at IS NOT NULL AND code_expires_at <= ?"
    )
    .bind(now, now)
    .run()
    .catch(() => {});
}

export async function submitPasswordResetRequest(env, rawUsername, rawNote = "") {
  const db = requireDb(env);
  const cleanUsername = validateUsername(rawUsername);
  const note = typeof rawNote === "string" ? rawNote.trim().slice(0, 200) : "";
  const now = Date.now();

  const user = await db
    .prepare("SELECT id, username, role, status FROM users WHERE username = ? COLLATE NOCASE LIMIT 1")
    .bind(cleanUsername)
    .first();

  // Anti-enumeration: never reveal whether account exists, is disabled, or is an admin
  if (!user || user.status !== "active" || user.role === "admin") {
    return { recorded: false };
  }

  const existingPending = await db
    .prepare("SELECT id FROM password_reset_requests WHERE user_id = ? AND status = 'pending' LIMIT 1")
    .bind(user.id)
    .first();

  if (existingPending) {
    await db
      .prepare("UPDATE password_reset_requests SET note = ?, updated_at = ? WHERE id = ? AND status = 'pending'")
      .bind(note, now, existingPending.id)
      .run();
    return { recorded: true, id: existingPending.id };
  }

  const id = crypto.randomUUID();
  await db
    .prepare(
      "INSERT INTO password_reset_requests (id, user_id, username, note, status, attempts, created_at, updated_at) " +
        "VALUES (?, ?, ?, ?, 'pending', 0, ?, ?)"
    )
    .bind(id, user.id, user.username, note, now, now)
    .run();

  return { recorded: true, id };
}

function mapResetRequestRow(row) {
  return {
    id: row.id,
    userId: row.user_id,
    username: row.username,
    note: row.note || "",
    status: row.status,
    codeExpiresAt: row.code_expires_at ? Number(row.code_expires_at) : null,
    attempts: Number(row.attempts) || 0,
    createdAt: Number(row.created_at) || 0,
    updatedAt: Number(row.updated_at) || 0,
    resolvedBy: row.resolved_by || null,
    usedAt: row.used_at ? Number(row.used_at) : null
  };
}

function buildExpireResetStmt(db, now) {
  return db
    .prepare(
      "UPDATE password_reset_requests SET status = 'expired', code_hash = NULL, code_expires_at = NULL, updated_at = ? " +
        "WHERE status = 'approved' AND code_expires_at IS NOT NULL AND code_expires_at <= ?"
    )
    .bind(now, now);
}

function combineResetRequestResults(pendingRes, approvedRes, completedRes, rejectedRes, expiredRes) {
  const archive = [
    ...(completedRes?.results || []),
    ...(rejectedRes?.results || []),
    ...(expiredRes?.results || [])
  ].sort((a, b) => Number(b.created_at || 0) - Number(a.created_at || 0));

  const activeRows = [...(pendingRes?.results || []), ...(approvedRes?.results || [])];
  const archiveBudget = Math.max(0, 100 - activeRows.length);
  return [...activeRows, ...archive.slice(0, archiveBudget)].map(mapResetRequestRow);
}

export async function listPasswordResetRequests(db) {
  const now = Date.now();
  const cols =
    "id, user_id, username, note, status, code_expires_at, attempts, created_at, updated_at, resolved_by, used_at";
  const [, pendingRes, approvedRes, completedRes, rejectedRes, expiredRes] = await db.batch([
    buildExpireResetStmt(db, now),
    db.prepare(`SELECT ${cols} FROM password_reset_requests WHERE status = 'pending' ORDER BY created_at DESC LIMIT 100`),
    db.prepare(`SELECT ${cols} FROM password_reset_requests WHERE status = 'approved' ORDER BY created_at DESC LIMIT 100`),
    db.prepare(`SELECT ${cols} FROM password_reset_requests WHERE status = 'completed' ORDER BY created_at DESC LIMIT 50`),
    db.prepare(`SELECT ${cols} FROM password_reset_requests WHERE status = 'rejected' ORDER BY created_at DESC LIMIT 50`),
    db.prepare(`SELECT ${cols} FROM password_reset_requests WHERE status = 'expired' ORDER BY created_at DESC LIMIT 50`)
  ]);
  return combineResetRequestResults(pendingRes, approvedRes, completedRes, rejectedRes, expiredRes);
}

export async function approvePasswordResetRequest(db, adminUser, requestId, auditCtx = null) {
  const now = Date.now();
  const row = await db
    .prepare(
      "SELECT r.id AS req_id, r.user_id, r.status AS req_status, r.code_expires_at, " +
        "u.username AS user_username, u.role AS user_role, u.status AS user_status " +
        "FROM password_reset_requests r " +
        "LEFT JOIN users u ON u.id = r.user_id " +
        "WHERE r.id = ? LIMIT 1"
    )
    .bind(requestId)
    .first();

  const isExpiredApproved =
    row && row.req_status === "approved" && row.code_expires_at !== null && Number(row.code_expires_at) <= now;
  if (!row || !["pending", "approved"].includes(row.req_status) || isExpiredApproved) {
    if (isExpiredApproved) {
      await buildExpireResetStmt(db, now).run().catch(() => {});
    }
    throw new AppError("not_found", "搵唔到待處理嘅重設密碼申請。", 404);
  }

  if (!row.user_username || row.user_role === "admin" || row.user_status !== "active") {
    throw new AppError("invalid_target", "此會員帳戶目前無法重設密碼。", 400);
  }

  const resetCode = generateResetCode();
  const codeHash = await hashResetCode(resetCode, row.req_id);
  const expiresAt = now + RESET_CODE_TTL_MS;

  const statements = [
    db
      .prepare(
        "UPDATE password_reset_requests SET status = 'expired', code_hash = NULL, code_expires_at = NULL, updated_at = ? " +
          "WHERE user_id = ? AND status = 'approved' AND id != ? " +
          "AND EXISTS (SELECT 1 FROM password_reset_requests WHERE id = ? AND status IN ('pending', 'approved'))"
      )
      .bind(now, row.user_id, row.req_id, row.req_id),
    db
      .prepare(
        "UPDATE password_reset_requests " +
          "SET status = 'approved', code_hash = ?, code_expires_at = ?, attempts = 0, resolved_by = ?, updated_at = ? " +
          "WHERE id = ? AND status IN ('pending', 'approved')"
      )
      .bind(codeHash, expiresAt, adminUser.username, now, row.req_id)
  ];
  if (auditCtx) {
    statements.push(
      buildAuditLogStatement(db, {
        actor: adminUser,
        action: row.req_status === "approved" ? "reissue_reset_code" : "approve_reset",
        targetUserId: row.user_id,
        targetUsername: row.user_username,
        detail: row.req_status === "approved" ? "重新發放 30 分鐘重設碼" : "批核忘記密碼申請並發放重設碼",
        ip: auditCtx.ip,
        now
      })
    );
  }
  const batchResults = await db.batch(statements);

  if (!batchResults?.[1]?.meta?.changes) {
    throw new AppError("not_found", "呢宗申請已被處理或撤銷，請重新整理。", 409);
  }

  return {
    id: row.req_id,
    username: row.user_username,
    resetCode,
    expiresAt
  };
}

export async function issueDirectResetCodeForMember(db, adminUser, targetUserId, auditCtx = null) {
  const now = Date.now();
  const targetUser = await db
    .prepare("SELECT id, username, role, status FROM users WHERE id = ? LIMIT 1")
    .bind(targetUserId)
    .first();

  if (!targetUser || targetUser.role === "admin") {
    throw new AppError("not_found", "搵唔到可以管理嘅會員帳戶。", 404);
  }
  if (targetUser.status !== "active") {
    throw new AppError("account_disabled", "呢個會員帳戶已停用，請先重新啟用再產生重設碼。", 400);
  }

  const id = crypto.randomUUID();
  const resetCode = generateResetCode();
  const codeHash = await hashResetCode(resetCode, id);
  const expiresAt = now + RESET_CODE_TTL_MS;

  const statements = [
    db
      .prepare(
        "UPDATE password_reset_requests SET status = 'expired', code_hash = NULL, code_expires_at = NULL, updated_at = ? " +
          "WHERE user_id = ? AND status IN ('pending', 'approved')"
      )
      .bind(now, targetUser.id),
    db
      .prepare(
        "INSERT INTO password_reset_requests " +
          "(id, user_id, username, note, status, code_hash, code_expires_at, attempts, created_at, updated_at, resolved_by) " +
          "VALUES (?, ?, ?, ?, 'approved', ?, ?, 0, ?, ?, ?)"
      )
      .bind(id, targetUser.id, targetUser.username, "管理員直接發放重設碼", codeHash, expiresAt, now, now, adminUser.username)
  ];
  if (auditCtx) {
    statements.push(
      buildAuditLogStatement(db, {
        actor: adminUser,
        action: "issue_direct_code",
        targetUserId: targetUser.id,
        targetUsername: targetUser.username,
        detail: "直接為會員產生 30 分鐘一次性重設碼",
        ip: auditCtx.ip,
        now
      })
    );
  }
  await db.batch(statements);

  return {
    id,
    username: targetUser.username,
    resetCode,
    expiresAt
  };
}

export async function rejectPasswordResetRequest(db, adminUser, requestId, auditCtx = null) {
  const now = Date.now();
  const existing = await db
    .prepare("SELECT id, user_id, username, status FROM password_reset_requests WHERE id = ? AND status IN ('pending', 'approved') LIMIT 1")
    .bind(requestId)
    .first();
  if (!existing) {
    throw new AppError("not_found", "搵唔到可以拒絕嘅申請。", 404);
  }
  const statements = [
    db
      .prepare(
        "UPDATE password_reset_requests " +
          "SET status = 'rejected', code_hash = NULL, code_expires_at = NULL, resolved_by = ?, updated_at = ? " +
          "WHERE id = ? AND status IN ('pending', 'approved')"
      )
      .bind(adminUser.username, now, requestId)
  ];
  if (auditCtx) {
    statements.push(
      buildAuditLogStatement(db, {
        actor: adminUser,
        action: existing.status === "approved" ? "revoke_reset_code" : "reject_reset",
        targetUserId: existing.user_id,
        targetUsername: existing.username,
        detail: existing.status === "approved" ? "撤銷已發放的重設碼" : "拒絕忘記密碼申請",
        ip: auditCtx.ip,
        now
      })
    );
  }
  const results = await db.batch(statements);
  if (!results?.[0]?.meta?.changes) {
    throw new AppError("not_found", "搵唔到可以拒絕嘅申請。", 404);
  }
  return { id: requestId };
}

export async function completePasswordResetWithCode(
  request,
  env,
  rawUsername,
  rawCode,
  rawNewPassword,
  rawConfirmPassword,
  ctx = null
) {
  const db = requireDb(env);
  if (
    typeof rawUsername !== "string" ||
    typeof rawCode !== "string" ||
    typeof rawConfirmPassword !== "string"
  ) {
    throw new AppError("invalid_reset_code", "用戶名或一次性重設碼無效／已過期。", 401);
  }
  const cleanUsername = rawUsername.trim();
  const normalizedCode = normalizeResetCode(rawCode);
  const newPassword = validatePassword(
    rawNewPassword,
    "新密碼至少需要 8 個字元，且不可超過 1024 個字元。"
  );
  if (newPassword !== rawConfirmPassword) {
    throw new AppError("password_mismatch", "新密碼與確認不一致。", 400);
  }
  if (!cleanUsername || cleanUsername.length > 64 || normalizedCode.length !== 12) {
    throw new AppError("invalid_reset_code", "用戶名或一次性重設碼無效／已過期。", 401);
  }

  const now = Date.now();

  const user = await db
    .prepare("SELECT id, username, role, status, created_at FROM users WHERE username = ? COLLATE NOCASE LIMIT 1")
    .bind(cleanUsername)
    .first();

  if (!user || user.status !== "active" || user.role === "admin") {
    throw new AppError("invalid_reset_code", "用戶名或一次性重設碼無效／已過期。", 401);
  }

  const reqRow = await db
    .prepare(
      "SELECT id, code_hash, code_expires_at, attempts " +
        "FROM password_reset_requests " +
        "WHERE user_id = ? AND status = 'approved' AND code_hash IS NOT NULL AND code_expires_at > ? AND attempts < ? " +
        "ORDER BY updated_at DESC LIMIT 1"
    )
    .bind(user.id, now, MAX_RESET_ATTEMPTS)
    .first();

  if (!reqRow) {
    throw new AppError("invalid_reset_code", "用戶名或一次性重設碼無效／已過期。", 401);
  }

  const candidateHash = await hashResetCode(normalizedCode, reqRow.id);
  if (!(await constantTimeEqualSecrets(candidateHash, reqRow.code_hash))) {
    // Atomic increment prevents concurrent wrong attempts from bypassing MAX_RESET_ATTEMPTS
    await db
      .prepare(
        "UPDATE password_reset_requests " +
          "SET attempts = attempts + 1, " +
          "    status = CASE WHEN attempts + 1 >= ? THEN 'expired' ELSE status END, " +
          "    code_hash = CASE WHEN attempts + 1 >= ? THEN NULL ELSE code_hash END, " +
          "    code_expires_at = CASE WHEN attempts + 1 >= ? THEN NULL ELSE code_expires_at END, " +
          "    updated_at = ? " +
          "WHERE id = ? AND status = 'approved' AND code_hash = ?"
      )
      .bind(MAX_RESET_ATTEMPTS, MAX_RESET_ATTEMPTS, MAX_RESET_ATTEMPTS, now, reqRow.id, reqRow.code_hash)
      .run();
    throw new AppError("invalid_reset_code", "用戶名或一次性重設碼無效／已過期。", 401);
  }

  // Compute new password hash before consuming the reset code so a hash error never burns it
  const salt = crypto.getRandomValues(new Uint8Array(32));
  const hash = await hashPasswordV2(newPassword, salt);
  const { statement: insertSessionStmt, session } = await buildSessionInsert(request, db, user.id, now);

  // Atomically consume the single-use reset code with expiry and attempt guards
  const consume = await db
    .prepare(
      "UPDATE password_reset_requests " +
        "SET status = 'completed', code_hash = NULL, code_expires_at = NULL, used_at = ?, updated_at = ? " +
        "WHERE id = ? AND status = 'approved' AND code_hash = ? AND code_expires_at > ? AND attempts < ?"
    )
    .bind(now, now, reqRow.id, reqRow.code_hash, now, MAX_RESET_ATTEMPTS)
    .run();

  if (!consume?.meta || consume.meta.changes !== 1) {
    throw new AppError("invalid_reset_code", "呢組重設碼已被使用或失效，請重新申請。", 409);
  }

  // Atomically swap password, expire any other open requests, revoke old sessions, and log in
  const batchResults = await db.batch([
    db
      .prepare("UPDATE users SET password_salt = ?, password_hash = ?, updated_at = ? WHERE id = ? AND status = 'active'")
      .bind(toBase64(salt), toBase64(hash), now, user.id),
    db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(user.id),
    db
      .prepare(
        "UPDATE password_reset_requests SET status = 'expired', code_hash = NULL, code_expires_at = NULL, updated_at = ? " +
          "WHERE user_id = ? AND id != ? AND status IN ('pending', 'approved')"
      )
      .bind(now, user.id, reqRow.id),
    insertSessionStmt
  ]);

  if (!batchResults?.[0]?.meta?.changes) {
    throw new AppError("account_disabled", "呢個帳戶暫時未能使用，請聯絡管理員。", 403);
  }

  scheduleSessionPrune(db, now, ctx);
  return { user, session };
}

export async function updateMemberStatus(db, userId, nextStatus, now = Date.now(), auditCtx = null) {
  const target = await db
    .prepare("SELECT id, username FROM users WHERE id = ? AND role != 'admin' LIMIT 1")
    .bind(userId)
    .first();
  if (!target) {
    throw new AppError("not_found", "搵唔到可以管理嘅會員帳戶。", 404);
  }
  const statements = [
    db
      .prepare("UPDATE users SET status = ?, updated_at = ? WHERE id = ? AND role != 'admin'")
      .bind(nextStatus, now, userId)
  ];
  if (nextStatus === "disabled") {
    statements.push(db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(userId));
    statements.push(
      db
        .prepare(
          "UPDATE password_reset_requests SET status = 'expired', code_hash = NULL, code_expires_at = NULL, updated_at = ? " +
            "WHERE user_id = ? AND status IN ('pending', 'approved')"
        )
        .bind(now, userId)
    );
  }
  if (auditCtx?.actor) {
    statements.push(
      buildAuditLogStatement(db, {
        actor: auditCtx.actor,
        action: nextStatus === "disabled" ? "disable_user" : "enable_user",
        targetUserId: target.id,
        targetUsername: target.username,
        detail: nextStatus === "disabled" ? "停用會員帳戶並撤銷登入階段" : "重新啟用會員帳戶",
        ip: auditCtx.ip,
        now
      })
    );
  }
  const results = await db.batch(statements);
  if (!results?.[0]?.meta?.changes) {
    throw new AppError("not_found", "搵唔到可以管理嘅會員帳戶。", 404);
  }
}

function extractUserDailyMap(res, dayKey) {
  const out = new Map();
  const suffix = `:${dayKey}`;
  for (const row of res?.results || []) {
    const key = String(row.scope_key || "");
    if (!key.startsWith("user:") || !key.endsWith(suffix)) continue;
    const uid = key.slice(5, key.length - suffix.length);
    if (uid) out.set(uid, Number(row.count || 0));
  }
  return out;
}

function buildAdminUserStatsOutput(usersRes, convRes, sessRes, now, chatDailyRes = null, imageDailyRes = null, limitsRes = null, smartQuota = null) {
  const dayKey = getQuotaUtcDayKey(now);
  const chatDailyMap = extractUserDailyMap(chatDailyRes, dayKey);
  const imageDailyMap = extractUserDailyMap(imageDailyRes, dayKey);
  const customLimitsMap = new Map();
  for (const row of limitsRes?.results || []) {
    if (row?.user_id) {
      customLimitsMap.set(row.user_id, {
        chatLimit: Number.isInteger(row.chat_limit) && row.chat_limit > 0 ? row.chat_limit : null,
        imageLimit: Number.isInteger(row.image_limit) && row.image_limit > 0 ? row.image_limit : null
      });
    }
  }

  const convMap = new Map();
  for (const row of convRes?.results || []) {
    convMap.set(row.user_id, {
      total: Number(row.total || 0),
      chats: Number(row.chats || 0),
      tasks: Number(row.tasks || 0),
      storageBytes: Number(row.storage_bytes || 0),
      lastConvAt: Number(row.last_conv_at || 0)
    });
  }

  const sessMap = new Map();
  for (const row of sessRes?.results || []) {
    sessMap.set(row.user_id, {
      activeSessions: Number(row.active_sessions || 0),
      lastLoginAt: Number(row.last_login_at || 0)
    });
  }

  const cutoff7d = now - 7 * 24 * 60 * 60 * 1000;
  const cutoff24h = now - 24 * 60 * 60 * 1000;
  let activeUsers = 0;
  let disabledUsers = 0;
  let adminUsers = 0;
  let newUsers7d = 0;
  let activeUsers24h = 0;
  let totalConversations = 0;
  let chatConversations = 0;
  let taskConversations = 0;
  let activeSessions = 0;
  let totalStorageBytes = 0;

  const smartTier = smartQuota?.effectiveTier || "balanced";
  const users = (usersRes?.results || []).map(row => {
    const pub = toPublicUser(row);
    const defaults = getDefaultDailyLimits(pub.role, smartTier);
    const customLim = customLimitsMap.get(row.id) || null;
    const chatLimit = customLim?.chatLimit ?? defaults.chatLimit;
    const imageLimit = customLim?.imageLimit ?? defaults.imageLimit;
    const chatUsed = chatDailyMap.get(row.id) || 0;
    const imageUsed = imageDailyMap.get(row.id) || 0;
    const conv = convMap.get(row.id) || { total: 0, chats: 0, tasks: 0, storageBytes: 0, lastConvAt: 0 };
    const sess = sessMap.get(row.id) || { activeSessions: 0, lastLoginAt: 0 };
    const createdAt = Number(row.created_at || 0);
    const updatedAt = Number(row.updated_at || createdAt || 0);
    const lastActiveAt = Math.max(conv.lastConvAt, sess.lastLoginAt, updatedAt, createdAt);

    if (pub.status === "active") activeUsers += 1;
    else disabledUsers += 1;
    if (pub.role === "admin") adminUsers += 1;
    if (createdAt >= cutoff7d) newUsers7d += 1;
    if (lastActiveAt >= cutoff24h || sess.activeSessions > 0) activeUsers24h += 1;
    totalConversations += conv.total;
    chatConversations += conv.chats;
    taskConversations += conv.tasks;
    activeSessions += sess.activeSessions;
    totalStorageBytes += conv.storageBytes;

    return {
      ...pub,
      updatedAt,
      conversationCount: conv.total,
      chatCount: conv.chats,
      taskCount: conv.tasks,
      storageBytes: conv.storageBytes,
      activeSessions: sess.activeSessions,
      lastActiveAt,
      quota: {
        dayKey,
        chatUsed,
        chatLimit,
        chatRemaining: Math.max(0, chatLimit - chatUsed),
        imageUsed,
        imageLimit,
        imageRemaining: Math.max(0, imageLimit - imageUsed),
        custom: Boolean(customLim && (customLim.chatLimit !== null || customLim.imageLimit !== null))
      }
    };
  });

  return {
    users,
    summary: {
      totalUsers: users.length,
      activeUsers,
      disabledUsers,
      adminUsers,
      newUsers7d,
      activeUsers24h,
      totalConversations,
      chatConversations,
      taskConversations,
      activeSessions,
      totalStorageBytes
    }
  };
}

export async function listAdminUsersWithStats(db, now = Date.now()) {
  await ensureUsageQuotaSchema(db);
  const dayKey = getQuotaUtcDayKey(now);
  const dayPattern = `user:%:${dayKey}`;
  const globalKey = `global:${dayKey}`;
  const { currentKey, prevKey } = getPressureBucketKeys(now);
  const [
    usersRes,
    convRes,
    sessRes,
    chatDailyRes,
    imageDailyRes,
    limitsRes,
    policyRes,
    globalChatRes,
    globalImgRes,
    curPresRes,
    prevPresRes
  ] = await db.batch([
    db.prepare("SELECT id, username, role, status, created_at, updated_at FROM users ORDER BY created_at DESC"),
    db.prepare(
      "SELECT user_id, COUNT(*) AS total, " +
        "SUM(CASE WHEN mode = 'chat' THEN 1 ELSE 0 END) AS chats, " +
        "SUM(CASE WHEN mode = 'task' THEN 1 ELSE 0 END) AS tasks, " +
        "SUM(LENGTH(messages_json)) AS storage_bytes, " +
        "MAX(updated_at) AS last_conv_at " +
        "FROM conversations GROUP BY user_id"
    ),
    db
      .prepare(
        "SELECT user_id, COUNT(*) AS active_sessions, MAX(created_at) AS last_login_at " +
          "FROM sessions WHERE expires_at > ? GROUP BY user_id"
      )
      .bind(now),
    db.prepare("SELECT scope_key, count FROM chat_quota_daily WHERE scope_key LIKE ?").bind(dayPattern),
    db.prepare("SELECT scope_key, count FROM image_quota_daily WHERE scope_key LIKE ?").bind(dayPattern),
    db.prepare("SELECT user_id, chat_limit, image_limit FROM usage_limits"),
    db.prepare("SELECT mode, last_pressure_at, updated_at, updated_by FROM smart_quota_policy WHERE id = 1 LIMIT 1"),
    db.prepare("SELECT count FROM chat_quota_daily WHERE scope_key = ? LIMIT 1").bind(globalKey),
    db.prepare("SELECT count FROM image_quota_daily WHERE scope_key = ? LIMIT 1").bind(globalKey),
    db.prepare("SELECT count FROM smart_quota_pressure WHERE bucket_key = ? LIMIT 1").bind(currentKey),
    db.prepare("SELECT count FROM smart_quota_pressure WHERE bucket_key = ? LIMIT 1").bind(prevKey)
  ]);

  const smartQuota = computeSmartQuotaSnapshot(
    {
      dayKey,
      policyRow: policyRes?.results?.[0] || null,
      globalChatUsed: Number(globalChatRes?.results?.[0]?.count || 0),
      globalImageUsed: Number(globalImgRes?.results?.[0]?.count || 0),
      curPressureCount: Number(curPresRes?.results?.[0]?.count || 0),
      prevPressureCount: Number(prevPresRes?.results?.[0]?.count || 0)
    },
    now
  );
  return {
    ...buildAdminUserStatsOutput(usersRes, convRes, sessRes, now, chatDailyRes, imageDailyRes, limitsRes, smartQuota),
    smartQuota
  };
}

export async function getAdminOverview(db, now = Date.now()) {
  await ensureUsageQuotaSchema(db);
  const dayKey = getQuotaUtcDayKey(now);
  const dayPattern = `user:%:${dayKey}`;
  const globalKey = `global:${dayKey}`;
  const { currentKey, prevKey } = getPressureBucketKeys(now);
  const cols =
    "id, user_id, username, note, status, code_expires_at, attempts, created_at, updated_at, resolved_by, used_at";
  const [
    ,
    usersRes,
    convRes,
    sessRes,
    expiredSessRes,
    pendingRes,
    approvedRes,
    completedRes,
    rejectedRes,
    expiredRes,
    auditRes,
    chatDailyRes,
    imageDailyRes,
    limitsRes,
    policyRes,
    globalChatRes,
    globalImgRes,
    curPresRes,
    prevPresRes
  ] = await db.batch([
    buildExpireResetStmt(db, now),
    db.prepare("SELECT id, username, role, status, created_at, updated_at FROM users ORDER BY created_at DESC"),
    db.prepare(
      "SELECT user_id, COUNT(*) AS total, " +
        "SUM(CASE WHEN mode = 'chat' THEN 1 ELSE 0 END) AS chats, " +
        "SUM(CASE WHEN mode = 'task' THEN 1 ELSE 0 END) AS tasks, " +
        "SUM(LENGTH(messages_json)) AS storage_bytes, " +
        "MAX(updated_at) AS last_conv_at " +
        "FROM conversations GROUP BY user_id"
    ),
    db
      .prepare(
        "SELECT user_id, COUNT(*) AS active_sessions, MAX(created_at) AS last_login_at " +
          "FROM sessions WHERE expires_at > ? GROUP BY user_id"
      )
      .bind(now),
    db.prepare("SELECT COUNT(*) AS n FROM sessions WHERE expires_at <= ?").bind(now),
    db.prepare(`SELECT ${cols} FROM password_reset_requests WHERE status = 'pending' ORDER BY created_at DESC LIMIT 100`),
    db.prepare(`SELECT ${cols} FROM password_reset_requests WHERE status = 'approved' ORDER BY created_at DESC LIMIT 100`),
    db.prepare(`SELECT ${cols} FROM password_reset_requests WHERE status = 'completed' ORDER BY created_at DESC LIMIT 50`),
    db.prepare(`SELECT ${cols} FROM password_reset_requests WHERE status = 'rejected' ORDER BY created_at DESC LIMIT 50`),
    db.prepare(`SELECT ${cols} FROM password_reset_requests WHERE status = 'expired' ORDER BY created_at DESC LIMIT 50`),
    db.prepare(
      "SELECT id, actor_id, actor_username, action, target_user_id, target_username, detail, created_at " +
        "FROM admin_audit_logs ORDER BY created_at DESC LIMIT 40"
    ),
    db.prepare("SELECT scope_key, count FROM chat_quota_daily WHERE scope_key LIKE ?").bind(dayPattern),
    db.prepare("SELECT scope_key, count FROM image_quota_daily WHERE scope_key LIKE ?").bind(dayPattern),
    db.prepare("SELECT user_id, chat_limit, image_limit FROM usage_limits"),
    db.prepare("SELECT mode, last_pressure_at, updated_at, updated_by FROM smart_quota_policy WHERE id = 1 LIMIT 1"),
    db.prepare("SELECT count FROM chat_quota_daily WHERE scope_key = ? LIMIT 1").bind(globalKey),
    db.prepare("SELECT count FROM image_quota_daily WHERE scope_key = ? LIMIT 1").bind(globalKey),
    db.prepare("SELECT count FROM smart_quota_pressure WHERE bucket_key = ? LIMIT 1").bind(currentKey),
    db.prepare("SELECT count FROM smart_quota_pressure WHERE bucket_key = ? LIMIT 1").bind(prevKey)
  ]);

  const smartQuota = computeSmartQuotaSnapshot(
    {
      dayKey,
      policyRow: policyRes?.results?.[0] || null,
      globalChatUsed: Number(globalChatRes?.results?.[0]?.count || 0),
      globalImageUsed: Number(globalImgRes?.results?.[0]?.count || 0),
      curPressureCount: Number(curPresRes?.results?.[0]?.count || 0),
      prevPressureCount: Number(prevPresRes?.results?.[0]?.count || 0)
    },
    now
  );

  const { users, summary } = buildAdminUserStatsOutput(
    usersRes,
    convRes,
    sessRes,
    now,
    chatDailyRes,
    imageDailyRes,
    limitsRes,
    smartQuota
  );
  const requests = combineResetRequestResults(pendingRes, approvedRes, completedRes, rejectedRes, expiredRes);
  const auditLogs = (auditRes?.results || []).map(row => ({
    id: row.id,
    actorId: row.actor_id,
    actorUsername: row.actor_username,
    action: row.action,
    targetUserId: row.target_user_id || null,
    targetUsername: row.target_username || null,
    detail: row.detail || "",
    createdAt: Number(row.created_at) || 0
  }));
  const expiredSessions = Number(expiredSessRes?.results?.[0]?.n || 0);

  return { users, summary, requests, auditLogs, expiredSessions, smartQuota };
}

export async function revokeMemberSessions(db, userId, auditCtx = null) {
  const now = Date.now();
  const target = await db
    .prepare("SELECT id, username FROM users WHERE id = ? AND role != 'admin' LIMIT 1")
    .bind(userId)
    .first();
  if (!target) {
    throw new AppError("not_found", "搵唔到可以管理嘅會員帳戶。", 404);
  }
  const statements = [db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(userId)];
  if (auditCtx?.actor) {
    statements.push(
      buildAuditLogStatement(db, {
        actor: auditCtx.actor,
        action: "revoke_sessions",
        targetUserId: target.id,
        targetUsername: target.username,
        detail: "強制登出會員全部裝置階段",
        ip: auditCtx.ip,
        now
      })
    );
  }
  const results = await db.batch(statements);
  return {
    id: target.id,
    username: target.username,
    revokedSessions: Number(results?.[0]?.meta?.changes || 0)
  };
}

export async function deleteMemberAccount(db, userId, auditCtx = null) {
  const now = Date.now();
  const target = await db
    .prepare("SELECT id, username FROM users WHERE id = ? AND role != 'admin' LIMIT 1")
    .bind(userId)
    .first();
  if (!target) {
    throw new AppError("not_found", "搵唔到可以刪除嘅會員帳戶。", 404);
  }
  const statements = [
    db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(userId),
    db.prepare("DELETE FROM password_reset_requests WHERE user_id = ?").bind(userId),
    db.prepare("DELETE FROM conversations WHERE user_id = ?").bind(userId),
    db.prepare("DELETE FROM users WHERE id = ? AND role != 'admin'").bind(userId)
  ];
  if (auditCtx?.actor) {
    statements.push(
      buildAuditLogStatement(db, {
        actor: auditCtx.actor,
        action: "delete_user",
        targetUserId: target.id,
        targetUsername: target.username,
        detail: "永久刪除會員帳戶及所有雲端資料",
        ip: auditCtx.ip,
        now
      })
    );
  }
  const results = await db.batch(statements);
  if (!results?.[3]?.meta?.changes) {
    throw new AppError("not_found", "搵唔到可以刪除嘅會員帳戶。", 404);
  }
  await db.prepare("DELETE FROM generated_images WHERE user_id = ?").bind(userId).run().catch(() => {});
  await db.prepare("DELETE FROM usage_limits WHERE user_id = ?").bind(userId).run().catch(() => {});
  return {
    id: target.id,
    username: target.username
  };
}

export async function bulkUpdateMembers(db, adminUser, rawUserIds, action, { ip = "", now = Date.now() } = {}) {
  if (!Array.isArray(rawUserIds) || rawUserIds.length === 0) {
    throw new AppError("invalid_request", "請先選擇最少一位會員。", 400);
  }
  if (!["revoke-sessions", "disable", "enable"].includes(action)) {
    throw new AppError("invalid_action", "不支援的批次操作類型。", 400);
  }
  const uniqueIds = Array.from(
    new Set(
      rawUserIds
        .filter(id => typeof id === "string" && id.trim() && id.trim() !== adminUser.id)
        .map(id => id.trim())
    )
  ).slice(0, 50);

  if (uniqueIds.length === 0) {
    throw new AppError("invalid_target", "沒有可操作嘅會員帳戶。", 400);
  }

  const placeholders = uniqueIds.map(() => "?").join(", ");
  const eligibleRes = await db
    .prepare(`SELECT id, username FROM users WHERE id IN (${placeholders}) AND role != 'admin'`)
    .bind(...uniqueIds)
    .all();
  const targets = eligibleRes?.results || [];
  if (targets.length === 0) {
    throw new AppError("not_found", "找不到符合條件的非管理員帳戶。", 404);
  }

  const targetIds = targets.map(t => t.id);
  const targetPh = targetIds.map(() => "?").join(", ");
  const statements = [];

  if (action === "revoke-sessions") {
    statements.push(db.prepare(`DELETE FROM sessions WHERE user_id IN (${targetPh})`).bind(...targetIds));
  } else if (action === "disable") {
    statements.push(
      db.prepare(`UPDATE users SET status = 'disabled', updated_at = ? WHERE id IN (${targetPh}) AND role != 'admin'`).bind(now, ...targetIds),
      db.prepare(`DELETE FROM sessions WHERE user_id IN (${targetPh})`).bind(...targetIds),
      db
        .prepare(
          `UPDATE password_reset_requests SET status = 'expired', code_hash = NULL, code_expires_at = NULL, updated_at = ? ` +
            `WHERE user_id IN (${targetPh}) AND status IN ('pending', 'approved')`
        )
        .bind(now, ...targetIds)
    );
  } else {
    statements.push(
      db.prepare(`UPDATE users SET status = 'active', updated_at = ? WHERE id IN (${targetPh}) AND role != 'admin'`).bind(now, ...targetIds)
    );
  }

  const actionMeta = {
    "revoke-sessions": { code: "bulk_revoke_sessions", label: "批次強制登出" },
    disable: { code: "bulk_disable_users", label: "批次停用帳戶" },
    enable: { code: "bulk_enable_users", label: "批次啟用帳戶" }
  }[action];

  const previewNames = targets.slice(0, 4).map(t => t.username).join("、") + (targets.length > 4 ? ` 等 ${targets.length} 戶` : "");
  statements.push(
    buildAuditLogStatement(db, {
      actor: adminUser,
      action: actionMeta.code,
      targetUserId: null,
      targetUsername: `${targets.length} 位會員`,
      detail: `${actionMeta.label}：${previewNames}`,
      ip,
      now
    })
  );

  const results = await db.batch(statements);
  return {
    action,
    affectedUsers: targets.length,
    revokedSessions: action === "revoke-sessions" ? Number(results?.[0]?.meta?.changes || 0) : action === "disable" ? Number(results?.[1]?.meta?.changes || 0) : 0
  };
}

export async function runAdminHousekeeping(db, adminUser, { ip = "", now = Date.now() } = {}) {
  const archiveCutoff = now - 7 * 24 * 60 * 60 * 1000;
  const results = await db.batch([
    db.prepare("DELETE FROM sessions WHERE expires_at <= ?").bind(now),
    buildExpireResetStmt(db, now),
    db
      .prepare("DELETE FROM password_reset_requests WHERE status IN ('expired', 'rejected') AND updated_at < ?")
      .bind(archiveCutoff),
    db
      .prepare(
        "DELETE FROM admin_audit_logs WHERE id NOT IN (SELECT id FROM admin_audit_logs ORDER BY created_at DESC LIMIT 200)"
      ),
    buildAuditLogStatement(db, {
      actor: adminUser,
      action: "housekeeping",
      targetUserId: null,
      targetUsername: "Cloudflare D1",
      detail: "執行資料庫過期工作階段與舊重設紀錄清理",
      ip,
      now
    })
  ]);

  return {
    prunedSessions: Number(results?.[0]?.meta?.changes || 0),
    expiredCodes: Number(results?.[1]?.meta?.changes || 0),
    prunedResetRecords: Number(results?.[2]?.meta?.changes || 0)
  };
}

export async function resetUserDailyUsage(db, userId, auditCtx = null, now = Date.now()) {
  await ensureUsageQuotaSchema(db);
  const target = await db
    .prepare("SELECT id, username, role FROM users WHERE id = ? LIMIT 1")
    .bind(userId)
    .first();
  if (!target) {
    throw new AppError("not_found", "搵唔到呢個帳戶。", 404);
  }
  const dayKey = getQuotaUtcDayKey(now);
  const scopeKey = `user:${target.id}:${dayKey}`;
  const statements = [
    db.prepare("DELETE FROM chat_quota_daily WHERE scope_key = ?").bind(scopeKey),
    db.prepare("DELETE FROM image_quota_daily WHERE scope_key = ?").bind(scopeKey)
  ];
  if (auditCtx?.actor) {
    statements.push(
      buildAuditLogStatement(db, {
        actor: auditCtx.actor,
        action: "reset_user_quota",
        targetUserId: target.id,
        targetUsername: target.username,
        detail: "重設帳戶今日對話與 DOG Bark 已用量",
        ip: auditCtx.ip,
        now
      })
    );
  }
  await db.batch(statements);
  return getUserDailyUsageSummary(db, target, now);
}

export async function updateUserDailyLimits(db, userId, { chatLimit = null, imageLimit = null } = {}, auditCtx = null, now = Date.now()) {
  await ensureUsageQuotaSchema(db);
  const target = await db
    .prepare("SELECT id, username, role FROM users WHERE id = ? LIMIT 1")
    .bind(userId)
    .first();
  if (!target) {
    throw new AppError("not_found", "搵唔到呢個帳戶。", 404);
  }
  const cleanChat = chatLimit === null || chatLimit === undefined || chatLimit === "" ? null : Number(chatLimit);
  const cleanImage = imageLimit === null || imageLimit === undefined || imageLimit === "" ? null : Number(imageLimit);
  if (cleanChat !== null && (!Number.isInteger(cleanChat) || cleanChat < 1 || cleanChat > 5000)) {
    throw new AppError("invalid_quota_limit", "每日對話上限必須係 1 至 5000 之間嘅整數。", 400);
  }
  if (cleanImage !== null && (!Number.isInteger(cleanImage) || cleanImage < 1 || cleanImage > 200)) {
    throw new AppError("invalid_quota_limit", "每日 DOG Bark 上限必須係 1 至 200 之間嘅整數。", 400);
  }
  const statements = [];
  if (cleanChat === null && cleanImage === null) {
    statements.push(db.prepare("DELETE FROM usage_limits WHERE user_id = ?").bind(target.id));
  } else {
    statements.push(
      db
        .prepare(
          "INSERT INTO usage_limits (user_id, chat_limit, image_limit, updated_at) VALUES (?, ?, ?, ?) " +
            "ON CONFLICT(user_id) DO UPDATE SET chat_limit = excluded.chat_limit, image_limit = excluded.image_limit, updated_at = excluded.updated_at"
        )
        .bind(target.id, cleanChat, cleanImage, now)
    );
  }
  if (auditCtx?.actor) {
    statements.push(
      buildAuditLogStatement(db, {
        actor: auditCtx.actor,
        action: "update_user_quota",
        targetUserId: target.id,
        targetUsername: target.username,
        detail: `設定每日上限（對話：${cleanChat ?? "預設"}，DOG Bark：${cleanImage ?? "預設"}）`,
        ip: auditCtx.ip,
        now
      })
    );
  }
  await db.batch(statements);
  return getUserDailyUsageSummary(db, target, now);
}

