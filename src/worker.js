import { PAGE_CSP, SECURITY_HEADERS, failResponse, getClientIp, htmlResponse, redactSecrets } from "./http.js";
import { getSessionUser, toPublicUser } from "./db.js";
import { checkIpSecurityBlock, getSecurityPolicy, inspectEdgeWafRequest, recordWafViolation } from "./security.js";
import { handleChatRequest, handleTranscribeRequest } from "./chat.js";
import { handleImageRequest, handleServeImageAsset } from "./image.js";
import { handleApiRequest } from "./api.js";
import { renderAdminPage } from "./admin-page.js";

// Replaced automatically by scripts/build.mjs when producing dist/quick-edit-worker.js
const EMBEDDED_APP_JS = null;
const EMBEDDED_MANIFEST_JSON = null;
const EMBEDDED_SW_JS = null;

function withSecurityHeaders(response, { isHtml = false } = {}) {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    headers.set(key, value);
  }
  if (isHtml) {
    headers.set("Content-Security-Policy", PAGE_CSP);
    headers.set("Cache-Control", "no-store");
    headers.delete("Content-Length");
    headers.delete("Content-Encoding");
    headers.delete("ETag");
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

function redirectWithSecurityHeaders(targetUrl, status) {
  return new Response(null, {
    status,
    headers: {
      ...SECURITY_HEADERS,
      Location: String(targetUrl),
      "Cache-Control": "no-store"
    }
  });
}

function escapeHtmlText(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function serializeBootJson(value) {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/'/g, "\\u0027")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

function hydrateWorkspaceBootHtml(html, initialUser) {
  if (!initialUser || typeof initialUser.username !== "string" || !initialUser.id) {
    return html;
  }
  const safeName = escapeHtmlText(initialUser.username);
  const safeInitial = escapeHtmlText(initialUser.username.slice(0, 1).toUpperCase());
  const bootClasses = "chatdog-ui-open chatdog-boot-workspace";

  let out = html.replace(/<html\b([^>]*)>/i, (_match, attrs) => {
    if (/\bclass=(["'])(.*?)\1/i.test(attrs)) {
      const updatedAttrs = attrs.replace(
        /\bclass=(["'])(.*?)\1/i,
        (_m, q, existing) => `class=${q}${existing ? `${existing} ` : ""}${bootClasses}${q}`
      );
      return `<html${updatedAttrs}>`;
    }
    return `<html class="${bootClasses}"${attrs}>`;
  });

  out = out
    .replace(/(<section\b[^>]*\bid=["']account-workspace["'][^>]*?)\s+hidden(?=[\s>])/i, "$1")
    .replace(/(<span\b[^>]*\bid=["']account-avatar["'][^>]*>)[^<]*(<\/span>)/i, (_m, open, close) => `${open}${safeInitial}${close}`)
    .replace(/(<b\b[^>]*\bid=["']account-user-label["'][^>]*>)[^<]*(<\/b>)/i, (_m, open, close) => `${open}${safeName}${close}`)
    .replace(/(<span\b[^>]*\bid=["']account-avatar-top["'][^>]*>)[^<]*(<\/span>)/i, (_m, open, close) => `${open}${safeInitial}${close}`)
    .replace(/(<span\b[^>]*\bid=["']account-greeting["'][^>]*>)[^<]*(<\/span>)/i, (_m, open, close) => `${open}${safeName}${close}`);

  const bootScript = `<script id="chatdog-boot-user" type="application/json">${serializeBootJson(initialUser)}</script>`;
  if (/<\/body>/i.test(out)) {
    out = out.replace(/<\/body>/i, () => `${bootScript}</body>`);
  }
  return out;
}

function getPublicTurnstileSitekey(env) {
  const sitekey = typeof env?.TURNSTILE_SITEKEY === "string" ? env.TURNSTILE_SITEKEY.trim() : "";
  const secret = typeof env?.TURNSTILE_SECRET === "string" ? env.TURNSTILE_SECRET.trim() : "";
  if (!sitekey || !secret || /[\s\x00-\x1f\x7f"'<>]/.test(sitekey)) {
    return "";
  }
  return sitekey;
}

function upgradeHtmlDocument(rawHtml, { baseHref = null, initialUser = null, turnstileSitekey = "" } = {}) {
  let html = rawHtml;
  const isV2 = html.includes('data-chatdog-version="2"');

  if (!isV2) {
    // Cleanly strip legacy localStorage-only inline script so there are zero dual-listener conflicts
    html = html.replace(
      /<script>\s*\(\(\)\s*=>\s*\{\s*const ACCOUNT_KEY="chatdog\.full\.admin\.v1"[\s\S]*?<\/script>/i,
      ""
    );
    // Fix minor CSS bugs present in legacy static HTML
    html = html
      .replaceAll("color:var(--green)", "color:var(--lime)")
      .replaceAll(".account-account-note", ".account-note")
      .replaceAll("12 characters or more", "8 characters or more")
      .replace(/\bminlength=(["'])12\1/gi, (_m, q) => `minlength=${q}8${q}`);
    if (!html.includes("/api/chatdog-cloud.js") && !/src=["']\/app\.js(?:\?|["'])/.test(html)) {
      html = html.replace(/<\/body>/i, '<script src="/api/chatdog-cloud.js" defer></script></body>');
    }
  } else if (initialUser) {
    html = hydrateWorkspaceBootHtml(html, initialUser);
  } else if (!/data-chatdog-ssr-auth=/i.test(html)) {
    html = html.replace(/<html\b/i, '<html data-chatdog-ssr-auth="0"');
  }

  if (turnstileSitekey && !/name=["']chatdog-turnstile-sitekey["']/i.test(html) && /<\/head>/i.test(html)) {
    const metaTag = `<meta name="chatdog-turnstile-sitekey" content="${escapeHtmlText(turnstileSitekey)}">`;
    html = html.replace(/<\/head>/i, () => `${metaTag}</head>`);
  }

  if (baseHref && !/<base\b/i.test(html)) {
    html = html.replace(/<head([^>]*)>/i, `<head$1><base href="${baseHref}">`);
  }

  return html;
}

async function serveAppClientJs(request, env, url) {
  const isHead = request.method === "HEAD";
  const isLocalHost = url.hostname === "127.0.0.1" || url.hostname === "localhost";
  const isVersionedApp = url.pathname === "/app.js" && Boolean(url.searchParams.get("v")) && !isLocalHost;
  const cacheControl = isVersionedApp
    ? "public, max-age=31536000, immutable"
    : "public, max-age=0, must-revalidate";

  if (typeof EMBEDDED_APP_JS === "string" && EMBEDDED_APP_JS.length > 0) {
    const etag = `W/"app-${EMBEDDED_APP_JS.length}"`;
    if (request.headers.get("If-None-Match") === etag) {
      return new Response(null, {
        status: 304,
        headers: {
          ...SECURITY_HEADERS,
          ETag: etag,
          "Cache-Control": cacheControl
        }
      });
    }
    return new Response(isHead ? null : EMBEDDED_APP_JS, {
      status: 200,
      headers: {
        ...SECURITY_HEADERS,
        "Content-Type": "application/javascript; charset=utf-8",
        "Cache-Control": cacheControl,
        ETag: etag
      }
    });
  }

  if (env?.ASSETS) {
    const assetUrl = new URL("/app.js", request.url);
    const asset = await env.ASSETS.fetch(new Request(assetUrl, { method: "GET" }));
    const contentType = asset.headers.get("content-type") || "";
    if (asset.ok && contentType.includes("javascript")) {
      const headers = new Headers(asset.headers);
      for (const [k, v] of Object.entries(SECURITY_HEADERS)) headers.set(k, v);
      headers.set("Cache-Control", cacheControl);
      const etag = headers.get("ETag") || (headers.get("Content-Length") ? `W/"app-${headers.get("Content-Length")}"` : "");
      if (etag) {
        headers.set("ETag", etag);
        if (request.headers.get("If-None-Match") === etag) {
          asset.body?.cancel?.().catch(() => {});
          return new Response(null, { status: 304, headers });
        }
      }
      if (isHead) {
        asset.body?.cancel?.().catch(() => {});
        return new Response(null, { status: 200, headers });
      }
      return new Response(asset.body, { status: 200, headers });
    }
    asset.body?.cancel?.().catch(() => {});
  }

  return failResponse("not_found", "找不到前端應用程式檔案。", 404);
}

async function servePwaAsset(request, env, kind) {
  const isHead = request.method === "HEAD";
  const isManifest = kind === "manifest";
  const embedded = isManifest ? EMBEDDED_MANIFEST_JSON : EMBEDDED_SW_JS;
  const contentType = isManifest
    ? "application/manifest+json; charset=utf-8"
    : "application/javascript; charset=utf-8";
  const extraHeaders = isManifest
    ? { "Cache-Control": "public, max-age=3600" }
    : { "Cache-Control": "no-cache", "Service-Worker-Allowed": "/" };

  if (typeof embedded === "string" && embedded.length > 0) {
    return new Response(isHead ? null : embedded, {
      status: 200,
      headers: {
        ...SECURITY_HEADERS,
        "Content-Type": contentType,
        ...extraHeaders
      }
    });
  }

  if (env?.ASSETS) {
    const assetPath = isManifest ? "/manifest.webmanifest" : "/sw.js";
    const assetUrl = new URL(assetPath, request.url);
    const asset = await env.ASSETS.fetch(new Request(assetUrl, { method: "GET" }));
    if (asset.ok) {
      const headers = new Headers(asset.headers);
      for (const [k, v] of Object.entries(SECURITY_HEADERS)) headers.set(k, v);
      headers.set("Content-Type", contentType);
      for (const [k, v] of Object.entries(extraHeaders)) headers.set(k, v);
      if (isHead) {
        asset.body?.cancel?.().catch(() => {});
        return new Response(null, { status: 200, headers });
      }
      return new Response(asset.body, { status: 200, headers });
    }
    asset.body?.cancel?.().catch(() => {});
  }

  return failResponse("not_found", "找不到請求的資源。", 404);
}

async function serveHtmlAsset(request, env, assetPath, { baseHref = null, ipBlockPromise = null } = {}) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return failResponse("method_not_allowed", "只接受 GET 或 HEAD 請求。", 405, { Allow: "GET, HEAD" });
  }
  if (!env?.ASSETS) {
    if (ipBlockPromise) {
      const ipBlock = await ipBlockPromise;
      if (ipBlock?.blocked) {
        return failResponse(
          "security_blocked",
          "偵測到可疑攻擊行為，此來源 IP 已被企業安全防火牆暫時封鎖。",
          403,
          { "Retry-After": String(ipBlock.retryAfterSeconds) }
        );
      }
    }
    return failResponse("assets_unavailable", "靜態資源尚未連接。", 503);
  }
  const assetUrl = new URL(request.url);
  // Cloudflare Static Assets (auto-trailing-slash) 307-redirects /index.html -> /,
  // so always fetch "/" to avoid redirect loops.
  assetUrl.pathname = assetPath === "/index.html" ? "/" : assetPath;
  // Run IP firewall lookup, static asset fetch, and session lookup concurrently to cut edge TTFB!
  const [ipBlock, asset, sessionUser] = await Promise.all([
    ipBlockPromise || Promise.resolve({ blocked: false }),
    env.ASSETS.fetch(new Request(assetUrl, { method: "GET" })),
    request.method === "GET" ? getSessionUser(request, env).catch(() => null) : Promise.resolve(null)
  ]);
  if (ipBlock?.blocked) {
    asset?.body?.cancel?.().catch(() => {});
    return failResponse(
      "security_blocked",
      "偵測到可疑攻擊行為，此來源 IP 已被企業安全防火牆暫時封鎖。",
      403,
      { "Retry-After": String(ipBlock.retryAfterSeconds) }
    );
  }
  const contentType = asset.headers.get("content-type") || "";
  if (asset.ok && contentType.includes("text/html")) {
    if (request.method === "HEAD") {
      asset.body?.cancel?.().catch(() => {});
      const resp = htmlResponse("", asset.status);
      return new Response(null, { status: resp.status, headers: resp.headers });
    }
    const initialUser = sessionUser ? toPublicUser(sessionUser) : null;
    const upgraded = upgradeHtmlDocument(await asset.text(), {
      baseHref,
      initialUser,
      turnstileSitekey: getPublicTurnstileSitekey(env)
    });
    return htmlResponse(upgraded, asset.status);
  }
  const out = withSecurityHeaders(asset, { isHtml: contentType.includes("text/html") });
  if (request.method === "HEAD") {
    out.body?.cancel?.().catch(() => {});
    return new Response(null, { status: out.status, headers: out.headers });
  }
  return out;
}

export async function handleFetch(request, env, fetchImpl = fetch, ctx = null) {
  const url = new URL(request.url);
  const { pathname } = url;
  const clientIp = getClientIp(request);

  try {
    // 0. Enterprise Zero-Trust Edge WAF, D1 IP Ban & Lockdown Gatekeeper
    const wafResult = inspectEdgeWafRequest(request, url);
    if (wafResult.blocked) {
      const policy = env?.DB ? await getSecurityPolicy(env.DB).catch(() => ({ defenseLevel: "normal" })) : { defenseLevel: "normal" };
      if (env?.DB) {
        await recordWafViolation(env.DB, {
          ip: clientIp,
          path: pathname,
          eventType: wafResult.eventType,
          severity: wafResult.severity,
          detail: wafResult.detail,
          defenseLevel: policy.defenseLevel
        });
      }
      const extraHeaders =
        wafResult.status === 405 ? { Allow: "GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS" } : {};
      return failResponse(wafResult.code, wafResult.message, wafResult.status, extraHeaders);
    }

    // 0b. Fast-path static JS & PWA assets (WAF-inspected above, zero D1 latency)
    if (
      (pathname === "/api/chatdog-cloud.js" || pathname === "/app.js") &&
      (request.method === "GET" || request.method === "HEAD")
    ) {
      return serveAppClientJs(request, env, url);
    }
    if (pathname === "/manifest.webmanifest" && (request.method === "GET" || request.method === "HEAD")) {
      return servePwaAsset(request, env, "manifest");
    }
    if (pathname === "/sw.js" && (request.method === "GET" || request.method === "HEAD")) {
      return servePwaAsset(request, env, "sw");
    }

    // 0c. Root HTML / SPA / /api/app/* fast parallel path (concurrent IP check + ASSETS + session)
    const ipBlockPromise = env?.DB ? checkIpSecurityBlock(env.DB, clientIp) : null;
    if (request.method === "GET" || request.method === "HEAD") {
      if (pathname === "/api/app") {
        if (ipBlockPromise) {
          const ipBlock = await ipBlockPromise;
          if (ipBlock.blocked) {
            return failResponse(
              "security_blocked",
              "偵測到可疑攻擊行為，此來源 IP 已被企業安全防火牆暫時封鎖。",
              403,
              { "Retry-After": String(ipBlock.retryAfterSeconds) }
            );
          }
        }
        return redirectWithSecurityHeaders(new URL("/api/app/", request.url), 301);
      }
      if (pathname.startsWith("/api/app/")) {
        const subPath = pathname.slice("/api/app".length) || "/";
        const isHtmlRoute = subPath === "/" || subPath === "/index.html" || !/\.[a-z0-9]{1,12}$/i.test(subPath);
        return serveHtmlAsset(request, env, subPath, {
          baseHref: isHtmlRoute ? "/api/app/" : null,
          ipBlockPromise
        });
      }
      const isAppOrAdminPath =
        pathname === "/api" ||
        pathname.startsWith("/api/") ||
        pathname === "/admin" ||
        pathname.startsWith("/admin/");
      if (pathname === "/" || pathname === "/index.html" || (!isAppOrAdminPath && !/\.[a-z0-9]{1,12}$/i.test(pathname))) {
        return serveHtmlAsset(request, env, "/", { ipBlockPromise });
      }
    }

    if (env?.DB) {
      const ipBlock = ipBlockPromise ? await ipBlockPromise : await checkIpSecurityBlock(env.DB, clientIp);
      if (ipBlock.blocked) {
        return failResponse(
          "security_blocked",
          "偵測到可疑攻擊行為，此來源 IP 已被企業安全防火牆暫時封鎖。",
          403,
          { "Retry-After": String(ipBlock.retryAfterSeconds) }
        );
      }
      const needsPolicyCheck =
        pathname === "/api/chat" ||
        pathname === "/api/images" ||
        pathname.startsWith("/api/images/") ||
        pathname === "/api/transcribe" ||
        pathname === "/api/conversations" ||
        pathname.startsWith("/api/conversations/") ||
        pathname === "/api/auth/register" ||
        pathname === "/api/auth/reset-requests" ||
        pathname === "/api/auth/reset-password";
      if (needsPolicyCheck) {
        const policy = await getSecurityPolicy(env.DB).catch(() => ({ defenseLevel: "normal" }));
        if (policy.defenseLevel === "lockdown") {
          return failResponse(
            "service_lockdown",
            "系統正處於管理員緊急安全鎖定模式，暫停一般操作，請稍後再試。",
            503
          );
        }
      }
    }

    // 1. Admin portal (/admin, /admin/, /api/admin)
    if (pathname === "/api/admin" || pathname === "/admin" || pathname === "/admin/") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return failResponse("method_not_allowed", "只接受 GET 或 HEAD 請求。", 405, { Allow: "GET, HEAD" });
      }
      const user = await getSessionUser(request, env);
      if (!user) {
        const loginTarget = pathname.startsWith("/api/") ? "/api/app/#account" : "/#account";
        return redirectWithSecurityHeaders(new URL(loginTarget, request.url), 302);
      }
      if (user.role !== "admin") {
        return new Response(request.method === "HEAD" ? null : "只有管理員可以使用後台。", {
          status: 403,
          headers: {
            ...SECURITY_HEADERS,
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "no-store"
          }
        });
      }
      const isFragment = url.searchParams.get("fragment") === "1";
      const page = renderAdminPage(pathname.startsWith("/api/") ? "/api/app/" : "/", { fragment: isFragment });
      return request.method === "HEAD"
        ? new Response(null, { status: page.status, headers: page.headers })
        : page;
    }

    // 2. Backwards-compatible non-GET /api/app/* fallback
    if (pathname === "/api/app" || pathname === "/api/app/" || pathname.startsWith("/api/app/")) {
      return failResponse("method_not_allowed", "只接受 GET 或 HEAD 請求。", 405, { Allow: "GET, HEAD" });
    }

    // 4. AI Chat, Image Generation & Voice Transcription endpoints
    if (pathname === "/api/chat") {
      return handleChatRequest(request, env, fetchImpl, ctx);
    }
    if (pathname === "/api/images") {
      return handleImageRequest(request, env, fetchImpl, ctx);
    }
    if (pathname.startsWith("/api/images/")) {
      const rawSeg = pathname.slice("/api/images/".length);
      let decodedSeg = "";
      try {
        decodedSeg = decodeURIComponent(rawSeg);
      } catch {
        return failResponse("not_found", "找不到呢張圖片。", 404);
      }
      return handleServeImageAsset(request, env, decodedSeg);
    }
    if (pathname === "/api/transcribe") {
      return handleTranscribeRequest(request, env, fetchImpl, ctx);
    }

    // 5. Cloud Auth, Conversations & Admin JSON API
    if (
      pathname.startsWith("/api/auth/") ||
      pathname === "/api/conversations" ||
      pathname.startsWith("/api/conversations/") ||
      pathname.startsWith("/api/admin/")
    ) {
      return handleApiRequest(request, env, ctx, fetchImpl);
    }

    // 6. Unknown /api/* path
    if (pathname === "/api" || pathname === "/api/" || pathname.startsWith("/api/")) {
      return failResponse("not_found", "找不到呢個 API 路徑。", 404);
    }

    // 7. Static Assets fallback (non-GET/HEAD handled below too)
    if (env?.ASSETS) {
      const asset = await env.ASSETS.fetch(request);
      return withSecurityHeaders(asset, {
        isHtml: (asset.headers.get("content-type") || "").includes("text/html")
      });
    }

    return failResponse("not_found", "找不到請求的資源。", 404);
  } catch (error) {
    const safeError = redactSecrets(error instanceof Error ? error.message : String(error), [
      env?.GEMINI_API_KEY,
      env?.CHATDOG_ADMIN_PASSWORD,
      env?.TURNSTILE_SECRET,
      env?.CHATDOG_UPGRADE_SECRET
    ]);
    console.error(
      JSON.stringify({
        level: "error",
        event: "worker_unhandled_error",
        method: request.method,
        path: pathname,
        error: safeError
      })
    );
    if (pathname.startsWith("/api/")) {
      return failResponse("server_error", "Cloudflare 暫時未能處理，請稍後再試。", 500);
    }
    return new Response("服務暫時忙碌，請稍後再試。", {
      status: 503,
      headers: {
        ...SECURITY_HEADERS,
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store"
      }
    });
  }
}

export default {
  fetch(request, env, ctx) {
    return handleFetch(request, env, fetch, ctx);
  }
};
