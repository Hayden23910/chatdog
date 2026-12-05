import { AppError } from "./http.js";
import {
  constantTimeEqualBytes,
  constantTimeEqualStrings,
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

export async function createSession(request, db, userId) {
  const now = Date.now();
  const expiresAt = now + SESSION_TTL_MS;
  const token = randomToken(32);
  const tokenHash = await sha256Base64(token);

  await db
    .prepare("DELETE FROM sessions WHERE expires_at <= ?")
    .bind(now)
    .run()
    .catch(() => {});

  await db
    .prepare("INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)")
    .bind(tokenHash, userId, expiresAt, now)
    .run();

  return {
    token,
    cookie: buildSessionCookieHeader(request, token, SESSION_MAX_AGE_SECONDS)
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
    if (!env.CHATDOG_ADMIN_PASSWORD) {
      throw new AppError("admin_setup_required", "管理員確認密碼尚未設定，請稍後再試。", 503);
    }
    if (!constantTimeEqualStrings(adminCode, env.CHATDOG_ADMIN_PASSWORD)) {
      throw new AppError("admin_verification_failed", "管理員確認密碼不正確。", 403);
    }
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
  const cleanUsername = String(rawUsername ?? "").trim();
  if (!cleanUsername || typeof rawPassword !== "string" || !rawPassword) {
    throw new AppError("invalid_credentials", "用戶名或密碼不正確。", 401);
  }
  if (rawPassword.length > 1024) {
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
    throw new AppError("account_not_found", "搵唔到呢個帳戶，請先建立帳戶。", 404);
  }
  if (row.status !== "active") {
    throw new AppError("account_disabled", "呢個帳戶暫時未能使用，請聯絡管理員。", 403);
  }

  const saltBytes = fromBase64(row.password_salt);
  if (saltBytes.length === 16) {
    throw new AppError(
      "password_upgrade_required",
      "此帳戶需先升級密碼，請開啟 /api/auth/upgrade。",
      409
    );
  }

  if (row.role === "admin") {
    if (!env.CHATDOG_ADMIN_PASSWORD) {
      throw new AppError("admin_setup_required", "管理員確認密碼尚未設定，請稍後再試。", 503);
    }
    if (!constantTimeEqualStrings(adminCode, env.CHATDOG_ADMIN_PASSWORD)) {
      throw new AppError("admin_verification_failed", "管理員確認密碼不正確。", 403);
    }
  }

  const candidateHash = await hashPasswordV2(rawPassword, saltBytes);
  const savedHash = fromBase64(row.password_hash);
  if (!constantTimeEqualBytes(candidateHash, savedHash)) {
    throw new AppError("invalid_credentials", "用戶名或密碼不正確。", 401);
  }

  return row;
}

export function normalizeLegacyConversations(entries) {
  const found = new Map();
  const safeEntries = Array.isArray(entries) ? entries.slice(0, 100) : [];

  for (const entry of safeEntries) {
    const modeFromKey = String(entry?.key || "").toLowerCase().includes("task") ? "task" : "chat";
    const values = Array.isArray(entry?.value)
      ? entry.value
      : Array.isArray(entry?.value?.threads)
        ? entry.value.threads
        : entry?.value && typeof entry.value === "object"
          ? [entry.value]
          : [];

    for (const raw of values) {
      if (!raw || typeof raw !== "object") continue;
      const mode = raw.mode === "task" || raw.mode === "chat" ? raw.mode : modeFromKey;
      let messages = [];

      if (Array.isArray(raw.messages)) {
        messages = raw.messages
          .filter(
            item =>
              item &&
              ["user", "assistant"].includes(item.role) &&
              typeof item.content === "string" &&
              item.content.trim()
          )
          .map(item => ({
            role: item.role,
            content: item.content,
            at: Number(item.at) || Date.now()
          }));
      } else if (Array.isArray(raw.items)) {
        for (const item of raw.items) {
          if (item && typeof item.prompt === "string" && item.prompt.trim()) {
            messages.push({ role: "user", content: item.prompt, at: Number(item.at) || Date.now() });
          }
          if (item && typeof item.reply === "string" && item.reply.trim()) {
            messages.push({ role: "assistant", content: item.reply, at: Number(item.at) || Date.now() });
          }
          if (item && ["user", "assistant"].includes(item.role) && typeof item.content === "string" && item.content.trim()) {
            messages.push({ role: item.role, content: item.content, at: Number(item.at) || Date.now() });
          }
        }
      } else if (typeof raw.prompt === "string" && typeof raw.reply === "string") {
        messages = [
          { role: "user", content: raw.prompt, at: Number(raw.at) || Date.now() },
          { role: "assistant", content: raw.reply, at: Number(raw.at) || Date.now() }
        ];
      }

      if (!messages.length) continue;
      const firstUser = messages.find(item => item.role === "user")?.content || "對話記錄";
      const id = String(raw.id || crypto.randomUUID()).slice(0, 100);
      found.set(id, {
        id,
        mode,
        title: String(raw.title || firstUser).slice(0, 120),
        messages,
        createdAt: Number(raw.createdAt || raw.at) || Date.now(),
        updatedAt: Number(raw.updatedAt || raw.at) || Date.now()
      });
    }
  }

  return Array.from(found.values()).slice(0, 100);
}

export async function importLegacyHistoryForUser(db, userId, entries) {
  const conversations = normalizeLegacyConversations(entries);
  let importedCount = 0;
  for (const item of conversations) {
    const payload = JSON.stringify(item.messages);
    if (payload.length > 450000) continue;
    const res = await db
      .prepare(
        "INSERT OR IGNORE INTO conversations (id, user_id, mode, title, messages_json, created_at, updated_at) " +
          "VALUES (?, ?, ?, ?, ?, ?, ?)"
      )
      .bind(item.id, userId, item.mode, item.title, payload, item.createdAt, item.updatedAt)
      .run();
    if (res?.meta?.changes) importedCount += 1;
  }
  return importedCount;
}

export const RESET_CODE_TTL_MS = 30 * 60 * 1000;
export const MAX_RESET_ATTEMPTS = 5;

export async function expireStaleResetRequests(db, now = Date.now()) {
  await db
    .prepare(
      "UPDATE password_reset_requests SET status = 'expired', code_hash = NULL, updated_at = ? " +
        "WHERE status = 'approved' AND code_expires_at IS NOT NULL AND code_expires_at <= ?"
    )
    .bind(now, now)
    .run()
    .catch(() => {});
}

export async function submitPasswordResetRequest(env, rawUsername, rawNote = "") {
  const db = requireDb(env);
  const cleanUsername = validateUsername(rawUsername);
  const note = String(rawNote ?? "").trim().slice(0, 200);
  const now = Date.now();

  const user = await db
    .prepare("SELECT id, username, role, status FROM users WHERE username = ? COLLATE NOCASE LIMIT 1")
    .bind(cleanUsername)
    .first();

  // Anti-enumeration: never reveal whether account exists, is disabled, or is an admin
  if (!user || user.status !== "active" || user.role === "admin") {
    return { recorded: false };
  }

  await expireStaleResetRequests(db, now);

  const existingPending = await db
    .prepare("SELECT id FROM password_reset_requests WHERE user_id = ? AND status = 'pending' LIMIT 1")
    .bind(user.id)
    .first();

  if (existingPending) {
    await db
      .prepare("UPDATE password_reset_requests SET note = ?, updated_at = ? WHERE id = ?")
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

export async function listPasswordResetRequests(db) {
  const now = Date.now();
  await expireStaleResetRequests(db, now);

  const res = await db
    .prepare(
      "SELECT id, user_id, username, note, status, code_expires_at, attempts, created_at, updated_at, resolved_by, used_at " +
        "FROM password_reset_requests " +
        "ORDER BY CASE status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END, created_at DESC " +
        "LIMIT 100"
    )
    .all();

  return (res.results || []).map(row => ({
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
  }));
}

export async function approvePasswordResetRequest(db, adminUser, requestId) {
  const now = Date.now();
  await expireStaleResetRequests(db, now);

  const reqRow = await db
    .prepare("SELECT id, user_id, username, status FROM password_reset_requests WHERE id = ? LIMIT 1")
    .bind(requestId)
    .first();

  if (!reqRow || !["pending", "approved"].includes(reqRow.status)) {
    throw new AppError("not_found", "搵唔到待處理嘅重設密碼申請。", 404);
  }

  const targetUser = await db
    .prepare("SELECT id, username, role, status FROM users WHERE id = ? LIMIT 1")
    .bind(reqRow.user_id)
    .first();

  if (!targetUser || targetUser.role === "admin" || targetUser.status !== "active") {
    throw new AppError("invalid_target", "此會員帳戶目前無法重設密碼。", 400);
  }

  // Expire any other approved codes for the same member
  await db
    .prepare(
      "UPDATE password_reset_requests SET status = 'expired', code_hash = NULL, updated_at = ? " +
        "WHERE user_id = ? AND status = 'approved' AND id != ?"
    )
    .bind(now, targetUser.id, reqRow.id)
    .run();

  const resetCode = generateResetCode();
  const codeHash = await hashResetCode(resetCode, reqRow.id);
  const expiresAt = now + RESET_CODE_TTL_MS;

  await db
    .prepare(
      "UPDATE password_reset_requests " +
        "SET status = 'approved', code_hash = ?, code_expires_at = ?, attempts = 0, resolved_by = ?, updated_at = ? " +
        "WHERE id = ?"
    )
    .bind(codeHash, expiresAt, adminUser.username, now, reqRow.id)
    .run();

  return {
    id: reqRow.id,
    username: targetUser.username,
    resetCode,
    expiresAt
  };
}

export async function issueDirectResetCodeForMember(db, adminUser, targetUserId) {
  const now = Date.now();
  await expireStaleResetRequests(db, now);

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

  // Expire any earlier pending/approved requests for this member
  await db
    .prepare(
      "UPDATE password_reset_requests SET status = 'expired', code_hash = NULL, updated_at = ? " +
        "WHERE user_id = ? AND status IN ('pending', 'approved')"
    )
    .bind(now, targetUser.id)
    .run();

  const id = crypto.randomUUID();
  const resetCode = generateResetCode();
  const codeHash = await hashResetCode(resetCode, id);
  const expiresAt = now + RESET_CODE_TTL_MS;

  await db
    .prepare(
      "INSERT INTO password_reset_requests " +
        "(id, user_id, username, note, status, code_hash, code_expires_at, attempts, created_at, updated_at, resolved_by) " +
        "VALUES (?, ?, ?, ?, 'approved', ?, ?, 0, ?, ?, ?)"
    )
    .bind(id, targetUser.id, targetUser.username, "管理員直接發放重設碼", codeHash, expiresAt, now, now, adminUser.username)
    .run();

  return {
    id,
    username: targetUser.username,
    resetCode,
    expiresAt
  };
}

export async function rejectPasswordResetRequest(db, adminUser, requestId) {
  const now = Date.now();
  const res = await db
    .prepare(
      "UPDATE password_reset_requests SET status = 'rejected', code_hash = NULL, resolved_by = ?, updated_at = ? " +
        "WHERE id = ? AND status IN ('pending', 'approved')"
    )
    .bind(adminUser.username, now, requestId)
    .run();

  if (!res?.meta?.changes) {
    throw new AppError("not_found", "搵唔到可以拒絕嘅申請。", 404);
  }
  return { id: requestId };
}

export async function completePasswordResetWithCode(request, env, rawUsername, rawCode, rawNewPassword, rawConfirmPassword) {
  const db = requireDb(env);
  const cleanUsername = String(rawUsername ?? "").trim();
  const normalizedCode = normalizeResetCode(rawCode);
  const newPassword = validatePassword(
    rawNewPassword,
    "新密碼至少需要 8 個字元，且不可超過 1024 個字元。"
  );
  if (newPassword !== String(rawConfirmPassword ?? "")) {
    throw new AppError("password_mismatch", "新密碼與確認不一致。", 400);
  }
  if (!cleanUsername || normalizedCode.length !== 12) {
    throw new AppError("invalid_reset_code", "用戶名或一次性重設碼無效／已過期。", 401);
  }

  const now = Date.now();
  await expireStaleResetRequests(db, now);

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
        "WHERE user_id = ? AND status = 'approved' AND code_hash IS NOT NULL AND code_expires_at > ? " +
        "ORDER BY updated_at DESC LIMIT 1"
    )
    .bind(user.id, now)
    .first();

  if (!reqRow) {
    throw new AppError("invalid_reset_code", "用戶名或一次性重設碼無效／已過期。", 401);
  }

  const candidateHash = await hashResetCode(normalizedCode, reqRow.id);
  if (!constantTimeEqualStrings(candidateHash, reqRow.code_hash)) {
    const nextAttempts = Number(reqRow.attempts || 0) + 1;
    if (nextAttempts >= MAX_RESET_ATTEMPTS) {
      await db
        .prepare(
          "UPDATE password_reset_requests SET status = 'expired', code_hash = NULL, attempts = ?, updated_at = ? WHERE id = ?"
        )
        .bind(nextAttempts, now, reqRow.id)
        .run();
    } else {
      await db
        .prepare("UPDATE password_reset_requests SET attempts = ?, updated_at = ? WHERE id = ?")
        .bind(nextAttempts, now, reqRow.id)
        .run();
    }
    throw new AppError("invalid_reset_code", "用戶名或一次性重設碼無效／已過期。", 401);
  }

  // Atomically consume the single-use reset code first
  const consume = await db
    .prepare(
      "UPDATE password_reset_requests SET status = 'completed', code_hash = NULL, used_at = ?, updated_at = ? " +
        "WHERE id = ? AND status = 'approved' AND code_hash = ?"
    )
    .bind(now, now, reqRow.id, reqRow.code_hash)
    .run();

  if (!consume?.meta || consume.meta.changes !== 1) {
    throw new AppError("invalid_reset_code", "呢組重設碼已被使用或失效，請重新申請。", 409);
  }

  const salt = crypto.getRandomValues(new Uint8Array(32));
  const hash = await hashPasswordV2(newPassword, salt);
  await db
    .prepare("UPDATE users SET password_salt = ?, password_hash = ?, updated_at = ? WHERE id = ?")
    .bind(toBase64(salt), toBase64(hash), now, user.id)
    .run();

  // Revoke all old sessions across all devices and create a fresh session
  await db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(user.id).run();
  const session = await createSession(request, db, user.id);

  return { user, session };
}

