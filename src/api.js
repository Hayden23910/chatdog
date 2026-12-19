import {
  AppError,
  decodePathSegment,
  failResponse,
  getClientIp,
  isSameOriginRequest,
  jsonResponse,
  readJsonBody,
  redactSecrets
} from "./http.js";
import {
  constantTimeEqualBytes,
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
  assertAdminCode,
  authenticateUser,
  buildSessionInsert,
  bulkUpdateMembers,
  completePasswordResetWithCode,
  createSession,
  createUserAccount,
  deleteMemberAccount,
  deleteSessionByRequest,
  getAdminOverview,
  getSessionUser,
  getSmartQuotaState,
  getUserDailyUsageSummary,
  importLegacyHistoryForUser,
  issueDirectResetCodeForMember,
  listAdminUsersWithStats,
  listPasswordResetRequests,
  rejectPasswordResetRequest,
  requireAdminUser,
  requireDb,
  resetUserDailyUsage,
  revokeMemberSessions,
  rotatePasswordAndRevokeState,
  runAdminHousekeeping,
  submitPasswordResetRequest,
  toPublicUser,
  toSafeMillis,
  updateMemberStatus,
  updateSmartQuotaMode,
  updateUserDailyLimits
} from "./db.js";
import { getModelPoolHealth } from "./chat.js";
import { getImageStudioStats } from "./image.js";
import {
  blockIpManually,
  checkLoginLockout,
  clearLoginFailures,
  getSecurityDashboardSnapshot,
  getSecurityPolicy,
  recordLoginFailure,
  recordSecurityEvent,
  unlockSecurityLockout,
  updateSecurityPolicy
} from "./security.js";
import { checkRateLimit } from "./rate-limit.js";
import { renderUpgradePage } from "./pages.js";

function enforceRateLimit(bucket, key, limit, windowMs) {
  const result = checkRateLimit(bucket, key, limit, windowMs);
  if (!result.allowed) {
    throw new AppError(
      "rate_limited",
      "操作太頻繁，請稍候再試。",
      429,
      { "Retry-After": String(result.retryAfterSeconds) }
    );
  }
}

// Isolate GEMINI_API_KEY strictly to AI requests — NEVER reuse it for auth challenge HMAC signing
function getUpgradeSecret(env) {
  const secret = env?.CHATDOG_UPGRADE_SECRET || env?.CHATDOG_ADMIN_PASSWORD;
  if (!secret) {
    throw new AppError("service_not_configured", "系統安全驗證金鑰尚未設定，請稍後再試。", 503);
  }
  return secret;
}

const TURNSTILE_SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const TURNSTILE_VERIFY_TIMEOUT_MS = 10_000;
const TURNSTILE_MAX_TOKEN_LENGTH = 2048;

function isTurnstileConfigured(env) {
  return Boolean(
    typeof env?.TURNSTILE_SECRET === "string" &&
      env.TURNSTILE_SECRET.trim().length > 0 &&
      !/[\s\x00-\x1f\x7f]/.test(env.TURNSTILE_SECRET.trim())
  );
}

async function verifyTurnstileToken(request, env, body, expectedAction, fetchImpl = fetch) {
  if (!isTurnstileConfigured(env)) {
    return;
  }

  const secret = env.TURNSTILE_SECRET.trim();
  const expectedHostnames = new Set(
    String(env?.TURNSTILE_HOSTNAMES || "")
      .split(",")
      .map(h => h.trim().toLowerCase())
      .filter(Boolean)
  );
  if (expectedHostnames.size === 0) {
    throw new AppError("bot_verification_failed", "Cloudflare 防機械人驗證未完成，請重新驗證再試。", 403);
  }

  const rawToken = body?.["cf-turnstile-response"];
  const token = typeof rawToken === "string" ? rawToken.trim() : "";
  if (!token || token.length > TURNSTILE_MAX_TOKEN_LENGTH) {
    throw new AppError("bot_verification_failed", "請先完成 Cloudflare 防機械人驗證再繼續。", 403);
  }

  const params = new URLSearchParams({
    secret,
    response: token
  });
  const clientIp = getClientIp(request);
  if (clientIp && clientIp !== "local") {
    params.set("remoteip", clientIp);
  }

  let verifyRes;
  let result;
  try {
    verifyRes = await fetchImpl(TURNSTILE_SITEVERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params,
      signal: typeof AbortSignal?.timeout === "function" ? AbortSignal.timeout(TURNSTILE_VERIFY_TIMEOUT_MS) : undefined
    });
    result = await verifyRes.json();
  } catch (error) {
    console.error(
      JSON.stringify({
        level: "warn",
        event: "turnstile_siteverify_error",
        action: expectedAction,
        error: redactSecrets(error instanceof Error ? error.message : String(error), [secret])
      })
    );
    throw new AppError("bot_verification_failed", "Cloudflare 防機械人驗證逾時或失敗，請重新驗證再試。", 403);
  }

  const hostname = typeof result?.hostname === "string" ? result.hostname.trim().toLowerCase() : "";
  if (
    verifyRes.ok !== true ||
    result?.success !== true ||
    result?.action !== expectedAction ||
    !expectedHostnames.has(hostname)
  ) {
    throw new AppError("bot_verification_failed", "Cloudflare 防機械人驗證未通過或已過期，請重新驗證再試。", 403);
  }
}

export async function handleApiRequest(request, env, ctx = null, fetchImpl = fetch) {
  const url = new URL(request.url);
  const path = url.pathname;

  if (path === "/api/auth/upgrade" && (request.method === "GET" || request.method === "HEAD")) {
    const page = renderUpgradePage();
    if (request.method === "HEAD") {
      return new Response(null, { status: page.status, headers: page.headers });
    }
    return page;
  }

  const ip = getClientIp(request);

  const isMutating = request.method !== "GET" && request.method !== "HEAD";
  if (!isSameOriginRequest(request, { requireOrigin: isMutating })) {
    if (env?.DB) {
      await recordSecurityEvent(env.DB, {
        severity: "high",
        eventType: "forbidden_origin",
        ip,
        path,
        detail: `Cross-origin ${request.method} blocked (Origin: ${String(request.headers.get("Origin") || "none").slice(0, 80)})`
      });
    }
    return failResponse("forbidden_origin", "只接受來自 ChatDOG 網站嘅請求。", 403);
  }

  try {
    const db = requireDb(env);
    const secPolicy = await getSecurityPolicy(db, Date.now()).catch(() => ({ defenseLevel: "normal" }));

    // --- Auth: Me ---
    if (path === "/api/auth/me" && request.method === "GET") {
      const user = await getSessionUser(request, env);
      if (!user) return failResponse("not_signed_in", "請先登入。", 401);
      const quota = await getUserDailyUsageSummary(db, user).catch(() => null);
      return jsonResponse({ ok: true, user: toPublicUser(user), ...(quota ? { quota } : {}) });
    }

    // --- Auth: Register ---
    if (path === "/api/auth/register" && request.method === "POST") {
      if (
        String(env?.CHATDOG_SIGNUP_CLOSED || "").trim().toLowerCase() === "true" ||
        secPolicy.defenseLevel === "elevated" ||
        secPolicy.defenseLevel === "lockdown"
      ) {
        return failResponse("signup_closed", "目前系統安全戒備中，暫停公開註冊，請聯絡管理員。", 403);
      }
      enforceRateLimit("register-ip", ip, 10, 10 * 60 * 1000);
      const body = await readJsonBody(request, 64 * 1024);
      await verifyTurnstileToken(request, env, body, "signup", fetchImpl);
      const user = await createUserAccount(env, body.username, body.password, body.adminCode);
      const session = await createSession(request, db, user.id, ctx);
      return jsonResponse({ ok: true, user: toPublicUser(user) }, 201, { "Set-Cookie": session.cookie });
    }

    // --- Auth: Login ---
    if (path === "/api/auth/login" && request.method === "POST") {
      const loginIpCap = secPolicy.defenseLevel === "normal" ? 20 : 10;
      const loginUserCap = secPolicy.defenseLevel === "normal" ? 12 : 6;
      enforceRateLimit("login-ip", ip, loginIpCap, 5 * 60 * 1000);
      const body = await readJsonBody(request, 64 * 1024);
      const normalizedUser = typeof body.username === "string" ? body.username.trim().toLowerCase() : "";
      if (normalizedUser) {
        enforceRateLimit("login-user", `${ip}:${normalizedUser}`, loginUserCap, 5 * 60 * 1000);
      }
      const d1Lock = await checkLoginLockout(db, ip, normalizedUser);
      if (d1Lock.locked) {
        return failResponse(
          "rate_limited",
          "登入連續失敗過多，系統已啟動分散式防暴力破解鎖定，請稍候再試。",
          429,
          { "Retry-After": String(d1Lock.retryAfterSeconds) },
          { reason: "account_locked" }
        );
      }
      await verifyTurnstileToken(request, env, body, "login", fetchImpl);
      let user;
      try {
        user = await authenticateUser(env, body.username, body.password, body.adminCode);
      } catch (authError) {
        if (authError instanceof AppError && (authError.status === 401 || authError.status === 403 || authError.status === 404)) {
          await recordLoginFailure(db, {
            ip,
            username: normalizedUser,
            isAdminFailure: authError.code === "admin_verification_failed",
            path,
            detail: authError.code
          });
        }
        throw authError;
      }
      await clearLoginFailures(db, normalizedUser);
      const session = await createSession(request, db, user.id, ctx);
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
      const normalizedUser = typeof body.username === "string" ? body.username.trim().toLowerCase() : "";
      if (normalizedUser) {
        enforceRateLimit("reset-req-user", `${ip}:${normalizedUser}`, 3, 30 * 60 * 1000);
      }
      await verifyTurnstileToken(request, env, body, "reset_request", fetchImpl);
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
      const normalizedUser = typeof body.username === "string" ? body.username.trim().toLowerCase() : "";
      if (normalizedUser) {
        enforceRateLimit("reset-pw-user", `${ip}:${normalizedUser}`, 8, 10 * 60 * 1000);
      }
      const { user, session } = await completePasswordResetWithCode(
        request,
        env,
        body.username,
        body.resetCode,
        body.newPassword,
        body.confirmPassword,
        ctx
      );
      return jsonResponse({ ok: true, user: toPublicUser(user) }, 200, { "Set-Cookie": session.cookie });
    }

    // --- Auth: Change Password ---
    if (path === "/api/auth/change-password" && request.method === "POST") {
      const user = await getSessionUser(request, env);
      if (!user) return failResponse("not_signed_in", "請先登入。", 401);
      enforceRateLimit("change-pw", user.id, 10, 10 * 60 * 1000);

      const body = await readJsonBody(request, 64 * 1024);
      if (typeof body.currentPassword !== "string" || !body.currentPassword || body.currentPassword.length > 1024) {
        return failResponse("invalid_current_password", "舊密碼不正確。", 401);
      }
      const newPassword = validatePassword(
        body.newPassword,
        "新密碼至少需要 8 個字元，且不可超過 1024 個字元。"
      );
      if (typeof body.confirmPassword !== "string" || newPassword !== body.confirmPassword) {
        return failResponse("password_mismatch", "新密碼與確認不一致。", 400);
      }

      const stored = await db
        .prepare("SELECT password_salt, password_hash FROM users WHERE id = ? LIMIT 1")
        .bind(user.id)
        .first();
      if (!stored) return failResponse("not_signed_in", "請重新登入。", 401);

      let saltBytes;
      let savedHash;
      try {
        saltBytes = fromBase64(stored.password_salt);
        savedHash = fromBase64(stored.password_hash);
      } catch {
        return failResponse("server_error", "帳戶資料格式異常，請聯絡管理員。", 500);
      }
      const candidateHash = await hashPasswordV2(body.currentPassword, saltBytes);
      if (!constantTimeEqualBytes(candidateHash, savedHash)) {
        return failResponse("invalid_current_password", "舊密碼不正確。", 401);
      }

      const session = await rotatePasswordAndRevokeState(request, db, user.id, newPassword, Date.now(), ctx, {
        prevSalt: stored.password_salt,
        prevHash: stored.password_hash
      });
      return jsonResponse({ ok: true, user: toPublicUser(user) }, 200, { "Set-Cookie": session.cookie });
    }

    // --- Auth: Legacy Upgrade Challenge (anti-enumeration) ---
    if (path === "/api/auth/upgrade/challenge" && request.method === "POST") {
      enforceRateLimit("upgrade-challenge", ip, 10, 5 * 60 * 1000);
      const body = await readJsonBody(request, 16 * 1024);
      const username = typeof body.username === "string" ? body.username.trim() : "";
      if (!username || username.length > 64) {
        return failResponse("invalid_username", "請輸入有效的帳戶名稱。", 400);
      }
      enforceRateLimit("upgrade-challenge-user", `${ip}:${username.toLowerCase()}`, 6, 5 * 60 * 1000);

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
      const username = typeof body.username === "string" ? body.username.trim() : "";
      if (!username || username.length > 64) {
        return failResponse("invalid_username", "請輸入有效的帳戶名稱。", 400);
      }
      enforceRateLimit("upgrade-submit-user", `${ip}:${username.toLowerCase()}`, 6, 5 * 60 * 1000);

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
        if (typeof candidate !== "string") return false;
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
        await assertAdminCode(env, body.adminCode, { invalidStatus: 401 });
      }

      // Always generate salt server-side (never trust client-supplied salt)
      const now = Date.now();
      const newSalt = crypto.getRandomValues(new Uint8Array(32));
      const newHash = await hashPasswordV2(newPassword, newSalt);
      const { statement: insertSessionStmt, session } = await buildSessionInsert(request, db, row.id, now);

      const upgradeResults = await db.batch([
        db
          .prepare(
            "UPDATE users SET password_salt = ?, password_hash = ?, updated_at = ? " +
              "WHERE id = ? AND status = 'active' AND password_salt = ? AND password_hash = ?"
          )
          .bind(toBase64(newSalt), toBase64(newHash), now, row.id, row.password_salt, row.password_hash),
        db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(row.id),
        db
          .prepare(
            "UPDATE password_reset_requests SET status = 'expired', code_hash = NULL, code_expires_at = NULL, updated_at = ? " +
              "WHERE user_id = ? AND status IN ('pending', 'approved')"
          )
          .bind(now, row.id),
        db.prepare("DELETE FROM sessions WHERE expires_at <= ?").bind(now),
        insertSessionStmt
      ]);

      if (!upgradeResults?.[0]?.meta || upgradeResults[0].meta.changes !== 1) {
        return failResponse("upgrade_conflict", "帳戶資料已更新，請重新載入後再試。", 409);
      }
      return jsonResponse({ ok: true, user: toPublicUser(row) }, 200, { "Set-Cookie": session.cookie });
    }

    // --- Auth: Import Local (Register + Legacy History) ---
    if (path === "/api/auth/import-local" && request.method === "POST") {
      enforceRateLimit("import-local", ip, 5, 10 * 60 * 1000);
      const body = await readJsonBody(request, 900 * 1024);
      const user = await createUserAccount(env, body.username, body.password, body.adminCode);
      let imported = 0;
      let session;
      try {
        imported = await importLegacyHistoryForUser(db, user.id, body.legacyData);
        session = await createSession(request, db, user.id, ctx);
      } catch (err) {
        await db.prepare("DELETE FROM users WHERE id = ?").bind(user.id).run().catch(() => {});
        throw err;
      }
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

    // --- Conversations: List (with optional ETag / 304 fast-path) ---
    if (path === "/api/conversations" && request.method === "GET") {
      const user = await getSessionUser(request, env);
      if (!user) return failResponse("not_signed_in", "請先登入。", 401);
      enforceRateLimit("conv-list", user.id, 60, 60 * 1000);
      const mode = url.searchParams.get("mode");
      if (mode !== "chat" && mode !== "task") {
        return failResponse("invalid_mode", "模式必須係 chat 或 task。", 400);
      }

      const ifNoneMatch = request.headers.get("If-None-Match");
      if (ifNoneMatch) {
        const metaRow = await db
          .prepare(
            "SELECT COUNT(*) AS n, COALESCE(MAX(updated_at), 0) AS max_u " +
              "FROM conversations WHERE user_id = ? AND mode = ?"
          )
          .bind(user.id, mode)
          .first();
        const count = Math.min(200, Number(metaRow?.n || 0));
        const maxUpdatedAt = Number(metaRow?.max_u || 0);
        const fastEtag = `W/"conv-${mode}-${count}-${maxUpdatedAt}"`;
        if (ifNoneMatch === fastEtag) {
          return new Response(null, {
            status: 304,
            headers: {
              "X-Content-Type-Options": "nosniff",
              "X-Frame-Options": "DENY",
              "Referrer-Policy": "strict-origin-when-cross-origin",
              "Cache-Control": "no-store",
              ETag: fastEtag
            }
          });
        }
      }

      const result = await db
        .prepare(
          "SELECT id, mode, title, messages_json, created_at, updated_at " +
            "FROM conversations WHERE user_id = ? AND mode = ? ORDER BY updated_at DESC LIMIT 200"
        )
        .bind(user.id, mode)
        .all();

      let maxUpdatedAt = 0;
      const conversations = (result.results || []).map(row => {
        let messages = [];
        try {
          const parsed = JSON.parse(row.messages_json || "[]");
          if (Array.isArray(parsed)) messages = parsed;
        } catch {
          messages = [];
        }
        const updatedAt = Number(row.updated_at) || 0;
        if (updatedAt > maxUpdatedAt) maxUpdatedAt = updatedAt;
        return {
          id: row.id,
          mode: row.mode,
          title: row.title,
          messages,
          createdAt: Number(row.created_at) || 0,
          updatedAt
        };
      });

      const etag = `W/"conv-${mode}-${conversations.length}-${maxUpdatedAt}"`;
      return jsonResponse({ ok: true, conversations }, 200, { ETag: etag });
    }

    // --- Conversations: Create / Update ---
    if (path === "/api/conversations" && request.method === "POST") {
      const user = await getSessionUser(request, env);
      if (!user) return failResponse("not_signed_in", "請先登入。", 401);
      enforceRateLimit("conv-write", user.id, 60, 60 * 1000);

      const body = await readJsonBody(request, 600 * 1024);
      if (
        !["chat", "task"].includes(body.mode) ||
        !Array.isArray(body.messages) ||
        body.messages.length < 2 ||
        body.messages.length > 500
      ) {
        return failResponse("invalid_conversation", "對話記錄格式無效。", 400);
      }

      const sanitizeStoredAttachments = rawList => {
        if (!Array.isArray(rawList) || rawList.length === 0) return [];
        const safe = [];
        for (const raw of rawList.slice(0, 5)) {
          if (!raw || typeof raw !== "object" || Array.isArray(raw)) continue;
          const name = String(raw.name || "attachment")
            .replace(/[\r\n\t\x00-\x1f\x7f]/g, " ")
            .trim()
            .slice(0, 120);
          if (!name) continue;
          const kind = ["image", "file", "text", "audio"].includes(raw.kind) ? raw.kind : "file";
          const mimeType = String(raw.mimeType || "")
            .trim()
            .slice(0, 80);
          const size = Number.isFinite(Number(raw.size)) && Number(raw.size) >= 0 ? Math.min(Math.floor(Number(raw.size)), 50 * 1024 * 1024) : 0;
          const entry = { name, kind, mimeType, size };
          if (
            typeof raw.preview === "string" &&
            raw.preview.length <= 48000 &&
            /^data:image\/(?:jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(raw.preview)
          ) {
            entry.preview = raw.preview;
          }
          safe.push(entry);
        }
        return safe;
      };

      const sanitizeStoredSources = rawList => {
        if (!Array.isArray(rawList) || rawList.length === 0) return [];
        const safe = [];
        const seen = new Set();
        for (const raw of rawList.slice(0, 8)) {
          if (!raw || typeof raw !== "object" || Array.isArray(raw)) continue;
          const rawUrl = typeof raw.url === "string" ? raw.url.trim().slice(0, 512) : "";
          if (!/^https?:\/\//i.test(rawUrl)) continue;
          let parsedUrl;
          try {
            parsedUrl = new URL(rawUrl);
          } catch {
            continue;
          }
          if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") continue;
          const cleanUrl = parsedUrl.toString();
          if (seen.has(cleanUrl)) continue;
          seen.add(cleanUrl);
          const title = String(raw.title || parsedUrl.hostname || "Source")
            .replace(/[\r\n\t\x00-\x1f\x7f]/g, " ")
            .trim()
            .slice(0, 120);
          safe.push({ title: title || parsedUrl.hostname, url: cleanUrl });
        }
        return safe;
      };

      const sanitizeStoredGeneratedImages = rawList => {
        if (!Array.isArray(rawList) || rawList.length === 0) return [];
        const safe = [];
        for (const raw of rawList.slice(0, 4)) {
          if (!raw || typeof raw !== "object" || Array.isArray(raw)) continue;
          const id = String(raw.id || "").trim().slice(0, 100);
          if (!id || !/^[A-Za-z0-9._-]+$/.test(id) || id === "." || id === "..") continue;
          const rawUrl = typeof raw.url === "string" ? raw.url.trim() : `/api/images/${id}`;
          if (!/^\/api\/images\/[A-Za-z0-9._-]+$/.test(rawUrl)) continue;
          const prompt = String(raw.prompt || "")
            .replace(/[\x00-\x1f\x7f]/g, " ")
            .trim()
            .slice(0, 1200);
          const revisedPrompt = String(raw.revisedPrompt || "")
            .replace(/[\x00-\x1f\x7f]/g, " ")
            .trim()
            .slice(0, 1000);
          const mimeType = String(raw.mimeType || "image/jpeg").trim().slice(0, 64);
          safe.push({
            id,
            url: rawUrl,
            ...(prompt ? { prompt } : {}),
            ...(revisedPrompt ? { revisedPrompt } : {}),
            ...(mimeType ? { mimeType } : {})
          });
        }
        return safe;
      };

      const now = Date.now();
      const maxFutureMs = now + 5 * 60 * 1000;
      const messages = body.messages.map(item => {
        const cleaned = {
          role: item?.role,
          content: typeof item?.content === "string" ? item.content.trim() : item?.content,
          at: Math.min(toSafeMillis(item?.at, now), maxFutureMs)
        };
        if (item?.role === "user" && Array.isArray(item?.attachments) && item.attachments.length > 0) {
          const safeAtts = sanitizeStoredAttachments(item.attachments);
          if (safeAtts.length > 0) cleaned.attachments = safeAtts;
        }
        if (item?.role === "assistant" && Array.isArray(item?.sources) && item.sources.length > 0) {
          const safeSources = sanitizeStoredSources(item.sources);
          if (safeSources.length > 0) cleaned.sources = safeSources;
        }
        if (item?.role === "assistant" && Array.isArray(item?.images) && item.images.length > 0) {
          const safeImages = sanitizeStoredGeneratedImages(item.images);
          if (safeImages.length > 0) cleaned.images = safeImages;
        }
        if (item?.role === "assistant" && item?.truncated === true) {
          cleaned.truncated = true;
        }
        return cleaned;
      });

      if (
        messages.some(
          item =>
            !["user", "assistant"].includes(item.role) ||
            typeof item.content !== "string" ||
            (!item.content &&
              !(item.role === "user" && Array.isArray(item.attachments) && item.attachments.length > 0) &&
              !(item.role === "assistant" && Array.isArray(item.images) && item.images.length > 0)) ||
            item.content.length > 50000
        )
      ) {
        return failResponse("invalid_conversation", "對話訊息格式無效或太長。", 400);
      }

      const serialized = JSON.stringify(messages);
      if (serialized.length > 500000) {
        return failResponse("conversation_too_large", "呢段對話太長，暫時無法儲存。", 413);
      }

      const firstUserMsg = messages.find(item => item.role === "user");
      const firstUser =
        firstUserMsg?.content ||
        (firstUserMsg?.attachments?.[0]?.name ? `📎 ${firstUserMsg.attachments[0].name}` : "對話記錄");
      if ("id" in body && body.id !== undefined && body.id !== null && typeof body.id !== "string") {
        return failResponse("invalid_conversation", "對話 ID 無效。", 400);
      }
      if ("title" in body && body.title !== undefined && body.title !== null && typeof body.title !== "string") {
        return failResponse("invalid_conversation", "對話標題格式無效。", 400);
      }
      const id = (typeof body.id === "string" && body.id.trim() ? body.id.trim() : crypto.randomUUID()).slice(0, 100);
      if (!id || id === "." || id === ".." || /[\\/\x00-\x1f\x7f]/.test(id)) {
        return failResponse("invalid_conversation", "對話 ID 無效。", 400);
      }
      const rawTitle = typeof body.title === "string" ? body.title.trim() : "";
      const title = (rawTitle || firstUser).slice(0, 120) || "對話記錄";
      const createdAt = Math.min(toSafeMillis(body.createdAt, now), maxFutureMs);
      const updatedAt = Math.max(createdAt, Math.min(toSafeMillis(body.updatedAt, now), maxFutureMs));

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

    // --- Conversations: Rename (PATCH) ---
    if (path.startsWith("/api/conversations/") && request.method === "PATCH") {
      const user = await getSessionUser(request, env);
      if (!user) return failResponse("not_signed_in", "請先登入。", 401);
      enforceRateLimit("conv-write", user.id, 60, 60 * 1000);
      const id = decodePathSegment(path.slice("/api/conversations/".length));
      if (!id) return failResponse("not_found", "找不到該段對話。", 404);

      const body = await readJsonBody(request, 16 * 1024);
      if (typeof body.title !== "string") {
        return failResponse("invalid_conversation_title", "對話標題格式無效。", 400);
      }
      const title = body.title.replace(/[\r\n\t\x00-\x1f\x7f]/g, " ").trim().slice(0, 120);
      if (!title) {
        return failResponse("invalid_conversation_title", "對話標題唔可以空白。", 400);
      }
      const updatedAt = Date.now();
      const res = await db
        .prepare("UPDATE conversations SET title = ?, updated_at = ? WHERE id = ? AND user_id = ?")
        .bind(title, updatedAt, id, user.id)
        .run();
      if (!res?.meta?.changes) {
        return failResponse("not_found", "找不到該段對話。", 404);
      }
      return jsonResponse({ ok: true, id, title, updatedAt });
    }

    // --- Conversations: Delete ---
    if (path.startsWith("/api/conversations/") && request.method === "DELETE") {
      const user = await getSessionUser(request, env);
      if (!user) return failResponse("not_signed_in", "請先登入。", 401);
      enforceRateLimit("conv-delete", user.id, 60, 60 * 1000);
      const id = decodePathSegment(path.slice("/api/conversations/".length));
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

    // --- Admin: Unified Single-Batch Studio Overview (users + requests + auditLogs + system health) ---
    if (path === "/api/admin/overview" && request.method === "GET") {
      const admin = await requireAdminUser(request, env);
      enforceRateLimit("admin-read", admin.id, 120, 60 * 1000);
      const startedAt = Date.now();
      const { users, summary, requests, auditLogs, expiredSessions, smartQuota } = await getAdminOverview(db, startedAt);
      const [imageStudio, securityShield] = await Promise.all([
        getImageStudioStats(db, env, startedAt).catch(() => null),
        getSecurityDashboardSnapshot(db, env, startedAt).catch(() => null)
      ]);
      const d1LatencyMs = Math.max(0, Date.now() - startedAt);
      return jsonResponse({
        ok: true,
        users,
        summary,
        requests,
        auditLogs,
        health: {
          d1LatencyMs,
          colo: request.cf?.colo || "LOCAL",
          expiredSessions,
          totalStorageBytes: summary.totalStorageBytes || 0,
          modelPools: getModelPoolHealth(Date.now()),
          ...(imageStudio ? { imageStudio } : {}),
          ...(smartQuota ? { smartQuota } : {}),
          ...(securityShield ? { securityShield } : {}),
          keyShield: {
            configured: Boolean(
              typeof env?.GEMINI_API_KEY === "string" &&
                env.GEMINI_API_KEY.trim().length > 0 &&
                !/[\s\x00-\x1f\x7f]/.test(env.GEMINI_API_KEY.trim())
            ),
            headerOnlyTransport: true,
            logRedaction: true,
            antiSybilIpShield: true,
            concurrencyShield: true,
            turnstileActive:
              isTurnstileConfigured(env) &&
              Boolean(typeof env?.TURNSTILE_SITEKEY === "string" && env.TURNSTILE_SITEKEY.trim().length > 0),
            signupClosed: String(env?.CHATDOG_SIGNUP_CLOSED || "").trim().toLowerCase() === "true"
          }
        },
        serverTime: Date.now()
      });
    }

    // --- Admin: One-Click D1 Housekeeping (prune expired sessions & aged reset archive) ---
    if (path === "/api/admin/housekeeping" && request.method === "POST") {
      const admin = await requireAdminUser(request, env);
      enforceRateLimit("admin-housekeeping", admin.id, 10, 60 * 1000);
      const result = await runAdminHousekeeping(db, admin, { ip, now: Date.now() });
      return jsonResponse({ ok: true, ...result });
    }

    // --- Admin: Atomic Bulk Member Actions (revoke-sessions / disable / enable) ---
    if (path === "/api/admin/users/bulk" && request.method === "POST") {
      const admin = await requireAdminUser(request, env);
      enforceRateLimit("admin-patch", admin.id, 30, 60 * 1000);
      const body = await readJsonBody(request, 32 * 1024);
      const result = await bulkUpdateMembers(db, admin, body.userIds, body.action, { ip, now: Date.now() });
      return jsonResponse({ ok: true, ...result });
    }

    // --- Admin: Enterprise Security SOC Dashboard & Incident Response ---
    if (path === "/api/admin/security" && request.method === "GET") {
      const admin = await requireAdminUser(request, env);
      enforceRateLimit("admin-read", admin.id, 120, 60 * 1000);
      const securityShield = await getSecurityDashboardSnapshot(db, env, Date.now());
      return jsonResponse({ ok: true, securityShield });
    }
    if (path === "/api/admin/security/policy" && request.method === "POST") {
      const admin = await requireAdminUser(request, env);
      enforceRateLimit("admin-patch", admin.id, 30, 60 * 1000);
      const body = await readJsonBody(request, 8 * 1024);
      const policy = await updateSecurityPolicy(db, body.defenseLevel, { actor: admin, ip });
      const securityShield = await getSecurityDashboardSnapshot(db, env, Date.now());
      return jsonResponse({ ok: true, policy, securityShield });
    }
    if (path === "/api/admin/security/block-ip" && request.method === "POST") {
      const admin = await requireAdminUser(request, env);
      enforceRateLimit("admin-patch", admin.id, 30, 60 * 1000);
      const body = await readJsonBody(request, 8 * 1024);
      const blocked = await blockIpManually(db, body.ip, {
        durationMinutes: body.durationMinutes,
        reason: body.reason,
        actor: admin,
        actorIp: ip
      });
      return jsonResponse({ ok: true, blocked });
    }
    if (path === "/api/admin/security/unlock" && request.method === "POST") {
      const admin = await requireAdminUser(request, env);
      enforceRateLimit("admin-patch", admin.id, 30, 60 * 1000);
      const body = await readJsonBody(request, 8 * 1024);
      const unlocked = await unlockSecurityLockout(db, body.lockKey, { actor: admin, actorIp: ip });
      return jsonResponse({ ok: true, ...unlocked });
    }

    // --- Admin: Configure Global Smart Dynamic Quota Mode ---
    if (path === "/api/admin/smart-quota" && request.method === "GET") {
      const admin = await requireAdminUser(request, env);
      enforceRateLimit("admin-read", admin.id, 120, 60 * 1000);
      const smartQuota = await getSmartQuotaState(db, Date.now());
      return jsonResponse({ ok: true, smartQuota });
    }
    if (path === "/api/admin/smart-quota" && request.method === "POST") {
      const admin = await requireAdminUser(request, env);
      enforceRateLimit("admin-patch", admin.id, 30, 60 * 1000);
      const body = await readJsonBody(request, 8 * 1024);
      const smartQuota = await updateSmartQuotaMode(db, body.mode, { actor: admin, ip });
      return jsonResponse({ ok: true, smartQuota });
    }

    // --- Admin: List Users (with per-user activity stats + global summary) ---
    if (path === "/api/admin/users" && request.method === "GET") {
      const admin = await requireAdminUser(request, env);
      enforceRateLimit("admin-read", admin.id, 120, 60 * 1000);
      const { users, summary, smartQuota } = await listAdminUsersWithStats(db, Date.now());
      return jsonResponse({ ok: true, users, summary, ...(smartQuota ? { smartQuota } : {}) });
    }

    // --- Admin: List Password Reset Requests ---
    if (path === "/api/admin/reset-requests" && request.method === "GET") {
      const admin = await requireAdminUser(request, env);
      enforceRateLimit("admin-read", admin.id, 120, 60 * 1000);
      const requests = await listPasswordResetRequests(db);
      return jsonResponse({ ok: true, requests });
    }

    // --- Admin: Approve Reset Request & Generate One-Time Reset Code ---
    if (path.startsWith("/api/admin/reset-requests/") && path.endsWith("/approve") && request.method === "POST") {
      const admin = await requireAdminUser(request, env);
      enforceRateLimit("admin-reset-op", admin.id, 30, 5 * 60 * 1000);
      const id = decodePathSegment(
        path.slice("/api/admin/reset-requests/".length, -"/approve".length)
      );
      if (!id) return failResponse("not_found", "搵唔到該重設密碼申請。", 404);
      const issued = await approvePasswordResetRequest(db, admin, id, { actor: admin, ip });
      return jsonResponse({ ok: true, ...issued });
    }

    // --- Admin: Reject Reset Request ---
    if (path.startsWith("/api/admin/reset-requests/") && path.endsWith("/reject") && request.method === "POST") {
      const admin = await requireAdminUser(request, env);
      enforceRateLimit("admin-reset-op", admin.id, 30, 5 * 60 * 1000);
      const id = decodePathSegment(
        path.slice("/api/admin/reset-requests/".length, -"/reject".length)
      );
      if (!id) return failResponse("not_found", "搵唔到該重設密碼申請。", 404);
      await rejectPasswordResetRequest(db, admin, id, { actor: admin, ip });
      return jsonResponse({ ok: true, id });
    }

    // --- Admin: Directly Issue One-Time Reset Code For Any Active Member ---
    if (path.startsWith("/api/admin/users/") && path.endsWith("/reset-code") && request.method === "POST") {
      const admin = await requireAdminUser(request, env);
      enforceRateLimit("admin-reset-op", admin.id, 30, 5 * 60 * 1000);
      const userId = decodePathSegment(
        path.slice("/api/admin/users/".length, -"/reset-code".length)
      );
      if (!userId || userId === admin.id || userId.includes("/")) {
        return failResponse("invalid_target", "無法為呢個帳戶產生重設碼。", 400);
      }
      const issued = await issueDirectResetCodeForMember(db, admin, userId, { actor: admin, ip });
      return jsonResponse({ ok: true, ...issued });
    }

    // --- Admin: Force Revoke All Active Sessions For A Member ---
    if (path.startsWith("/api/admin/users/") && path.endsWith("/revoke-sessions") && request.method === "POST") {
      const admin = await requireAdminUser(request, env);
      enforceRateLimit("admin-patch", admin.id, 60, 60 * 1000);
      const userId = decodePathSegment(
        path.slice("/api/admin/users/".length, -"/revoke-sessions".length)
      );
      if (!userId || userId === admin.id || userId.includes("/")) {
        return failResponse("invalid_target", "無法強制登出呢個帳戶。", 400);
      }
      const revoked = await revokeMemberSessions(db, userId, { actor: admin, ip });
      return jsonResponse({ ok: true, ...revoked });
    }

    // --- Admin: Reset Today's Daily Usage Quota For Any Account ---
    if (path.startsWith("/api/admin/users/") && path.endsWith("/reset-quota") && request.method === "POST") {
      const admin = await requireAdminUser(request, env);
      enforceRateLimit("admin-patch", admin.id, 60, 60 * 1000);
      const userId = decodePathSegment(
        path.slice("/api/admin/users/".length, -"/reset-quota".length)
      );
      if (!userId || userId.includes("/")) {
        return failResponse("invalid_target", "無法重設呢個帳戶嘅用量。", 400);
      }
      const quota = await resetUserDailyUsage(db, userId, { actor: admin, ip });
      return jsonResponse({ ok: true, quota });
    }

    // --- Admin: Configure Daily Chat / DOG Bark Limits For Any Account ---
    if (path.startsWith("/api/admin/users/") && path.endsWith("/quota") && request.method === "POST") {
      const admin = await requireAdminUser(request, env);
      enforceRateLimit("admin-patch", admin.id, 60, 60 * 1000);
      const userId = decodePathSegment(
        path.slice("/api/admin/users/".length, -"/quota".length)
      );
      if (!userId || userId.includes("/")) {
        return failResponse("invalid_target", "無法設定呢個帳戶嘅限額。", 400);
      }
      const body = await readJsonBody(request, 8 * 1024);
      const quota = await updateUserDailyLimits(
        db,
        userId,
        { chatLimit: body.chatLimit, imageLimit: body.imageLimit },
        { actor: admin, ip }
      );
      return jsonResponse({ ok: true, quota });
    }

    // --- Admin: Permanently Delete Non-Admin Member Account ---
    if (path.startsWith("/api/admin/users/") && request.method === "DELETE") {
      const admin = await requireAdminUser(request, env);
      enforceRateLimit("admin-patch", admin.id, 60, 60 * 1000);
      const userId = decodePathSegment(path.slice("/api/admin/users/".length));
      if (!userId || userId === admin.id || userId.includes("/")) {
        return failResponse("invalid_target", "無法刪除呢個帳戶。", 400);
      }
      const deleted = await deleteMemberAccount(db, userId, { actor: admin, ip });
      return jsonResponse({ ok: true, ...deleted });
    }

    // --- Admin: Enable / Disable Member (atomic session & reset-code revocation) ---
    if (path.startsWith("/api/admin/users/") && request.method === "PATCH") {
      const admin = await requireAdminUser(request, env);
      enforceRateLimit("admin-patch", admin.id, 60, 60 * 1000);

      const id = decodePathSegment(path.slice("/api/admin/users/".length));
      if (!id || id === admin.id || id.includes("/")) {
        return failResponse("invalid_target", "無法修改呢個帳戶。", 400);
      }

      const body = await readJsonBody(request, 16 * 1024);
      if (!["active", "disabled"].includes(body.status)) {
        return failResponse("invalid_status", "帳戶狀態無效。", 400);
      }

      await updateMemberStatus(db, id, body.status, Date.now(), { actor: admin, ip });
      return jsonResponse({ ok: true });
    }

    // --- Admin: Batch Import (collision-free IDs, role preservation, atomic batch) ---
    if (path === "/api/admin/import-local-batch" && request.method === "POST") {
      enforceRateLimit("admin-import", ip, 5, 10 * 60 * 1000);
      const body = await readJsonBody(request, 900 * 1024);

      // Require active admin session BEFORE checking adminCode when any admin already exists
      const adminCountRow = await db.prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'admin'").first();
      if (Number(adminCountRow?.n || 0) > 0) {
        await requireAdminUser(request, env);
      }
      await assertAdminCode(env, body.adminCode);

      if (!Array.isArray(body.accounts) || !Array.isArray(body.histories) || !Array.isArray(body.localValues)) {
        return failResponse("invalid_import_payload", "匯入資料格式無效。", 400);
      }

      const accountMap = new Map();
      for (const source of body.accounts) {
        const username = validateUsername(source?.username);
        const salt = typeof source?.salt === "string" ? source.salt : "";
        const hash = typeof source?.hash === "string" ? source.hash : "";
        if (!salt || !hash) {
          return failResponse("invalid_account_record", "帳戶雜湊資料不完整。", 400);
        }
        try {
          const saltLen = fromBase64(salt).length;
          if ((saltLen !== 16 && saltLen !== 32) || fromBase64(hash).length !== 32) {
            return failResponse("invalid_account_record", "帳戶雜湊格式無效。", 400);
          }
        } catch {
          return failResponse("invalid_account_record", "帳戶雜湊格式無效。", 400);
        }
        const normalized = username.toLowerCase();
        if (accountMap.has(normalized)) {
          return failResponse("duplicate_account_record", "匯入清單內有重複用戶名。", 400);
        }
        accountMap.set(normalized, {
          username: normalized === "hayden" ? "Hayden" : username,
          salt,
          hash,
          createdAt: toSafeMillis(source.createdAt)
        });
      }

      if (accountMap.size) {
        const existingAccountRows = await db.batch(
          Array.from(accountMap.values()).map(acc =>
            db
              .prepare("SELECT id, username, password_salt, password_hash, role, status FROM users WHERE username = ? COLLATE NOCASE LIMIT 1")
              .bind(acc.username)
          )
        );
        for (const res of existingAccountRows) {
          const existing = res?.results?.[0];
          if (!existing) continue;
          const acc = accountMap.get(existing.username.toLowerCase());
          if (!acc) continue;
          if (existing.password_salt !== acc.salt || existing.password_hash !== acc.hash) {
            return failResponse("account_conflict", "現有帳戶與匯入資料衝突。", 409);
          }
          acc.id = existing.id;
          acc.role = existing.role === "admin" || existing.username.toLowerCase() === "hayden" ? "admin" : "member";
          acc.status = existing.status || "active";
          acc.existed = true;
        }
      }

      for (const acc of accountMap.values()) {
        if (!acc.id) {
          acc.id = crypto.randomUUID();
          acc.role = acc.username.toLowerCase() === "hayden" ? "admin" : "member";
          acc.status = "active";
          acc.existed = false;
        }
      }

      const pendingConversations = [];
      const seenConvIds = new Set();
      for (const group of body.histories) {
        const owner = accountMap.get(String(group?.username || "").trim().toLowerCase());
        if (!owner || !Array.isArray(group.entries)) {
          return failResponse("invalid_history_group", "對話歷史分組無效。", 400);
        }
        for (const entry of group.entries) {
          const entryKey = typeof entry?.key === "string" ? entry.key : "";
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
              const role = item.role === "assistant" ? "assistant" : item.role === "user" ? "user" : null;
              const rawContent = item.content ?? item.text;
              const content = typeof rawContent === "string" ? rawContent.trim() : "";
              if (!role || !content || content.length > 50000) {
                return failResponse("invalid_history_message", "對話訊息格式無效。", 400);
              }
              messages.push({
                role,
                content,
                at: item.at == null ? createdAt : toSafeMillis(item.at, createdAt)
              });
            }
            const firstUser = messages.find(item => item.role === "user")?.content || "對話記錄";
            const rawTitle = typeof raw.title === "string" ? raw.title.trim() : typeof raw.prompt === "string" ? raw.prompt.trim() : "";
            const title = (rawTitle || firstUser).slice(0, 120) || "對話記錄";
            const suffix = raw.id ? String(raw.id) : String(index);
            const digest = (await sha256Base64(`${owner.id}\u0000${entryKey}\u0000${suffix}`))
              .replace(/\+/g, "-")
              .replace(/\//g, "_")
              .replace(/=+$/g, "")
              .slice(0, 22);
            const id = `loc-${owner.id.slice(0, 18)}-${digest}`;
            if (seenConvIds.has(id)) {
              return failResponse("duplicate_history_record", "匯入對話紀錄內有重複識別碼。", 400);
            }
            seenConvIds.add(id);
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
        archive.push({ key, value, sha256: await sha256Base64(value) });
      }

      if (archive.length) {
        const archiveByKey = new Map(archive.map(a => [a.key, a]));
        const existingArchiveRows = [];
        for (let i = 0; i < archive.length; i += 45) {
          const chunk = archive.slice(i, i + 45).map(item =>
            db.prepare("SELECT storage_key, sha256 FROM chatdog_local_archive WHERE storage_key = ? LIMIT 1").bind(item.key)
          );
          existingArchiveRows.push(...(await db.batch(chunk)));
        }
        for (const res of existingArchiveRows) {
          const existing = res?.results?.[0];
          if (!existing) continue;
          const item = archiveByKey.get(existing.storage_key);
          if (item && existing.sha256 !== item.sha256) {
            return failResponse("archive_conflict", "封存紀錄與資料庫內容衝突。", 409);
          }
        }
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
      const archiveStartIdx = statements.length;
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
      const convStartIdx = statements.length;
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

      const batchResults = [];
      for (let i = 0; i < statements.length; i += 45) {
        batchResults.push(...(await db.batch(statements.slice(i, i + 45))));
      }

      let importedArchiveCount = 0;
      for (let i = archiveStartIdx; i < convStartIdx; i += 1) {
        importedArchiveCount += Number(batchResults[i]?.meta?.changes || 0);
      }
      let importedConvCount = 0;
      for (let i = convStartIdx; i < statements.length; i += 1) {
        importedConvCount += Number(batchResults[i]?.meta?.changes || 0);
      }

      const [usersTotalRes, conversationsTotalRes, archiveTotalRes] = await db.batch([
        db.prepare("SELECT COUNT(*) AS n FROM users"),
        db.prepare("SELECT COUNT(*) AS n FROM conversations"),
        db.prepare("SELECT COUNT(*) AS n FROM chatdog_local_archive")
      ]);
      const usersTotal = usersTotalRes?.results?.[0];
      const conversationsTotal = conversationsTotalRes?.results?.[0];
      const archiveTotal = archiveTotalRes?.results?.[0];

      return jsonResponse({
        ok: true,
        imported: {
          accounts: accountMap.size,
          conversations: importedConvCount,
          archiveRecords: importedArchiveCount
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
      return failResponse(error.code, error.message, error.status, error.headers || {});
    }
    console.error(
      JSON.stringify({
        level: "error",
        event: "api_unhandled_error",
        method: request.method,
        path,
        error: redactSecrets(error instanceof Error ? error.message : String(error), [
          env?.GEMINI_API_KEY,
          env?.CHATDOG_ADMIN_PASSWORD,
          env?.TURNSTILE_SECRET
        ])
      })
    );
    return failResponse("server_error", "Cloudflare 暫時未能處理，請稍後再試。", 500);
  }
}
