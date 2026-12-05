import {
  AppError,
  failResponse,
  getClientIp,
  isSameOriginRequest,
  jsonResponse,
  readJsonBody
} from "./http.js";
import {
  constantTimeEqualBytes,
  constantTimeEqualStrings,
  createUpgradeChallengeToken,
  deriveDummyLegacySaltBase64,
  fromBase64,
  hashPasswordV2,
  sha256Base64,
  toBase64,
  validatePassword,
  validateUsername,
  verifyUpgradeChallengeToken
} from "./crypto.js";
import {
  approvePasswordResetRequest,
  authenticateUser,
  completePasswordResetWithCode,
  createSession,
  createUserAccount,
  deleteSessionByRequest,
  getSessionUser,
  importLegacyHistoryForUser,
  issueDirectResetCodeForMember,
  listPasswordResetRequests,
  rejectPasswordResetRequest,
  requireAdminUser,
  requireDb,
  submitPasswordResetRequest,
  toPublicUser
} from "./db.js";
import { checkRateLimit } from "./rate-limit.js";
import { renderUpgradePage } from "./pages.js";

function enforceRateLimit(bucket, key, limit, windowMs) {
  const result = checkRateLimit(bucket, key, limit, windowMs);
  if (!result.allowed) {
    throw new AppError(
      "rate_limited",
      "操作太頻繁，請稍候再試。",
      429
    );
  }
}

function getUpgradeSecret(env) {
  return env.CHATDOG_ADMIN_PASSWORD || env.GEMINI_API_KEY || "chatdog-upgrade-fallback-secret";
}

function toSafeMillis(value, fallback = Date.now()) {
  if (typeof value === "number" && Number.isFinite(value) && value > 0 && value < 8.64e15) {
    return Math.trunc(value);
  }
  const parsed = Date.parse(String(value || ""));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export async function handleApiRequest(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;

  if (path === "/api/auth/upgrade" && request.method === "GET") {
    return renderUpgradePage();
  }

  const isMutating = request.method !== "GET" && request.method !== "HEAD";
  if (!isSameOriginRequest(request, { requireOrigin: isMutating })) {
    return failResponse("forbidden_origin", "只接受來自 ChatDOG 網站嘅請求。", 403);
  }

  const ip = getClientIp(request);

  try {
    const db = requireDb(env);

    // --- Auth: Me ---
    if (path === "/api/auth/me" && request.method === "GET") {
      const user = await getSessionUser(request, env);
      return user
        ? jsonResponse({ ok: true, user: toPublicUser(user) })
        : failResponse("not_signed_in", "請先登入。", 401);
    }

    // --- Auth: Register ---
    if (path === "/api/auth/register" && request.method === "POST") {
      enforceRateLimit("register-ip", ip, 10, 10 * 60 * 1000);
      const body = await readJsonBody(request, 64 * 1024);
      const user = await createUserAccount(env, body.username, body.password, body.adminCode);
      const session = await createSession(request, db, user.id);
      return jsonResponse({ ok: true, user: toPublicUser(user) }, 201, { "Set-Cookie": session.cookie });
    }

    // --- Auth: Login ---
    if (path === "/api/auth/login" && request.method === "POST") {
      enforceRateLimit("login-ip", ip, 20, 5 * 60 * 1000);
      const body = await readJsonBody(request, 64 * 1024);
      const normalizedUser = String(body.username || "").trim().toLowerCase();
      if (normalizedUser) {
        enforceRateLimit("login-user", `${ip}:${normalizedUser}`, 12, 5 * 60 * 1000);
      }
      const user = await authenticateUser(env, body.username, body.password, body.adminCode);
      const session = await createSession(request, db, user.id);
      return jsonResponse({ ok: true, user: toPublicUser(user) }, 200, { "Set-Cookie": session.cookie });
    }

    // --- Auth: Logout ---
    if (path === "/api/auth/logout" && request.method === "POST") {
      const clearCookie = await deleteSessionByRequest(request, db);
      return jsonResponse({ ok: true }, 200, { "Set-Cookie": clearCookie });
    }

    // --- Auth: Submit Forgot-Password Reset Request (anti-enumeration) ---
    if (path === "/api/auth/reset-requests" && request.method === "POST") {
      enforceRateLimit("reset-req-ip", ip, 5, 15 * 60 * 1000);
      const body = await readJsonBody(request, 16 * 1024);
      const normalizedUser = String(body.username || "").trim().toLowerCase();
      if (normalizedUser) {
        enforceRateLimit("reset-req-user", `${ip}:${normalizedUser}`, 3, 30 * 60 * 1000);
      }
      await submitPasswordResetRequest(env, body.username, body.note);
      return jsonResponse({
        ok: true,
        message: "已收到重設密碼申請！請聯絡管理員核實身份，並取得 30 分鐘一次性重設碼。"
      });
    }

    // --- Auth: Complete Password Reset Using Admin-Issued One-Time Code ---
    if (path === "/api/auth/reset-password" && request.method === "POST") {
      enforceRateLimit("reset-pw-ip", ip, 8, 10 * 60 * 1000);
      const body = await readJsonBody(request, 32 * 1024);
      const normalizedUser = String(body.username || "").trim().toLowerCase();
      if (normalizedUser) {
        enforceRateLimit("reset-pw-user", `${ip}:${normalizedUser}`, 8, 10 * 60 * 1000);
      }
      const { user, session } = await completePasswordResetWithCode(
        request,
        env,
        body.username,
        body.resetCode,
        body.newPassword,
        body.confirmPassword
      );
      return jsonResponse({ ok: true, user: toPublicUser(user) }, 200, { "Set-Cookie": session.cookie });
    }

    // --- Auth: Change Password ---
    if (path === "/api/auth/change-password" && request.method === "POST") {
      const user = await getSessionUser(request, env);
      if (!user) return failResponse("not_signed_in", "請先登入。", 401);
      enforceRateLimit("change-pw", user.id, 10, 10 * 60 * 1000);

      const body = await readJsonBody(request, 64 * 1024);
      const stored = await db
        .prepare("SELECT password_salt, password_hash FROM users WHERE id = ? LIMIT 1")
        .bind(user.id)
        .first();
      if (!stored) return failResponse("not_signed_in", "請重新登入。", 401);

      const currentPassword = String(body.currentPassword ?? "");
      if (currentPassword.length > 1024) {
        return failResponse("invalid_current_password", "舊密碼不正確。", 401);
      }
      const candidateHash = await hashPasswordV2(currentPassword, fromBase64(stored.password_salt));
      const savedHash = fromBase64(stored.password_hash);
      if (!constantTimeEqualBytes(candidateHash, savedHash)) {
        return failResponse("invalid_current_password", "舊密碼不正確。", 401);
      }

      const newPassword = validatePassword(
        body.newPassword,
        "新密碼至少需要 8 個字元，且不可超過 1024 個字元。"
      );
      const confirmPassword = String(body.confirmPassword ?? "");
      if (newPassword !== confirmPassword) {
        return failResponse("password_mismatch", "新密碼與確認不一致。", 400);
      }

      const salt = crypto.getRandomValues(new Uint8Array(32));
      const hash = await hashPasswordV2(newPassword, salt);
      const now = Date.now();
      await db
        .prepare("UPDATE users SET password_salt = ?, password_hash = ?, updated_at = ? WHERE id = ?")
        .bind(toBase64(salt), toBase64(hash), now, user.id)
        .run();
      await db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(user.id).run();
      const session = await createSession(request, db, user.id);
      return jsonResponse({ ok: true, user: toPublicUser(user) }, 200, { "Set-Cookie": session.cookie });
    }

    // --- Auth: Legacy Upgrade Challenge (anti-enumeration) ---
    if (path === "/api/auth/upgrade/challenge" && request.method === "POST") {
      enforceRateLimit("upgrade-challenge", ip, 10, 5 * 60 * 1000);
      const body = await readJsonBody(request, 16 * 1024);
      const username = String(body.username || "").trim();
      if (!username || username.length > 64) {
        return failResponse("invalid_username", "請輸入有效的帳戶名稱。", 400);
      }

      const secret = getUpgradeSecret(env);
      const row = await db
        .prepare("SELECT password_salt, status FROM users WHERE username = ? COLLATE NOCASE LIMIT 1")
        .bind(username)
        .first();

      let salt = await deriveDummyLegacySaltBase64(secret, username);
      if (row && row.status === "active") {
        try {
          if (fromBase64(row.password_salt).length === 16) {
            salt = row.password_salt;
          }
        } catch {
          // Keep dummy salt
        }
      }

      const challengeToken = await createUpgradeChallengeToken(secret, username);
      return jsonResponse({ ok: true, salt, challengeToken });
    }

    // --- Auth: Legacy Upgrade Submit (server-generated salt + challenge token) ---
    if (path === "/api/auth/upgrade" && request.method === "POST") {
      enforceRateLimit("upgrade-submit", ip, 8, 5 * 60 * 1000);
      const body = await readJsonBody(request, 64 * 1024);
      const username = String(body.username || "").trim();
      const newPassword = validatePassword(
        body.newPassword,
        "新密碼至少需要 8 個字元，且不可超過 1024 個字元。"
      );

      const secret = getUpgradeSecret(env);
      const validChallenge = await verifyUpgradeChallengeToken(secret, username, body.challengeToken);
      if (!validChallenge) {
        return failResponse("invalid_challenge", "驗證逾時或無效，請重新提交。", 400);
      }

      const row = await db
        .prepare(
          "SELECT id, username, password_salt, password_hash, role, status, created_at " +
            "FROM users WHERE username = ? COLLATE NOCASE LIMIT 1"
        )
        .bind(username)
        .first();

      let isLegacyAccount = false;
      if (row && row.status === "active") {
        try {
          isLegacyAccount = fromBase64(row.password_salt).length === 16;
        } catch {
          isLegacyAccount = false;
        }
      }
      if (!isLegacyAccount) {
        return failResponse("invalid_credentials", "帳戶或目前密碼不正確。", 401);
      }

      const legacyCandidates = (Array.isArray(body.legacyHashes) ? body.legacyHashes : [body.legacyHash]).slice(0, 2);
      let storedHashBytes;
      try {
        storedHashBytes = fromBase64(row.password_hash);
      } catch {
        return failResponse("invalid_credentials", "帳戶或目前密碼不正確。", 401);
      }

      const matchedLegacy = legacyCandidates.some(candidate => {
        try {
          return constantTimeEqualBytes(fromBase64(candidate), storedHashBytes);
        } catch {
          return false;
        }
      });
      if (!matchedLegacy) {
        return failResponse("invalid_credentials", "帳戶或目前密碼不正確。", 401);
      }

      if (row.role === "admin") {
        if (!env.CHATDOG_ADMIN_PASSWORD) {
          return failResponse("admin_setup_required", "管理員確認密碼尚未設定。", 503);
        }
        if (!constantTimeEqualStrings(body.adminCode, env.CHATDOG_ADMIN_PASSWORD)) {
          return failResponse("admin_verification_failed", "管理員確認密碼不正確。", 401);
        }
      }

      // Always generate salt server-side (never trust client-supplied salt)
      const newSalt = crypto.getRandomValues(new Uint8Array(32));
      const newHash = await hashPasswordV2(newPassword, newSalt);
      const update = await db
        .prepare(
          "UPDATE users SET password_salt = ?, password_hash = ?, updated_at = ? " +
            "WHERE id = ? AND password_salt = ? AND password_hash = ?"
        )
        .bind(toBase64(newSalt), toBase64(newHash), Date.now(), row.id, row.password_salt, row.password_hash)
        .run();

      if (!update?.meta || update.meta.changes !== 1) {
        return failResponse("upgrade_conflict", "帳戶資料已更新，請重新載入後再試。", 409);
      }

      await db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(row.id).run();
      const session = await createSession(request, db, row.id);
      return jsonResponse({ ok: true, user: toPublicUser(row) }, 200, { "Set-Cookie": session.cookie });
    }

    // --- Auth: Import Local (Register + Legacy History) ---
    if (path === "/api/auth/import-local" && request.method === "POST") {
      enforceRateLimit("import-local", ip, 5, 10 * 60 * 1000);
      const body = await readJsonBody(request, 900 * 1024);
      const user = await createUserAccount(env, body.username, body.password, body.adminCode);
      const imported = await importLegacyHistoryForUser(db, user.id, body.legacyData);
      const session = await createSession(request, db, user.id);
      return jsonResponse(
        { ok: true, user: toPublicUser(user), imported },
        201,
        { "Set-Cookie": session.cookie }
      );
    }

    // --- Auth: Import History for Signed-in User ---
    if (path === "/api/auth/import-history" && request.method === "POST") {
      const user = await getSessionUser(request, env);
      if (!user) return failResponse("not_signed_in", "請先登入。", 401);
      enforceRateLimit("import-history", user.id, 10, 10 * 60 * 1000);
      const body = await readJsonBody(request, 900 * 1024);
      const imported = await importLegacyHistoryForUser(db, user.id, body.legacyData);
      return jsonResponse({ ok: true, imported });
    }

    // --- Conversations: List ---
    if (path === "/api/conversations" && request.method === "GET") {
      const user = await getSessionUser(request, env);
      if (!user) return failResponse("not_signed_in", "請先登入。", 401);
      const mode = url.searchParams.get("mode");
      if (mode !== "chat" && mode !== "task") {
        return failResponse("invalid_mode", "模式必須係 chat 或 task。", 400);
      }
      const result = await db
        .prepare(
          "SELECT id, mode, title, messages_json, created_at, updated_at " +
            "FROM conversations WHERE user_id = ? AND mode = ? ORDER BY updated_at DESC LIMIT 200"
        )
        .bind(user.id, mode)
        .all();

      const conversations = (result.results || []).map(row => {
        let messages = [];
        try {
          const parsed = JSON.parse(row.messages_json || "[]");
          if (Array.isArray(parsed)) messages = parsed;
        } catch {
          messages = [];
        }
        return {
          id: row.id,
          mode: row.mode,
          title: row.title,
          messages,
          createdAt: Number(row.created_at) || 0,
          updatedAt: Number(row.updated_at) || 0
        };
      });

      return jsonResponse({ ok: true, conversations });
    }

    // --- Conversations: Create / Update ---
    if (path === "/api/conversations" && request.method === "POST") {
      const user = await getSessionUser(request, env);
      if (!user) return failResponse("not_signed_in", "請先登入。", 401);

      const body = await readJsonBody(request, 600 * 1024);
      if (
        !["chat", "task"].includes(body.mode) ||
        !Array.isArray(body.messages) ||
        body.messages.length < 2 ||
        body.messages.length > 500
      ) {
        return failResponse("invalid_conversation", "對話記錄格式無效。", 400);
      }

      const now = Date.now();
      const messages = body.messages.map(item => ({
        role: item?.role,
        content: item?.content,
        at: toSafeMillis(item?.at, now)
      }));

      if (
        messages.some(
          item =>
            !["user", "assistant"].includes(item.role) ||
            typeof item.content !== "string" ||
            !item.content.trim() ||
            item.content.length > 50000
        )
      ) {
        return failResponse("invalid_conversation", "對話訊息格式無效或太長。", 400);
      }

      const serialized = JSON.stringify(messages);
      if (serialized.length > 500000) {
        return failResponse("conversation_too_large", "呢段對話太長，暫時無法儲存。", 413);
      }

      const firstUser = messages.find(item => item.role === "user")?.content || "對話記錄";
      const id = String(body.id || crypto.randomUUID()).trim().slice(0, 100);
      if (!id) {
        return failResponse("invalid_conversation", "對話 ID 無效。", 400);
      }
      const title = String(body.title || firstUser).trim().slice(0, 120) || "對話記錄";
      const createdAt = toSafeMillis(body.createdAt, now);
      const updatedAt = toSafeMillis(body.updatedAt, now);

      const result = await db
        .prepare(
          "INSERT INTO conversations (id, user_id, mode, title, messages_json, created_at, updated_at) " +
            "VALUES (?, ?, ?, ?, ?, ?, ?) " +
            "ON CONFLICT(id) DO UPDATE SET title = excluded.title, messages_json = excluded.messages_json, updated_at = excluded.updated_at " +
            "WHERE conversations.user_id = excluded.user_id AND conversations.mode = excluded.mode"
        )
        .bind(id, user.id, body.mode, title, serialized, createdAt, updatedAt)
        .run();

      if (!result?.meta?.changes) {
        return failResponse("conversation_conflict", "無法儲存呢段對話，請重新開一段對話。", 409);
      }
      return jsonResponse({ ok: true, id, updatedAt });
    }

    // --- Conversations: Delete ---
    if (path.startsWith("/api/conversations/") && request.method === "DELETE") {
      const user = await getSessionUser(request, env);
      if (!user) return failResponse("not_signed_in", "請先登入。", 401);
      const id = decodeURIComponent(path.slice("/api/conversations/".length)).trim();
      if (!id) return failResponse("not_found", "找不到該段對話。", 404);

      const res = await db
        .prepare("DELETE FROM conversations WHERE id = ? AND user_id = ?")
        .bind(id, user.id)
        .run();
      if (!res?.meta?.changes) {
        return failResponse("not_found", "找不到該段對話。", 404);
      }
      return jsonResponse({ ok: true, id });
    }

    // --- Admin: List Users ---
    if (path === "/api/admin/users" && request.method === "GET") {
      await requireAdminUser(request, env);
      const result = await db
        .prepare("SELECT id, username, role, status, created_at FROM users ORDER BY created_at DESC")
        .all();
      return jsonResponse({ ok: true, users: (result.results || []).map(toPublicUser) });
    }

    // --- Admin: List Password Reset Requests ---
    if (path === "/api/admin/reset-requests" && request.method === "GET") {
      await requireAdminUser(request, env);
      const requests = await listPasswordResetRequests(db);
      return jsonResponse({ ok: true, requests });
    }

    // --- Admin: Approve Reset Request & Generate One-Time Reset Code ---
    if (path.startsWith("/api/admin/reset-requests/") && path.endsWith("/approve") && request.method === "POST") {
      const admin = await requireAdminUser(request, env);
      enforceRateLimit("admin-reset-op", admin.id, 30, 5 * 60 * 1000);
      const id = decodeURIComponent(
        path.slice("/api/admin/reset-requests/".length, -"/approve".length)
      ).trim();
      if (!id) return failResponse("not_found", "搵唔到該重設密碼申請。", 404);
      const issued = await approvePasswordResetRequest(db, admin, id);
      return jsonResponse({ ok: true, ...issued });
    }

    // --- Admin: Reject Reset Request ---
    if (path.startsWith("/api/admin/reset-requests/") && path.endsWith("/reject") && request.method === "POST") {
      const admin = await requireAdminUser(request, env);
      enforceRateLimit("admin-reset-op", admin.id, 30, 5 * 60 * 1000);
      const id = decodeURIComponent(
        path.slice("/api/admin/reset-requests/".length, -"/reject".length)
      ).trim();
      if (!id) return failResponse("not_found", "搵唔到該重設密碼申請。", 404);
      await rejectPasswordResetRequest(db, admin, id);
      return jsonResponse({ ok: true, id });
    }

    // --- Admin: Directly Issue One-Time Reset Code For Any Active Member ---
    if (path.startsWith("/api/admin/users/") && path.endsWith("/reset-code") && request.method === "POST") {
      const admin = await requireAdminUser(request, env);
      enforceRateLimit("admin-reset-op", admin.id, 30, 5 * 60 * 1000);
      const userId = decodeURIComponent(
        path.slice("/api/admin/users/".length, -"/reset-code".length)
      ).trim();
      if (!userId || userId === admin.id) {
        return failResponse("invalid_target", "無法為呢個帳戶產生重設碼。", 400);
      }
      const issued = await issueDirectResetCodeForMember(db, admin, userId);
      return jsonResponse({ ok: true, ...issued });
    }

    // --- Admin: Enable / Disable Member (Fixed: selects `role`!) ---
    if (path.startsWith("/api/admin/users/") && request.method === "PATCH") {
      const admin = await requireAdminUser(request, env);
      enforceRateLimit("admin-patch", admin.id, 60, 60 * 1000);

      const id = decodeURIComponent(path.slice("/api/admin/users/".length)).trim();
      if (!id || id === admin.id) {
        return failResponse("invalid_target", "無法修改呢個帳戶。", 400);
      }

      const body = await readJsonBody(request, 16 * 1024);
      if (!["active", "disabled"].includes(body.status)) {
        return failResponse("invalid_status", "帳戶狀態無效。", 400);
      }

      const target = await db
        .prepare("SELECT id, username, role, status FROM users WHERE id = ? LIMIT 1")
        .bind(id)
        .first();
      if (!target || target.role === "admin") {
        return failResponse("not_found", "搵唔到可以管理嘅會員帳戶。", 404);
      }

      await db
        .prepare("UPDATE users SET status = ?, updated_at = ? WHERE id = ?")
        .bind(body.status, Date.now(), id)
        .run();
      if (body.status === "disabled") {
        await db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(id).run();
      }
      return jsonResponse({ ok: true });
    }

    // --- Admin: Batch Import (Fixed 3-arg failResponse, session check, atomic batch, role validation) ---
    if (path === "/api/admin/import-local-batch" && request.method === "POST") {
      enforceRateLimit("admin-import", ip, 5, 10 * 60 * 1000);
      const body = await readJsonBody(request, 900 * 1024);

      if (!env.CHATDOG_ADMIN_PASSWORD || !constantTimeEqualStrings(body.adminCode, env.CHATDOG_ADMIN_PASSWORD)) {
        return failResponse("admin_verification_failed", "管理員確認密碼不正確。", 403);
      }

      // Require active admin session unless no admin account exists yet (bootstrap case)
      const adminCountRow = await db.prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'admin'").first();
      if (Number(adminCountRow?.n || 0) > 0) {
        await requireAdminUser(request, env);
      }

      if (!Array.isArray(body.accounts) || !Array.isArray(body.histories) || !Array.isArray(body.localValues)) {
        return failResponse("invalid_import_payload", "匯入資料格式無效。", 400);
      }

      const accountMap = new Map();
      for (const source of body.accounts) {
        const username = validateUsername(source?.username);
        const salt = String(source?.salt || "");
        const hash = String(source?.hash || "");
        if (!salt || !hash) {
          return failResponse("invalid_account_record", "帳戶雜湊資料不完整。", 400);
        }
        try {
          if (fromBase64(salt).length < 16 || fromBase64(hash).length !== 32) {
            return failResponse("invalid_account_record", "帳戶雜湊格式無效。", 400);
          }
        } catch {
          return failResponse("invalid_account_record", "帳戶雜湊格式無效。", 400);
        }
        const normalized = username.toLowerCase();
        if (accountMap.has(normalized)) {
          return failResponse("duplicate_account_record", "匯入清單內有重複用戶名。", 400);
        }
        const existing = await db
          .prepare("SELECT id, password_salt, password_hash, status FROM users WHERE username = ? COLLATE NOCASE LIMIT 1")
          .bind(username)
          .first();
        if (existing && (existing.password_salt !== salt || existing.password_hash !== hash)) {
          return failResponse("account_conflict", "現有帳戶與匯入資料衝突。", 409);
        }
        accountMap.set(normalized, {
          id: existing?.id || crypto.randomUUID(),
          username: normalized === "hayden" ? "Hayden" : username,
          salt,
          hash,
          createdAt: toSafeMillis(source.createdAt),
          role: normalized === "hayden" ? "admin" : "member",
          status: existing?.status || "active",
          existed: !!existing
        });
      }

      const pendingConversations = [];
      for (const group of body.histories) {
        const owner = accountMap.get(String(group?.username || "").trim().toLowerCase());
        if (!owner || !Array.isArray(group.entries)) {
          return failResponse("invalid_history_group", "對話歷史分組無效。", 400);
        }
        for (const entry of group.entries) {
          const entryKey = String(entry?.key || "");
          const value = entry?.value;
          const values = Array.isArray(value)
            ? value
            : Array.isArray(value?.threads)
              ? value.threads
              : value && typeof value === "object"
                ? [value]
                : null;
          if (!entryKey || !values) {
            return failResponse("invalid_history_entry", "對話歷史項目無效。", 400);
          }
          for (let index = 0; index < values.length; index += 1) {
            const raw = values[index];
            if (!raw || typeof raw !== "object") {
              return failResponse("invalid_history_record", "對話紀錄格式無效。", 400);
            }
            const mode = raw.mode === "task" || entryKey.toLowerCase().includes("task") ? "task" : "chat";
            const createdAt = toSafeMillis(raw.createdAt ?? raw.at);
            const updatedAt = toSafeMillis(raw.updatedAt ?? raw.at ?? createdAt, createdAt);
            let sourceMessages = Array.isArray(raw.messages)
              ? raw.messages
              : Array.isArray(raw.items)
                ? raw.items
                : null;
            if (!sourceMessages && ("prompt" in raw || "reply" in raw)) {
              sourceMessages = [
                { role: "user", content: raw.prompt, at: raw.at },
                { role: "assistant", content: raw.reply, at: raw.at }
              ];
            }
            if (!Array.isArray(sourceMessages) || !sourceMessages.length) {
              return failResponse("unsupported_history_record", "不支援的對話紀錄格式。", 400);
            }
            const messages = [];
            for (const item of sourceMessages) {
              if (!item || typeof item !== "object") {
                return failResponse("invalid_history_message", "對話訊息格式無效。", 400);
              }
              const role = item.role === "assistant" ? "assistant" : "user";
              messages.push({
                role,
                content: String(item.content ?? item.text ?? ""),
                at: item.at == null ? createdAt : toSafeMillis(item.at, createdAt)
              });
            }
            const firstUser = messages.find(item => item.role === "user")?.content || "對話記錄";
            const title = String(raw.title || raw.prompt || firstUser).slice(0, 120);
            const suffix = raw.id ? String(raw.id) : String(index);
            const id = `local-${owner.id}-${encodeURIComponent(entryKey)}-${encodeURIComponent(suffix)}`.slice(0, 100);
            const messagesJson = JSON.stringify(messages);
            if (messagesJson.length > 450000) {
              return failResponse("history_record_too_large", "對話紀錄太大。", 413);
            }
            pendingConversations.push({ id, userId: owner.id, mode, title, messagesJson, createdAt, updatedAt });
          }
        }
      }

      if (Number(body.expectedConversations) !== pendingConversations.length) {
        return failResponse("history_count_mismatch", "對話數量與預期不符。", 400);
      }
      if (Number(body.expectedArchiveCount) !== body.localValues.length) {
        return failResponse("archive_count_mismatch", "封存紀錄數量與預期不符。", 400);
      }

      const archive = [];
      const seenKeys = new Set();
      for (const source of body.localValues) {
        const key = String(source?.key || "");
        const value = source?.value;
        if (!(key.startsWith("chatdog.") || key.startsWith("chatdog-")) || typeof value !== "string" || seenKeys.has(key)) {
          return failResponse("invalid_archive_record", "封存項目無效或重複。", 400);
        }
        seenKeys.add(key);
        const sha256 = await sha256Base64(value);
        const existing = await db
          .prepare("SELECT sha256 FROM chatdog_local_archive WHERE storage_key = ? LIMIT 1")
          .bind(key)
          .first();
        if (existing && existing.sha256 !== sha256) {
          return failResponse("archive_conflict", "封存紀錄與資料庫內容衝突。", 409);
        }
        archive.push({ key, value, sha256 });
      }

      const statements = [];
      const now = Date.now();
      for (const account of accountMap.values()) {
        if (account.existed) {
          statements.push(
            db
              .prepare("UPDATE users SET role = ?, created_at = ?, updated_at = ? WHERE id = ?")
              .bind(account.role, account.createdAt, now, account.id)
          );
        } else {
          statements.push(
            db
              .prepare(
                "INSERT INTO users (id, username, password_salt, password_hash, role, status, created_at, updated_at) " +
                  "VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
              )
              .bind(
                account.id,
                account.username,
                account.salt,
                account.hash,
                account.role,
                account.status,
                account.createdAt,
                account.createdAt
              )
          );
        }
      }
      for (const item of archive) {
        statements.push(
          db
            .prepare(
              "INSERT OR IGNORE INTO chatdog_local_archive (storage_key, data_json, sha256, imported_at) " +
                "VALUES (?, ?, ?, ?)"
            )
            .bind(item.key, item.value, item.sha256, now)
        );
      }
      for (const item of pendingConversations) {
        statements.push(
          db
            .prepare(
              "INSERT OR IGNORE INTO conversations (id, user_id, mode, title, messages_json, created_at, updated_at) " +
                "VALUES (?, ?, ?, ?, ?, ?, ?)"
            )
            .bind(item.id, item.userId, item.mode, item.title, item.messagesJson, item.createdAt, item.updatedAt)
        );
      }

      if (statements.length) {
        await db.batch(statements);
      }

      const usersTotal = await db.prepare("SELECT COUNT(*) AS n FROM users").first();
      const conversationsTotal = await db.prepare("SELECT COUNT(*) AS n FROM conversations").first();
      const archiveTotal = await db.prepare("SELECT COUNT(*) AS n FROM chatdog_local_archive").first();

      return jsonResponse({
        ok: true,
        imported: {
          accounts: accountMap.size,
          conversations: pendingConversations.length,
          archiveRecords: archive.length
        },
        verified: {
          users: Number(usersTotal?.n || 0),
          conversations: Number(conversationsTotal?.n || 0),
          archiveRecords: Number(archiveTotal?.n || 0)
        }
      });
    }

    return failResponse("not_found", "找不到呢個 API 路徑。", 404);
  } catch (error) {
    if (error instanceof AppError) {
      return failResponse(error.code, error.message, error.status);
    }
    return failResponse("server_error", "Cloudflare 暫時未能處理，請稍後再試。", 500);
  }
}
