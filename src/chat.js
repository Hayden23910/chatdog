import {
  AppError,
  failResponse,
  getClientIp,
  isSameOriginRequest,
  jsonResponse,
  readJsonBody
} from "./http.js";
import { checkRateLimit } from "./rate-limit.js";
import { getSessionUser } from "./db.js";

export const MODELS = [
  "gemini-3.8-flash",
  "gemini-3.6-flash",
  "gemini-3.5-flash-lite"
];

const RETRY_DELAYS_MS = [800];
const UPSTREAM_TIMEOUT_MS = 18000;
const TOTAL_CHAT_BUDGET_MS = 50000;
export const MAX_CHAT_BODY_BYTES = 64 * 1024;
export const MAX_MESSAGES = 20;
export const MAX_USER_MESSAGE_CHARS = 800;
export const MAX_ASSISTANT_MESSAGE_CHARS = 32000;
const MAX_OUTPUT_TOKENS = 8192;
const MAX_CONTINUATIONS = 2;
const ANNOUNCEMENT_EASTER_EGG_REPLY = "喂!我聽唔到announcement 啊!";

const SYSTEM_INSTRUCTIONS = {
  chat: "你係 ChatDOG，一個友善、清晰、簡潔嘅 AI 夥伴。請用繁體中文（廣東話書面語）回答，直接回應問題；遇到唔確定嘅資料要坦白講。",
  task: "你係 ChatDOG，一個友善、清晰、簡潔嘅 AI 夥伴。請用繁體中文（廣東話書面語）回答，直接回應問題；遇到唔確定嘅資料要坦白講。用分步驟方式協助用戶完成任務，先列出清楚步驟，再補充必要提示。"
};

const BLOCKED_REASONS = new Set([
  "SAFETY",
  "RECITATION",
  "PROHIBITED_CONTENT",
  "BLOCKLIST",
  "SPII"
]);

async function readUpstreamError(response) {
  const rawText = (await response.text().catch(() => "")).slice(0, 4096);
  let status = null;
  let message = null;
  if (rawText) {
    try {
      const parsed = JSON.parse(rawText);
      if (typeof parsed?.error?.status === "string") {
        status = parsed.error.status;
      }
      if (typeof parsed?.error?.message === "string") {
        message = parsed.error.message.trim().slice(0, 240);
      }
    } catch {
      message = rawText.trim().slice(0, 240);
    }
  }
  return { status, message };
}

async function requestModel(model, payload, apiKey, fetchImpl = fetch, deadlineAt = Date.now() + TOTAL_CHAT_BUDGET_MS) {
  let lastFailure = null;

  for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt += 1) {
    const remainingMs = deadlineAt - Date.now();
    if (remainingMs <= 150) {
      return lastFailure || { model, error: Object.assign(new Error("Upstream budget exhausted"), { name: "AbortError" }) };
    }

    const controller = new AbortController();
    const timeoutMs = Math.min(UPSTREAM_TIMEOUT_MS, remainingMs);
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetchImpl(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey
          },
          body: payload,
          signal: controller.signal
        }
      );

      if (response.ok) {
        const data = await response.json().catch(() => null);
        return { model, response, data };
      }

      const upstreamError = await readUpstreamError(response);
      lastFailure = { model, response, data: null, upstreamError };
      if (![503, 504].includes(response.status) || attempt === RETRY_DELAYS_MS.length) {
        break;
      }
    } catch (error) {
      lastFailure = { model, error };
      // Fail over directly to the next fallback model on timeout, but retry transient network glitches
      if (error?.name === "AbortError" || attempt === RETRY_DELAYS_MS.length) {
        break;
      }
    } finally {
      clearTimeout(timeout);
    }

    const delayMs = Math.min(RETRY_DELAYS_MS[attempt], Math.max(0, deadlineAt - Date.now()));
    if (delayMs <= 0) break;
    await new Promise(resolve => setTimeout(resolve, delayMs));
  }

  return lastFailure;
}

function getVisibleCandidateParts(candidate) {
  return (candidate?.content?.parts || []).filter(
    part => part && typeof part.text === "string" && !part.thought
  );
}

async function requestCompleteReply(
  model,
  systemInstruction,
  originalContents,
  apiKey,
  fetchImpl = fetch,
  deadlineAt = Date.now() + TOTAL_CHAT_BUDGET_MS
) {
  let contents = originalContents;
  let reply = "";
  let lastResult = null;

  for (let continuation = 0; continuation <= MAX_CONTINUATIONS; continuation += 1) {
    const payload = JSON.stringify({
      systemInstruction: { parts: [{ text: systemInstruction }] },
      contents,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: MAX_OUTPUT_TOKENS,
        thinkingConfig: { thinkingLevel: "low" }
      }
    });

    const result = await requestModel(model, payload, apiKey, fetchImpl, deadlineAt);
    lastResult = result;
    if (!result?.response?.ok) {
      if (reply.trim()) {
        return { ...result, completeReply: reply.trim(), truncated: true };
      }
      return result;
    }

    const blockReason = result.data?.promptFeedback?.blockReason;
    const candidate = result.data?.candidates?.[0];
    const finishReason = candidate?.finishReason;

    if (blockReason || BLOCKED_REASONS.has(finishReason)) {
      return { ...result, contentFiltered: true };
    }

    const visibleParts = getVisibleCandidateParts(candidate);
    const chunk = visibleParts.map(part => part.text).join("");
    reply += chunk;

    if (finishReason !== "MAX_TOKENS") {
      return reply.trim()
        ? { ...result, completeReply: reply.trim() }
        : { ...result, emptyReply: true };
    }

    if (!chunk.trim() || continuation === MAX_CONTINUATIONS || !visibleParts.length) {
      return reply.trim()
        ? { ...result, completeReply: reply.trim(), truncated: true }
        : { ...result, incompleteReply: true };
    }

    contents = [
      ...contents,
      { role: "model", parts: visibleParts },
      {
        role: "user",
        parts: [
          {
            text: "請由上一段最後一個字之後繼續，唔好重複或總結前文，直接接續原文並完成答案。"
          }
        ]
      }
    ];
  }

  return reply.trim()
    ? { ...lastResult, completeReply: reply.trim(), truncated: true }
    : { ...lastResult, incompleteReply: true };
}

export async function handleChatRequest(request, env, fetchImpl = fetch, ctx = null) {
  void ctx;
  const url = new URL(request.url);
  if (url.pathname !== "/api/chat") {
    return failResponse("not_found", "找不到呢個 API 路徑。", 404);
  }
  if (request.method !== "POST") {
    return failResponse("method_not_allowed", "只接受 POST 請求。", 405, { Allow: "POST" });
  }
  if (!isSameOriginRequest(request, { requireOrigin: true })) {
    return failResponse("forbidden_origin", "只接受來自 ChatDOG 網站嘅請求。", 403);
  }

  let sessionUser = null;
  if (env?.ALLOW_UNAUTHENTICATED_CHAT !== "true") {
    if (!env?.DB) {
      return failResponse("storage_unavailable", "Cloudflare 帳戶資料庫尚未連接。", 503);
    }
    sessionUser = await getSessionUser(request, env);
    if (!sessionUser) {
      return failResponse("not_signed_in", "請先登入後再開始對話。", 401);
    }
  }

  const rateKey = sessionUser ? `user:${sessionUser.id}` : `ip:${getClientIp(request)}`;
  const rate = checkRateLimit("chat", rateKey, 20, 60 * 1000);
  if (!rate.allowed) {
    return failResponse(
      "rate_limited",
      "發送訊息太頻繁，請稍候幾秒再試。",
      429,
      { "Retry-After": String(rate.retryAfterSeconds) }
    );
  }

  let body;
  try {
    body = await readJsonBody(request, MAX_CHAT_BODY_BYTES);
  } catch (error) {
    if (error instanceof AppError) {
      return failResponse(error.code, error.message, error.status);
    }
    return failResponse("invalid_json", "請求格式無效，請重新送出。", 400);
  }

  if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > MAX_MESSAGES) {
    return failResponse("invalid_messages", `對話記錄需要有 1 至 ${MAX_MESSAGES} 則訊息。`, 400);
  }
  if (body.mode !== "chat" && body.mode !== "task") {
    return failResponse("invalid_mode", "模式必須係 chat 或 task。", 400);
  }

  const geminiMessages = [];
  for (const message of body.messages) {
    if (!message || !["user", "assistant"].includes(message.role) || typeof message.content !== "string") {
      return failResponse("invalid_message", "對話內容格式無效。", 400);
    }
    const content = message.content.trim();
    if (!content) {
      return failResponse("invalid_message_length", "每則訊息必須有文字。", 400);
    }
    const charLength = [...content].length;
    if (message.role === "user" && charLength > MAX_USER_MESSAGE_CHARS) {
      return failResponse(
        "invalid_message_length",
        `每則提問唔可以多過 ${MAX_USER_MESSAGE_CHARS} 個字。`,
        400
      );
    }
    if (message.role === "assistant" && charLength > MAX_ASSISTANT_MESSAGE_CHARS) {
      return failResponse("invalid_message_length", "對話上下文過長，請開啟新對話再試。", 400);
    }
    geminiMessages.push({
      role: message.role === "assistant" ? "model" : "user",
      parts: [{ text: content }]
    });
  }

  // Ensure Gemini history starts with a user turn
  while (geminiMessages.length > 1 && geminiMessages[0].role !== "user") {
    geminiMessages.shift();
  }

  if (geminiMessages[geminiMessages.length - 1]?.role !== "user") {
    return failResponse("invalid_turn", "最後一則訊息必須係用戶問題。", 400);
  }

  const latestUserMessage = geminiMessages[geminiMessages.length - 1].parts[0].text;
  if (/聽唔聽到\s*(?:個|呢個)?\s*announcement/i.test(latestUserMessage)) {
    return jsonResponse({ ok: true, reply: ANNOUNCEMENT_EASTER_EGG_REPLY });
  }

  if (!env?.GEMINI_API_KEY) {
    return failResponse("service_not_configured", "AI 服務尚未設定好，請稍後再試。", 503);
  }

  const deadlineAt = Date.now() + TOTAL_CHAT_BUDGET_MS;
  let lastFailure = null;
  let sawRateLimit = false;

  for (const model of MODELS) {
    const result = await requestCompleteReply(
      model,
      SYSTEM_INSTRUCTIONS[body.mode],
      geminiMessages,
      env.GEMINI_API_KEY,
      fetchImpl,
      deadlineAt
    );

    if (result?.completeReply) {
      return jsonResponse({
        ok: true,
        reply: result.completeReply,
        model: result.model,
        ...(result.truncated ? { truncated: true } : {})
      });
    }

    if (result?.contentFiltered) {
      return failResponse(
        "content_filtered",
        "內容可能觸及安全限制，請換個表達方式再試。",
        400
      );
    }

    const upstreamStatus = result?.response?.status;
    const upstreamErrorStatus = result?.upstreamError?.status || null;
    const upstreamErrorMessage = result?.upstreamError?.message || null;
    console.error(
      JSON.stringify({
        level: "error",
        event: "chat_upstream_attempt_failed",
        model,
        colo: request.cf?.colo || null,
        status: upstreamStatus || null,
        upstreamErrorStatus,
        upstreamErrorMessage,
        errorName: result?.error?.name || null,
        emptyReply: Boolean(result?.emptyReply),
        incompleteReply: Boolean(result?.incompleteReply)
      })
    );
    if (upstreamStatus === 401 || upstreamStatus === 403) {
      return failResponse(
        "api_key_rejected",
        "Gemini API key 無效或未有權限，請檢查 Cloudflare Secret 設定。",
        502
      );
    }
    if (upstreamStatus === 400) {
      if (upstreamErrorStatus === "API_KEY_INVALID" || /api key/i.test(upstreamErrorMessage || "")) {
        return failResponse(
          "api_key_rejected",
          "Gemini API key 無效或未有權限，請檢查 Cloudflare Secret 設定。",
          502
        );
      }
      if (
        upstreamErrorStatus === "FAILED_PRECONDITION" ||
        /location is not supported/i.test(upstreamErrorMessage || "")
      ) {
        return failResponse(
          "region_unsupported",
          "目前伺服器節點地區暫不支援 Gemini API，請稍後再試或檢查 Cloudflare Placement 設定。",
          503
        );
      }
      return failResponse(
        "gemini_bad_request",
        "Gemini 暫時無法處理呢個請求，請換個方式再試。",
        400
      );
    }
    if (upstreamStatus === 429) {
      sawRateLimit = true;
    }

    lastFailure = result || { model };
  }

  const status = lastFailure?.response?.status;
  if (status === 429) {
    return failResponse("rate_limited", "Gemini 免費額度暫時用完，請稍後再試。", 429);
  }
  if (status === 503) {
    return failResponse("upstream_unavailable", "Gemini 服務暫時繁忙，請稍後再試。", 503);
  }
  if (status === 504 || lastFailure?.error?.name === "AbortError") {
    return failResponse("upstream_timeout", "AI 回覆等候太耐，請陣間再試吓。", 504);
  }
  if (sawRateLimit) {
    return failResponse("rate_limited", "Gemini 免費額度暫時用完，請稍後再試。", 429);
  }
  if (lastFailure?.emptyReply) {
    return failResponse("empty_reply", "Gemini 暫時未有回覆，請稍後再試。", 502);
  }
  if (lastFailure?.incompleteReply) {
    return failResponse("incomplete_reply", "AI 回覆未能完整生成，請稍後再試。", 502);
  }
  return failResponse("upstream_error", "Gemini 服務暫時出錯，請稍後再試。", 502);
}
