import { htmlResponse } from "./http.js";

const ADMIN_CLIENT_SCRIPT = `(() => {
  const rows = document.getElementById("users");
  const message = document.getElementById("message");
  const logoutBtn = document.getElementById("logout");

  async function api(path, options = {}) {
    const response = await fetch(path, {
      credentials: "same-origin",
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {})
      }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data?.error?.message || "Cloudflare 暫時未能處理，請稍後再試。");
    }
    return data;
  }

  function formatDate(ts) {
    const d = new Date(Number(ts) || 0);
    return Number.isNaN(d.getTime()) || !ts ? "—" : d.toLocaleString();
  }

  async function loadUsers() {
    const data = await api("/api/admin/users");
    rows.replaceChildren();
    const list = data.users || [];
    if (!list.length) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 5;
      td.textContent = "目前未有帳戶。";
      tr.append(td);
      rows.append(tr);
      return;
    }

    for (const user of list) {
      const tr = document.createElement("tr");
      const nameTd = document.createElement("td");
      nameTd.textContent = user.username;
      const roleTd = document.createElement("td");
      roleTd.textContent = user.role === "admin" ? "管理員" : "會員";
      const statusTd = document.createElement("td");
      statusTd.textContent = user.status === "active" ? "啟用" : "已停用";
      const createdTd = document.createElement("td");
      createdTd.textContent = formatDate(user.createdAt);
      const actionTd = document.createElement("td");

      if (user.role !== "admin") {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = user.status === "active" ? "停用帳戶" : "重新啟用";
        btn.addEventListener("click", async () => {
          btn.disabled = true;
          try {
            const nextStatus = user.status === "active" ? "disabled" : "active";
            await api("/api/admin/users/" + encodeURIComponent(user.id), {
              method: "PATCH",
              body: JSON.stringify({ status: nextStatus })
            });
            await loadUsers();
            message.textContent = "帳戶狀態已更新。";
          } catch (error) {
            message.textContent = error.message;
            btn.disabled = false;
          }
        });
        actionTd.append(btn);
      } else {
        actionTd.textContent = "固定管理員";
      }

      tr.append(nameTd, roleTd, statusTd, createdTd, actionTd);
      rows.append(tr);
    }
  }

  logoutBtn.addEventListener("click", async () => {
    logoutBtn.disabled = true;
    await api("/api/auth/logout", { method: "POST", body: "{}" }).catch(() => {});
    location.href = location.pathname.startsWith("/api/") ? "/api/app/" : "/";
  });

  loadUsers().catch(err => {
    message.textContent = err.message;
  });
})();`;

export function renderAdminPage(backHref = "/") {
  const safeHref = backHref === "/api/app/" ? "/api/app/" : "/";
  const html = `<!doctype html>
<html lang="zh-Hant">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>ChatDOG 管理後台</title>
  <style>
    body{margin:0;background:#08090c;color:#f2f3f4;font:16px/1.5 system-ui,-apple-system,sans-serif}
    main{width:min(960px,calc(100% - 32px));margin:6vh auto;padding:28px;background:#14171e;border:1px solid #292d37;border-radius:16px}
    h1{font-size:26px;margin:0}
    p{color:#aab0ba}
    .top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
    .actions{display:flex;align-items:center;gap:12px}
    a{color:#aebcff;text-decoration:none}
    a:hover{text-decoration:underline}
    button{padding:9px 14px;border:0;border-radius:8px;background:#273f9a;color:#fff;font:inherit;font-size:14px;cursor:pointer}
    button:disabled{opacity:.5;cursor:not-allowed}
    #message{min-height:24px;color:#c9d0dd;margin-top:16px}
    .table-wrap{overflow-x:auto;margin-top:18px}
    table{width:100%;border-collapse:collapse;min-width:560px}
    th,td{text-align:left;padding:12px 8px;border-bottom:1px solid #2b2e37}
    th{color:#a9b0be;font-size:13px}
    td{font-size:14px}
    td button{background:#303743}
    td button:hover{background:#3e4757}
  </style>
</head>
<body>
  <main>
    <div class="top">
      <h1>ChatDOG 管理後台</h1>
      <div class="actions">
        <a href="${safeHref}">返回 ChatDOG</a>
        <button id="logout" type="button">登出</button>
      </div>
    </div>
    <p>此處只顯示 Cloudflare D1 雲端帳戶；停用會員會即時清除該帳戶所有工作階段。</p>
    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>用戶名</th><th>角色</th><th>狀態</th><th>建立時間</th><th>操作</th></tr>
        </thead>
        <tbody id="users"></tbody>
      </table>
    </div>
    <p id="message" role="status" aria-live="polite"></p>
  </main>
  <script>${ADMIN_CLIENT_SCRIPT}</script>
</body>
</html>`;
  return htmlResponse(html);
}

const UPGRADE_CLIENT_SCRIPT = `(() => {
  const form = document.getElementById("f");
  const msg = document.getElementById("msg");
  const btn = document.getElementById("b");

  function decodeB64(input) {
    let s = String(input).replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    return Uint8Array.from(atob(s), ch => ch.charCodeAt(0));
  }

  function encodeB64Url(bytes) {
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary).split("+").join("-").split("/").join("_").replace(/=+$/g, "");
  }

  async function deriveLegacyPbkdf2(password, salt, iterations) {
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(password),
      "PBKDF2",
      false,
      ["deriveBits"]
    );
    const bits = await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
      key,
      256
    );
    return new Uint8Array(bits);
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();
    msg.textContent = "正在安全處理…";
    btn.disabled = true;
    try {
      const username = form.username.value.trim();
      const currentPassword = form.currentPassword.value;
      const newPassword = form.newPassword.value;
      const confirmPassword = form.confirmPassword.value;
      const adminCode = form.adminCode.value;

      if ([...newPassword].length < 8 || newPassword.length > 1024) {
        throw new Error("新密碼至少要有 8 個字元，且不可超過 1024 個字元。");
      }
      if (newPassword !== confirmPassword) {
        throw new Error("兩次輸入的新密碼不一致。");
      }

      const challengeRes = await fetch("/api/auth/upgrade/challenge", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username })
      });
      const challengeData = await challengeRes.json().catch(() => ({}));
      if (!challengeRes.ok || !challengeData.ok || !challengeData.salt || !challengeData.challengeToken) {
        throw new Error(challengeData?.error?.message || "帳戶暫時無法升級，請稍後再試。");
      }

      const saltBytes = decodeB64(challengeData.salt);
      const legacyHashes = await Promise.all(
        [150000, 310000].map(async iterations =>
          encodeB64Url(await deriveLegacyPbkdf2(currentPassword, saltBytes, iterations))
        )
      );

      const upgradeRes = await fetch("/api/auth/upgrade", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          challengeToken: challengeData.challengeToken,
          legacyHashes,
          newPassword,
          adminCode
        })
      });
      const upgradeData = await upgradeRes.json().catch(() => ({}));
      if (!upgradeRes.ok || !upgradeData.ok) {
        throw new Error(upgradeData?.error?.message || "密碼更新失敗。");
      }

      form.reset();
      msg.textContent = "密碼更新成功並已自動登入！";
      const link = document.createElement("a");
      link.href = document.referrer && new URL(document.referrer).pathname.startsWith("/api/app") ? "/api/app/" : "/";
      link.textContent = "返回 ChatDOG 工作區";
      link.style.color = "#aebcff";
      link.style.textDecoration = "underline";
      msg.append(document.createTextNode(" "), link);
    } catch (error) {
      msg.textContent = error?.message || "無法完成，請稍後再試。";
      btn.disabled = false;
    }
  });
})();`;

export function renderUpgradePage() {
  const html = `<!doctype html>
<html lang="zh-Hant">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>更新 ChatDOG 密碼</title>
  <style>
    body{margin:0;background:#111319;color:#f5f6fa;font:16px/1.6 system-ui,-apple-system,sans-serif}
    main{max-width:520px;margin:8vh auto;padding:28px}
    h1{font-size:28px;margin-top:0}
    p{color:#aeb4c0}
    label{display:block;margin:18px 0;font-weight:600}
    input{box-sizing:border-box;display:block;width:100%;margin-top:8px;padding:13px;border:1px solid #424957;border-radius:12px;background:#171a22;color:#fff;font:inherit}
    button{padding:13px 18px;border:0;border-radius:12px;background:#2846ae;color:#fff;font:inherit;font-weight:700;cursor:pointer}
    button:disabled{opacity:.6;cursor:not-allowed}
    #msg{min-height:1.5em;color:#ffb4a9;margin-top:16px}
  </style>
</head>
<body>
  <main>
    <h1>更新 ChatDOG 密碼</h1>
    <p>舊密碼只會喺呢個瀏覽器計算驗證資料，新密碼會喺伺服器用全新隨機鹽值加密儲存。新密碼至少 8 個字元；管理員帳戶需填寫管理員確認密碼。</p>
    <form id="f" method="post">
      <label>帳戶<input name="username" autocomplete="username" required></label>
      <label>目前密碼<input name="currentPassword" type="password" autocomplete="current-password" required></label>
      <label>新密碼<input name="newPassword" type="password" autocomplete="new-password" minlength="8" maxlength="1024" required></label>
      <label>確認新密碼<input name="confirmPassword" type="password" autocomplete="new-password" minlength="8" maxlength="1024" required></label>
      <label>管理員確認密碼（會員可留空）<input name="adminCode" type="password" autocomplete="off"></label>
      <button id="b" type="submit">安全更新並登入</button>
      <p id="msg" role="status" aria-live="polite"></p>
    </form>
  </main>
  <script>${UPGRADE_CLIENT_SCRIPT}</script>
</body>
</html>`;
  return htmlResponse(html);
}
