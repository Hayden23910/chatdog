import { htmlResponse } from "./http.js";

const ADMIN_CLIENT_SCRIPT = `(() => {
  const userRows = document.getElementById("users");
  const resetRows = document.getElementById("reset-requests");
  const pendingBadge = document.getElementById("pending-count");
  const usersCountBadge = document.getElementById("users-count");
  const message = document.getElementById("message");
  const messageWrap = document.getElementById("status-bar");
  const syncMeta = document.getElementById("sync-meta");
  const refreshBtn = document.getElementById("refresh");
  const logoutBtn = document.getElementById("logout");
  const rgbToggleBtn = document.getElementById("rgb-toggle");
  const rgbToggleLabel = document.getElementById("rgb-toggle-label");

  const codeBox = document.getElementById("issued-code-box");
  const codeUser = document.getElementById("issued-code-user");
  const codeValue = document.getElementById("issued-code-value");
  const codeExpiry = document.getElementById("issued-code-expiry");
  const copyCodeBtn = document.getElementById("copy-code-btn");
  const closeCodeBtn = document.getElementById("close-code-btn");

  const kpiPendingCard = document.getElementById("kpi-pending-card");
  const kpiApprovedCard = document.getElementById("kpi-approved-card");
  const kpiUsersCard = document.getElementById("kpi-users-card");
  const kpiAdminsCard = document.getElementById("kpi-admins-card");
  const kpiPending = document.getElementById("kpi-pending");
  const kpiApproved = document.getElementById("kpi-approved");
  const kpiUsers = document.getElementById("kpi-users");
  const kpiUsersSub = document.getElementById("kpi-users-sub");
  const kpiAdmins = document.getElementById("kpi-admins");
  const kpiDisabledSub = document.getElementById("kpi-disabled-sub");

  const reqSearch = document.getElementById("request-search");
  const userSearch = document.getElementById("user-search");
  const reqTabs = Array.from(document.querySelectorAll("[data-req-filter]"));
  const userTabs = Array.from(document.querySelectorAll("[data-user-filter]"));
  const reqSection = document.getElementById("requests-section");
  const usersSection = document.getElementById("users-section");

  let lastIssuedCode = "";
  let lastIssuedRequestId = "";
  let lastIssuedUser = "";
  let cachedRequests = [];
  let cachedUsers = [];
  let reqFilter = "all";
  let userFilter = "all";
  let resetReqSeq = 0;
  let usersReqSeq = 0;

  const prefersReducedMotion = () =>
    Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  function smoothScrollTo(el, block) {
    if (!el || typeof el.scrollIntoView !== "function") return;
    el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block });
  }

  function disableRowButtons(btnGroup, disabled) {
    if (!btnGroup) return;
    Array.from(btnGroup.querySelectorAll("button")).forEach(b => {
      b.disabled = disabled;
    });
  }

  function clearIssuedCodeBox() {
    if (!codeBox) return;
    codeBox.hidden = true;
    lastIssuedCode = "";
    lastIssuedRequestId = "";
    lastIssuedUser = "";
    if (codeValue) codeValue.textContent = "";
  }

  const RGB_STORAGE_KEY = "chatdog_admin_rgb";

  function applyRgbMode(mode) {
    const safeMode = mode === "static" ? "static" : "flow";
    document.body.setAttribute("data-rgb", safeMode);
    if (rgbToggleLabel) {
      rgbToggleLabel.textContent = safeMode === "flow" ? "RGB 動態" : "RGB 靜態";
    }
    if (rgbToggleBtn) {
      rgbToggleBtn.setAttribute("aria-pressed", safeMode === "flow" ? "true" : "false");
    }
    try {
      localStorage.setItem(RGB_STORAGE_KEY, safeMode);
    } catch {}
  }

  let initialRgb = "flow";
  try {
    const saved = localStorage.getItem(RGB_STORAGE_KEY);
    if (saved === "static" || saved === "flow") {
      initialRgb = saved;
    } else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      initialRgb = "static";
    }
  } catch {}
  applyRgbMode(initialRgb);

  if (rgbToggleBtn) {
    rgbToggleBtn.addEventListener("click", () => {
      const current = document.body.getAttribute("data-rgb") === "static" ? "static" : "flow";
      applyRgbMode(current === "flow" ? "static" : "flow");
    });
  }

  function setStatus(text, tone = "info", actionLinkHref = "", actionLinkLabel = "") {
    message.replaceChildren();
    if (text) {
      message.append(document.createTextNode(text));
    }
    if (actionLinkHref && actionLinkLabel) {
      const a = document.createElement("a");
      a.href = actionLinkHref;
      a.textContent = actionLinkLabel;
      a.style.marginLeft = "8px";
      a.style.color = "var(--cyan)";
      a.style.textDecoration = "underline";
      message.append(a);
    }
    if (messageWrap) {
      messageWrap.setAttribute("data-tone", text ? tone : "idle");
    }
  }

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
      const err = new Error(data?.error?.message || "Cloudflare 暫時未能處理，請稍後再試。");
      err.status = response.status;
      throw err;
    }
    return data;
  }

  function formatDate(ts) {
    const d = new Date(Number(ts) || 0);
    return Number.isNaN(d.getTime()) || !ts ? "—" : d.toLocaleString();
  }

  function updateSyncTime() {
    if (!syncMeta) return;
    const now = new Date();
    syncMeta.textContent = "同步於 " + now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  }

  function createAvatarCell(username, isAdmin) {
    const td = document.createElement("td");
    const wrap = document.createElement("div");
    wrap.className = "user-cell";

    const avatar = document.createElement("span");
    const palette = ["av-cyan", "av-violet", "av-magenta", "av-blue"];
    const name = String(username || "?");
    let hash = 0;
    for (let i = 0; i < name.length; i += 1) {
      hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
    }
    avatar.className = "avatar " + (isAdmin ? "av-lime" : palette[hash % palette.length]);
    avatar.textContent = name.slice(0, 1).toUpperCase();

    const text = document.createElement("span");
    text.className = "user-name";
    text.textContent = name;

    wrap.append(avatar, text);
    td.append(wrap);
    return td;
  }

  function showIssuedCode(username, code, expiresAt, requestId = "") {
    lastIssuedCode = code;
    lastIssuedUser = username || "";
    lastIssuedRequestId = requestId || "";
    codeUser.textContent = username;
    codeValue.textContent = code;
    codeExpiry.textContent = "有效至：" + formatDate(expiresAt) + "（30 分鐘內單次有效，請核實身份後私下交給會員）";
    codeBox.hidden = false;
    copyCodeBtn.textContent = "複製重設碼";
    smoothScrollTo(codeBox, "nearest");
  }

  copyCodeBtn.addEventListener("click", async () => {
    if (!lastIssuedCode) return;
    let copied = false;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try {
        await navigator.clipboard.writeText(lastIssuedCode);
        copied = true;
      } catch {}
    }
    if (!copied && codeValue) {
      try {
        const range = document.createRange();
        range.selectNodeContents(codeValue);
        const sel = window.getSelection();
        if (sel) {
          sel.removeAllRanges();
          sel.addRange(range);
        }
        copied = typeof document.execCommand === "function" && document.execCommand("copy");
      } catch {}
    }
    if (copied) {
      copyCodeBtn.textContent = "已複製 ✓";
      setStatus("已複製 " + (codeUser.textContent || "") + " 的重設碼到剪貼簿。", "ok");
    } else {
      copyCodeBtn.textContent = "請按 Ctrl/Cmd+C 複製";
      setStatus("請按 Ctrl/Cmd+C 複製已選取的重設碼。", "info");
    }
  });

  closeCodeBtn.addEventListener("click", clearIssuedCodeBox);

  const STATUS_META = {
    pending: { label: "待處理", cls: "badge badge-pending" },
    approved: { label: "已批出重設碼", cls: "badge badge-approved" },
    completed: { label: "已完成重設", cls: "badge badge-done" },
    rejected: { label: "已拒絕", cls: "badge badge-danger" },
    expired: { label: "已過期／失效", cls: "badge badge-muted" }
  };

  function updateKpis() {
    const pendingCount = cachedRequests.filter(r => r.status === "pending").length;
    const approvedCount = cachedRequests.filter(r => r.status === "approved").length;
    const totalUsers = cachedUsers.length;
    const activeUsers = cachedUsers.filter(u => u.status === "active").length;
    const adminUsers = cachedUsers.filter(u => u.role === "admin").length;
    const disabledUsers = cachedUsers.filter(u => u.status !== "active").length;

    if (kpiPending) kpiPending.textContent = String(pendingCount);
    if (kpiPendingCard) kpiPendingCard.setAttribute("data-alert", pendingCount > 0 ? "true" : "false");
    if (kpiApproved) kpiApproved.textContent = String(approvedCount);
    if (kpiUsers) kpiUsers.textContent = String(totalUsers);
    if (kpiUsersSub) kpiUsersSub.textContent = "啟用中 " + activeUsers + " 戶";
    if (kpiAdmins) kpiAdmins.textContent = String(adminUsers);
    if (kpiDisabledSub) kpiDisabledSub.textContent = "已停用 " + disabledUsers + " 戶";

    pendingBadge.textContent = pendingCount ? ("待處理 " + pendingCount + " 宗") : "目前無待處理申請";
    pendingBadge.className = pendingCount ? "badge badge-pending" : "badge badge-muted";

    if (usersCountBadge) {
      usersCountBadge.textContent = "共 " + totalUsers + " 個帳戶";
    }
  }

  function setReqFilter(next) {
    reqFilter = next;
    reqTabs.forEach((btn) => {
      const active = btn.getAttribute("data-req-filter") === next;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    renderResetRequests();
  }

  function setUserFilter(next) {
    userFilter = next;
    userTabs.forEach((btn) => {
      const active = btn.getAttribute("data-user-filter") === next;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    renderUsers();
  }

  reqTabs.forEach((btn) => {
    btn.addEventListener("click", () => setReqFilter(btn.getAttribute("data-req-filter") || "all"));
  });

  userTabs.forEach((btn) => {
    btn.addEventListener("click", () => setUserFilter(btn.getAttribute("data-user-filter") || "all"));
  });

  if (reqSearch) {
    reqSearch.addEventListener("input", () => renderResetRequests());
  }
  if (userSearch) {
    userSearch.addEventListener("input", () => renderUsers());
  }

  if (kpiPendingCard) {
    kpiPendingCard.addEventListener("click", () => {
      setReqFilter("pending");
      smoothScrollTo(reqSection, "start");
    });
  }
  if (kpiApprovedCard) {
    kpiApprovedCard.addEventListener("click", () => {
      setReqFilter("approved");
      smoothScrollTo(reqSection, "start");
    });
  }
  if (kpiUsersCard) {
    kpiUsersCard.addEventListener("click", () => {
      setUserFilter("all");
      smoothScrollTo(usersSection, "start");
    });
  }
  if (kpiAdminsCard) {
    kpiAdminsCard.addEventListener("click", () => {
      setUserFilter("admin");
      smoothScrollTo(usersSection, "start");
    });
  }

  function renderResetRequests() {
    resetRows.replaceChildren();
    const q = (reqSearch ? reqSearch.value : "").trim().toLowerCase();
    const filtered = cachedRequests.filter((item) => {
      if (reqFilter === "pending" && item.status !== "pending") return false;
      if (reqFilter === "approved" && item.status !== "approved") return false;
      if (reqFilter === "archive" && (item.status === "pending" || item.status === "approved")) return false;
      if (!q) return true;
      const hay = (String(item.username || "") + " " + String(item.note || "")).toLowerCase();
      return hay.includes(q);
    });

    if (!filtered.length) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 5;
      td.className = "empty-cell";
      td.textContent = cachedRequests.length
        ? "目前無符合篩選或搜尋條件的申請紀錄。"
        : "目前未有會員提交忘記密碼申請。";
      tr.append(td);
      resetRows.append(tr);
      return;
    }

    for (const item of filtered) {
      const tr = document.createElement("tr");
      tr.className = item.status === "pending" ? "row-highlight" : "";

      const nameTd = createAvatarCell(item.username, false);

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
      timeTd.className = "mono-cell";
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
          disableRowButtons(btnGroup, true);
          let res;
          try {
            res = await api("/api/admin/reset-requests/" + encodeURIComponent(item.id) + "/approve", {
              method: "POST",
              body: "{}"
            });
          } catch (error) {
            handleApiError(error);
            disableRowButtons(btnGroup, false);
            return;
          }
          showIssuedCode(res.username, res.resetCode, res.expiresAt, res.id || item.id);
          setStatus("已為 " + res.username + " 產生一次性重設碼。", "ok");
          try {
            await loadResetRequests();
          } catch (error) {
            handleApiError(error);
            disableRowButtons(btnGroup, false);
          }
        });

        const rejectBtn = document.createElement("button");
        rejectBtn.type = "button";
        rejectBtn.className = "btn-danger-ghost";
        rejectBtn.textContent = item.status === "pending" ? "拒絕" : "撤銷";
        rejectBtn.addEventListener("click", async () => {
          disableRowButtons(btnGroup, true);
          try {
            await api("/api/admin/reset-requests/" + encodeURIComponent(item.id) + "/reject", {
              method: "POST",
              body: "{}"
            });
          } catch (error) {
            handleApiError(error);
            disableRowButtons(btnGroup, false);
            return;
          }
          if (lastIssuedRequestId && lastIssuedRequestId === item.id) {
            clearIssuedCodeBox();
          }
          setStatus("已更新申請狀態。", "info");
          try {
            await loadResetRequests();
          } catch (error) {
            handleApiError(error);
            disableRowButtons(btnGroup, false);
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

  function renderUsers() {
    userRows.replaceChildren();
    const q = (userSearch ? userSearch.value : "").trim().toLowerCase();
    const filtered = cachedUsers.filter((user) => {
      if (userFilter === "admin" && user.role !== "admin") return false;
      if (userFilter === "member" && user.role === "admin") return false;
      if (userFilter === "disabled" && user.status === "active") return false;
      if (!q) return true;
      return String(user.username || "").toLowerCase().includes(q);
    });

    if (!filtered.length) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 5;
      td.className = "empty-cell";
      td.textContent = cachedUsers.length ? "目前無符合篩選或搜尋條件的帳戶。" : "目前未有帳戶。";
      tr.append(td);
      userRows.append(tr);
      return;
    }

    for (const user of filtered) {
      const tr = document.createElement("tr");
      const isAdmin = user.role === "admin";
      const nameTd = createAvatarCell(user.username, isAdmin);

      const roleTd = document.createElement("td");
      const roleBadge = document.createElement("span");
      roleBadge.className = isAdmin ? "badge badge-lime" : "badge badge-cyan";
      roleBadge.textContent = isAdmin ? "管理員" : "會員";
      roleTd.append(roleBadge);

      const statusTd = document.createElement("td");
      const statusBadge = document.createElement("span");
      statusBadge.className = user.status === "active" ? "badge badge-done" : "badge badge-danger";
      statusBadge.textContent = user.status === "active" ? "啟用中" : "已停用";
      statusTd.append(statusBadge);

      const createdTd = document.createElement("td");
      createdTd.className = "mono-cell";
      createdTd.textContent = formatDate(user.createdAt);

      const actionTd = document.createElement("td");

      if (!isAdmin) {
        const btnGroup = document.createElement("div");
        btnGroup.className = "btn-group";

        if (user.status === "active") {
          const resetBtn = document.createElement("button");
          resetBtn.type = "button";
          resetBtn.className = "btn-primary";
          resetBtn.textContent = "產生重設碼";
          resetBtn.addEventListener("click", async () => {
            disableRowButtons(btnGroup, true);
            let res;
            try {
              res = await api("/api/admin/users/" + encodeURIComponent(user.id) + "/reset-code", {
                method: "POST",
                body: "{}"
              });
            } catch (error) {
              handleApiError(error);
              disableRowButtons(btnGroup, false);
              return;
            }
            showIssuedCode(res.username, res.resetCode, res.expiresAt, res.id || "");
            setStatus("已為 " + res.username + " 直接產生一次性重設碼。", "ok");
            loadResetRequests().catch(handleApiError);
            disableRowButtons(btnGroup, false);
          });
          btnGroup.append(resetBtn);
        }

        const toggleBtn = document.createElement("button");
        toggleBtn.type = "button";
        toggleBtn.className = user.status === "active" ? "btn-danger-ghost" : "btn-secondary";
        toggleBtn.textContent = user.status === "active" ? "停用帳戶" : "重新啟用";
        toggleBtn.addEventListener("click", async () => {
          disableRowButtons(btnGroup, true);
          const nextStatus = user.status === "active" ? "disabled" : "active";
          try {
            await api("/api/admin/users/" + encodeURIComponent(user.id), {
              method: "PATCH",
              body: JSON.stringify({ status: nextStatus })
            });
          } catch (error) {
            handleApiError(error);
            disableRowButtons(btnGroup, false);
            return;
          }
          if (nextStatus === "disabled" && lastIssuedUser && lastIssuedUser === user.username) {
            clearIssuedCodeBox();
          }
          setStatus("帳戶狀態已更新。", "ok");
          const ok = await loadAll();
          if (!ok) disableRowButtons(btnGroup, false);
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

  function handleApiError(err) {
    if (syncMeta) syncMeta.textContent = "連線異常";
    if (err && (err.status === 401 || err.status === 403)) {
      const loginHref = location.pathname.startsWith("/api/") ? "/api/app/#account" : "/#account";
      setStatus(err.message || "管理員登入已失效，請重新登入。", "error", loginHref, "前往重新登入 →");
      return;
    }
    setStatus(err?.message || "操作失敗，請稍後再試。", "error");
  }

  async function loadResetRequests() {
    const seq = ++resetReqSeq;
    const data = await api("/api/admin/reset-requests");
    if (seq !== resetReqSeq) return;
    cachedRequests = data.requests || [];
    updateKpis();
    renderResetRequests();
    updateSyncTime();
  }

  async function loadUsers() {
    const seq = ++usersReqSeq;
    const data = await api("/api/admin/users");
    if (seq !== usersReqSeq) return;
    cachedUsers = data.users || [];
    updateKpis();
    renderUsers();
    updateSyncTime();
  }

  async function loadAll() {
    refreshBtn.disabled = true;
    try {
      await Promise.all([loadResetRequests(), loadUsers()]);
      return true;
    } catch (err) {
      handleApiError(err);
      return false;
    } finally {
      refreshBtn.disabled = false;
    }
  }

  refreshBtn.addEventListener("click", async () => {
    setStatus("正在同步 D1 雲端資料…", "info");
    const ok = await loadAll();
    if (ok && message.textContent === "正在同步 D1 雲端資料…") {
      setStatus("資料已更新。", "ok");
    }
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
  <title>ChatDOG 管理後台 // RGB Command Console</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;700&family=Noto+Sans+TC:wght@400;500;700&family=Space+Grotesk:wght@500;700&display=swap" rel="stylesheet">
  <style>
    :root{
      color-scheme:dark;
      --bg:#05070d;
      --surface:#0b0f1a;
      --surface-2:#111728;
      --surface-hover:#151c30;
      --text:#f3f6fc;
      --muted:#94a1ba;
      --dim:#6f7d97;
      --lime:#d9f16c;
      --cyan:#00f5d4;
      --blue:#3b82f6;
      --violet:#a855f7;
      --magenta:#ff2e93;
      --amber:#fbbf24;
      --emerald:#34d399;
      --rose:#fb7185;
      --font-sans:"Space Grotesk","Noto Sans TC",system-ui,-apple-system,sans-serif;
      --font-mono:"JetBrains Mono",ui-monospace,SFMono-Regular,Menlo,monospace;
    }

    *,*::before,*::after{box-sizing:border-box}
    html,body{min-height:100%}
    body{
      margin:0;
      background:var(--bg);
      color:var(--text);
      font:15px/1.55 var(--font-sans);
      -webkit-font-smoothing:antialiased;
      overflow-x:hidden;
    }

    .ambient-backdrop{
      position:fixed;
      inset:0;
      pointer-events:none;
      z-index:0;
      overflow:hidden;
    }
    .ambient-backdrop::before{
      content:"";
      position:absolute;
      inset:-20%;
      background:
        radial-gradient(620px circle at 12% 10%, rgba(0,245,212,.11), transparent 60%),
        radial-gradient(640px circle at 88% 12%, rgba(168,85,247,.14), transparent 60%),
        radial-gradient(560px circle at 52% 92%, rgba(255,46,147,.08), transparent 62%),
        radial-gradient(420px circle at 24% 68%, rgba(217,241,108,.06), transparent 60%);
      filter:blur(24px);
    }
    .ambient-backdrop::after{
      content:"";
      position:absolute;
      inset:0;
      background-image:radial-gradient(rgba(148,163,184,.16) 1px, transparent 1px);
      background-size:28px 28px;
      mask-image:radial-gradient(ellipse 85% 65% at 50% 18%, #000 30%, transparent 92%);
      -webkit-mask-image:radial-gradient(ellipse 85% 65% at 50% 18%, #000 30%, transparent 92%);
    }

    @keyframes rgbSlide{
      0%{background-position:0% 50%,0% 50%}
      50%{background-position:0% 50%,100% 50%}
      100%{background-position:0% 50%,0% 50%}
    }
    @keyframes laserRun{
      0%{background-position:0% 50%}
      100%{background-position:220% 50%}
    }
    @keyframes pulseDot{
      0%,100%{transform:scale(1);opacity:1}
      50%{transform:scale(1.35);opacity:.65}
    }

    .rgb-frame{
      position:relative;
      border-radius:18px;
      border:1px solid transparent;
      background-image:
        linear-gradient(180deg, rgba(16,22,38,.97), rgba(10,13,24,.99)),
        linear-gradient(125deg, rgba(0,245,212,.52) 0%, rgba(59,130,246,.52) 24%, rgba(168,85,247,.56) 50%, rgba(255,46,147,.5) 75%, rgba(217,241,108,.52) 92%, rgba(0,245,212,.52) 100%);
      background-origin:border-box;
      background-clip:padding-box,border-box;
      background-size:100% 100%, 260% 260%;
      box-shadow:0 20px 52px rgba(0,0,0,.55), 0 0 28px rgba(59,130,246,.08);
    }

    body[data-rgb="flow"] .rgb-frame{
      animation:rgbSlide 11s ease infinite;
    }

    .shell{
      position:relative;
      z-index:1;
      width:min(1140px,calc(100% - 32px));
      margin:28px auto 56px;
      display:grid;
      gap:20px;
    }

    .topbar{
      overflow:hidden;
      padding:22px 24px 20px;
    }
    .hero-laser{
      position:absolute;
      top:0;
      left:0;
      right:0;
      height:2.5px;
      background:linear-gradient(90deg, var(--cyan), var(--blue), var(--violet), var(--magenta), var(--lime), var(--cyan));
      background-size:220% 100%;
      opacity:.95;
    }
    body[data-rgb="flow"] .hero-laser{
      animation:laserRun 5.5s linear infinite;
    }

    .top-row{
      display:flex;
      justify-content:space-between;
      align-items:center;
      gap:16px;
      flex-wrap:wrap;
    }
    .brand-lockup{
      display:flex;
      align-items:center;
      gap:15px;
      min-width:0;
    }
    .brand-icon-wrap{
      width:50px;
      height:50px;
      border-radius:14px;
      padding:2px;
      flex:none;
      display:grid;
      place-items:center;
      background:linear-gradient(135deg, var(--cyan), var(--violet), var(--magenta), var(--lime));
      background-size:220% 220%;
      box-shadow:0 0 22px rgba(0,245,212,.22), 0 0 18px rgba(168,85,247,.2);
    }
    body[data-rgb="flow"] .brand-icon-wrap{
      animation:laserRun 6s linear infinite;
    }
    .brand-icon{
      width:100%;
      height:100%;
      border-radius:12px;
      background:#090c14;
      object-fit:cover;
      display:block;
    }
    .brand-text{min-width:0}
    .eyebrow-row{
      display:flex;
      align-items:center;
      gap:8px;
      flex-wrap:wrap;
      margin-bottom:4px;
    }
    .eyebrow-pill{
      display:inline-flex;
      align-items:center;
      gap:7px;
      padding:2px 10px;
      border-radius:999px;
      font:700 11px/1.4 var(--font-mono);
      letter-spacing:.08em;
      color:#c9d6ee;
      background:rgba(255,255,255,.04);
      border:1px solid rgba(255,255,255,.1);
    }
    .live-dot{
      width:7px;
      height:7px;
      border-radius:999px;
      background:var(--cyan);
      box-shadow:0 0 10px var(--cyan);
    }
    body[data-rgb="flow"] .live-dot{
      animation:pulseDot 2s ease-in-out infinite;
    }
    .sync-pill{
      font:500 11.5px/1.4 var(--font-mono);
      color:var(--dim);
    }
    h1{
      margin:0;
      font-size:24px;
      line-height:1.2;
      font-weight:700;
      letter-spacing:-.02em;
    }
    .lead-copy{
      margin:12px 0 0;
      color:var(--muted);
      font-size:13.5px;
    }

    .actions{
      display:flex;
      align-items:center;
      gap:8px;
      flex-wrap:wrap;
    }

    button, .btn-link{
      appearance:none;
      display:inline-flex;
      align-items:center;
      justify-content:center;
      gap:7px;
      padding:8px 14px;
      border-radius:10px;
      font:600 13px/1.2 var(--font-sans);
      cursor:pointer;
      text-decoration:none;
      transition:transform .16s ease, box-shadow .2s ease, border-color .2s ease, background .2s ease, opacity .16s ease;
      white-space:nowrap;
    }
    button:active,.btn-link:active{transform:translateY(0)}
    button:disabled{opacity:.48;cursor:not-allowed;transform:none;box-shadow:none}

    .btn-primary{
      border:1px solid rgba(168,85,247,.55);
      color:#fff;
      background:linear-gradient(135deg, #2563eb 0%, #6d28d9 60%, #9333ea 100%);
      box-shadow:0 6px 18px rgba(79,70,229,.3);
    }
    .btn-primary:hover:not(:disabled){
      transform:translateY(-1px);
      border-color:rgba(0,245,212,.8);
      box-shadow:0 8px 24px rgba(0,245,212,.22), 0 0 0 1px rgba(168,85,247,.35);
    }

    .btn-lime{
      border:1px solid rgba(217,241,108,.85);
      color:#080a0f;
      background:linear-gradient(135deg, #e5fb82, #c8e54f);
      font-weight:700;
      box-shadow:0 6px 20px rgba(217,241,108,.24);
    }
    .btn-lime:hover:not(:disabled){
      transform:translateY(-1px);
      box-shadow:0 10px 26px rgba(217,241,108,.36);
    }

    .btn-secondary,.btn-link{
      border:1px solid rgba(148,163,184,.2);
      color:#e2e8f5;
      background:rgba(24,31,49,.82);
    }
    .btn-secondary:hover:not(:disabled),.btn-link:hover{
      transform:translateY(-1px);
      border-color:rgba(0,245,212,.45);
      background:rgba(31,41,66,.95);
      text-decoration:none;
    }

    .btn-rgb{
      border:1px solid rgba(255,255,255,.16);
      color:#f2f6ff;
      background:rgba(20,26,43,.9);
    }
    .btn-rgb:hover{
      transform:translateY(-1px);
      border-color:rgba(0,245,212,.55);
    }
    .rgb-orb{
      width:10px;
      height:10px;
      border-radius:999px;
      background:conic-gradient(from 0deg, var(--cyan), var(--blue), var(--violet), var(--magenta), var(--lime), var(--cyan));
      box-shadow:0 0 10px rgba(0,245,212,.55);
      flex:none;
    }
    body[data-rgb="flow"] .rgb-orb{
      animation:spinOrb 3.2s linear infinite;
    }
    @keyframes spinOrb{to{transform:rotate(360deg)}}

    .btn-danger-ghost{
      border:1px solid rgba(251,113,133,.28);
      color:#fda4af;
      background:rgba(136,19,55,.18);
    }
    .btn-danger-ghost:hover:not(:disabled){
      transform:translateY(-1px);
      border-color:rgba(251,113,133,.65);
      background:rgba(190,18,60,.3);
      color:#fff;
    }

    .btn-logout{
      border:1px solid rgba(251,113,133,.32);
      color:#fecdd3;
      background:rgba(127,29,29,.22);
    }
    .btn-logout:hover:not(:disabled){
      transform:translateY(-1px);
      border-color:rgba(251,113,133,.72);
      background:rgba(159,18,57,.38);
      color:#fff;
    }

    .btn-group{display:flex;gap:8px;flex-wrap:wrap}

    #status-bar{
      display:flex;
      align-items:center;
      gap:10px;
      min-height:40px;
      padding:9px 14px;
      border-radius:12px;
      background:rgba(13,18,31,.82);
      border:1px solid rgba(148,163,184,.14);
      font-size:13.5px;
      transition:border-color .2s ease, background .2s ease;
    }
    #status-bar[data-tone="ok"]{
      border-color:rgba(52,211,153,.45);
      background:rgba(16,42,35,.55);
    }
    #status-bar[data-tone="error"]{
      border-color:rgba(251,113,133,.5);
      background:rgba(58,17,30,.55);
    }
    #status-bar[data-tone="info"]{
      border-color:rgba(56,189,248,.4);
      background:rgba(15,32,52,.55);
    }
    .status-indicator{
      width:8px;
      height:8px;
      border-radius:999px;
      flex:none;
      background:var(--dim);
    }
    #status-bar[data-tone="ok"] .status-indicator{background:var(--emerald);box-shadow:0 0 10px var(--emerald)}
    #status-bar[data-tone="error"] .status-indicator{background:var(--rose);box-shadow:0 0 10px var(--rose)}
    #status-bar[data-tone="info"] .status-indicator{background:var(--cyan);box-shadow:0 0 10px var(--cyan)}
    #message{margin:0;color:#dbe4f7;font-size:13.5px}
    #status-bar[data-tone="idle"] #message::before{
      content:"系統待命 // 隨時可核實會員申請或管理 D1 雲端帳戶";
      color:var(--dim);
    }

    .kpi-grid{
      display:grid;
      grid-template-columns:repeat(4,minmax(0,1fr));
      gap:14px;
    }
    .kpi-card{
      width:100%;
      text-align:left;
      position:relative;
      padding:16px 18px 15px;
      border-radius:16px;
      background:linear-gradient(180deg, rgba(16,21,35,.95), rgba(10,14,24,.98));
      border:1px solid rgba(148,163,184,.15);
      display:grid;
      gap:6px;
      overflow:hidden;
      color:inherit;
    }
    .kpi-card::before{
      content:"";
      position:absolute;
      top:0;
      left:0;
      right:0;
      height:2.5px;
      background:var(--kpi-accent, linear-gradient(90deg, var(--cyan), var(--blue)));
    }
    .kpi-card:hover{
      transform:translateY(-2px);
      border-color:rgba(255,255,255,.26);
      box-shadow:0 14px 32px rgba(0,0,0,.45);
    }
    .kpi-amber{--kpi-accent:linear-gradient(90deg, #f59e0b, #ff2e93)}
    .kpi-cyan{--kpi-accent:linear-gradient(90deg, #00f5d4, #3b82f6)}
    .kpi-violet{--kpi-accent:linear-gradient(90deg, #8b5cf6, #ec4899)}
    .kpi-lime{--kpi-accent:linear-gradient(90deg, #d9f16c, #34d399)}
    .kpi-card[data-alert="true"]{
      border-color:rgba(251,191,36,.42);
      box-shadow:0 0 26px rgba(245,158,11,.12);
    }
    .kpi-label{
      font-size:12.5px;
      font-weight:500;
      color:var(--muted);
      display:flex;
      align-items:center;
      justify-content:space-between;
      gap:8px;
    }
    .kpi-tag{
      font:700 10.5px/1 var(--font-mono);
      letter-spacing:.06em;
      padding:3px 7px;
      border-radius:6px;
      background:rgba(255,255,255,.05);
      color:var(--muted);
    }
    .kpi-value{
      font:700 28px/1.15 var(--font-mono);
      letter-spacing:-.02em;
      color:#ffffff;
    }
    .kpi-sub{
      font-size:12px;
      color:var(--dim);
    }

    #issued-code-box{
      padding:20px 22px;
      display:grid;
      gap:12px;
      border-radius:18px;
      border:1.5px solid transparent;
      background-image:
        linear-gradient(135deg, #101f1b 0%, #0d1624 100%),
        linear-gradient(120deg, var(--lime), var(--cyan), var(--violet), var(--magenta), var(--lime));
      background-origin:border-box;
      background-clip:padding-box,border-box;
      background-size:100% 100%, 260% 260%;
      box-shadow:0 18px 46px rgba(0,245,212,.14), 0 0 28px rgba(217,241,108,.12);
    }
    body[data-rgb="flow"] #issued-code-box{
      animation:rgbSlide 7s ease infinite;
    }
    #issued-code-box[hidden]{display:none}
    .vault-head{
      display:flex;
      align-items:center;
      gap:10px;
      flex-wrap:wrap;
      font-size:14.5px;
      color:#dffae6;
    }
    .vault-chip{
      font:700 11px/1 var(--font-mono);
      letter-spacing:.08em;
      padding:4px 9px;
      border-radius:999px;
      background:rgba(217,241,108,.15);
      border:1px solid rgba(217,241,108,.45);
      color:var(--lime);
    }
    .code-row{
      display:flex;
      align-items:center;
      gap:12px;
      flex-wrap:wrap;
    }
    #issued-code-value{
      font:700 24px/1.2 var(--font-mono);
      letter-spacing:.12em;
      padding:10px 18px;
      border-radius:12px;
      background:#070c0e;
      color:var(--lime);
      border:1px solid rgba(217,241,108,.45);
      text-shadow:0 0 18px rgba(217,241,108,.35);
      user-select:all;
    }
    #issued-code-expiry{
      font-size:13px;
      color:#a7d9be;
    }

    .panel{
      padding:22px 24px;
      display:grid;
      gap:16px;
    }
    .panel-header{
      display:flex;
      justify-content:space-between;
      align-items:flex-start;
      gap:14px;
      flex-wrap:wrap;
    }
    .section-title-row{
      display:flex;
      align-items:center;
      gap:10px;
      flex-wrap:wrap;
    }
    h2{
      margin:0;
      font-size:18px;
      font-weight:700;
      letter-spacing:-.01em;
    }
    .section-desc{
      margin:6px 0 0;
      color:var(--muted);
      font-size:13px;
    }

    .toolbar{
      display:flex;
      justify-content:space-between;
      align-items:center;
      gap:12px;
      flex-wrap:wrap;
      padding-top:4px;
    }
    .filter-pills{
      display:flex;
      align-items:center;
      gap:6px;
      flex-wrap:wrap;
    }
    .filter-pill{
      padding:6px 12px;
      border-radius:999px;
      font-size:12.5px;
      font-weight:600;
      color:var(--muted);
      background:rgba(255,255,255,.035);
      border:1px solid rgba(148,163,184,.16);
    }
    .filter-pill:hover{
      color:#fff;
      border-color:rgba(148,163,184,.4);
    }
    .filter-pill.is-active{
      color:#080b12;
      background:linear-gradient(135deg, var(--cyan), var(--lime));
      border-color:transparent;
      box-shadow:0 4px 16px rgba(0,245,212,.22);
    }

    .search-input{
      width:min(280px,100%);
      padding:8px 13px;
      border-radius:10px;
      border:1px solid rgba(148,163,184,.2);
      background:rgba(6,9,16,.85);
      color:var(--text);
      font:500 13px/1.3 var(--font-sans);
      outline:none;
      transition:border-color .18s ease, box-shadow .18s ease;
    }
    .search-input::placeholder{color:var(--dim)}
    .search-input:focus{
      border-color:var(--cyan);
      box-shadow:0 0 0 3px rgba(0,245,212,.14);
    }

    .table-wrap{
      overflow-x:auto;
      border-radius:12px;
      border:1px solid rgba(148,163,184,.13);
      background:rgba(6,9,16,.58);
    }
    .table-wrap::-webkit-scrollbar{height:8px}
    .table-wrap::-webkit-scrollbar-track{background:#090d16}
    .table-wrap::-webkit-scrollbar-thumb{background:#253049;border-radius:999px}

    table{
      width:100%;
      border-collapse:collapse;
      min-width:680px;
    }
    thead th{
      text-align:left;
      padding:12px 14px;
      font:700 11.5px/1.2 var(--font-mono);
      letter-spacing:.06em;
      text-transform:uppercase;
      color:#8fa0bd;
      background:rgba(17,24,40,.92);
      border-bottom:1px solid rgba(148,163,184,.16);
      white-space:nowrap;
    }
    tbody td{
      padding:13px 14px;
      border-bottom:1px solid rgba(148,163,184,.09);
      font-size:13.5px;
      vertical-align:middle;
    }
    tbody tr:last-child td{border-bottom:0}
    tbody tr{transition:background .15s ease}
    tbody tr:hover{background:rgba(30,41,66,.35)}
    tbody tr.row-highlight{
      background:rgba(251,191,36,.04);
    }
    tbody tr.row-highlight:hover{
      background:rgba(251,191,36,.08);
    }

    .user-cell{
      display:flex;
      align-items:center;
      gap:10px;
    }
    .avatar{
      width:30px;
      height:30px;
      border-radius:9px;
      display:grid;
      place-items:center;
      font:700 12.5px/1 var(--font-mono);
      flex:none;
      color:#fff;
    }
    .av-lime{background:linear-gradient(135deg, rgba(217,241,108,.25), rgba(52,211,153,.22));border:1px solid rgba(217,241,108,.55);color:var(--lime)}
    .av-cyan{background:linear-gradient(135deg, rgba(0,245,212,.22), rgba(59,130,246,.22));border:1px solid rgba(0,245,212,.45);color:#8dfef0}
    .av-violet{background:linear-gradient(135deg, rgba(168,85,247,.25), rgba(59,130,246,.22));border:1px solid rgba(168,85,247,.5);color:#dfc3ff}
    .av-magenta{background:linear-gradient(135deg, rgba(255,46,147,.24), rgba(168,85,247,.22));border:1px solid rgba(255,46,147,.45);color:#ffb3da}
    .av-blue{background:linear-gradient(135deg, rgba(59,130,246,.25), rgba(14,165,233,.22));border:1px solid rgba(59,130,246,.48);color:#bfdbfe}
    .user-name{font-weight:600;color:#f5f7fc}

    .note-cell{max-width:260px;overflow-wrap:anywhere;color:#cfd7e8}
    .mono-cell{font-family:var(--font-mono);font-size:12.5px;color:#bcc6da;white-space:nowrap}
    .sub-time{font-size:11.5px;color:var(--cyan);margin-top:4px;opacity:.9}
    .muted-cell{color:var(--dim);font-size:13px}
    .empty-cell{text-align:center;padding:28px 16px;color:var(--dim);font-size:13.5px}

    .badge{
      display:inline-flex;
      align-items:center;
      gap:6px;
      padding:4px 10px;
      border-radius:999px;
      font-size:12px;
      font-weight:600;
      white-space:nowrap;
    }
    .badge-pending{background:rgba(245,158,11,.15);color:#fcd34d;border:1px solid rgba(245,158,11,.4)}
    .badge-approved{background:rgba(0,245,212,.12);color:#7bfce8;border:1px solid rgba(0,245,212,.38)}
    .badge-done{background:rgba(52,211,153,.13);color:#6ee7b7;border:1px solid rgba(52,211,153,.38)}
    .badge-danger{background:rgba(251,113,133,.14);color:#fda4af;border:1px solid rgba(251,113,133,.36)}
    .badge-lime{background:rgba(217,241,108,.14);color:var(--lime);border:1px solid rgba(217,241,108,.42)}
    .badge-cyan{background:rgba(59,130,246,.14);color:#93c5fd;border:1px solid rgba(59,130,246,.36)}
    .badge-muted{background:rgba(148,163,184,.1);color:#9aa7bd;border:1px solid rgba(148,163,184,.24)}

    @media (max-width: 900px){
      .kpi-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
    }
    @media (max-width: 640px){
      .shell{width:calc(100% - 20px);margin:14px auto 36px;gap:14px}
      .topbar,.panel{padding:18px 16px}
      h1{font-size:20px}
      .kpi-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
      .kpi-card{padding:13px 14px}
      .kpi-value{font-size:23px}
      .search-input{width:100%;font-size:16px}
    }
    @media (pointer: coarse){
      .search-input{font-size:16px}
    }
    button:focus-visible,a:focus-visible,input:focus-visible{
      outline:2px solid var(--cyan);
      outline-offset:2px;
    }
    @media (prefers-reduced-motion: reduce){
      *,*::before,*::after{animation:none !important;transition-duration:.01ms !important}
    }
  </style>
</head>
<body data-rgb="flow">
  <div class="ambient-backdrop" aria-hidden="true"></div>

  <main class="shell">
    <header class="topbar rgb-frame">
      <div class="hero-laser" aria-hidden="true"></div>
      <div class="top-row">
        <div class="brand-lockup">
          <div class="brand-icon-wrap">
            <img class="brand-icon" src="/chatdog-mark.png" alt="ChatDOG" width="46" height="46">
          </div>
          <div class="brand-text">
            <div class="eyebrow-row">
              <span class="eyebrow-pill"><span class="live-dot" aria-hidden="true"></span>CLOUDFLARE D1 // ADMIN CONSOLE</span>
              <span id="sync-meta" class="sync-pill">連線中…</span>
            </div>
            <h1>ChatDOG 管理後台</h1>
          </div>
        </div>

        <div class="actions">
          <button id="rgb-toggle" class="btn-rgb" type="button" aria-pressed="true" title="切換 RGB 動態／靜態光效">
            <span class="rgb-orb" aria-hidden="true"></span>
            <span id="rgb-toggle-label">RGB 動態</span>
          </button>
          <button id="refresh" class="btn-secondary" type="button">重新整理</button>
          <a class="btn-link" href="${safeHref}">← 返回 ChatDOG</a>
          <button id="logout" class="btn-logout" type="button">登出</button>
        </div>
      </div>
      <p class="lead-copy">集中監控 Cloudflare D1 雲端會員帳戶及忘記密碼申請；所有一次性重設碼均經雜湊儲存、30 分鐘內單次有效。</p>
    </header>

    <div id="status-bar" data-tone="idle" role="status" aria-live="polite">
      <span class="status-indicator" aria-hidden="true"></span>
      <p id="message"></p>
    </div>

    <section class="kpi-grid" aria-label="後台即時概覽">
      <button id="kpi-pending-card" class="kpi-card kpi-amber" type="button">
        <div class="kpi-label"><span>待處理重設申請</span><span class="kpi-tag">QUEUE</span></div>
        <div id="kpi-pending" class="kpi-value">—</div>
        <div class="kpi-sub">點擊即時篩選待核實申請</div>
      </button>
      <button id="kpi-approved-card" class="kpi-card kpi-cyan" type="button">
        <div class="kpi-label"><span>已批出重設碼</span><span class="kpi-tag">ACTIVE</span></div>
        <div id="kpi-approved" class="kpi-value">—</div>
        <div class="kpi-sub">等候會員登入完成重設</div>
      </button>
      <button id="kpi-users-card" class="kpi-card kpi-violet" type="button">
        <div class="kpi-label"><span>雲端帳戶總數</span><span class="kpi-tag">USERS</span></div>
        <div id="kpi-users" class="kpi-value">—</div>
        <div id="kpi-users-sub" class="kpi-sub">載入帳戶統計中…</div>
      </button>
      <button id="kpi-admins-card" class="kpi-card kpi-lime" type="button">
        <div class="kpi-label"><span>管理員權限</span><span class="kpi-tag">ADMIN</span></div>
        <div id="kpi-admins" class="kpi-value">—</div>
        <div id="kpi-disabled-sub" class="kpi-sub">已停用 — 戶</div>
      </button>
    </section>

    <section id="issued-code-box" hidden aria-live="polite">
      <div class="vault-head">
        <span class="vault-chip">ONE-TIME RESET CODE</span>
        <span>已為會員 <strong id="issued-code-user"></strong> 產生一次性重設密碼碼（僅顯示一次）：</span>
      </div>
      <div class="code-row">
        <code id="issued-code-value"></code>
        <button id="copy-code-btn" class="btn-lime" type="button">複製重設碼</button>
        <button id="close-code-btn" class="btn-secondary" type="button">關閉提示</button>
      </div>
      <div id="issued-code-expiry"></div>
    </section>

    <section id="requests-section" class="panel rgb-frame">
      <div class="panel-header">
        <div>
          <div class="section-title-row">
            <h2>忘記密碼申請</h2>
            <span id="pending-count" class="badge badge-muted">載入中…</span>
          </div>
          <p class="section-desc">核實會員身份後按「批核並發碼」，再將一次性重設碼交給對方於登入頁「忘記密碼？ → 我有重設碼」輸入。</p>
        </div>
      </div>

      <div class="toolbar">
        <div class="filter-pills" role="group" aria-label="申請狀態篩選">
          <button class="filter-pill is-active" type="button" data-req-filter="all" aria-pressed="true">全部</button>
          <button class="filter-pill" type="button" data-req-filter="pending" aria-pressed="false">待處理</button>
          <button class="filter-pill" type="button" data-req-filter="approved" aria-pressed="false">已批碼</button>
          <button class="filter-pill" type="button" data-req-filter="archive" aria-pressed="false">已完成／其他</button>
        </div>
        <input id="request-search" class="search-input" type="search" placeholder="搜尋用戶名或核實備註…" aria-label="搜尋忘記密碼申請">
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>用戶名</th><th>核實備註</th><th>狀態</th><th>申請時間</th><th>操作</th></tr>
          </thead>
          <tbody id="reset-requests"></tbody>
        </table>
      </div>
    </section>

    <section id="users-section" class="panel rgb-frame">
      <div class="panel-header">
        <div>
          <div class="section-title-row">
            <h2>管理帳戶</h2>
            <span id="users-count" class="badge badge-cyan">載入中…</span>
          </div>
          <p class="section-desc">如會員直接聯絡你重設密碼，可直接按「產生重設碼」；停用會員會即時清除其登入工作階段。</p>
        </div>
      </div>

      <div class="toolbar">
        <div class="filter-pills" role="group" aria-label="帳戶類別篩選">
          <button class="filter-pill is-active" type="button" data-user-filter="all" aria-pressed="true">全部</button>
          <button class="filter-pill" type="button" data-user-filter="member" aria-pressed="false">會員</button>
          <button class="filter-pill" type="button" data-user-filter="admin" aria-pressed="false">管理員</button>
          <button class="filter-pill" type="button" data-user-filter="disabled" aria-pressed="false">已停用</button>
        </div>
        <input id="user-search" class="search-input" type="search" placeholder="搜尋帳戶用戶名…" aria-label="搜尋帳戶">
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>用戶名</th><th>角色</th><th>狀態</th><th>建立時間</th><th>操作</th></tr>
          </thead>
          <tbody id="users"></tbody>
        </table>
      </div>
    </section>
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

  const UPGRADE_COPY = {
    "zh-Hant": {
      pageTitle: "更新 ChatDOG 密碼 // 安全升級",
      heading: "更新 ChatDOG 密碼",
      back: "← 返回 ChatDOG",
      lead: "舊密碼只會喺呢個瀏覽器計算驗證資料，新密碼會喺伺服器用全新隨機鹽值加密儲存。新密碼至少 8 個字元；管理員帳戶需填寫管理員確認密碼。",
      username: "帳戶",
      currentPw: "目前密碼",
      newPw: "新密碼",
      confirmPw: "確認新密碼",
      adminCode: "管理員確認密碼（會員可留空）",
      show: "顯示",
      hide: "隱藏",
      submit: "安全更新並登入",
      processing: "正在安全處理…",
      noCrypto: "此瀏覽器環境不支援安全加密驗證，請使用 HTTPS 連線。",
      badUser: "請輸入有效的帳戶名稱。",
      needCurPw: "請輸入目前密碼。",
      badNewPw: "新密碼至少要有 8 個字元，不可全為空白，且不可超過 1024 個字元。",
      mismatchPw: "兩次輸入的新密碼不一致。",
      challengeFail: "帳戶暫時無法升級，請稍後再試。",
      upgradeFail: "密碼更新失敗。",
      doneOk: "密碼更新成功並已自動登入！",
      doneLink: "返回 ChatDOG 工作區 →",
      errGeneric: "無法完成，請稍後再試。",
      errMap: {
        invalid_username: "請輸入有效的帳戶名稱。",
        invalid_credentials: "帳戶名稱或目前密碼不正確。",
        invalid_password: "新密碼至少要有 8 個字元，不可全為空白，且不可超過 1024 個字元。",
        password_mismatch: "兩次輸入的新密碼不一致。",
        admin_verification_failed: "管理員確認密碼不正確。",
        admin_setup_required: "管理員確認密碼尚未設定，請稍後再試。",
        account_disabled: "此帳戶暫時無法使用，請聯絡管理員。",
        rate_limited: "操作太頻繁，請稍候再試。",
        invalid_challenge: "驗證階段已逾期，請重新提交。",
        upgrade_conflict: "此帳戶已完成密碼更新，請直接返回登入。",
        password_conflict: "帳戶狀態已變更，請重新整理後再試。"
      }
    },
    "zh-Hans": {
      pageTitle: "更新 ChatDOG 密码 // 安全升级",
      heading: "更新 ChatDOG 密码",
      back: "← 返回 ChatDOG",
      lead: "旧密码仅会在当前浏览器计算验证资料，新密码会在服务器使用全新随机盐值加密保存。新密码至少 8 个字符；管理员账户需填写管理员确认密码。",
      username: "账户",
      currentPw: "当前密码",
      newPw: "新密码",
      confirmPw: "确认新密码",
      adminCode: "管理员确认密码（会员可留空）",
      show: "显示",
      hide: "隐藏",
      submit: "安全更新并登录",
      processing: "正在安全处理…",
      noCrypto: "当前浏览器环境不支持安全加密验证，请使用 HTTPS 连接。",
      badUser: "请输入有效的账户名。",
      needCurPw: "请输入当前密码。",
      badNewPw: "新密码至少需要 8 个字符，不可全为空白，且不可超过 1024 个字符。",
      mismatchPw: "两次输入的新密码不一致。",
      challengeFail: "账户暂时无法升级，请稍后再试。",
      upgradeFail: "密码更新失败。",
      doneOk: "密码更新成功并已自动登录！",
      doneLink: "返回 ChatDOG 工作区 →",
      errGeneric: "无法完成操作，请稍后再试。",
      errMap: {
        invalid_username: "请输入有效的账户名。",
        invalid_credentials: "账户名或当前密码不正确。",
        invalid_password: "新密码至少需要 8 个字符，不可全为空白，且不可超过 1024 个字符。",
        password_mismatch: "两次输入的新密码不一致。",
        admin_verification_failed: "管理员确认密码不正确。",
        admin_setup_required: "管理员确认密码尚未设置，请稍后再试。",
        account_disabled: "此账户暂时无法使用，请联系管理员。",
        rate_limited: "操作过于频繁，请稍后再试。",
        invalid_challenge: "验证会话已过期，请重新提交。",
        upgrade_conflict: "此账户已完成密码更新，请直接返回登录。",
        password_conflict: "账户状态已变更，请刷新后重试。"
      }
    },
    en: {
      pageTitle: "Update ChatDOG Password // Security Upgrade",
      heading: "Update ChatDOG Password",
      back: "← Back to ChatDOG",
      lead: "Your current password is verified locally in this browser, and your new password is stored on the server with a fresh random salt. Use at least 8 characters; admin accounts require the admin confirmation password.",
      username: "Username",
      currentPw: "Current password",
      newPw: "New password",
      confirmPw: "Confirm new password",
      adminCode: "Admin confirmation password (leave blank for members)",
      show: "Show",
      hide: "Hide",
      submit: "Upgrade password & sign in",
      processing: "Upgrading securely…",
      noCrypto: "Web Crypto is unavailable in this browser context. Please use HTTPS.",
      badUser: "Please enter a valid username.",
      needCurPw: "Please enter your current password.",
      badNewPw: "New password must be 8–1024 characters and cannot be blank spaces.",
      mismatchPw: "New passwords do not match.",
      challengeFail: "Unable to start password upgrade right now. Please try again shortly.",
      upgradeFail: "Password update failed.",
      doneOk: "Password upgraded and signed in!",
      doneLink: "Return to ChatDOG workspace →",
      errGeneric: "Could not complete request. Please try again later.",
      errMap: {
        invalid_username: "Please enter a valid username.",
        invalid_credentials: "Incorrect username or current password.",
        invalid_password: "New password must be 8–1024 characters and cannot be blank spaces.",
        password_mismatch: "New passwords do not match.",
        admin_verification_failed: "Incorrect admin confirmation password.",
        admin_setup_required: "Admin confirmation password is not configured yet.",
        account_disabled: "This account is disabled. Please contact an administrator.",
        rate_limited: "Too many requests. Please wait a moment and try again.",
        invalid_challenge: "Verification session expired. Please try again.",
        upgrade_conflict: "This account has already been upgraded. Return to sign in.",
        password_conflict: "Account state changed. Please refresh and try again."
      }
    },
    ja: {
      pageTitle: "ChatDOG パスワード更新 // セキュリティアップグレード",
      heading: "ChatDOG パスワード更新",
      back: "← ChatDOG に戻る",
      lead: "現在のパスワードはこのブラウザ内でのみ検証され、新しいパスワードはサーバーで新しいランダムソルトを用いて安全に暗号化保存されます。8文字以上で入力してください（管理者は確認用パスワードが必要です）。",
      username: "ユーザー名",
      currentPw: "現在のパスワード",
      newPw: "新しいパスワード",
      confirmPw: "新しいパスワードを確認",
      adminCode: "管理者確認用パスワード（一般会員は空欄）",
      show: "表示",
      hide: "非表示",
      submit: "安全に更新してログイン",
      processing: "安全に処理しています…",
      noCrypto: "このブラウザ環境では暗号化機能を利用できません。HTTPS で接続してください。",
      badUser: "有効なユーザー名を入力してください。",
      needCurPw: "現在のパスワードを入力してください。",
      badNewPw: "新しいパスワードは空白のみの文字列不可で 8〜1024 文字にしてください。",
      mismatchPw: "新しいパスワードが一致しません。",
      challengeFail: "現在パスワードの更新を開始できません。しばらくしてからお試しください。",
      upgradeFail: "パスワードの更新に失敗しました。",
      doneOk: "パスワードを更新してログインしました！",
      doneLink: "ChatDOG ワークスペースに戻る →",
      errGeneric: "完了できませんでした。しばらくしてからお試しください。",
      errMap: {
        invalid_username: "有効なユーザー名を入力してください。",
        invalid_credentials: "ユーザー名または現在のパスワードが正しくありません。",
        invalid_password: "新しいパスワードは8〜1024文字で入力してください。",
        password_mismatch: "新しいパスワードが一致しません。",
        admin_verification_failed: "管理者確認用パスワードが正しくありません。",
        admin_setup_required: "管理者確認用パスワードが未設定です。しばらくしてからお試しください。",
        account_disabled: "このアカウントは現在無効です。管理者に連絡してください。",
        rate_limited: "リクエストが多すぎます。しばらくしてから再試行してください。",
        invalid_challenge: "認証セッションの有効期限が切れました。もう一度お試しください。",
        upgrade_conflict: "このアカウントはすでに更新済みです。ログイン画面に戻ってください。",
        password_conflict: "アカウントの状態が更新されました。再読み込みして再試行してください。"
      }
    }
  };

  let lang = "zh-Hant";
  try {
    const saved = localStorage.getItem("chatdog-intro-language");
    if (saved && UPGRADE_COPY[saved]) lang = saved;
  } catch {}
  const copy = UPGRADE_COPY[lang] || UPGRADE_COPY["zh-Hant"];
  document.documentElement.lang = lang;
  document.title = copy.pageTitle;

  const mapUpgradeError = (code, fallback, defaultMsg) => {
    if (code && copy.errMap && copy.errMap[code]) return copy.errMap[code];
    if (lang === "zh-Hant" && fallback) return fallback;
    return defaultMsg;
  };

  const headingEl = document.getElementById("upg-heading");
  const leadEl = document.getElementById("upg-lead");
  if (headingEl) headingEl.textContent = copy.heading;
  if (leadEl) leadEl.textContent = copy.lead;
  if (btn) btn.textContent = copy.submit;
  const setCap = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  setCap("upg-lbl-user", copy.username);
  setCap("upg-lbl-cur", copy.currentPw);
  setCap("upg-lbl-new", copy.newPw);
  setCap("upg-lbl-cfm", copy.confirmPw);
  setCap("upg-lbl-adm", copy.adminCode);

  function setMsg(text, tone = "info") {
    msg.textContent = text || "";
    msg.setAttribute("data-tone", tone);
  }

  function resolveBackHref() {
    try {
      if (document.referrer) {
        const refUrl = new URL(document.referrer);
        if (refUrl.origin === location.origin && refUrl.pathname.startsWith("/api/app")) {
          return "/api/app/";
        }
      }
    } catch {}
    return "/";
  }

  const backLink = document.querySelector(".back");
  if (backLink) {
    backLink.href = resolveBackHref();
    backLink.textContent = copy.back;
  }

  Array.from(document.querySelectorAll("[data-toggle-pw]")).forEach((toggle) => {
    toggle.textContent = copy.show;
    toggle.addEventListener("click", () => {
      const targetId = toggle.getAttribute("data-toggle-pw");
      const input = targetId ? document.getElementById(targetId) : null;
      if (!input) return;
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      toggle.textContent = show ? copy.hide : copy.show;
      toggle.setAttribute("aria-pressed", String(show));
    });
  });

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
    if (!crypto?.subtle) {
      throw new Error(copy.noCrypto);
    }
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
    setMsg(copy.processing, "info");
    btn.disabled = true;
    let upgraded = false;
    try {
      const username = form.username.value.trim();
      const currentPassword = form.currentPassword.value;
      const newPassword = form.newPassword.value;
      const confirmPassword = form.confirmPassword.value;
      const adminCode = form.adminCode.value;

      if (!username || username.length > 64) {
        throw new Error(copy.badUser);
      }
      if (!currentPassword) {
        throw new Error(copy.needCurPw);
      }
      if ([...newPassword].length < 8 || newPassword.length > 1024 || !newPassword.trim()) {
        throw new Error(copy.badNewPw);
      }
      if (newPassword !== confirmPassword) {
        throw new Error(copy.mismatchPw);
      }

      const challengeRes = await fetch("/api/auth/upgrade/challenge", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username })
      });
      const challengeData = await challengeRes.json().catch(() => ({}));
      if (!challengeRes.ok || !challengeData.ok || !challengeData.salt || !challengeData.challengeToken) {
        throw new Error(mapUpgradeError(challengeData?.error?.code, challengeData?.error?.message, copy.challengeFail));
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
        throw new Error(mapUpgradeError(upgradeData?.error?.code, upgradeData?.error?.message, copy.upgradeFail));
      }

      upgraded = true;
      form.reset();
      setMsg(copy.doneOk, "ok");
      const link = document.createElement("a");
      link.href = resolveBackHref();
      link.textContent = copy.doneLink;
      link.className = "done-link";
      msg.append(document.createTextNode(" "), link);
    } catch (error) {
      setMsg(error?.message || copy.errGeneric, "error");
    } finally {
      if (!upgraded) btn.disabled = false;
    }
  });
})();`;

export function renderUpgradePage() {
  const html = `<!doctype html>
<html lang="zh-Hant">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>更新 ChatDOG 密碼 // 安全升級</title>
  <style>
    :root{
      color-scheme:dark;
      --bg:#05070d;
      --text:#f3f6fc;
      --muted:#94a1ba;
      --lime:#d9f16c;
      --cyan:#00f5d4;
      --violet:#a855f7;
      --rose:#fda4af;
      --emerald:#6ee7b7;
    }
    *,*::before,*::after{box-sizing:border-box}
    body{
      margin:0;
      min-height:100vh;
      background:
        radial-gradient(620px circle at 15% 12%, rgba(0,245,212,.1), transparent 60%),
        radial-gradient(560px circle at 88% 85%, rgba(168,85,247,.12), transparent 60%),
        var(--bg);
      color:var(--text);
      font:15px/1.6 system-ui,-apple-system,sans-serif;
      display:grid;
      place-items:center;
      padding:24px 14px;
    }
    main{
      position:relative;
      width:min(540px,100%);
      padding:28px 26px;
      border-radius:18px;
      border:1px solid transparent;
      background-image:
        linear-gradient(180deg, rgba(16,22,38,.98), rgba(10,13,24,.99)),
        linear-gradient(125deg, rgba(0,245,212,.5), rgba(59,130,246,.5), rgba(168,85,247,.55), rgba(217,241,108,.5));
      background-origin:border-box;
      background-clip:padding-box,border-box;
      box-shadow:0 24px 60px rgba(0,0,0,.6);
      overflow:hidden;
    }
    main::before{
      content:"";
      position:absolute;
      top:0;left:0;right:0;
      height:2.5px;
      background:linear-gradient(90deg, var(--cyan), #3b82f6, var(--violet), #ff2e93, var(--lime));
    }
    .head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:10px}
    .brand{display:flex;align-items:center;gap:12px}
    .brand img{width:40px;height:40px;border-radius:10px;border:1px solid rgba(0,245,212,.45);object-fit:cover}
    h1{font-size:22px;margin:0;line-height:1.25}
    .back{padding:7px 12px;border-radius:9px;border:1px solid rgba(148,163,184,.25);color:#e2e8f5;text-decoration:none;font-size:13px;font-weight:600;background:rgba(24,31,49,.8)}
    .back:hover{border-color:rgba(0,245,212,.5)}
    p{color:var(--muted);font-size:13.5px;margin:0 0 18px}
    label{display:grid;gap:6px;margin:14px 0;font-weight:600;font-size:13.5px;color:#dbe4f7}
    .pw-wrap{position:relative}
    input{
      width:100%;
      padding:11px 13px;
      border:1px solid rgba(148,163,184,.24);
      border-radius:10px;
      background:#070a12;
      color:#fff;
      font:inherit;
      font-size:16px;
    }
    .pw-wrap input{padding-right:58px}
    input:focus{outline:none;border-color:var(--cyan);box-shadow:0 0 0 3px rgba(0,245,212,.14)}
    .pw-toggle{
      position:absolute;
      right:8px;
      top:50%;
      transform:translateY(-50%);
      padding:4px 8px;
      border:1px solid rgba(148,163,184,.22);
      border-radius:7px;
      background:#141a2b;
      color:var(--muted);
      font-size:12px;
      font-weight:600;
      cursor:pointer;
    }
    .submit-btn{
      width:100%;
      margin-top:8px;
      padding:12px 18px;
      border:1px solid rgba(168,85,247,.55);
      border-radius:10px;
      background:linear-gradient(135deg, #2563eb 0%, #6d28d9 60%, #9333ea 100%);
      color:#fff;
      font:inherit;
      font-size:14.5px;
      font-weight:700;
      cursor:pointer;
    }
    .submit-btn:hover:not(:disabled){border-color:rgba(0,245,212,.8)}
    .submit-btn:disabled{opacity:.55;cursor:not-allowed}
    #msg{min-height:1.5em;margin:14px 0 0;font-size:13.5px;color:var(--muted)}
    #msg[data-tone="info"]{color:#93c5fd}
    #msg[data-tone="ok"]{color:var(--emerald)}
    #msg[data-tone="error"]{color:var(--rose)}
    .done-link{color:var(--lime);font-weight:700;text-decoration:underline}
    button:focus-visible,a:focus-visible{outline:2px solid var(--cyan);outline-offset:2px}
  </style>
</head>
<body>
  <main>
    <div class="head">
      <div class="brand">
        <img src="/chatdog-mark.png" alt="ChatDOG" width="40" height="40">
        <h1 id="upg-heading">更新 ChatDOG 密碼</h1>
      </div>
      <a class="back" href="/">← 返回 ChatDOG</a>
    </div>
    <p id="upg-lead">舊密碼只會喺呢個瀏覽器計算驗證資料，新密碼會喺伺服器用全新隨機鹽值加密儲存。新密碼至少 8 個字元；管理員帳戶需填寫管理員確認密碼。</p>
    <form id="f" method="post" novalidate>
      <label><span id="upg-lbl-user">帳戶</span><input name="username" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="64" required></label>
      <label><span id="upg-lbl-cur">目前密碼</span><span class="pw-wrap"><input id="upg-cur" name="currentPassword" type="password" autocomplete="current-password" maxlength="1024" required><button class="pw-toggle" type="button" data-toggle-pw="upg-cur" aria-pressed="false">顯示</button></span></label>
      <label><span id="upg-lbl-new">新密碼</span><span class="pw-wrap"><input id="upg-new" name="newPassword" type="password" autocomplete="new-password" maxlength="1024" required><button class="pw-toggle" type="button" data-toggle-pw="upg-new" aria-pressed="false">顯示</button></span></label>
      <label><span id="upg-lbl-cfm">確認新密碼</span><span class="pw-wrap"><input id="upg-cfm" name="confirmPassword" type="password" autocomplete="new-password" maxlength="1024" required><button class="pw-toggle" type="button" data-toggle-pw="upg-cfm" aria-pressed="false">顯示</button></span></label>
      <label><span id="upg-lbl-adm">管理員確認密碼（會員可留空）</span><span class="pw-wrap"><input id="upg-adm" name="adminCode" type="password" autocomplete="off" maxlength="1024"><button class="pw-toggle" type="button" data-toggle-pw="upg-adm" aria-pressed="false">顯示</button></span></label>
      <button id="b" class="submit-btn" type="submit">安全更新並登入</button>
      <p id="msg" data-tone="idle" role="status" aria-live="polite"></p>
    </form>
  </main>
  <script>${UPGRADE_CLIENT_SCRIPT}</script>
</body>
</html>`;
  return htmlResponse(html);
}
