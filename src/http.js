export const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin"
};

export const PAGE_CSP =
  "default-src 'self'; " +
  "script-src 'self' 'unsafe-inline'; " +
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
  "font-src 'self' https://fonts.gstatic.com data:; " +
  "img-src 'self' data: blob:; " +
  "connect-src 'self'; " +
  "frame-ancestors 'none'; " +
  "base-uri 'self'";

export class AppError extends Error {
  constructor(code, message, status = 400) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = status;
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

export function failResponse(code, message, status = 400, extraHeaders = {}) {
  return jsonResponse({ ok: false, error: { code, message } }, status, extraHeaders);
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

export async function readJsonBody(request, maxBytes = 512 * 1024) {
  const contentType = request.headers.get("Content-Type") || "";
  if (!contentType.toLowerCase().startsWith("application/json")) {
    throw new AppError("unsupported_media_type", "請使用 JSON 格式送出請求。", 415);
  }

  const declaredLength = Number(request.headers.get("Content-Length") || 0);
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
    throw new AppError("request_too_large", "請求內容太長，請縮短內容再試。", 413);
  }

  let raw;
  try {
    raw = await request.text();
  } catch {
    throw new AppError("invalid_json", "請求格式無效，請重新送出。", 400);
  }

  if (new TextEncoder().encode(raw).byteLength > maxBytes) {
    throw new AppError("request_too_large", "請求內容太長，請縮短內容再試。", 413);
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

export function getClientIp(request) {
  return (
    request.headers.get("CF-Connecting-IP") ||
    request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ||
    "local"
  );
}
