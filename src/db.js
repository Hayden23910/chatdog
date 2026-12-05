import { AppError } from "./http.js";
import {
  constantTimeEqualBytes,
  constantTimeEqualStrings,
  fromBase64,
  hashPasswordV2,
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
