import { htmlResponse } from "./http.js";

const ADMIN_CLIENT_SCRIPT = `(() => {
  const userRows = document.getElementById("users");
  const resetRows = document.getElementById("reset-requests");
  const pendingBadge = document.getElementById("pending-count");
  const message = document.getElementById("message");
  const refreshBtn = document.getElementById("refresh");
  const logoutBtn = document.getElementById("logout");
  const codeBox = document.getElementById("issued-code-box");
  const codeUser = document.getElementById("issued-code-user");
  const codeValue = document.getElementById("issued-code-value");
  const codeExpiry = document.getElementById("issued-code-expiry");
  const copyCodeBtn = document.getElementById("copy-code-btn");
  const closeCodeBtn = document.getElementById("close-code-btn");
  let lastIssuedCode = "";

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

  function showIssuedCode(username, code, expiresAt) {
    lastIssuedCode = code;
    codeUser.textContent = username;
    codeValue.textContent = code;
    codeExpiry.textContent = "有效至：" + formatDate(expiresAt) + "（30 分鐘內單次有效，請核實身份後私下交給會員）";
    codeBox.hidden = false;
    copyCodeBtn.textContent = "複製重設碼";
    codeBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  copyCodeBtn.addEventListener("click", async () => {
    if (!lastIssuedCode) return;
    try {
      await navigator.clipboard.writeText(lastIssuedCode);
      copyCodeBtn.textContent = "已複製 ✓";
    } catch {
      copyCodeBtn.textContent = "請手動選取複製";
    }
  });

  closeCodeBtn.addEventListener("click", () => {
    codeBox.hidden = true;
    lastIssuedCode = "";
    codeValue.textContent = "";
  });

  const STATUS_META = {
    pending: { label: "待處理", cls: "badge badge-pending" },
    approved: { label: "已批出重設碼", cls: "badge badge-approved" },
    completed: { label: "已完成重設", cls: "badge badge-done" },
    rejected: { label: "已拒絕", cls: "badge badge-muted" },
    expired: { label: "已過期／失效", cls: "badge badge-muted" }
  };

  async function loadResetRequests() {
    const data = await api("/api/admin/reset-requests");
    const list = data.requests || [];
    const pendingCount = list.filter(r => r.status === "pending").length;
    pendingBadge.textContent = pendingCount ? ("待處理 " + pendingCount + " 宗") : "目前無待處理申請";
    pendingBadge.className = pendingCount ? "badge badge-pending" : "badge badge-muted";

    resetRows.replaceChildren();
    if (!list.length) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 5;
      td.textContent = "目前未有會員提交忘記密碼申請。";
      tr.append(td);
      resetRows.append(tr);
      return;
    }

    for (const item of list) {
      const tr = document.createElement("tr");

      const nameTd = document.createElement("td");
      nameTd.textContent = item.username;

      const noteTd = document.createElement("td");
      noteTd.className = "note-cell";
      noteTd.textContent = item.note || "（未填備註）";

      const statusTd = document.createElement("td");
      const badge = document.createElement("span");
      const meta = STATUS_META[item.status] || { label: item.status, cls: "badge badge-muted" };
      badge.className = meta.cls;
      badge.textContent = meta.label;
      statusTd.append(badge);

      const timeTd = document.createElement("td");
      timeTd.textContent = formatDate(item.createdAt);
      if (item.status === "approved" && item.codeExpiresAt) {
        const sub = document.createElement("div");
        sub.className = "sub-time";
        sub.textContent = "有效至 " + formatDate(item.codeExpiresAt);
        timeTd.append(sub);
      } else if (item.status === "completed" && item.usedAt) {
        const sub = document.createElement("div");
        sub.className = "sub-time";
        sub.textContent = "完成於 " + formatDate(item.usedAt);
        timeTd.append(sub);
      }

      const actionTd = document.createElement("td");
      const btnGroup = document.createElement("div");
      btnGroup.className = "btn-group";

      if (item.status === "pending" || item.status === "approved") {
        const approveBtn = document.createElement("button");
        approveBtn.type = "button";
        approveBtn.className = "btn-primary";
        approveBtn.textContent = item.status === "pending" ? "批核並發碼" : "重發新碼";
        approveBtn.addEventListener("click", async () => {
          approveBtn.disabled = true;
          try {
            const res = await api("/api/admin/reset-requests/" + encodeURIComponent(item.id) + "/approve", {
              method: "POST",
              body: "{}"
            });
            showIssuedCode(res.username, res.resetCode, res.expiresAt);
            message.textContent = "已為 " + res.username + " 產生一次性重設碼。";
            await loadResetRequests();
          } catch (error) {
            message.textContent = error.message;
            approveBtn.disabled = false;
          }
        });

        const rejectBtn = document.createElement("button");
        rejectBtn.type = "button";
        rejectBtn.className = "btn-secondary";
        rejectBtn.textContent = item.status === "pending" ? "拒絕" : "撤銷";
        rejectBtn.addEventListener("click", async () => {
          rejectBtn.disabled = true;
          try {
            await api("/api/admin/reset-requests/" + encodeURIComponent(item.id) + "/reject", {
              method: "POST",
              body: "{}"
            });
            message.textContent = "已更新申請狀態。";
            await loadResetRequests();
          } catch (error) {
            message.textContent = error.message;
            rejectBtn.disabled = false;
          }
        });

        btnGroup.append(approveBtn, rejectBtn);
        actionTd.append(btnGroup);
      } else {
        actionTd.className = "muted-cell";
        actionTd.textContent = item.resolvedBy ? ("由 " + item.resolvedBy + " 處理") : "已結束";
      }

      tr.append(nameTd, noteTd, statusTd, timeTd, actionTd);
      resetRows.append(tr);
    }
  }

  async function loadUsers() {
    const data = await api("/api/admin/users");
    userRows.replaceChildren();
    const list = data.users || [];
    if (!list.length) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 5;
      td.textContent = "目前未有帳戶。";
      tr.append(td);
      userRows.append(tr);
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
        const btnGroup = document.createElement("div");
        btnGroup.className = "btn-group";

        if (user.status === "active") {
          const resetBtn = document.createElement("button");
          resetBtn.type = "button";
          resetBtn.className = "btn-primary";
          resetBtn.textContent = "產生重設碼";
          resetBtn.addEventListener("click", async () => {
            resetBtn.disabled = true;
            try {
              const res = await api("/api/admin/users/" + encodeURIComponent(user.id) + "/reset-code", {
                method: "POST",
                body: "{}"
              });
              showIssuedCode(res.username, res.resetCode, res.expiresAt);
              message.textContent = "已為 " + res.username + " 直接產生一次性重設碼。";
              await loadResetRequests();
            } catch (error) {
              message.textContent = error.message;
            } finally {
              resetBtn.disabled = false;
            }
          });
          btnGroup.append(resetBtn);
        }

        const toggleBtn = document.createElement("button");
        toggleBtn.type = "button";
        toggleBtn.className = "btn-secondary";
        toggleBtn.textContent = user.status === "active" ? "停用帳戶" : "重新啟用";
        toggleBtn.addEventListener("click", async () => {
          toggleBtn.disabled = true;
          try {
            const nextStatus = user.status === "active" ? "disabled" : "active";
            await api("/api/admin/users/" + encodeURIComponent(user.id), {
              method: "PATCH",
              body: JSON.stringify({ status: nextStatus })
            });
            await loadAll();
            message.textContent = "帳戶狀態已更新。";
          } catch (error) {
            message.textContent = error.message;
            toggleBtn.disabled = false;
          }
        });
        btnGroup.append(toggleBtn);
        actionTd.append(btnGroup);
      } else {
        actionTd.className = "muted-cell";
        actionTd.textContent = "固定管理員";
      }

      tr.append(nameTd, roleTd, statusTd, createdTd, actionTd);
      userRows.append(tr);
    }
  }

  async function loadAll() {
    refreshBtn.disabled = true;
    try {
      await Promise.all([loadResetRequests(), loadUsers()]);
    } catch (err) {
      message.textContent = err.message;
    } finally {
      refreshBtn.disabled = false;
    }
  }

  refreshBtn.addEventListener("click", () => {
    message.textContent = "";
    loadAll();
  });

  logoutBtn.addEventListener("click", async () => {
    logoutBtn.disabled = true;
    await api("/api/auth/logout", { method: "POST", body: "{}" }).catch(() => {});
    location.href = location.pathname.startsWith("/api/") ? "/api/app/" : "/";
  });

  loadAll();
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
    main{width:min(1020px,calc(100% - 32px));margin:5vh auto;padding:28px;background:#14171e;border:1px solid #292d37;border-radius:16px}
    h1{font-size:26px;margin:0}
    h2{font-size:19px;margin:0}
    p{color:#aab0ba;margin:8px 0 0}
    .top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
    .actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
    .section-card{margin-top:24px;padding-top:22px;border-top:1px solid #262a34}
    .section-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
    a{color:#aebcff;text-decoration:none}
    a:hover{text-decoration:underline}
    button{padding:8px 13px;border:0;border-radius:8px;background:#273f9a;color:#fff;font:inherit;font-size:13px;font-weight:600;cursor:pointer}
    button:hover{background:#3151bc}
    button:disabled{opacity:.5;cursor:not-allowed}
    .btn-primary{background:#273f9a}
    .btn-primary:hover{background:#3454c4}
    .btn-secondary{background:#303743}
    .btn-secondary:hover{background:#3e4757}
    .btn-group{display:flex;gap:8px;flex-wrap:wrap}
    #issued-code-box{margin-top:18px;padding:18px 20px;border-radius:12px;background:#16241d;border:1px solid #2e5942;display:grid;gap:10px}
    #issued-code-box[hidden]{display:none}
    .code-row{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
    #issued-code-value{font:700 22px/1.2 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.08em;padding:8px 14px;border-radius:8px;background:#0d1411;color:#d9f16c;border:1px solid #355d47;user-select:all}
    #issued-code-expiry{font-size:13px;color:#b8d1c2}
    #message{min-height:24px;color:#d5dcff;margin-top:16px;font-size:14px}
    .table-wrap{overflow-x:auto;margin-top:14px}
    table{width:100%;border-collapse:collapse;min-width:640px}
    th,td{text-align:left;padding:12px 8px;border-bottom:1px solid #2b2e37;vertical-align:middle}
    th{color:#a9b0be;font-size:13px;white-space:nowrap}
    td{font-size:14px}
    .note-cell{max-width:260px;overflow-wrap:anywhere;color:#cfd4de}
    .sub-time{font-size:12px;color:#8e96a4;margin-top:3px}
    .muted-cell{color:#8e96a4;font-size:13px}
    .badge{display:inline-block;padding:3px 9px;border-radius:999px;font-size:12px;font-weight:600;white-space:nowrap}
    .badge-pending{background:#3a2c10;color:#ffd277;border:1px solid #6b4e16}
    .badge-approved{background:#182b47;color:#9bc5ff;border:1px solid #2d4e80}
    .badge-done{background:#153124;color:#8ee8b7;border:1px solid #255a41}
    .badge-muted{background:#222630;color:#9aa1ae;border:1px solid #323745}
  </style>
</head>
<body>
  <main>
    <div class="top">
      <h1>ChatDOG 管理後台</h1>
      <div class="actions">
        <button id="refresh" class="btn-secondary" type="button">重新整理</button>
        <a href="${safeHref}">返回 ChatDOG</a>
        <button id="logout" type="button">登出</button>
      </div>
    </div>
    <p>此處管理 Cloudflare D1 雲端帳戶及會員忘記密碼申請；所有重設碼均以雜湊儲存、30 分鐘內單次有效。</p>

    <section id="issued-code-box" hidden aria-live="polite">
      <div>已為會員 <strong id="issued-code-user"></strong> 產生一次性重設密碼碼（僅顯示一次）：</div>
      <div class="code-row">
        <code id="issued-code-value"></code>
        <button id="copy-code-btn" type="button">複製重設碼</button>
        <button id="close-code-btn" class="btn-secondary" type="button">關閉提示</button>
      </div>
      <div id="issued-code-expiry"></div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>忘記密碼申請</h2>
        <span id="pending-count" class="badge badge-muted">載入中…</span>
      </div>
      <p>核實會員身份後按「批核並發碼」，再將一次性重設碼交給對方喺登入頁「忘記密碼？ → 我有重設碼」輸入。</p>
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>用戶名</th><th>核實備註</th><th>狀態</th><th>申請時間</th><th>操作</th></tr>
          </thead>
          <tbody id="reset-requests"></tbody>
        </table>
      </div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>管理帳戶</h2>
      </div>
      <p>如會員直接聯絡你重設密碼，可直接按「產生重設碼」；停用會員會即時清除其登入工作階段。</p>
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>用戶名</th><th>角色</th><th>狀態</th><th>建立時間</th><th>操作</th></tr>
          </thead>
          <tbody id="users"></tbody>
        </table>
      </div>
    </section>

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
