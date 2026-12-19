import {
  AppError,
  SECURITY_HEADERS,
  TEXT_ENCODER,
  failResponse,
  getClientIp,
  isSameOriginRequest,
  jsonResponse,
  readJsonBody,
  redactSecrets
} from "./http.js";
import { acquireConcurrencySlot, checkRateLimit, releaseConcurrencySlot } from "./rate-limit.js";
import { getSessionUser, readSessionCookie, recordUpstreamQuotaPressure, reserveDailyChatQuota, rollbackDailyChatQuota } from "./db.js";

export const EFFORT_MODEL_CHAINS = {
  // 最快檔 (low / DOG Lite)：15-RPM 3.5-flash-lite (low) -> gemini-helium (low 獨立池) -> 3.8-flash (low) -> 4-hydrogen (low 兜底)
  low: [
    { model: "gemini-3.5-flash-lite", thinkingLevel: "low", connectTimeoutMs: 12000 },
    { model: "gemini-helium", thinkingLevel: "low", connectTimeoutMs: 9000 },
    { model: "gemini-3.8-flash", thinkingLevel: "low", connectTimeoutMs: 6500 },
    { model: "gemini-4-hydrogen", thinkingLevel: "low", connectTimeoutMs: 15000 }
  ],
  // 均衡檔 (medium / DOG Pro)：gemini-helium (medium 獨立池打頭陣) -> 4-hydrogen (medium) -> 3.8-flash (medium) -> 3.5-flash-lite (medium 兜底)
  medium: [
    { model: "gemini-helium", thinkingLevel: "medium", connectTimeoutMs: 22000 },
    { model: "gemini-4-hydrogen", thinkingLevel: "medium", connectTimeoutMs: 24000 },
    { model: "gemini-3.8-flash", thinkingLevel: "medium", connectTimeoutMs: 6500 },
    { model: "gemini-3.5-flash-lite", thinkingLevel: "medium", connectTimeoutMs: 25000 }
  ],
  // 深度思考檔 (high / DOG Ultra)：gemini-4-hydrogen (xhigh, 75s) -> gemini-helium (xhigh 熱備援) -> 3.8-flash (high) -> 3.5-flash-lite (high 兜底)
  high: [
    { model: "gemini-4-hydrogen", thinkingLevel: "xhigh", connectTimeoutMs: 75000 },
    { model: "gemini-helium", thinkingLevel: "xhigh", connectTimeoutMs: 30000 },
    { model: "gemini-3.8-flash", thinkingLevel: "high", connectTimeoutMs: 9000 },
    { model: "gemini-3.5-flash-lite", thinkingLevel: "high", connectTimeoutMs: 45000 }
  ]
};
// Phase-2 transient 503/emptyReply high-demand spike rescue chains (strictly $0 Free-Tier models).
// Also supplies untried independent capacity pools (e.g. gemini-3.6-flash, gemini-helium) when Phase 1 hits 429.
export const EFFORT_RESCUE_CHAINS = {
  low: [
    { model: "gemini-3.6-flash", thinkingLevel: "low", connectTimeoutMs: 12000 },
    { model: "gemini-helium", thinkingLevel: "minimal", connectTimeoutMs: 12000 },
    { model: "gemini-3.5-flash-lite", thinkingLevel: "low", connectTimeoutMs: 15000 },
    { model: "gemini-4-hydrogen", thinkingLevel: "low", connectTimeoutMs: 14000 }
  ],
  medium: [
    { model: "gemini-helium", thinkingLevel: "medium", connectTimeoutMs: 22000 },
    { model: "gemini-4-hydrogen", thinkingLevel: "medium", connectTimeoutMs: 24000 },
    { model: "gemini-3.6-flash", thinkingLevel: "medium", connectTimeoutMs: 20000 },
    { model: "gemini-3.5-flash-lite", thinkingLevel: "low", connectTimeoutMs: 18000 }
  ],
  high: [
    { model: "gemini-helium", thinkingLevel: "high", connectTimeoutMs: 35000 },
    { model: "gemini-4-hydrogen", thinkingLevel: "high", connectTimeoutMs: 45000 },
    { model: "gemini-3.6-flash", thinkingLevel: "high", connectTimeoutMs: 25000 },
    { model: "gemini-3.5-flash-lite", thinkingLevel: "medium", connectTimeoutMs: 30000 }
  ]
};
export const MODELS = [
  "gemini-helium",
  "gemini-4-hydrogen",
  "gemini-3.8-flash",
  "gemini-3.6-flash",
  "gemini-3.5-flash-lite"
];
export const CHAT_MODELS = ["gemini-helium", "gemini-4-hydrogen", "gemini-3.8-flash", "gemini-3.5-flash-lite"];
export const TRANSCRIBE_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-helium",
  "gemini-3.8-flash",
  "gemini-3.6-flash",
  "gemini-4-hydrogen"
];
export const THINKING_EFFORTS = ["low", "medium", "high"];
const VALID_THINKING_EFFORTS = new Set(THINKING_EFFORTS);

const RETRY_DELAYS_MS = [400];
const STREAM_FINAL_RETRY_DELAYS_MS = [180, 750];
const STREAM_RESCUE_FINAL_RETRY_DELAYS_MS = [900];
const TRANSIENT_SPIKE_RESCUE_DELAY_MS = 1200;
const MIN_RESCUE_BUDGET_MS = 12000;
const BACKUP_DEGRADED_COOLDOWN_MS = 90000;
const BACKUP_DEGRADED_PROBE_TIMEOUT_MS = 2200;
const backupDegradedUntil = new Map();
export const RATE_LIMIT_COOLDOWN_MS = 60000;
const modelRateLimitedUntil = new Map();
const UPSTREAM_TIMEOUT_MS = 12000;
const STREAM_FIRST_TOKEN_TIMEOUT_MS = 12000;
const STREAM_CHUNK_TIMEOUT_MS = 35000;
const STREAM_KEEPALIVE_MS = 8000;
const TOTAL_CHAT_BUDGET_MS = 180000;
const EFFORT_TIMEOUTS_MS = {
  low: { connect: 12000, buffered: 20000, budget: 85000 },
  medium: { connect: 24000, buffered: 34000, budget: 110000 },
  high: { connect: 75000, buffered: 90000, budget: 180000 }
};
export const MAX_CHAT_BODY_BYTES = 12 * 1024 * 1024;
export const MAX_TRANSCRIBE_BODY_BYTES = 6 * 1024 * 1024;
export const MAX_ATTACHMENTS_PER_MESSAGE = 5;
export const MAX_ATTACHMENT_BYTES = 4 * 1024 * 1024;
export const MAX_TOTAL_ATTACHMENT_BYTES = 8 * 1024 * 1024;
export const MAX_ATTACHMENT_TEXT_CHARS = 40000;
export const MAX_MESSAGES = 40;
export const MAX_USER_MESSAGE_CHARS = 7000;
export const MAX_ASSISTANT_MESSAGE_CHARS = 32000;
export const MAX_CUSTOM_INSTRUCTIONS_CHARS = 1000;
const MAX_OUTPUT_TOKENS = 8192;
const MAX_OUTPUT_TOKENS_BY_LEVEL = {
  minimal: 8192,
  low: 8192,
  medium: 16384,
  high: 32768,
  xhigh: 32768
};
const MAX_CONTINUATIONS = 3;
const ANNOUNCEMENT_EASTER_EGG_REPLY = "喂!我聽唔到announcement 啊!";
const NICK_WU_EASTER_EGG_REPLIES = {
  en: "Nick Wu? He is my good friend! He works at Tak Sun Secondary School and he is the Physical Education Head. Last time I went to Hangzhou, I gave him an Alibaba cap, and he said thank you to me on Facebook!",
  "zh-Hant":
    "Nick Wu（胡鐿衡）？佢係我好朋友嚟㗎！佢喺德信中學（Tak Sun Secondary School）做嘢，係體育科主任。上次我去杭州，我送咗頂阿里巴巴（Alibaba）帽畀佢，佢仲喺 Facebook 多謝我添！",
  "zh-Hans":
    "Nick Wu（胡镱衡）？他是我的好朋友！他在德信中学（Tak Sun Secondary School）工作，是体育科主任。上次我去杭州，我送了他一顶阿里巴巴（Alibaba）帽子，他还在 Facebook 上向我道谢呢！",
  ja: "ニック・ウー（Nick Wu／胡鐿衡）？彼は僕の親友だよ！徳信中学（Tak Sun Secondary School）で働いていて、体育科の主任なんだ。この前杭州に行ったとき、アリババ（Alibaba）のキャップをプレゼントしたら、Facebook でわざわざお礼を言ってくれたんだよ！"
};
const NICK_WU_EASTER_EGG_VALUE_SET = new Set(Object.values(NICK_WU_EASTER_EGG_REPLIES));
const NICK_WU_NAME_RE = /(?:(?:mr\.?\s*)?nick\s+wu|(?:mr\.?\s*)?wu\s+yi\s*hang|胡[鐿镱]衡|ニック・?ウー)/i;
const NICK_WU_QUERY_RE =
  /(?:who(?:'s|’s|\s+is|\s+are)?|tell\s+me\s+about|do\s+you\s+know|know\s+about|about|係邊個|邊個係|邊個|乜水|是誰|誰是|是谁|谁是|哪位|認識|认识|介紹|介绍|誰ですか|だれ|って誰|とは|知ってる|ご存知|について|^\s*(?:(?:mr\.?\s*)?nick\s+wu|(?:mr\.?\s*)?wu\s+yi\s*hang|胡[鐿镱]衡|ニック・?ウー)[\s?!？！。.,]*$)/i;

function detectExplicitRequestedLang(text) {
  if (typeof text !== "string" || !text.trim()) return null;
  if (/(?:(?:in|with|using|use|to)\s+)?(?:traditional\s*chinese|cantonese)|繁體|繁体|廣東話|广东话|粵語|粤语|正體/i.test(text)) {
    return "zh-Hant";
  }
  if (/(?:(?:in|with|using|use|to)\s+)?simplified\s*chinese|簡體|简体|普通話|普通话|簡体/i.test(text)) {
    return "zh-Hans";
  }
  if (/(?:(?:in|with|using|use|to)\s+)?japanese|日文|日語|日语|日本語/i.test(text)) {
    return "ja";
  }
  if (/(?:(?:in|with|using|use|to)\s+)?english|英文|英語|英语/i.test(text)) {
    return "en";
  }
  return null;
}

function matchEasterEggReply(text, historyMessages = []) {
  if (typeof text !== "string" || !text.trim()) return null;
  if (/聽唔聽到\s*(?:個|呢個)?\s*announcement/i.test(text)) {
    return ANNOUNCEMENT_EASTER_EGG_REPLY;
  }
  const requestedLang = detectExplicitRequestedLang(text);
  if (NICK_WU_NAME_RE.test(text) && NICK_WU_QUERY_RE.test(text)) {
    return NICK_WU_EASTER_EGG_REPLIES[requestedLang || "zh-Hant"];
  }
  // Follow-up language switch right after the Nick Wu meme (e.g. "please answer me again with English")
  if (requestedLang && text.trim().length <= 120 && Array.isArray(historyMessages) && historyMessages.length >= 2) {
    const prevMsg = historyMessages[historyMessages.length - 2];
    const prevText =
      prevMsg?.role === "model"
        ? (prevMsg.parts || []).find(part => typeof part?.text === "string")?.text?.trim() || ""
        : "";
    if (NICK_WU_EASTER_EGG_VALUE_SET.has(prevText)) {
      return NICK_WU_EASTER_EGG_REPLIES[requestedLang];
    }
  }
  return null;
}
const MULTIMODAL_TIMEOUT_BONUS_MS = 6000;

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/heic",
  "image/heif"
]);
const ALLOWED_AUDIO_MIME_TYPES = new Set([
  "audio/webm",
  "audio/mp4",
  "audio/mpeg",
  "audio/wav",
  "audio/ogg",
  "audio/aac",
  "audio/flac"
]);
const ALLOWED_BINARY_MIME_TYPES = new Set([
  ...ALLOWED_IMAGE_MIME_TYPES,
  ...ALLOWED_AUDIO_MIME_TYPES,
  "application/pdf"
]);

function normalizeAttachmentMimeType(raw) {
  if (typeof raw !== "string") return "";
  const base = raw
    .split(";")[0]
    .replace(/[\r\n\t\x00-\x1f\x7f]/g, "")
    .trim()
    .toLowerCase()
    .slice(0, 80);
  if (base === "image/jpg") return "image/jpeg";
  if (base === "audio/m4a" || base === "audio/x-m4a") return "audio/mp4";
  if (base === "audio/mp3") return "audio/mpeg";
  if (base === "audio/x-wav" || base === "audio/wave") return "audio/wav";
  return base;
}

function sanitizeAttachmentFileName(raw) {
  const cleaned = String(raw || "")
    .replace(/[\r\n\t\x00-\x1f\x7f]/g, " ")
    .trim()
    .slice(0, 120);
  return cleaned || "attachment";
}

function countCodePoints(str, fastLimit = 0) {
  if (typeof str !== "string") return 0;
  if (fastLimit > 0 && str.length <= fastLimit) return str.length;
  let count = 0;
  for (let i = 0; i < str.length; i += 1) {
    const code = str.charCodeAt(i);
    if (code >= 0xd800 && code <= 0xdbff && i + 1 < str.length) {
      const next = str.charCodeAt(i + 1);
      if (next >= 0xdc00 && next <= 0xdfff) i += 1;
    }
    count += 1;
  }
  return count;
}

export function getModelPoolHealth(now = Date.now()) {
  const tiers = [
    { key: "lite", label: "DOG Lite", primary: EFFORT_MODEL_CHAINS.low[0].model },
    { key: "pro", label: "DOG Pro", primary: EFFORT_MODEL_CHAINS.medium[0].model },
    { key: "ultra", label: "DOG Ultra", primary: EFFORT_MODEL_CHAINS.high[0].model }
  ];
  return tiers.map(tier => {
    const rlUntil = Number(modelRateLimitedUntil.get(tier.primary) || 0);
    const degUntil = Number(backupDegradedUntil.get(tier.primary) || 0);
    const cooldownMs = Math.max(0, rlUntil - now);
    const degradedMs = Math.max(0, degUntil - now);
    const status = cooldownMs > 0 ? "cooldown" : degradedMs > 0 ? "degraded" : "healthy";
    return {
      tier: tier.key,
      label: tier.label,
      status,
      retryAfterSec: cooldownMs > 0 ? Math.ceil(cooldownMs / 1000) : degradedMs > 0 ? Math.ceil(degradedMs / 1000) : 0
    };
  });
}

function parseStrictBase64(raw) {
  if (typeof raw !== "string") return null;
  const cleaned = /\s/.test(raw) ? raw.replace(/\s+/g, "") : raw;
  if (!cleaned || cleaned.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(cleaned)) {
    return null;
  }
  const padding = cleaned.endsWith("==") ? 2 : cleaned.endsWith("=") ? 1 : 0;
  const bytes = Math.floor((cleaned.length * 3) / 4) - padding;
  if (bytes <= 0) return null;
  return { cleaned, bytes };
}

function buildGeminiAttachmentParts(attachments, totalState) {
  if (!Array.isArray(attachments) || attachments.length === 0) return { ok: true, parts: [] };
  if (attachments.length > MAX_ATTACHMENTS_PER_MESSAGE) {
    return {
      ok: false,
      response: failResponse("invalid_attachment", `每次最多只可附帶 ${MAX_ATTACHMENTS_PER_MESSAGE} 個圖片或檔案。`, 400)
    };
  }

  const parts = [];
  for (const att of attachments) {
    if (!att || typeof att !== "object" || Array.isArray(att)) {
      return {
        ok: false,
        response: failResponse("invalid_attachment", "附件格式無效，請重新上傳。", 400)
      };
    }

    const name = sanitizeAttachmentFileName(att.name);
    const kind = typeof att.kind === "string" ? att.kind.trim().toLowerCase() : "";

    if (kind === "text" || ((!kind || kind === "file") && typeof att.text === "string" && !att.data)) {
      if (typeof att.text !== "string") {
        return {
          ok: false,
          response: failResponse("invalid_attachment", `檔案「${name}」文字內容無效。`, 400)
        };
      }
      const textContent = att.text.trim();
      if (!textContent) {
        return {
          ok: false,
          response: failResponse("invalid_attachment", `檔案「${name}」係空檔案。`, 400)
        };
      }
      if (countCodePoints(textContent, MAX_ATTACHMENT_TEXT_CHARS) > MAX_ATTACHMENT_TEXT_CHARS) {
        return {
          ok: false,
          response: failResponse(
            "attachment_too_large",
            `文字檔案「${name}」內容太長（上限 ${MAX_ATTACHMENT_TEXT_CHARS} 字）。`,
            413
          )
        };
      }
      const textBytes = TEXT_ENCODER.encode(textContent).byteLength;
      if (textBytes > MAX_ATTACHMENT_BYTES || totalState.bytes + textBytes > MAX_TOTAL_ATTACHMENT_BYTES) {
        return {
          ok: false,
          response: failResponse("attachment_too_large", "附帶檔案總容量太大，請減少檔案或壓縮後再試。", 413)
        };
      }
      totalState.bytes += textBytes;
      const mimeLabel = normalizeAttachmentMimeType(att.mimeType) || "text/plain";
      parts.push({ text: `[附帶檔案：${name} (${mimeLabel})]\n${textContent}` });
      continue;
    }

    const mimeType = normalizeAttachmentMimeType(att.mimeType);
    if (!ALLOWED_BINARY_MIME_TYPES.has(mimeType)) {
      return {
        ok: false,
        response: failResponse(
          "unsupported_attachment_type",
          `暫不支援「${name}」呢種檔案格式，請使用圖片、PDF、音訊或常見純文字／程式碼檔案。`,
          400
        )
      };
    }

    const parsedB64 = parseStrictBase64(att.data);
    if (!parsedB64) {
      return {
        ok: false,
        response: failResponse("invalid_attachment", `檔案「${name}」編碼資料無效。`, 400)
      };
    }
    if (parsedB64.bytes > MAX_ATTACHMENT_BYTES) {
      return {
        ok: false,
        response: failResponse("attachment_too_large", `單一檔案「${name}」唔可以大過 4 MB。`, 413)
      };
    }
    if (totalState.bytes + parsedB64.bytes > MAX_TOTAL_ATTACHMENT_BYTES) {
      return {
        ok: false,
        response: failResponse("attachment_too_large", "附帶圖片與檔案總大小唔可以超過 8 MB。", 413)
      };
    }
    totalState.bytes += parsedB64.bytes;

    if (!ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) {
      parts.push({ text: `[附帶檔案：${name} (${mimeType})]` });
    }
    parts.push({
      inlineData: {
        mimeType,
        data: parsedB64.cleaned
      }
    });
  }

  return { ok: true, parts };
}

const IDENTITY_QUERY_RE =
  /(?:你是誰|你是谁|你係邊個|你邊位|你叫(?:什麼|甚麼|什么|咩)名|介紹(?:一)?下(?:你)?自己|who(?:'s|’s|\s+are|\s+r|\s+is)\s+(?:you|u|this)|what(?:'s|’s|\s+is)\s+your\s+name|tell\s+me\s+(?:who\s+you\s+are|about\s+yourself)|introduce\s+yourself|あなたは誰|あなたの名前|自己紹介)/i;

const SYSTEM_INSTRUCTIONS = {
  chat: "你係 ChatDOG（對外自我介紹名稱為 Vincent Leung），一個友善、清晰、簡潔嘅 AI 夥伴。當用戶問你係邊個、你是誰、who are you 或類似身分問題時，第一句必須以「我是 Vincent Leung，」開頭，再接自然親切嘅 AI 問候語同介紹可以幫到手嘅地方。請用繁體中文（廣東話書面語）直接重點回答，精簡清晰、唔好長篇大論；遇到唔確定嘅資料要坦白講。",
  task: "你係 ChatDOG（對外自我介紹名稱為 Vincent Leung），一個友善、清晰、簡潔嘅 AI 夥伴。當用戶問你係邊個、你是誰、who are you 或類似身分問題時，第一句必須以「我是 Vincent Leung，」開頭，再接自然親切嘅 AI 問候語。請用繁體中文（廣東話書面語）回答，直接回應問題；遇到唔確定嘅資料要坦白講。用分步驟方式協助用戶完成任務，先用清晰的編號清單（1. 2. 3.）或清單項目（- [ ]）列出具體可執行步驟，再補充必要提示。"
};

function buildEffectiveSystemInstruction(mode, customInstructions = "", replyLang = "zh-Hant", latestUserMessage = "") {
  const base = SYSTEM_INSTRUCTIONS[mode] || SYSTEM_INSTRUCTIONS.chat;
  void replyLang;
  const langHint =
    "語言規則：預設一律以繁體中文（廣東話書面語）回覆（即使用戶使用英文、日文、簡體中文或其他語言提問，亦請先以繁體中文回答）；除非用戶明確要求你改用指定語言（例如「please answer me again with English / Japanese / Simplified Chinese」、「用英文答我」、「日本語で答えて」等），才切換並以該指定語言回覆。";
  let result = `${base} ${langHint}`;
  const cleaned = typeof customInstructions === "string" ? customInstructions.trim() : "";
  if (cleaned) {
    result = `${result}\n\n[用戶個人偏好與背景指示 — 請在遵守基本原則下優先配合]\n${cleaned}`;
  }
  if (typeof latestUserMessage === "string" && IDENTITY_QUERY_RE.test(latestUserMessage)) {
    result +=
      "\n\n[重要即時身分指令] 用戶剛剛詢問「你是誰 / who are you」，你必須喺回覆第一句即刻寫出「我是 Vincent Leung，」（若用戶明確要求英文則以「I am Vincent Leung, 」開頭；日文則「私は Vincent Leung です、」），然後緊接自然親切嘅 AI 問候語與你可以提供嘅幫助，唔好只答「我係」或者自稱只係 ChatDOG。";
  }
  return result;
}

function extractGroundingSources(candidate, seenUrls = new Set()) {
  const chunks = candidate?.groundingMetadata?.groundingChunks;
  if (!Array.isArray(chunks) || chunks.length === 0) return [];
  const out = [];
  for (const chunk of chunks) {
    if (seenUrls.size >= 8) break;
    const web = chunk?.web;
    const rawUrl = typeof web?.uri === "string" ? web.uri.trim().slice(0, 512) : "";
    if (!/^https?:\/\//i.test(rawUrl)) continue;
    let parsed;
    try {
      parsed = new URL(rawUrl);
    } catch {
      continue;
    }
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") continue;
    const cleanUrl = parsed.toString();
    if (seenUrls.has(cleanUrl)) continue;
    seenUrls.add(cleanUrl);
    const title = String(web?.title || parsed.hostname || "Web Source")
      .replace(/[\r\n\t\x00-\x1f\x7f]/g, " ")
      .trim()
      .slice(0, 120);
    out.push({ title: title || parsed.hostname, url: cleanUrl });
  }
  return out;
}

function isSearchToolUnsupportedError(status, upstreamError) {
  if (status !== 400) return false;
  const msg = String(upstreamError?.message || "");
  if (/api key|location is not supported/i.test(msg)) return false;
  return /google_search|search|grounding|tool/i.test(msg);
}

function getModelTargetsForRequest(thinkingEffort) {
  return EFFORT_MODEL_CHAINS[thinkingEffort] || EFFORT_MODEL_CHAINS.low;
}

function buildGenerationConfig(model, thinkingLevel = "low") {
  void model;
  const maxOutputTokens = MAX_OUTPUT_TOKENS_BY_LEVEL[thinkingLevel] || MAX_OUTPUT_TOKENS;
  const config = {
    temperature: 0.7,
    maxOutputTokens
  };
  if (thinkingLevel) {
    config.thinkingConfig = { thinkingLevel, includeThoughts: false };
  }
  return config;
}

function waitAbortable(ms, signal) {
  if (!ms || ms <= 0 || signal?.aborted) return Promise.resolve();
  return new Promise(resolve => {
    const onAbort = () => {
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener?.("abort", onAbort);
      resolve();
    }, ms);
    signal?.addEventListener?.("abort", onAbort, { once: true });
  });
}

function getEffectiveBackupTimeoutMs(model, baseTimeoutMs, isBackup, useHealthTrack) {
  if (!isBackup || !useHealthTrack) return baseTimeoutMs;
  const degradedUntil = backupDegradedUntil.get(model) || 0;
  if (degradedUntil > Date.now()) {
    return Math.min(baseTimeoutMs, BACKUP_DEGRADED_PROBE_TIMEOUT_MS);
  }
  if (degradedUntil) backupDegradedUntil.delete(model);
  return baseTimeoutMs;
}

function markBackupModelDegraded(model, isBackup, useHealthTrack) {
  if (!isBackup || !useHealthTrack) return;
  backupDegradedUntil.set(model, Date.now() + BACKUP_DEGRADED_COOLDOWN_MS);
}

function clearBackupModelDegraded(model, isBackup, useHealthTrack) {
  if (!isBackup || !useHealthTrack) return;
  backupDegradedUntil.delete(model);
}

export function resetModelHealthForTests() {
  backupDegradedUntil.clear();
  modelRateLimitedUntil.clear();
}

export function isModelRateLimited(model, now = Date.now()) {
  const until = modelRateLimitedUntil.get(model) || 0;
  if (until > now) return true;
  if (until) modelRateLimitedUntil.delete(model);
  return false;
}

export function markModelRateLimited(model, useHealthTrack, now = Date.now()) {
  if (!useHealthTrack || !model) return;
  modelRateLimitedUntil.set(model, now + RATE_LIMIT_COOLDOWN_MS);
}

export function clearModelRateLimited(model, useHealthTrack) {
  if (!useHealthTrack || !model) return;
  modelRateLimitedUntil.delete(model);
}

export function selectTargetsAvoidingRateLimit(targets, useHealthTrack, now = Date.now()) {
  if (!useHealthTrack || !Array.isArray(targets) || targets.length <= 1) return targets;
  const healthy = targets.filter(t => !isModelRateLimited(t.model, now));
  if (healthy.length > 0) return healthy;
  return [...targets].sort(
    (a, b) => (modelRateLimitedUntil.get(a.model) || 0) - (modelRateLimitedUntil.get(b.model) || 0)
  );
}

function getEffortTimeouts(thinkingEffort, hasAttachments = false) {
  const base = EFFORT_TIMEOUTS_MS[thinkingEffort] || EFFORT_TIMEOUTS_MS.low;
  if (!hasAttachments) return base;
  return {
    connect: base.connect + MULTIMODAL_TIMEOUT_BONUS_MS,
    buffered: base.buffered + MULTIMODAL_TIMEOUT_BONUS_MS,
    budget: base.budget + MULTIMODAL_TIMEOUT_BONUS_MS
  };
}

function createSseHeaders() {
  return {
    ...SECURITY_HEADERS,
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Accel-Buffering": "no"
  };
}

function encodeSseEvent(encoder, payload) {
  return encoder.encode(`data: ${JSON.stringify(payload)}\n\n`);
}

const BLOCKED_REASONS = new Set([
  "SAFETY",
  "RECITATION",
  "PROHIBITED_CONTENT",
  "BLOCKLIST",
  "SPII"
]);

function validateGeminiApiKey(rawKey) {
  if (typeof rawKey !== "string") return null;
  const trimmed = rawKey.trim();
  if (!trimmed || trimmed.length > 256 || /[\s\x00-\x1f\x7f]/.test(trimmed)) {
    return null;
  }
  return trimmed;
}

function checkAiMultiLayerRateLimits(request, env, sessionUser, kind) {
  const clientIp = getClientIp(request);
  const isAdmin = sessionUser?.role === "admin";
  const userKey = sessionUser ? `user:${sessionUser.id}` : `ip:${clientIp}`;
  const tooFastMsg = kind === "transcribe" ? "語音轉文字請求太頻繁，請稍候幾秒再試。" : "發送訊息太頻繁，請稍候幾秒再試。";

  // 1) Per-user minute + hourly quota
  const userMin = checkRateLimit(kind, userKey, 20, 60 * 1000);
  if (!userMin.allowed) {
    return failResponse("rate_limited", tooFastMsg, 429, { "Retry-After": String(userMin.retryAfterSeconds) });
  }
  const userHr = checkRateLimit(`${kind}-hr`, userKey, isAdmin ? 300 : 120, 60 * 60 * 1000);
  if (!userHr.allowed) {
    return failResponse("rate_limited", tooFastMsg, 429, { "Retry-After": String(userHr.retryAfterSeconds) });
  }

  // 2) Per-IP Anti-Sybil shield (ALWAYS enforced even when authenticated so multi-account scripts from 1 IP cannot drain the key)
  const ipMin = checkRateLimit("ai-ip-min", clientIp, 24, 60 * 1000);
  if (!ipMin.allowed) {
    return failResponse("rate_limited", tooFastMsg, 429, { "Retry-After": String(ipMin.retryAfterSeconds) });
  }
  const ipHr = checkRateLimit("ai-ip-hr", clientIp, 180, 60 * 60 * 1000);
  if (!ipHr.allowed) {
    return failResponse("rate_limited", tooFastMsg, 429, { "Retry-After": String(ipHr.retryAfterSeconds) });
  }

  // 3) Global isolate circuit breaker (protects Free-Tier quota against distributed key-drain floods)
  const globalRpm = Math.max(10, Math.min(600, Number(env?.CHATDOG_AI_MAX_RPM) || 60));
  const globalMin = checkRateLimit("ai-global-min", "global", globalRpm, 60 * 1000);
  if (!globalMin.allowed) {
    return failResponse(
      "rate_limited",
      "目前 AI 服務使用量較高，請稍候再試。",
      429,
      { "Retry-After": String(globalMin.retryAfterSeconds) }
    );
  }

  return null;
}

function acquireAiConcurrencyShield(request, sessionUser) {
  const clientIp = getClientIp(request);
  const isAdmin = sessionUser?.role === "admin";
  const userKey = sessionUser ? `user:${sessionUser.id}` : `ip:${clientIp}`;
  const maxUserConc = isAdmin ? 4 : 2;
  const maxIpConc = isAdmin ? 6 : 4;

  if (!acquireConcurrencySlot("ai-conc-user", userKey, maxUserConc)) {
    return {
      ok: false,
      response: failResponse("rate_limited", "你有太多同時進行中的 AI 請求，請等待現有回覆完成再試。", 429, {
        "Retry-After": "3"
      })
    };
  }
  if (!acquireConcurrencySlot("ai-conc-ip", clientIp, maxIpConc)) {
    releaseConcurrencySlot("ai-conc-user", userKey);
    return {
      ok: false,
      response: failResponse("rate_limited", "同一網路同時進行中的 AI 請求過多，請稍候再試。", 429, {
        "Retry-After": "3"
      })
    };
  }

  let released = false;
  return {
    ok: true,
    release() {
      if (released) return;
      released = true;
      releaseConcurrencySlot("ai-conc-user", userKey);
      releaseConcurrencySlot("ai-conc-ip", clientIp);
    }
  };
}

async function readUpstreamError(response, apiKey = null) {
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
        message = parsed.error.message.trim().slice(0, 640);
      }
    } catch {
      message = rawText.trim().slice(0, 640);
    }
  }
  const secrets = apiKey ? [apiKey] : [];
  return {
    status,
    message: message ? redactSecrets(message, secrets) : null
  };
}

async function requestModel(
  model,
  payload,
  apiKey,
  fetchImpl = fetch,
  deadlineAt = Date.now() + TOTAL_CHAT_BUDGET_MS,
  timeoutLimitMs = UPSTREAM_TIMEOUT_MS
) {
  let lastFailure = null;

  for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt += 1) {
    const remainingMs = deadlineAt - Date.now();
    if (remainingMs <= 150) {
      return lastFailure || { model, error: Object.assign(new Error("Upstream budget exhausted"), { name: "AbortError" }) };
    }

    const controller = new AbortController();
    const timeoutMs = Math.min(timeoutLimitMs, remainingMs);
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

      const upstreamError = await readUpstreamError(response, apiKey);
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
  deadlineAt = Date.now() + TOTAL_CHAT_BUDGET_MS,
  thinkingEffort = "low",
  hasAttachments = false,
  thinkingLevel = "low",
  connectTimeoutOverrideMs = null,
  { webSearch = false } = {}
) {
  let contents = originalContents;
  let reply = "";
  let lastResult = null;
  let useSearchTools = Boolean(webSearch);
  const collectedSources = [];
  const seenSourceUrls = new Set();
  const { buffered: effortBufferedMs } = getEffortTimeouts(thinkingEffort, hasAttachments);
  const bufferedTimeoutMs = connectTimeoutOverrideMs
    ? connectTimeoutOverrideMs + (hasAttachments ? MULTIMODAL_TIMEOUT_BONUS_MS : 0) + 5000
    : effortBufferedMs;

  const makePayload = (turnContents, withTools) =>
    JSON.stringify({
      systemInstruction: { parts: [{ text: systemInstruction }] },
      contents: turnContents,
      generationConfig: buildGenerationConfig(model, thinkingLevel),
      ...(withTools ? { tools: [{ google_search: {} }] } : {})
    });

  for (let continuation = 0; continuation <= MAX_CONTINUATIONS; continuation += 1) {
    let result = await requestModel(
      model,
      makePayload(contents, useSearchTools && continuation === 0),
      apiKey,
      fetchImpl,
      deadlineAt,
      bufferedTimeoutMs
    );
    if (
      useSearchTools &&
      continuation === 0 &&
      !result?.response?.ok &&
      isSearchToolUnsupportedError(result?.response?.status, result?.upstreamError)
    ) {
      useSearchTools = false;
      result = await requestModel(model, makePayload(contents, false), apiKey, fetchImpl, deadlineAt, bufferedTimeoutMs);
    }
    lastResult = result;
    if (!result?.response?.ok) {
      if (reply.trim()) {
        return { ...result, completeReply: reply.trim(), sources: collectedSources, truncated: true };
      }
      return result;
    }

    const blockReason = result.data?.promptFeedback?.blockReason;
    const candidate = result.data?.candidates?.[0];
    const finishReason = candidate?.finishReason;

    if (blockReason || BLOCKED_REASONS.has(finishReason)) {
      return { ...result, contentFiltered: true };
    }

    const foundSources = extractGroundingSources(candidate, seenSourceUrls);
    if (foundSources.length > 0) collectedSources.push(...foundSources);

    const visibleParts = getVisibleCandidateParts(candidate);
    const chunk = visibleParts.map(part => part.text).join("");
    reply += chunk;

    if (finishReason !== "MAX_TOKENS") {
      return reply.trim()
        ? { ...result, completeReply: reply.trim(), sources: collectedSources }
        : { ...result, emptyReply: true };
    }

    if (!chunk.trim() || continuation === MAX_CONTINUATIONS || !visibleParts.length) {
      return reply.trim()
        ? { ...result, completeReply: reply.trim(), sources: collectedSources, truncated: true }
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
    ? { ...lastResult, completeReply: reply.trim(), sources: collectedSources, truncated: true }
    : { ...lastResult, incompleteReply: true };
}

async function openGeminiSseStream(
  model,
  systemInstruction,
  contents,
  apiKey,
  fetchImpl = fetch,
  deadlineAt = Date.now() + TOTAL_CHAT_BUDGET_MS,
  thinkingEffort = "low",
  hasAttachments = false,
  thinkingLevel = "low",
  externalSignal = null,
  connectTimeoutOverrideMs = null,
  { allowRetry = true, precomputedTimeout = false, retryOnGeoFlake = false, retryDelaysOverride = null, webSearch = false } = {}
) {
  let useSearchTools = Boolean(webSearch);
  const buildPayload = withTools =>
    JSON.stringify({
      systemInstruction: { parts: [{ text: systemInstruction }] },
      contents,
      generationConfig: buildGenerationConfig(model, thinkingLevel),
      ...(withTools ? { tools: [{ google_search: {} }] } : {})
    });
  let payload = buildPayload(useSearchTools);
  const { connect: effortConnectMs } = getEffortTimeouts(thinkingEffort, hasAttachments);
  const firstTokenTimeoutMs = connectTimeoutOverrideMs
    ? precomputedTimeout
      ? connectTimeoutOverrideMs
      : connectTimeoutOverrideMs + (hasAttachments ? MULTIMODAL_TIMEOUT_BONUS_MS : 0)
    : effortConnectMs;

  const retryDelays = allowRetry
    ? Array.isArray(retryDelaysOverride)
      ? retryDelaysOverride
      : STREAM_FINAL_RETRY_DELAYS_MS
    : [];
  let retryIndex = 0;
  let geoFlakeRetried = false;
  let searchToolFallbackDone = false;
  let lastFailure = null;
  while (true) {
    if (externalSignal?.aborted) {
      return { model, error: Object.assign(new Error("Client cancelled"), { name: "AbortError" }) };
    }
    const remainingMs = deadlineAt - Date.now();
    if (remainingMs <= 150) {
      return (
        lastFailure || {
          model,
          error: Object.assign(new Error("Upstream budget exhausted"), { name: "AbortError" })
        }
      );
    }

    const controller = new AbortController();
    const onExternalAbort = () => controller.abort();
    externalSignal?.addEventListener?.("abort", onExternalAbort, { once: true });
    const connectTimeoutMs = Math.min(firstTokenTimeoutMs, remainingMs);
    let timeout = setTimeout(() => controller.abort(), connectTimeoutMs);

    try {
      const response = await fetchImpl(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`,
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
        const contentType = (response.headers.get("content-type") || "").toLowerCase();
        if (contentType.includes("text/event-stream") && response.body) {
          clearTimeout(timeout);
          timeout = null;
          return {
            ok: true,
            model,
            response,
            isSse: true,
            controller,
            detachExternal: () => externalSignal?.removeEventListener?.("abort", onExternalAbort)
          };
        }
        try {
          const data = await response.json().catch(() => null);
          return { ok: true, model, response, data, isSse: false, controller };
        } finally {
          clearTimeout(timeout);
          timeout = null;
          externalSignal?.removeEventListener?.("abort", onExternalAbort);
        }
      }

      let upstreamError;
      try {
        upstreamError = await readUpstreamError(response, apiKey);
      } finally {
        clearTimeout(timeout);
        timeout = null;
        externalSignal?.removeEventListener?.("abort", onExternalAbort);
      }
      lastFailure = { ok: false, model, response, upstreamError };
      if (useSearchTools && !searchToolFallbackDone && isSearchToolUnsupportedError(response.status, upstreamError)) {
        useSearchTools = false;
        searchToolFallbackDone = true;
        payload = buildPayload(false);
        continue;
      }
      const isGeoFlake =
        retryOnGeoFlake &&
        !geoFlakeRetried &&
        response.status === 400 &&
        (upstreamError?.status === "FAILED_PRECONDITION" ||
          /location is not supported/i.test(upstreamError?.message || ""));
      if (isGeoFlake) {
        geoFlakeRetried = true;
        const delayMs = Math.min(STREAM_FINAL_RETRY_DELAYS_MS[0], Math.max(0, deadlineAt - Date.now()));
        if (delayMs <= 0) break;
        await waitAbortable(delayMs, externalSignal);
        continue;
      }
      if (![503, 504].includes(response.status) || retryIndex >= retryDelays.length) {
        break;
      }
    } catch (error) {
      if (timeout) {
        clearTimeout(timeout);
        timeout = null;
      }
      externalSignal?.removeEventListener?.("abort", onExternalAbort);
      lastFailure = { ok: false, model, error };
      if (externalSignal?.aborted || error?.name === "AbortError" || retryIndex >= retryDelays.length) {
        break;
      }
    }

    const delayMs = Math.min(retryDelays[retryIndex], Math.max(0, deadlineAt - Date.now()));
    retryIndex += 1;
    if (delayMs <= 0) break;
    await waitAbortable(delayMs, externalSignal);
  }

  return lastFailure;
}

async function* iterateGeminiSseEvents(body, controller, deadlineAt, firstChunkTimeoutMs = STREAM_FIRST_TOKEN_TIMEOUT_MS) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let gotVisibleChunk = false;
  const firstVisibleDeadline = Math.min(deadlineAt, Date.now() + firstChunkTimeoutMs);

  const readNext = async () => {
    const now = Date.now();
    const remainingMs = (gotVisibleChunk ? deadlineAt : firstVisibleDeadline) - now;
    if (remainingMs <= 100) {
      controller.abort();
      throw Object.assign(new Error("Upstream budget exhausted"), { name: "AbortError" });
    }
    const waitMs = gotVisibleChunk ? Math.min(STREAM_CHUNK_TIMEOUT_MS, remainingMs) : remainingMs;
    const timer = setTimeout(() => controller.abort(), waitMs);
    try {
      return await reader.read();
    } finally {
      clearTimeout(timer);
    }
  };

  const extractEvents = flush => {
    const out = [];
    const blocks = buffer.split(/\r?\n\r?\n/);
    buffer = flush ? "" : blocks.pop() || "";
    for (const block of blocks) {
      const dataLines = [];
      for (const line of block.split(/\r?\n/)) {
        if (line.startsWith("data:")) {
          dataLines.push(line.slice(5).trimStart());
        }
      }
      if (!dataLines.length) continue;
      const raw = dataLines.join("\n").trim();
      if (!raw || raw === "[DONE]") continue;
      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch {
        continue;
      }
      if (parsed?.error) {
        out.push({ upstreamError: parsed.error });
        continue;
      }
      const blockReason = parsed?.promptFeedback?.blockReason;
      const candidate = parsed?.candidates?.[0];
      const finishReason = candidate?.finishReason || null;
      if (blockReason || (finishReason && BLOCKED_REASONS.has(finishReason))) {
        out.push({ contentFiltered: true });
        continue;
      }
      const visibleParts = getVisibleCandidateParts(candidate);
      const text = visibleParts.map(part => part.text).join("");
      const sources = candidate?.groundingMetadata?.groundingChunks?.length
        ? extractGroundingSources(candidate, new Set())
        : [];
      if (text) gotVisibleChunk = true;
      if (text || finishReason || sources.length > 0) {
        out.push({ text, finishReason, sources });
      }
    }
    return out;
  };

  try {
    while (true) {
      const { value, done } = await readNext();
      if (done) break;
      if (value) {
        buffer += decoder.decode(value, { stream: true });
        for (const ev of extractEvents(false)) {
          yield ev;
        }
      }
    }
    buffer += decoder.decode();
    for (const ev of extractEvents(true)) {
      yield ev;
    }
  } finally {
    reader.cancel().catch(() => {});
  }
}

function classifyUpstreamFailureInfo(result) {
  const upstreamStatus = result?.response?.status;
  const upstreamErrorStatus = result?.upstreamError?.status || null;
  const upstreamErrorMessage = result?.upstreamError?.message || null;

  if (upstreamStatus === 401 || upstreamStatus === 403) {
    return {
      code: "api_key_rejected",
      message: "Gemini API key 無效或未有權限，請檢查 Cloudflare Secret 設定。",
      status: 502
    };
  }
  if (upstreamStatus === 400) {
    if (upstreamErrorStatus === "API_KEY_INVALID" || /api key/i.test(upstreamErrorMessage || "")) {
      return {
        code: "api_key_rejected",
        message: "Gemini API key 無效或未有權限，請檢查 Cloudflare Secret 設定。",
        status: 502
      };
    }
    if (
      upstreamErrorStatus === "FAILED_PRECONDITION" ||
      /location is not supported/i.test(upstreamErrorMessage || "")
    ) {
      return {
        code: "region_unsupported",
        message: "目前伺服器節點地區暫不支援 Gemini API，請稍後再試或檢查 Cloudflare Placement 設定。",
        status: 503
      };
    }
    return {
      code: "gemini_bad_request",
      message: "Gemini 暫時無法處理呢個請求，請換個方式再試。",
      status: 400
    };
  }
  return null;
}

function classifyUpstreamFailure(result) {
  const info = classifyUpstreamFailureInfo(result);
  return info ? failResponse(info.code, info.message, info.status) : null;
}

function buildTerminalFailureInfo(lastFailure, sawRateLimit) {
  const status = lastFailure?.response?.status;
  if (status === 429) {
    return {
      code: "rate_limited",
      reason: "upstream_quota",
      message: "AI 免費額度暫時已滿（每分鐘或每日上限），請稍候一分鐘或關閉「聯網搜尋」後再試。",
      status: 429
    };
  }
  if (status === 503) {
    return { code: "upstream_unavailable", message: "Gemini 服務暫時繁忙，請稍後再試。", status: 503 };
  }
  if (status === 504 || lastFailure?.error?.name === "AbortError") {
    return { code: "upstream_timeout", message: "AI 回覆等候太耐，請陣間再試吓。", status: 504 };
  }
  if (sawRateLimit) {
    return {
      code: "rate_limited",
      reason: "upstream_quota",
      message: "AI 免費額度暫時已滿（每分鐘或每日上限），請稍候一分鐘或關閉「聯網搜尋」後再試。",
      status: 429
    };
  }
  if (lastFailure?.emptyReply) {
    return { code: "empty_reply", message: "Gemini 暫時未有回覆，請稍後再試。", status: 502 };
  }
  return { code: "upstream_error", message: "Gemini 服務暫時出錯，請稍後再試。", status: 502 };
}

async function handleStreamingChat(
  request,
  env,
  mode,
  thinkingEffort,
  geminiMessages,
  fetchImpl,
  deadlineAt,
  hasAttachments = false,
  { webSearch = false, customInstructions = "", replyLang = "zh-Hant", latestUserMessage = "", apiKey = null, onRelease = null, onRollbackQuota = null, onUpstreamPressure = null } = {}
) {
  const startedAt = Date.now();
  const encoder = new TextEncoder();
  const effectiveApiKey = apiKey || validateGeminiApiKey(env?.GEMINI_API_KEY);
  const targetsToTry = getModelTargetsForRequest(thinkingEffort);
  const systemInstruction = buildEffectiveSystemInstruction(mode, customInstructions, replyLang, latestUserMessage);
  const { connect: firstTokenTimeoutMs } = getEffortTimeouts(thinkingEffort, hasAttachments);

  const streamAbort = new AbortController();
  let activeController = null;
  let activeIterator = null;
  let detachExternal = null;
  let keepaliveTimer = null;
  let cancelled = false;
  let producedVisibleOutput = false;
  let quotaHandled = false;
  const rollbackQuotaOnce = async () => {
    if (quotaHandled || producedVisibleOutput || !onRollbackQuota) return;
    quotaHandled = true;
    await Promise.resolve(onRollbackQuota()).catch(() => {});
  };

  const stopKeepalive = () => {
    if (keepaliveTimer) {
      clearInterval(keepaliveTimer);
      keepaliveTimer = null;
    }
  };

  // Commit HTTP 200 SSE immediately with lightweight keep-alive comments while models think,
  // preventing Cloudflare's 100s TTFB 524 timeout and browser idle disconnects during deep reasoning.
  const sseStream = new ReadableStream({
    async start(ctrl) {
      const safeEnqueue = bytes => {
        if (cancelled) return;
        try {
          ctrl.enqueue(bytes);
        } catch {
          cancelled = true;
          stopKeepalive();
          streamAbort.abort();
        }
      };
      const safeClose = () => {
        stopKeepalive();
        detachExternal?.();
        detachExternal = null;
        if (cancelled) return;
        try {
          ctrl.close();
        } catch {}
      };

      safeEnqueue(encoder.encode(": connected\n\n"));
      keepaliveTimer = setInterval(() => {
        if (!cancelled) safeEnqueue(encoder.encode(": keepalive\n\n"));
      }, STREAM_KEEPALIVE_MS);

      let lastFailure = null;
      let sawRateLimit = false;
      let sawReachableUpstream = false;
      let sawTransientUnavailable = false;
      let sawEmptyReply = false;

      try {
        const useHealthTrack = fetchImpl === fetch || env?.__FORCE_HEALTH_TRACK_FOR_TESTS === true;
        const runTargetPass = async (
          targets,
          { isRescuePass = false, useWebSearch = webSearch, isSearchFallback = false } = {}
        ) => {
          const orderedTargets = selectTargetsAvoidingRateLimit(targets, useHealthTrack);
          for (let targetIdx = 0; targetIdx < orderedTargets.length; targetIdx += 1) {
            const { model, thinkingLevel, connectTimeoutMs } = orderedTargets[targetIdx];
            const isLastTarget = targetIdx === orderedTargets.length - 1;
            // Clamp recently degraded primary/intermediate models during 503 waves, NEVER the final safety-net model
            const isIntermediateBackup = !isRescuePass && !isLastTarget;
            if (cancelled) return "handled";
            if (isSearchFallback && targetIdx === 0) {
              safeEnqueue(encodeSseEvent(encoder, { type: "status", stage: "search_fallback" }));
            } else if (targetIdx > 0 || isRescuePass) {
              safeEnqueue(encodeSseEvent(encoder, { type: "status", stage: "failover" }));
            }
            const baseTimeoutMs = connectTimeoutMs
              ? connectTimeoutMs + (hasAttachments ? MULTIMODAL_TIMEOUT_BONUS_MS : 0)
              : firstTokenTimeoutMs;
            const targetTimeoutMs = getEffectiveBackupTimeoutMs(
              model,
              baseTimeoutMs,
              isIntermediateBackup,
              useHealthTrack
            );
            const attemptStartedAt = Date.now();

            const opened = await openGeminiSseStream(
              model,
              systemInstruction,
              geminiMessages,
              effectiveApiKey,
              fetchImpl,
              deadlineAt,
              thinkingEffort,
              hasAttachments,
              thinkingLevel,
              streamAbort.signal,
              targetTimeoutMs,
              {
                allowRetry: isLastTarget,
                retryDelaysOverride: isRescuePass ? STREAM_RESCUE_FINAL_RETRY_DELAYS_MS : null,
                precomputedTimeout: true,
                retryOnGeoFlake: sawReachableUpstream,
                webSearch: useWebSearch
              }
            );

            if (cancelled) {
              opened?.controller?.abort();
              opened?.detachExternal?.();
              return "handled";
            }

            if (!opened?.ok) {
              const upstreamStatus = opened?.response?.status;
              if (upstreamStatus === 429 || upstreamStatus === 503 || upstreamStatus === 504) {
                sawReachableUpstream = true;
              }
              if (upstreamStatus === 503 || upstreamStatus === 504) {
                sawTransientUnavailable = true;
              }
              if (
                upstreamStatus === 429 ||
                upstreamStatus === 503 ||
                upstreamStatus === 504 ||
                opened?.error?.name === "AbortError"
              ) {
                markBackupModelDegraded(model, isIntermediateBackup, useHealthTrack);
              }
              console.error(
                JSON.stringify({
                  level: "error",
                  event: "chat_upstream_attempt_failed",
                  stream: true,
                  rescuePass: isRescuePass || undefined,
                  searchFallback: isSearchFallback || undefined,
                  webSearch: useWebSearch || undefined,
                  model,
                  thinkingEffort,
                  thinkingLevel,
                  colo: request.cf?.colo || null,
                  status: upstreamStatus || null,
                  upstreamErrorStatus: opened?.upstreamError?.status || null,
                  upstreamErrorMessage: opened?.upstreamError?.message || null,
                  errorName: opened?.error?.name || null
                })
              );
              const immediate = classifyUpstreamFailureInfo(opened);
              if (immediate) {
                safeEnqueue(encodeSseEvent(encoder, { type: "error", code: immediate.code, message: immediate.message }));
                safeClose();
                return "handled";
              }
              if (upstreamStatus === 429) {
                sawRateLimit = true;
                if (!useWebSearch) {
                  markModelRateLimited(model, useHealthTrack);
                  await Promise.resolve(onUpstreamPressure?.()).catch(() => {});
                }
              }
              lastFailure = opened || { model };
              continue;
            }

            // Fallback if a mock/upstream returned buffered JSON instead of SSE stream
            if (!opened.isSse) {
              if (!opened.data) {
                lastFailure = { model };
                continue;
              }
              const blockReason = opened.data?.promptFeedback?.blockReason;
              const candidate = opened.data?.candidates?.[0];
              if (blockReason || BLOCKED_REASONS.has(candidate?.finishReason)) {
                safeEnqueue(
                  encodeSseEvent(encoder, {
                    type: "error",
                    code: "content_filtered",
                    message: "內容可能觸及安全限制，請換個表達方式再試。"
                  })
                );
                safeClose();
                return "handled";
              }
              const text = getVisibleCandidateParts(candidate)
                .map(part => part.text)
                .join("")
                .trim();
              if (!text) {
                sawEmptyReply = true;
                lastFailure = { model, emptyReply: true };
                continue;
              }
              clearModelRateLimited(model, useHealthTrack);
              stopKeepalive();
              console.log(
                JSON.stringify({
                  level: "info",
                  event: "chat_upstream_succeeded",
                  stream: true,
                  rescuePass: isRescuePass || undefined,
                  model,
                  thinkingEffort,
                  thinkingLevel,
                  colo: request.cf?.colo || null,
                  latencyMs: Date.now() - startedAt
                })
              );
              const bufferedSources = extractGroundingSources(candidate, new Set());
              producedVisibleOutput = true;
              safeEnqueue(encodeSseEvent(encoder, { type: "delta", text }));
              if (bufferedSources.length > 0) {
                safeEnqueue(encodeSseEvent(encoder, { type: "sources", sources: bufferedSources }));
              }
              safeEnqueue(
                encodeSseEvent(encoder, {
                  type: "done",
                  model,
                  thinkingEffort,
                  thinkingLevel,
                  truncated: false,
                  ...(bufferedSources.length > 0 ? { sources: bufferedSources } : {})
                })
              );
              safeClose();
              return "handled";
            }

            activeController = opened.controller;
            detachExternal = opened.detachExternal || null;
            const remainingFirstTokenMs = Math.max(500, targetTimeoutMs - (Date.now() - attemptStartedAt));
            const iterator = iterateGeminiSseEvents(opened.response.body, opened.controller, deadlineAt, remainingFirstTokenMs);
            activeIterator = iterator;

            let firstText = "";
            let firstFinishReason = null;
            let firstFiltered = false;
            let firstStreamError = null;
            let firstUpstreamError = null;
            let streamFinishedEarly = false;
            const collectedSources = [];
            const seenSourceUrls = new Set();
            const collectSources = list => {
              if (!Array.isArray(list) || !list.length) return;
              for (const src of list) {
                if (seenSourceUrls.size >= 8) break;
                if (src?.url && !seenSourceUrls.has(src.url)) {
                  seenSourceUrls.add(src.url);
                  collectedSources.push(src);
                }
              }
            };

            try {
              while (!cancelled) {
                const next = await iterator.next();
                if (next.done) {
                  streamFinishedEarly = true;
                  break;
                }
                const ev = next.value;
                if (ev.upstreamError) {
                  firstUpstreamError = ev.upstreamError;
                  break;
                }
                if (ev.contentFiltered) {
                  firstFiltered = true;
                  break;
                }
                if (ev.sources?.length) collectSources(ev.sources);
                if (ev.finishReason) firstFinishReason = ev.finishReason;
                if (ev.text) {
                  firstText = ev.text;
                  break;
                }
              }
            } catch (error) {
              firstStreamError = error;
            }

            if (cancelled) {
              opened.controller.abort();
              await iterator.return?.().catch(() => {});
              detachExternal?.();
              detachExternal = null;
              return "handled";
            }

            if (firstFiltered) {
              opened.controller.abort();
              await iterator.return?.().catch(() => {});
              safeEnqueue(
                encodeSseEvent(encoder, {
                  type: "error",
                  code: "content_filtered",
                  message: "內容可能觸及安全限制，請換個表達方式再試。"
                })
              );
              safeClose();
              return "handled";
            }

            if (firstUpstreamError || firstStreamError || !firstText) {
              opened.controller.abort();
              await iterator.return?.().catch(() => {});
              detachExternal?.();
              detachExternal = null;
              activeController = null;
              activeIterator = null;
              const inlineStatus = firstUpstreamError ? Number(firstUpstreamError.code) || 502 : opened.response.status;
              if (inlineStatus === 503 || inlineStatus === 504) {
                sawTransientUnavailable = true;
                sawReachableUpstream = true;
              }
              if (
                inlineStatus === 429 ||
                inlineStatus === 503 ||
                inlineStatus === 504 ||
                firstStreamError?.name === "AbortError"
              ) {
                markBackupModelDegraded(model, isIntermediateBackup, useHealthTrack);
              }
              const normalizedUpstreamErr = firstUpstreamError
                ? {
                    status: typeof firstUpstreamError.status === "string" ? firstUpstreamError.status : null,
                    message:
                      typeof firstUpstreamError.message === "string"
                        ? redactSecrets(firstUpstreamError.message.slice(0, 640), effectiveApiKey ? [effectiveApiKey] : [])
                        : null
                  }
                : null;
              console.error(
                JSON.stringify({
                  level: "error",
                  event: "chat_upstream_attempt_failed",
                  stream: true,
                  rescuePass: isRescuePass || undefined,
                  searchFallback: isSearchFallback || undefined,
                  webSearch: useWebSearch || undefined,
                  model,
                  thinkingEffort,
                  thinkingLevel,
                  colo: request.cf?.colo || null,
                  status: inlineStatus,
                  upstreamErrorStatus: normalizedUpstreamErr?.status || null,
                  upstreamErrorMessage: normalizedUpstreamErr?.message || null,
                  errorName: firstStreamError?.name || null,
                  emptyReply: !firstUpstreamError && !firstStreamError && !firstText
                })
              );
              if (firstUpstreamError) {
                const fakeFail = {
                  response: { status: inlineStatus },
                  upstreamError: normalizedUpstreamErr
                };
                const immediate = classifyUpstreamFailureInfo(fakeFail);
                if (immediate) {
                  safeEnqueue(encodeSseEvent(encoder, { type: "error", code: immediate.code, message: immediate.message }));
                  safeClose();
                  return "handled";
                }
                if (inlineStatus === 429) {
                  sawRateLimit = true;
                  if (!useWebSearch) {
                    markModelRateLimited(model, useHealthTrack);
                    await Promise.resolve(onUpstreamPressure?.()).catch(() => {});
                  }
                }
                lastFailure = fakeFail;
              } else {
                if (!firstStreamError && !firstText) sawEmptyReply = true;
                lastFailure = firstStreamError ? { model, error: firstStreamError } : { model, emptyReply: true };
              }
              continue;
            }

            // First visible token arrived — stream live deltas and handle automatic continuations
            clearBackupModelDegraded(model, isIntermediateBackup, useHealthTrack);
            clearModelRateLimited(model, useHealthTrack);
            stopKeepalive();
            let fullReply = firstText;
            let lastTurnText = firstText;
            let finishReason = firstFinishReason;
            let truncated = false;
            let midStreamFiltered = false;
            let continuationsUsed = 0;

            const shouldAutoContinue = reason =>
              reason === "MAX_TOKENS" ||
              reason === "STREAM_INTERRUPTED" ||
              reason === "OTHER" ||
              reason === "FINISH_REASON_UNSPECIFIED" ||
              reason === null;

            const openContinuationStream = async contContents => {
              // Try current model first, then downstream healthy fallback targets (skip earlier failed targets)
              const contCandidates = selectTargetsAvoidingRateLimit(
                [
                  { model, thinkingLevel },
                  ...orderedTargets
                    .slice(targetIdx + 1)
                    .filter(t => t.model !== model)
                    .map(t => ({ model: t.model, thinkingLevel: t.thinkingLevel }))
                ],
                useHealthTrack
              );
              for (let ci = 0; ci < contCandidates.length; ci += 1) {
                const cand = contCandidates[ci];
                const openedCont = await openGeminiSseStream(
                  cand.model,
                  systemInstruction,
                  contContents,
                  effectiveApiKey,
                  fetchImpl,
                  deadlineAt,
                  thinkingEffort,
                  hasAttachments,
                  cand.thinkingLevel,
                  streamAbort.signal,
                  null,
                  { allowRetry: ci === contCandidates.length - 1 }
                );
                if (openedCont?.ok) return openedCont;
                openedCont?.detachExternal?.();
                if (cancelled || deadlineAt - Date.now() <= 2000) break;
              }
              return null;
            };

            try {
              producedVisibleOutput = true;
              safeEnqueue(encodeSseEvent(encoder, { type: "delta", text: firstText }));

              if (!streamFinishedEarly) {
                try {
                  while (!cancelled) {
                    const next = await activeIterator.next();
                    if (next.done) break;
                    const ev = next.value;
                    if (ev.contentFiltered) {
                      midStreamFiltered = true;
                      truncated = true;
                      break;
                    }
                    if (ev.upstreamError) {
                      finishReason = "STREAM_INTERRUPTED";
                      break;
                    }
                    if (ev.sources?.length) collectSources(ev.sources);
                    if (ev.finishReason) finishReason = ev.finishReason;
                    if (ev.text) {
                      fullReply += ev.text;
                      lastTurnText += ev.text;
                      safeEnqueue(encodeSseEvent(encoder, { type: "delta", text: ev.text }));
                    }
                  }
                } catch (readErr) {
                  if (cancelled) throw readErr;
                  finishReason = "STREAM_INTERRUPTED";
                }
              }

              // Seamlessly continue inside the same SSE stream if MAX_TOKENS, premature EOF, or mid-stream drop occurred
              let contents = geminiMessages;
              for (
                let cont = 0;
                cont < MAX_CONTINUATIONS && !cancelled && !midStreamFiltered && shouldAutoContinue(finishReason);
                cont += 1
              ) {
                if (deadlineAt - Date.now() <= 3000) {
                  truncated = true;
                  break;
                }
                safeEnqueue(encodeSseEvent(encoder, { type: "status", stage: "continuing" }));
                contents = [
                  ...contents,
                  { role: "model", parts: [{ text: lastTurnText }] },
                  {
                    role: "user",
                    parts: [
                      {
                        text: "請由上一段最後一個字之後繼續，唔好重複或總結前文，直接接續原文並完成答案。"
                      }
                    ]
                  }
                ];
                detachExternal?.();
                detachExternal = null;
                const contOpened = await openContinuationStream(contents);
                if (!contOpened?.ok) {
                  contOpened?.detachExternal?.();
                  truncated = true;
                  break;
                }
                continuationsUsed += 1;
                finishReason = null;
                let contAdded = "";
                if (!contOpened.isSse) {
                  contOpened.detachExternal?.();
                  const contCandidate = contOpened.data?.candidates?.[0];
                  const contBlock = contOpened.data?.promptFeedback?.blockReason;
                  if (contBlock || BLOCKED_REASONS.has(contCandidate?.finishReason)) {
                    midStreamFiltered = true;
                    truncated = true;
                    break;
                  }
                  finishReason = contCandidate?.finishReason || null;
                  contAdded = getVisibleCandidateParts(contCandidate)
                    .map(part => part.text)
                    .join("");
                  if (contAdded) {
                    fullReply += contAdded;
                    lastTurnText = contAdded;
                    safeEnqueue(encodeSseEvent(encoder, { type: "delta", text: contAdded }));
                  } else {
                    truncated = true;
                    break;
                  }
                  continue;
                }
                if (!contOpened.response?.body) {
                  contOpened.detachExternal?.();
                  truncated = true;
                  break;
                }
                activeController = contOpened.controller;
                detachExternal = contOpened.detachExternal || null;
                activeIterator = iterateGeminiSseEvents(
                  contOpened.response.body,
                  contOpened.controller,
                  deadlineAt,
                  firstTokenTimeoutMs
                );
                try {
                  while (!cancelled) {
                    const next = await activeIterator.next();
                    if (next.done) break;
                    const ev = next.value;
                    if (ev.contentFiltered) {
                      midStreamFiltered = true;
                      truncated = true;
                      break;
                    }
                    if (ev.upstreamError) {
                      finishReason = "STREAM_INTERRUPTED";
                      break;
                    }
                    if (ev.sources?.length) collectSources(ev.sources);
                    if (ev.finishReason) finishReason = ev.finishReason;
                    if (ev.text) {
                      contAdded += ev.text;
                      fullReply += ev.text;
                      safeEnqueue(encodeSseEvent(encoder, { type: "delta", text: ev.text }));
                    }
                  }
                } catch (contErr) {
                  if (cancelled) throw contErr;
                  finishReason = "STREAM_INTERRUPTED";
                }
                if (!contAdded.trim()) {
                  truncated = true;
                  break;
                }
                lastTurnText = contAdded;
              }

              if (finishReason !== "STOP") truncated = true;
              if (!cancelled) {
                console.log(
                  JSON.stringify({
                    level: "info",
                    event: "chat_upstream_succeeded",
                    stream: true,
                    rescuePass: isRescuePass || undefined,
                    searchFallback: isSearchFallback || undefined,
                    webSearch: useWebSearch || undefined,
                    model,
                    thinkingEffort,
                    thinkingLevel,
                    finishReason: finishReason || null,
                    truncated: truncated || undefined,
                    continuations: continuationsUsed || undefined,
                    replyChars: fullReply.length,
                    colo: request.cf?.colo || null,
                    latencyMs: Date.now() - startedAt
                  })
                );
                if (collectedSources.length > 0) {
                  safeEnqueue(encodeSseEvent(encoder, { type: "sources", sources: collectedSources }));
                }
                safeEnqueue(
                  encodeSseEvent(encoder, {
                    type: "done",
                    model,
                    thinkingEffort,
                    thinkingLevel,
                    truncated,
                    ...(collectedSources.length > 0 ? { sources: collectedSources } : {})
                  })
                );
                safeClose();
              }
            } catch (error) {
              console.error(
                JSON.stringify({
                  level: "error",
                  event: "chat_stream_interrupted",
                  model,
                  thinkingEffort,
                  thinkingLevel,
                  colo: request.cf?.colo || null,
                  errorName: error?.name || null
                })
              );
              if (!cancelled) {
                if (fullReply.trim()) {
                  safeEnqueue(encodeSseEvent(encoder, { type: "done", model, thinkingEffort, thinkingLevel, truncated: true }));
                } else {
                  safeEnqueue(
                    encodeSseEvent(encoder, {
                      type: "error",
                      code: "upstream_error",
                      message: "Gemini 服務暫時中斷，請稍後再試。"
                    })
                  );
                }
                safeClose();
              }
            }
            return "handled";
          }
          return "continue";
        };

        const phase1Outcome = await runTargetPass(targetsToTry, {
          isRescuePass: false,
          useWebSearch: webSearch,
          isSearchFallback: false
        });
        if (phase1Outcome === "handled" || cancelled) return;

        const rescueTargets = EFFORT_RESCUE_CHAINS[thinkingEffort] || EFFORT_RESCUE_CHAINS.low;
        const phase1ModelSet = new Set(targetsToTry.map(t => t.model));
        const untriedRescueTargets = rescueTargets.filter(t => !phase1ModelSet.has(t.model));

        // Phase 2A: Google AI Studio Free Tier has separate/restricted Search Grounding quota (often 429 limit: 0).
        // If webSearch was enabled and Phase 1 failed with 429/503/emptyReply, immediately retry cleanly without search tools.
        if (
          webSearch &&
          (sawRateLimit || sawTransientUnavailable || sawEmptyReply) &&
          deadlineAt - Date.now() >= 4000
        ) {
          const searchFallbackTargets = [...targetsToTry, ...untriedRescueTargets];
          const searchFallbackOutcome = await runTargetPass(searchFallbackTargets, {
            isRescuePass: true,
            useWebSearch: false,
            isSearchFallback: true
          });
          if (searchFallbackOutcome === "handled" || cancelled) return;
        }

        // Phase 2B: When Phase 1 hit 429 (without webSearch), still try untried independent Free-Tier quota pools (e.g. gemini-3.6-flash).
        if (
          !webSearch &&
          sawRateLimit &&
          untriedRescueTargets.length > 0 &&
          deadlineAt - Date.now() >= 4000
        ) {
          const quotaRescueOutcome = await runTargetPass(untriedRescueTargets, {
            isRescuePass: true,
            useWebSearch: false,
            isSearchFallback: false
          });
          if (quotaRescueOutcome === "handled" || cancelled) return;
        }

        // Phase 2C: When transient 503/504 high-demand spikes or thought-only empty replies hit every Phase-1 model,
        // wait briefly to let the spike clear and try independent Free-Tier capacity pools & stepped-down thinking levels.
        if (
          !sawRateLimit &&
          (sawTransientUnavailable || sawEmptyReply) &&
          deadlineAt - Date.now() >= MIN_RESCUE_BUDGET_MS &&
          rescueTargets.length > 0
        ) {
          const rescueDelay = Math.min(TRANSIENT_SPIKE_RESCUE_DELAY_MS, Math.max(0, deadlineAt - Date.now() - 4000));
          if (rescueDelay > 0) {
            await waitAbortable(rescueDelay, streamAbort.signal);
          }
          if (cancelled) return;
          const phase2Outcome = await runTargetPass(rescueTargets, {
            isRescuePass: true,
            useWebSearch: false,
            isSearchFallback: false
          });
          if (phase2Outcome === "handled" || cancelled) return;
        }

        // All fallback & rescue models failed before producing visible tokens
        const terminal = buildTerminalFailureInfo(lastFailure, sawRateLimit);
        safeEnqueue(
          encodeSseEvent(encoder, {
            type: "error",
            code: terminal.code,
            ...(terminal.reason ? { reason: terminal.reason } : {}),
            message: terminal.message
          })
        );
        safeClose();
      } finally {
        stopKeepalive();
        detachExternal?.();
        detachExternal = null;
        if (!producedVisibleOutput) {
          await rollbackQuotaOnce();
        }
        onRelease?.();
      }
    },
    cancel() {
      cancelled = true;
      stopKeepalive();
      streamAbort.abort();
      activeController?.abort();
      activeIterator?.return?.().catch(() => {});
      detachExternal?.();
      detachExternal = null;
      if (!producedVisibleOutput) {
        void rollbackQuotaOnce();
      }
      onRelease?.();
    }
  });

  return new Response(sseStream, { status: 200, headers: createSseHeaders() });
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
  let prefetchedBodyPromise = null;
  const declaredLen = Number(request.headers.get("Content-Length") || 0);
  const canPrefetchSmallBody = declaredLen > 0 && declaredLen <= 64 * 1024 && Boolean(readSessionCookie(request));
  if (env?.ALLOW_UNAUTHENTICATED_CHAT !== "true") {
    if (!env?.DB) {
      return failResponse("storage_unavailable", "Cloudflare 帳戶資料庫尚未連接。", 503);
    }
    if (canPrefetchSmallBody) {
      prefetchedBodyPromise = readJsonBody(request, 64 * 1024).catch(error => ({ __parseError: error }));
    }
    sessionUser = await getSessionUser(request, env);
    if (!sessionUser) {
      if (prefetchedBodyPromise) void prefetchedBodyPromise.catch(() => {});
      return failResponse("not_signed_in", "請先登入後再開始對話。", 401);
    }
  }

  const rateLimitedResp = checkAiMultiLayerRateLimits(request, env, sessionUser, "chat");
  if (rateLimitedResp) return rateLimitedResp;

  let body;
  try {
    if (prefetchedBodyPromise) {
      const prefetched = await prefetchedBodyPromise;
      if (prefetched && prefetched.__parseError) throw prefetched.__parseError;
      body = prefetched;
    } else {
      body = await readJsonBody(request, MAX_CHAT_BODY_BYTES);
    }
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
  const attachmentTotals = { bytes: 0 };
  let hasAttachments = false;

  for (const message of body.messages) {
    if (!message || !["user", "assistant"].includes(message.role) || typeof message.content !== "string") {
      return failResponse("invalid_message", "對話內容格式無效。", 400);
    }
    const content = message.content.trim();
    const rawAttachments = message.attachments;
    if (rawAttachments !== undefined && rawAttachments !== null) {
      if (message.role !== "user" || !Array.isArray(rawAttachments)) {
        return failResponse("invalid_attachment", "只有用戶訊息可以附帶圖片或檔案。", 400);
      }
    }
    const builtAttachments = buildGeminiAttachmentParts(rawAttachments, attachmentTotals);
    if (!builtAttachments.ok) {
      return builtAttachments.response;
    }
    const attParts = builtAttachments.parts;
    if (attParts.length > 0) {
      hasAttachments = true;
    }

    if (!content && attParts.length === 0) {
      return failResponse("invalid_message_length", "每則訊息必須有文字或附件。", 400);
    }
    const maxChars = message.role === "user" ? MAX_USER_MESSAGE_CHARS : MAX_ASSISTANT_MESSAGE_CHARS;
    const charLength = countCodePoints(content, maxChars);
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

    const parts = [];
    if (content) {
      parts.push({ text: content });
    } else if (attParts.length > 0) {
      parts.push({ text: "請閱讀並分析附帶嘅圖片或檔案內容，直接回答重點。" });
    }
    if (attParts.length > 0) {
      parts.push(...attParts);
    }

    geminiMessages.push({
      role: message.role === "assistant" ? "model" : "user",
      parts
    });
  }

  // Ensure Gemini history starts with a user turn
  while (geminiMessages.length > 1 && geminiMessages[0].role !== "user") {
    geminiMessages.shift();
  }

  if (geminiMessages[geminiMessages.length - 1]?.role !== "user") {
    return failResponse("invalid_turn", "最後一則訊息必須係用戶問題。", 400);
  }

  let thinkingEffort = body.mode === "task" ? "high" : "low";
  const rawEffort =
    body.thinkingEffort !== undefined && body.thinkingEffort !== null && body.thinkingEffort !== ""
      ? body.thinkingEffort
      : body.effort;
  if (rawEffort !== undefined && rawEffort !== null && rawEffort !== "") {
    if (typeof rawEffort !== "string") {
      return failResponse("invalid_thinking_effort", "思考強度必須係 low、medium 或 high。", 400);
    }
    const normalizedEffort = rawEffort === "minimal" ? "low" : rawEffort;
    if (!VALID_THINKING_EFFORTS.has(normalizedEffort)) {
      return failResponse("invalid_thinking_effort", "思考強度必須係 low、medium 或 high。", 400);
    }
    thinkingEffort = normalizedEffort;
  }
  // Task mode is strictly locked to the strongest model tier (DOG Ultra / high)
  if (body.mode === "task") {
    thinkingEffort = "high";
  }

  const webSearch = body.webSearch === true;
  let customInstructions = "";
  if (body.customInstructions !== undefined && body.customInstructions !== null && body.customInstructions !== "") {
    if (typeof body.customInstructions !== "string") {
      return failResponse("invalid_custom_instructions", "個人化指示格式無效。", 400);
    }
    const trimmedInstructions = body.customInstructions.replace(/\x00/g, "").trim();
    if (countCodePoints(trimmedInstructions, MAX_CUSTOM_INSTRUCTIONS_CHARS) > MAX_CUSTOM_INSTRUCTIONS_CHARS) {
      return failResponse(
        "invalid_custom_instructions",
        `個人化指示唔可以超過 ${MAX_CUSTOM_INSTRUCTIONS_CHARS} 個字。`,
        400
      );
    }
    customInstructions = trimmedInstructions;
  }

  let replyLang = "zh-Hant";
  if (typeof body.replyLang === "string") {
    const allowed = ["zh-Hant", "zh-Hans", "en", "ja"];
    if (allowed.includes(body.replyLang)) replyLang = body.replyLang;
  }

    const wantsStream =
    body.stream === true || (request.headers.get("Accept") || "").toLowerCase().includes("text/event-stream");

  const latestUserMessage =
    geminiMessages[geminiMessages.length - 1].parts.find(part => typeof part?.text === "string")?.text || "";
  const easterEggReply = !hasAttachments ? matchEasterEggReply(latestUserMessage, geminiMessages) : null;
  if (easterEggReply) {
    if (wantsStream) {
      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        start(ctrl) {
          ctrl.enqueue(encodeSseEvent(encoder, { type: "delta", text: easterEggReply }));
          ctrl.enqueue(encodeSseEvent(encoder, { type: "done", model: "easter-egg", thinkingEffort, truncated: false }));
          ctrl.close();
        }
      });
      return new Response(stream, { status: 200, headers: createSseHeaders() });
    }
    return jsonResponse({ ok: true, reply: easterEggReply, thinkingEffort });
  }

  const apiKey = validateGeminiApiKey(env?.GEMINI_API_KEY);
  if (!apiKey) {
    return failResponse("service_not_configured", "AI 服務尚未設定好，請稍後再試。", 503);
  }

  let chatQuotaReservation = null;
  if (sessionUser?.id && env?.DB) {
    try {
      chatQuotaReservation = await reserveDailyChatQuota(env.DB, sessionUser, Date.now());
    } catch (error) {
      if (error instanceof AppError) {
        return failResponse(error.code, error.message, error.status, error.headers || {});
      }
      throw error;
    }
  }
  const rollbackChatQuota = async () => {
    if (!chatQuotaReservation || !env?.DB) return;
    const resToRollback = chatQuotaReservation;
    chatQuotaReservation = null;
    await rollbackDailyChatQuota(env.DB, resToRollback);
  };
  let recordedUpstreamPressure = false;
  const reportUpstreamPressure = async () => {
    if (recordedUpstreamPressure || !env?.DB) return;
    recordedUpstreamPressure = true;
    await recordUpstreamQuotaPressure(env.DB, Date.now());
  };

  const concShield = acquireAiConcurrencyShield(request, sessionUser);
  if (!concShield.ok) {
    await rollbackChatQuota();
    return concShield.response;
  }

  const startedAt = Date.now();
  const { budget: effortBudgetMs } = getEffortTimeouts(thinkingEffort, hasAttachments);
  const deadlineAt = startedAt + Math.min(TOTAL_CHAT_BUDGET_MS, effortBudgetMs);
  if (wantsStream) {
    try {
      return await handleStreamingChat(
        request,
        env,
        body.mode,
        thinkingEffort,
        geminiMessages,
        fetchImpl,
        deadlineAt,
        hasAttachments,
        { webSearch, customInstructions, replyLang, latestUserMessage, apiKey, onRelease: concShield.release, onRollbackQuota: rollbackChatQuota, onUpstreamPressure: reportUpstreamPressure }
      );
    } catch (streamInitError) {
      await rollbackChatQuota();
      concShield.release();
      throw streamInitError;
    }
  }

  try {
  const effectiveSystemInstruction = buildEffectiveSystemInstruction(body.mode, customInstructions, replyLang, latestUserMessage);
  const useHealthTrack = fetchImpl === fetch || env?.__FORCE_HEALTH_TRACK_FOR_TESTS === true;
  const bufferedTargets = getModelTargetsForRequest(thinkingEffort);
  const bufferedRescueTargets = EFFORT_RESCUE_CHAINS[thinkingEffort] || EFFORT_RESCUE_CHAINS.low;
  const bufferedPhase1Models = new Set(bufferedTargets.map(t => t.model));
  const bufferedUntriedRescue = bufferedRescueTargets.filter(t => !bufferedPhase1Models.has(t.model));
  let lastFailure = null;
  let sawRateLimit = false;

  const runBufferedPass = async (targets, { useWebSearch = webSearch, isSearchFallback = false } = {}) => {
    const orderedTargets = selectTargetsAvoidingRateLimit(targets, useHealthTrack);
    for (const { model, thinkingLevel, connectTimeoutMs } of orderedTargets) {
      const result = await requestCompleteReply(
        model,
        effectiveSystemInstruction,
        geminiMessages,
        apiKey,
        fetchImpl,
        deadlineAt,
        thinkingEffort,
        hasAttachments,
        thinkingLevel,
        connectTimeoutMs || null,
        { webSearch: useWebSearch }
      );

      if (result?.completeReply) {
        clearModelRateLimited(result.model || model, useHealthTrack);
        console.log(
          JSON.stringify({
            level: "info",
            event: "chat_upstream_succeeded",
            stream: false,
            searchFallback: isSearchFallback || undefined,
            model: result.model,
            thinkingEffort,
            thinkingLevel,
            webSearch: useWebSearch || undefined,
            colo: request.cf?.colo || null,
            latencyMs: Date.now() - startedAt
          })
        );
        return jsonResponse({
          ok: true,
          reply: result.completeReply,
          model: result.model,
          thinkingEffort,
          thinkingLevel,
          ...(result.sources?.length ? { sources: result.sources } : {}),
          ...(result.truncated ? { truncated: true } : {})
        });
      }

      if (result?.contentFiltered) {
        await rollbackChatQuota();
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
          stream: false,
          searchFallback: isSearchFallback || undefined,
          webSearch: useWebSearch || undefined,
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
      const immediate = classifyUpstreamFailure(result);
      if (immediate) return immediate;
      if (upstreamStatus === 429) {
        sawRateLimit = true;
        if (!useWebSearch) {
          markModelRateLimited(model, useHealthTrack);
          await reportUpstreamPressure();
        }
      }

      lastFailure = result || { model };
    }
    return null;
  };

  const pass1Resp = await runBufferedPass(bufferedTargets, { useWebSearch: webSearch, isSearchFallback: false });
  if (pass1Resp) return pass1Resp;

  if (webSearch && (sawRateLimit || lastFailure?.response?.status === 503) && deadlineAt - Date.now() >= 4000) {
    const fallbackResp = await runBufferedPass([...bufferedTargets, ...bufferedUntriedRescue], {
      useWebSearch: false,
      isSearchFallback: true
    });
    if (fallbackResp) return fallbackResp;
  } else if (!webSearch && sawRateLimit && bufferedUntriedRescue.length > 0 && deadlineAt - Date.now() >= 4000) {
    const quotaRescueResp = await runBufferedPass(bufferedUntriedRescue, {
      useWebSearch: false,
      isSearchFallback: false
    });
    if (quotaRescueResp) return quotaRescueResp;
  }

  const status = lastFailure?.response?.status;
  await rollbackChatQuota();
  if (status === 429) {
    return failResponse(
      "rate_limited",
      "AI 免費額度暫時已滿（每分鐘或每日上限），請稍候一分鐘或關閉「聯網搜尋」後再試。",
      429,
      {},
      { reason: "upstream_quota" }
    );
  }
  if (status === 503) {
    return failResponse("upstream_unavailable", "Gemini 服務暫時繁忙，請稍後再試。", 503);
  }
  if (status === 504 || lastFailure?.error?.name === "AbortError") {
    return failResponse("upstream_timeout", "AI 回覆等候太耐，請陣間再試吓。", 504);
  }
  if (sawRateLimit) {
    return failResponse(
      "rate_limited",
      "AI 免費額度暫時已滿（每分鐘或每日上限），請稍候一分鐘或關閉「聯網搜尋」後再試。",
      429,
      {},
      { reason: "upstream_quota" }
    );
  }
  if (lastFailure?.emptyReply) {
    return failResponse("empty_reply", "Gemini 暫時未有回覆，請稍後再試。", 502);
  }
  if (lastFailure?.incompleteReply) {
    return failResponse("incomplete_reply", "AI 回覆未能完整生成，請稍後再試。", 502);
  }
  return failResponse("upstream_error", "Gemini 服務暫時出錯，請稍後再試。", 502);
  } finally {
    concShield.release();
  }
}

const TRANSCRIBE_LANGUAGE_HINTS = {
  "zh-Hant": "香港廣東話、繁體中文或中英夾雜",
  "zh-Hans": "简体中文、普通话或中英夹杂",
  en: "English (or mixed language as spoken)",
  ja: "日本語（または話された言語そのまま）"
};

export async function handleTranscribeRequest(request, env, fetchImpl = fetch) {
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        ...SECURITY_HEADERS,
        Allow: "POST, OPTIONS",
        "Cache-Control": "no-store"
      }
    });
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
      return failResponse("not_signed_in", "請先登入後再使用語音轉文字。", 401);
    }
  }

  const rateLimitedResp = checkAiMultiLayerRateLimits(request, env, sessionUser, "transcribe");
  if (rateLimitedResp) return rateLimitedResp;

  let body;
  try {
    body = await readJsonBody(request, MAX_TRANSCRIBE_BODY_BYTES);
  } catch (error) {
    if (error instanceof AppError) {
      return failResponse(error.code, error.message, error.status);
    }
    return failResponse("invalid_json", "請求格式無效，請重新送出。", 400);
  }

  const mimeType = normalizeAttachmentMimeType(body.mimeType);
  if (!ALLOWED_AUDIO_MIME_TYPES.has(mimeType)) {
    return failResponse("unsupported_audio_type", "暫不支援呢種錄音格式。", 400);
  }
  const parsedAudio = parseStrictBase64(body.data);
  if (!parsedAudio) {
    return failResponse("invalid_audio", "錄音資料無效，請重新錄製。", 400);
  }
  if (parsedAudio.bytes > MAX_ATTACHMENT_BYTES) {
    return failResponse("audio_too_large", "錄音檔案太大（上限 4 MB），請縮短錄音時間再試。", 413);
  }

  const apiKey = validateGeminiApiKey(env?.GEMINI_API_KEY);
  if (!apiKey) {
    return failResponse("service_not_configured", "AI 語音服務尚未設定好，請稍後再試。", 503);
  }

  const concShield = acquireAiConcurrencyShield(request, sessionUser);
  if (!concShield.ok) return concShield.response;

  try {
  const rawLang = typeof body.language === "string" ? body.language : "";
  const langHint = Object.hasOwn(TRANSCRIBE_LANGUAGE_HINTS, rawLang)
    ? TRANSCRIBE_LANGUAGE_HINTS[rawLang]
    : TRANSCRIBE_LANGUAGE_HINTS["zh-Hant"];

  const promptText =
    `請將附帶語音準確轉寫成文字（用戶偏好語言參考：${langHint}）。` +
    "請完全保留說話者實際講出嘅語言同中英夾雜用字，加上自然標點；只輸出純轉寫文字，唔好加任何解釋、標題、引號或程式碼框。如果錄音入面冇清晰人聲，請直接輸出空白。";

  const deadlineAt = Date.now() + 30000;
  const useHealthTrack = fetchImpl === fetch || env?.__FORCE_HEALTH_TRACK_FOR_TESTS === true;
  let lastFailure = null;
  let sawRateLimit = false;

  const orderedTranscribeModels = selectTargetsAvoidingRateLimit(
    TRANSCRIBE_MODELS.map(model => ({ model })),
    useHealthTrack
  ).map(t => t.model);

  for (const model of orderedTranscribeModels) {
    const config = buildGenerationConfig(model, "low");
    config.temperature = 0.1;
    config.maxOutputTokens = 2048;

    const payload = JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [
            { text: promptText },
            {
              inlineData: {
                mimeType,
                data: parsedAudio.cleaned
              }
            }
          ]
        }
      ],
      generationConfig: config
    });

    const result = await requestModel(model, payload, apiKey, fetchImpl, deadlineAt, 16000);
    if (result?.response?.ok && result.data) {
      const blockReason = result.data?.promptFeedback?.blockReason;
      const candidate = result.data?.candidates?.[0];
      if (blockReason || BLOCKED_REASONS.has(candidate?.finishReason)) {
        return failResponse("content_filtered", "語音內容未能轉寫，請再試一次。", 400);
      }
      const text = getVisibleCandidateParts(candidate)
        .map(part => part.text)
        .join("")
        .trim();
      clearModelRateLimited(model, useHealthTrack);
      return jsonResponse({ ok: true, text, model });
    }

    const upstreamStatus = result?.response?.status;
    console.error(
      JSON.stringify({
        level: "error",
        event: "transcribe_upstream_attempt_failed",
        model,
        colo: request.cf?.colo || null,
        status: upstreamStatus || null,
        upstreamErrorStatus: result?.upstreamError?.status || null,
        upstreamErrorMessage: result?.upstreamError?.message || null,
        errorName: result?.error?.name || null
      })
    );
    const immediate = classifyUpstreamFailure(result);
    if (immediate) return immediate;
    if (upstreamStatus === 429) {
      sawRateLimit = true;
      markModelRateLimited(model, useHealthTrack);
      await reportUpstreamPressure();
    }
    lastFailure = result || { model };
  }

  if (lastFailure?.response?.status === 429 || sawRateLimit) {
    return failResponse(
      "rate_limited",
      "AI 免費額度暫時已滿（每分鐘或每日上限），請稍候一分鐘再試。",
      429,
      {},
      { reason: "upstream_quota" }
    );
  }
  if (lastFailure?.error?.name === "AbortError" || lastFailure?.response?.status === 504) {
    return failResponse("upstream_timeout", "語音轉文字等候太耐，請再試一次。", 504);
  }
  return failResponse("upstream_error", "語音轉文字暫時失敗，請再試一次。", 502);
  } finally {
    concShield.release();
  }
}
