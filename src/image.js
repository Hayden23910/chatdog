import { AppError, SECURITY_HEADERS, failResponse, isSameOriginRequest, jsonResponse, readJsonBody, redactSecrets } from "./http.js";
import { acquireConcurrencySlot, checkRateLimit, releaseConcurrencySlot } from "./rate-limit.js";
import { getSessionUser, getUserEffectiveQuotaLimits, requireDb } from "./db.js";

export const IMAGE_MODEL_ID = "@cf/black-forest-labs/flux-1-schnell";
export const IMAGE_GEN_STEPS = 4;
export const GLOBAL_DAILY_IMAGE_LIMIT = 30;
export const USER_DAILY_IMAGE_LIMIT_MEMBER = 8;
export const USER_DAILY_IMAGE_LIMIT_ADMIN = 15;
export const MAX_IMAGE_PROMPT_CHARS = 1200;
const MAX_STORED_IMAGES_PER_USER = 60;
export const PROMPT_OPT_MODELS = ["gemini-3.5-flash-lite", "gemini-helium", "gemini-3.8-flash"];
const PROMPT_OPT_TIMEOUT_MS = 6500;

let imageSchemaEnsured = false;

export function resetImageSchemaCacheForTests() {
  imageSchemaEnsured = false;
}

export async function ensureImageSchema(db) {
  if (imageSchemaEnsured || !db) return;
  await db.batch([
    db.prepare(
      "CREATE TABLE IF NOT EXISTS generated_images (" +
        "id TEXT PRIMARY KEY, " +
        "user_id TEXT NOT NULL, " +
        "prompt TEXT NOT NULL, " +
        "revised_prompt TEXT NOT NULL, " +
        "mime_type TEXT NOT NULL, " +
        "data_b64 TEXT NOT NULL, " +
        "bytes INTEGER NOT NULL DEFAULT 0, " +
        "created_at INTEGER NOT NULL)"
    ),
    db.prepare(
      "CREATE INDEX IF NOT EXISTS idx_generated_images_user_created ON generated_images (user_id, created_at DESC)"
    ),
    db.prepare(
      "CREATE TABLE IF NOT EXISTS image_quota_daily (" +
        "scope_key TEXT PRIMARY KEY, " +
        "count INTEGER NOT NULL DEFAULT 0, " +
        "updated_at INTEGER NOT NULL)"
    )
  ]);
  imageSchemaEnsured = true;
}

function getUtcDayKey(now = Date.now()) {
  return new Date(now).toISOString().slice(0, 10);
}

function getUserDailyImageLimit(user) {
  return user?.role === "admin" ? USER_DAILY_IMAGE_LIMIT_ADMIN : USER_DAILY_IMAGE_LIMIT_MEMBER;
}

function sanitizePromptText(raw) {
  return String(raw || "")
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeReplyLang(raw) {
  const lang = typeof raw === "string" ? raw.trim() : "";
  if (lang === "en" || lang === "zh-Hans" || lang === "ja") return lang;
  return "zh-Hant";
}

function buildDefaultCaption(lang) {
  if (lang === "en") return "Here is the AI-generated image based on your description:";
  if (lang === "zh-Hans") return "已根据你的描述为你生成图片：";
  if (lang === "ja") return "ご指定の内容をもとにAI画像を生成しました：";
  return "已根據你嘅描述為你生成圖片：";
}

function hasValidGeminiKey(env) {
  return Boolean(
    typeof env?.GEMINI_API_KEY === "string" &&
      env.GEMINI_API_KEY.trim().length > 0 &&
      !/[\s\x00-\x1f\x7f]/.test(env.GEMINI_API_KEY.trim())
  );
}

async function optimizeImagePromptWithGemini(userPrompt, env, replyLang, fetchImpl = fetch) {
  const fallback = {
    revisedPrompt: userPrompt.slice(0, 750),
    caption: buildDefaultCaption(replyLang),
    optimizedByGemini: false
  };
  if (!hasValidGeminiKey(env)) {
    return fallback;
  }

  const apiKey = env.GEMINI_API_KEY.trim();
  const langLabel =
    replyLang === "en"
      ? "English"
      : replyLang === "zh-Hans"
        ? "Simplified Chinese"
        : replyLang === "ja"
          ? "Japanese"
          : "Traditional Chinese (Cantonese natural phrasing)";

  const sysPrompt =
    "You are an expert visual prompt engineer for FLUX text-to-image models. " +
    "Convert the user's request into strict JSON with two string fields: " +
    '"prompt" (a vivid, cohesive English image-generation prompt under 500 characters specifying subject, composition, style, lighting, and atmosphere; never include camera/brand spam or markdown) and ' +
    `"caption" (one concise, friendly 1-sentence message in ${langLabel} telling the user the image is ready, without inventing details not in the prompt). ` +
    "Preserve specific proper nouns, colors, art styles, or aspect ideas the user asked for.";

  const payload = JSON.stringify({
    systemInstruction: { parts: [{ text: sysPrompt }] },
    contents: [{ role: "user", parts: [{ text: userPrompt }] }],
    generationConfig: {
      temperature: 0.4,
      maxOutputTokens: 320,
      responseMimeType: "application/json",
      thinkingConfig: { thinkingLevel: "low", includeThoughts: false }
    }
  });

  for (const model of PROMPT_OPT_MODELS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), PROMPT_OPT_TIMEOUT_MS);
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
      const res = await fetchImpl(url, {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: payload
      });
      if (!res?.ok) continue;
      const data = await res.json().catch(() => null);
      const parts = (data?.candidates?.[0]?.content?.parts || []).filter(
        p => p && typeof p.text === "string" && !p.thought
      );
      const rawText = parts.map(p => p.text).join("").trim();
      if (!rawText) continue;
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : rawText);
      const cleanRevised = sanitizePromptText(parsed?.prompt || "").slice(0, 750);
      const cleanCaption = sanitizePromptText(parsed?.caption || "").slice(0, 220);
      if (cleanRevised) {
        return {
          revisedPrompt: cleanRevised,
          caption: cleanCaption || fallback.caption,
          optimizedByGemini: true
        };
      }
    } catch {
      // Fall back gracefully to next free-tier model or original prompt
    } finally {
      clearTimeout(timer);
    }
  }
  return fallback;
}

function buildLocalPreviewMockSvgBase64(promptText, revisedPrompt) {
  const esc = s =>
    String(s || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  const safeTitle = esc(promptText.slice(0, 64));
  const safeSub = esc(revisedPrompt.slice(0, 88));
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">` +
    `<defs>` +
    `<radialGradient id="g1" cx="35%" cy="30%" r="72%">` +
    `<stop offset="0%" stop-color="#38bdf8" stop-opacity="0.85"/>` +
    `<stop offset="50%" stop-color="#6366f1" stop-opacity="0.55"/>` +
    `<stop offset="100%" stop-color="#050814"/>` +
    `</radialGradient>` +
    `<linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0%" stop-color="#facc15"/><stop offset="50%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#c084fc"/>` +
    `</linearGradient>` +
    `</defs>` +
    `<rect width="1024" height="1024" fill="#050814"/>` +
    `<rect width="1024" height="1024" fill="url(#g1)"/>` +
    `<circle cx="512" cy="450" r="220" fill="none" stroke="url(#ring)" stroke-width="14" opacity="0.9"/>` +
    `<circle cx="512" cy="450" r="145" fill="#0b1224" fill-opacity="0.72" stroke="#bae6fd" stroke-opacity="0.45" stroke-width="3"/>` +
    `<text x="512" y="440" text-anchor="middle" fill="#e2e8f0" font-family="system-ui,sans-serif" font-size="38" font-weight="700">ChatDOG · DOG Bark</text>` +
    `<text x="512" y="492" text-anchor="middle" fill="#93c5fd" font-family="system-ui,sans-serif" font-size="24">LOCAL PREVIEW MOCK (FLUX.1 Ready)</text>` +
    `<rect x="96" y="730" width="832" height="184" rx="24" fill="#090e1d" fill-opacity="0.82" stroke="#38bdf8" stroke-opacity="0.35" stroke-width="2"/>` +
    `<text x="512" y="795" text-anchor="middle" fill="#f8fafc" font-family="system-ui,sans-serif" font-size="28" font-weight="600">${safeTitle}</text>` +
    `<text x="512" y="848" text-anchor="middle" fill="#94a3b8" font-family="monospace" font-size="18">${safeSub}</text>` +
    `</svg>`;
  const bytes = new TextEncoder().encode(svg);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return {
    mimeType: "image/svg+xml",
    base64: btoa(bin),
    bytes: bytes.byteLength
  };
}

function bytesToBase64(bytes) {
  let bin = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

function decodeBase64Bytes(b64) {
  const cleaned = String(b64 || "").replace(/\s+/g, "");
  if (!cleaned) return null;
  const bin = atob(cleaned);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

async function normalizeWorkersAiImageOutput(output) {
  if (!output) return null;
  if (typeof output?.image === "string" && output.image.trim()) {
    const cleaned = output.image.replace(/^data:image\/[a-z0-9.+-]+;base64,/i, "").replace(/\s+/g, "");
    const decoded = decodeBase64Bytes(cleaned);
    if (!decoded || decoded.byteLength < 64) return null;
    return { mimeType: "image/jpeg", base64: cleaned, bytes: decoded.byteLength };
  }
  if (output instanceof Uint8Array && output.byteLength >= 64) {
    return { mimeType: "image/png", base64: bytesToBase64(output), bytes: output.byteLength };
  }
  if (output instanceof ArrayBuffer && output.byteLength >= 64) {
    const u8 = new Uint8Array(output);
    return { mimeType: "image/png", base64: bytesToBase64(u8), bytes: u8.byteLength };
  }
  if (typeof output?.getReader === "function") {
    const buf = await new Response(output).arrayBuffer();
    if (buf.byteLength >= 64) {
      const u8 = new Uint8Array(buf);
      return { mimeType: "image/png", base64: bytesToBase64(u8), bytes: u8.byteLength };
    }
  }
  return null;
}

async function reserveDailyImageQuota(db, user, now) {
  const dayKey = getUtcDayKey(now);
  const globalKey = `global:${dayKey}`;
  const userKey = `user:${user.id}:${dayKey}`;
  const { imageLimit } = await getUserEffectiveQuotaLimits(db, user);
  const userLimit = imageLimit || getUserDailyImageLimit(user);

  const userRes = await db
    .prepare(
      "INSERT INTO image_quota_daily (scope_key, count, updated_at) VALUES (?, 1, ?) " +
        "ON CONFLICT(scope_key) DO UPDATE SET count = image_quota_daily.count + 1, updated_at = excluded.updated_at " +
        "WHERE image_quota_daily.count < ?"
    )
    .bind(userKey, now, userLimit)
    .run();

  if (!userRes?.meta?.changes) {
    throw new AppError(
      "image_quota_exceeded",
      `今日個人 AI 繪圖免費額度已用完（每日上限 ${userLimit} 張），聽日 00:00 UTC 自動重置。`,
      429
    );
  }

  const globalRes = await db
    .prepare(
      "INSERT INTO image_quota_daily (scope_key, count, updated_at) VALUES (?, 1, ?) " +
        "ON CONFLICT(scope_key) DO UPDATE SET count = image_quota_daily.count + 1, updated_at = excluded.updated_at " +
        "WHERE image_quota_daily.count < ?"
    )
    .bind(globalKey, now, GLOBAL_DAILY_IMAGE_LIMIT)
    .run();

  if (!globalRes?.meta?.changes) {
    await db
      .prepare("UPDATE image_quota_daily SET count = MAX(0, count - 1), updated_at = ? WHERE scope_key = ?")
      .bind(now, userKey)
      .run()
      .catch(() => {});
    throw new AppError(
      "image_global_quota_exceeded",
      `全站今日免費 AI 繪圖額度已達安全上限（${GLOBAL_DAILY_IMAGE_LIMIT} 張／日），為維持 $0 免費營運將於 00:00 UTC 重置。`,
      429
    );
  }

  return { globalKey, userKey, userLimit };
}

async function rollbackDailyImageQuota(db, reservation, now = Date.now()) {
  if (!db || !reservation) return;
  await db
    .batch([
      db
        .prepare("UPDATE image_quota_daily SET count = MAX(0, count - 1), updated_at = ? WHERE scope_key = ?")
        .bind(now, reservation.userKey),
      db
        .prepare("UPDATE image_quota_daily SET count = MAX(0, count - 1), updated_at = ? WHERE scope_key = ?")
        .bind(now, reservation.globalKey)
    ])
    .catch(() => {});
}

export async function getImageStudioStats(db, env, now = Date.now()) {
  if (!db) {
    return {
      aiBound: Boolean(env?.AI && typeof env.AI.run === "function"),
      model: IMAGE_MODEL_ID,
      dailyUsed: 0,
      dailyLimit: GLOBAL_DAILY_IMAGE_LIMIT,
      totalStoredImages: 0
    };
  }
  await ensureImageSchema(db);
  const globalKey = `global:${getUtcDayKey(now)}`;
  const [quotaRow, countRow] = await db.batch([
    db.prepare("SELECT count FROM image_quota_daily WHERE scope_key = ? LIMIT 1").bind(globalKey),
    db.prepare("SELECT COUNT(*) AS n FROM generated_images")
  ]);
  return {
    aiBound: Boolean(env?.AI && typeof env.AI.run === "function"),
    model: IMAGE_MODEL_ID,
    dailyUsed: Number(quotaRow?.results?.[0]?.count || 0),
    dailyLimit: GLOBAL_DAILY_IMAGE_LIMIT,
    totalStoredImages: Number(countRow?.results?.[0]?.n || 0)
  };
}

export async function getUserImageQuota(db, user, now = Date.now()) {
  await ensureImageSchema(db);
  const dayKey = getUtcDayKey(now);
  const userKey = `user:${user.id}:${dayKey}`;
  const globalKey = `global:${dayKey}`;
  const { imageLimit } = await getUserEffectiveQuotaLimits(db, user);
  const userLimit = imageLimit || getUserDailyImageLimit(user);
  const [userRow, globalRow] = await db.batch([
    db.prepare("SELECT count FROM image_quota_daily WHERE scope_key = ? LIMIT 1").bind(userKey),
    db.prepare("SELECT count FROM image_quota_daily WHERE scope_key = ? LIMIT 1").bind(globalKey)
  ]);
  const userUsed = Number(userRow?.results?.[0]?.count || 0);
  const globalUsed = Number(globalRow?.results?.[0]?.count || 0);
  return {
    userUsed,
    userLimit,
    userRemaining: Math.max(0, userLimit - userUsed),
    globalUsed,
    globalLimit: GLOBAL_DAILY_IMAGE_LIMIT,
    globalRemaining: Math.max(0, GLOBAL_DAILY_IMAGE_LIMIT - globalUsed)
  };
}

export async function handleImageRequest(request, env, fetchImpl = fetch, ctx = null) {
  if (request.method === "GET") {
    const user = await getSessionUser(request, env);
    if (!user) return failResponse("not_signed_in", "請先登入先可使用 AI 繪圖。", 401);
    const db = requireDb(env);
    const quota = await getUserImageQuota(db, user);
    return jsonResponse({
      ok: true,
      available: Boolean(env?.AI && typeof env.AI.run === "function") || env?.LOCAL_PREVIEW === "1",
      model: IMAGE_MODEL_ID,
      quota
    });
  }

  if (request.method !== "POST") {
    return failResponse("method_not_allowed", "不支援嘅請求方法。", 405, { Allow: "GET, POST" });
  }
  if (!isSameOriginRequest(request, { requireOrigin: true })) {
    return failResponse("forbidden_origin", "只接受來自 ChatDOG 網站嘅請求。", 403);
  }

  const user = await getSessionUser(request, env);
  if (!user) {
    return failResponse("not_signed_in", "請先登入先可使用 AI 繪圖。", 401);
  }

  const db = requireDb(env);
  const rl = checkRateLimit("image-gen-user", user.id, 4, 60 * 1000);
  if (!rl.allowed) {
    return failResponse("rate_limited", "繪圖請求太頻密，請稍候再試。", 429, {
      "Retry-After": String(rl.retryAfterSeconds)
    });
  }

  const hasWorkersAi = Boolean(env?.AI && typeof env.AI.run === "function");
  const isLocalMock = !hasWorkersAi && env?.LOCAL_PREVIEW === "1";
  if (!hasWorkersAi && !isLocalMock) {
    return failResponse("image_engine_unavailable", "AI 繪圖引擎尚未啟用，請檢查 Workers AI 綁定。", 503);
  }

  const acquiredSlot = acquireConcurrencySlot("image-gen-slot", user.id, 2);
  if (!acquiredSlot) {
    return failResponse("rate_limited", "你已有圖片正在生成，請等完成後再試。", 429, { "Retry-After": "4" });
  }

  let reservation = null;
  const startedAt = Date.now();
  try {
    const body = await readJsonBody(request, 32 * 1024);
    const prompt = sanitizePromptText(body?.prompt);
    if (!prompt) {
      return failResponse("invalid_image_prompt", "請輸入想製作圖片嘅描述文字。", 400);
    }
    if (prompt.length > MAX_IMAGE_PROMPT_CHARS) {
      return failResponse("invalid_image_prompt", `繪圖描述太長（上限 ${MAX_IMAGE_PROMPT_CHARS} 字）。`, 400);
    }

    const replyLang = normalizeReplyLang(body?.replyLang);
    await ensureImageSchema(db);
    reservation = await reserveDailyImageQuota(db, user, startedAt);

    const opt = await optimizeImagePromptWithGemini(prompt, env, replyLang, fetchImpl);
    const finalPrompt = opt.revisedPrompt || prompt.slice(0, 750);

    let generated = null;
    if (hasWorkersAi) {
      const aiOutput = await env.AI.run(IMAGE_MODEL_ID, {
        prompt: finalPrompt,
        steps: IMAGE_GEN_STEPS
      });
      generated = await normalizeWorkersAiImageOutput(aiOutput);
      if (!generated) {
        await rollbackDailyImageQuota(db, reservation);
        return failResponse("image_generation_failed", "AI 繪圖引擎暫時未能產生圖片，請換個描述再試。", 502);
      }
    } else {
      generated = buildLocalPreviewMockSvgBase64(prompt, finalPrompt);
    }

    const imageId = crypto.randomUUID();
    const createdAt = Date.now();
    await db
      .prepare(
        "INSERT INTO generated_images (id, user_id, prompt, revised_prompt, mime_type, data_b64, bytes, created_at) " +
          "VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
      )
      .bind(imageId, user.id, prompt, finalPrompt, generated.mimeType, generated.base64, generated.bytes, createdAt)
      .run();

    const pruneTask = db
      .prepare(
        "DELETE FROM generated_images WHERE user_id = ? AND id NOT IN (" +
          "SELECT id FROM generated_images WHERE user_id = ? ORDER BY created_at DESC LIMIT ?)"
      )
      .bind(user.id, user.id, MAX_STORED_IMAGES_PER_USER)
      .run()
      .catch(() => {});
    if (ctx && typeof ctx.waitUntil === "function") ctx.waitUntil(pruneTask);
    else await pruneTask;

    const quota = await getUserImageQuota(db, user, createdAt);
    console.log(
      JSON.stringify({
        level: "info",
        event: "image_generated",
        model: hasWorkersAi ? IMAGE_MODEL_ID : "local-mock",
        optimizedByGemini: opt.optimizedByGemini,
        bytes: generated.bytes,
        latencyMs: Date.now() - startedAt,
        colo: request.cf?.colo || null
      })
    );

    return jsonResponse({
      ok: true,
      reply: opt.caption,
      model: hasWorkersAi ? IMAGE_MODEL_ID : "local-mock",
      image: {
        id: imageId,
        url: `/api/images/${imageId}`,
        prompt,
        revisedPrompt: finalPrompt,
        mimeType: generated.mimeType,
        bytes: generated.bytes,
        createdAt
      },
      quota
    });
  } catch (error) {
    if (reservation) {
      await rollbackDailyImageQuota(db, reservation);
    }
    if (error instanceof AppError) {
      return failResponse(error.code, error.message, error.status, error.headers || {});
    }
    const safeMsg = redactSecrets(error instanceof Error ? error.message : String(error), [env?.GEMINI_API_KEY]);
    console.error(JSON.stringify({ level: "error", event: "image_generation_error", error: safeMsg }));
    return failResponse("image_generation_failed", "AI 繪圖暫時忙碌或無法生成，請稍後再試。", 502);
  } finally {
    releaseConcurrencySlot("image-gen-slot", user.id);
  }
}

export async function handleServeImageAsset(request, env, imageId) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return failResponse("method_not_allowed", "不支援嘅請求方法。", 405, { Allow: "GET, HEAD" });
  }
  const user = await getSessionUser(request, env);
  if (!user) {
    return failResponse("not_signed_in", "請先登入先可瀏覽圖片。", 401);
  }
  const cleanId = String(imageId || "").trim();
  if (!cleanId || cleanId.length > 100 || /[\\/\x00-\x1f\x7f]/.test(cleanId)) {
    return failResponse("not_found", "搵唔到呢張圖片。", 404);
  }

  const db = requireDb(env);
  await ensureImageSchema(db);
  const row = await db
    .prepare("SELECT id, mime_type, data_b64 FROM generated_images WHERE id = ? AND user_id = ? LIMIT 1")
    .bind(cleanId, user.id)
    .first();

  if (!row) {
    return failResponse("not_found", "搵唔到呢張圖片。", 404);
  }

  const bytes = decodeBase64Bytes(row.data_b64);
  if (!bytes) {
    return failResponse("not_found", "圖片資料損毀或遺失。", 404);
  }

  const headers = new Headers(SECURITY_HEADERS);
  headers.set("Content-Type", row.mime_type || "image/jpeg");
  headers.set("Content-Length", String(bytes.byteLength));
  headers.set("Cache-Control", "private, max-age=31536000, immutable");
  if ((row.mime_type || "").includes("svg")) {
    headers.set("Content-Security-Policy", "default-src 'none'; sandbox");
  }
  return new Response(request.method === "HEAD" ? null : bytes, { status: 200, headers });
}
