import { PAGE_CSP, SECURITY_HEADERS, failResponse, htmlResponse } from "./http.js";
import { getSessionUser } from "./db.js";
import { handleChatRequest } from "./chat.js";
import { handleApiRequest } from "./api.js";
import { renderAdminPage } from "./pages.js";

// Replaced automatically by scripts/build.mjs when producing dist/quick-edit-worker.js
const EMBEDDED_APP_JS = null;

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

function upgradeHtmlDocument(rawHtml, { baseHref = null } = {}) {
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
      .replace(/\bminlength=(["'])12\1/gi, 'minlength=$18$1');
    if (!html.includes("/api/chatdog-cloud.js") && !html.includes('src="/app.js"')) {
      html = html.replace(/<\/body>/i, '<script src="/api/chatdog-cloud.js" defer></script></body>');
    }
  }

  if (baseHref && !/<base\b/i.test(html)) {
    html = html.replace(/<head([^>]*)>/i, `<head$1><base href="${baseHref}">`);
  }

  return html;
}

async function serveAppClientJs(request, env) {
  if (env?.ASSETS) {
    const assetUrl = new URL("/app.js", request.url);
    const asset = await env.ASSETS.fetch(new Request(assetUrl, { method: "GET" }));
    const contentType = asset.headers.get("content-type") || "";
    if (asset.ok && contentType.includes("javascript")) {
      const headers = new Headers(asset.headers);
      for (const [k, v] of Object.entries(SECURITY_HEADERS)) headers.set(k, v);
      headers.set("Cache-Control", "no-store");
      return new Response(asset.body, { status: 200, headers });
    }
  }

  if (typeof EMBEDDED_APP_JS === "string" && EMBEDDED_APP_JS.length > 0) {
    return new Response(EMBEDDED_APP_JS, {
      status: 200,
      headers: {
        ...SECURITY_HEADERS,
        "Content-Type": "application/javascript; charset=utf-8",
        "Cache-Control": "no-store"
      }
    });
  }

  return failResponse("not_found", "找不到前端應用程式檔案。", 404);
}

async function serveHtmlAsset(request, env, assetPath, { baseHref = null } = {}) {
  if (!env?.ASSETS) {
    return failResponse("assets_unavailable", "靜態資源尚未連接。", 503);
  }
  const assetUrl = new URL(request.url);
  // Cloudflare Static Assets (auto-trailing-slash) 307-redirects /index.html -> /,
  // so always fetch "/" to avoid redirect loops.
  assetUrl.pathname = assetPath === "/index.html" ? "/" : assetPath;
  const asset = await env.ASSETS.fetch(new Request(assetUrl, request));
  const contentType = asset.headers.get("content-type") || "";
  if (request.method === "GET" && asset.ok && contentType.includes("text/html")) {
    const upgraded = upgradeHtmlDocument(await asset.text(), { baseHref });
    return htmlResponse(upgraded, asset.status);
  }
  return withSecurityHeaders(asset);
}

export async function handleFetch(request, env, fetchImpl = fetch) {
  const url = new URL(request.url);
  const { pathname } = url;

  // 1. Admin portal (/admin, /admin/, /api/admin)
  if (pathname === "/api/admin" || pathname === "/admin" || pathname === "/admin/") {
    const user = await getSessionUser(request, env);
    if (!user) {
      const loginTarget = pathname.startsWith("/api/") ? "/api/app/#account" : "/#account";
      return Response.redirect(new URL(loginTarget, request.url), 302);
    }
    if (user.role !== "admin") {
      return new Response("只有管理員可以使用後台。", {
        status: 403,
        headers: {
          ...SECURITY_HEADERS,
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-store"
        }
      });
    }
    return renderAdminPage(pathname.startsWith("/api/") ? "/api/app/" : "/");
  }

  // 2. Unified frontend JS endpoint (compatible with both /app.js and legacy /api/chatdog-cloud.js)
  if ((pathname === "/api/chatdog-cloud.js" || pathname === "/app.js") && request.method === "GET") {
    return serveAppClientJs(request, env);
  }

  // 3. Backwards-compatible /api/app/* route (also ensures Quick Edit works out of the box)
  if (pathname === "/api/app" || pathname === "/api/app/" || pathname.startsWith("/api/app/")) {
    if (pathname === "/api/app") {
      return Response.redirect(new URL("/api/app/", request.url), 301);
    }
    const subPath = pathname.slice("/api/app".length) || "/";
    return serveHtmlAsset(request, env, subPath, {
      baseHref: subPath === "/" || subPath === "/index.html" ? "/api/app/" : null
    });
  }

  // 4. AI Chat endpoint
  if (pathname === "/api/chat") {
    return handleChatRequest(request, env, fetchImpl);
  }

  // 5. Cloud Auth, Conversations & Admin JSON API
  if (
    pathname.startsWith("/api/auth/") ||
    pathname === "/api/conversations" ||
    pathname.startsWith("/api/conversations/") ||
    pathname.startsWith("/api/admin/")
  ) {
    return handleApiRequest(request, env);
  }

  // 6. Unknown /api/* path
  if (pathname === "/api" || pathname.startsWith("/api/")) {
    return failResponse("not_found", "找不到呢個 API 路徑。", 404);
  }

  // 7. Root HTML / Static Assets
  if (request.method === "GET" && (pathname === "/" || pathname === "/index.html")) {
    return serveHtmlAsset(request, env, "/");
  }

  if (env?.ASSETS) {
    const asset = await env.ASSETS.fetch(request);
    return withSecurityHeaders(asset, {
      isHtml: (asset.headers.get("content-type") || "").includes("text/html")
    });
  }

  return failResponse("not_found", "找不到請求的資源。", 404);
}

export default {
  fetch(request, env) {
    return handleFetch(request, env);
  }
};
