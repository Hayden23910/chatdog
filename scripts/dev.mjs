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

  async batch(statements) {
    this.db.exec("BEGIN");
    try {
      const results = [];
      for (const s of statements) results.push(await s.run());
      this.db.exec("COMMIT");
      return results;
    } catch (error) {
      this.db.exec("ROLLBACK");
      throw error;
    }
  }
}

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

const localAssets = {
  async fetch(request) {
    const url = new URL(request.url);
    let relPath = decodeURIComponent(url.pathname);
    if (relPath === "/" || relPath === "") relPath = "/index.html";
    const safePath = path.normalize(relPath).replace(/^(\.\.[/\\])+/, "");
    let fullPath = path.join(PUBLIC_DIR, safePath);

    if (!fullPath.startsWith(PUBLIC_DIR) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
      fullPath = path.join(PUBLIC_DIR, "index.html");
    }

    const ext = path.extname(fullPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    const data = fs.readFileSync(fullPath);
    return new Response(data, { status: 200, headers: { "Content-Type": contentType } });
  }
};

function createLocalMockGeminiFetch() {
  return async (_url, options) => {
    const reqBody = JSON.parse(options.body || "{}");
    const lastUser = [...(reqBody.contents || [])].reverse().find(m => m.role === "user")?.parts?.[0]?.text || "";
    const isTask = String(reqBody.systemInstruction?.parts?.[0]?.text || "").includes("分步驟");

    const reply = isTask
      ? `### 任務拆解（本機預覽模擬回覆）\n\n收到你嘅目標：**${lastUser}**\n\n1. **確認核心目標**：先寫清楚今次最想完成嘅成果。\n2. **拆細執行步驟**：將任務分成 2 至 3 個可以即時開始嘅小步。\n3. **檢查同調整**：完成每一步之後記錄進度。\n\n\`\`\`\n提示：目前係本機測試模式（未設定 GEMINI_API_KEY），部署上 Cloudflare 後就會自動連接真正 Gemini AI。\n\`\`\``
      : `你好！收到你問：**${lastUser}**\n\n呢個係 **ChatDOG v2.0 本機預覽模式** 嘅模擬回覆，用嚟即時測試：\n- 對話串正常顯示（已修好舊版隱藏 Bug）\n- **粗體**、\`行內程式碼\` 同清單 Markdown 渲染\n- 本機 SQLite 雲端同步模擬儲存\n\n想試彩蛋可以問：「你聽唔聽到個 announcement」；或者喺 \`.dev.vars\` 加入 \`GEMINI_API_KEY\` 即可喺本機直連真 Gemini！`;

    return new Response(
      JSON.stringify({
        candidates: [{ finishReason: "STOP", content: { parts: [{ text: reply }] } }]
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  };
}

const devVars = loadDevVars();
const hasRealGeminiKey = Boolean(process.env.GEMINI_API_KEY || devVars.GEMINI_API_KEY);
const dbPath = path.join(ROOT, ".wrangler", "local-dev.sqlite");
const env = {
  DB: new LocalD1(dbPath),
  ASSETS: localAssets,
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || devVars.GEMINI_API_KEY || "local-preview-mock-key",
  CHATDOG_ADMIN_PASSWORD: process.env.CHATDOG_ADMIN_PASSWORD || devVars.CHATDOG_ADMIN_PASSWORD || "chatdog-local-admin"
};
const fetchImpl = hasRealGeminiKey ? fetch : createLocalMockGeminiFetch();

const server = http.createServer(async (req, res) => {
  try {
    const url = `http://${HOST}:${PORT}${req.url || "/"}`;
    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) {
      if (Array.isArray(v)) {
        for (const item of v) headers.append(k, item);
      } else if (v !== undefined) {
        headers.set(k, v);
      }
    }

    const chunks = [];
    if (req.method !== "GET" && req.method !== "HEAD") {
      for await (const chunk of req) chunks.push(chunk);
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
    const ab = await webResponse.arrayBuffer();
    res.end(Buffer.from(ab));
  } catch (error) {
    console.error("[local-dev] error:", error);
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Local preview server error");
  }
});

server.listen(PORT, HOST, () => {
  console.log(`ChatDOG v2.0 local preview running at http://${HOST}:${PORT}/`);
  console.log(`Database: ${dbPath}`);
  console.log(`AI mode: ${hasRealGeminiKey ? "Real Gemini API" : "Local mock replies (set GEMINI_API_KEY in .dev.vars for real AI)"}`);
  console.log(`Local admin confirmation password (for Hayden): ${env.CHATDOG_ADMIN_PASSWORD}`);
});
