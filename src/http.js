export const TEXT_ENCODER = new TextEncoder();

export const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), geolocation=(), payment=(), usb=(), microphone=(self)",
  "Cross-Origin-Opener-Policy": "same-origin"
};

export const PAGE_CSP =
  "default-src 'self'; " +
  "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com; " +
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
  "font-src 'self' https://fonts.gstatic.com data:; " +
  "img-src 'self' data: blob:; " +
  "media-src 'self' blob:; " +
  "connect-src 'self'; " +
  "frame-src https://challenges.cloudflare.com; " +
  "manifest-src 'self'; " +
  "worker-src 'self'; " +
  "form-action 'self'; " +
  "frame-ancestors 'none'; " +
  "base-uri 'self'";

export class AppError extends Error {
  constructor(code, message, status = 400, headers = null) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = status;
    this.headers = headers;
  }
}

export function jsonResponse(data, status = 200, extraHeaders = {}) {
  const headers = new Headers(SECURITY_HEADERS);
  headers.set("Content-Type", "application/json; charset=utf-8");
  headers.set("Cache-Control", "no-store");
  for (const [key, value] of Object.entries(extraHeaders)) {
    if (value !== undefined && value !== null) {
      headers.set(key, value);
    }
  }
  return new Response(JSON.stringify(data), { status, headers });
}

export function failResponse(code, message, status = 400, extraHeaders = {}, extraError = null) {
  const errorPayload = extraError && typeof extraError === "object"
    ? { code, message, ...extraError }
    : { code, message };
  return jsonResponse({ ok: false, error: errorPayload }, status, extraHeaders);
}

export function htmlResponse(html, status = 200, extraHeaders = {}) {
  const headers = new Headers(SECURITY_HEADERS);
  headers.set("Content-Type", "text/html; charset=utf-8");
  headers.set("Cache-Control", "no-store");
  headers.set("Content-Security-Policy", PAGE_CSP);
  for (const [key, value] of Object.entries(extraHeaders)) {
    if (value !== undefined && value !== null) {
      headers.set(key, value);
    }
  }
  return new Response(html, { status, headers });
}

export function isSameOriginRequest(request, { requireOrigin = false } = {}) {
  const expectedOrigin = new URL(request.url).origin;
  const origin = request.headers.get("Origin");
  const fetchSite = request.headers.get("Sec-Fetch-Site");

  if (requireOrigin) {
    if (origin !== expectedOrigin) return false;
    if (fetchSite && fetchSite !== "same-origin") return false;
    return true;
  }

  if (origin && origin !== expectedOrigin) return false;
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") return false;
  return true;
}

export function decodePathSegment(raw) {
  try {
    return decodeURIComponent(raw).trim();
  } catch {
    throw new AppError("invalid_request", "請求路徑參數無效。", 400);
  }
}

export async function readJsonBody(request, maxBytes = 512 * 1024) {
  const mediaType = (request.headers.get("Content-Type") || "").split(";")[0].trim().toLowerCase();
  if (mediaType !== "application/json") {
    throw new AppError("unsupported_media_type", "請使用 JSON 格式送出請求。", 415);
  }

  const declaredLength = Number(request.headers.get("Content-Length") || 0);
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
    throw new AppError("request_too_large", "請求內容太長，請縮短內容再試。", 413);
  }

  let raw = "";
  if (request.body && typeof request.body.getReader === "function") {
    const reader = request.body.getReader();
    const decoder = new TextDecoder();
    let totalBytes = 0;
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        if (value) {
          totalBytes += value.byteLength;
          if (totalBytes > maxBytes) {
            await reader.cancel().catch(() => {});
            throw new AppError("request_too_large", "請求內容太長，請縮短內容再試。", 413);
          }
          raw += decoder.decode(value, { stream: true });
        }
      }
      raw += decoder.decode();
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError("invalid_json", "請求格式無效，請重新送出。", 400);
    }
  } else {
    try {
      raw = await request.text();
    } catch {
      throw new AppError("invalid_json", "請求格式無效，請重新送出。", 400);
    }
    if (TEXT_ENCODER.encode(raw).byteLength > maxBytes) {
      throw new AppError("request_too_large", "請求內容太長，請縮短內容再試。", 413);
    }
  }

  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new AppError("invalid_json", "請求格式無效，請重新送出。", 400);
    }
    return parsed;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError("invalid_json", "請求格式無效，請重新送出。", 400);
  }
}

export function redactSecrets(input, extraSecrets = []) {
  if (input === null || input === undefined) return null;
  let text = String(input);
  if (!text) return "";
  if (Array.isArray(extraSecrets)) {
    for (const secret of extraSecrets) {
      if (typeof secret === "string" && secret.length >= 8) {
        text = text.replaceAll(secret, "[REDACTED_SECRET]");
      }
    }
  }
  return text
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, "[REDACTED_KEY]")
    .replace(/([?&](?:key|api_key|apikey|token|secret)=)[^&#\s"'<>]+/gi, "$1[REDACTED_KEY]")
    .replace(/(x-goog-api-key\s*[:=]\s*)[^\s"',;]+/gi, "$1[REDACTED_KEY]")
    .replace(/(Bearer\s+)[A-Za-z0-9._~+/=-]{12,}/gi, "$1[REDACTED_TOKEN]");
}

export function getClientIp(request) {
  const cfIp = request.headers.get("CF-Connecting-IP");
  if (cfIp && cfIp.trim()) return cfIp.trim().slice(0, 64);
  const xff = request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim();
  return xff ? xff.slice(0, 64) : "local";
}
