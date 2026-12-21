import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { handleFetch } from "../src/worker.js";

const ROOT = process.cwd();
const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || "127.0.0.1";
const PUBLIC_DIR = path.join(ROOT, "public");
const MIGRATIONS_DIR = path.join(ROOT, "migrations");
const SCHEMA_SQL = fs
  .readdirSync(MIGRATIONS_DIR)
  .filter(name => name.endsWith(".sql"))
  .sort()
  .map(name => fs.readFileSync(path.join(MIGRATIONS_DIR, name), "utf8"))
  .join("\n\n");

function loadDevVars() {
  const vars = {};
  const devVarsPath = path.join(ROOT, ".dev.vars");
  if (!fs.existsSync(devVarsPath)) return vars;
  for (const line of fs.readFileSync(devVarsPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    vars[key] = val;
  }
  return vars;
}

class LocalD1 {
  constructor(dbPath) {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    this.db = new DatabaseSync(dbPath);
    this.db.exec("PRAGMA foreign_keys = ON;");
    this.db.exec(SCHEMA_SQL);
  }

  prepare(sql) {
    const db = this.db;
    const build = (params = []) => ({
      sql,
      params,
      bind(...nextParams) {
        return build(nextParams);
      },
      async first() {
        const row = db.prepare(sql).get(...params);
        return row === undefined ? null : { ...row };
      },
      async all() {
        return { results: db.prepare(sql).all(...params).map(r => ({ ...r })) };
      },
      async run() {
        const info = db.prepare(sql).run(...params);
        return { meta: { changes: Number(info.changes || 0) } };
      }
    });
    return build([]);
  }

  batch(statements) {
    this.db.exec("BEGIN IMMEDIATE");
    try {
      const results = [];
      for (const s of statements) {
        const stmt = this.db.prepare(s.sql);
        if (/^\s*(SELECT|WITH|PRAGMA)\b/i.test(s.sql)) {
          const rows = stmt.all(...s.params).map(r => ({ ...r }));
          results.push({ results: rows, meta: { changes: 0 } });
        } else {
          const info = stmt.run(...s.params);
          results.push({ results: [], meta: { changes: Number(info.changes || 0) } });
        }
      }
      this.db.exec("COMMIT");
      return Promise.resolve(results);
    } catch (error) {
      this.db.exec("ROLLBACK");
      return Promise.reject(error);
    }
  }
}

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".mp4": "video/mp4",
  ".webm": "video/webm"
};

const PUBLIC_PREFIX = `${PUBLIC_DIR}${path.sep}`;

const localAssets = {
  async fetch(request) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", { status: 405, headers: { Allow: "GET, HEAD" } });
    }
    const url = new URL(request.url);
    let relPath;
    try {
      relPath = decodeURIComponent(url.pathname);
    } catch {
      return new Response("Bad Request", { status: 400 });
    }
    if (relPath === "/index.html") {
      return Response.redirect(new URL("/", request.url), 307);
    }
    if (relPath === "/" || relPath === "") relPath = "/index.html";
    const safePath = path.posix.normalize(relPath).replace(/^(\.\.[/\\])+/, "").replace(/^\/+/, "");
    let fullPath = path.resolve(PUBLIC_DIR, safePath);

    if (
      (fullPath !== PUBLIC_DIR && !fullPath.startsWith(PUBLIC_PREFIX)) ||
      !fs.existsSync(fullPath) ||
      fs.statSync(fullPath).isDirectory()
    ) {
      fullPath = path.join(PUBLIC_DIR, "index.html");
    }

    const ext = path.extname(fullPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    const data = fs.readFileSync(fullPath);
    const total = data.byteLength;
    const rangeHeader = request.headers.get("range");
    if (rangeHeader && /^bytes=\d*-\d*$/i.test(rangeHeader.trim())) {
      const [rawStart, rawEnd] = rangeHeader.trim().slice(6).split("-");
      let start = rawStart === "" ? total - Number(rawEnd) : Number(rawStart);
      let end = rawEnd === "" ? total - 1 : Number(rawEnd);
      if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start >= total || end < start) {
        return new Response(null, {
          status: 416,
          headers: { "Content-Range": `bytes */${total}`, "Accept-Ranges": "bytes" }
        });
      }
      end = Math.min(end, total - 1);
      const slice = data.subarray(start, end + 1);
      return new Response(request.method === "HEAD" ? null : slice, {
        status: 206,
        headers: {
          "Content-Type": contentType,
          "Content-Range": `bytes ${start}-${end}/${total}`,
          "Content-Length": String(slice.byteLength),
          "Accept-Ranges": "bytes",
          "Cache-Control": "public, max-age=3600"
        }
      });
    }
    return new Response(request.method === "HEAD" ? null : data, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(total),
        "Accept-Ranges": "bytes"
      }
    });
  }
};

function createLocalMockGeminiFetch() {
  return async (url, options) => {
    if (String(url || "").startsWith("https://challenges.cloudflare.com/")) {
      return fetch(url, options);
    }
    const reqBody = JSON.parse(options.body || "{}");
    const lastUserObj = [...(reqBody.contents || [])].reverse().find(m => m.role === "user");
    const userParts = Array.isArray(lastUserObj?.parts) ? lastUserObj.parts : [];
    const lastUser = userParts.find(p => typeof p?.text === "string")?.text || "";
    const inlineParts = userParts.filter(p => p?.inlineData?.mimeType);
    const attachedFileHeaders = userParts
      .filter(p => typeof p?.text === "string" && p.text.startsWith("[附帶檔案："))
      .map(p => p.text.split("\n")[0]);
    const sysText = String(reqBody.systemInstruction?.parts?.[0]?.text || "");
    const isTask = sysText.includes("分步驟");
    const hasWebSearch = Array.isArray(reqBody.tools) && reqBody.tools.some(t => t && "google_search" in t);
    const hasCustomInstr = sysText.includes("[用戶個人偏好");
    const effortLevel = reqBody.generationConfig?.thinkingConfig?.thinkingLevel || "low";
    const dogModelMap = { low: "DOG Lite", medium: "DOG Pro", high: "DOG Ultra", xhigh: "DOG Ultra" };
    const dogModelLabel = dogModelMap[effortLevel] || "DOG Lite";
    const modelMatch = String(url || "").match(/\/models\/([^:?/]+)/);
    const modelName = modelMatch ? modelMatch[1] : "local-mock";

    // Handle local mock voice transcription requests
    const hasAudioTranscribe =
      inlineParts.some(p => String(p.inlineData.mimeType || "").startsWith("audio/")) &&
      lastUser.includes("轉寫成文字");
    if (hasAudioTranscribe) {
      return new Response(
        JSON.stringify({
          candidates: [
            {
              finishReason: "STOP",
              content: {
                parts: [{ text: "你好 ChatDOG，呢段係本機模擬嘅 AI 語音轉文字測試。" }]
              }
            }
          ]
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    const imageCount = inlineParts.filter(p => String(p.inlineData.mimeType || "").startsWith("image/")).length;
    const binaryFileCount = inlineParts.length - imageCount;
    const attachmentSummaryParts = [];
    if (imageCount > 0) attachmentSummaryParts.push(`${imageCount} 張圖片`);
    if (binaryFileCount > 0) attachmentSummaryParts.push(`${binaryFileCount} 個二進位檔案`);
    if (attachedFileHeaders.length > 0) attachmentSummaryParts.push(`${attachedFileHeaders.length} 個文字檔案`);
    const attachmentSummary = attachmentSummaryParts.length
      ? `\n\n> 已接收附件：**${attachmentSummaryParts.join("、")}**${attachedFileHeaders.length ? `（${attachedFileHeaders.slice(0, 2).join(" / ")}）` : ""}`
      : "";

    const wantsRichDemo = /markdown|table|code|math|公式|表格|程式碼|示範/i.test(lastUser);
    const customNote = hasCustomInstr ? "\n\n> 已套用你嘅個人化指示設定。" : "";
    const webNote = hasWebSearch ? "\n\n> 已啟用即時聯網搜尋（Google Search Grounding）。" : "";
    const mockGroundingMetadata = hasWebSearch
      ? {
          groundingChunks: [
            { web: { uri: "https://developers.cloudflare.com/workers/", title: "Cloudflare Workers Documentation" } },
            { web: { uri: "https://ai.google.dev/gemini-api/docs/google-search", title: "Gemini API — Google Search Grounding" } }
          ]
        }
      : undefined;

    const richSection = wantsRichDemo
      ? `\n\n### 排版與公式示範\n\n| 模型分級 | 速度 | 適用場景 |\n| --- | --- | --- |\n| DOG Lite | 極速 | 日常問答與摘要 |\n| DOG Pro | 均衡 | 撰寫與程式碼分析 |\n| DOG Ultra | 深度 | 複雜任務拆解 |\n\n行內公式：$E = mc^2$，區塊公式：\n\n$$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$\n\n\`\`\`javascript\n// ChatDOG v2.1 Syntax Highlight Demo\nexport function greet(name = "ChatDOG") {\n  const count = 2026;\n  return \`Hello \${name} #\${count}\`;\n}\n\`\`\``
      : "";

    const isIdentityAsk =
      /(?:你是誰|你是谁|你係邊個|你邊位|你叫(?:什麼|甚麼|什么|咩)名|who(?:'s|’s|\s+are|\s+r|\s+is)\s+(?:you|u|this)|what(?:'s|’s|\s+is)\s+your\s+name|introduce\s+yourself|あなたは誰)/i.test(
        lastUser
      );

    const reply = isIdentityAsk
      ? `我是 Vincent Leung，你好！好高興認識你！我係你嘅 AI 夥伴，無論想傾偈、問任何問題、整理任務清單定係搵創作靈感，我都可以幫你手。今日有咩想一齊傾或者處理？`
      : isTask
        ? `### 任務拆解（本機預覽模擬回覆 · ${dogModelLabel}）\n\n收到你嘅目標：**${lastUser}**${attachmentSummary}${customNote}${webNote}\n\n- [ ] **確認核心目標**：先寫清楚今次最想完成嘅成果與驗收條件。\n- [ ] **拆細執行步驟**：將任務分成 2 至 3 個可以即時開始嘅小步。\n- [ ] **驗證與收尾**：完成每一步後勾選進度並檢查細節。\n\n\`\`\`bash\n# 本機測試模式提示\necho "ChatDOG v2.1 Task Checklist Ready"\n\`\`\``
        : `你好！收到你問：**${lastUser}**${attachmentSummary}${customNote}${webNote}\n\n呢個係 **ChatDOG v2.1 本機預覽模式** 嘅即時串流模擬回覆（\`${dogModelLabel}\` · effort: \`${effortLevel}\`）：\n- 逐段串流顯示回覆，大幅縮短等待時間\n- 支援表格、語法高亮、數學公式與聯網來源引用\n- 本機 SQLite 雲端同步模擬儲存${richSection}\n\n想試彩蛋可以問：「你聽唔聽到個 announcement」；或者喺 \`.dev.vars\` 加入 \`GEMINI_API_KEY\` 即可喺本機直連真 AI！`;
    void modelName;

    const waitWithSignal = (ms, signal) =>
      new Promise(resolve => {
        if (!ms || ms <= 0 || signal?.aborted) {
          resolve();
          return;
        }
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

    const defaultDelayMap = { low: 650, medium: 1100, high: 1600, xhigh: 1600 };
    const rawDelay = process.env.LOCAL_MOCK_DELAY_MS;
    const envDelay = rawDelay !== undefined && rawDelay !== "" ? Number(rawDelay) : NaN;
    const firstTokenDelayMs = Number.isFinite(envDelay) && envDelay >= 0
      ? envDelay
      : (defaultDelayMap[effortLevel] ?? 900);

    if (String(url || "").includes(":streamGenerateContent")) {
      const encoder = new TextEncoder();
      const chars = [...reply];
      const chunkSize = Math.max(8, Math.ceil(chars.length / 12));
      const parts = [];
      for (let i = 0; i < chars.length; i += chunkSize) {
        parts.push(chars.slice(i, i + chunkSize).join(""));
      }
      let streamClosed = false;
      const stream = new ReadableStream({
        async start(ctrl) {
          try {
            if (firstTokenDelayMs > 0) {
              await waitWithSignal(firstTokenDelayMs, options?.signal);
            }
            for (let i = 0; i < parts.length; i += 1) {
              if (streamClosed || options?.signal?.aborted) break;
              const isLast = i === parts.length - 1;
              const frame = {
                candidates: [
                  {
                    ...(isLast ? { finishReason: "STOP" } : {}),
                    ...(isLast && mockGroundingMetadata ? { groundingMetadata: mockGroundingMetadata } : {}),
                    content: { parts: [{ text: parts[i] }] }
                  }
                ]
              };
              ctrl.enqueue(encoder.encode(`data: ${JSON.stringify(frame)}\n\n`));
              if (!isLast) await waitWithSignal(18, options?.signal);
            }
          } catch {}
          if (!streamClosed) {
            try {
              ctrl.close();
            } catch {}
          }
        },
        cancel() {
          streamClosed = true;
        }
      });
      return new Response(stream, {
        status: 200,
        headers: { "Content-Type": "text/event-stream; charset=utf-8" }
      });
    }

    if (firstTokenDelayMs > 0) {
      await waitWithSignal(firstTokenDelayMs, options?.signal);
    }
    return new Response(
      JSON.stringify({
        candidates: [
          {
            finishReason: "STOP",
            ...(mockGroundingMetadata ? { groundingMetadata: mockGroundingMetadata } : {}),
            content: { parts: [{ text: reply }] }
          }
        ]
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  };
}

const devVars = loadDevVars();
const hasRealGeminiKey = Boolean(process.env.GEMINI_API_KEY || devVars.GEMINI_API_KEY);
const dbPath = path.join(ROOT, ".wrangler", "local-dev.sqlite");
const hasExplicitAdminPw = Boolean(process.env.CHATDOG_ADMIN_PASSWORD || devVars.CHATDOG_ADMIN_PASSWORD);
const MAX_LOCAL_BODY_BYTES = 13 * 1024 * 1024;

const env = {
  DB: new LocalD1(dbPath),
  ASSETS: localAssets,
  LOCAL_PREVIEW: "1",
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || devVars.GEMINI_API_KEY || "local-preview-mock-key",
  CHATDOG_ADMIN_PASSWORD: process.env.CHATDOG_ADMIN_PASSWORD || devVars.CHATDOG_ADMIN_PASSWORD || "chatdog-local-admin",
  ...(process.env.TURNSTILE_SITEKEY || devVars.TURNSTILE_SITEKEY
    ? { TURNSTILE_SITEKEY: process.env.TURNSTILE_SITEKEY || devVars.TURNSTILE_SITEKEY }
    : {}),
  ...(process.env.TURNSTILE_SECRET || devVars.TURNSTILE_SECRET
    ? { TURNSTILE_SECRET: process.env.TURNSTILE_SECRET || devVars.TURNSTILE_SECRET }
    : {}),
  ...(process.env.TURNSTILE_HOSTNAMES || devVars.TURNSTILE_HOSTNAMES
    ? { TURNSTILE_HOSTNAMES: process.env.TURNSTILE_HOSTNAMES || devVars.TURNSTILE_HOSTNAMES }
    : {})
};
const fetchImpl = hasRealGeminiKey ? fetch : createLocalMockGeminiFetch();

const server = http.createServer(async (req, res) => {
  try {
    const hostHeader = req.headers.host || `${HOST}:${PORT}`;
    const url = `http://${hostHeader}${req.url || "/"}`;
    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) {
      if (Array.isArray(v)) {
        for (const item of v) headers.append(k, item);
      } else if (v !== undefined) {
        headers.set(k, v);
      }
    }

    const chunks = [];
    let bodyBytes = 0;
    if (req.method !== "GET" && req.method !== "HEAD") {
      for await (const chunk of req) {
        bodyBytes += chunk.byteLength;
        if (bodyBytes > MAX_LOCAL_BODY_BYTES) {
          res.writeHead(413, { "Content-Type": "application/json; charset=utf-8" });
          res.end(JSON.stringify({ ok: false, error: { code: "request_too_large", message: "請求內容太長，請縮短內容再試。" } }));
          req.destroy();
          return;
        }
        chunks.push(chunk);
      }
    }
    const body = chunks.length ? Buffer.concat(chunks) : undefined;

    const webRequest = new Request(url, {
      method: req.method,
      headers,
      body
    });

    const webResponse = await handleFetch(webRequest, env, fetchImpl);

    const outHeaders = {};
    for (const [k, v] of webResponse.headers.entries()) {
      if (k.toLowerCase() === "set-cookie") continue;
      outHeaders[k] = v;
    }
    const cookies = typeof webResponse.headers.getSetCookie === "function" ? webResponse.headers.getSetCookie() : [];
    if (cookies.length) {
      outHeaders["set-cookie"] = cookies;
    }

    res.writeHead(webResponse.status, outHeaders);
    if (
      req.method === "HEAD" ||
      webResponse.status === 204 ||
      webResponse.status === 304 ||
      !webResponse.body
    ) {
      webResponse.body?.cancel?.().catch(() => {});
      res.end();
      return;
    }

    const reader = webResponse.body.getReader();
    let clientClosed = false;
    const onClose = () => {
      clientClosed = true;
      reader.cancel().catch(() => {});
    };
    res.on("close", onClose);
    try {
      while (!clientClosed) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value && value.byteLength > 0 && !res.writableEnded) {
          const ok = res.write(Buffer.from(value.buffer, value.byteOffset, value.byteLength));
          if (!ok && !clientClosed) {
            await new Promise(resolve => res.once("drain", resolve));
          }
        }
      }
    } catch {
      // Connection closed or aborted mid-stream
    } finally {
      res.off("close", onClose);
      reader.cancel().catch(() => {});
      if (!res.writableEnded) res.end();
    }
  } catch (error) {
    console.error("[local-dev] error:", error);
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Local preview server error");
  }
});

server.on("error", error => {
  console.error("[local-dev] server error:", error.message);
  process.exitCode = 1;
});

server.listen(PORT, HOST, () => {
  console.log(`ChatDOG v2.0 local preview running at http://${HOST}:${PORT}/`);
  console.log(`Database: ${dbPath}`);
  console.log(`AI mode: ${hasRealGeminiKey ? "Real Gemini API" : "Local mock replies (set GEMINI_API_KEY in .dev.vars for real AI)"}`);
  console.log(
    hasExplicitAdminPw
      ? "Admin confirmation password loaded from environment/.dev.vars"
      : `Local admin confirmation password (for Hayden): ${env.CHATDOG_ADMIN_PASSWORD}`
  );
});
