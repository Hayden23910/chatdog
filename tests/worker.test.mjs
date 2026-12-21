import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { DatabaseSync } from "node:sqlite";

const require = createRequire(import.meta.url);
const esbuild = require("esbuild");

import { handleFetch } from "../src/worker.js";
import { redactSecrets } from "../src/http.js";
import { checkRateLimit, resetRateLimitsForTests } from "../src/rate-limit.js";
import { hashPasswordV2, toBase64, toBase64Url } from "../src/crypto.js";
import quickEditWorker from "../dist/quick-edit-worker.js";

const ROOT = process.cwd();
const MIGRATIONS_DIR = path.join(ROOT, "migrations");
const SCHEMA_SQL = fs
  .readdirSync(MIGRATIONS_DIR)
  .filter(name => name.endsWith(".sql"))
  .sort()
  .map(name => fs.readFileSync(path.join(MIGRATIONS_DIR, name), "utf8"))
  .join("\n\n");
const PUBLIC_INDEX_HTML = fs.readFileSync(path.join(ROOT, "public", "index.html"), "utf8");
const PUBLIC_APP_JS = fs.readFileSync(path.join(ROOT, "public", "app.js"), "utf8");
const PUBLIC_MANIFEST = fs.readFileSync(path.join(ROOT, "public", "manifest.webmanifest"), "utf8");
const PUBLIC_SW_JS = fs.readFileSync(path.join(ROOT, "public", "sw.js"), "utf8");
const WORKSPACE_CSS = fs.readFileSync(path.join(ROOT, "src", "client", "workspace.css"), "utf8").trim();
const BUILT_WORKSPACE_CSS = esbuild.transformSync(WORKSPACE_CSS, { loader: "css", minify: true }).code.trim();
const CLIENT_SOURCE = [
  fs.readFileSync(path.join(ROOT, "src", "admin-runtime.js"), "utf8"),
  ...fs
    .readdirSync(path.join(ROOT, "src", "client"))
    .filter(f => f.endsWith(".js"))
    .sort()
    .map(f => fs.readFileSync(path.join(ROOT, "src", "client", f), "utf8"))
].join("\n");

class SqliteD1Adapter {
  constructor() {
    this.db = new DatabaseSync(":memory:");
    this.db.exec("PRAGMA foreign_keys = ON;");
    this.db.exec(SCHEMA_SQL);
  }

  prepare(sql) {
    const db = this.db;
    const makeStatement = (params = []) => ({
      sql,
      params,
      bind(...nextParams) {
        return makeStatement(nextParams);
      },
      async first() {
        const stmt = db.prepare(sql);
        const row = stmt.get(...params);
        return row === undefined ? null : { ...row };
      },
      async all() {
        const stmt = db.prepare(sql);
        const rows = stmt.all(...params).map(r => ({ ...r }));
        return { results: rows };
      },
      async run() {
        const stmt = db.prepare(sql);
        const info = stmt.run(...params);
        return { meta: { changes: Number(info.changes || 0) } };
      }
    });
    return makeStatement([]);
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

function createMockAssets({ legacyHtml = false } = {}) {
  const legacyDoc = `<!doctype html><html lang="en"><head><style>.account-side h2 em{color:var(--green)}.account-account-note{color:#999}</style></head><body><div id="account-overlay">LOCAL BROWSER DEMO</div><script>const x=1;</script><script>(()=>{const ACCOUNT_KEY="chatdog.full.admin.v1";console.log(ACCOUNT_KEY);})();</script></body></html>`;
  return {
    async fetch(request) {
      const { pathname } = new URL(request.url);
      if (pathname === "/index.html") {
        // Mirror Cloudflare Static Assets auto-trailing-slash 307 redirect behavior
        return Response.redirect(new URL("/", request.url), 307);
      }
      if (pathname === "/") {
        return new Response(legacyHtml ? legacyDoc : PUBLIC_INDEX_HTML, {
          status: 200,
          headers: { "Content-Type": "text/html; charset=utf-8" }
        });
      }
      if (pathname === "/app.js" && !legacyHtml) {
        return new Response(PUBLIC_APP_JS, {
          status: 200,
          headers: {
            "Content-Type": "application/javascript; charset=utf-8",
            ETag: `W/"asset-app-${PUBLIC_APP_JS.length}"`
          }
        });
      }
      if (pathname === "/manifest.webmanifest") {
        return new Response(PUBLIC_MANIFEST, {
          status: 200,
          headers: { "Content-Type": "application/manifest+json; charset=utf-8" }
        });
      }
      if (pathname === "/sw.js") {
        return new Response(PUBLIC_SW_JS, {
          status: 200,
          headers: { "Content-Type": "application/javascript; charset=utf-8" }
        });
      }
      return new Response("Not Found", { status: 404 });
    }
  };
}

function makeEnv(overrides = {}) {
  return {
    DB: new SqliteD1Adapter(),
    ASSETS: createMockAssets(),
    GEMINI_API_KEY: "test-gemini-key",
    CHATDOG_ADMIN_PASSWORD: "super-secret-admin-pass",
    ...overrides
  };
}

const ORIGIN = "https://chatdog.bigvincent.workers.dev";

function makeReq(pathName, { method = "GET", body = undefined, cookie = "", origin = ORIGIN, fetchSite = "same-origin", ip = "203.0.113.10", headers: extraHeaders = {} } = {}) {
  const headers = new Headers(extraHeaders);
  if (!headers.has("CF-Connecting-IP")) headers.set("CF-Connecting-IP", ip);
  if (origin !== null && !headers.has("Origin")) headers.set("Origin", origin);
  if (fetchSite !== null && !headers.has("Sec-Fetch-Site")) headers.set("Sec-Fetch-Site", fetchSite);
  if (cookie && !headers.has("Cookie")) headers.set("Cookie", cookie);
  if (body !== undefined && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  return new Request(ORIGIN + pathName, {
    method,
    headers,
    body: body !== undefined ? (typeof body === "string" ? body : JSON.stringify(body)) : undefined
  });
}

function extractCookie(response) {
  const setCookie = response.headers.get("Set-Cookie") || "";
  return setCookie.split(";")[0];
}

test.beforeEach(() => {
  resetRateLimitsForTests();
});

test("Auth lifecycle: register, duplicate rejection, login, change password, logout", async () => {
  const env = makeEnv();

  // Register member
  const regRes = await handleFetch(
    makeReq("/api/auth/register", { method: "POST", body: { username: "Alice_01", password: "Password123!" } }),
    env
  );
  assert.equal(regRes.status, 201);
  const regData = await regRes.json();
  assert.equal(regData.ok, true);
  assert.equal(regData.user.username, "Alice_01");
  assert.equal(regData.user.role, "member");
  const cookieHeader = regRes.headers.get("Set-Cookie");
  assert.match(cookieHeader, /HttpOnly/);
  assert.match(cookieHeader, /Secure/);
  assert.match(cookieHeader, /SameSite=Lax/);
  const cookie1 = extractCookie(regRes);

  // Duplicate username (case-insensitive) rejected with 409
  const dupRes = await handleFetch(
    makeReq("/api/auth/register", { method: "POST", body: { username: "alice_01", password: "Password123!" } }),
    env
  );
  assert.equal(dupRes.status, 409);
  assert.equal((await dupRes.json()).error.code, "username_exists");

  // Overly long password (> 1024 chars) rejected on change-password
  const longPwRes = await handleFetch(
    makeReq("/api/auth/change-password", {
      method: "POST",
      cookie: cookie1,
      body: { currentPassword: "Password123!", newPassword: "a".repeat(1025), confirmPassword: "a".repeat(1025) }
    }),
    env
  );
  assert.equal(longPwRes.status, 400);
  assert.equal((await longPwRes.json()).error.code, "invalid_password");

  // Change password rotates session and invalidates old cookie
  const chgRes = await handleFetch(
    makeReq("/api/auth/change-password", {
      method: "POST",
      cookie: cookie1,
      body: { currentPassword: "Password123!", newPassword: "NewPassword456!", confirmPassword: "NewPassword456!" }
    }),
    env
  );
  assert.equal(chgRes.status, 200);
  const cookie2 = extractCookie(chgRes);
  assert.notEqual(cookie1, cookie2);

  // Old session is invalidated
  const oldMe = await handleFetch(makeReq("/api/auth/me", { cookie: cookie1 }), env);
  assert.equal(oldMe.status, 401);

  // New session works
  const newMe = await handleFetch(makeReq("/api/auth/me", { cookie: cookie2 }), env);
  assert.equal(newMe.status, 200);

  // Logout invalidates session
  const logoutRes = await handleFetch(makeReq("/api/auth/logout", { method: "POST", cookie: cookie2, body: {} }), env);
  assert.equal(logoutRes.status, 200);
  const afterLogout = await handleFetch(makeReq("/api/auth/me", { cookie: cookie2 }), env);
  assert.equal(afterLogout.status, 401);
});

test("Legacy 16-byte salt upgrade prevents enumeration and uses server-generated 32-byte salt", async () => {
  const env = makeEnv();
  const legacySalt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode("OldPass1234"), "PBKDF2", false, ["deriveBits"]);
  const legacyHashBytes = new Uint8Array(
    await crypto.subtle.deriveBits({ name: "PBKDF2", salt: legacySalt, iterations: 310000, hash: "SHA-256" }, key, 256)
  );
  const now = Date.now();
  await env.DB.prepare(
    "INSERT INTO users (id,username,password_salt,password_hash,role,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?)"
  )
    .bind("legacy-u1", "LegacyUser", toBase64(legacySalt), toBase64(legacyHashBytes), "member", "active", now, now)
    .run();

  // Login prompts upgrade
  const loginRes = await handleFetch(
    makeReq("/api/auth/login", { method: "POST", body: { username: "LegacyUser", password: "OldPass1234" } }),
    env
  );
  assert.equal(loginRes.status, 409);
  assert.equal((await loginRes.json()).error.code, "password_upgrade_required");

  // Challenge for nonexistent user returns indistinguishable 200 + 16-byte dummy salt (anti-enumeration)
  const fakeChal = await handleFetch(
    makeReq("/api/auth/upgrade/challenge", { method: "POST", body: { username: "NoSuchUser999" } }),
    env
  );
  assert.equal(fakeChal.status, 200);
  const fakeData = await fakeChal.json();
  assert.equal(fakeData.ok, true);
  assert.equal(Buffer.from(fakeData.salt, "base64").length, 16);
  assert.ok(fakeData.challengeToken);

  // Real challenge + upgrade (even if client passes weak newSalt, server MUST ignore it and generate random 32-byte salt)
  const realChal = await handleFetch(
    makeReq("/api/auth/upgrade/challenge", { method: "POST", body: { username: "LegacyUser" } }),
    env
  );
  const chalData = await realChal.json();
  const weakZeroSalt = toBase64Url(new Uint8Array(32));

  const upgRes = await handleFetch(
    makeReq("/api/auth/upgrade", {
      method: "POST",
      body: {
        username: "LegacyUser",
        challengeToken: chalData.challengeToken,
        legacyHashes: [toBase64Url(legacyHashBytes)],
        newSalt: weakZeroSalt,
        newPassword: "UpgradedPassword99!"
      }
    }),
    env
  );
  assert.equal(upgRes.status, 200);

  const upgradedRow = await env.DB.prepare("SELECT password_salt FROM users WHERE id = ?").bind("legacy-u1").first();
  assert.equal(Buffer.from(upgradedRow.password_salt, "base64").length, 32);
  assert.notEqual(upgradedRow.password_salt, toBase64(new Uint8Array(32)));

  // Login now works with new password
  const newLogin = await handleFetch(
    makeReq("/api/auth/login", { method: "POST", body: { username: "LegacyUser", password: "UpgradedPassword99!" } }),
    env
  );
  assert.equal(newLogin.status, 200);
});

test("Admin security: role protection in PATCH, CSP/X-Frame-Options, and atomic batch import", async () => {
  const env = makeEnv();

  // Register Hayden without adminCode -> 403
  const badAdmin = await handleFetch(
    makeReq("/api/auth/register", { method: "POST", body: { username: "Hayden", password: "AdminPassword1!", adminCode: "wrong" } }),
    env
  );
  assert.equal(badAdmin.status, 403);

  // Register Hayden with valid adminCode -> 201
  const goodAdmin = await handleFetch(
    makeReq("/api/auth/register", {
      method: "POST",
      body: { username: "Hayden", password: "AdminPassword1!", adminCode: "super-secret-admin-pass" }
    }),
    env
  );
  assert.equal(goodAdmin.status, 201);
  const adminCookie = extractCookie(goodAdmin);

  // Register regular member
  const memberRes = await handleFetch(
    makeReq("/api/auth/register", { method: "POST", body: { username: "BobMember", password: "MemberPass1!" } }),
    env
  );
  const memberData = await memberRes.json();
  const memberCookie = extractCookie(memberRes);

  // Admin portal returns security headers and upgraded RGB console markup
  const adminPageRes = await handleFetch(makeReq("/admin", { cookie: adminCookie }), env);
  assert.equal(adminPageRes.status, 200);
  assert.equal(adminPageRes.headers.get("X-Frame-Options"), "DENY");
  assert.ok(adminPageRes.headers.get("Content-Security-Policy"));
  const adminHtml = await adminPageRes.text();
  assert.ok(adminHtml.includes('id="rgb-toggle"'));
  assert.ok(adminHtml.includes('id="kpi-pending"'));
  assert.ok(adminHtml.includes('id="request-search"'));
  assert.ok(adminHtml.includes('id="user-search"'));
  assert.ok(!adminHtml.includes("innerHTML"));

  // Member blocked from admin portal
  const memberAdminRes = await handleFetch(makeReq("/admin", { cookie: memberCookie }), env);
  assert.equal(memberAdminRes.status, 403);

  // Insert a second admin directly in DB and verify P1 fix: PATCH cannot disable another admin!
  const now = Date.now();
  await env.DB.prepare(
    "INSERT INTO users (id,username,password_salt,password_hash,role,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?)"
  )
    .bind("admin-2", "SecondAdmin", toBase64(new Uint8Array(32)), toBase64(new Uint8Array(32)), "admin", "active", now, now)
    .run();

  const patchOtherAdmin = await handleFetch(
    makeReq("/api/admin/users/admin-2", { method: "PATCH", cookie: adminCookie, body: { status: "disabled" } }),
    env
  );
  assert.equal(patchOtherAdmin.status, 404);

  // Admin disables regular member -> member session is immediately revoked
  const disableMember = await handleFetch(
    makeReq(`/api/admin/users/${memberData.user.id}`, { method: "PATCH", cookie: adminCookie, body: { status: "disabled" } }),
    env
  );
  assert.equal(disableMember.status, 200);

  const memberMeAfter = await handleFetch(makeReq("/api/auth/me", { cookie: memberCookie }), env);
  assert.equal(memberMeAfter.status, 401);

  // Batch import error codes return proper HTTP 403 / 400 (fixing 2-arg chatdogFail bug!)
  const badImport = await handleFetch(
    makeReq("/api/admin/import-local-batch", { method: "POST", body: { adminCode: "nope" } }),
    env
  );
  assert.equal(badImport.status, 403);
  const badImportJson = await badImport.json();
  assert.equal(badImportJson.ok, false);
  assert.equal(typeof badImportJson.error.message, "string");
});

test("Chat endpoint: enforces auth, allows >800 char assistant history, handles easter egg and fast-fails on 401", async () => {
  const env = makeEnv();

  // 1. Unauthenticated chat blocked with 401 (P0 fix)
  const unauthChat = await handleFetch(
    makeReq("/api/chat", { method: "POST", body: { mode: "chat", messages: [{ role: "user", content: "hi" }] } }),
    env
  );
  assert.equal(unauthChat.status, 401);

  // Register & sign in
  const reg = await handleFetch(
    makeReq("/api/auth/register", { method: "POST", body: { username: "ChatTester", password: "Password123!" } }),
    env
  );
  const cookie = extractCookie(reg);

  // 2. Easter egg works without Gemini call
  let upstreamCalls = 0;
  const mockFetch = async () => {
    upstreamCalls += 1;
    return new Response(
      JSON.stringify({
        candidates: [{ finishReason: "STOP", content: { parts: [{ text: "收到你嘅跟進問題！" }] } }]
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  };

  const eggRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "chat", messages: [{ role: "user", content: "喂你聽唔聽到個 announcement 呀" }] }
    }),
    env,
    mockFetch
  );
  assert.equal(eggRes.status, 200);
  assert.equal((await eggRes.json()).reply, "喂!我聽唔到announcement 啊!");
  assert.equal(upstreamCalls, 0);

  // 3. P0 REGRESSION: Turn 2 after a 2,500-char assistant reply MUST SUCCEED (no longer 400!)
  const longAssistantReply = "這是一段很長的 AI 解說內容。".repeat(200); // > 2,600 chars
  assert.ok([...longAssistantReply].length > 2000);

  const multiTurnRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: {
        mode: "task",
        messages: [
          { role: "user", content: "請詳細解釋量子運算" },
          { role: "assistant", content: longAssistantReply },
          { role: "user", content: "唔該再補充第三步" }
        ]
      }
    }),
    env,
    mockFetch
  );
  assert.equal(multiTurnRes.status, 200);
  assert.equal((await multiTurnRes.json()).reply, "收到你嘅跟進問題！");
  assert.equal(upstreamCalls, 1);

  // 4. A 7,000-character user message is accepted; 7,001 is rejected
  const maxUserRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "chat", messages: [{ role: "user", content: "問".repeat(7000) }] }
    }),
    env,
    mockFetch
  );
  assert.equal(maxUserRes.status, 200);
  assert.equal((await maxUserRes.json()).reply, "收到你嘅跟進問題！");

  const longUserRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "chat", messages: [{ role: "user", content: "問".repeat(7001) }] }
    }),
    env,
    mockFetch
  );
  assert.equal(longUserRes.status, 400);
  assert.equal(upstreamCalls, 2);

  // 5. Upstream 401 stops immediately on first model instead of retrying all 3 models
  let keyErrorCalls = 0;
  const keyErrorFetch = async () => {
    keyErrorCalls += 1;
    return new Response(JSON.stringify({ error: { message: "API key not valid" } }), { status: 401 });
  };
  const keyErrRes = await handleFetch(
    makeReq("/api/chat", { method: "POST", cookie, body: { mode: "chat", messages: [{ role: "user", content: "hello" }] } }),
    env,
    keyErrorFetch
  );
  assert.equal(keyErrRes.status, 502);
  assert.equal((await keyErrRes.json()).error.code, "api_key_rejected");
  assert.equal(keyErrorCalls, 1);

  // 6. Safety block returns clear 400 content_filtered
  const safetyFetch = async () =>
    new Response(JSON.stringify({ candidates: [{ finishReason: "SAFETY" }] }), { status: 200 });
  const safetyRes = await handleFetch(
    makeReq("/api/chat", { method: "POST", cookie, body: { mode: "chat", messages: [{ role: "user", content: "test" }] } }),
    env,
    safetyFetch
  );
  assert.equal(safetyRes.status, 400);
  assert.equal((await safetyRes.json()).error.code, "content_filtered");
});

test("Conversations CRUD: create, list, delete, and cross-user isolation", async () => {
  const env = makeEnv();
  const u1 = extractCookie(
    await handleFetch(makeReq("/api/auth/register", { method: "POST", body: { username: "UserOne", password: "Password123!" } }), env)
  );
  const u2 = extractCookie(
    await handleFetch(makeReq("/api/auth/register", { method: "POST", body: { username: "UserTwo", password: "Password123!" } }), env)
  );

  // UserOne saves a conversation
  const saveRes = await handleFetch(
    makeReq("/api/conversations", {
      method: "POST",
      cookie: u1,
      body: {
        id: "conv-abc",
        mode: "chat",
        title: "First Chat",
        messages: [
          { role: "user", content: "Hello" },
          { role: "assistant", content: "Hi there!" }
        ]
      }
    }),
    env
  );
  assert.equal(saveRes.status, 200);

  // UserTwo cannot overwrite UserOne's conversation ID (409) or delete it (404)
  const hijackSave = await handleFetch(
    makeReq("/api/conversations", {
      method: "POST",
      cookie: u2,
      body: {
        id: "conv-abc",
        mode: "chat",
        title: "Hijack",
        messages: [
          { role: "user", content: "x" },
          { role: "assistant", content: "y" }
        ]
      }
    }),
    env
  );
  assert.equal(hijackSave.status, 409);

  const hijackDel = await handleFetch(makeReq("/api/conversations/conv-abc", { method: "DELETE", cookie: u2 }), env);
  assert.equal(hijackDel.status, 404);

  // UserOne deletes own conversation cleanly
  const ownerDel = await handleFetch(makeReq("/api/conversations/conv-abc", { method: "DELETE", cookie: u1 }), env);
  assert.equal(ownerDel.status, 200);

  const listAfter = await handleFetch(makeReq("/api/conversations?mode=chat", { cookie: u1 }), env);
  assert.deepEqual((await listAfter.json()).conversations, []);
});

test("Quick Edit bundle compatibility: strips legacy inline script, serves fixed embedded app.js, and preserves v2 root HTML", async () => {
  // Test bundled dist/quick-edit-worker.js against LEGACY static HTML asset
  const legacyEnv = makeEnv({ ASSETS: createMockAssets({ legacyHtml: true }) });

  const appRes = await quickEditWorker.fetch(makeReq("/api/app/", { origin: null }), legacyEnv);
  assert.equal(appRes.status, 200);
  const appHtml = await appRes.text();
  assert.doesNotMatch(appHtml, /ACCOUNT_KEY="chatdog\.full\.admin\.v1"/);
  assert.doesNotMatch(appHtml, /class="chatdog-ui-open"/);
  assert.doesNotMatch(appHtml, /color:var\(--green\)/);
  assert.match(appHtml, /<base href="\/api\/app\/">/);
  assert.match(appHtml, /\/api\/chatdog-cloud\.js/);
  assert.equal(appRes.headers.get("X-Frame-Options"), "DENY");

  // Test embedded /api/chatdog-cloud.js contains P0 thread-visibility fix & custom delete dialog
  const jsRes = await quickEditWorker.fetch(makeReq("/api/chatdog-cloud.js", { origin: null }), legacyEnv);
  assert.equal(jsRes.status, 200);
  const jsText = await jsRes.text();
  assert.equal(jsText, PUBLIC_APP_JS);
  assert.match(CLIENT_SOURCE, /homeSection\.hidden = hasContent/);
  assert.match(CLIENT_SOURCE, /threadSection\.hidden = !hasContent/);
  assert.match(PUBLIC_APP_JS, /account-delete-dialog/);
  assert.doesNotMatch(PUBLIC_APP_JS, /window\.confirm\(/);
  assert.match(PUBLIC_INDEX_HTML, /#account-delete-dialog/);

  // Test clean v2 root HTML served directly
  const v2Env = makeEnv();
  const rootRes = await quickEditWorker.fetch(makeReq("/", { origin: null }), v2Env);
  assert.equal(rootRes.status, 200);
  const rootHtml = await rootRes.text();
  assert.match(rootHtml, /data-chatdog-version="2"/);
  assert.doesNotMatch(rootHtml, /LOCAL BROWSER DEMO/);
  assert.doesNotMatch(rootHtml, /本機示範/);
});

test("Admin-assisted password reset: anti-enumeration, approval code, single-use, session revocation, direct issue & brute-force lock", async () => {
  const env = makeEnv();

  // Register admin + member
  const adminReg = await handleFetch(
    makeReq("/api/auth/register", {
      method: "POST",
      body: { username: "Hayden", password: "AdminPassword1!", adminCode: "super-secret-admin-pass" }
    }),
    env
  );
  const adminCookie = extractCookie(adminReg);

  const memberReg = await handleFetch(
    makeReq("/api/auth/register", {
      method: "POST",
      body: { username: "ForgotMember", password: "OldMemberPass1!" }
    }),
    env
  );
  const memberData = await memberReg.json();
  const oldMemberCookie = extractCookie(memberReg);

  // Anti-enumeration: nonexistent user & admin return identical 200 OK without creating rows
  const fakeReq = await handleFetch(
    makeReq("/api/auth/reset-requests", {
      method: "POST",
      body: { username: "GhostUser99", note: "not real" },
      ip: "203.0.113.21"
    }),
    env
  );
  assert.equal(fakeReq.status, 200);

  const adminTargetReq = await handleFetch(
    makeReq("/api/auth/reset-requests", {
      method: "POST",
      body: { username: "Hayden", note: "try resetting admin" },
      ip: "203.0.113.22"
    }),
    env
  );
  assert.equal(adminTargetReq.status, 200);

  // Legitimate member submits reset request with verification note
  const memberReq = await handleFetch(
    makeReq("/api/auth/reset-requests", {
      method: "POST",
      body: { username: "ForgotMember", note: "Hi Hayden, it's Ken (WhatsApp 9123)" },
      ip: "203.0.113.23"
    }),
    env
  );
  assert.equal(memberReq.status, 200);

  // Non-admin blocked from viewing reset requests
  const memberListBlocked = await handleFetch(makeReq("/api/admin/reset-requests", { cookie: oldMemberCookie }), env);
  assert.equal(memberListBlocked.status, 403);

  // Admin sees ONLY the legitimate member request (not GhostUser99 or Hayden)
  const listRes = await handleFetch(makeReq("/api/admin/reset-requests", { cookie: adminCookie }), env);
  assert.equal(listRes.status, 200);
  const listData = await listRes.json();
  assert.equal(listData.requests.length, 1);
  assert.equal(listData.requests[0].username, "ForgotMember");
  assert.equal(listData.requests[0].status, "pending");
  assert.match(listData.requests[0].note, /Ken/);
  const reqId = listData.requests[0].id;

  // Admin approves request -> receives 12-char formatted one-time code, DB stores only hash
  const approveRes = await handleFetch(
    makeReq(`/api/admin/reset-requests/${reqId}/approve`, { method: "POST", cookie: adminCookie, body: {} }),
    env
  );
  assert.equal(approveRes.status, 200);
  const approved = await approveRes.json();
  assert.match(approved.resetCode, /^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  const dbRow = await env.DB.prepare("SELECT code_hash, status FROM password_reset_requests WHERE id = ?").bind(reqId).first();
  assert.equal(dbRow.status, "approved");
  assert.notEqual(dbRow.code_hash, approved.resetCode);

  // Wrong code rejected with 401
  const wrongCodeRes = await handleFetch(
    makeReq("/api/auth/reset-password", {
      method: "POST",
      body: {
        username: "ForgotMember",
        resetCode: "AAAA-BBBB-CCCC",
        newPassword: "NewMemberPass2!",
        confirmPassword: "NewMemberPass2!"
      },
      ip: "203.0.113.24"
    }),
    env
  );
  assert.equal(wrongCodeRes.status, 401);

  // Valid code (lowercase without dashes) succeeds, revokes old session, sets new password & logs in
  const redeemRes = await handleFetch(
    makeReq("/api/auth/reset-password", {
      method: "POST",
      body: {
        username: "forgotmember",
        resetCode: approved.resetCode.toLowerCase().replaceAll("-", ""),
        newPassword: "NewMemberPass2!",
        confirmPassword: "NewMemberPass2!"
      },
      ip: "203.0.113.25"
    }),
    env
  );
  assert.equal(redeemRes.status, 200);
  const newMemberCookie = extractCookie(redeemRes);
  assert.ok(newMemberCookie);
  assert.notEqual(newMemberCookie, oldMemberCookie);

  // Old session is revoked; new session is active
  assert.equal((await handleFetch(makeReq("/api/auth/me", { cookie: oldMemberCookie }), env)).status, 401);
  assert.equal((await handleFetch(makeReq("/api/auth/me", { cookie: newMemberCookie }), env)).status, 200);

  // Code cannot be reused (single-use)
  const reuseRes = await handleFetch(
    makeReq("/api/auth/reset-password", {
      method: "POST",
      body: {
        username: "ForgotMember",
        resetCode: approved.resetCode,
        newPassword: "AnotherPassword3!",
        confirmPassword: "AnotherPassword3!"
      },
      ip: "203.0.113.26"
    }),
    env
  );
  assert.equal(reuseRes.status, 401);

  // Old password fails, new password works
  assert.equal(
    (await handleFetch(makeReq("/api/auth/login", { method: "POST", body: { username: "ForgotMember", password: "OldMemberPass1!" } }), env)).status,
    401
  );
  assert.equal(
    (await handleFetch(makeReq("/api/auth/login", { method: "POST", body: { username: "ForgotMember", password: "NewMemberPass2!" } }), env)).status,
    200
  );

  // Admin can directly issue reset code for active member, and revoke it via reject
  const directRes = await handleFetch(
    makeReq(`/api/admin/users/${memberData.user.id}/reset-code`, { method: "POST", cookie: adminCookie, body: {} }),
    env
  );
  assert.equal(directRes.status, 200);
  const directData = await directRes.json();
  assert.match(directData.resetCode, /^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);

  const revokeRes = await handleFetch(
    makeReq(`/api/admin/reset-requests/${directData.id}/reject`, { method: "POST", cookie: adminCookie, body: {} }),
    env
  );
  assert.equal(revokeRes.status, 200);

  // Revoked code fails immediately
  const revokedAttempt = await handleFetch(
    makeReq("/api/auth/reset-password", {
      method: "POST",
      body: {
        username: "ForgotMember",
        resetCode: directData.resetCode,
        newPassword: "ShouldFailPass4!",
        confirmPassword: "ShouldFailPass4!"
      },
      ip: "203.0.113.27"
    }),
    env
  );
  assert.equal(revokedAttempt.status, 401);

  // Direct reset code lock after 5 wrong guesses
  const direct2 = await (
    await handleFetch(
      makeReq(`/api/admin/users/${memberData.user.id}/reset-code`, { method: "POST", cookie: adminCookie, body: {} }),
      env
    )
  ).json();

  for (let i = 0; i < 5; i += 1) {
    const failTry = await handleFetch(
      makeReq("/api/auth/reset-password", {
        method: "POST",
        body: {
          username: "ForgotMember",
          resetCode: "ZZZZ-ZZZZ-ZZZZ",
          newPassword: "GuessPassword5!",
          confirmPassword: "GuessPassword5!"
        },
        ip: `203.0.113.${30 + i}`
      }),
      env
    );
    assert.equal(failTry.status, 401);
  }

  // Even the real code is now locked/expired after 5 failed attempts
  const lockedTry = await handleFetch(
    makeReq("/api/auth/reset-password", {
      method: "POST",
      body: {
        username: "ForgotMember",
        resetCode: direct2.resetCode,
        newPassword: "LockedOutPass6!",
        confirmPassword: "LockedOutPass6!"
      },
      ip: "203.0.113.40"
    }),
    env
  );
  assert.equal(lockedTry.status, 401);
});

test("Security headers, CSRF origin checks, HEAD/SPA routing, malformed URI guards & Quick Edit precedence", async () => {
  const env = makeEnv();

  // Cross-origin POST rejected with 403
  const evilOriginRes = await handleFetch(
    makeReq("/api/auth/login", {
      method: "POST",
      origin: "https://evil.example",
      body: { username: "Alice", password: "Password123!" }
    }),
    env
  );
  assert.equal(evilOriginRes.status, 403);
  assert.equal((await evilOriginRes.json()).error.code, "forbidden_origin");

  // Missing Origin + Sec-Fetch-Site on mutating POST rejected with 403
  const missingOriginRes = await handleFetch(
    makeReq("/api/auth/login", {
      method: "POST",
      origin: null,
      fetchSite: null,
      body: { username: "Alice", password: "Password123!" }
    }),
    env
  );
  assert.equal(missingOriginRes.status, 403);
  assert.equal((await missingOriginRes.json()).error.code, "forbidden_origin");

  // Malformed percent encoding in DELETE /api/conversations/%ZZ returns 400 cleanly (never 500)
  const regRes = await handleFetch(
    makeReq("/api/auth/register", { method: "POST", body: { username: "PathGuardUser", password: "Password123!" } }),
    env
  );
  assert.equal(regRes.status, 201);
  const memberCookie = extractCookie(regRes);

  const malformedIdRes = await handleFetch(
    makeReq("/api/conversations/%ZZ", { method: "DELETE", cookie: memberCookie }),
    env
  );
  assert.equal(malformedIdRes.status, 400);
  assert.equal((await malformedIdRes.json()).error.code, "invalid_request");

  // /api/app/ rejects non-GET/HEAD with 405 and Allow header
  const postAppRes = await handleFetch(makeReq("/api/app/", { method: "POST", body: {} }), env);
  assert.equal(postAppRes.status, 405);
  assert.equal(postAppRes.headers.get("Allow"), "GET, HEAD");

  // HEAD /api/auth/upgrade and HEAD /app.js return 200 with security headers and empty body
  const headUpgrade = await handleFetch(makeReq("/api/auth/upgrade", { method: "HEAD" }), env);
  assert.equal(headUpgrade.status, 200);
  assert.match(headUpgrade.headers.get("Content-Security-Policy") || "", /form-action 'self'/);
  assert.equal(await headUpgrade.text(), "");

  const headAppJs = await handleFetch(makeReq("/app.js", { method: "HEAD" }), env);
  assert.equal(headAppJs.status, 200);
  assert.match(headAppJs.headers.get("Content-Type") || "", /javascript/);
  assert.equal(await headAppJs.text(), "");

  // SPA fallback route serves HTML with hardened CSP + Cache-Control
  const spaRes = await handleFetch(makeReq("/workspace/demo-thread"), env);
  assert.equal(spaRes.status, 200);
  assert.match(spaRes.headers.get("Content-Security-Policy") || "", /form-action 'self'/);
  assert.equal(spaRes.headers.get("Cache-Control"), "no-store");

  // Quick Edit worker prefers fresh EMBEDDED_APP_JS over stale ASSETS /app.js
  const staleAssets = {
    async fetch(req) {
      const u = new URL(req.url);
      if (u.pathname === "/app.js") {
        return new Response("// stale asset version", {
          status: 200,
          headers: { "Content-Type": "application/javascript; charset=utf-8" }
        });
      }
      return createMockAssets().fetch(req);
    }
  };
  const bundleAppRes = await quickEditWorker.fetch(
    new Request(ORIGIN + "/app.js", { method: "GET" }),
    makeEnv({ ASSETS: staleAssets })
  );
  assert.equal(bundleAppRes.status, 200);
  assert.equal(await bundleAppRes.text(), PUBLIC_APP_JS);
});

test("Rate limiting returns 429 with Retry-After and safely evicts above 2000 keys", async () => {
  const env = makeEnv();
  await handleFetch(
    makeReq("/api/auth/register", { method: "POST", body: { username: "RateTarget", password: "Password123!" }, ip: "198.51.100.1" }),
    env
  );

  let rateLimitedRes = null;
  for (let i = 0; i < 15; i += 1) {
    const res = await handleFetch(
      makeReq("/api/auth/login", {
        method: "POST",
        ip: "198.51.100.99",
        body: { username: "RateTarget", password: "WrongPassword1!" }
      }),
      env
    );
    if (res.status === 429) {
      rateLimitedRes = res;
      break;
    }
    assert.equal(res.status, 401);
  }
  assert.ok(rateLimitedRes, "expected HTTP 429 after exceeding per-user login limit");
  assert.equal((await rateLimitedRes.json()).error.code, "rate_limited");
  const retryAfter = Number(rateLimitedRes.headers.get("Retry-After"));
  assert.ok(Number.isInteger(retryAfter) && retryAfter >= 1);

  // Eviction test across >2000 distinct keys should keep active keys functional
  for (let i = 0; i < 2150; i += 1) {
    const check = checkRateLimit("eviction-bucket", `key-${i}`, 5, 60_000);
    assert.equal(check.allowed, true);
  }
  const latestKeyCheck = checkRateLimit("eviction-bucket", "key-2149", 5, 60_000);
  assert.equal(latestKeyCheck.allowed, true);
  assert.equal(latestKeyCheck.remaining, 3);
});

test("Admin auth verifies password before adminCode and serves hardened /admin console", async () => {
  const env = makeEnv();

  const regAdmin = await handleFetch(
    makeReq("/api/auth/register", {
      method: "POST",
      body: { username: "Hayden", password: "AdminPassword123!", adminCode: env.CHATDOG_ADMIN_PASSWORD }
    }),
    env
  );
  assert.equal(regAdmin.status, 201);
  const adminCookie = extractCookie(regAdmin);

  const regMember = await handleFetch(
    makeReq("/api/auth/register", {
      method: "POST",
      body: { username: "RegularUser", password: "MemberPassword1!" }
    }),
    env
  );
  assert.equal(regMember.status, 201);
  const memberCookie = extractCookie(regMember);

  // Wrong password + wrong adminCode must still fail at password check (401), never 403
  const badPwAndCode = await handleFetch(
    makeReq("/api/auth/login", {
      method: "POST",
      body: { username: "Hayden", password: "WrongPassword!", adminCode: "wrong-admin-code" }
    }),
    env
  );
  assert.equal(badPwAndCode.status, 401);
  assert.equal((await badPwAndCode.json()).error.code, "invalid_credentials");

  // Right password + wrong adminCode fails at admin verification (403)
  const goodPwBadCode = await handleFetch(
    makeReq("/api/auth/login", {
      method: "POST",
      body: { username: "Hayden", password: "AdminPassword123!", adminCode: "wrong-admin-code" }
    }),
    env
  );
  assert.equal(goodPwBadCode.status, 403);
  assert.equal((await goodPwBadCode.json()).error.code, "admin_verification_failed");

  // /admin access control & KPI role filter integrity
  const unauthAdmin = await handleFetch(makeReq("/admin"), env);
  assert.equal(unauthAdmin.status, 302);
  assert.ok((unauthAdmin.headers.get("Location") || "").endsWith("/#account"));

  const memberAdmin = await handleFetch(makeReq("/admin", { cookie: memberCookie }), env);
  assert.equal(memberAdmin.status, 403);

  const adminHtmlRes = await handleFetch(makeReq("/admin", { cookie: adminCookie }), env);
  assert.equal(adminHtmlRes.status, 200);
  const adminHtml = await adminHtmlRes.text();
  assert.ok(adminHtml.includes("kpi-admins-card"));
  assert.ok(adminHtml.includes('setUserFilter("admin")'));
});

test("Password reset expiration, pending note update, and revocation on password change or disable", async () => {
  const env = makeEnv();

  const regAdmin = await handleFetch(
    makeReq("/api/auth/register", {
      method: "POST",
      body: { username: "Hayden", password: "AdminPassword123!", adminCode: env.CHATDOG_ADMIN_PASSWORD }
    }),
    env
  );
  assert.equal(regAdmin.status, 201);
  const adminCookie = extractCookie(regAdmin);

  const regMember = await handleFetch(
    makeReq("/api/auth/register", {
      method: "POST",
      body: { username: "ResetLifecycleUser", password: "OldPassword1!" }
    }),
    env
  );
  assert.equal(regMember.status, 201);
  const memberData = await regMember.json();
  const memberCookie = extractCookie(regMember);

  // Submitting two pending forgot-password requests updates the single pending record's note
  const req1 = await handleFetch(
    makeReq("/api/auth/reset-requests", {
      method: "POST",
      body: { username: "ResetLifecycleUser", note: "first note" },
      ip: "198.51.100.10"
    }),
    env
  );
  assert.equal(req1.status, 200);
  const req2 = await handleFetch(
    makeReq("/api/auth/reset-requests", {
      method: "POST",
      body: { username: "ResetLifecycleUser", note: "updated note" },
      ip: "198.51.100.11"
    }),
    env
  );
  assert.equal(req2.status, 200);

  const listReqs = await handleFetch(makeReq("/api/admin/reset-requests", { cookie: adminCookie }), env);
  assert.equal(listReqs.status, 200);
  const reqsData = await listReqs.json();
  const pendingForUser = reqsData.requests.filter(r => r.username === "ResetLifecycleUser" && r.status === "pending");
  assert.equal(pendingForUser.length, 1);
  assert.equal(pendingForUser[0].note, "updated note");

  // Approve pending request -> open code works until expired
  const approveRes = await handleFetch(
    makeReq(`/api/admin/reset-requests/${pendingForUser[0].id}/approve`, {
      method: "POST",
      cookie: adminCookie,
      body: {}
    }),
    env
  );
  assert.equal(approveRes.status, 200);
  const approved = await approveRes.json();
  assert.ok(approved.resetCode);

  // User changes password via /api/auth/change-password -> open approved reset code must be revoked AND old session invalidated
  const changePw = await handleFetch(
    makeReq("/api/auth/change-password", {
      method: "POST",
      cookie: memberCookie,
      body: {
        currentPassword: "OldPassword1!",
        newPassword: "RotatedPassword2!",
        confirmPassword: "RotatedPassword2!"
      }
    }),
    env
  );
  assert.equal(changePw.status, 200);

  const staleSessionMe = await handleFetch(makeReq("/api/auth/me", { cookie: memberCookie }), env);
  assert.equal(staleSessionMe.status, 401);

  const redeemRevoked = await handleFetch(
    makeReq("/api/auth/reset-password", {
      method: "POST",
      body: {
        username: "ResetLifecycleUser",
        resetCode: approved.resetCode,
        newPassword: "ShouldFail3!",
        confirmPassword: "ShouldFail3!"
      },
      ip: "198.51.100.12"
    }),
    env
  );
  assert.equal(redeemRevoked.status, 401);

  // Direct reset code that expires in DB cannot be redeemed
  const directRes = await handleFetch(
    makeReq(`/api/admin/users/${memberData.user.id}/reset-code`, {
      method: "POST",
      cookie: adminCookie,
      body: {}
    }),
    env
  );
  assert.equal(directRes.status, 200);
  const directIssued = await directRes.json();

  await env.DB.prepare("UPDATE password_reset_requests SET code_expires_at = ? WHERE id = ?")
    .bind(Date.now() - 10_000, directIssued.id)
    .run();

  const redeemExpired = await handleFetch(
    makeReq("/api/auth/reset-password", {
      method: "POST",
      body: {
        username: "ResetLifecycleUser",
        resetCode: directIssued.resetCode,
        newPassword: "ExpiredShouldFail4!",
        confirmPassword: "ExpiredShouldFail4!"
      },
      ip: "198.51.100.13"
    }),
    env
  );
  assert.equal(redeemExpired.status, 401);

  // Disabling a member revokes any active reset code so re-enabling doesn't allow stale code redemption
  const directRes2 = await handleFetch(
    makeReq(`/api/admin/users/${memberData.user.id}/reset-code`, {
      method: "POST",
      cookie: adminCookie,
      body: {}
    }),
    env
  );
  assert.equal(directRes2.status, 200);
  const directIssued2 = await directRes2.json();

  const disableRes = await handleFetch(
    makeReq(`/api/admin/users/${memberData.user.id}`, {
      method: "PATCH",
      cookie: adminCookie,
      body: { status: "disabled" }
    }),
    env
  );
  assert.equal(disableRes.status, 200);

  const enableRes = await handleFetch(
    makeReq(`/api/admin/users/${memberData.user.id}`, {
      method: "PATCH",
      cookie: adminCookie,
      body: { status: "active" }
    }),
    env
  );
  assert.equal(enableRes.status, 200);

  const redeemAfterDisable = await handleFetch(
    makeReq("/api/auth/reset-password", {
      method: "POST",
      body: {
        username: "ResetLifecycleUser",
        resetCode: directIssued2.resetCode,
        newPassword: "DisabledRevoked5!",
        confirmPassword: "DisabledRevoked5!"
      },
      ip: "198.51.100.14"
    }),
    env
  );
  assert.equal(redeemAfterDisable.status, 401);
});

test("Chat handles missing key (503), rate limit (429), 503 failover & continuation filtering part.thought", async () => {
  const env = makeEnv();
  const regRes = await handleFetch(
    makeReq("/api/auth/register", { method: "POST", body: { username: "ChatTester", password: "Password123!" } }),
    env
  );
  assert.equal(regRes.status, 201);
  const cookie = extractCookie(regRes);

  // Missing GEMINI_API_KEY -> 503 service_not_configured
  const noKeyRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "chat", messages: [{ role: "user", content: "hello" }] }
    }),
    makeEnv({ DB: env.DB, GEMINI_API_KEY: "" })
  );
  assert.equal(noKeyRes.status, 503);
  assert.equal((await noKeyRes.json()).error.code, "service_not_configured");

  // Upstream 429 across models -> 429 rate_limited
  const rateLimitFetch = async () => new Response("rate limited", { status: 429 });
  const upstream429 = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "chat", messages: [{ role: "user", content: "hi" }] }
    }),
    env,
    rateLimitFetch
  );
  assert.equal(upstream429.status, 429);
  assert.equal((await upstream429.json()).error.code, "rate_limited");

  // 503 on gemini-3.5-flash-lite (low) -> retries once then fails over to gemini-helium and filters part.thought on MAX_TOKENS continuation
  const seenModels = [];
  let continuationBody = null;
  const failoverAndContinueFetch = async (url, init) => {
    const parsed = JSON.parse(init.body);
    if (url.includes("/models/gemini-3.5-flash-lite:generateContent")) {
      seenModels.push("lite");
      assert.equal(parsed.generationConfig.thinkingConfig?.thinkingLevel, "low");
      assert.equal(parsed.generationConfig.maxOutputTokens, 8192);
      return new Response("busy", { status: 503 });
    }
    if (url.includes("/models/gemini-helium:generateContent")) {
      seenModels.push("helium");
      assert.equal(parsed.generationConfig.thinkingConfig?.thinkingLevel, "low");
      if (parsed.contents.length === 1) {
        return new Response(
          JSON.stringify({
            candidates: [
              {
                finishReason: "MAX_TOKENS",
                content: {
                  parts: [
                    { text: "internal secret reasoning", thought: true },
                    { text: "Part A " }
                  ]
                }
              }
            ]
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      continuationBody = parsed;
      return new Response(
        JSON.stringify({
          candidates: [
            {
              finishReason: "STOP",
              content: { parts: [{ text: "Part B" }] }
            }
          ]
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    return new Response("unexpected model", { status: 500 });
  };

  const chatOk = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "chat", thinkingEffort: "minimal", messages: [{ role: "user", content: "Explain deployment" }] }
    }),
    env,
    failoverAndContinueFetch
  );
  assert.equal(chatOk.status, 200);
  const chatData = await chatOk.json();
  assert.equal(chatData.ok, true);
  assert.equal(chatData.model, "gemini-helium");
  assert.equal(chatData.thinkingLevel, "low");
  assert.equal(chatData.reply, "Part A Part B");
  assert.deepEqual(seenModels, ["lite", "lite", "helium", "helium"]);
  const serializedContinuation = JSON.stringify(continuationBody);
  assert.equal(serializedContinuation.includes("internal secret reasoning"), false);
  assert.equal(serializedContinuation.includes("Part A "), true);
});

test("Batch import prevents long-prefix ID collisions, rejects 17-byte salt, and preserves existing admin role", async () => {
  const env = makeEnv();

  const regAdmin = await handleFetch(
    makeReq("/api/auth/register", {
      method: "POST",
      body: { username: "Hayden", password: "AdminPassword123!", adminCode: env.CHATDOG_ADMIN_PASSWORD }
    }),
    env
  );
  assert.equal(regAdmin.status, 201);
  const adminCookie = extractCookie(regAdmin);

  const salt32Bytes = crypto.getRandomValues(new Uint8Array(32));
  const salt32 = toBase64(salt32Bytes);
  const hash32 = toBase64(await hashPasswordV2("CoAdminPass1!", salt32Bytes));
  const now = Date.now();

  // Reject 17-byte salt
  const badSaltRes = await handleFetch(
    makeReq("/api/admin/import-local-batch", {
      method: "POST",
      cookie: adminCookie,
      body: {
        adminCode: env.CHATDOG_ADMIN_PASSWORD,
        accounts: [{ username: "BadSaltUser", salt: toBase64(new Uint8Array(17)), hash: hash32, createdAt: now }],
        histories: [],
        localValues: [],
        expectedConversations: 0,
        expectedArchiveCount: 0
      }
    }),
    env
  );
  assert.equal(badSaltRes.status, 400);
  assert.equal((await badSaltRes.json()).error.code, "invalid_account_record");

  // First import creates CoAdmin; promote CoAdmin to admin manually
  const sharedLongPrefix = "chatdog.threads.very_long_shared_prefix_that_exceeds_36_chars_";
  const firstImport = await handleFetch(
    makeReq("/api/admin/import-local-batch", {
      method: "POST",
      cookie: adminCookie,
      body: {
        adminCode: env.CHATDOG_ADMIN_PASSWORD,
        accounts: [{ username: "CoAdmin", salt: salt32, hash: hash32, createdAt: now - 5000 }],
        histories: [
          {
            username: "CoAdmin",
            entries: [
              {
                key: `${sharedLongPrefix}entry_alpha`,
                value: [{ title: "Alpha", messages: [{ role: "user", content: "Hi A" }, { role: "assistant", content: "Ok A" }] }]
              },
              {
                key: `${sharedLongPrefix}entry_beta`,
                value: [{ title: "Beta", messages: [{ role: "user", content: "Hi B" }, { role: "assistant", content: "Ok B" }] }]
              }
            ]
          }
        ],
        localValues: [],
        expectedConversations: 2,
        expectedArchiveCount: 0
      }
    }),
    env
  );
  assert.equal(firstImport.status, 200);
  const import1Data = await firstImport.json();
  assert.equal(import1Data.imported.conversations, 2);
  assert.equal(import1Data.verified.conversations, 2);

  await env.DB.prepare("UPDATE users SET role = 'admin' WHERE username = 'CoAdmin'").run();

  // Re-importing identical CoAdmin must preserve existing admin role and keep conversation count at 2 (0 new inserts)
  resetRateLimitsForTests();
  const secondImport = await handleFetch(
    makeReq("/api/admin/import-local-batch", {
      method: "POST",
      cookie: adminCookie,
      body: {
        adminCode: env.CHATDOG_ADMIN_PASSWORD,
        accounts: [{ username: "CoAdmin", salt: salt32, hash: hash32, createdAt: now - 5000 }],
        histories: [
          {
            username: "CoAdmin",
            entries: [
              {
                key: `${sharedLongPrefix}entry_alpha`,
                value: [{ title: "Alpha", messages: [{ role: "user", content: "Hi A" }, { role: "assistant", content: "Ok A" }] }]
              },
              {
                key: `${sharedLongPrefix}entry_beta`,
                value: [{ title: "Beta", messages: [{ role: "user", content: "Hi B" }, { role: "assistant", content: "Ok B" }] }]
              }
            ]
          }
        ],
        localValues: [],
        expectedConversations: 2,
        expectedArchiveCount: 0
      }
    }),
    env
  );
  assert.equal(secondImport.status, 200);
  const import2Data = await secondImport.json();
  assert.equal(import2Data.imported.conversations, 0);
  assert.equal(import2Data.verified.conversations, 2);

  const coAdminRow = await env.DB.prepare("SELECT role FROM users WHERE username = 'CoAdmin' LIMIT 1").first();
  assert.equal(coAdminRow?.role, "admin");
});

test("Chat classifies Gemini 400 location restriction, invalid API key, and bad request distinctly", async () => {
  const env = makeEnv();
  const regRes = await handleFetch(
    makeReq("/api/auth/register", { method: "POST", body: { username: "GeoTester", password: "Password123!" } }),
    env
  );
  assert.equal(regRes.status, 201);
  const cookie = extractCookie(regRes);

  // 1) Region blocked (e.g. HKG node -> 400 FAILED_PRECONDITION) fast-fails with 503 region_unsupported
  let regionAttempts = 0;
  const regionBlockedFetch = async () => {
    regionAttempts += 1;
    return new Response(
      JSON.stringify({
        error: {
          code: 400,
          message: "User location is not supported for the API use.",
          status: "FAILED_PRECONDITION"
        }
      }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  };
  const regionRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "chat", messages: [{ role: "user", content: "hi" }] }
    }),
    env,
    regionBlockedFetch
  );
  assert.equal(regionRes.status, 503);
  assert.equal((await regionRes.json()).error.code, "region_unsupported");
  assert.equal(regionAttempts, 1);

  // 2) Invalid API key returned as HTTP 400 -> 502 api_key_rejected
  const badKeyFetch = async () =>
    new Response(
      JSON.stringify({
        error: {
          code: 400,
          message: "API key not valid. Please pass a valid API key.",
          status: "INVALID_ARGUMENT"
        }
      }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  const badKeyRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "chat", messages: [{ role: "user", content: "hi" }] }
    }),
    env,
    badKeyFetch
  );
  assert.equal(badKeyRes.status, 502);
  assert.equal((await badKeyRes.json()).error.code, "api_key_rejected");

  // 3) Genuine malformed prompt / INVALID_ARGUMENT -> 400 gemini_bad_request
  const badPromptFetch = async () =>
    new Response(
      JSON.stringify({
        error: {
          code: 400,
          message: "Invalid contents payload",
          status: "INVALID_ARGUMENT"
        }
      }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  const badPromptRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "chat", messages: [{ role: "user", content: "hi" }] }
    }),
    env,
    badPromptFetch
  );
  assert.equal(badPromptRes.status, 400);
  assert.equal((await badPromptRes.json()).error.code, "gemini_bad_request");
});

test("Chat SSE streaming: mode-aware fast model order, thought filtering, pre-commit 503 failover, continuation & easter egg", async () => {
  const env = makeEnv();
  const regRes = await handleFetch(
    makeReq("/api/auth/register", { method: "POST", body: { username: "StreamTester", password: "Password123!" } }),
    env
  );
  assert.equal(regRes.status, 201);
  const cookie = extractCookie(regRes);

  const parseSseEvents = async res => {
    const raw = await res.text();
    const events = [];
    for (const block of raw.split(/\r?\n\r?\n/)) {
      const dataLines = block
        .split(/\r?\n/)
        .filter(line => line.startsWith("data:"))
        .map(line => line.slice(5).trimStart());
      if (dataLines.length) events.push(JSON.parse(dataLines.join("\n")));
    }
    return events;
  };

  const makeSseResponse = frames => {
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      start(ctrl) {
        for (const frame of frames) {
          ctrl.enqueue(encoder.encode(`data: ${JSON.stringify(frame)}\n\n`));
        }
        ctrl.close();
      }
    });
    return new Response(stream, {
      status: 200,
      headers: { "Content-Type": "text/event-stream; charset=utf-8" }
    });
  };

  // 1) Easter egg streams immediately without upstream fetch
  let eggCalls = 0;
  const eggStreamRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "chat", stream: true, messages: [{ role: "user", content: "聽唔聽到個 announcement" }] }
    }),
    env,
    async () => {
      eggCalls += 1;
      return new Response("unexpected", { status: 500 });
    }
  );
  assert.equal(eggStreamRes.status, 200);
  assert.match(eggStreamRes.headers.get("Content-Type") || "", /text\/event-stream/);
  const eggEvents = await parseSseEvents(eggStreamRes);
  assert.equal(eggCalls, 0);
  assert.equal(eggEvents[0].type, "delta");
  assert.equal(eggEvents[0].text, "喂!我聽唔到announcement 啊!");
  assert.equal(eggEvents[1].type, "done");

  // 2) Chat mode (default low) uses 15-RPM gemini-3.5-flash-lite WITH thinkingLevel: low & strips part.thought
  const chatCalls = [];
  const fastChatFetch = async (url, init) => {
    chatCalls.push({ url, body: JSON.parse(init.body) });
    return makeSseResponse([
      { candidates: [{ content: { parts: [{ text: "secret thought", thought: true }] } }] },
      { candidates: [{ content: { parts: [{ text: "你好，" }] } }] },
      { candidates: [{ finishReason: "STOP", content: { parts: [{ text: "即刻答你！" }] } }] }
    ]);
  };
  const chatStreamRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "chat", stream: true, messages: [{ role: "user", content: "Hello" }] }
    }),
    env,
    fastChatFetch
  );
  assert.equal(chatStreamRes.status, 200);
  const chatEvents = await parseSseEvents(chatStreamRes);
  assert.equal(chatCalls.length, 1);
  assert.ok(chatCalls[0].url.includes("/models/gemini-3.5-flash-lite:streamGenerateContent?alt=sse"));
  assert.equal(chatCalls[0].body.generationConfig.thinkingConfig?.thinkingLevel, "low");
  assert.equal(chatCalls[0].body.generationConfig.maxOutputTokens, 8192);
  const chatText = chatEvents
    .filter(e => e.type === "delta")
    .map(e => e.text)
    .join("");
  assert.equal(chatText, "你好，即刻答你！");
  assert.equal(chatText.includes("secret thought"), false);
  const chatDone = chatEvents.find(e => e.type === "done");
  assert.equal(chatDone?.model, "gemini-3.5-flash-lite");
  assert.equal(chatDone?.thinkingLevel, "low");

  // 3) Deep thinking (high) tries gemini-4-hydrogen (xhigh), gemini-helium (xhigh), fails over on 503 to gemini-3.8-flash (high), and streams MAX_TOKENS continuation
  const taskUrls = [];
  let task38Calls = 0;
  const taskFailoverFetch = async (url, init) => {
    taskUrls.push({ url, config: JSON.parse(init.body).generationConfig });
    if (
      url.includes("/models/gemini-4-hydrogen:streamGenerateContent") ||
      url.includes("/models/gemini-helium:streamGenerateContent")
    ) {
      return new Response("overloaded", { status: 503 });
    }
    if (url.includes("/models/gemini-3.8-flash:streamGenerateContent")) {
      task38Calls += 1;
      if (task38Calls === 1) {
        return makeSseResponse([
          { candidates: [{ finishReason: "MAX_TOKENS", content: { parts: [{ text: "第一步：" }] } }] }
        ]);
      }
      return makeSseResponse([
        { candidates: [{ finishReason: "STOP", content: { parts: [{ text: "完成！" }] } }] }
      ]);
    }
    return new Response("unexpected", { status: 500 });
  };

  const taskStreamRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "task", stream: true, thinkingEffort: "high", messages: [{ role: "user", content: "幫我拆解計劃" }] }
    }),
    env,
    taskFailoverFetch
  );
  assert.equal(taskStreamRes.status, 200);
  const taskEvents = await parseSseEvents(taskStreamRes);
  assert.ok(taskUrls[0].url.includes("/models/gemini-4-hydrogen:streamGenerateContent"));
  assert.equal(taskUrls[0].config.thinkingConfig?.thinkingLevel, "xhigh");
  assert.ok(taskUrls[1].url.includes("/models/gemini-helium:streamGenerateContent"));
  assert.equal(taskUrls[1].config.thinkingConfig?.thinkingLevel, "xhigh");
  const fallback38Call = taskUrls.find(u => u.url.includes("/models/gemini-3.8-flash:streamGenerateContent"));
  assert.ok(fallback38Call);
  assert.equal(fallback38Call.config.thinkingConfig?.thinkingLevel, "high");
  const taskText = taskEvents
    .filter(e => e.type === "delta")
    .map(e => e.text)
    .join("");
  assert.equal(taskText, "第一步：完成！");
  assert.equal(taskEvents.find(e => e.type === "done")?.model, "gemini-3.8-flash");
  assert.equal(taskEvents.find(e => e.type === "done")?.thinkingLevel, "high");
});

test("Chat thinkingEffort: validation, model routing, minimal clamping on failover, and frontend UI presence", async () => {
  const env = makeEnv();
  const regRes = await handleFetch(
    makeReq("/api/auth/register", { method: "POST", body: { username: "EffortTester", password: "Password123!" } }),
    env
  );
  assert.equal(regRes.status, 201);
  const cookie = extractCookie(regRes);

  const parseSseEvents = async res => {
    const raw = await res.text();
    const events = [];
    for (const block of raw.split(/\r?\n\r?\n/)) {
      const dataLines = block
        .split(/\r?\n/)
        .filter(line => line.startsWith("data:"))
        .map(line => line.slice(5).trimStart());
      if (dataLines.length) events.push(JSON.parse(dataLines.join("\n")));
    }
    return events;
  };

  const makeSseResponse = frames => {
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      start(ctrl) {
        for (const frame of frames) {
          ctrl.enqueue(encoder.encode(`data: ${JSON.stringify(frame)}\n\n`));
        }
        ctrl.close();
      }
    });
    return new Response(stream, {
      status: 200,
      headers: { "Content-Type": "text/event-stream; charset=utf-8" }
    });
  };

  // 1) Invalid thinkingEffort values are rejected with 400 invalid_thinking_effort
  for (const badEffort of ["ultra", 123]) {
    const badRes = await handleFetch(
      makeReq("/api/chat", {
        method: "POST",
        cookie,
        body: { mode: "chat", thinkingEffort: badEffort, messages: [{ role: "user", content: "hi" }] }
      }),
      env,
      async () => new Response("should not call upstream", { status: 500 })
    );
    assert.equal(badRes.status, 400);
    assert.equal((await badRes.json()).error.code, "invalid_thinking_effort");
  }

  // 2) low (DOG Lite, plus legacy minimal alias): 15-RPM gemini-3.5-flash-lite (low) -> gemini-helium (low) -> gemini-3.8-flash (low) on 429/503
  const minimalCalls = [];
  const minimalFailoverFetch = async (url, init) => {
    minimalCalls.push({ url, config: JSON.parse(init.body).generationConfig });
    if (url.includes("/models/gemini-3.8-flash:streamGenerateContent")) {
      return makeSseResponse([
        { candidates: [{ finishReason: "STOP", content: { parts: [{ text: "fallback-38-ok" }] } }] }
      ]);
    }
    return new Response("busy", { status: 429 });
  };
  const minimalRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "chat", stream: true, thinkingEffort: "minimal", messages: [{ role: "user", content: "hi" }] }
    }),
    env,
    minimalFailoverFetch
  );
  assert.equal(minimalRes.status, 200);
  const minimalEvents = await parseSseEvents(minimalRes);
  const minimalModels = minimalCalls.map(c => c.url.match(/\/models\/([^:?/]+)/)?.[1]);
  assert.deepEqual(minimalModels, ["gemini-3.5-flash-lite", "gemini-helium", "gemini-3.8-flash"]);
  assert.equal(minimalCalls[0].config.thinkingConfig?.thinkingLevel, "low");
  assert.equal(minimalCalls[1].config.thinkingConfig?.thinkingLevel, "low");
  assert.equal(minimalCalls[2].config.thinkingConfig?.thinkingLevel, "low");
  const minimalDone = minimalEvents.find(e => e.type === "done");
  assert.equal(minimalDone?.model, "gemini-3.8-flash");
  assert.equal(minimalDone?.thinkingEffort, "low");
  assert.equal(minimalDone?.thinkingLevel, "low");

  // 3) low (DOG Lite): 15-RPM gemini-3.5-flash-lite with thinkingLevel: low
  const lowCalls = [];
  const lowRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "chat", stream: true, thinkingEffort: "low", messages: [{ role: "user", content: "brief" }] }
    }),
    env,
    async (url, init) => {
      lowCalls.push({ url, config: JSON.parse(init.body).generationConfig });
      return makeSseResponse([
        { candidates: [{ finishReason: "STOP", content: { parts: [{ text: "low-ok" }] } }] }
      ]);
    }
  );
  assert.equal(lowRes.status, 200);
  const lowDone = (await parseSseEvents(lowRes)).find(e => e.type === "done");
  assert.equal(lowCalls.length, 1);
  assert.ok(lowCalls[0].url.includes("/models/gemini-3.5-flash-lite:"));
  assert.equal(lowCalls[0].config.thinkingConfig?.thinkingLevel, "low");
  assert.equal(lowDone?.model, "gemini-3.5-flash-lite");
  assert.equal(lowDone?.thinkingEffort, "low");
  assert.equal(lowDone?.thinkingLevel, "low");

  // 4) medium (DOG Pro): gemini-helium with thinkingLevel: medium (non-streaming JSON check)
  const mediumCalls = [];
  const mediumRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "chat", thinkingEffort: "medium", messages: [{ role: "user", content: "analyze" }] }
    }),
    env,
    async (url, init) => {
      mediumCalls.push({ url, config: JSON.parse(init.body).generationConfig });
      return new Response(
        JSON.stringify({
          candidates: [{ finishReason: "STOP", content: { parts: [{ text: "medium-ok" }] } }]
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
  );
  assert.equal(mediumRes.status, 200);
  assert.equal(mediumCalls.length, 1);
  assert.ok(mediumCalls[0].url.includes("/models/gemini-helium:generateContent"));
  assert.equal(mediumCalls[0].config.thinkingConfig?.thinkingLevel, "medium");
  const mediumJson = await mediumRes.json();
  assert.equal(mediumJson.reply, "medium-ok");
  assert.equal(mediumJson.model, "gemini-helium");
  assert.equal(mediumJson.thinkingEffort, "medium");
  assert.equal(mediumJson.thinkingLevel, "medium");

  // 5) high (深度思考／最高檔): gemini-4-hydrogen (xhigh) -> fallback gemini-helium (xhigh), also accepts body.effort alias
  const highCalls = [];
  const highRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "chat", stream: true, effort: "high", messages: [{ role: "user", content: "deep proof" }] }
    }),
    env,
    async (url, init) => {
      highCalls.push({ url, config: JSON.parse(init.body).generationConfig });
      if (url.includes("/models/gemini-4-hydrogen:")) {
        return new Response("rate limited", { status: 429 });
      }
      return makeSseResponse([
        { candidates: [{ finishReason: "STOP", content: { parts: [{ text: "high-ok" }] } }] }
      ]);
    }
  );
  assert.equal(highRes.status, 200);
  const highEvents = await parseSseEvents(highRes);
  assert.equal(highCalls.length, 2);
  assert.ok(highCalls[0].url.includes("/models/gemini-4-hydrogen:streamGenerateContent"));
  assert.equal(highCalls[0].config.thinkingConfig?.thinkingLevel, "xhigh");
  assert.ok(highCalls[1].url.includes("/models/gemini-helium:streamGenerateContent"));
  assert.equal(highCalls[1].config.thinkingConfig?.thinkingLevel, "xhigh");
  const highDone = highEvents.find(e => e.type === "done");
  assert.equal(highDone?.model, "gemini-helium");
  assert.equal(highDone?.thinkingEffort, "high");
  assert.equal(highDone?.thinkingLevel, "xhigh");

  // 5b) high primary success uses gemini-4-hydrogen directly with xhigh
  const hydrogenDirectCalls = [];
  const hydrogenDirectRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "chat", thinkingEffort: "high", messages: [{ role: "user", content: "deep direct" }] }
    }),
    env,
    async (url, init) => {
      hydrogenDirectCalls.push({ url, config: JSON.parse(init.body).generationConfig });
      return new Response(
        JSON.stringify({
          candidates: [{ finishReason: "STOP", content: { parts: [{ text: "hydrogen-xhigh-ok" }] } }]
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
  );
  assert.equal(hydrogenDirectRes.status, 200);
  assert.equal(hydrogenDirectCalls.length, 1);
  assert.ok(hydrogenDirectCalls[0].url.includes("/models/gemini-4-hydrogen:generateContent"));
  assert.equal(hydrogenDirectCalls[0].config.thinkingConfig?.thinkingLevel, "xhigh");
  const hydrogenDirectJson = await hydrogenDirectRes.json();
  assert.equal(hydrogenDirectJson.model, "gemini-4-hydrogen");
  assert.equal(hydrogenDirectJson.thinkingLevel, "xhigh");

  // 5c) medium (DOG Pro) fails over from gemini-helium -> gemini-4-hydrogen (medium) on AbortError/429 inside SSE with keepalive comment
  const mediumFallbackCalls = [];
  const mediumFallbackRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "chat", stream: true, thinkingEffort: "medium", messages: [{ role: "user", content: "pro fallback" }] }
    }),
    env,
    async (url, init) => {
      mediumFallbackCalls.push({ url, config: JSON.parse(init.body).generationConfig });
      if (url.includes("/models/gemini-helium:")) {
        throw Object.assign(new Error("aborted"), { name: "AbortError" });
      }
      return makeSseResponse([
        { candidates: [{ finishReason: "STOP", content: { parts: [{ text: "pro-fallback-hydrogen" }] } }] }
      ]);
    }
  );
  assert.equal(mediumFallbackRes.status, 200);
  const rawMediumSse = await mediumFallbackRes.text();
  assert.ok(rawMediumSse.includes(": connected"));
  assert.equal(mediumFallbackCalls.length, 2);
  assert.ok(mediumFallbackCalls[0].url.includes("/models/gemini-helium:"));
  assert.ok(mediumFallbackCalls[1].url.includes("/models/gemini-4-hydrogen:"));
  assert.equal(mediumFallbackCalls[1].config.thinkingConfig?.thinkingLevel, "medium");
  assert.ok(rawMediumSse.includes('"model":"gemini-4-hydrogen"'));

  // 5d) high (DOG Ultra) emits SSE error event cleanly if all 4 fallback tiers abort
  const allAbortModels = [];
  const allAbortRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "chat", stream: true, thinkingEffort: "high", messages: [{ role: "user", content: "all abort" }] }
    }),
    env,
    async url => {
      allAbortModels.push(url.match(/\/models\/([^:?/]+)/)?.[1]);
      throw Object.assign(new Error("timeout"), { name: "AbortError" });
    }
  );
  assert.equal(allAbortRes.status, 200);
  const allAbortEvents = await parseSseEvents(allAbortRes);
  assert.deepEqual(allAbortModels, ["gemini-4-hydrogen", "gemini-helium", "gemini-3.8-flash", "gemini-3.5-flash-lite"]);
  assert.equal(allAbortEvents.find(e => e.type === "error")?.code, "upstream_timeout");

  // 6) Frontend assets include effort levels (low/medium/high) + DOG Bark image mode & persistence hook
  assert.ok(PUBLIC_INDEX_HTML.includes('id="account-effort-bar"'));
  assert.equal((PUBLIC_INDEX_HTML.match(/role="menuitemradio" data-effort="/g) || []).length, 4);
  assert.ok(PUBLIC_INDEX_HTML.includes('data-effort="low"'));
  assert.ok(PUBLIC_INDEX_HTML.includes('data-effort="medium"'));
  assert.ok(PUBLIC_INDEX_HTML.includes('data-effort="high"'));
  assert.ok(PUBLIC_INDEX_HTML.includes('data-effort="image"'));
  assert.equal(PUBLIC_INDEX_HTML.includes('data-effort="minimal"'), false);
  assert.ok(CLIENT_SOURCE.includes("EFFORT_STORAGE_KEY"));
  assert.ok(PUBLIC_APP_JS.includes("thinkingEffort"));
});

test("Multimodal chat attachments, /api/transcribe voice transcription, and D1 attachment metadata", async () => {
  const env = makeEnv();
  const regRes = await handleFetch(
    makeReq("/api/auth/register", { method: "POST", body: { username: "MediaTester", password: "Password123!" } }),
    env
  );
  assert.equal(regRes.status, 201);
  const cookie = extractCookie(regRes);

  const tinyPngB64 =
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aK1cAAAAASUVORK5CYII=";
  const tinyPdfB64 = Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF").toString("base64");
  const tinyAudioB64 = Buffer.from("RIFFxxxxWAVEfmt ").toString("base64");

  // 1) Photo-only message (empty text content allowed when attachments present) + text file + PDF
  let capturedPayload = null;
  const multimodalRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: {
        mode: "chat",
        thinkingEffort: "minimal",
        messages: [
          {
            role: "user",
            content: "",
            attachments: [
              { kind: "image", name: "snap.png", mimeType: "image/png", data: tinyPngB64 },
              { kind: "text", name: "notes.md", mimeType: "text/markdown", text: "# Todo\nShip ChatDOG" },
              { kind: "file", name: "doc.pdf", mimeType: "application/pdf", data: tinyPdfB64 }
            ]
          }
        ]
      }
    }),
    env,
    async (_url, init) => {
      capturedPayload = JSON.parse(init.body);
      return new Response(
        JSON.stringify({
          candidates: [{ finishReason: "STOP", content: { parts: [{ text: "收到圖片同檔案！" }] } }]
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
  );
  assert.equal(multimodalRes.status, 200);
  const multiJson = await multimodalRes.json();
  assert.equal(multiJson.reply, "收到圖片同檔案！");
  const sentParts = capturedPayload.contents[0].parts;
  assert.ok(sentParts.some(p => p.inlineData?.mimeType === "image/png" && p.inlineData?.data === tinyPngB64));
  assert.ok(sentParts.some(p => p.inlineData?.mimeType === "application/pdf" && p.inlineData?.data === tinyPdfB64));
  assert.ok(sentParts.some(p => typeof p.text === "string" && p.text.includes("[附帶檔案：notes.md") && p.text.includes("Ship ChatDOG")));

  // 2) Reject unsupported binary MIME, >5 attachments, and assistant attachments
  const badMimeRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: {
        mode: "chat",
        messages: [
          {
            role: "user",
            content: "check",
            attachments: [{ kind: "file", name: "bad.exe", mimeType: "application/x-msdownload", data: tinyPdfB64 }]
          }
        ]
      }
    }),
    env,
    async () => new Response("unexpected", { status: 500 })
  );
  assert.equal(badMimeRes.status, 400);
  assert.equal((await badMimeRes.json()).error.code, "unsupported_attachment_type");

  const tooManyRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: {
        mode: "chat",
        messages: [
          {
            role: "user",
            content: "many",
            attachments: Array.from({ length: 6 }, (_, i) => ({
              kind: "text",
              name: `f${i}.txt`,
              mimeType: "text/plain",
              text: "ok"
            }))
          }
        ]
      }
    }),
    env,
    async () => new Response("unexpected", { status: 500 })
  );
  assert.equal(tooManyRes.status, 400);
  assert.equal((await tooManyRes.json()).error.code, "invalid_attachment");

  // 3) /api/transcribe enforces auth, validates audio MIME/base64, normalizes codecs, and returns transcript
  const unauthTranscribe = await handleFetch(
    makeReq("/api/transcribe", {
      method: "POST",
      body: { mimeType: "audio/webm", data: tinyAudioB64 }
    }),
    env
  );
  assert.equal(unauthTranscribe.status, 401);

  const badAudioType = await handleFetch(
    makeReq("/api/transcribe", {
      method: "POST",
      cookie,
      body: { mimeType: "image/png", data: tinyAudioB64 }
    }),
    env
  );
  assert.equal(badAudioType.status, 400);
  assert.equal((await badAudioType.json()).error.code, "unsupported_audio_type");

  let transcribeSentBody = null;
  const transcribeOk = await handleFetch(
    makeReq("/api/transcribe", {
      method: "POST",
      cookie,
      body: { mimeType: "audio/webm;codecs=opus", data: tinyAudioB64, language: "zh-Hant" }
    }),
    env,
    async (_url, init) => {
      transcribeSentBody = JSON.parse(init.body);
      return new Response(
        JSON.stringify({
          candidates: [{ finishReason: "STOP", content: { parts: [{ text: "你好世界" }] } }]
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
  );
  assert.equal(transcribeOk.status, 200);
  const transcribeJson = await transcribeOk.json();
  assert.equal(transcribeJson.ok, true);
  assert.equal(transcribeJson.text, "你好世界");
  assert.equal(transcribeSentBody.contents[0].parts[1].inlineData.mimeType, "audio/webm");

  // 4) Conversations API persists sanitized attachment metadata & strips unsafe preview URIs
  const convId = "conv-media-test-1";
  const saveConvRes = await handleFetch(
    makeReq("/api/conversations", {
      method: "POST",
      cookie,
      body: {
        id: convId,
        mode: "chat",
        messages: [
          {
            role: "user",
            content: "",
            at: Date.now(),
            attachments: [
              {
                name: "snap.png",
                kind: "image",
                mimeType: "image/png",
                size: 120,
                preview: `data:image/png;base64,${tinyPngB64}`
              },
              {
                name: "evil.txt",
                kind: "text",
                mimeType: "text/plain",
                size: 20,
                preview: "javascript:alert(1)"
              }
            ]
          },
          { role: "assistant", content: "已收到圖片！", at: Date.now() }
        ]
      }
    }),
    env
  );
  assert.equal(saveConvRes.status, 200);

  const listRes = await handleFetch(makeReq("/api/conversations?mode=chat", { cookie }), env);
  assert.equal(listRes.status, 200);
  const savedConv = (await listRes.json()).conversations.find(c => c.id === convId);
  assert.ok(savedConv);
  assert.equal(savedConv.title, "📎 snap.png");
  assert.equal(savedConv.messages[0].attachments.length, 2);
  assert.equal(savedConv.messages[0].attachments[0].preview, `data:image/png;base64,${tinyPngB64}`);
  assert.equal(savedConv.messages[0].attachments[1].preview, undefined);

  // 5) Frontend assets contain redesigned composer controls, DOG-branded model labels (no Flash labels) & /api/transcribe hook
  assert.ok(PUBLIC_INDEX_HTML.includes('id="account-composer-shell"'));
  assert.ok(PUBLIC_INDEX_HTML.includes('id="account-attach-btn"'));
  assert.ok(PUBLIC_INDEX_HTML.includes('id="account-add-photo"'));
  assert.ok(PUBLIC_INDEX_HTML.includes('id="account-add-file"'));
  assert.ok(PUBLIC_INDEX_HTML.includes('id="account-effort-trigger"'));
  assert.ok(PUBLIC_INDEX_HTML.includes('id="account-voice-btn"'));
  assert.ok(PUBLIC_INDEX_HTML.includes('id="account-ai-voice-btn"'));
  assert.equal(PUBLIC_INDEX_HTML.includes("account-mode-quick-btn"), false);
  assert.equal(PUBLIC_APP_JS.includes("account-mode-quick-btn"), false);
  assert.ok(PUBLIC_INDEX_HTML.includes("DOG Lite"));
  assert.ok(PUBLIC_INDEX_HTML.includes("DOG Pro"));
  assert.ok(PUBLIC_INDEX_HTML.includes("DOG Ultra"));
  assert.equal(PUBLIC_INDEX_HTML.includes("DOG Swift"), false);
  assert.equal(/flash/i.test(PUBLIC_INDEX_HTML), false);
  assert.ok(PUBLIC_APP_JS.includes("DOG Lite"));
  assert.ok(PUBLIC_APP_JS.includes("DOG Pro"));
  assert.ok(PUBLIC_APP_JS.includes("DOG Ultra"));
  assert.equal(PUBLIC_APP_JS.includes("DOG Swift"), false);
  assert.equal(/flash/i.test(PUBLIC_APP_JS), false);
  assert.ok(PUBLIC_APP_JS.includes("/api/transcribe"));
});

test("Audit hardening: HTML conditional headers, /admin HEAD/405, inline SSE error, security oracles, conv IDs & frontend parity", async () => {
  // 1) serveHtmlAsset strips client If-None-Match / Range so Cloudflare Static Assets never returns 304/206 un-upgraded HTML
  let seenAssetHeaders = null;
  const env = makeEnv({
    ASSETS: {
      async fetch(req) {
        seenAssetHeaders = {
          ifNoneMatch: req.headers.get("If-None-Match"),
          range: req.headers.get("Range")
        };
        if (req.headers.get("If-None-Match") || req.headers.get("Range")) {
          return new Response(null, { status: 304 });
        }
        return new Response(PUBLIC_INDEX_HTML, {
          status: 200,
          headers: { "Content-Type": "text/html; charset=utf-8" }
        });
      }
    }
  });
  const htmlReq = new Request(ORIGIN + "/", {
    method: "GET",
    headers: { "If-None-Match": '"stale-etag"', Range: "bytes=0-15" }
  });
  const htmlRes = await handleFetch(htmlReq, env);
  assert.equal(htmlRes.status, 200);
  assert.equal(seenAssetHeaders?.ifNoneMatch, null);
  assert.equal(seenAssetHeaders?.range, null);
  assert.ok(htmlRes.headers.get("Content-Security-Policy"));
  assert.equal(htmlRes.headers.get("Cache-Control"), "no-store");

  // 2) Admin routes restrict methods to GET/HEAD and return empty body for HEAD
  const postAdmin = await handleFetch(makeReq("/admin", { method: "POST", body: {} }), env);
  assert.equal(postAdmin.status, 405);
  const regHayden = await handleFetch(
    makeReq("/api/auth/register", {
      method: "POST",
      body: { username: "Hayden", password: "AdminPassword123!", adminCode: env.CHATDOG_ADMIN_PASSWORD }
    }),
    env
  );
  assert.equal(regHayden.status, 201);
  const adminCookie = extractCookie(regHayden);
  const headAdmin = await handleFetch(makeReq("/admin", { method: "HEAD", cookie: adminCookie }), env);
  assert.equal(headAdmin.status, 200);
  assert.equal((await headAdmin.text()).length, 0);

  // 3) Admin import-local-batch checks admin session BEFORE adminCode (no unauthenticated adminCode oracle)
  const badCodeNoSession = await handleFetch(
    makeReq("/api/admin/import-local-batch", {
      method: "POST",
      body: { adminCode: "wrong-code", accounts: [], histories: [], localValues: [] }
    }),
    env
  );
  assert.equal(badCodeNoSession.status, 403);
  assert.equal((await badCodeNoSession.json()).error.code, "admin_only");

  // 4) Disabled 16-byte legacy account returns 409 password_upgrade_required (no pre-auth account_disabled oracle)
  const legacySalt = crypto.getRandomValues(new Uint8Array(16));
  const legacyKey = await crypto.subtle.importKey("raw", new TextEncoder().encode("OldPass999"), "PBKDF2", false, ["deriveBits"]);
  const legacyHash = new Uint8Array(
    await crypto.subtle.deriveBits({ name: "PBKDF2", salt: legacySalt, iterations: 310000, hash: "SHA-256" }, legacyKey, 256)
  );
  const now = Date.now();
  await env.DB.prepare(
    "INSERT INTO users (id,username,password_salt,password_hash,role,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?)"
  )
    .bind("legacy-disabled", "DisabledLegacy", toBase64(legacySalt), toBase64(legacyHash), "member", "disabled", now, now)
    .run();
  const disabledLegacyLogin = await handleFetch(
    makeReq("/api/auth/login", { method: "POST", body: { username: "DisabledLegacy", password: "wrong" } }),
    env
  );
  assert.equal(disabledLegacyLogin.status, 409);
  assert.equal((await disabledLegacyLogin.json()).error.code, "password_upgrade_required");

  // 5) Conversation ID validation rejects '.' / '..' / slash and scopes legacy history imports per user
  const regA = await handleFetch(makeReq("/api/auth/register", { method: "POST", body: { username: "UserA_conv", password: "Password123!" } }), env);
  const regB = await handleFetch(makeReq("/api/auth/register", { method: "POST", body: { username: "UserB_conv", password: "Password123!" } }), env);
  const cookieA = extractCookie(regA);
  const cookieB = extractCookie(regB);

  for (const badId of [".", "..", "a/b"]) {
    const badConv = await handleFetch(
      makeReq("/api/conversations", {
        method: "POST",
        cookie: cookieA,
        body: {
          id: badId,
          mode: "chat",
          messages: [
            { role: "user", content: "hi" },
            { role: "assistant", content: "hello" }
          ]
        }
      }),
      env
    );
    assert.equal(badConv.status, 400);
  }

  const legacyPayload = {
    legacyData: [
      { key: "chatdog.chat.history", value: [{ id: "thread-1", title: "Local Thread", prompt: "Q1", reply: "A1" }] }
    ]
  };
  const impA = await handleFetch(makeReq("/api/auth/import-history", { method: "POST", cookie: cookieA, body: legacyPayload }), env);
  const impB = await handleFetch(makeReq("/api/auth/import-history", { method: "POST", cookie: cookieB, body: legacyPayload }), env);
  assert.equal((await impA.json()).imported, 1);
  assert.equal((await impB.json()).imported, 1);

  // 6) Inline SSE error event triggers failover & rate_limited status instead of empty_reply
  const sseResponse = frames => {
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      start(ctrl) {
        for (const frame of frames) {
          ctrl.enqueue(encoder.encode(`data: ${JSON.stringify(frame)}\n\n`));
        }
        ctrl.close();
      }
    });
    return new Response(stream, {
      status: 200,
      headers: { "Content-Type": "text/event-stream; charset=utf-8" }
    });
  };
  const inlineErrModels = [];
  const sseInlineErrRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie: cookieA,
      body: { mode: "chat", stream: true, thinkingEffort: "low", messages: [{ role: "user", content: "hi" }] }
    }),
    env,
    async url => {
      inlineErrModels.push(url.match(/\/models\/([^:?/]+)/)?.[1]);
      if (url.includes("/models/gemini-3.5-flash-lite:")) {
        return sseResponse([{ error: { code: 429, status: "RESOURCE_EXHAUSTED", message: "quota" } }]);
      }
      return sseResponse([{ candidates: [{ finishReason: "STOP", content: { parts: [{ text: "rescued" }] } }] }]);
    }
  );
  assert.equal(sseInlineErrRes.status, 200);
  const sseInlineRaw = await sseInlineErrRes.text();
  assert.deepEqual(inlineErrModels, ["gemini-3.5-flash-lite", "gemini-helium"]);
  assert.ok(sseInlineRaw.includes("rescued"));

  const allInline429Res = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie: cookieA,
      body: { mode: "chat", stream: true, thinkingEffort: "low", messages: [{ role: "user", content: "hi" }] }
    }),
    env,
    async () => sseResponse([{ error: { code: 429, status: "RESOURCE_EXHAUSTED", message: "quota" } }])
  );
  assert.equal(allInline429Res.status, 200);
  assert.ok((await allInline429Res.text()).includes('"code":"rate_limited"'));

  // 7) Transcribe ignores prototype keys like 'toString' and fails over if 200 body has invalid JSON
  let seenPrompt = "";
  const tinyWavB64 = Buffer.from("RIFF0000WAVEfmt ").toString("base64");
  const transRes = await handleFetch(
    makeReq("/api/transcribe", {
      method: "POST",
      cookie: cookieA,
      body: { mimeType: "audio/wav", data: tinyWavB64, language: "toString" }
    }),
    env,
    async (url, init) => {
      const parsed = JSON.parse(init.body);
      seenPrompt = parsed.contents[0].parts[0].text;
      if (url.includes("/models/gemini-3.5-flash-lite:")) {
        return new Response("not-json", { status: 200, headers: { "Content-Type": "application/json" } });
      }
      return new Response(JSON.stringify({ candidates: [{ finishReason: "STOP", content: { parts: [{ text: "好清晰" }] } }] }), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });
    }
  );
  assert.equal(transRes.status, 200);
  assert.equal(seenPrompt.includes("native code"), false);
  const transJson = await transRes.json();
  assert.equal(transJson.text, "好清晰");
  assert.equal(transJson.model, "gemini-helium");

  // 8) Frontend regression markers for audit fixes
  assert.equal(PUBLIC_INDEX_HTML.includes('<section class="account-thread" id="account-thread" hidden></section>'), true);
  assert.ok(CLIENT_SOURCE.includes("ALLOWED_AUDIO_MIME_TYPES"));
  assert.ok(PUBLIC_APP_JS.includes("image/svg+xml"));
  assert.ok(CLIENT_SOURCE.includes("voiceSessionId"));
  assert.ok(CLIENT_SOURCE.includes("isSecSubmitting"));
  assert.ok(PUBLIC_APP_JS.includes("hiddenByNewChat"));
});

test("Authenticated workspace bootstrap eliminates landing-page flash on /admin return while preserving signed-out landing", async () => {
  const env = makeEnv();

  // 1) Signed-out GET / keeps landing page visible and workspace hidden
  const signedOutRes = await handleFetch(makeReq("/"), env);
  assert.equal(signedOutRes.status, 200);
  const signedOutHtml = await signedOutRes.text();
  assert.doesNotMatch(signedOutHtml, /<html\b[^>]*chatdog-boot-workspace/);
  assert.doesNotMatch(signedOutHtml, /id="chatdog-boot-user"/);
  assert.ok(signedOutHtml.includes('id="account-workspace" lang="zh-Hant" hidden'));

  // 2) Register admin and visit /admin -> check back-link href
  const regAdmin = await handleFetch(
    makeReq("/api/auth/register", {
      method: "POST",
      body: { username: "Hayden", password: "AdminPassword123!", adminCode: env.CHATDOG_ADMIN_PASSWORD }
    }),
    env
  );
  assert.equal(regAdmin.status, 201);
  const adminCookie = extractCookie(regAdmin);

  const adminRes = await handleFetch(makeReq("/admin", { cookie: adminCookie }), env);
  assert.equal(adminRes.status, 200);
  const adminHtml = await adminRes.text();
  assert.ok(adminHtml.includes('<a class="btn-link" href="/">← 返回 ChatDOG</a>'));

  // 3) Returning to / (and /api/app/) with valid session pre-hydrates workspace directly & hides landing page pre-paint
  for (const pathName of ["/", "/api/app/"]) {
    const returnRes = await handleFetch(makeReq(pathName, { cookie: adminCookie }), env);
    assert.equal(returnRes.status, 200);
    assert.equal(returnRes.headers.get("Cache-Control"), "no-store");
    const html = await returnRes.text();
    assert.match(html, /<html\b[^>]*class="chatdog-ui-open chatdog-boot-workspace"/);
    assert.ok(html.includes('id="account-workspace" lang="zh-Hant" aria-label='));
    assert.equal(html.includes('id="account-workspace" lang="zh-Hant" hidden'), false);
    assert.ok(html.includes('<b id="account-user-label">Hayden</b>'));
    assert.ok(html.includes('<span id="account-greeting">Hayden</span>'));
    assert.ok(html.includes('<span class="account-avatar" id="account-avatar">H</span>'));
    assert.ok(html.includes('<span class="account-avatar-top" aria-hidden="true" id="account-avatar-top">H</span>'));

    const bootMatch = html.match(/<script id="chatdog-boot-user" type="application\/json">([\s\S]*?)<\/script>/);
    assert.ok(bootMatch);
    const bootUser = JSON.parse(bootMatch[1]);
    assert.equal(bootUser.username, "Hayden");
    assert.equal(bootUser.role, "admin");
    assert.equal(bootUser.password_hash, undefined);
    assert.equal(bootUser.password_salt, undefined);
  }

  // 4) HEAD / with session cookie returns 200 empty body cleanly
  const headRes = await handleFetch(makeReq("/", { method: "HEAD", cookie: adminCookie }), env);
  assert.equal(headRes.status, 200);
  assert.equal((await headRes.text()).length, 0);

  // 5) Logout clears session -> GET / reverts to normal landing page (workspace hidden)
  const logoutRes = await handleFetch(makeReq("/api/auth/logout", { method: "POST", cookie: adminCookie }), env);
  assert.equal(logoutRes.status, 200);

  const afterLogoutRes = await handleFetch(makeReq("/", { cookie: adminCookie }), env);
  assert.equal(afterLogoutRes.status, 200);
  const afterLogoutHtml = await afterLogoutRes.text();
  assert.doesNotMatch(afterLogoutHtml, /<html\b[^>]*chatdog-boot-workspace/);
  assert.doesNotMatch(afterLogoutHtml, /id="chatdog-boot-user"/);
  assert.ok(afterLogoutHtml.includes('id="account-workspace" lang="zh-Hant" hidden'));

  // 6) Verify Quick Edit worker & client boot parity
  const qeRes = await quickEditWorker.fetch(
    makeReq("/api/auth/register", {
      method: "POST",
      body: { username: "Alice_qe", password: "MemberPassword123!" }
    }),
    makeEnv()
  );
  assert.equal(qeRes.status, 201);
  assert.ok(PUBLIC_INDEX_HTML.includes("html.chatdog-boot-workspace"));
  assert.ok(PUBLIC_INDEX_HTML.includes("html.chatdog-workspace-open"));
  assert.ok(PUBLIC_INDEX_HTML.includes("html.chatdog-workspace-open #top"));
  assert.ok(PUBLIC_INDEX_HTML.includes("scifi-gl-canvas"));
  assert.ok(PUBLIC_INDEX_HTML.includes('id="account-scifi-gl-canvas"'));
  assert.ok(PUBLIC_APP_JS.includes("chatdog-workspace-open"));
  assert.ok(PUBLIC_APP_JS.includes("account-scifi-gl-canvas"));
  assert.ok(CLIENT_SOURCE.includes("renderChatWorld"));
  assert.ok(CLIENT_SOURCE.includes("renderTaskWorld"));
  assert.ok(CLIENT_SOURCE.includes("evalAuroraRibbon"));
  assert.ok(CLIENT_SOURCE.includes("polarRidgeHeight"));
  assert.ok(CLIENT_SOURCE.includes("BLOOM_H_FRAG"));
  assert.ok(CLIENT_SOURCE.includes("COMPOSITE_FRAG"));
  assert.ok(PUBLIC_APP_JS.includes("uReading"));
  assert.ok(CLIENT_SOURCE.includes("hexCoords"));
  assert.ok(PUBLIC_APP_JS.includes("webglcontextlost"));
  assert.ok(PUBLIC_APP_JS.includes("chatdog-boot-user"));
  assert.ok(CLIENT_SOURCE.includes("initialBootUser"));
  assert.ok(PUBLIC_APP_JS.includes("pageshow"));
});

test("Full 4-language parity across UI_COPY, LANDING_TRANSLATIONS, login modal, upgrade page & backend error codes", () => {
  // 1) Strict key-set parity across zh-Hant, zh-Hans, en, ja in UI_COPY
  const uiMatch = CLIENT_SOURCE.match(/const UI_COPY = (\{[\s\S]*?\n  \});\n\n  let currentLanguage/);
  assert.ok(uiMatch);
  const UI_COPY = new Function("MAX_ATTACHMENTS", "MAX_USER_CHARS", `return ${uiMatch[1]}`)(5, 8000);
  const langs = ["zh-Hant", "zh-Hans", "en", "ja"];
  const baseKeys = Object.keys(UI_COPY["zh-Hant"]).sort();
  assert.ok(baseKeys.length >= 180);
  for (const lang of langs) {
    assert.deepEqual(Object.keys(UI_COPY[lang]).sort(), baseKeys, `UI_COPY keys mismatch in ${lang}`);
  }
  // English UI strings must contain zero CJK/kana leakage
  for (const [k, v] of Object.entries(UI_COPY.en)) {
    assert.equal(/[\u4e00-\u9fff\u3040-\u30ff]/.test(String(v)), false, `Unexpected CJK in en.${k}`);
  }

  // 2) LANDING_TRANSLATIONS key parity + attribute coverage (aria-label, placeholder, title, data-prompt)
  const ltMatch = CLIENT_SOURCE.match(/const LANDING_TRANSLATIONS = (\{[\s\S]*?\n  \});\n\n  const UI_COPY/);
  assert.ok(ltMatch);
  const LT = new Function(`return ${ltMatch[1]}`)();
  const ltKeys = Object.keys(LT["zh-Hant"]).sort();
  for (const lang of ["zh-Hans", "ja"]) {
    assert.deepEqual(Object.keys(LT[lang]).sort(), ltKeys, `LANDING_TRANSLATIONS mismatch in ${lang}`);
  }
  const bodyMatch = PUBLIC_INDEX_HTML.match(/<body>([\s\S]*?)<div class="account-overlay"/);
  const footerMatch = PUBLIC_INDEX_HTML.match(/<footer class="footer">([\s\S]*?)<\/footer>/);
  const landingHtml = (bodyMatch?.[1] || "") + "\n" + (footerMatch?.[1] || "");
  for (const m of landingHtml.matchAll(/\b(?:aria-label|placeholder|title|data-prompt)=(["'])([^"']+)\1/g)) {
    assert.ok(Object.prototype.hasOwnProperty.call(LT["zh-Hant"], m[2]), `Missing landing attr translation: ${m[2]}`);
  }

  // 3) Login modal & auth controls translated + never falls back to raw Cantonese server errors when lang !== zh-Hant
  assert.ok(PUBLIC_APP_JS.includes("sideHeadlineEm"));
  assert.ok(PUBLIC_APP_JS.includes("closeSignIn"));
  assert.ok(PUBLIC_APP_JS.includes("homeAriaLabel"));
  assert.ok(PUBLIC_APP_JS.includes("authTabsAriaLabel"));
  assert.ok(CLIENT_SOURCE.includes('currentLanguage === "zh-Hant" && fallback'));
  assert.ok(CLIENT_SOURCE.includes("toLocaleDateString(currentLanguage)"));
  assert.ok(PUBLIC_INDEX_HTML.includes("chatdog-lang-pending"));
  assert.ok(PUBLIC_INDEX_HTML.includes("chatdog-ws-lang-pending"));

  // 4) Every backend error code across src/*.js is explicitly mapped in mapServerError
  const srcFiles = fs.readdirSync(path.join(ROOT, "src")).filter(f => f.endsWith(".js"));
  const codes = new Set();
  for (const file of srcFiles) {
    const src = fs.readFileSync(path.join(ROOT, "src", file), "utf8");
    for (const m of src.matchAll(/(?:failResponse|new AppError)\(\s*["']([a-zA-Z0-9_]+)["']/g)) {
      codes.add(m[1]);
    }
  }
  const mapMatch = CLIENT_SOURCE.match(/function mapServerError\(code, fallback\) \{([\s\S]*?)\n  \}/);
  assert.ok(mapMatch);
  for (const code of codes) {
    assert.ok(mapMatch[1].includes(`${code}:`), `Unmapped backend error code in mapServerError: ${code}`);
  }

  // 5) /api/auth/upgrade page supports all 4 languages cleanly
  const pagesSource = fs.readFileSync(path.join(ROOT, "src", "pages.js"), "utf8");
  const upgMatch = pagesSource.match(/const UPGRADE_COPY = (\{[\s\S]*?\n  \});\n\n  let lang/);
  assert.ok(upgMatch);
  const UPGRADE_COPY = new Function(`return ${upgMatch[1]}`)();
  const upgBase = Object.keys(UPGRADE_COPY["zh-Hant"]).sort();
  for (const lang of langs) {
    assert.deepEqual(Object.keys(UPGRADE_COPY[lang]).sort(), upgBase, `UPGRADE_COPY mismatch in ${lang}`);
  }
  for (const [k, v] of Object.entries(UPGRADE_COPY.en)) {
    const str = typeof v === "string" ? v : JSON.stringify(v);
    assert.equal(/[\u4e00-\u9fff\u3040-\u30ff]/.test(str), false, `Unexpected CJK in UPGRADE_COPY.en.${k}`);
  }
});

test("Latency optimizations preserve exact models while enabling includeThoughts:false, zero-wait SSE 503 failover & optimistic save", async () => {
  const env = makeEnv();
  const regRes = await handleFetch(
    makeReq("/api/auth/register", { method: "POST", body: { username: "SpeedTester", password: "Password123!" } }),
    env
  );
  assert.equal(regRes.status, 201);
  const cookie = extractCookie(regRes);

  const makeSse = text => {
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      start(ctrl) {
        ctrl.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ candidates: [{ finishReason: "STOP", content: { parts: [{ text }] } }] })}\n\n`
          )
        );
        ctrl.close();
      }
    });
    return new Response(stream, { status: 200, headers: { "Content-Type": "text/event-stream; charset=utf-8" } });
  };

  // 1) SSE primary 503 fails over immediately (single call to hydrogen -> 0ms wasted retry) to 3.8-flash -> 3.5-flash-lite (final fallback retries once)
  const calls = [];
  let liteCalls = 0;
  const t0 = Date.now();
  const sseRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "chat", stream: true, thinkingEffort: "medium", messages: [{ role: "user", content: "快啲答我" }] }
    }),
    env,
    async (url, init) => {
      const parsed = JSON.parse(init.body);
      const model = url.match(/\/models\/([^:?/]+)/)?.[1];
      calls.push({ model, tc: parsed.generationConfig?.thinkingConfig });
      if (model === "gemini-helium") return new Response("busy", { status: 503 });
      if (model === "gemini-4-hydrogen") return new Response("busy", { status: 503 });
      if (model === "gemini-3.8-flash") return new Response("busy", { status: 503 });
      if (model === "gemini-3.5-flash-lite") {
        liteCalls += 1;
        if (liteCalls === 1) return new Response("blip", { status: 503 });
        return makeSse("極速回覆！");
      }
      return new Response("unexpected", { status: 500 });
    }
  );
  assert.equal(sseRes.status, 200);
  const rawSse = await sseRes.text();
  const elapsedMs = Date.now() - t0;
  assert.ok(rawSse.includes("極速回覆！"));
  assert.deepEqual(
    calls.map(c => c.model),
    ["gemini-helium", "gemini-4-hydrogen", "gemini-3.8-flash", "gemini-3.5-flash-lite", "gemini-3.5-flash-lite"]
  );
  // Every model keeps exact thinkingLevel (medium) + explicit includeThoughts: false
  for (const c of calls) {
    assert.equal(c.tc?.thinkingLevel, "medium");
    assert.equal(c.tc?.includeThoughts, false);
  }
  assert.ok(elapsedMs < 1000, `Expected fast SSE failover without 400ms primary retries, took ${elapsedMs}ms`);

  // 2) Frontend latency optimization & tiered waiting animation markers
  assert.ok(CLIENT_SOURCE.includes("saveQueueByConvId"));
  assert.ok(CLIENT_SOURCE.includes("scheduleStreamPaint"));
  assert.ok(CLIENT_SOURCE.includes("OLD_ASSISTANT_TRIM_CHARS"));
  assert.ok(CLIENT_SOURCE.includes("keepalive: true"));
  assert.ok(CLIENT_SOURCE.includes("renderWaitingNode"));
  assert.ok(PUBLIC_APP_JS.includes("account-wait-bars"));
  assert.ok(PUBLIC_APP_JS.includes("account-wait-orbit"));
  assert.ok(PUBLIC_APP_JS.includes("account-wait-ultra"));
  assert.ok(PUBLIC_INDEX_HTML.includes(".account-wait-card[data-effort=low]"));
  assert.ok(PUBLIC_INDEX_HTML.includes(".account-wait-card[data-effort=medium]"));
  assert.ok(PUBLIC_INDEX_HTML.includes(".account-wait-card[data-effort=high]"));
  assert.ok(PUBLIC_INDEX_HTML.includes('id="account-scifi-bg"'));
  assert.ok(PUBLIC_INDEX_HTML.includes('id="account-scifi-canvas"'));
  assert.ok(PUBLIC_INDEX_HTML.includes("scifi-chat-layer"));
  assert.ok(PUBLIC_INDEX_HTML.includes("scifi-task-layer"));
  assert.ok(CLIENT_SOURCE.includes("drawChatCosmos"));
  assert.ok(CLIENT_SOURCE.includes("drawTaskCommand"));
  assert.ok(CLIENT_SOURCE.includes("syncSciFiBackdrop"));
});

test("US West placement config & streaming resilience recover from stray egress geo-flake and multi-503 spikes", async () => {
  const wranglerConfig = JSON.parse(fs.readFileSync(path.join(process.cwd(), "wrangler.jsonc"), "utf8"));
  assert.equal(wranglerConfig.placement?.region, "gcp:us-west1");

  const env = makeEnv();
  const regRes = await handleFetch(
    makeReq("/api/auth/register", { method: "POST", body: { username: "ResilienceQA", password: "Password123!" } }),
    env
  );
  assert.equal(regRes.status, 201);
  const cookie = extractCookie(regRes);

  const makeSse = text => {
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      start(ctrl) {
        ctrl.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ candidates: [{ finishReason: "STOP", content: { parts: [{ text }] } }] })}\n\n`
          )
        );
        ctrl.close();
      }
    });
    return new Response(stream, { status: 200, headers: { "Content-Type": "text/event-stream; charset=utf-8" } });
  };

  // 1) After 503 proves region is reachable, a single stray 400 FAILED_PRECONDITION on fallback retries once and succeeds
  let liteGeoAttempts = 0;
  const geoFlakeRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "chat", stream: true, thinkingEffort: "medium", messages: [{ role: "user", content: "測試地區誤判重連" }] }
    }),
    env,
    async url => {
      const model = url.match(/\/models\/([^:?/]+)/)?.[1];
      if (model === "gemini-helium" || model === "gemini-4-hydrogen" || model === "gemini-3.8-flash") {
        return new Response(JSON.stringify({ error: { code: 503, status: "UNAVAILABLE", message: "busy" } }), {
          status: 503,
          headers: { "Content-Type": "application/json" }
        });
      }
      liteGeoAttempts += 1;
      if (liteGeoAttempts === 1) {
        return new Response(
          JSON.stringify({
            error: { code: 400, status: "FAILED_PRECONDITION", message: "User location is not supported for the API use." }
          }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        );
      }
      return makeSse("重連成功！");
    }
  );
  assert.equal(geoFlakeRes.status, 200);
  const geoFlakeText = await geoFlakeRes.text();
  assert.ok(geoFlakeText.includes("重連成功！"));
  assert.equal(liteGeoAttempts, 2);

  // 2) Genuine region block on attempt #1 still fast-fails with zero wasted retries
  let directGeoAttempts = 0;
  const directGeoRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "chat", stream: true, thinkingEffort: "low", messages: [{ role: "user", content: "真正封鎖地區" }] }
    }),
    env,
    async () => {
      directGeoAttempts += 1;
      return new Response(
        JSON.stringify({
          error: { code: 400, status: "FAILED_PRECONDITION", message: "User location is not supported for the API use." }
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }
  );
  const directGeoText = await directGeoRes.text();
  assert.ok(directGeoText.includes('"code":"region_unsupported"'));
  assert.equal(directGeoAttempts, 1);

  // 3) Final fallback survives 2 brief 503 spikes and succeeds on the 3rd attempt
  let lite503Attempts = 0;
  const spikeRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "chat", stream: true, thinkingEffort: "high", messages: [{ role: "user", content: "測試短暫 503" }] }
    }),
    env,
    async url => {
      const model = url.match(/\/models\/([^:?/]+)/)?.[1];
      if (model === "gemini-4-hydrogen" || model === "gemini-helium" || model === "gemini-3.8-flash") {
        return new Response("busy", { status: 503 });
      }
      lite503Attempts += 1;
      if (lite503Attempts <= 2) return new Response("blip", { status: 503 });
      return makeSse("撐過 503 成功回覆！");
    }
  );
  const spikeText = await spikeRes.text();
  assert.ok(spikeText.includes("撐過 503 成功回覆！"));
  assert.equal(lite503Attempts, 3);
});

test("DOG Ultra hardening: 32k output budget, Phase-2 503/emptyReply rescue (hydrogen high -> 3.6-flash -> 3.5-lite medium) & unpoisoned final fallback", async () => {
  const { EFFORT_MODEL_CHAINS, EFFORT_RESCUE_CHAINS } = await import("../src/chat.js");
  assert.equal(EFFORT_MODEL_CHAINS.high[3].model, "gemini-3.5-flash-lite");
  assert.ok(EFFORT_MODEL_CHAINS.high[3].connectTimeoutMs >= 45000);
  assert.deepEqual(
    EFFORT_RESCUE_CHAINS.high.map(x => `${x.model}:${x.thinkingLevel}`),
    ["gemini-helium:high", "gemini-4-hydrogen:high", "gemini-3.6-flash:high", "gemini-3.5-flash-lite:medium"]
  );

  const env = makeEnv();
  const regRes = await handleFetch(
    makeReq("/api/auth/register", { method: "POST", body: { username: "UltraHardeningQA", password: "Password123!" } }),
    env
  );
  assert.equal(regRes.status, 201);
  const cookie = extractCookie(regRes);

  const makeSse = (parts, finishReason = "STOP") => {
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      start(ctrl) {
        ctrl.enqueue(
          encoder.encode(`data: ${JSON.stringify({ candidates: [{ finishReason, content: { parts } }] })}\n\n`)
        );
        ctrl.close();
      }
    });
    return new Response(stream, { status: 200, headers: { "Content-Type": "text/event-stream; charset=utf-8" } });
  };

  // 1) Full Phase-1 503 spike across all 3 DOG Ultra models -> Phase-2 rescues via gemini-3.6-flash (high) & checks 32768 maxOutputTokens
  const spikeSequence = [];
  const ultraSpikeRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "chat", stream: true, thinkingEffort: "high", messages: [{ role: "user", content: "深度分析系統架構" }] }
    }),
    env,
    async (url, init) => {
      const parsed = JSON.parse(init.body);
      const model = url.match(/\/models\/([^:?/]+)/)?.[1];
      const level = parsed.generationConfig?.thinkingConfig?.thinkingLevel;
      const maxTok = parsed.generationConfig?.maxOutputTokens;
      spikeSequence.push(`${model}:${level}:${maxTok}`);
      if (model === "gemini-3.6-flash" && level === "high") {
        return makeSse([{ text: "DOG Ultra Phase-2 救援成功！" }]);
      }
      return new Response(
        JSON.stringify({ error: { code: 503, status: "UNAVAILABLE", message: "high demand" } }),
        { status: 503, headers: { "Content-Type": "application/json" } }
      );
    }
  );
  assert.equal(ultraSpikeRes.status, 200);
  const ultraSpikeText = await ultraSpikeRes.text();
  assert.ok(ultraSpikeText.includes("DOG Ultra Phase-2 救援成功！"));
  assert.deepEqual(spikeSequence, [
    "gemini-4-hydrogen:xhigh:32768",
    "gemini-helium:xhigh:32768",
    "gemini-3.8-flash:high:32768",
    "gemini-3.5-flash-lite:high:32768",
    "gemini-3.5-flash-lite:high:32768",
    "gemini-3.5-flash-lite:high:32768",
    "gemini-helium:high:32768",
    "gemini-4-hydrogen:high:32768",
    "gemini-3.6-flash:high:32768"
  ]);

  // 2) Thought-only emptyReply across Phase 1 -> Phase-2 steps down helium/hydrogen xhigh -> high and succeeds
  const emptySequence = [];
  const emptyRescueRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "chat", stream: true, thinkingEffort: "high", messages: [{ role: "user", content: "複雜推導題" }] }
    }),
    env,
    async (url, init) => {
      const parsed = JSON.parse(init.body);
      const model = url.match(/\/models\/([^:?/]+)/)?.[1];
      const level = parsed.generationConfig?.thinkingConfig?.thinkingLevel;
      emptySequence.push(`${model}:${level}`);
      if (model === "gemini-4-hydrogen" && level === "high") {
        return makeSse([{ text: "降檔深度推理成功輸出！" }]);
      }
      return makeSse([{ text: "hidden internal thoughts only", thought: true }], "MAX_TOKENS");
    }
  );
  const emptyRescueText = await emptyRescueRes.text();
  assert.ok(emptyRescueText.includes("降檔深度推理成功輸出！"));
  assert.deepEqual(emptySequence, [
    "gemini-4-hydrogen:xhigh",
    "gemini-helium:xhigh",
    "gemini-3.8-flash:high",
    "gemini-3.5-flash-lite:high",
    "gemini-helium:high",
    "gemini-4-hydrogen:high"
  ]);

  // 3) Medium tier gets 16384 maxOutputTokens and frontend maps AbortError cleanly to errUpstreamTimeout
  let seenMediumMaxTok = null;
  const medRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "chat", stream: true, thinkingEffort: "medium", messages: [{ role: "user", content: "Pro test" }] }
    }),
    env,
    async (_url, init) => {
      seenMediumMaxTok = JSON.parse(init.body).generationConfig?.maxOutputTokens;
      return makeSse([{ text: "Pro ok" }]);
    }
  );
  assert.equal(medRes.status, 200);
  await medRes.text();
  assert.equal(seenMediumMaxTok, 16384);
  assert.ok(CLIENT_SOURCE.includes('error?.name === "AbortError"\n            ? t("errUpstreamTimeout")'));

  // 4) DOG Pro (medium) survives an extended 503 wave all the way through Phase-2 final rescue retry
  const proSequence = [];
  let proRescueLiteAttempts = 0;
  const proWaveRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "chat", stream: true, thinkingEffort: "medium", messages: [{ role: "user", content: "Pro 穩定測試" }] }
    }),
    env,
    async (url, init) => {
      const parsed = JSON.parse(init.body);
      const model = url.match(/\/models\/([^:?/]+)/)?.[1];
      const level = parsed.generationConfig?.thinkingConfig?.thinkingLevel;
      proSequence.push(`${model}:${level}`);
      if (model === "gemini-3.5-flash-lite" && level === "low") {
        proRescueLiteAttempts += 1;
        if (proRescueLiteAttempts === 2) {
          return makeSse([{ text: "DOG Pro 最終救援重試成功！" }]);
        }
      }
      return new Response(
        JSON.stringify({ error: { code: 503, status: "UNAVAILABLE", message: "high demand" } }),
        { status: 503, headers: { "Content-Type": "application/json" } }
      );
    }
  );
  assert.equal(proWaveRes.status, 200);
  const proWaveText = await proWaveRes.text();
  assert.ok(proWaveText.includes("DOG Pro 最終救援重試成功！"));
  assert.deepEqual(proSequence, [
    "gemini-helium:medium",
    "gemini-4-hydrogen:medium",
    "gemini-3.8-flash:medium",
    "gemini-3.5-flash-lite:medium",
    "gemini-3.5-flash-lite:medium",
    "gemini-3.5-flash-lite:medium",
    "gemini-helium:medium",
    "gemini-4-hydrogen:medium",
    "gemini-3.6-flash:medium",
    "gemini-3.5-flash-lite:low",
    "gemini-3.5-flash-lite:low"
  ]);
});

test("Task mode is strictly locked to DOG Ultra (high/xhigh) on both backend and display-only frontend", async () => {
  const env = makeEnv();
  const regRes = await handleFetch(
    makeReq("/api/auth/register", { method: "POST", body: { username: "TaskLockQA", password: "Password123!" } }),
    env
  );
  assert.equal(regRes.status, 201);
  const cookie = extractCookie(regRes);

  // Even if a client sends thinkingEffort: "low" or "medium" or omits it in task mode, backend forces high -> xhigh (32768 tokens)
  for (const requestedEffort of ["low", "medium", undefined]) {
    let seenUrl = "";
    let seenBody = null;
    const body = { mode: "task", messages: [{ role: "user", content: "鎖定最強模型任務測試" }] };
    if (requestedEffort !== undefined) body.thinkingEffort = requestedEffort;
    const res = await handleFetch(
      makeReq("/api/chat", { method: "POST", cookie, body }),
      env,
      async (url, init) => {
        seenUrl = url;
        seenBody = JSON.parse(init.body);
        return new Response(
          JSON.stringify({ candidates: [{ finishReason: "STOP", content: { parts: [{ text: "任務已用 DOG Ultra 拆解完成" }] } }] }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
    );
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.thinkingEffort, "high");
    assert.equal(json.thinkingLevel, "xhigh");
    assert.ok(seenUrl.includes("/models/gemini-4-hydrogen:generateContent"));
    assert.equal(seenBody.generationConfig?.thinkingConfig?.thinkingLevel, "xhigh");
    assert.equal(seenBody.generationConfig?.maxOutputTokens, 32768);
  }

  // Invalid thinkingEffort values are still rejected with 400
  const invalidRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "task", thinkingEffort: "invalid_tier", messages: [{ role: "user", content: "bad" }] }
    }),
    env
  );
  assert.equal(invalidRes.status, 400);
  assert.equal((await invalidRes.json()).error.code, "invalid_thinking_effort");

  // Frontend display-only lock styles & helpers exist in both index.html and app.js
  assert.ok(PUBLIC_INDEX_HTML.includes(".account-effort-trigger.is-locked"));
  assert.ok(PUBLIC_INDEX_HTML.includes(".account-workspace[data-mode=task] #account-effort-bar"));
  assert.ok(PUBLIC_INDEX_HTML.includes('id="account-scifi-hud"'));
  assert.ok(PUBLIC_INDEX_HTML.includes("chatdog-aaa-hud"));
  assert.ok(PUBLIC_INDEX_HTML.includes('id="chatdog-landing-v2"'));
  assert.ok(PUBLIC_INDEX_HTML.includes("hero-tiers"));
  assert.ok(CLIENT_SOURCE.includes("function getEffectiveEffort("));
  assert.ok(PUBLIC_APP_JS.includes("effortTaskLocked"));
  assert.ok(CLIENT_SOURCE.includes("drawTransitionFx"));
  assert.ok(CLIENT_SOURCE.includes("triggerModeTransition"));
});

test("v2.1.0 Backend: conversation rename PATCH, Google Search Grounding (SSE/JSON/fallback), custom instructions & source persistence", async () => {
  const env = makeEnv();
  const regA = await handleFetch(
    makeReq("/api/auth/register", { method: "POST", body: { username: "V21Owner", password: "Password123!" } }),
    env
  );
  assert.equal(regA.status, 201);
  const cookieA = extractCookie(regA);

  const regB = await handleFetch(
    makeReq("/api/auth/register", { method: "POST", body: { username: "V21Other", password: "Password123!" } }),
    env
  );
  assert.equal(regB.status, 201);
  const cookieB = extractCookie(regB);

  // 1) Save conversation with grounding sources (unsafe javascript: URI must be stripped!)
  const saveRes = await handleFetch(
    makeReq("/api/conversations", {
      method: "POST",
      cookie: cookieA,
      body: {
        id: "conv-v21-01",
        mode: "chat",
        title: "Initial Title",
        messages: [
          { role: "user", content: "What is Cloudflare Workers?" },
          {
            role: "assistant",
            content: "Cloudflare Workers runs JS at the edge.",
            sources: [
              { title: "CF Docs", url: "https://developers.cloudflare.com/workers/" },
              { title: "Bad XSS", url: "javascript:alert(1)" }
            ]
          }
        ]
      }
    }),
    env
  );
  assert.equal(saveRes.status, 200);

  // Verify sources sanitized on read
  const listRes = await handleFetch(makeReq("/api/conversations?mode=chat", { cookie: cookieA }), env);
  const listJson = await listRes.json();
  assert.equal(listJson.conversations.length, 1);
  assert.deepEqual(listJson.conversations[0].messages[1].sources, [
    { title: "CF Docs", url: "https://developers.cloudflare.com/workers/" }
  ]);

  // 2) PATCH /api/conversations/:id rename, validation & cross-user isolation
  const badTitle = await handleFetch(
    makeReq("/api/conversations/conv-v21-01", { method: "PATCH", cookie: cookieA, body: { title: "   " } }),
    env
  );
  assert.equal(badTitle.status, 400);
  assert.equal((await badTitle.json()).error.code, "invalid_conversation_title");

  const crossUserPatch = await handleFetch(
    makeReq("/api/conversations/conv-v21-01", { method: "PATCH", cookie: cookieB, body: { title: "Hijacked" } }),
    env
  );
  assert.equal(crossUserPatch.status, 404);

  const okPatch = await handleFetch(
    makeReq("/api/conversations/conv-v21-01", { method: "PATCH", cookie: cookieA, body: { title: "Renamed Cloud Thread" } }),
    env
  );
  assert.equal(okPatch.status, 200);
  const patchData = await okPatch.json();
  assert.equal(patchData.title, "Renamed Cloud Thread");

  // 3) /api/chat with webSearch: true + customInstructions in SSE streaming mode
  let seenBody = null;
  const sseRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie: cookieA,
      body: {
        mode: "chat",
        stream: true,
        webSearch: true,
        customInstructions: "Always answer in concise bullet points.",
        messages: [{ role: "user", content: "Latest Workers news?" }]
      }
    }),
    env,
    async (_url, init) => {
      seenBody = JSON.parse(init.body);
      const enc = new TextEncoder();
      const stream = new ReadableStream({
        start(ctrl) {
          ctrl.enqueue(
            enc.encode(
              `data: ${JSON.stringify({
                candidates: [
                  {
                    finishReason: "STOP",
                    content: { parts: [{ text: "Workers v2026 live!" }] },
                    groundingMetadata: {
                      groundingChunks: [
                        { web: { uri: "https://developers.cloudflare.com/workers/", title: "Workers Docs" } },
                        { web: { uri: "javascript:alert(2)", title: "Evil" } }
                      ]
                    }
                  }
                ]
              })}\n\n`
            )
          );
          ctrl.close();
        }
      });
      return new Response(stream, { status: 200, headers: { "Content-Type": "text/event-stream; charset=utf-8" } });
    }
  );
  assert.equal(sseRes.status, 200);
  const sseText = await sseRes.text();
  assert.deepEqual(seenBody.tools, [{ google_search: {} }]);
  assert.ok(seenBody.systemInstruction.parts[0].text.includes("Always answer in concise bullet points."));
  assert.ok(sseText.includes('"type":"sources"'));
  assert.ok(sseText.includes("https://developers.cloudflare.com/workers/"));
  assert.equal(sseText.includes("javascript:alert"), false);

  // 4) Graceful auto-retry without tools if upstream returns 400 rejecting google_search tool
  const toolAttempts = [];
  const fallbackRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie: cookieA,
      body: {
        mode: "chat",
        stream: false,
        webSearch: true,
        messages: [{ role: "user", content: "Test search fallback" }]
      }
    }),
    env,
    async (_url, init) => {
      const parsed = JSON.parse(init.body);
      toolAttempts.push(Boolean(parsed.tools));
      if (parsed.tools) {
        return new Response(
          JSON.stringify({ error: { code: 400, status: "INVALID_ARGUMENT", message: "google_search tool is not supported on this tier" } }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        );
      }
      return new Response(
        JSON.stringify({ candidates: [{ finishReason: "STOP", content: { parts: [{ text: "Fallback without search ok!" }] } }] }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
  );
  assert.equal(fallbackRes.status, 200);
  assert.deepEqual(toolAttempts, [true, false]);
  assert.equal((await fallbackRes.json()).reply, "Fallback without search ok!");

  // 5) Overlong customInstructions rejected with 400 invalid_custom_instructions
  const badInstrRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie: cookieA,
      body: {
        mode: "chat",
        customInstructions: "x".repeat(1001),
        messages: [{ role: "user", content: "hi" }]
      }
    }),
    env
  );
  assert.equal(badInstrRes.status, 400);
  assert.equal((await badInstrRes.json()).error.code, "invalid_custom_instructions");
});

test("v2.1.0 Architecture & Frontend: PWA manifest/SW, single-source CSS parity, Tier 1-3 UI & minor bug fixes", async () => {
  const env = makeEnv();

  // 1) PWA manifest & Service Worker served cleanly on both modular Worker & Quick Edit bundle
  for (const fetcher of [req => handleFetch(req, env), req => quickEditWorker.fetch(req, env)]) {
    const manifestRes = await fetcher(new Request(ORIGIN + "/manifest.webmanifest", { method: "GET" }));
    assert.equal(manifestRes.status, 200);
    assert.match(manifestRes.headers.get("Content-Type") || "", /application\/manifest\+json/);
    const manifestJson = await manifestRes.json();
    assert.equal(manifestJson.short_name, "ChatDOG");
    assert.equal(manifestJson.display, "standalone");

    const swRes = await fetcher(new Request(ORIGIN + "/sw.js", { method: "GET" }));
    assert.equal(swRes.status, 200);
    assert.match(swRes.headers.get("Content-Type") || "", /javascript/);
    assert.equal(swRes.headers.get("Service-Worker-Allowed"), "/");
    assert.match(await swRes.text(), /chatdog-static-v2\.\d+\.\d+/);
  }

  // 2) CSP permits PWA manifest & service worker explicitly
  const homeRes = await handleFetch(makeReq("/"), env);
  const csp = homeRes.headers.get("Content-Security-Policy") || "";
  assert.match(csp, /manifest-src 'self'/);
  assert.match(csp, /worker-src 'self'/);

  // 3) Single-source CSS parity between src/client/workspace.css (minified), public/index.html, and public/app.js
  const htmlCssMatch = PUBLIC_INDEX_HTML.match(/\/\* CHATDOG_V2_UI_CSS_START \*\/\n([\s\S]*?)\n\/\* CHATDOG_V2_UI_CSS_END \*\//);
  assert.ok(htmlCssMatch, "Expected CHATDOG_V2_UI_CSS markers in public/index.html");
  assert.equal(htmlCssMatch[1].trim(), BUILT_WORKSPACE_CSS);
  const expectedAppCssLiteral = esbuild
    .transformSync(`const _x = ${JSON.stringify(BUILT_WORKSPACE_CSS)};`, { loader: "js", minify: true })
    .code.trim()
    .replace(/^const _x=/, "")
    .replace(/;$/, "");
  assert.ok(PUBLIC_APP_JS.includes(expectedAppCssLiteral));

  // 4) Tier 1-3 & minor bug fix markers in built frontend & modular source
  assert.ok(PUBLIC_INDEX_HTML.includes('rel="canonical" href="https://chatdog.bigvincent.workers.dev/"'));
  assert.ok(PUBLIC_INDEX_HTML.includes('property="og:url" content="https://chatdog.bigvincent.workers.dev/"'));
  assert.equal(PUBLIC_INDEX_HTML.includes("6jvwnt4vjn"), false);
  assert.ok(PUBLIC_INDEX_HTML.includes('rel="manifest" href="/manifest.webmanifest"'));
  assert.ok(PUBLIC_INDEX_HTML.includes('id="account-websearch-btn"'));
  assert.ok(PUBLIC_INDEX_HTML.includes('id="account-settings-btn"'));
  assert.equal(PUBLIC_INDEX_HTML.includes('id="account-export-btn"'), false);
  assert.ok(CLIENT_SOURCE.includes("renderHighlightedCode"));
  assert.ok(CLIENT_SOURCE.includes("renderMathNode"));
  assert.ok(CLIENT_SOURCE.includes("enhanceTaskChecklistBoard"));
  assert.ok(CLIENT_SOURCE.includes("renderSourcesBar"));
  assert.ok(CLIENT_SOURCE.includes("toggleTtsSpeak"));
  assert.equal(CLIENT_SOURCE.includes("exportActiveConversation"), false);
  assert.ok(CLIENT_SOURCE.includes("restoreDeletedConversation"));
  assert.ok(CLIENT_SOURCE.includes("saveRenamedConversation"));
  assert.ok(CLIENT_SOURCE.includes("togglePinConversation"));
  assert.ok(PUBLIC_APP_JS.includes("account-settings-dialog"));
  assert.ok(CLIENT_SOURCE.includes("forgotBtn.hidden = creating"));
  assert.ok(CLIENT_SOURCE.includes('t("confirmPasswordPlaceholder")'));
  assert.ok(CLIENT_SOURCE.includes("formatLandingDemoReply"));
});

test("v2.1.2 QA fixes: premature EOF & mid-stream abort seamless continuation with failover, truncated persistence & UI fixes", async () => {
  const env = makeEnv();
  const regRes = await handleFetch(
    makeReq("/api/auth/register", { method: "POST", body: { username: "FixQA212", password: "Password123!" } }),
    env
  );
  assert.equal(regRes.status, 201);
  const cookie = extractCookie(regRes);

  const makeCustomSse = chunks => {
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      start(ctrl) {
        for (const payload of chunks) {
          ctrl.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
        }
        ctrl.close();
      }
    });
    return new Response(stream, { status: 200, headers: { "Content-Type": "text/event-stream; charset=utf-8" } });
  };

  // 1) Primary returns 503 (emits failover status), second target streams half a joke then drops with finishReason: null (premature EOF),
  //    continuation hits 503 on that target and fails over to 3.5-flash-lite to finish seamlessly with STOP!
  const modelsSeen = [];
  let flashCalls = 0;
  const contRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "chat", stream: true, thinkingEffort: "medium", messages: [{ role: "user", content: "講個長笑話" }] }
    }),
    env,
    async url => {
      const model = url.match(/\/models\/([^:?/]+)/)?.[1];
      modelsSeen.push(model);
      if (model === "gemini-helium" || model === "gemini-4-hydrogen") {
        return new Response("busy", { status: 503 });
      }
      if (model === "gemini-3.8-flash") {
        flashCalls += 1;
        if (flashCalls === 1) {
          // Premature EOF without finishReason (the exact mid-sentence drop defect)
          return makeCustomSse([
            { candidates: [{ content: { parts: [{ text: "結果我唔記得咗轉右係" }] } }] }
          ]);
        }
        return new Response("busy", { status: 503 });
      }
      if (model === "gemini-3.5-flash-lite") {
        return makeCustomSse([
          { candidates: [{ finishReason: "STOP", content: { parts: [{ text: "去邊度，最後搵返屋企！哈哈！" }] } }] }
        ]);
      }
      return new Response("unexpected", { status: 500 });
    }
  );
  assert.equal(contRes.status, 200);
  const contSse = await contRes.text();
  assert.ok(contSse.includes('"type":"status","stage":"failover"'));
  assert.ok(contSse.includes('"type":"status","stage":"continuing"'));
  assert.ok(contSse.includes("結果我唔記得咗轉右係"));
  assert.ok(contSse.includes("去邊度，最後搵返屋企！哈哈！"));
  assert.ok(contSse.includes('"type":"done"'));
  assert.equal(contSse.includes('"truncated":true'), false);
  assert.deepEqual(modelsSeen, ["gemini-helium", "gemini-4-hydrogen", "gemini-3.8-flash", "gemini-3.8-flash", "gemini-3.5-flash-lite"]);

  // 2) If all continuation retries fail after partial output, server still returns partial text cleanly WITH truncated: true
  let truncAttempt = 0;
  const truncRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "task", stream: true, thinkingEffort: "high", messages: [{ role: "user", content: "深入拆解任務" }] }
    }),
    env,
    async () => {
      truncAttempt += 1;
      if (truncAttempt === 1) {
        return makeCustomSse([
          { candidates: [{ finishReason: "MAX_TOKENS", content: { parts: [{ text: "### 第 3 節\n" }] } }] }
        ]);
      }
      return new Response("busy", { status: 503 });
    }
  );
  assert.equal(truncRes.status, 200);
  const truncSse = await truncRes.text();
  assert.ok(truncSse.includes("### 第 3 節"));
  assert.ok(truncSse.includes('"truncated":true'));

  // 3) POST /api/conversations preserves truncated: true on assistant messages so 1-click Continue persists across reloads
  const convId = "trunc-conv-212";
  const saveRes = await handleFetch(
    makeReq("/api/conversations", {
      method: "POST",
      cookie,
      body: {
        id: convId,
        mode: "task",
        title: "測試續寫儲存",
        messages: [
          { role: "user", content: "請深入拆解", truncated: true },
          { role: "assistant", content: "### 第 3 節", truncated: true }
        ]
      }
    }),
    env
  );
  assert.equal(saveRes.status, 200);
  const listRes = await handleFetch(makeReq("/api/conversations?mode=task", { cookie }), env);
  assert.equal(listRes.status, 200);
  const listJson = await listRes.json();
  const savedConv = listJson.conversations.find(c => c.id === convId);
  assert.ok(savedConv);
  assert.equal(savedConv.messages[0].truncated, undefined);
  assert.equal(savedConv.messages[1].truncated, true);

  // 4) Landing CJK typography, #try echo bubble, Edit pill, popover anchoring & sidebar overflow fixes
  assert.ok(PUBLIC_INDEX_HTML.includes("padding-right:.18em"));
  assert.ok(PUBLIC_INDEX_HTML.includes("html:lang(zh-Hant) .card h3"));
  assert.ok(PUBLIC_INDEX_HTML.includes("html:lang(zh-Hant) .about-title .serif"));
  assert.ok(PUBLIC_INDEX_HTML.includes(".demo-user-echo"));
  assert.ok(PUBLIC_APP_JS.includes("chatdog-demo-user-echo"));
  assert.ok(CLIENT_SOURCE.includes("appendToAssistantIndex"));
  assert.ok(PUBLIC_APP_JS.includes("account-truncated-banner"));
  assert.ok(PUBLIC_APP_JS.includes("account-continue-btn"));
  assert.ok(WORKSPACE_CSS.includes("align-self:flex-end;width:fit-content"));
  assert.ok(WORKSPACE_CSS.includes(".account-pop-wrap{position:static;flex:none}"));
  assert.ok(WORKSPACE_CSS.includes(".account-effort-menu{left:48px}"));
  assert.ok(WORKSPACE_CSS.includes(".account-truncated-banner{"));
  assert.ok(WORKSPACE_CSS.includes("grid-template-columns:304px minmax(0,1fr)"));
  assert.ok(WORKSPACE_CSS.includes("grid-template-columns:8px minmax(0,1fr) 8px"));
  assert.ok(WORKSPACE_CSS.includes("text-indent:.22em"));
  assert.ok(WORKSPACE_CSS.includes("text-indent:.12em"));
  assert.ok(WORKSPACE_CSS.includes("transform-origin:center center"));
  assert.ok(CLIENT_SOURCE.includes("measureFocusY"));
  assert.ok(PUBLIC_APP_JS.includes("uFocusY"));
});

test("v2.2.0 Admin Studio Command Console: enriched telemetry, revoke-sessions, safe member delete & UI/script integrity", async () => {
  const env = makeEnv();

  // Register admin Hayden
  const adminReg = await handleFetch(
    makeReq("/api/auth/register", {
      method: "POST",
      body: { username: "Hayden", password: "AdminPassword220!", adminCode: "super-secret-admin-pass" }
    }),
    env
  );
  assert.equal(adminReg.status, 201);
  const adminData = await adminReg.json();
  const adminCookie = extractCookie(adminReg);

  // Insert second admin directly to test admin-to-admin protections
  const now = Date.now();
  await env.DB.prepare(
    "INSERT INTO users (id,username,password_salt,password_hash,role,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?)"
  )
    .bind("admin-second-220", "SecondAdmin220", toBase64(new Uint8Array(32)), toBase64(new Uint8Array(32)), "admin", "active", now - 20 * 86400 * 1000, now - 20 * 86400 * 1000)
    .run();

  // Register two members (Alice active with 2 sessions + 2 chats + 1 task + reset req; Bob disabled)
  const aliceReg = await handleFetch(
    makeReq("/api/auth/register", { method: "POST", body: { username: "Alice220", password: "MemberPassword1!" } }),
    env
  );
  assert.equal(aliceReg.status, 201);
  const aliceData = await aliceReg.json();
  const aliceCookie1 = extractCookie(aliceReg);

  const aliceLogin2 = await handleFetch(
    makeReq("/api/auth/login", { method: "POST", body: { username: "Alice220", password: "MemberPassword1!" } }),
    env
  );
  assert.equal(aliceLogin2.status, 200);
  const aliceCookie2 = extractCookie(aliceLogin2);

  const bobReg = await handleFetch(
    makeReq("/api/auth/register", { method: "POST", body: { username: "Bob220", password: "MemberPassword2!" } }),
    env
  );
  assert.equal(bobReg.status, 201);
  const bobData = await bobReg.json();

  // Create 2 chat conversations + 1 task conversation for Alice
  for (const conv of [
    { id: "c-220-1", mode: "chat", title: "Chat One", messages: [{ role: "user", content: "Hello" }, { role: "assistant", content: "Hi!" }] },
    { id: "c-220-2", mode: "chat", title: "Chat Two", messages: [{ role: "user", content: "World" }, { role: "assistant", content: "Yo!" }] },
    { id: "t-220-1", mode: "task", title: "Task One", messages: [{ role: "user", content: "Plan X" }, { role: "assistant", content: "Step 1" }] }
  ]) {
    const r = await handleFetch(
      makeReq("/api/conversations", { method: "POST", cookie: aliceCookie1, body: conv }),
      env
    );
    assert.equal(r.status, 200);
  }

  // Create a password reset request for Alice
  const resetReq = await handleFetch(
    makeReq("/api/auth/reset-requests", {
      method: "POST",
      body: { username: "Alice220", note: "Forgot on new phone" }
    }),
    env
  );
  assert.equal(resetReq.status, 200);

  // Disable Bob so summary reflects active vs disabled accurately
  const disableBob = await handleFetch(
    makeReq(`/api/admin/users/${bobData.user.id}`, {
      method: "PATCH",
      cookie: adminCookie,
      body: { status: "disabled" }
    }),
    env
  );
  assert.equal(disableBob.status, 200);

  // 1) GET /api/admin/users returns enriched per-user stats + global summary
  const usersRes = await handleFetch(makeReq("/api/admin/users", { cookie: adminCookie }), env);
  assert.equal(usersRes.status, 200);
  const usersJson = await usersRes.json();
  assert.equal(usersJson.ok, true);
  assert.equal(usersJson.summary.totalUsers, 4);
  assert.equal(usersJson.summary.activeUsers, 3);
  assert.equal(usersJson.summary.disabledUsers, 1);
  assert.equal(usersJson.summary.adminUsers, 2);
  assert.equal(usersJson.summary.newUsers7d, 3);
  assert.equal(usersJson.summary.totalConversations, 3);
  assert.equal(usersJson.summary.chatConversations, 2);
  assert.equal(usersJson.summary.taskConversations, 1);
  assert.equal(usersJson.summary.activeSessions, 3); // Hayden (1) + Alice (2), Bob revoked
  assert.ok(usersJson.summary.activeUsers24h >= 2);

  const aliceRow = usersJson.users.find(u => u.id === aliceData.user.id);
  assert.ok(aliceRow);
  assert.equal(aliceRow.conversationCount, 3);
  assert.equal(aliceRow.chatCount, 2);
  assert.equal(aliceRow.taskCount, 1);
  assert.equal(aliceRow.activeSessions, 2);
  assert.ok(aliceRow.lastActiveAt >= aliceRow.createdAt);

  // 2) POST /api/admin/users/:id/revoke-sessions protections & behavior
  const nonAdminRevoke = await handleFetch(
    makeReq(`/api/admin/users/${bobData.user.id}/revoke-sessions`, { method: "POST", cookie: aliceCookie1, body: {} }),
    env
  );
  assert.equal(nonAdminRevoke.status, 403);

  const selfRevoke = await handleFetch(
    makeReq(`/api/admin/users/${adminData.user.id}/revoke-sessions`, { method: "POST", cookie: adminCookie, body: {} }),
    env
  );
  assert.equal(selfRevoke.status, 400);
  assert.equal((await selfRevoke.json()).error.code, "invalid_target");

  const otherAdminRevoke = await handleFetch(
    makeReq("/api/admin/users/admin-second-220/revoke-sessions", { method: "POST", cookie: adminCookie, body: {} }),
    env
  );
  assert.equal(otherAdminRevoke.status, 404);

  const okRevoke = await handleFetch(
    makeReq(`/api/admin/users/${aliceData.user.id}/revoke-sessions`, { method: "POST", cookie: adminCookie, body: {} }),
    env
  );
  assert.equal(okRevoke.status, 200);
  const revokeData = await okRevoke.json();
  assert.equal(revokeData.revokedSessions, 2);
  assert.equal(revokeData.username, "Alice220");

  // Both Alice sessions are immediately invalidated, while her account remains active & can re-login
  assert.equal((await handleFetch(makeReq("/api/auth/me", { cookie: aliceCookie1 }), env)).status, 401);
  assert.equal((await handleFetch(makeReq("/api/auth/me", { cookie: aliceCookie2 }), env)).status, 401);
  const aliceRelogin = await handleFetch(
    makeReq("/api/auth/login", { method: "POST", body: { username: "Alice220", password: "MemberPassword1!" } }),
    env
  );
  assert.equal(aliceRelogin.status, 200);
  const aliceCookie3 = extractCookie(aliceRelogin);

  // 3) DELETE /api/admin/users/:id protections & atomic cascade deletion
  const nonAdminDelete = await handleFetch(
    makeReq(`/api/admin/users/${bobData.user.id}`, { method: "DELETE", cookie: aliceCookie3 }),
    env
  );
  assert.equal(nonAdminDelete.status, 403);

  const selfDelete = await handleFetch(
    makeReq(`/api/admin/users/${adminData.user.id}`, { method: "DELETE", cookie: adminCookie }),
    env
  );
  assert.equal(selfDelete.status, 400);
  assert.equal((await selfDelete.json()).error.code, "invalid_target");

  const otherAdminDelete = await handleFetch(
    makeReq("/api/admin/users/admin-second-220", { method: "DELETE", cookie: adminCookie }),
    env
  );
  assert.equal(otherAdminDelete.status, 404);

  const slashDelete = await handleFetch(
    makeReq(`/api/admin/users/${encodeURIComponent("bad/id")}`, { method: "DELETE", cookie: adminCookie }),
    env
  );
  assert.equal(slashDelete.status, 400);

  const okDelete = await handleFetch(
    makeReq(`/api/admin/users/${aliceData.user.id}`, { method: "DELETE", cookie: adminCookie }),
    env
  );
  assert.equal(okDelete.status, 200);
  const deleteData = await okDelete.json();
  assert.equal(deleteData.ok, true);
  assert.equal(deleteData.id, aliceData.user.id);
  assert.equal(deleteData.username, "Alice220");

  // Verify Alice's session, conversations, and reset requests are completely gone
  assert.equal((await handleFetch(makeReq("/api/auth/me", { cookie: aliceCookie3 }), env)).status, 401);
  const afterUsers = await (await handleFetch(makeReq("/api/admin/users", { cookie: adminCookie }), env)).json();
  assert.equal(afterUsers.summary.totalUsers, 3);
  assert.equal(afterUsers.summary.totalConversations, 0);
  assert.equal(afterUsers.users.some(u => u.id === aliceData.user.id), false);
  const afterResets = await (await handleFetch(makeReq("/api/admin/reset-requests", { cookie: adminCookie }), env)).json();
  assert.equal(afterResets.requests.some(r => r.userId === aliceData.user.id), false);

  // 4) /admin Studio Command Console HTML + embedded JS syntax verification (modular Worker + Quick Edit bundle)
  for (const fetcher of [req => handleFetch(req, env), req => quickEditWorker.fetch(req, env)]) {
    const res = await fetcher(makeReq("/admin", { cookie: adminCookie }));
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.equal(html.includes("innerHTML"), false);
    assert.ok(html.includes('<a class="btn-link" href="/">← 返回 ChatDOG</a>'));
    assert.ok(html.includes('id="auto-sync-toggle"'));
    assert.ok(html.includes('id="theme-toggle"'));
    assert.ok(html.includes('id="rgb-toggle"'));
    assert.ok(html.includes('id="metric-convs"'));
    assert.ok(html.includes('id="metric-sessions"'));
    assert.ok(html.includes('id="metric-active24"'));
    assert.ok(html.includes('id="metric-new7d"'));
    assert.ok(html.includes('id="issued-code-countdown"'));
    assert.ok(html.includes('id="issued-code-progress"'));
    assert.ok(html.includes('id="copy-guide-btn"'));
    assert.ok(html.includes('id="user-sort"'));
    assert.ok(html.includes('id="export-users-btn"'));
    assert.ok(html.includes('id="user-detail-dialog"'));
    assert.ok(html.includes('id="admin-confirm-dialog"'));
    assert.ok(html.includes('id="admin-toast"'));
    assert.ok(html.includes("kpi-admins-card"));
    assert.ok(html.includes('setUserFilter("admin")'));

    // Validate every inline <script> parses cleanly in JS engine
    const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
    assert.ok(scripts.length >= 2, "Expected theme bootstrap + admin client script blocks");
    for (const [, code] of scripts) {
      assert.doesNotThrow(() => new Function(code), "Embedded /admin script must have valid JS syntax");
    }
  }
});

test("v2.2.1 Chat 429 resilience: webSearch 429 auto-fallback, independent 3.6-flash quota rescue & upstream_quota reason", async () => {
  const env = makeEnv();
  const regRes = await handleFetch(
    makeReq("/api/auth/register", { method: "POST", body: { username: "QuotaFix221", password: "Password123!" } }),
    env
  );
  assert.equal(regRes.status, 201);
  const cookie = extractCookie(regRes);

  const makeSse = payload => {
    const enc = new TextEncoder();
    const stream = new ReadableStream({
      start(ctrl) {
        ctrl.enqueue(enc.encode(`data: ${JSON.stringify(payload)}\n\n`));
        ctrl.close();
      }
    });
    return new Response(stream, { status: 200, headers: { "Content-Type": "text/event-stream; charset=utf-8" } });
  };

  // 1) Streaming webSearch: true hits 429 RESOURCE_EXHAUSTED on all Phase-1 models when google_search tool is sent ->
  //    automatically emits search_fallback status and retries cleanly WITHOUT tools to succeed!
  const sseSearchCalls = [];
  const sseSearchRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: {
        mode: "chat",
        stream: true,
        thinkingEffort: "high",
        webSearch: true,
        messages: [{ role: "user", content: "今日香港天氣點？" }]
      }
    }),
    env,
    async (url, init) => {
      const model = url.match(/\/models\/([^:?/]+)/)?.[1];
      const parsed = JSON.parse(init.body);
      const hasTools = Boolean(parsed.tools);
      sseSearchCalls.push({ model, hasTools });
      if (hasTools) {
        return new Response(
          JSON.stringify({
            error: {
              code: 429,
              status: "RESOURCE_EXHAUSTED",
              message: "You exceeded your current quota for google_search_grounding."
            }
          }),
          { status: 429, headers: { "Content-Type": "application/json" } }
        );
      }
      return makeSse({
        candidates: [{ finishReason: "STOP", content: { parts: [{ text: "已自動改用一般模式成功回覆！" }] } }]
      });
    }
  );
  assert.equal(sseSearchRes.status, 200);
  const sseSearchBody = await sseSearchRes.text();
  assert.ok(sseSearchBody.includes('"type":"status","stage":"search_fallback"'));
  assert.ok(sseSearchBody.includes("已自動改用一般模式成功回覆！"));
  assert.ok(sseSearchBody.includes('"type":"done"'));
  assert.deepEqual(sseSearchCalls, [
    { model: "gemini-4-hydrogen", hasTools: true },
    { model: "gemini-helium", hasTools: true },
    { model: "gemini-3.8-flash", hasTools: true },
    { model: "gemini-3.5-flash-lite", hasTools: true },
    { model: "gemini-4-hydrogen", hasTools: false }
  ]);

  // 2) Non-streaming webSearch: true hits 429 with google_search -> retries cleanly without tools and returns 200
  const bufSearchCalls = [];
  const bufSearchRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: {
        mode: "chat",
        stream: false,
        thinkingEffort: "low",
        webSearch: true,
        messages: [{ role: "user", content: "Test buffered search 429 fallback" }]
      }
    }),
    env,
    async (url, init) => {
      const model = url.match(/\/models\/([^:?/]+)/)?.[1];
      const hasTools = Boolean(JSON.parse(init.body).tools);
      bufSearchCalls.push({ model, hasTools });
      if (hasTools) return new Response("quota exceeded", { status: 429 });
      return new Response(
        JSON.stringify({ candidates: [{ finishReason: "STOP", content: { parts: [{ text: "Buffered no-search ok!" }] } }] }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
  );
  assert.equal(bufSearchRes.status, 200);
  assert.equal((await bufSearchRes.json()).reply, "Buffered no-search ok!");
  assert.equal(bufSearchCalls.at(-1)?.hasTools, false);

  // 3) Standard webSearch: false hits 429 across all 3 Phase-1 models -> rescues via untried independent pool gemini-3.6-flash!
  const quotaModels = [];
  const quotaRescueRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: {
        mode: "chat",
        stream: true,
        thinkingEffort: "high",
        messages: [{ role: "user", content: "Test independent 3.6-flash quota pool" }]
      }
    }),
    env,
    async url => {
      const model = url.match(/\/models\/([^:?/]+)/)?.[1];
      quotaModels.push(model);
      if (model === "gemini-3.6-flash") {
        return makeSse({
          candidates: [{ finishReason: "STOP", content: { parts: [{ text: "3.6-flash 獨立免費額度池成功救援！" }] } }]
        });
      }
      return new Response("quota exceeded", { status: 429 });
    }
  );
  assert.equal(quotaRescueRes.status, 200);
  const quotaRescueBody = await quotaRescueRes.text();
  assert.ok(quotaRescueBody.includes("3.6-flash 獨立免費額度池成功救援！"));
  assert.deepEqual(quotaModels, [
    "gemini-4-hydrogen",
    "gemini-helium",
    "gemini-3.8-flash",
    "gemini-3.5-flash-lite",
    "gemini-3.6-flash"
  ]);

  // 4) When ALL Free-Tier models genuinely return 429 -> includes reason: "upstream_quota" (distinct from local rate limit)
  const all429SseRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "chat", stream: true, thinkingEffort: "low", messages: [{ role: "user", content: "All 429 SSE" }] }
    }),
    env,
    async () => new Response("quota exceeded", { status: 429 })
  );
  assert.equal(all429SseRes.status, 200);
  const all429SseText = await all429SseRes.text();
  assert.ok(all429SseText.includes('"code":"rate_limited"'));
  assert.ok(all429SseText.includes('"reason":"upstream_quota"'));

  const all429JsonRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "chat", stream: false, thinkingEffort: "low", messages: [{ role: "user", content: "All 429 JSON" }] }
    }),
    env,
    async () => new Response("quota exceeded", { status: 429 })
  );
  assert.equal(all429JsonRes.status, 429);
  const all429Json = await all429JsonRes.json();
  assert.equal(all429Json.error.code, "rate_limited");
  assert.equal(all429Json.error.reason, "upstream_quota");

  // Frontend i18n & error mapping markers built into public/app.js
  assert.ok(PUBLIC_APP_JS.includes("errAiQuotaExceeded"));
  assert.ok(PUBLIC_APP_JS.includes("statusSearchFallback"));
  assert.ok(CLIENT_SOURCE.includes('reason === "upstream_quota"'));
});

test("v2.2.2 Option A: 15-RPM DOG Lite primary routing & 60-second smart 429 model cooldown", async () => {
  const {
    EFFORT_MODEL_CHAINS,
    RATE_LIMIT_COOLDOWN_MS,
    isModelRateLimited,
    markModelRateLimited,
    resetModelHealthForTests,
    selectTargetsAvoidingRateLimit
  } = await import("../src/chat.js");

  resetModelHealthForTests();
  try {
    // 1) Chain verification: DOG Lite leads with 15-RPM 3.5-flash-lite; DOG Pro leads with independent gemini-helium; Ultra leads with 4-hydrogen
    assert.equal(EFFORT_MODEL_CHAINS.low[0].model, "gemini-3.5-flash-lite");
    assert.equal(EFFORT_MODEL_CHAINS.medium[0].model, "gemini-helium");
    assert.equal(EFFORT_MODEL_CHAINS.high[0].model, "gemini-4-hydrogen");
    assert.equal(RATE_LIMIT_COOLDOWN_MS, 60000);

    const env = makeEnv({ __FORCE_HEALTH_TRACK_FOR_TESTS: true });
    const regRes = await handleFetch(
      makeReq("/api/auth/register", { method: "POST", body: { username: "Cooldown222", password: "Password123!" } }),
      env
    );
    assert.equal(regRes.status, 201);
    const cookie = extractCookie(regRes);

    const makeSse = text => {
      const enc = new TextEncoder();
      const stream = new ReadableStream({
        start(ctrl) {
          ctrl.enqueue(enc.encode(`data: ${JSON.stringify({ candidates: [{ finishReason: "STOP", content: { parts: [{ text }] } }] })}\n\n`));
          ctrl.close();
        }
      });
      return new Response(stream, { status: 200, headers: { "Content-Type": "text/event-stream; charset=utf-8" } });
    };

    // 2) Turn 1 (DOG Pro / medium): gemini-helium returns 429 -> fails over to 4-hydrogen and puts gemini-helium in 60s cooldown
    const turn1Models = [];
    const r1 = await handleFetch(
      makeReq("/api/chat", {
        method: "POST",
        cookie,
        body: { mode: "chat", stream: true, thinkingEffort: "medium", messages: [{ role: "user", content: "Turn 1" }] }
      }),
      env,
      async url => {
        const model = url.match(/\/models\/([^:?/]+)/)?.[1];
        turn1Models.push(model);
        if (model === "gemini-helium") return new Response("rpm hit", { status: 429 });
        return makeSse("Turn 1 answered by 4-hydrogen");
      }
    );
    assert.equal(r1.status, 200);
    assert.ok((await r1.text()).includes("Turn 1 answered by 4-hydrogen"));
    assert.deepEqual(turn1Models, ["gemini-helium", "gemini-4-hydrogen"]);
    assert.equal(isModelRateLimited("gemini-helium"), true);
    assert.equal(isModelRateLimited("gemini-4-hydrogen"), false);

    // 3) Turn 2 (immediately after, DOG Pro / medium): skips cooled-down gemini-helium completely!
    const turn2Models = [];
    const r2 = await handleFetch(
      makeReq("/api/chat", {
        method: "POST",
        cookie,
        body: { mode: "chat", stream: true, thinkingEffort: "medium", messages: [{ role: "user", content: "Turn 2" }] }
      }),
      env,
      async url => {
        const model = url.match(/\/models\/([^:?/]+)/)?.[1];
        turn2Models.push(model);
        return makeSse("Turn 2 skipped cooled helium!");
      }
    );
    assert.equal(r2.status, 200);
    assert.ok((await r2.text()).includes("Turn 2 skipped cooled helium!"));
    assert.deepEqual(turn2Models, ["gemini-4-hydrogen"]);

    // 4) webSearch: true 429 must NOT poison normal text cooldown for healthy models
    resetModelHealthForTests();
    const searchTurnCalls = [];
    const r3 = await handleFetch(
      makeReq("/api/chat", {
        method: "POST",
        cookie,
        body: {
          mode: "chat",
          stream: true,
          thinkingEffort: "low",
          webSearch: true,
          messages: [{ role: "user", content: "Search quota 429 check" }]
        }
      }),
      env,
      async (url, init) => {
        const model = url.match(/\/models\/([^:?/]+)/)?.[1];
        const hasTools = Boolean(JSON.parse(init.body).tools);
        searchTurnCalls.push({ model, hasTools });
        if (hasTools) return new Response("search quota 0", { status: 429 });
        return makeSse("Recovered cleanly on 15-RPM lite!");
      }
    );
    assert.equal(r3.status, 200);
    assert.ok((await r3.text()).includes("Recovered cleanly on 15-RPM lite!"));
    assert.equal(isModelRateLimited("gemini-3.5-flash-lite"), false);
    assert.deepEqual(searchTurnCalls.at(-1), { model: "gemini-3.5-flash-lite", hasTools: false });

    // 5) When ALL models are in cooldown, selectTargetsAvoidingRateLimit sorts by soonest-expiring cooldown (never empty)
    resetModelHealthForTests();
    const t0 = 1_000_000;
    markModelRateLimited("m-late", true, t0 + 5000);
    markModelRateLimited("m-early", true, t0 + 1000);
    markModelRateLimited("m-mid", true, t0 + 3000);
    const ordered = selectTargetsAvoidingRateLimit(
      [{ model: "m-late" }, { model: "m-mid" }, { model: "m-early" }],
      true,
      t0 + 10000
    );
    assert.deepEqual(
      ordered.map(t => t.model),
      ["m-early", "m-mid", "m-late"]
    );
  } finally {
    resetModelHealthForTests();
  }
});

test("v2.8.0 Zero-reload Admin SPA + faststart video transition curtain + CSP/assets parity", async () => {
  const fs = await import("node:fs");
  const path = await import("node:path");

  // 1) Faststart MP4 & poster JPEG exist in public/ with moov atom before mdat
  const mp4Buf = fs.readFileSync(path.join(process.cwd(), "public", "admin-transition-bg.mp4"));
  const posterBuf = fs.readFileSync(path.join(process.cwd(), "public", "admin-transition-poster.jpg"));
  assert.ok(mp4Buf.byteLength > 100 * 1024 && mp4Buf.byteLength < 4 * 1024 * 1024);
  assert.equal(mp4Buf.subarray(4, 8).toString("ascii"), "ftyp");
  const moovIdx = mp4Buf.indexOf(Buffer.from("moov", "ascii"));
  const mdatIdx = mp4Buf.indexOf(Buffer.from("mdat", "ascii"));
  assert.ok(moovIdx > 0 && mdatIdx > 0 && moovIdx < mdatIdx, "MP4 must be faststart (moov before mdat)");
  assert.equal(posterBuf[0], 0xff);
  assert.equal(posterBuf[1], 0xd8);
  assert.equal(posterBuf[2], 0xff);

  // 2) wrangler.jsonc excludes video & poster from run_worker_first for native CDN Range streaming
  const wranglerRaw = fs.readFileSync(path.join(process.cwd(), "wrangler.jsonc"), "utf8");
  assert.ok(wranglerRaw.includes('"!/admin-transition-bg.mp4"'));
  assert.ok(wranglerRaw.includes('"!/admin-transition-poster.jpg"'));

  // 3) public/index.html + public/sw.js + public/app.js include zero-reload Admin SPA & video curtain
  assert.ok(PUBLIC_INDEX_HTML.includes('class="chatdog-route-transition__video"'));
  assert.ok(PUBLIC_INDEX_HTML.includes('src="/admin-transition-bg.mp4"'));
  assert.ok(PUBLIC_INDEX_HTML.includes('data-poster="/admin-transition-poster.jpg"'));
  assert.ok(PUBLIC_INDEX_HTML.includes('class="chatdog-route-transition__scrim"'));
  const pkgVersion = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8")).version;
  assert.ok(PUBLIC_INDEX_HTML.includes(`<script src="/app.js?v=${pkgVersion}" defer></script>`));

  for (const marker of [
    "function createChatdogAdminConsole(",
    "ADMIN_ENTER_VIDEO_HOLD_MS = 4200",
    "ADMIN_EXIT_VIDEO_HOLD_MS = 3800",
    "ADMIN_STANDALONE_HOLD_MS = 4200",
    "attachShadow",
    "chatdog-admin-open",
    "admin-entering",
    "admin-entered-reveal",
    "admin-exiting",
    "admin-exited-reveal",
    "scheduleAdminPrewarm",
    "destroyAdminOverlay",
    "popstate"
  ]) {
    assert.ok(CLIENT_SOURCE.includes(marker), `Expected ${marker} in client source`);
  }

  const swRaw = fs.readFileSync(path.join(process.cwd(), "public", "sw.js"), "utf8");
  assert.ok(swRaw.includes(`chatdog-static-v${pkgVersion}`));
  assert.ok(swRaw.includes('"/admin-transition-poster.jpg"'));
  assert.equal(swRaw.includes("/admin-transition-bg.mp4"), false, "Do not precache MP4 in SW so Range streaming stays native");

  // 4) CSP media-src + standalone /admin video curtain & security headers on BOTH modular Worker & Quick Edit bundle
  const env = makeEnv();
  const homeRes = await handleFetch(makeReq("/"), env);
  assert.match(homeRes.headers.get("Content-Security-Policy") || "", /media-src 'self' blob:/);

  const adminReg = await handleFetch(
    makeReq("/api/auth/register", {
      method: "POST",
      body: { username: "Hayden", password: "AdminPassword280!", adminCode: env.CHATDOG_ADMIN_PASSWORD }
    }),
    env
  );
  assert.equal(adminReg.status, 201);
  const adminCookie = extractCookie(adminReg);

  for (const fetcher of [req => handleFetch(req, env), req => quickEditWorker.fetch(req, env)]) {
    const adminRes = await fetcher(makeReq("/admin", { cookie: adminCookie }));
    assert.equal(adminRes.status, 200);
    assert.equal(adminRes.headers.get("X-Frame-Options"), "DENY");
    assert.match(adminRes.headers.get("Content-Security-Policy") || "", /frame-ancestors 'none'/);
    assert.match(adminRes.headers.get("Content-Security-Policy") || "", /media-src 'self' blob:/);
    const adminHtml = await adminRes.text();
    assert.ok(adminHtml.includes('class="route-transition__video"'));
    assert.ok(adminHtml.includes('src="/admin-transition-bg.mp4"'));
    assert.ok(adminHtml.includes('poster="/admin-transition-poster.jpg"'));
    assert.ok(adminHtml.includes('class="route-transition__scrim"'));
    assert.equal(adminHtml.includes("innerHTML"), false);
  }
});

test("v2.9.0 Top-tier full-stack optimization: D1 audit/indexes, Admin Studio overview/bulk/housekeeping, edge ETag/immutable, transcribe 15-RPM, zero innerHTML, lazy WebGL, Cmd+K & scroll-bottom", async () => {
  resetRateLimitsForTests();
  const env = makeEnv();

  // 1) Verify migration 0004 indexes & admin_audit_logs table exist and redundant indexes are dropped
  const indexRows = env.DB.db.prepare("SELECT name FROM sqlite_master WHERE type = 'index'").all().map(r => r.name);
  assert.ok(indexRows.includes("idx_sessions_user_expires_created"));
  assert.ok(indexRows.includes("idx_reset_requests_status_expires"));
  assert.ok(indexRows.includes("idx_admin_audit_logs_created"));
  assert.equal(indexRows.includes("idx_sessions_user_id"), false);
  assert.equal(indexRows.includes("idx_users_username_nocase"), false);

  // 2) Verify immutable caching on /app.js?v=2.9.0, 304 ETag on /app.js, HEAD / fast-path, and Permissions-Policy / COOP headers
  const versionedAppRes = await handleFetch(makeReq("/app.js?v=2.9.0"), env);
  assert.equal(versionedAppRes.status, 200);
  assert.equal(versionedAppRes.headers.get("Cache-Control"), "public, max-age=31536000, immutable");
  const appEtag = versionedAppRes.headers.get("ETag");
  assert.ok(appEtag && appEtag.startsWith('W/"'));
  assert.match(versionedAppRes.headers.get("Permissions-Policy") || "", /microphone=\(self\)/);
  assert.equal(versionedAppRes.headers.get("Cross-Origin-Opener-Policy"), "same-origin");

  const notModAppRes = await handleFetch(
    makeReq("/app.js", { headers: { "If-None-Match": appEtag } }),
    env
  );
  assert.equal(notModAppRes.status, 304);

  const headHomeRes = await handleFetch(makeReq("/", { method: "HEAD" }), env);
  assert.equal(headHomeRes.status, 200);
  assert.equal((await headHomeRes.text()).length, 0);

  // 3) Register admin + 2 members and test ETag/304 on /api/conversations
  const adminReg = await handleFetch(
    makeReq("/api/auth/register", {
      method: "POST",
      body: { username: "Hayden", password: "AdminPassword290!", adminCode: env.CHATDOG_ADMIN_PASSWORD }
    }),
    env
  );
  assert.equal(adminReg.status, 201);
  const adminCookie = extractCookie(adminReg);

  const m1Reg = await handleFetch(
    makeReq("/api/auth/register", {
      method: "POST",
      body: { username: "MemberAlpha", password: "MemberPassword290!" }
    }),
    env
  );
  assert.equal(m1Reg.status, 201);
  const m1Cookie = extractCookie(m1Reg);
  const m1Id = (await m1Reg.json()).user.id;

  const m2Reg = await handleFetch(
    makeReq("/api/auth/register", {
      method: "POST",
      body: { username: "MemberBeta", password: "MemberPassword290!" }
    }),
    env
  );
  assert.equal(m2Reg.status, 201);
  const m2Id = (await m2Reg.json()).user.id;

  const saveConvRes = await handleFetch(
    makeReq("/api/conversations", {
      method: "POST",
      cookie: m1Cookie,
      body: {
        id: "conv-etag-290",
        mode: "chat",
        title: "Storage Test",
        messages: [
          { role: "user", content: "Hello ChatDOG v2.9.0", at: Date.now() },
          { role: "assistant", content: "Hi! Storage & ETag tracking active.", at: Date.now() }
        ]
      }
    }),
    env
  );
  assert.equal(saveConvRes.status, 200);

  const convList1 = await handleFetch(makeReq("/api/conversations?mode=chat", { cookie: m1Cookie }), env);
  assert.equal(convList1.status, 200);
  const convEtag = convList1.headers.get("ETag");
  assert.ok(convEtag && convEtag.startsWith('W/"'));
  const convList304 = await handleFetch(
    makeReq("/api/conversations?mode=chat", { cookie: m1Cookie, headers: { "If-None-Match": convEtag } }),
    env
  );
  assert.equal(convList304.status, 304);

  // 4) Verify GET /admin?fragment=1 omits inline script & standalone transition curtain (>40% smaller!)
  const fullAdminHtml = await (await handleFetch(makeReq("/admin", { cookie: adminCookie }), env)).text();
  const fragAdminHtml = await (await handleFetch(makeReq("/admin?fragment=1", { cookie: adminCookie }), env)).text();
  assert.ok(fragAdminHtml.includes('class="shell"'));
  assert.ok(fragAdminHtml.includes('class="health-strip"'));
  assert.ok(fragAdminHtml.includes('id="health-pools"'));
  assert.ok(fragAdminHtml.includes('id="housekeeping-btn"'));
  assert.ok(fragAdminHtml.includes('id="bulk-action-bar"'));
  assert.ok(fragAdminHtml.includes('id="audit-logs"'));
  assert.equal(fragAdminHtml.includes("<script>"), false);
  assert.equal(fragAdminHtml.includes('id="admin-route-transition"'), false);
  assert.ok(fragAdminHtml.length < fullAdminHtml.length * 0.65);

  // 5) Verify GET /api/admin/overview single-batch payload (storageBytes, health, modelPools, auditLogs) on BOTH Workers!
  for (const fetcher of [req => handleFetch(req, env), req => quickEditWorker.fetch(req, env)]) {
    const ovRes = await fetcher(makeReq("/api/admin/overview", { cookie: adminCookie }));
    assert.equal(ovRes.status, 200);
    const ov = await ovRes.json();
    assert.equal(ov.ok, true);
    assert.equal(ov.summary.totalUsers, 3);
    assert.ok(ov.summary.totalStorageBytes > 0);
    const m1Row = ov.users.find(u => u.id === m1Id);
    assert.ok(m1Row && m1Row.storageBytes > 0);
    assert.ok(typeof ov.health.d1LatencyMs === "number" && ov.health.d1LatencyMs >= 0);
    assert.ok(Array.isArray(ov.health.modelPools) && ov.health.modelPools.length === 3);
    assert.equal(JSON.stringify(ov.health).toLowerCase().includes("gemini"), false, "Must never leak upstream model names");
  }

  // 6) Verify POST /api/admin/users/bulk (atomic disable + admin protection + audit log entry)
  const adminUserId = env.DB.db.prepare("SELECT id FROM users WHERE username = 'Hayden'").get().id;
  const bulkRes = await handleFetch(
    makeReq("/api/admin/users/bulk", {
      method: "POST",
      cookie: adminCookie,
      body: { userIds: [m1Id, m2Id, adminUserId], action: "disable" }
    }),
    env
  );
  assert.equal(bulkRes.status, 200);
  const bulkData = await bulkRes.json();
  assert.equal(bulkData.ok, true);
  assert.equal(bulkData.affectedUsers, 2, "Admin account must be skipped/protected during bulk disable");
  assert.equal(env.DB.db.prepare("SELECT status FROM users WHERE id = ?").get(adminUserId).status, "active");

  // Re-enable via bulk
  const bulkEnableRes = await handleFetch(
    makeReq("/api/admin/users/bulk", {
      method: "POST",
      cookie: adminCookie,
      body: { userIds: [m1Id, m2Id], action: "enable" }
    }),
    env
  );
  assert.equal(bulkEnableRes.status, 200);
  assert.equal((await bulkEnableRes.json()).affectedUsers, 2);

  // 7) Verify POST /api/admin/housekeeping cleans expired sessions + writes audit log
  const expiredTs = Date.now() - 60_000;
  env.DB.db
    .prepare("INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)")
    .run("expired-hash-290", m1Id, expiredTs - 10_000, expiredTs);
  const hkRes = await handleFetch(
    makeReq("/api/admin/housekeeping", { method: "POST", cookie: adminCookie, body: {} }),
    env
  );
  assert.equal(hkRes.status, 200);
  const hkData = await hkRes.json();
  assert.equal(hkData.ok, true);
  assert.ok(hkData.prunedSessions >= 1);

  const ovAfterRes = await handleFetch(makeReq("/api/admin/overview", { cookie: adminCookie }), env);
  const ovAfter = await ovAfterRes.json();
  assert.ok(ovAfter.auditLogs.length >= 3);
  assert.ok(ovAfter.auditLogs.some(l => l.action === "housekeeping"));
  assert.ok(ovAfter.auditLogs.some(l => l.action === "bulk_disable_users"));
  assert.ok(ovAfter.auditLogs.some(l => l.action === "bulk_enable_users"));

  // 8) Verify /api/transcribe routes to 15-RPM primary model (gemini-3.5-flash-lite) first
  const seenUrls = [];
  const origFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    seenUrls.push(String(url));
    if (String(url).includes("generativelanguage.googleapis.com")) {
      return new Response(
        JSON.stringify({
          candidates: [{ content: { parts: [{ text: "Testing 15-RPM transcription." }] } }]
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    return origFetch(url, init);
  };
  try {
    const trRes = await handleFetch(
      makeReq("/api/transcribe", {
        method: "POST",
        cookie: adminCookie,
        body: { mimeType: "audio/webm", data: toBase64(new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8])), language: "en" }
      }),
      env
    );
    assert.equal(trRes.status, 200);
    const trData = await trRes.json();
    assert.equal(trData.text, "Testing 15-RPM transcription.");
    assert.ok(seenUrls[0]?.includes("/models/gemini-3.5-flash-lite:generateContent"), `Expected 15-RPM model first, got ${seenUrls[0]}`);
  } finally {
    globalThis.fetch = origFetch;
  }

  // 9) Frontend zero-innerHTML, lazy WebGL, incremental streaming, Cmd/Ctrl+K palette & Scroll-to-Bottom Pill guards
  assert.doesNotMatch(PUBLIC_APP_JS, /\.innerHTML\b/, "public/app.js must have ZERO .innerHTML usage");
  assert.ok(PUBLIC_INDEX_HTML.includes("interactive-widget=resizes-content"));
  assert.ok(PUBLIC_INDEX_HTML.includes('id="chatdog-gfonts"') && PUBLIC_INDEX_HTML.includes('media="print"'));
  assert.equal(PUBLIC_INDEX_HTML.includes(".muzzle{"), false, "Dead CSS dog markup must be pruned");
  for (const marker of [
    "ensureInit()",
    "splitSettledMarkdownBlocks",
    "reconcileStreamingReply",
    "account-cmd-dialog",
    "account-cmd-btn",
    "account-scroll-bottom-btn",
    "syncScrollToBottomButton",
    "syncPromptCharCounter",
    "fragment=1",
    "/api/admin/overview",
    "/api/admin/users/bulk",
    "/api/admin/housekeeping"
  ]) {
    assert.ok(CLIENT_SOURCE.includes(marker), `Expected v2.9.0 marker ${marker} in client source`);
  }
});

test("v2.9.1 Google AI API Key defense-in-depth: redaction, secret isolation, anti-Sybil IP shield, concurrency cap, signup freeze & admin keyShield", async () => {
  resetRateLimitsForTests();

  // 1) redactSecrets scrubs Google AI keys, query params, header keys, Bearer tokens & literal secret values
  const fakeGoogleKey = "AIza" + "SyDummyTestKey1234567890ABCDEFGHIJK";
  const dirty = `Upstream failed at https://api.example/?key=${fakeGoogleKey} with x-goog-api-key: ${fakeGoogleKey} and Bearer eyJhbGciOiJIUzI1NiJ9.secret`;
  const clean = redactSecrets(dirty, [fakeGoogleKey, "super-secret-admin-pass"]);
  assert.equal(clean.includes("AIza"), false);
  assert.equal(clean.includes("SyDummyTestKey"), false);
  assert.equal(clean.includes("eyJhbGciOiJIUzI1NiJ9"), false);
  assert.ok(clean.includes("[REDACTED_"));

  // 2) GEMINI_API_KEY is NEVER reused as auth upgrade HMAC signing secret
  const noAdminSecretEnv = makeEnv({ CHATDOG_ADMIN_PASSWORD: "", GEMINI_API_KEY: fakeGoogleKey });
  const upgradeRes = await handleFetch(
    makeReq("/api/auth/upgrade/challenge", { method: "POST", body: { username: "Someone" } }),
    noAdminSecretEnv
  );
  assert.equal(upgradeRes.status, 503);

  // 3) Upstream error logs are strictly scrubbed if Google ever echoes the key
  const env = makeEnv({ GEMINI_API_KEY: fakeGoogleKey });
  const regA = await handleFetch(
    makeReq("/api/auth/register", { method: "POST", body: { username: "ShieldUserA", password: "Password291!" } }),
    env
  );
  assert.equal(regA.status, 201);
  const cookieA = extractCookie(regA);

  const regB = await handleFetch(
    makeReq("/api/auth/register", { method: "POST", body: { username: "ShieldUserB", password: "Password291!" } }),
    env
  );
  assert.equal(regB.status, 201);
  const cookieB = extractCookie(regB);

  const origErr = console.error;
  const capturedLogs = [];
  console.error = (...args) => capturedLogs.push(args.join(" "));
  try {
    const errChat = await handleFetch(
      makeReq("/api/chat", {
        method: "POST",
        cookie: cookieA,
        body: { mode: "chat", messages: [{ role: "user", content: "test key redaction" }] }
      }),
      env,
      async (url, init) => {
        // Confirm header-only transport (never in URL query string)
        assert.equal(String(url).includes("key="), false);
        assert.equal(init.headers["x-goog-api-key"], fakeGoogleKey);
        return new Response(
          JSON.stringify({ error: { status: "INVALID_ARGUMENT", message: `API key not valid: ${fakeGoogleKey}` } }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        );
      }
    );
    assert.equal(errChat.status, 502);
    assert.equal(capturedLogs.join("\n").includes(fakeGoogleKey), false, "Logs must NEVER contain raw API key");
    assert.equal(capturedLogs.join("\n").includes("AIza"), false, "Logs must NEVER contain AIza prefix");
  } finally {
    console.error = origErr;
  }

  // 4) Per-user concurrency shield caps non-admin parallel AI calls at 2 and releases cleanly
  resetRateLimitsForTests();
  let releaseHold;
  const holdPromise = new Promise(r => {
    releaseHold = r;
  });
  const slowFetch = async () => {
    await holdPromise;
    return new Response(
      JSON.stringify({ candidates: [{ finishReason: "STOP", content: { parts: [{ text: "ok" }] } }] }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  };
  const inFlight1 = handleFetch(
    makeReq("/api/chat", { method: "POST", cookie: cookieA, body: { mode: "chat", messages: [{ role: "user", content: "c1" }] } }),
    env,
    slowFetch
  );
  const inFlight2 = handleFetch(
    makeReq("/api/chat", { method: "POST", cookie: cookieA, body: { mode: "chat", messages: [{ role: "user", content: "c2" }] } }),
    env,
    slowFetch
  );
  await new Promise(r => setTimeout(r, 15));
  const blocked3 = await handleFetch(
    makeReq("/api/chat", { method: "POST", cookie: cookieA, body: { mode: "chat", messages: [{ role: "user", content: "c3" }] } }),
    env,
    slowFetch
  );
  assert.equal(blocked3.status, 429);
  releaseHold();
  const [done1, done2] = await Promise.all([inFlight1, inFlight2]);
  assert.equal(done1.status, 200);
  assert.equal(done2.status, 200);
  // After completion, concurrency slot is released cleanly!
  const afterRelease = await handleFetch(
    makeReq("/api/chat", { method: "POST", cookie: cookieA, body: { mode: "chat", messages: [{ role: "user", content: "c4" }] } }),
    env,
    async () =>
      new Response(
        JSON.stringify({ candidates: [{ finishReason: "STOP", content: { parts: [{ text: "recovered" }] } }] }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
  );
  assert.equal(afterRelease.status, 200);

  // 5) Anti-Sybil Per-IP AI rate shield blocks multi-account flooding from the same IP (24/min IP cap < 20+20 per-user)
  resetRateLimitsForTests();
  const fastOkFetch = async () =>
    new Response(
      JSON.stringify({ candidates: [{ finishReason: "STOP", content: { parts: [{ text: "hi" }] } }] }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  for (let i = 0; i < 15; i += 1) {
    const r = await handleFetch(
      makeReq("/api/chat", { method: "POST", cookie: cookieA, ip: "198.51.100.42", body: { mode: "chat", messages: [{ role: "user", content: `a${i}` }] } }),
      env,
      fastOkFetch
    );
    assert.equal(r.status, 200);
  }
  for (let i = 0; i < 9; i += 1) {
    const r = await handleFetch(
      makeReq("/api/chat", { method: "POST", cookie: cookieB, ip: "198.51.100.42", body: { mode: "chat", messages: [{ role: "user", content: `b${i}` }] } }),
      env,
      fastOkFetch
    );
    assert.equal(r.status, 200);
  }
  // 25th total AI call from same IP (even though User B only used 9/20!) MUST be blocked by anti-Sybil IP shield
  const sybilBlocked = await handleFetch(
    makeReq("/api/chat", { method: "POST", cookie: cookieB, ip: "198.51.100.42", body: { mode: "chat", messages: [{ role: "user", content: "sybil" }] } }),
    env,
    fastOkFetch
  );
  assert.equal(sybilBlocked.status, 429);

  // 6) Optional CHATDOG_SIGNUP_CLOSED emergency switch freezes public registration cleanly
  const frozenEnv = makeEnv({ CHATDOG_SIGNUP_CLOSED: "true" });
  const frozenReg = await handleFetch(
    makeReq("/api/auth/register", { method: "POST", body: { username: "NewStranger", password: "Password291!" } }),
    frozenEnv
  );
  assert.equal(frozenReg.status, 403);
  assert.equal((await frozenReg.json()).error.code, "signup_closed");

  // 7) Admin Studio overview exposes keyShield telemetry with ZERO secret characters
  resetRateLimitsForTests();
  const adminReg = await handleFetch(
    makeReq("/api/auth/register", {
      method: "POST",
      body: { username: "Hayden", password: "AdminPassword291!", adminCode: env.CHATDOG_ADMIN_PASSWORD }
    }),
    env
  );
  assert.equal(adminReg.status, 201);
  const adminCookie = extractCookie(adminReg);
  const ovRes = await handleFetch(makeReq("/api/admin/overview", { cookie: adminCookie }), env);
  assert.equal(ovRes.status, 200);
  const ovText = await ovRes.text();
  assert.equal(ovText.includes(fakeGoogleKey), false);
  assert.equal(ovText.includes("AIza"), false);
  const ovJson = JSON.parse(ovText);
  assert.deepEqual(ovJson.health.keyShield, {
    configured: true,
    headerOnlyTransport: true,
    logRedaction: true,
    antiSybilIpShield: true,
    concurrencyShield: true,
    turnstileActive: false,
    signupClosed: false
  });
});

test("v2.9.2 Cloudflare Turnstile anti-bot verification: fail-closed siteverify, action/hostname binding, replay rejection, CSP & zero secret leakage", async () => {
  const fakeTurnstileSecret = "0x4AAAAAAA_TEST_SECRET_DO_NOT_LEAK_99999";
  const fakeTurnstileSitekey = "0x4AAAAAAGuMR7t81JWje8rF";
  const env = makeEnv({
    TURNSTILE_SITEKEY: fakeTurnstileSitekey,
    TURNSTILE_SECRET: fakeTurnstileSecret,
    TURNSTILE_HOSTNAMES: "chatdog.bigvincent.workers.dev"
  });

  // 1) Production wrangler.jsonc defines public sitekey & strict prod hostname (NEVER localhost/127.0.0.1 or TURNSTILE_SECRET)
  const wranglerRaw = fs.readFileSync(path.join(ROOT, "wrangler.jsonc"), "utf8");
  const wranglerCfg = JSON.parse(wranglerRaw);
  assert.equal(typeof wranglerCfg.vars?.TURNSTILE_SITEKEY, "string");
  assert.ok(wranglerCfg.vars.TURNSTILE_SITEKEY.startsWith("0x4"));
  assert.equal(wranglerCfg.vars?.TURNSTILE_HOSTNAMES, "chatdog.bigvincent.workers.dev");
  assert.equal(/localhost|127\.0\.0\.1/.test(wranglerCfg.vars.TURNSTILE_HOSTNAMES), false);
  assert.equal("TURNSTILE_SECRET" in (wranglerCfg.vars || {}), false);

  // 2) HTML injects public sitekey meta ONLY when both sitekey & secret exist, updates CSP, and never leaks secret
  const homeRes = await handleFetch(makeReq("/"), env);
  assert.equal(homeRes.status, 200);
  const csp = homeRes.headers.get("Content-Security-Policy") || "";
  assert.match(csp, /script-src[^;]*https:\/\/challenges\.cloudflare\.com/);
  assert.match(csp, /frame-src[^;]*https:\/\/challenges\.cloudflare\.com/);
  const homeHtml = await homeRes.text();
  assert.ok(homeHtml.includes(`<meta name="chatdog-turnstile-sitekey" content="${fakeTurnstileSitekey}">`));
  assert.equal(homeHtml.includes(fakeTurnstileSecret), false);

  const unconfiguredHome = await handleFetch(makeReq("/"), makeEnv());
  assert.equal((await unconfiguredHome.text()).includes("chatdog-turnstile-sitekey"), false);

  // Mock siteverify tracking single-use tokens, expected action, hostname, and secret
  const usedTokens = new Set();
  const verifyCalls = [];
  let forceMode = "ok";
  const mockSiteverifyFetch = async (url, init) => {
    assert.equal(url, "https://challenges.cloudflare.com/turnstile/v0/siteverify");
    assert.equal(init.method, "POST");
    const params = new URLSearchParams(init.body.toString());
    const secret = params.get("secret");
    const response = params.get("response");
    const remoteip = params.get("remoteip");
    verifyCalls.push({ secret, response, remoteip });

    if (forceMode === "network_error") {
      throw new Error(`network failure while verifying ${fakeTurnstileSecret}`);
    }
    if (forceMode === "http_500") {
      return new Response("upstream error", { status: 500 });
    }
    if (secret !== fakeTurnstileSecret) {
      return new Response(JSON.stringify({ success: false, "error-codes": ["invalid-input-secret"] }), { status: 200 });
    }
    if (usedTokens.has(response)) {
      return new Response(JSON.stringify({ success: false, "error-codes": ["timeout-or-duplicate"] }), { status: 200 });
    }
    if (forceMode === "wrong_action") {
      return new Response(
        JSON.stringify({ success: true, action: "login", hostname: "chatdog.bigvincent.workers.dev" }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    if (forceMode === "wrong_hostname") {
      return new Response(
        JSON.stringify({ success: true, action: "signup", hostname: "localhost" }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    usedTokens.add(response);
    const inferredAction = response.startsWith("signup-")
      ? "signup"
      : response.startsWith("login-")
        ? "login"
        : "reset_request";
    return new Response(
      JSON.stringify({ success: true, action: inferredAction, hostname: "chatdog.bigvincent.workers.dev" }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  };

  // 3) Missing or over-length token rejected with 403 BEFORE hitting siteverify or DB
  const missingTokRes = await handleFetch(
    makeReq("/api/auth/register", { method: "POST", body: { username: "BotUser1", password: "Password123!" } }),
    env,
    mockSiteverifyFetch
  );
  assert.equal(missingTokRes.status, 403);
  assert.equal((await missingTokRes.json()).error.code, "bot_verification_failed");
  assert.equal(verifyCalls.length, 0);

  const hugeTokRes = await handleFetch(
    makeReq("/api/auth/login", {
      method: "POST",
      body: { username: "BotUser1", password: "Password123!", "cf-turnstile-response": "x".repeat(2049) }
    }),
    env,
    mockSiteverifyFetch
  );
  assert.equal(hugeTokRes.status, 403);
  assert.equal((await hugeTokRes.json()).error.code, "bot_verification_failed");
  assert.equal(verifyCalls.length, 0);

  // 4) Empty TURNSTILE_HOSTNAMES fails closed with 403
  const noHostsRes = await handleFetch(
    makeReq("/api/auth/register", {
      method: "POST",
      body: { username: "BotUser2", password: "Password123!", "cf-turnstile-response": "signup-nohost" }
    }),
    { ...env, TURNSTILE_HOSTNAMES: "" },
    mockSiteverifyFetch
  );
  assert.equal(noHostsRes.status, 403);
  assert.equal((await noHostsRes.json()).error.code, "bot_verification_failed");

  // 5) Wrong action or wrong hostname (e.g. localhost) rejected with 403
  forceMode = "wrong_action";
  const wrongActionRes = await handleFetch(
    makeReq("/api/auth/register", {
      method: "POST",
      body: { username: "BotUser3", password: "Password123!", "cf-turnstile-response": "signup-wrong-action" }
    }),
    env,
    mockSiteverifyFetch
  );
  assert.equal(wrongActionRes.status, 403);
  assert.equal((await wrongActionRes.json()).error.code, "bot_verification_failed");

  forceMode = "wrong_hostname";
  const wrongHostRes = await handleFetch(
    makeReq("/api/auth/register", {
      method: "POST",
      body: { username: "BotUser4", password: "Password123!", "cf-turnstile-response": "signup-localhost" }
    }),
    env,
    mockSiteverifyFetch
  );
  assert.equal(wrongHostRes.status, 403);
  assert.equal((await wrongHostRes.json()).error.code, "bot_verification_failed");

  // 6) Upstream network throw / HTTP 500 fails closed with 403 and NEVER leaks secret
  forceMode = "network_error";
  const netErrRes = await handleFetch(
    makeReq("/api/auth/register", {
      method: "POST",
      body: { username: "BotUser5", password: "Password123!", "cf-turnstile-response": "signup-neterr" }
    }),
    env,
    mockSiteverifyFetch
  );
  assert.equal(netErrRes.status, 403);
  const netErrText = await netErrRes.text();
  assert.equal(netErrText.includes(fakeTurnstileSecret), false);
  assert.equal(JSON.parse(netErrText).error.code, "bot_verification_failed");

  forceMode = "http_500";
  const http500Res = await handleFetch(
    makeReq("/api/auth/register", {
      method: "POST",
      body: { username: "BotUser6", password: "Password123!", "cf-turnstile-response": "signup-500" }
    }),
    env,
    mockSiteverifyFetch
  );
  assert.equal(http500Res.status, 403);

  // 7) Valid signup, login, and forgot-password reset request succeed; replaying the same token fails closed
  forceMode = "ok";
  const okReg = await handleFetch(
    makeReq("/api/auth/register", {
      method: "POST",
      ip: "198.51.100.77",
      body: {
        username: "Hayden",
        password: "HumanPassword292!",
        adminCode: env.CHATDOG_ADMIN_PASSWORD,
        "cf-turnstile-response": "signup-tok-1"
      }
    }),
    env,
    mockSiteverifyFetch
  );
  assert.equal(okReg.status, 201);
  assert.equal(verifyCalls.at(-1).remoteip, "198.51.100.77");
  const adminCookie = extractCookie(okReg);

  // Replay exact same token -> 403
  const replayReg = await handleFetch(
    makeReq("/api/auth/register", {
      method: "POST",
      body: { username: "ReplayUser", password: "HumanPassword292!", "cf-turnstile-response": "signup-tok-1" }
    }),
    env,
    mockSiteverifyFetch
  );
  assert.equal(replayReg.status, 403);
  assert.equal((await replayReg.json()).error.code, "bot_verification_failed");

  // Login with missing token fails; login with valid login token succeeds
  const loginNoTok = await handleFetch(
    makeReq("/api/auth/login", {
      method: "POST",
      body: { username: "Hayden", password: "HumanPassword292!", adminCode: env.CHATDOG_ADMIN_PASSWORD }
    }),
    env,
    mockSiteverifyFetch
  );
  assert.equal(loginNoTok.status, 403);

  const loginOk = await handleFetch(
    makeReq("/api/auth/login", {
      method: "POST",
      body: {
        username: "Hayden",
        password: "HumanPassword292!",
        adminCode: env.CHATDOG_ADMIN_PASSWORD,
        "cf-turnstile-response": "login-tok-1"
      }
    }),
    env,
    mockSiteverifyFetch
  );
  assert.equal(loginOk.status, 200);

  // Forgot-password reset-requests with missing token fails; valid reset_request token succeeds
  const resetNoTok = await handleFetch(
    makeReq("/api/auth/reset-requests", {
      method: "POST",
      body: { username: "Hayden", note: "forgot pw" }
    }),
    env,
    mockSiteverifyFetch
  );
  assert.equal(resetNoTok.status, 403);

  const resetOk = await handleFetch(
    makeReq("/api/auth/reset-requests", {
      method: "POST",
      body: { username: "Hayden", note: "forgot pw", "cf-turnstile-response": "reset-tok-1" }
    }),
    env,
    mockSiteverifyFetch
  );
  assert.equal(resetOk.status, 200);

  // 8) Admin overview reports keyShield.turnstileActive === true with ZERO secret leakage
  const ovRes = await handleFetch(makeReq("/api/admin/overview", { cookie: adminCookie }), env);
  assert.equal(ovRes.status, 200);
  const ovText = await ovRes.text();
  assert.equal(ovText.includes(fakeTurnstileSecret), false);
  const ovJson = JSON.parse(ovText);
  assert.equal(ovJson.health.keyShield.turnstileActive, true);

  // 9) Frontend bundle includes explicit Turnstile loader, container, and mapped error code
  assert.ok(PUBLIC_INDEX_HTML.includes('id="account-turnstile-wrap"'));
  assert.ok(PUBLIC_APP_JS.includes("https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"));
  assert.ok(PUBLIC_APP_JS.includes('"cf-turnstile-response"'));
  assert.ok(PUBLIC_APP_JS.includes("bot_verification_failed"));
});

test("v2.9.6 Extreme FPS runtime overhaul: GPU shader precomputation, zero-GC 2D overlay, compositor de-blur, thread virtualization & FPS HUD", () => {
  // 1) WebGL2 shaders precompute per-frame aurora drift & scan pulse on CPU, use inversesqrt & direct fast-path
  for (const marker of [
    "uAuroraPhase",
    "uAuroraDrift",
    "uScanPos",
    "uTerrainOffset",
    "evalAuroraRibbon",
    "polarRidgeHeight",
    "if (uDirect > 0.5)",
    "syncCanvasBackingForTier",
    "inversesqrt(",
    "desynchronized: true",
    "__chatdogPerf",
    "account-fps-pill",
    "nodeScreenX = new Float32Array",
    "compassCos = new Float32Array(72)"
  ]) {
    assert.ok(CLIENT_SOURCE.includes(marker), `Expected FPS engine optimization marker: ${marker}`);
  }
  assert.equal(/Gargantua|mapCitadel|gravK/.test(PUBLIC_APP_JS), false, "Legacy black hole / citadel shaders must be replaced");
  assert.equal(PUBLIC_APP_JS.includes("ts - lastTs < 32"), false, "Balanced mode must not artificially cap FPS to 30");

  // 2) Message bubbles & composer have zero GPU-stalling backdrop-filter and enable off-screen virtualization
  assert.ok(WORKSPACE_CSS.includes("content-visibility: auto;"));
  assert.ok(WORKSPACE_CSS.includes("contain: layout style;"));
  assert.ok(WORKSPACE_CSS.includes(".account-fps-pill"));
  const bubbleRules = WORKSPACE_CSS.match(/\.account-(?:user|assistant)-message\{[^}]*\}/g) || [];
  assert.ok(bubbleRules.length >= 2);
  for (const rule of bubbleRules) {
    assert.equal(/backdrop-filter/.test(rule), false, `Message bubble must not use GPU-stalling backdrop-filter: ${rule}`);
  }
});

test("v2.9.8 streaming in-place finalization reconciles buffered unrendered deltas before committing final tail", () => {
  assert.ok(PUBLIC_APP_JS.includes("renderedText:"), "streamState must track renderedText");
  assert.ok(CLIENT_SOURCE.includes("streamState.renderedText = fullText"), "reconcileStreamingReply must record renderedText");
  const idx = CLIENT_SOURCE.indexOf("if (canFinalizeInPlace)");
  assert.ok(idx !== -1, "canFinalizeInPlace branch must exist");
  const branchSnippet = CLIENT_SOURCE.slice(idx, idx + 420);
  assert.ok(
    branchSnippet.includes("sendJob.streamState.renderedText !== cleanReply") &&
      branchSnippet.includes("reconcileStreamingReply(bodyWrap, cleanReply, sendJob.streamState)"),
    "canFinalizeInPlace must reconcile unrendered deltas into bodyWrap when done arrives before next rAF"
  );
});

test("v2.9.9 GitHub Actions CI, PR verification template & post-release checks exist", () => {
  const workflowPath = path.join(process.cwd(), ".github", "workflows", "ci-verify.yml");
  const prTemplatePath = path.join(process.cwd(), ".github", "pull_request_template.md");
  assert.ok(fs.existsSync(workflowPath), "Missing .github/workflows/ci-verify.yml");
  assert.ok(fs.existsSync(prTemplatePath), "Missing .github/pull_request_template.md");
  const yml = fs.readFileSync(workflowPath, "utf8");
  for (const required of [
    "pull_request:",
    "push:",
    "release:",
    "npm run build",
    "npm test",
    "npx wrangler deploy --dry-run",
    "post-release-live-verify"
  ]) {
    assert.ok(yml.includes(required), `Expected CI workflow marker: ${required}`);
  }
});

test("v2.10.0 AI Image Studio: Gemini prompt optimizer + Workers AI FLUX.1, D1 quota safety, isolation & frontend guards", async () => {
  resetRateLimitsForTests();
  const { resetImageSchemaCacheForTests } = await import("../src/image.js");
  resetImageSchemaCacheForTests();

  const sampleJpegBytes = new Uint8Array(128).fill(0xab);
  sampleJpegBytes[0] = 0xff;
  sampleJpegBytes[1] = 0xd8;
  const sampleB64 = toBase64(sampleJpegBytes);

  let aiCalls = [];
  let shouldFailAi = false;
  const env = makeEnv({
    AI: {
      async run(model, input) {
        aiCalls.push({ model, input });
        if (shouldFailAi) throw new Error("Workers AI synthetic failure");
        return { image: sampleB64 };
      }
    }
  });

  // 1) Unauthenticated request blocked cleanly
  const unauthRes = await handleFetch(
    makeReq("/api/images", { method: "POST", body: { prompt: "a cyber dog" } }),
    env
  );
  assert.equal(unauthRes.status, 401);

  // 2) Register User A & User B
  const regA = await handleFetch(
    makeReq("/api/auth/register", { method: "POST", body: { username: "ArtUserA", password: "Password210!" } }),
    env
  );
  assert.equal(regA.status, 201);
  const cookieA = extractCookie(regA);

  const regB = await handleFetch(
    makeReq("/api/auth/register", { method: "POST", body: { username: "ArtUserB", password: "Password210!" } }),
    env
  );
  assert.equal(regB.status, 201);
  const cookieB = extractCookie(regB);

  // 3) Mock Gemini prompt optimizer response
  const geminiFetch = async url => {
    assert.ok(String(url).includes(":generateContent"));
    return new Response(
      JSON.stringify({
        candidates: [
          {
            finishReason: "STOP",
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    prompt: "A joyful Shiba Inu drinking pour-over coffee on a neon spacecraft deck, cinematic rim light",
                    caption: "已為你畫好太空飲咖啡柴犬！"
                  })
                }
              ]
            }
          }
        ]
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  };

  // 4) Failed generation rolls back daily quota cleanly
  shouldFailAi = true;
  const failGenRes = await handleFetch(
    makeReq("/api/images", {
      method: "POST",
      cookie: cookieA,
      body: { prompt: "幫我畫一隻柴犬", replyLang: "zh-Hant" }
    }),
    env,
    geminiFetch
  );
  assert.equal(failGenRes.status, 502);
  const quotaAfterFail = await (await handleFetch(makeReq("/api/images", { cookie: cookieA }), env)).json();
  assert.equal(quotaAfterFail.quota.userUsed, 0);

  // 5) Successful generation optimizes via Gemini + renders via FLUX.1 + serves privately to User A only
  shouldFailAi = false;
  const okGenRes = await handleFetch(
    makeReq("/api/images", {
      method: "POST",
      cookie: cookieA,
      body: { prompt: "幫我畫一隻喺太空飲咖啡嘅柴犬", replyLang: "zh-Hant" }
    }),
    env,
    geminiFetch
  );
  assert.equal(okGenRes.status, 200);
  const okData = await okGenRes.json();
  assert.equal(okData.ok, true);
  assert.equal(okData.model, "@cf/black-forest-labs/flux-1-schnell");
  assert.equal(okData.reply, "已為你畫好太空飲咖啡柴犬！");
  assert.ok(okData.image.url.startsWith("/api/images/"));
  assert.equal(okData.quota.userUsed, 1);
  assert.ok(aiCalls.at(-1).input.prompt.includes("Shiba Inu"));

  // Same user fetches generated image binary cleanly
  const imgAssetA = await handleFetch(makeReq(okData.image.url, { cookie: cookieA }), env);
  assert.equal(imgAssetA.status, 200);
  assert.equal(imgAssetA.headers.get("content-type"), "image/jpeg");
  assert.equal(imgAssetA.headers.get("x-content-type-options"), "nosniff");
  const rawBytes = new Uint8Array(await imgAssetA.arrayBuffer());
  assert.equal(rawBytes.byteLength, 128);

  // Cross-user isolation: User B must NOT access User A's generated image
  const imgAssetB = await handleFetch(makeReq(okData.image.url, { cookie: cookieB }), env);
  assert.equal(imgAssetB.status, 404);

  // 6) Conversation persistence accepts assistant messages carrying generated image metadata
  const saveConvRes = await handleFetch(
    makeReq("/api/conversations", {
      method: "POST",
      cookie: cookieA,
      body: {
        mode: "chat",
        messages: [
          { role: "user", content: "幫我畫柴犬", at: Date.now() },
          { role: "assistant", content: okData.reply, images: [okData.image], at: Date.now() }
        ]
      }
    }),
    env
  );
  assert.equal(saveConvRes.status, 200);

  // 7) Daily quota cap enforces $0 ceiling cleanly
  for (let i = 1; i < 8; i += 1) {
    resetRateLimitsForTests();
    const r = await handleFetch(
      makeReq("/api/images", { method: "POST", cookie: cookieA, body: { prompt: `art #${i}` } }),
      env,
      geminiFetch
    );
    assert.equal(r.status, 200);
  }
  resetRateLimitsForTests();
  const cappedRes = await handleFetch(
    makeReq("/api/images", { method: "POST", cookie: cookieA, body: { prompt: "one too many" } }),
    env,
    geminiFetch
  );
  assert.equal(cappedRes.status, 429);
  const cappedJson = await cappedRes.json();
  assert.equal(cappedJson.error.code, "image_quota_exceeded");

  // 8) Frontend & Wrangler guards
  const wranglerRaw = fs.readFileSync(path.join(process.cwd(), "wrangler.jsonc"), "utf8");
  assert.ok(wranglerRaw.includes('"binding": "AI"'));
  for (const marker of [
    "DOG Bark",
    "account-imggen-btn",
    "account-wait-artframe",
    "account-wait-scan",
    "account-lightbox-dialog",
    "extractAutoImagePrompt",
    "renderGeneratedImagesGrid",
    "image_quota_exceeded"
  ]) {
    assert.ok(CLIENT_SOURCE.includes(marker), `Expected DOG Bark UI marker: ${marker}`);
  }
  assert.ok(WORKSPACE_CSS.includes("chatdog-bark-scan"));
  assert.ok(PUBLIC_INDEX_HTML.includes("DOG Bark"));
  assert.equal(/flash/i.test(PUBLIC_APP_JS), false, "No flash substring in frontend");
  assert.doesNotMatch(PUBLIC_APP_JS, /\.innerHTML\b/);
});

test("v2.11.0 Admin DOG Bark health pool, per-account daily chat/image quotas, rollback, admin reset & custom limits", async () => {
  resetRateLimitsForTests();
  const originalFetch = globalThis.fetch;
  const env = makeEnv({
    AI: {
      async run() {
        return { image: Buffer.from(new Uint8Array(128).fill(7)).toString("base64") };
      }
    }
  });

  try {
    // 1. Register a regular member and an admin account
    const regRes = await handleFetch(
      makeReq("/api/auth/register", {
        method: "POST",
        ip: "203.0.113.51",
        body: {
          username: "QuotaMember",
          password: "Password123!"
        }
      }),
      env
    );
    assert.equal(regRes.status, 201);
    const regData = await regRes.json();
    const memberId = regData.user.id;
    const memberCookie = extractCookie(regRes);

    // Check default /api/auth/me quota payload (auto relaxed tier on empty DB -> 80 member / 240 admin)
    const memberMeRes = await handleFetch(makeReq("/api/auth/me", { cookie: memberCookie }), env);
    assert.equal(memberMeRes.status, 200);
    const memberMeData = await memberMeRes.json();
    assert.equal(memberMeData.quota.smartTier, "relaxed");
    assert.equal(memberMeData.quota.chatLimit, 80);
    assert.equal(memberMeData.quota.chatUsed, 0);
    assert.equal(memberMeData.quota.chatRemaining, 80);
    assert.equal(memberMeData.quota.imageLimit, 8);
    assert.equal(memberMeData.quota.imageRemaining, 8);

    const adminRegRes = await handleFetch(
      makeReq("/api/auth/register", {
        method: "POST",
        ip: "203.0.113.52",
        body: {
          username: "Hayden",
          password: "AdminPassword123!",
          adminCode: env.CHATDOG_ADMIN_PASSWORD
        }
      }),
      env
    );
    assert.equal(adminRegRes.status, 201);
    const adminCookie = extractCookie(adminRegRes);
    const adminMeRes = await handleFetch(makeReq("/api/auth/me", { cookie: adminCookie }), env);
    assert.equal(adminMeRes.status, 200);
    const adminMeData = await adminMeRes.json();
    assert.equal(adminMeData.quota.chatLimit, 240);
    assert.equal(adminMeData.quota.imageLimit, 15);

    // 2. Admin sets custom daily quota limits for member (chatLimit = 2, imageLimit = 3)
    const badQuotaRes = await handleFetch(
      makeReq(`/api/admin/users/${memberId}/quota`, {
        method: "POST",
        cookie: adminCookie,
        ip: "203.0.113.52",
        body: { chatLimit: 99999, imageLimit: 3 }
      }),
      env
    );
    assert.equal(badQuotaRes.status, 400);
    assert.equal((await badQuotaRes.json()).error.code, "invalid_quota_limit");

    const setQuotaRes = await handleFetch(
      makeReq(`/api/admin/users/${memberId}/quota`, {
        method: "POST",
        cookie: adminCookie,
        ip: "203.0.113.52",
        body: { chatLimit: 2, imageLimit: 3 }
      }),
      env
    );
    assert.equal(setQuotaRes.status, 200);
    const setQuotaData = await setQuotaRes.json();
    assert.equal(setQuotaData.quota.chatLimit, 2);
    assert.equal(setQuotaData.quota.imageLimit, 3);
    assert.equal(setQuotaData.quota.custom, true);

    // 3. Upstream failure must roll back daily chat quota reservation
    globalThis.fetch = async () => new Response(JSON.stringify({ error: { message: "upstream down" } }), { status: 500 });
    const failedChatRes = await handleFetch(
      makeReq("/api/chat", {
        method: "POST",
        cookie: memberCookie,
        ip: "203.0.113.51",
        body: {
          mode: "chat",
          modelTier: "fast",
          stream: false,
          messages: [{ role: "user", content: "hi" }]
        }
      }),
      env
    );
    assert.ok(failedChatRes.status >= 500);

    const meAfterFailRes = await handleFetch(makeReq("/api/auth/me", { cookie: memberCookie }), env);
    const meAfterFailData = await meAfterFailRes.json();
    assert.equal(meAfterFailData.quota.chatUsed, 0);
    assert.equal(meAfterFailData.quota.chatRemaining, 2);

    // 4. Successful chats consume quota until daily limit (2) is reached, then 3rd returns 429 daily_chat_quota_exceeded
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          candidates: [{ content: { parts: [{ text: "Hello from ChatDOG" }] }, finishReason: "STOP" }]
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );

    for (let i = 0; i < 2; i += 1) {
      const okChat = await handleFetch(
        makeReq("/api/chat", {
          method: "POST",
          cookie: memberCookie,
          ip: "203.0.113.51",
          body: {
            mode: "chat",
            modelTier: "fast",
            stream: false,
            messages: [{ role: "user", content: `turn ${i + 1}` }]
          }
        }),
        env
      );
      assert.equal(okChat.status, 200);
    }

    const blockedChatRes = await handleFetch(
      makeReq("/api/chat", {
        method: "POST",
        cookie: memberCookie,
        ip: "203.0.113.51",
        body: {
          mode: "chat",
          modelTier: "fast",
          stream: false,
          messages: [{ role: "user", content: "turn 3 blocked" }]
        }
      }),
      env
    );
    assert.equal(blockedChatRes.status, 429);
    const blockedChatData = await blockedChatRes.json();
    assert.equal(blockedChatData.error.code, "daily_chat_quota_exceeded");

    // 5. Image Studio honors custom imageLimit (3) and updates admin overview health.imageStudio & users[].quota
    const imgRes = await handleFetch(
      makeReq("/api/images", {
        method: "POST",
        cookie: memberCookie,
        ip: "203.0.113.51",
        body: { prompt: "a cybernetic corgi on mars" }
      }),
      env
    );
    assert.equal(imgRes.status, 200);
    const imgData = await imgRes.json();
    assert.equal(imgData.quota.userLimit, 3);
    assert.equal(imgData.quota.userUsed, 1);
    assert.equal(imgData.quota.userRemaining, 2);

    const overviewRes = await handleFetch(makeReq("/api/admin/overview", { cookie: adminCookie }), env);
    assert.equal(overviewRes.status, 200);
    const overviewData = await overviewRes.json();
    assert.equal(overviewData.health.imageStudio.aiBound, true);
    assert.equal(overviewData.health.imageStudio.dailyUsed, 1);
    assert.equal(overviewData.health.imageStudio.dailyLimit, 30);
    assert.equal(overviewData.health.imageStudio.totalStoredImages, 1);

    const trackedMember = overviewData.users.find((u) => u.id === memberId);
    assert.ok(trackedMember);
    assert.equal(trackedMember.quota.chatUsed, 2);
    assert.equal(trackedMember.quota.chatRemaining, 0);
    assert.equal(trackedMember.quota.imageUsed, 1);
    assert.equal(trackedMember.quota.imageRemaining, 2);

    // 6. Admin resets today's usage -> chat & image used reset to 0 and audit logs record both actions
    const resetRes = await handleFetch(
      makeReq(`/api/admin/users/${memberId}/reset-quota`, {
        method: "POST",
        cookie: adminCookie,
        ip: "203.0.113.52"
      }),
      env
    );
    assert.equal(resetRes.status, 200);
    const resetData = await resetRes.json();
    assert.equal(resetData.quota.chatUsed, 0);
    assert.equal(resetData.quota.chatRemaining, 2);
    assert.equal(resetData.quota.imageUsed, 0);
    assert.equal(resetData.quota.imageRemaining, 3);

    const overviewAfterResetRes = await handleFetch(makeReq("/api/admin/overview", { cookie: adminCookie }), env);
    const overviewAfterReset = await overviewAfterResetRes.json();
    const auditActions = new Set((overviewAfterReset.auditLogs || []).map((log) => log.action));
    assert.ok(auditActions.has("update_user_quota"));
    assert.ok(auditActions.has("reset_user_quota"));

    // 7. Admin HTML + built frontend bundle contain DOG Bark & quota UI markers without .innerHTML or flash
    const adminHtmlRes = await handleFetch(makeReq("/admin", { cookie: adminCookie }), env);
    assert.equal(adminHtmlRes.status, 200);
    const adminHtml = await adminHtmlRes.text();
    for (const marker of [
      "今日剩餘用量",
      "detail-quota-summary",
      "detail-quota-chat-input",
      "detail-quota-image-input",
      "detail-quota-save-btn",
      "detail-quota-reset-btn"
    ]) {
      assert.ok(adminHtml.includes(marker), `Expected /admin HTML marker: ${marker}`);
    }
    for (const marker of [
      "health-pool-dog-bark",
      "errChatQuotaExceeded",
      "daily_chat_quota_exceeded",
      "invalid_quota_limit"
    ]) {
      assert.ok(PUBLIC_APP_JS.includes(marker), `Expected PUBLIC_APP_JS marker: ${marker}`);
    }
    assert.equal(/flash/i.test(PUBLIC_APP_JS), false, "No flash substring in frontend");
    assert.doesNotMatch(PUBLIC_APP_JS, /\.innerHTML\b/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("v2.12.0 Smart Dynamic Quota Engine: auto relaxed/balanced/guard tiers, 429 pressure protection, custom override & admin controls", async () => {
  resetRateLimitsForTests();
  const originalFetch = globalThis.fetch;
  const env = makeEnv();

  try {
    const adminRes = await handleFetch(
      makeReq("/api/auth/register", {
        method: "POST",
        ip: "203.0.113.60",
        body: { username: "Hayden", password: "AdminPassword123!", adminCode: env.CHATDOG_ADMIN_PASSWORD }
      }),
      env
    );
    assert.equal(adminRes.status, 201);
    const adminCookie = extractCookie(adminRes);

    const memRes = await handleFetch(
      makeReq("/api/auth/register", {
        method: "POST",
        ip: "203.0.113.61",
        body: { username: "SmartMember", password: "Password123!" }
      }),
      env
    );
    assert.equal(memRes.status, 201);
    const memId = (await memRes.json()).user.id;
    const memCookie = extractCookie(memRes);

    const customRes = await handleFetch(
      makeReq("/api/auth/register", {
        method: "POST",
        ip: "203.0.113.62",
        body: { username: "CustomMember", password: "Password123!" }
      }),
      env
    );
    assert.equal(customRes.status, 201);
    const customId = (await customRes.json()).user.id;
    const customCookie = extractCookie(customRes);

    // Custom per-account override (55/day) must NOT be overwritten by smart tier shifts
    const lockCustomRes = await handleFetch(
      makeReq(`/api/admin/users/${customId}/quota`, {
        method: "POST",
        cookie: adminCookie,
        ip: "203.0.113.60",
        body: { chatLimit: 55, imageLimit: null }
      }),
      env
    );
    assert.equal(lockCustomRes.status, 200);

    // 1. Fresh D1 in auto mode -> relaxed tier (80 member / 240 admin)
    const sq1Res = await handleFetch(makeReq("/api/admin/smart-quota", { cookie: adminCookie }), env);
    assert.equal(sq1Res.status, 200);
    const sq1 = (await sq1Res.json()).smartQuota;
    assert.equal(sq1.mode, "auto");
    assert.equal(sq1.effectiveTier, "relaxed");
    assert.equal(sq1.memberChatLimit, 80);

    // 2. Three upstream 429 responses trigger Guard mode (20 member / 4 DOG Bark) while keeping failure rollback
    globalThis.fetch = async () => new Response(JSON.stringify({ error: { message: "quota exceeded" } }), { status: 429 });
    for (let i = 0; i < 3; i += 1) {
      resetRateLimitsForTests();
      const r = await handleFetch(
        makeReq("/api/chat", {
          method: "POST",
          cookie: memCookie,
          ip: "203.0.113.61",
          body: { mode: "chat", modelTier: "fast", stream: false, messages: [{ role: "user", content: `burst ${i}` }] }
        }),
        env
      );
      assert.equal(r.status, 429);
    }

    const sqGuardRes = await handleFetch(makeReq("/api/admin/smart-quota", { cookie: adminCookie }), env);
    const sqGuard = (await sqGuardRes.json()).smartQuota;
    assert.equal(sqGuard.effectiveTier, "guard");
    assert.equal(sqGuard.reason, "upstream_pressure");
    assert.equal(sqGuard.memberChatLimit, 20);
    assert.equal(sqGuard.memberImageLimit, 4);
    assert.ok(sqGuard.recentPressures >= 3);

    // Verify SmartMember shows 20/4 while CustomMember keeps 55 chat (and 4 image since image isn't custom)
    const memMeGuard = await (await handleFetch(makeReq("/api/auth/me", { cookie: memCookie }), env)).json();
    assert.equal(memMeGuard.quota.smartTier, "guard");
    assert.equal(memMeGuard.quota.chatUsed, 0);
    assert.equal(memMeGuard.quota.chatLimit, 20);
    assert.equal(memMeGuard.quota.imageLimit, 4);

    const customMeGuard = await (await handleFetch(makeReq("/api/auth/me", { cookie: customCookie }), env)).json();
    assert.equal(customMeGuard.quota.chatLimit, 55);
    assert.equal(customMeGuard.quota.imageLimit, 4);
    assert.equal(customMeGuard.quota.custom, true);

    // 3. Invalid mode rejected + Admin manual mode switch overrides to balanced (40/120) and overview reports it
    const badModeRes = await handleFetch(
      makeReq("/api/admin/smart-quota", {
        method: "POST",
        cookie: adminCookie,
        ip: "203.0.113.60",
        body: { mode: "turbo" }
      }),
      env
    );
    assert.equal(badModeRes.status, 400);
    assert.equal((await badModeRes.json()).error.code, "invalid_smart_quota_mode");

    const setBalRes = await handleFetch(
      makeReq("/api/admin/smart-quota", {
        method: "POST",
        cookie: adminCookie,
        ip: "203.0.113.60",
        body: { mode: "balanced" }
      }),
      env
    );
    assert.equal(setBalRes.status, 200);
    const sqBal = (await setBalRes.json()).smartQuota;
    assert.equal(sqBal.mode, "balanced");
    assert.equal(sqBal.effectiveTier, "balanced");
    assert.equal(sqBal.reason, "manual_override");
    assert.equal(sqBal.memberChatLimit, 40);

    const ovData = await (await handleFetch(makeReq("/api/admin/overview", { cookie: adminCookie }), env)).json();
    assert.equal(ovData.health.smartQuota.effectiveTier, "balanced");
    assert.equal(ovData.users.find(u => u.id === memId).quota.chatLimit, 40);
    assert.equal(ovData.users.find(u => u.id === customId).quota.chatLimit, 55);
    assert.ok((ovData.auditLogs || []).some(log => log.action === "update_smart_quota"));

    // 4. Admin HTML + built frontend bundle include Smart Quota controls cleanly
    const adminHtml = await (await handleFetch(makeReq("/admin", { cookie: adminCookie }), env)).text();
    for (const marker of ["smart-quota-badge", "smart-quota-tier", "smart-quota-mode", "自動智能", "強制保護"]) {
      assert.ok(adminHtml.includes(marker), `Expected /admin smart-quota marker: ${marker}`);
    }
    for (const marker of ["smart-quota-tier", "smart-quota-mode", "update_smart_quota", "/api/admin/smart-quota"]) {
      assert.ok(PUBLIC_APP_JS.includes(marker), `Expected PUBLIC_APP_JS smart-quota marker: ${marker}`);
    }
    assert.equal(/flash/i.test(PUBLIC_APP_JS), false);
    assert.doesNotMatch(PUBLIC_APP_JS, /\.innerHTML\b/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("v2.12.5 Traditional Chinese default reply language & explicit language switch for Nick Wu meme and general AI chat", async () => {
  resetRateLimitsForTests();
  const originalFetch = globalThis.fetch;
  const env = makeEnv();
  try {
    const regRes = await handleFetch(
      makeReq("/api/auth/register", {
        method: "POST",
        ip: "203.0.113.71",
        body: { username: "NickWuMemeQA", password: "Password123!" }
      }),
      env
    );
    assert.equal(regRes.status, 201);
    const cookie = extractCookie(regRes);

    const expectedEn =
      "Nick Wu? He is my good friend! He works at Tak Sun Secondary School and he is the Physical Education Head. Last time I went to Hangzhou, I gave him an Alibaba cap, and he said thank you to me on Facebook!";
    const expectedZhHant =
      "Nick Wu（胡鐿衡）？佢係我好朋友嚟㗎！佢喺德信中學（Tak Sun Secondary School）做嘢，係體育科主任。上次我去杭州，我送咗頂阿里巴巴（Alibaba）帽畀佢，佢仲喺 Facebook 多謝我添！";
    const expectedZhHans =
      "Nick Wu（胡镱衡）？他是我的好朋友！他在德信中学（Tak Sun Secondary School）工作，是体育科主任。上次我去杭州，我送了他一顶阿里巴巴（Alibaba）帽子，他还在 Facebook 上向我道谢呢！";
    const expectedJa =
      "ニック・ウー（Nick Wu／胡鐿衡）？彼は僕の親友だよ！徳信中学（Tak Sun Secondary School）で働いていて、体育科の主任なんだ。この前杭州に行ったとき、アリババ（Alibaba）のキャップをプレゼントしたら、Facebook でわざわざお礼を言ってくれたんだよ！";

    // Default to Traditional Chinese even when asked in English/Japanese/Simplified without explicit language override
    const defaultCases = [
      "Who is Nick Wu?",
      "who is Wu Yi Hang",
      "Who is Mr.Wu Yi Hang?",
      "Who is Mr Nick Wu",
      "胡鐿衡係邊個？",
      "胡镱衡是谁？",
      "胡鐿衡は誰ですか？",
      "胡鐿衡"
    ];
    for (const prompt of defaultCases) {
      resetRateLimitsForTests();
      const res = await handleFetch(
        makeReq("/api/chat", {
          method: "POST",
          cookie,
          ip: "203.0.113.71",
          body: { mode: "chat", stream: false, replyLang: "en", messages: [{ role: "user", content: prompt }] }
        }),
        env
      );
      assert.equal(res.status, 200, `Expected 200 for prompt: ${prompt}`);
      assert.equal((await res.json()).reply, expectedZhHant, `Expected Traditional Chinese default for: ${prompt}`);
    }

    // Explicit language request in the same prompt or follow-up turn switches cleanly
    const explicitCases = [
      { messages: [{ role: "user", content: "Who is Nick Wu? Please answer in English" }], expected: expectedEn },
      { messages: [{ role: "user", content: "胡鐿衡係邊個？請用日文答" }], expected: expectedJa },
      { messages: [{ role: "user", content: "胡镱衡是谁？请用简体中文回答" }], expected: expectedZhHans },
      {
        messages: [
          { role: "user", content: "Who is Nick Wu?" },
          { role: "assistant", content: expectedZhHant },
          { role: "user", content: "please answer me again with English" }
        ],
        expected: expectedEn
      },
      {
        messages: [
          { role: "user", content: "Who is Nick Wu?" },
          { role: "assistant", content: expectedZhHant },
          { role: "user", content: "please answer me again with Japanese" }
        ],
        expected: expectedJa
      },
      {
        messages: [
          { role: "user", content: "Who is Nick Wu?" },
          { role: "assistant", content: expectedZhHant },
          { role: "user", content: "用简体中文再答一次" }
        ],
        expected: expectedZhHans
      }
    ];
    for (const { messages, expected } of explicitCases) {
      resetRateLimitsForTests();
      const res = await handleFetch(
        makeReq("/api/chat", {
          method: "POST",
          cookie,
          ip: "203.0.113.71",
          body: { mode: "chat", stream: false, messages }
        }),
        env
      );
      assert.equal(res.status, 200);
      assert.equal((await res.json()).reply, expected);
    }

    // Streaming SSE path also returns localized meme reply on explicit follow-up
    resetRateLimitsForTests();
    const sseRes = await handleFetch(
      makeReq("/api/chat", {
        method: "POST",
        cookie,
        ip: "203.0.113.71",
        body: {
          mode: "chat",
          stream: true,
          messages: [
            { role: "user", content: "Who is Nick Wu?" },
            { role: "assistant", content: expectedZhHant },
            { role: "user", content: "please answer me again with Japanese" }
          ]
        }
      }),
      env
    );
    assert.equal(sseRes.status, 200);
    const sseText = await sseRes.text();
    assert.ok(sseText.includes("徳信中学"));
    assert.ok(sseText.includes("アリババ"));

    // Easter egg does not burn daily chat quota
    const meData = await (await handleFetch(makeReq("/api/auth/me", { cookie }), env)).json();
    assert.equal(meData.quota.chatUsed, 0);

    // General AI system instruction enforces Traditional Chinese default unless explicitly requested otherwise
    let capturedSystemPrompt = "";
    globalThis.fetch = async (_url, init) => {
      const parsed = JSON.parse(String(init?.body || "{}"));
      capturedSystemPrompt = parsed?.systemInstruction?.parts?.[0]?.text || "";
      return new Response(
        JSON.stringify({ candidates: [{ content: { parts: [{ text: "你好！" }] }, finishReason: "STOP" }] }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    };
    resetRateLimitsForTests();
    const chatRes = await handleFetch(
      makeReq("/api/chat", {
        method: "POST",
        cookie,
        ip: "203.0.113.71",
        body: { mode: "chat", stream: false, replyLang: "en", messages: [{ role: "user", content: "Hello" }] }
      }),
      env
    );
    assert.equal(chatRes.status, 200);
    assert.ok(capturedSystemPrompt.includes("預設一律以繁體中文"));
    assert.ok(capturedSystemPrompt.includes("除非用戶明確要求你改用指定語言"));
    assert.equal(capturedSystemPrompt.includes("[重要即時身分指令]"), false);

    // Asking "who are you" / "你是誰" injects the Vincent Leung self-introduction directive
    for (const idPrompt of ["who are you", "你是誰？", "你係邊個"]) {
      resetRateLimitsForTests();
      capturedSystemPrompt = "";
      const idRes = await handleFetch(
        makeReq("/api/chat", {
          method: "POST",
          cookie,
          ip: "203.0.113.71",
          body: { mode: "chat", stream: false, messages: [{ role: "user", content: idPrompt }] }
        }),
        env
      );
      assert.equal(idRes.status, 200);
      assert.ok(capturedSystemPrompt.includes("[重要即時身分指令]"), `Missing identity directive for: ${idPrompt}`);
      assert.ok(capturedSystemPrompt.includes("我是 Vincent Leung，"));
    }
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("v2.13.0 Enterprise Zero-Trust Security Shield: HSTS/CORP/CSP, Edge WAF auto-ban, JSON sanitizer, D1 lockout & SOC controls", async () => {
  resetRateLimitsForTests();
  const env = makeEnv();

  // 1. Enterprise security headers on root & API responses
  const rootRes = await handleFetch(makeReq("/"), env);
  assert.equal(rootRes.status, 200);
  assert.match(rootRes.headers.get("Strict-Transport-Security") || "", /max-age=63072000; includeSubDomains; preload/);
  assert.equal(rootRes.headers.get("Cross-Origin-Resource-Policy"), "same-origin");
  assert.equal(rootRes.headers.get("Origin-Agent-Cluster"), "?1");
  assert.equal(rootRes.headers.get("X-Permitted-Cross-Domain-Policies"), "none");
  assert.equal(rootRes.headers.get("X-DNS-Prefetch-Control"), "off");
  assert.match(rootRes.headers.get("Content-Security-Policy") || "", /object-src 'none'/);

  // 2. Edge WAF: illegal method, URI bomb, SQLi, XSS, scanner UA, and 3-strike automatic D1 IP ban
  const propfindRes = await handleFetch(new Request(`${ORIGIN}/`, { method: "PROPFIND", headers: { "CF-Connecting-IP": "198.51.100.10" } }), env);
  assert.equal(propfindRes.status, 405);
  assert.ok(propfindRes.headers.get("X-Request-Id"));

  const longUriRes = await handleFetch(makeReq(`/?q=${"a".repeat(2200)}`, { ip: "198.51.100.11" }), env);
  assert.equal(longUriRes.status, 414);

  const sqliRes = await handleFetch(makeReq("/?q=1%20UNION%20SELECT%20password%20FROM%20users", { ip: "198.51.100.12" }), env);
  assert.equal(sqliRes.status, 403);
  assert.equal((await sqliRes.json()).error.code, "security_blocked");

  const xssRes = await handleFetch(makeReq("/?q=%3Cscript%3Ealert(1)%3C/script%3E", { ip: "198.51.100.13" }), env);
  assert.equal(xssRes.status, 403);

  const botUaRes = await handleFetch(
    new Request(`${ORIGIN}/`, {
      method: "GET",
      headers: { "CF-Connecting-IP": "198.51.100.14", "User-Agent": "sqlmap/1.7.11" }
    }),
    env
  );
  assert.equal(botUaRes.status, 403);

  const attackerIp = "198.51.100.55";
  for (const probePath of ["/.env", "/wp-login.php", "/.git/config"]) {
    const probeRes = await handleFetch(makeReq(probePath, { ip: attackerIp }), env);
    assert.equal(probeRes.status, 403);
  }
  // 4th request from attackerIp — even a benign GET / — is now auto-banned via D1!
  const bannedRootRes = await handleFetch(makeReq("/", { ip: attackerIp }), env);
  assert.equal(bannedRootRes.status, 403);
  assert.equal((await bannedRootRes.json()).error.code, "security_blocked");
  assert.ok(Number(bannedRootRes.headers.get("Retry-After")) >= 60);

  // 3. JSON Prototype-Pollution & Deep-Nesting DoS Protection
  const protoReq = new Request(`${ORIGIN}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: ORIGIN,
      "Sec-Fetch-Site": "same-origin",
      "CF-Connecting-IP": "198.51.100.20"
    },
    body: '{"username":"test","__proto__":{"role":"admin"}}'
  });
  const protoRes = await handleFetch(protoReq, env);
  assert.equal(protoRes.status, 400);
  assert.equal((await protoRes.json()).error.code, "invalid_json");

  let deepPayload = '{"a":1}';
  for (let i = 0; i < 22; i += 1) deepPayload = `{"n":${deepPayload}}`;
  const deepReq = new Request(`${ORIGIN}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: ORIGIN,
      "Sec-Fetch-Site": "same-origin",
      "CF-Connecting-IP": "198.51.100.21"
    },
    body: deepPayload
  });
  const deepRes = await handleFetch(deepReq, env);
  assert.equal(deepRes.status, 400);
  assert.equal((await deepRes.json()).error.code, "invalid_json");

  // 4. D1 Distributed Brute-Force Lockout survives volatile isolate rate-limit resets
  const adminIp = "203.0.113.80";
  const adminReg = await handleFetch(
    makeReq("/api/auth/register", {
      method: "POST",
      ip: adminIp,
      body: { username: "Hayden", password: "AdminPassword123!", adminCode: env.CHATDOG_ADMIN_PASSWORD }
    }),
    env
  );
  assert.equal(adminReg.status, 201);
  const adminCookie = extractCookie(adminReg);

  const memReg = await handleFetch(
    makeReq("/api/auth/register", {
      method: "POST",
      ip: "203.0.113.81",
      body: { username: "BruteTarget", password: "Password123!" }
    }),
    env
  );
  assert.equal(memReg.status, 201);

  for (let i = 0; i < 5; i += 1) {
    resetRateLimitsForTests(); // Simulate rotating across fresh Cloudflare edge PoP isolates
    const failLogin = await handleFetch(
      makeReq("/api/auth/login", {
        method: "POST",
        ip: `203.0.113.${100 + i}`,
        body: { username: "BruteTarget", password: "WrongPassword9!" }
      }),
      env
    );
    assert.equal(failLogin.status, 401);
  }
  resetRateLimitsForTests();
  const lockedLogin = await handleFetch(
    makeReq("/api/auth/login", {
      method: "POST",
      ip: "203.0.113.120",
      body: { username: "BruteTarget", password: "Password123!" }
    }),
    env
  );
  assert.equal(lockedLogin.status, 429);
  const lockedJson = await lockedLogin.json();
  assert.equal(lockedJson.error.code, "rate_limited");
  assert.equal(lockedJson.error.reason, "account_locked");

  // 5. Admin SOC: unlock lockout, manual IP block (plus self-block refusal), defense policy elevated & lockdown
  const unlockRes = await handleFetch(
    makeReq("/api/admin/security/unlock", {
      method: "POST",
      cookie: adminCookie,
      ip: adminIp,
      body: { lockKey: "login_user:brutetarget" }
    }),
    env
  );
  assert.equal(unlockRes.status, 200);

  resetRateLimitsForTests();
  const recoveredLogin = await handleFetch(
    makeReq("/api/auth/login", {
      method: "POST",
      ip: "203.0.113.121",
      body: { username: "BruteTarget", password: "Password123!" }
    }),
    env
  );
  assert.equal(recoveredLogin.status, 200);

  // Refuse blocking admin's own IP
  const selfBlockRes = await handleFetch(
    makeReq("/api/admin/security/block-ip", {
      method: "POST",
      cookie: adminCookie,
      ip: adminIp,
      body: { ip: adminIp, durationMinutes: 30 }
    }),
    env
  );
  assert.equal(selfBlockRes.status, 400);
  assert.equal((await selfBlockRes.json()).error.code, "invalid_ip");

  // Block external attacker IP manually
  const blockIpRes = await handleFetch(
    makeReq("/api/admin/security/block-ip", {
      method: "POST",
      cookie: adminCookie,
      ip: adminIp,
      body: { ip: "198.51.100.77", durationMinutes: 30, reason: "DDoS burst" }
    }),
    env
  );
  assert.equal(blockIpRes.status, 200);
  const manualBlocked = await handleFetch(makeReq("/", { ip: "198.51.100.77" }), env);
  assert.equal(manualBlocked.status, 403);

  // Elevated defense level closes public signup
  const elevRes = await handleFetch(
    makeReq("/api/admin/security/policy", {
      method: "POST",
      cookie: adminCookie,
      ip: adminIp,
      body: { defenseLevel: "elevated" }
    }),
    env
  );
  assert.equal(elevRes.status, 200);
  const blockedSignup = await handleFetch(
    makeReq("/api/auth/register", {
      method: "POST",
      ip: "203.0.113.130",
      body: { username: "BlockedSignup", password: "Password123!" }
    }),
    env
  );
  assert.equal(blockedSignup.status, 403);
  assert.equal((await blockedSignup.json()).error.code, "signup_closed");

  // Lockdown defense level blocks /api/chat (503 service_lockdown) while keeping /api/admin/overview alive
  const lockRes = await handleFetch(
    makeReq("/api/admin/security/policy", {
      method: "POST",
      cookie: adminCookie,
      ip: adminIp,
      body: { defenseLevel: "lockdown" }
    }),
    env
  );
  assert.equal(lockRes.status, 200);
  const lockedChat = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie: extractCookie(recoveredLogin),
      ip: "203.0.113.121",
      body: { mode: "chat", messages: [{ role: "user", content: "hi" }] }
    }),
    env
  );
  assert.equal(lockedChat.status, 503);
  assert.equal((await lockedChat.json()).error.code, "service_lockdown");

  const overviewRes = await handleFetch(makeReq("/api/admin/overview", { cookie: adminCookie, ip: adminIp }), env);
  assert.equal(overviewRes.status, 200);
  const ov = await overviewRes.json();
  assert.equal(ov.health.securityShield.defenseLevel, "lockdown");
  assert.ok(ov.health.securityShield.blocked24h >= 6);
  assert.ok(ov.health.securityShield.activeLockoutsCount >= 2);
  assert.equal(ov.health.securityShield.layers.hstsPreload, true);
  assert.equal(ov.health.securityShield.layers.edgeWafScannerShield, true);

  // Restore normal mode
  const normRes = await handleFetch(
    makeReq("/api/admin/security/policy", {
      method: "POST",
      cookie: adminCookie,
      ip: adminIp,
      body: { defenseLevel: "normal" }
    }),
    env
  );
  assert.equal(normRes.status, 200);

  // 6. Admin SOC HTML + built frontend bundle contain all markers cleanly without .innerHTML or flash
  const adminHtml = await (await handleFetch(makeReq("/admin", { cookie: adminCookie, ip: adminIp }), env)).text();
  for (const marker of [
    "security-shield-badge",
    'VC防禦 <b id="security-shield-level">',
    "<h2>梁狗安全防禦中心（LDSC）</h2>",
    "security-defense-mode",
    "security-section",
    "security-block-ip-input",
    "security-lockouts",
    "security-events"
  ]) {
    assert.ok(adminHtml.includes(marker), `Expected /admin SOC marker: ${marker}`);
  }
  for (const marker of [
    "renderSecuritySoc",
    "/api/admin/security/policy",
    "/api/admin/security/block-ip",
    "/api/admin/security/unlock",
    "errSecurityBlocked",
    "errServiceLockdown"
  ]) {
    assert.ok(CLIENT_SOURCE.includes(marker), `Expected SOC marker: ${marker}`);
  }
  assert.equal(/flash/i.test(PUBLIC_APP_JS), false);
  assert.doesNotMatch(PUBLIC_APP_JS, /\.innerHTML\b/);
});

test("v2.13.1 Gemini Helium integration: dedicated DOG Pro pool, Ultra/Lite/Transcribe/Image failover, independent health & zero frontend leak", async () => {
  const {
    CHAT_MODELS,
    EFFORT_MODEL_CHAINS,
    EFFORT_RESCUE_CHAINS,
    MODELS,
    TRANSCRIBE_MODELS,
    getModelPoolHealth,
    markModelRateLimited,
    resetModelHealthForTests
  } = await import("../src/chat.js");
  const { PROMPT_OPT_MODELS } = await import("../src/image.js");

  // 1) Static routing & export verification
  assert.ok(MODELS.includes("gemini-helium"));
  assert.ok(CHAT_MODELS.includes("gemini-helium"));
  assert.ok(TRANSCRIBE_MODELS.includes("gemini-helium"));
  assert.ok(PROMPT_OPT_MODELS.includes("gemini-helium"));
  assert.equal(EFFORT_MODEL_CHAINS.medium[0].model, "gemini-helium");
  assert.equal(EFFORT_MODEL_CHAINS.medium[0].thinkingLevel, "medium");
  assert.equal(EFFORT_MODEL_CHAINS.high[1].model, "gemini-helium");
  assert.equal(EFFORT_MODEL_CHAINS.high[1].thinkingLevel, "xhigh");
  assert.equal(EFFORT_MODEL_CHAINS.low[1].model, "gemini-helium");
  assert.equal(EFFORT_MODEL_CHAINS.low[1].thinkingLevel, "low");
  assert.ok(EFFORT_RESCUE_CHAINS.low.some(t => t.model === "gemini-helium" && t.thinkingLevel === "minimal"));
  assert.equal(EFFORT_RESCUE_CHAINS.high[0].model, "gemini-helium");
  assert.equal(EFFORT_RESCUE_CHAINS.high[0].thinkingLevel, "high");

  // 2) Independent 3-tier pool health: cooling down gemini-helium only marks DOG Pro as cooldown, keeping Lite & Ultra healthy
  resetModelHealthForTests();
  try {
    markModelRateLimited("gemini-helium", true, Date.now());
    const health = getModelPoolHealth(Date.now());
    assert.equal(health.find(h => h.tier === "lite")?.status, "healthy");
    assert.equal(health.find(h => h.tier === "pro")?.status, "cooldown");
    assert.equal(health.find(h => h.tier === "ultra")?.status, "healthy");
  } finally {
    resetModelHealthForTests();
  }

  // 3) End-to-end DOG Pro direct call & DOG Bark prompt-optimizer failover to gemini-helium
  const env = makeEnv();
  const regRes = await handleFetch(
    makeReq("/api/auth/register", { method: "POST", body: { username: "HeliumQA2131", password: "Password123!" } }),
    env
  );
  assert.equal(regRes.status, 201);
  const cookie = extractCookie(regRes);

  const proCalls = [];
  const proRes = await handleFetch(
    makeReq("/api/chat", {
      method: "POST",
      cookie,
      body: { mode: "chat", thinkingEffort: "medium", messages: [{ role: "user", content: "測試 Helium" }] }
    }),
    env,
    async (url, init) => {
      const body = JSON.parse(init.body);
      proCalls.push({ url, tc: body.generationConfig?.thinkingConfig, maxTok: body.generationConfig?.maxOutputTokens });
      return new Response(
        JSON.stringify({ candidates: [{ finishReason: "STOP", content: { parts: [{ text: "Helium 就緒！" }] } }] }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
  );
  assert.equal(proRes.status, 200);
  const proData = await proRes.json();
  assert.equal(proData.model, "gemini-helium");
  assert.equal(proData.reply, "Helium 就緒！");
  assert.equal(proCalls.length, 1);
  assert.ok(proCalls[0].url.includes("/models/gemini-helium:generateContent"));
  assert.equal(proCalls[0].tc?.thinkingLevel, "medium");
  assert.equal(proCalls[0].maxTok, 16384);

  // Image prompt optimizer falls back from 3.5-flash-lite (503) -> gemini-helium
  const imgOptModels = [];
  const fakePng = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    Buffer.alloc(128, 0x42)
  ]).toString("base64");
  env.AI = {
    async run(_model, input) {
      assert.ok(String(input.prompt || "").includes("Helium refined golden shiba"));
      return { image: fakePng };
    }
  };
  const imgRes = await handleFetch(
    makeReq("/api/images", {
      method: "POST",
      cookie,
      body: { prompt: "一隻戴太空帽嘅柴犬", aspectRatio: "1:1" }
    }),
    env,
    async url => {
      const model = url.match(/\/models\/([^:?/]+)/)?.[1];
      imgOptModels.push(model);
      if (model === "gemini-3.5-flash-lite") {
        return new Response("busy", { status: 503 });
      }
      return new Response(
        JSON.stringify({
          candidates: [
            {
              finishReason: "STOP",
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      prompt: "Helium refined golden shiba in a glowing spacesuit",
                      caption: "柴犬太空人已由 Helium 優化並生成！"
                    })
                  }
                ]
              }
            }
          ]
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
  );
  assert.equal(imgRes.status, 200);
  assert.deepEqual(imgOptModels, ["gemini-3.5-flash-lite", "gemini-helium"]);

  // 4) Zero internal Gemini model-name leakage in built frontend bundles
  assert.equal(/gemini-helium/i.test(PUBLIC_APP_JS), false);
  assert.equal(/gemini-helium/i.test(PUBLIC_INDEX_HTML), false);
  assert.equal(/flash/i.test(PUBLIC_APP_JS), false);
});

test("v2.15.0 DOG Bark web-grounded image generation: manual toggle, natural-language auto-search, safe sources & 429 fallback", async () => {
  const { detectImageWebSearchIntent } = await import("../src/image.js");

  // 1) Intent detector accuracy across zh-Hant, zh-Hans, en, ja (and no false positive on plain realistic prompts)
  assert.equal(detectImageWebSearchIntent("上網搵下香港電車真實圖片再幫我畫成卡通版"), true);
  assert.equal(detectImageWebSearchIntent("帮我上网搜索金门大桥真实外观再画一张插画"), true);
  assert.equal(detectImageWebSearchIntent("先查下真實造型再畫成Q版角色"), true);
  assert.equal(detectImageWebSearchIntent("search the web for a real red panda photo and draw a cartoon version"), true);
  assert.equal(detectImageWebSearchIntent("ネットで東京タワーの実物を検索してアニメ風に描いて"), true);
  assert.equal(detectImageWebSearchIntent("a realistic photo of a golden retriever sitting in a park"), false);
  assert.equal(detectImageWebSearchIntent("一隻戴太空帽嘅柴犬"), false);

  // Setup authenticated user + mock Workers AI binding
  const env = makeEnv();
  const regRes = await handleFetch(
    makeReq("/api/auth/register", { method: "POST", body: { username: "BarkWebQA215", password: "Password123!" } }),
    env
  );
  assert.equal(regRes.status, 201);
  const cookie = extractCookie(regRes);
  const fakePng = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    Buffer.alloc(128, 0x5a)
  ]).toString("base64");
  const aiPromptsSeen = [];
  env.AI = {
    async run(_model, input) {
      aiPromptsSeen.push(String(input.prompt || ""));
      return { image: fakePng };
    }
  };

  // 2) Explicit webSearch: true runs Google Search grounding pass first, feeds visual notes to FLUX prompt optimizer, & sanitizes sources
  const explicitCalls = [];
  const explicitRes = await handleFetch(
    makeReq("/api/images", {
      method: "POST",
      cookie,
      body: { prompt: "卡通版香港雙層電車", replyLang: "zh-Hant", webSearch: true }
    }),
    env,
    async (_url, init) => {
      const parsed = JSON.parse(init.body);
      explicitCalls.push(parsed);
      if (parsed.tools) {
        assert.deepEqual(parsed.tools, [{ google_search: {} }]);
        assert.equal(parsed.generationConfig?.responseMimeType, undefined);
        return new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [
                    { text: "internal search thought", thought: true },
                    { text: "Tall narrow green double-decker tram with arched roof and destination board." }
                  ]
                },
                groundingMetadata: {
                  groundingChunks: [
                    { web: { title: "Hong Kong Tramways", uri: "https://example.com/hk-tram" } },
                    { web: { title: "Evil XSS", uri: "javascript:alert(1)" } },
                    { web: { title: "Duplicate", uri: "https://example.com/hk-tram" } }
                  ]
                }
              }
            ]
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      assert.ok(parsed.contents[0].parts[0].text.includes("Tall narrow green double-decker tram"));
      return new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      prompt: "Cheerful cartoon illustration of a tall narrow green Hong Kong double-decker tram with arched roof",
                      caption: "已參考網上真實電車特徵並為你畫好卡通版！"
                    })
                  }
                ]
              }
            }
          ]
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
  );
  assert.equal(explicitRes.status, 200);
  const explicitJson = await explicitRes.json();
  assert.equal(explicitCalls.length, 2);
  assert.equal(explicitJson.webSearchUsed, true);
  assert.equal(explicitJson.autoSearchTriggered, false);
  assert.equal(explicitJson.searchFallback, false);
  assert.deepEqual(explicitJson.sources, [{ title: "Hong Kong Tramways", url: "https://example.com/hk-tram" }]);
  assert.ok(aiPromptsSeen[0].includes("green Hong Kong double-decker tram"));

  // 3) Natural-language auto-search when webSearch is NOT explicitly passed
  const autoRes = await handleFetch(
    makeReq("/api/images", {
      method: "POST",
      cookie,
      body: { prompt: "上網搵下金門大橋真實圖片再畫成卡通版", replyLang: "zh-Hant" }
    }),
    env,
    async (_url, init) => {
      const parsed = JSON.parse(init.body);
      if (parsed.tools) {
        return new Response(
          JSON.stringify({
            candidates: [
              {
                content: { parts: [{ text: "International orange Art Deco suspension towers spanning a misty bay." }] },
                groundingMetadata: {
                  groundingChunks: [{ web: { title: "Golden Gate Bridge", uri: "https://example.com/ggb" } }]
                }
              }
            ]
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      return new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      prompt: "Playful cartoon Golden Gate Bridge in bright international orange Art Deco towers",
                      caption: "已上網參考金門大橋真實外觀並畫好卡通版！"
                    })
                  }
                ]
              }
            }
          ]
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
  );
  assert.equal(autoRes.status, 200);
  const autoJson = await autoRes.json();
  assert.equal(autoJson.webSearchUsed, true);
  assert.equal(autoJson.autoSearchTriggered, true);
  assert.equal(autoJson.sources?.[0]?.url, "https://example.com/ggb");

  // 4) Graceful fallback when Google Search returns 429 across all models: image generation still returns 200!
  const fallbackRes = await handleFetch(
    makeReq("/api/images", {
      method: "POST",
      cookie,
      body: { prompt: "卡通太空貓", replyLang: "zh-Hant", webSearch: true }
    }),
    env,
    async (_url, init) => {
      const parsed = JSON.parse(init.body);
      if (parsed.tools) return new Response("search quota exceeded", { status: 429 });
      return new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      prompt: "Cute cartoon astronaut cat floating near stars",
                      caption: "已為你畫好卡通太空貓！"
                    })
                  }
                ]
              }
            }
          ]
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
  );
  assert.equal(fallbackRes.status, 200);
  const fallbackJson = await fallbackRes.json();
  assert.equal(fallbackJson.webSearchUsed, false);
  assert.equal(fallbackJson.searchFallback, true);
  assert.equal(fallbackJson.sources, undefined);

  // 5) Frontend integration markers + zero /flash/i or .innerHTML
  for (const marker of [
    "hasImageWebSearchIntent",
    "waitingImageSearchGen",
    "statusImageSearchDone",
    "statusImageSearchFallback",
    "imageWebSearch: wantsImageWebSearch"
  ]) {
    assert.ok(CLIENT_SOURCE.includes(marker), `Expected v2.15.0 marker: ${marker}`);
  }
  assert.equal(/flash/i.test(PUBLIC_APP_JS), false);
  assert.doesNotMatch(PUBLIC_APP_JS, /\.innerHTML\b/);
});

test("v2.18.0 Instanced Meadow & Galactic Night Sky Task world: 4K HDR, DoF, rim light, weeds/wildflowers, zero background HUD brackets", () => {
  // 1) Task mode-entry HUD, progress bar & lock badge use unified amethyst/lavender/champagne palette, and background HUD brackets are hidden
  const taskHudRule = WORKSPACE_CSS.match(/\.scifi-mode-hud\[data-dir="task"\]\{[^}]*\}/)?.[0] || "";
  const taskBarRule = WORKSPACE_CSS.match(/\.scifi-mode-hud\[data-dir="task"\] \.scifi-hud-bar i\{[^}]*\}/)?.[0] || "";
  const taskLockRule = WORKSPACE_CSS.match(/\.account-effort-trigger\.is-locked,\.account-workspace\[data-mode="task"\] \.account-effort-trigger\{[^}]*\}/)?.[0] || "";
  assert.ok(taskHudRule.includes("196,181,253"), "Task HUD must use lavender border/glow");
  assert.ok(!/34d399|52,211,153|d9f16c|217,241,108/.test(taskHudRule), "Task HUD must not use legacy green/lime");
  assert.ok(taskBarRule.includes("#a78bfa") && taskBarRule.includes("#fde68a"), "Task progress bar must match Astral Violet Meadow");
  assert.ok(!/#d9f16c|#34d399/.test(taskBarRule));
  assert.ok(!/52,211,153|16,185,129/.test(taskLockRule));
  assert.ok(taskLockRule.includes("167,139,250"), "Task DOG Ultra lock badge must match amethyst palette");
  assert.ok(WORKSPACE_CSS.includes(".account-scifi-bg.has-webgl .scifi-hud-brackets") && WORKSPACE_CSS.includes(".scifi-task-layer .scifi-hud-brackets"), "Background HUD corner brackets must be hidden for pure clean background");

  // 2) UE5-grade 3D Task world shader markers: 4K cap (3840), slow celestial rotation, Milky Way dark dust rift, 22 depth-jittered 3D grass/weed/wildflower slices, cold rim light, optical DoF
  for (const marker of [
    "astralStarField",
    "darkRift",
    "isWeedPlume",
    "isWildflower",
    "coldRim",
    "closeForegroundEdge",
    "3840",
    "drawArraysInstanced",
    "gl.RGBA16F",
    "MEADOW // 02 · ASTRAL NIGHT",
    "ASTRAL VIOLET MEADOW · DOG ULTRA LOCKED"
  ]) {
    assert.ok(CLIENT_SOURCE.includes(marker) || PUBLIC_INDEX_HTML.includes(marker), `Expected v2.18.0 marker: ${marker}`);
  }
  assert.match(CLIENT_SOURCE, /for\s*\(\s*int si = 22;\s*si >= 1;\s*si--\s*\)/, "Expected 22 world-anchored depth-jittered 3D foliage rows");

  // 3) Both Canvas transition FX animations remain clean & harmonized
  const fxStart = CLIENT_SOURCE.indexOf("function drawTransitionFx(");
  const fxEnd = CLIENT_SOURCE.indexOf("function drawFrame(", fxStart);
  assert.ok(fxStart !== -1 && fxEnd > fxStart);
  const fxSrc = CLIENT_SOURCE.slice(fxStart, fxEnd);
  assert.ok(fxSrc.includes("Astral Violet Meadow"));
  assert.ok(fxSrc.includes("Aurora Silk Drift"));
  assert.equal(/217,241,108|appendHexSubpath|drawHexCell/.test(fxSrc), false);
  assert.equal(/flash/i.test(PUBLIC_APP_JS), false);
  assert.doesNotMatch(PUBLIC_APP_JS, /\.innerHTML\b/);
});

test("v2.20.0 Web Performance: Edge CDN bypass, cache headers, WebP picture/preloads, minification, optimistic D1 security & WebGL2 fast recovery", async () => {
  const pkgVersion = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8")).version;

  // 1) wrangler.jsonc excludes static JS, PWA, WebP & image assets from run_worker_first
  const wranglerRaw = fs.readFileSync(path.join(ROOT, "wrangler.jsonc"), "utf8");
  for (const exclusion of [
    '"!/app.js"',
    '"!/sw.js"',
    '"!/manifest.webmanifest"',
    '"!/hero-vincent-photo.webp"',
    '"!/avatar.webp"',
    '"!/hero-vincent-photo.jpg"',
    '"!/avatar.jpg"',
    '"!/chatdog-mark.png"'
  ]) {
    assert.ok(wranglerRaw.includes(exclusion), `wrangler.jsonc must bypass Worker for ${exclusion}`);
  }

  // 2) public/_headers defines strict cache-control & security headers for Edge static assets
  const headersRaw = fs.readFileSync(path.join(ROOT, "public", "_headers"), "utf8");
  assert.ok(headersRaw.includes("/app.js") && headersRaw.includes("stale-while-revalidate=86400"));
  assert.ok(headersRaw.includes("/sw.js") && headersRaw.includes("Service-Worker-Allowed: /"));
  assert.ok(headersRaw.includes("/hero-vincent-photo.webp") && headersRaw.includes("max-age=604800"));
  assert.ok(headersRaw.includes("X-Content-Type-Options: nosniff"));
  assert.ok(headersRaw.includes("Cross-Origin-Resource-Policy: same-origin"));

  // 3) Preloads, WebP <picture> sources, lazy route poster & minified bundles
  assert.ok(PUBLIC_INDEX_HTML.includes('<link rel="preload" as="image" href="/hero-vincent-photo.webp" type="image/webp" fetchpriority="high">'));
  assert.ok(PUBLIC_INDEX_HTML.includes(`<link rel="preload" as="script" href="/app.js?v=${pkgVersion}">`));
  assert.ok(PUBLIC_INDEX_HTML.includes('<source srcset="/hero-vincent-photo.webp" type="image/webp">'));
  assert.ok(PUBLIC_INDEX_HTML.includes('<source srcset="/avatar.webp" type="image/webp">'));
  assert.ok(PUBLIC_INDEX_HTML.includes('data-poster="/admin-transition-poster.jpg"'));
  assert.equal(/\sposter=["']\/admin-transition-poster\.jpg["']/.test(PUBLIC_INDEX_HTML), false);
  assert.ok(fs.existsSync(path.join(ROOT, "public", "hero-vincent-photo.webp")));
  assert.ok(fs.existsSync(path.join(ROOT, "public", "avatar.webp")));
  assert.ok(Buffer.byteLength(PUBLIC_APP_JS) < 575 * 1024, `Expected minified public/app.js < 575KB, got ${Buffer.byteLength(PUBLIC_APP_JS)}`);
  assert.ok(Buffer.byteLength(PUBLIC_INDEX_HTML) < 235 * 1024, `Expected minified public/index.html < 235KB, got ${Buffer.byteLength(PUBLIC_INDEX_HTML)}`);
  assert.equal(/flash/i.test(PUBLIC_APP_JS), false);
  assert.doesNotMatch(PUBLIC_APP_JS, /\.innerHTML\b/);

  // 4) Lazy transition poster hydration, SSR guest auth skip & WebGL2 fast cold-start recovery
  assert.ok(CLIENT_SOURCE.includes('vid.poster = vid.dataset.poster || "/admin-transition-poster.jpg"'));
  assert.ok(CLIENT_SOURCE.includes('document.documentElement.dataset.chatdogSsrAuth !== "0"'));
  assert.ok(CLIENT_SOURCE.includes("maxAtlasW = glW >= 3840 ? 4096 : 2048"));
  assert.ok(CLIENT_SOURCE.includes("warmupFrames = 6"));

  // 5) SSR unauthenticated root stamps data-chatdog-ssr-auth="0", and warm D1 security checks issue zero DDL
  const env = makeEnv();
  let ddlCount = 0;
  const origPrepare = env.DB.prepare.bind(env.DB);
  env.DB.prepare = sql => {
    if (/CREATE\s+TABLE/i.test(String(sql))) ddlCount += 1;
    return origPrepare(sql);
  };
  const guestRes = await handleFetch(makeReq("/"), env);
  assert.equal(guestRes.status, 200);
  const guestHtml = await guestRes.text();
  assert.ok(guestHtml.includes('data-chatdog-ssr-auth="0"'));
  assert.equal(ddlCount, 0, "Warm D1 root request must not execute DDL batch");

  const regRes = await handleFetch(
    makeReq("/api/auth/register", { method: "POST", body: { username: "PerfQA", password: "Password123!" } }),
    env
  );
  assert.equal(regRes.status, 201);
  const cookie = extractCookie(regRes);
  const authRes = await handleFetch(makeReq("/", { cookie }), env);
  assert.equal(authRes.status, 200);
  const authHtml = await authRes.text();
  assert.equal(authHtml.includes('data-chatdog-ssr-auth="0"'), false);
  assert.ok(authHtml.includes("chatdog-boot-user"));
});






