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
  const themeToggleBtn = document.getElementById("theme-toggle");
  const themeToggleLabel = document.getElementById("theme-toggle-label");
  const autoSyncBtn = document.getElementById("auto-sync-toggle");
  const autoSyncLabel = document.getElementById("auto-sync-label");

  const codeBox = document.getElementById("issued-code-box");
  const codeUser = document.getElementById("issued-code-user");
  const codeValue = document.getElementById("issued-code-value");
  const codeExpiry = document.getElementById("issued-code-expiry");
  const codeCountdown = document.getElementById("issued-code-countdown");
  const codeProgress = document.getElementById("issued-code-progress");
  const copyCodeBtn = document.getElementById("copy-code-btn");
  const copyGuideBtn = document.getElementById("copy-guide-btn");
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

  const metricConvs = document.getElementById("metric-convs");
  const chatCount = document.getElementById("metric-chat-count");
  const taskCount = document.getElementById("metric-task-count");
  const metricChatBar = document.getElementById("metric-chat-bar");
  const metricTaskBar = document.getElementById("metric-task-bar");
  const metricSessions = document.getElementById("metric-sessions");
  const metricActive24 = document.getElementById("metric-active24");
  const metricNew7d = document.getElementById("metric-new7d");

  const reqSearch = document.getElementById("request-search");
  const userSearch = document.getElementById("user-search");
  const userSortSelect = document.getElementById("user-sort");
  const exportUsersBtn = document.getElementById("export-users-btn");
  const reqTabs = Array.from(document.querySelectorAll("[data-req-filter]"));
  const userTabs = Array.from(document.querySelectorAll("[data-user-filter]"));
  const reqSection = document.getElementById("requests-section");
  const usersSection = document.getElementById("users-section");

  const confirmDialog = document.getElementById("admin-confirm-dialog");
  const confirmTag = document.getElementById("confirm-tag");
  const confirmTitle = document.getElementById("confirm-title");
  const confirmDesc = document.getElementById("confirm-desc");
  const confirmMatchWrap = document.getElementById("confirm-match-wrap");
  const confirmMatchLabel = document.getElementById("confirm-match-label");
  const confirmMatchInput = document.getElementById("confirm-match-input");
  const confirmCancelBtn = document.getElementById("confirm-cancel-btn");
  const confirmOkBtn = document.getElementById("confirm-ok-btn");

  const detailDialog = document.getElementById("user-detail-dialog");
  const detailAvatar = document.getElementById("detail-avatar");
  const detailUsername = document.getElementById("detail-username");
  const detailBadges = document.getElementById("detail-badges");
  const detailUserId = document.getElementById("detail-user-id");
  const detailCopyIdBtn = document.getElementById("detail-copy-id");
  const detailStatChats = document.getElementById("detail-stat-chats");
  const detailStatTasks = document.getElementById("detail-stat-tasks");
  const detailStatSessions = document.getElementById("detail-stat-sessions");
  const detailStatResets = document.getElementById("detail-stat-resets");
  const detailCreated = document.getElementById("detail-created");
  const detailLastActive = document.getElementById("detail-last-active");
  const detailHistory = document.getElementById("detail-reset-history");
  const detailActions = document.getElementById("detail-actions");
  const detailCloseBtn = document.getElementById("detail-close-btn");

  const toastEl = document.getElementById("admin-toast");
  const toastDot = document.getElementById("admin-toast-dot");
  const toastText = document.getElementById("admin-toast-text");

  const RGB_STORAGE_KEY = "chatdog_admin_rgb";
  const THEME_STORAGE_KEY = "chatdog.theme.v1";
  const AUTOSYNC_STORAGE_KEY = "chatdog_admin_autosync";
  const RESET_TTL_MS = 30 * 60 * 1000;

  let lastIssuedCode = "";
  let lastIssuedRequestId = "";
  let lastIssuedUser = "";
  let lastIssuedExpiresAt = 0;
  let codeTimerId = 0;

  let cachedRequests = [];
  let cachedUsers = [];
  let cachedSummary = null;
  let reqFilter = "all";
  let userFilter = "all";
  let userSort = "created";
  let resetReqSeq = 0;
  let usersReqSeq = 0;
  let autoSyncEnabled = false;
  let pendingRefreshes = 0;
  let autoSyncTimerId = 0;
  let toastTimerId = 0;
  let activeDetailUserId = "";
  let pendingConfirmAction = null;
  let pendingConfirmMatch = "";
  let adminRouteFailSafeTimer = 0;

  function revealStudio() {
    if (prefersReducedMotion() || !Element.prototype.animate) return;
    const panels = document.querySelectorAll(".shell > .topbar, #status-bar, .kpi-grid > .kpi-card, .telemetry-strip");
    panels.forEach((panel, index) => {
      panel.animate([
        { opacity: 0, translate: "36px 8px" },
        { opacity: 1, translate: "0 0" }
      ], { duration: 390, delay: 45 + index * 42, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" });
    });
  }

  window.addEventListener("pageshow", event => {
    if (event.persisted) delete document.documentElement.dataset.adminRouteTransition;
  });

  function finishAdminEntryTransition() {
    const root = document.documentElement;
    if (root.dataset.adminRouteTransition !== "loading") return;
    if (adminRouteFailSafeTimer) clearTimeout(adminRouteFailSafeTimer);
    root.dataset.adminRouteTransition = "revealing";
    setTimeout(() => {
      if (root.dataset.adminRouteTransition === "revealing") {
        delete root.dataset.adminRouteTransition;
      }
    }, prefersReducedMotion() ? 0 : 440);
    revealStudio();
  }

  if (document.documentElement.dataset.adminRouteTransition === "loading") {
    adminRouteFailSafeTimer = setTimeout(finishAdminEntryTransition, 2200);
  }

  const prefersReducedMotion = () =>
    Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  function smoothScrollTo(el, block) {
    if (!el || typeof el.scrollIntoView !== "function") return;
    el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block });
  }

  function disableRowButtons(btnGroup, disabled) {
    if (!btnGroup) return;
    Array.from(btnGroup.querySelectorAll("button")).forEach((b) => {
      b.disabled = disabled;
    });
  }

  function showToast(text, tone) {
    if (!toastEl || !toastText) return;
    toastText.textContent = text || "";
    if (toastDot) toastDot.setAttribute("data-tone", tone || "info");
    toastEl.setAttribute("data-tone", tone || "info");
    toastEl.hidden = false;
    requestAnimationFrame(() => toastEl.classList.add("is-visible"));
    if (toastTimerId) clearTimeout(toastTimerId);
    toastTimerId = setTimeout(() => {
      toastEl.classList.remove("is-visible");
      setTimeout(() => {
        if (!toastEl.classList.contains("is-visible")) toastEl.hidden = true;
      }, 220);
    }, 3200);
  }

  function setStatus(text, tone, actionLinkHref, actionLinkLabel) {
    const safeTone = tone || "info";
    message.replaceChildren();
    if (text) {
      message.append(document.createTextNode(text));
    }
    if (actionLinkHref && actionLinkLabel) {
      const a = document.createElement("a");
      a.href = actionLinkHref;
      a.textContent = actionLinkLabel;
      a.className = "status-link";
      message.append(a);
    }
    if (messageWrap) {
      messageWrap.setAttribute("data-tone", text ? safeTone : "idle");
    }
  }

  function formatDate(ts) {
    const d = new Date(Number(ts) || 0);
    return Number.isNaN(d.getTime()) || !ts ? "—" : d.toLocaleString();
  }

  function formatRelative(ts) {
    const num = Number(ts) || 0;
    if (!num) return "—";
    const diffSec = Math.floor((Date.now() - num) / 1000);
    if (diffSec < 45) return "剛剛";
    if (diffSec < 3600) return Math.floor(diffSec / 60) + " 分鐘前";
    if (diffSec < 86400) return Math.floor(diffSec / 3600) + " 小時前";
    if (diffSec < 86400 * 30) return Math.floor(diffSec / 86400) + " 日前";
    return new Date(num).toLocaleDateString();
  }

  function formatRemainingShort(expiresAt) {
    const leftMs = (Number(expiresAt) || 0) - Date.now();
    if (leftMs <= 0) return "已過期";
    const totalSec = Math.ceil(leftMs / 1000);
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
  }

  function updateSyncTime() {
    if (!syncMeta) return;
    const now = new Date();
    syncMeta.textContent = "同步於 " + now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  }

  // --- Theme & Motion Aura Controls ---
  const THEME_ORDER = ["auto", "dark", "light"];
  const THEME_LABELS = { auto: "主題：自動", dark: "主題：深色", light: "主題：淺色" };
  let themePref = "auto";

  function applyTheme(nextPref, persist) {
    const safe = nextPref === "dark" || nextPref === "light" ? nextPref : "auto";
    themePref = safe;
    if (safe === "auto") {
      document.documentElement.removeAttribute("data-theme");
    } else {
      document.documentElement.setAttribute("data-theme", safe);
    }
    if (themeToggleLabel) {
      themeToggleLabel.textContent = THEME_LABELS[safe];
    }
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute("data-theme-mode", safe);
    }
    if (persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, safe);
      } catch {}
    }
  }

  try {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (savedTheme === "dark" || savedTheme === "light" || savedTheme === "auto") {
      themePref = savedTheme;
    }
  } catch {}
  applyTheme(themePref, false);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const idx = THEME_ORDER.indexOf(themePref);
      const next = THEME_ORDER[(idx + 1) % THEME_ORDER.length];
      applyTheme(next, true);
      showToast("已切換為「" + THEME_LABELS[next] + "」", "info");
    });
  }

  function applyRgbMode(mode) {
    const safeMode = mode === "static" ? "static" : "flow";
    document.body.setAttribute("data-rgb", safeMode);
    if (rgbToggleLabel) {
      rgbToggleLabel.textContent = safeMode === "flow" ? "動態光效" : "靜態光效";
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
    const savedRgb = localStorage.getItem(RGB_STORAGE_KEY);
    if (savedRgb === "static" || savedRgb === "flow") {
      initialRgb = savedRgb;
    } else if (prefersReducedMotion()) {
      initialRgb = "static";
    }
  } catch {}
  applyRgbMode(initialRgb);
  document.documentElement.style.setProperty("--orbit-offset", -(Date.now() % 1800) + "ms");

  if (rgbToggleBtn) {
    rgbToggleBtn.addEventListener("click", () => {
      const current = document.body.getAttribute("data-rgb") === "static" ? "static" : "flow";
      applyRgbMode(current === "flow" ? "static" : "flow");
    });
  }

  function syncRgbAnimationVisibility() {
    if (document.hidden) document.body.setAttribute("data-rgb-paused", "true");
    else document.body.removeAttribute("data-rgb-paused");
  }
  document.addEventListener("visibilitychange", syncRgbAnimationVisibility);
  syncRgbAnimationVisibility();

  // --- Auto-Sync (30s) ---
  function isAnyModalOpen() {
    return Boolean((confirmDialog && confirmDialog.open) || (detailDialog && detailDialog.open));
  }

  function stopAutoSyncTimer() {
    if (autoSyncTimerId) {
      clearInterval(autoSyncTimerId);
      autoSyncTimerId = 0;
    }
  }

  function startAutoSyncTimer() {
    stopAutoSyncTimer();
    if (!autoSyncEnabled) return;
    autoSyncTimerId = setInterval(() => {
      if (document.hidden || isAnyModalOpen()) return;
      if (!pendingRefreshes) loadAll({ silent: true });
    }, 30000);
  }

  function applyAutoSync(enabled, persist) {
    autoSyncEnabled = Boolean(enabled);
    if (autoSyncBtn) {
      autoSyncBtn.setAttribute("aria-pressed", autoSyncEnabled ? "true" : "false");
      autoSyncBtn.classList.toggle("is-on", autoSyncEnabled);
    }
    if (autoSyncLabel) {
      autoSyncLabel.textContent = autoSyncEnabled ? "自動同步 30s" : "手動同步";
    }
    if (persist) {
      try {
        localStorage.setItem(AUTOSYNC_STORAGE_KEY, autoSyncEnabled ? "1" : "0");
      } catch {}
    }
    if (autoSyncEnabled) startAutoSyncTimer();
    else stopAutoSyncTimer();
  }

  try {
    const savedAuto = localStorage.getItem(AUTOSYNC_STORAGE_KEY);
    applyAutoSync(savedAuto === "1", false);
  } catch {
    applyAutoSync(false, false);
  }

  if (autoSyncBtn) {
    autoSyncBtn.addEventListener("click", () => {
      applyAutoSync(!autoSyncEnabled, true);
      showToast(autoSyncEnabled ? "已開啟每 30 秒自動同步" : "已切換為手動同步模式", "info");
    });
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && autoSyncEnabled && !isAnyModalOpen()) {
      if (!pendingRefreshes) loadAll({ silent: true });
    }
  });

  // --- API & Clipboard Helpers ---
  async function api(path, options) {
    const opts = options || {};
    const headers = Object.assign({}, opts.headers || {});
    if (opts.body !== undefined && !headers["Content-Type"]) {
      headers["Content-Type"] = "application/json";
    }
    const response = await fetch(path, Object.assign({ credentials: "same-origin" }, opts, { headers }));
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const err = new Error(data?.error?.message || "Cloudflare 暫時未能處理，請稍後再試。");
      err.status = response.status;
      err.code = data?.error?.code || "";
      throw err;
    }
    return data;
  }

  async function copyPlainText(text, fallbackEl) {
    if (!text) return false;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {}
    }
    if (fallbackEl) {
      try {
        const range = document.createRange();
        range.selectNodeContents(fallbackEl);
        const sel = window.getSelection();
        if (sel) {
          sel.removeAllRanges();
          sel.addRange(range);
        }
        return typeof document.execCommand === "function" && document.execCommand("copy");
      } catch {}
    }
    return false;
  }

  // --- Confirmation Modal ---
  function closeConfirmDialog() {
    pendingConfirmAction = null;
    pendingConfirmMatch = "";
    if (confirmMatchInput) confirmMatchInput.value = "";
    if (confirmDialog && confirmDialog.open) confirmDialog.close();
  }

  function updateConfirmMatchState() {
    if (!confirmOkBtn) return;
    if (!pendingConfirmMatch) {
      confirmOkBtn.disabled = false;
      return;
    }
    const typed = (confirmMatchInput ? confirmMatchInput.value : "").trim().toLowerCase();
    confirmOkBtn.disabled = typed !== pendingConfirmMatch.toLowerCase();
  }

  function openConfirmDialog(cfg) {
    if (!confirmDialog) return;
    pendingConfirmAction = cfg.onConfirm || null;
    pendingConfirmMatch = cfg.requireMatch || "";
    if (confirmTag) confirmTag.textContent = cfg.tag || "SECURITY CHECK";
    if (confirmTitle) confirmTitle.textContent = cfg.title || "確認操作";
    if (confirmDesc) confirmDesc.textContent = cfg.desc || "";
    if (confirmOkBtn) {
      confirmOkBtn.textContent = cfg.confirmLabel || "確認執行";
      confirmOkBtn.className = cfg.danger ? "btn-danger-solid" : "btn-primary";
    }
    if (confirmMatchWrap && confirmMatchInput && confirmMatchLabel) {
      if (pendingConfirmMatch) {
        confirmMatchWrap.hidden = false;
        confirmMatchLabel.textContent = "請輸入用戶名「" + pendingConfirmMatch + "」以確認永久刪除：";
        confirmMatchInput.value = "";
        confirmMatchInput.placeholder = pendingConfirmMatch;
      } else {
        confirmMatchWrap.hidden = true;
        confirmMatchInput.value = "";
      }
    }
    updateConfirmMatchState();
    confirmDialog.showModal();
    if (pendingConfirmMatch && confirmMatchInput) {
      confirmMatchInput.focus();
    } else if (confirmCancelBtn) {
      confirmCancelBtn.focus();
    }
  }

  if (confirmMatchInput) {
    confirmMatchInput.addEventListener("input", updateConfirmMatchState);
  }
  if (confirmCancelBtn) {
    confirmCancelBtn.addEventListener("click", closeConfirmDialog);
  }
  if (confirmDialog) {
    confirmDialog.addEventListener("cancel", () => {
      pendingConfirmAction = null;
      pendingConfirmMatch = "";
    });
    confirmDialog.addEventListener("click", (ev) => {
      if (ev.target === confirmDialog) closeConfirmDialog();
    });
  }
  if (confirmOkBtn) {
    confirmOkBtn.addEventListener("click", async () => {
      if (confirmOkBtn.disabled || !pendingConfirmAction) return;
      const run = pendingConfirmAction;
      confirmOkBtn.disabled = true;
      if (confirmCancelBtn) confirmCancelBtn.disabled = true;
      try {
        await run();
        closeConfirmDialog();
      } finally {
        if (confirmCancelBtn) confirmCancelBtn.disabled = false;
        updateConfirmMatchState();
      }
    });
  }

  // --- Issued One-Time Reset Code Vault + Live Countdown ---
  function stopCodeTimer() {
    if (codeTimerId) {
      clearInterval(codeTimerId);
      codeTimerId = 0;
    }
  }

  function tickIssuedCodeCountdown() {
    if (!lastIssuedExpiresAt || !codeBox || codeBox.hidden) {
      stopCodeTimer();
      return;
    }
    const leftMs = lastIssuedExpiresAt - Date.now();
    const pct = Math.max(0, Math.min(100, (leftMs / RESET_TTL_MS) * 100));
    if (codeProgress) {
      codeProgress.style.width = pct.toFixed(1) + "%";
    }
    if (codeCountdown) {
      if (leftMs <= 0) {
        codeCountdown.textContent = "已過期";
        codeCountdown.setAttribute("data-state", "expired");
        stopCodeTimer();
      } else {
        codeCountdown.textContent = "剩餘 " + formatRemainingShort(lastIssuedExpiresAt);
        codeCountdown.setAttribute("data-state", leftMs < 5 * 60 * 1000 ? "warn" : "active");
      }
    }
  }

  function clearIssuedCodeBox() {
    stopCodeTimer();
    if (!codeBox) return;
    codeBox.hidden = true;
    lastIssuedCode = "";
    lastIssuedRequestId = "";
    lastIssuedUser = "";
    lastIssuedExpiresAt = 0;
    if (codeValue) codeValue.textContent = "";
  }

  function showIssuedCode(username, code, expiresAt, requestId) {
    lastIssuedCode = code || "";
    lastIssuedUser = username || "";
    lastIssuedRequestId = requestId || "";
    lastIssuedExpiresAt = Number(expiresAt) || (Date.now() + RESET_TTL_MS);
    codeUser.textContent = lastIssuedUser;
    codeValue.textContent = lastIssuedCode;
    codeExpiry.textContent = "有效至：" + formatDate(lastIssuedExpiresAt) + "（30 分鐘內單次有效，請核實身份後私下交給會員）";
    codeBox.hidden = false;
    copyCodeBtn.textContent = "複製重設碼";
    if (copyGuideBtn) copyGuideBtn.textContent = "複製會員指引";
    tickIssuedCodeCountdown();
    stopCodeTimer();
    codeTimerId = setInterval(tickIssuedCodeCountdown, 1000);
    smoothScrollTo(codeBox, "nearest");
  }

  copyCodeBtn.addEventListener("click", async () => {
    if (!lastIssuedCode) return;
    const copied = await copyPlainText(lastIssuedCode, codeValue);
    if (copied) {
      copyCodeBtn.textContent = "已複製 ✓";
      setStatus("已複製 " + lastIssuedUser + " 的重設碼到剪貼簿。", "ok");
      showToast("已複製重設碼", "ok");
    } else {
      copyCodeBtn.textContent = "請按 Ctrl/Cmd+C";
      setStatus("請按 Ctrl/Cmd+C 複製已選取的重設碼。", "info");
    }
  });

  if (copyGuideBtn) {
    copyGuideBtn.addEventListener("click", async () => {
      if (!lastIssuedCode) return;
      const loginUrl = location.origin + (location.pathname.startsWith("/api/") ? "/api/app/#account" : "/#account");
      const nl = String.fromCharCode(10);
      const guide = [
        "【ChatDOG 密碼重設指引】",
        "帳戶名稱：" + lastIssuedUser,
        "一次性重設碼：" + lastIssuedCode,
        "有效期限：" + formatDate(lastIssuedExpiresAt) + "（30 分鐘內單次有效）",
        "使用步驟：開啟 " + loginUrl + " → 按「忘記密碼？」→ 切換「我有重設碼」輸入上方資料即可設定新密碼。"
      ].join(nl);
      const copied = await copyPlainText(guide, null);
      if (copied) {
        copyGuideBtn.textContent = "已複製指引 ✓";
        setStatus("已複製 " + lastIssuedUser + " 的完整重設指引（可直接傳送給會員）。", "ok");
        showToast("已複製完整會員重設指引", "ok");
      } else {
        setStatus("無法自動寫入剪貼簿，請直接複製重設碼。", "error");
      }
    });
  }

  closeCodeBtn.addEventListener("click", clearIssuedCodeBox);

  // --- Shared UI Builders (100% safe DOM, zero inner-HTML) ---
  function getAvatarPaletteClass(username, isAdmin) {
    if (isAdmin) return "av-lime";
    const palette = ["av-cyan", "av-violet", "av-emerald", "av-blue"];
    const name = String(username || "?");
    let hash = 0;
    for (let i = 0; i < name.length; i += 1) {
      hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
    }
    return palette[hash % palette.length];
  }

  function createAvatarCell(username, isAdmin, isOnline, onClick) {
    const td = document.createElement("td");
    const wrap = onClick ? document.createElement("button") : document.createElement("div");
    wrap.className = onClick ? "user-cell user-cell-btn" : "user-cell";
    if (onClick) {
      wrap.type = "button";
      wrap.addEventListener("click", onClick);
    }

    const avatar = document.createElement("span");
    const name = String(username || "?");
    avatar.className = "avatar " + getAvatarPaletteClass(name, isAdmin);
    avatar.textContent = name.slice(0, 1).toUpperCase();

    const textWrap = document.createElement("span");
    textWrap.className = "user-name-wrap";

    const text = document.createElement("span");
    text.className = "user-name";
    text.textContent = name;
    textWrap.append(text);

    if (isOnline) {
      const dot = document.createElement("span");
      dot.className = "online-dot";
      dot.title = "目前有活躍登入工作階段";
      textWrap.append(dot);
    }

    wrap.append(avatar, textWrap);
    td.append(wrap);
    return td;
  }

  const STATUS_META = {
    pending: { label: "待處理", cls: "badge badge-pending" },
    approved: { label: "已批出重設碼", cls: "badge badge-approved" },
    completed: { label: "已完成重設", cls: "badge badge-done" },
    rejected: { label: "已拒絕", cls: "badge badge-danger" },
    expired: { label: "已過期／失效", cls: "badge badge-muted" }
  };

  function updateTabCounts() {
    const reqCounts = {
      all: cachedRequests.length,
      pending: cachedRequests.filter((r) => r.status === "pending").length,
      approved: cachedRequests.filter((r) => r.status === "approved").length,
      archive: cachedRequests.filter((r) => r.status !== "pending" && r.status !== "approved").length
    };
    reqTabs.forEach((btn) => {
      const key = btn.getAttribute("data-req-filter") || "all";
      const base = btn.getAttribute("data-base-label") || btn.textContent;
      btn.textContent = base + " (" + (reqCounts[key] || 0) + ")";
    });

    const userCounts = {
      all: cachedUsers.length,
      member: cachedUsers.filter((u) => u.role !== "admin").length,
      admin: cachedUsers.filter((u) => u.role === "admin").length,
      disabled: cachedUsers.filter((u) => u.status !== "active").length
    };
    userTabs.forEach((btn) => {
      const key = btn.getAttribute("data-user-filter") || "all";
      const base = btn.getAttribute("data-base-label") || btn.textContent;
      btn.textContent = base + " (" + (userCounts[key] || 0) + ")";
    });
  }

  function updateKpis() {
    const pendingCount = cachedRequests.filter((r) => r.status === "pending").length;
    const approvedCount = cachedRequests.filter((r) => r.status === "approved").length;

    const totalUsers = cachedSummary ? cachedSummary.totalUsers : cachedUsers.length;
    const activeUsers = cachedSummary ? cachedSummary.activeUsers : cachedUsers.filter((u) => u.status === "active").length;
    const adminUsers = cachedSummary ? cachedSummary.adminUsers : cachedUsers.filter((u) => u.role === "admin").length;
    const disabledUsers = cachedSummary ? cachedSummary.disabledUsers : cachedUsers.filter((u) => u.status !== "active").length;
    const newUsers7d = cachedSummary ? cachedSummary.newUsers7d : 0;
    const totalConvs = cachedSummary ? cachedSummary.totalConversations : 0;
    const chatConvs = cachedSummary ? cachedSummary.chatConversations : 0;
    const taskConvs = cachedSummary ? cachedSummary.taskConversations : 0;
    const activeSessions = cachedSummary ? cachedSummary.activeSessions : 0;
    const active24h = cachedSummary ? cachedSummary.activeUsers24h : 0;

    if (kpiPending) kpiPending.textContent = String(pendingCount);
    if (kpiPendingCard) kpiPendingCard.setAttribute("data-alert", pendingCount > 0 ? "true" : "false");
    if (kpiApproved) kpiApproved.textContent = String(approvedCount);
    if (kpiUsers) kpiUsers.textContent = String(totalUsers);
    if (kpiUsersSub) {
      kpiUsersSub.textContent = "啟用中 " + activeUsers + " 戶 · 近 7 日 +" + newUsers7d;
    }
    if (kpiAdmins) kpiAdmins.textContent = String(adminUsers);
    if (kpiDisabledSub) kpiDisabledSub.textContent = "已停用 " + disabledUsers + " 戶";

    if (metricConvs) metricConvs.textContent = String(totalConvs);
    if (chatCount) chatCount.textContent = String(chatConvs);
    if (taskCount) taskCount.textContent = String(taskConvs);
    if (metricChatBar && metricTaskBar) {
      const chatPct = totalConvs > 0 ? (chatConvs / totalConvs) * 100 : 0;
      const taskPct = totalConvs > 0 ? (taskConvs / totalConvs) * 100 : 0;
      metricChatBar.style.width = chatPct.toFixed(1) + "%";
      metricTaskBar.style.width = taskPct.toFixed(1) + "%";
    }
    if (metricSessions) metricSessions.textContent = String(activeSessions);
    if (metricActive24) metricActive24.textContent = String(active24h);
    if (metricNew7d) metricNew7d.textContent = "+" + newUsers7d;

    pendingBadge.textContent = pendingCount ? ("待處理 " + pendingCount + " 宗") : "目前無待處理申請";
    pendingBadge.className = pendingCount ? "badge badge-pending" : "badge badge-muted";

    if (usersCountBadge) {
      usersCountBadge.textContent = "共 " + totalUsers + " 個帳戶";
    }
    updateTabCounts();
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
    btn.setAttribute("data-base-label", btn.textContent.trim());
    btn.addEventListener("click", () => setReqFilter(btn.getAttribute("data-req-filter") || "all"));
  });

  userTabs.forEach((btn) => {
    btn.setAttribute("data-base-label", btn.textContent.trim());
    btn.addEventListener("click", () => setUserFilter(btn.getAttribute("data-user-filter") || "all"));
  });

  if (reqSearch) reqSearch.addEventListener("input", () => renderResetRequests());
  if (userSearch) userSearch.addEventListener("input", () => renderUsers());
  if (userSortSelect) {
    userSortSelect.addEventListener("change", () => {
      userSort = userSortSelect.value || "created";
      renderUsers();
    });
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

  // --- Member Operations ---
  async function performIssueDirectCode(user, btnGroup) {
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
    showToast("已為 " + res.username + " 產生重設碼", "ok");
    await loadAll({ silent: true });
    if (activeDetailUserId === user.id && detailDialog && detailDialog.open) {
      renderUserDetailModal(user.id);
    }
    disableRowButtons(btnGroup, false);
  }

  function promptToggleMemberStatus(user, btnGroup) {
    const disabling = user.status === "active";
    const nextStatus = disabling ? "disabled" : "active";
    openConfirmDialog({
      tag: disabling ? "DISABLE ACCOUNT" : "REACTIVATE ACCOUNT",
      title: disabling ? ("停用帳戶「" + user.username + "」？") : ("重新啟用「" + user.username + "」？"),
      desc: disabling
        ? "停用後，該會員所有登入裝置會即時強制登出，任何未使用的重設碼亦會作廢，直到你重新啟用。"
        : "重新啟用後，該會員可立即使用原有密碼或新重設碼登入 ChatDOG。",
      confirmLabel: disabling ? "確認停用" : "確認啟用",
      danger: disabling,
      onConfirm: async () => {
        disableRowButtons(btnGroup, true);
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
        const msg = disabling ? ("已停用會員「" + user.username + "」。") : ("已重新啟用會員「" + user.username + "」。");
        setStatus(msg, "ok");
        showToast(msg, "ok");
        await loadAll({ silent: true });
        if (activeDetailUserId === user.id && detailDialog && detailDialog.open) {
          renderUserDetailModal(user.id);
        }
        if (btnGroup && btnGroup.isConnected) disableRowButtons(btnGroup, false);
      }
    });
  }

  function promptRevokeMemberSessions(user, btnGroup) {
    openConfirmDialog({
      tag: "REVOKE SESSIONS",
      title: "強制登出「" + user.username + "」全部裝置？",
      desc: "會即時清除該會員所有雲端登入工作階段（目前在線 " + (user.activeSessions || 0) + " 個），但保留帳戶與對話紀錄，對方需重新輸入密碼登入。",
      confirmLabel: "強制登出裝置",
      danger: false,
      onConfirm: async () => {
        disableRowButtons(btnGroup, true);
        let res;
        try {
          res = await api("/api/admin/users/" + encodeURIComponent(user.id) + "/revoke-sessions", {
            method: "POST",
            body: "{}"
          });
        } catch (error) {
          handleApiError(error);
          disableRowButtons(btnGroup, false);
          return;
        }
        const count = Number(res.revokedSessions || 0);
        const msg = "已清除 " + user.username + " 的 " + count + " 個登入工作階段。";
        setStatus(msg, "ok");
        showToast(msg, "ok");
        await loadAll({ silent: true });
        if (activeDetailUserId === user.id && detailDialog && detailDialog.open) {
          renderUserDetailModal(user.id);
        }
        if (btnGroup && btnGroup.isConnected) disableRowButtons(btnGroup, false);
      }
    });
  }

  function promptDeleteMember(user) {
    openConfirmDialog({
      tag: "PERMANENT DELETE",
      title: "永久刪除會員「" + user.username + "」？",
      desc: "此操作無法復原！將會從 Cloudflare D1 永久刪除該帳戶、所有 " + (user.conversationCount || 0) + " 段雲端對話／任務、登入階段及密碼重設紀錄。",
      confirmLabel: "永久刪除帳戶",
      danger: true,
      requireMatch: user.username,
      onConfirm: async () => {
        try {
          await api("/api/admin/users/" + encodeURIComponent(user.id), {
            method: "DELETE"
          });
        } catch (error) {
          handleApiError(error);
          return;
        }
        if (lastIssuedUser && lastIssuedUser === user.username) {
          clearIssuedCodeBox();
        }
        if (activeDetailUserId === user.id && detailDialog && detailDialog.open) {
          detailDialog.close();
          activeDetailUserId = "";
        }
        const msg = "已永久刪除會員帳戶「" + user.username + "」。";
        setStatus(msg, "ok");
        showToast(msg, "ok");
        await loadAll({ silent: true });
      }
    });
  }

  // --- Member Detail Inspector Modal ---
  function renderUserDetailModal(userId) {
    const user = cachedUsers.find((u) => u.id === userId);
    if (!user || !detailDialog) return;
    activeDetailUserId = user.id;
    const isAdmin = user.role === "admin";

    if (detailAvatar) {
      detailAvatar.className = "avatar avatar-lg " + getAvatarPaletteClass(user.username, isAdmin);
      detailAvatar.textContent = String(user.username || "?").slice(0, 1).toUpperCase();
    }
    if (detailUsername) detailUsername.textContent = user.username;
    if (detailUserId) detailUserId.textContent = user.id;

    if (detailBadges) {
      detailBadges.replaceChildren();
      const roleB = document.createElement("span");
      roleB.className = isAdmin ? "badge badge-lime" : "badge badge-cyan";
      roleB.textContent = isAdmin ? "管理員" : "會員";
      const statusB = document.createElement("span");
      statusB.className = user.status === "active" ? "badge badge-done" : "badge badge-danger";
      statusB.textContent = user.status === "active" ? "啟用中" : "已停用";
      detailBadges.append(roleB, statusB);
      if ((user.activeSessions || 0) > 0) {
        const onlineB = document.createElement("span");
        onlineB.className = "badge badge-approved";
        onlineB.textContent = user.activeSessions + " 裝置在線";
        detailBadges.append(onlineB);
      }
    }

    const userResets = cachedRequests.filter((r) => r.userId === user.id || r.username === user.username);
    if (detailStatChats) detailStatChats.textContent = String(user.chatCount || 0);
    if (detailStatTasks) detailStatTasks.textContent = String(user.taskCount || 0);
    if (detailStatSessions) detailStatSessions.textContent = String(user.activeSessions || 0);
    if (detailStatResets) detailStatResets.textContent = String(userResets.length);
    if (detailCreated) detailCreated.textContent = formatDate(user.createdAt);
    if (detailLastActive) {
      detailLastActive.textContent = formatRelative(user.lastActiveAt) + " · " + formatDate(user.lastActiveAt);
    }

    if (detailHistory) {
      detailHistory.replaceChildren();
      if (!userResets.length) {
        const empty = document.createElement("div");
        empty.className = "detail-empty";
        empty.textContent = "呢個帳戶暫時未有密碼重設紀錄。";
        detailHistory.append(empty);
      } else {
        userResets.slice(0, 6).forEach((req) => {
          const row = document.createElement("div");
          row.className = "detail-reset-row";
          const meta = STATUS_META[req.status] || { label: req.status, cls: "badge badge-muted" };
          const b = document.createElement("span");
          b.className = meta.cls;
          b.textContent = meta.label;
          const info = document.createElement("div");
          info.className = "detail-reset-info";
          const noteEl = document.createElement("div");
          noteEl.className = "detail-reset-note";
          noteEl.textContent = req.note || "（管理員直接發碼／未填備註）";
          const timeEl = document.createElement("div");
          timeEl.className = "detail-reset-time";
          timeEl.textContent = formatDate(req.createdAt) + (req.resolvedBy ? (" · " + req.resolvedBy) : "");
          info.append(noteEl, timeEl);
          row.append(b, info);
          detailHistory.append(row);
        });
      }
    }

    if (detailActions) {
      detailActions.replaceChildren();
      if (isAdmin) {
        const note = document.createElement("span");
        note.className = "muted-cell";
        note.textContent = "固定管理員帳戶受系統保護，不可由後台停用或刪除。";
        detailActions.append(note);
      } else {
        if (user.status === "active") {
          const resetBtn = document.createElement("button");
          resetBtn.type = "button";
          resetBtn.className = "btn-primary";
          resetBtn.textContent = "產生重設碼";
          resetBtn.addEventListener("click", () => performIssueDirectCode(user, detailActions));
          detailActions.append(resetBtn);
        }

        const revokeBtn = document.createElement("button");
        revokeBtn.type = "button";
        revokeBtn.className = "btn-secondary";
        revokeBtn.textContent = "強制登出裝置";
        revokeBtn.addEventListener("click", () => promptRevokeMemberSessions(user, detailActions));
        detailActions.append(revokeBtn);

        const toggleBtn = document.createElement("button");
        toggleBtn.type = "button";
        toggleBtn.className = user.status === "active" ? "btn-danger-ghost" : "btn-lime";
        toggleBtn.textContent = user.status === "active" ? "停用帳戶" : "重新啟用";
        toggleBtn.addEventListener("click", () => promptToggleMemberStatus(user, detailActions));
        detailActions.append(toggleBtn);

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "btn-danger-ghost";
        delBtn.textContent = "刪除帳戶";
        delBtn.addEventListener("click", () => promptDeleteMember(user));
        detailActions.append(delBtn);
      }
    }
  }

  function openUserDetail(userId) {
    renderUserDetailModal(userId);
    if (detailDialog && !detailDialog.open) detailDialog.showModal();
  }

  if (detailCloseBtn) {
    detailCloseBtn.addEventListener("click", () => {
      activeDetailUserId = "";
      if (detailDialog && detailDialog.open) detailDialog.close();
    });
  }
  if (detailDialog) {
    detailDialog.addEventListener("click", (ev) => {
      if (ev.target === detailDialog) {
        activeDetailUserId = "";
        detailDialog.close();
      }
    });
  }
  if (detailCopyIdBtn) {
    detailCopyIdBtn.addEventListener("click", async () => {
      if (!activeDetailUserId) return;
      const ok = await copyPlainText(activeDetailUserId, detailUserId);
      if (ok) showToast("已複製用戶 ID", "ok");
    });
  }

  // --- Filtered Lists & CSV Export ---
  function getFilteredSortedUsers() {
    const q = (userSearch ? userSearch.value : "").trim().toLowerCase();
    const list = cachedUsers.filter((user) => {
      if (userFilter === "admin" && user.role !== "admin") return false;
      if (userFilter === "member" && user.role === "admin") return false;
      if (userFilter === "disabled" && user.status === "active") return false;
      if (!q) return true;
      return String(user.username || "").toLowerCase().includes(q) || String(user.id || "").toLowerCase().includes(q);
    });
    const copy = list.slice();
    if (userSort === "active") {
      copy.sort((a, b) => (Number(b.lastActiveAt) || 0) - (Number(a.lastActiveAt) || 0));
    } else if (userSort === "conversations") {
      copy.sort((a, b) => (Number(b.conversationCount) || 0) - (Number(a.conversationCount) || 0));
    } else if (userSort === "name") {
      copy.sort((a, b) => String(a.username || "").localeCompare(String(b.username || ""), undefined, { sensitivity: "base" }));
    } else {
      copy.sort((a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));
    }
    return copy;
  }

  function sanitizeCsvCell(val) {
    let s = String(val === null || val === undefined ? "" : val);
    if (/^[=+\\-@\\t\\r]/.test(s)) s = "'" + s;
    return '"' + s.replaceAll('"', '""') + '"';
  }

  if (exportUsersBtn) {
    exportUsersBtn.addEventListener("click", () => {
      const list = getFilteredSortedUsers();
      if (!list.length) {
        showToast("目前篩選清單未有可匯出的帳戶", "info");
        return;
      }
      const nl = String.fromCharCode(10);
      const header = ["Username", "User ID", "Role", "Status", "Conversations", "Chats", "Tasks", "Active Sessions", "Last Active", "Created At"];
      const lines = [header.map(sanitizeCsvCell).join(",")];
      for (const u of list) {
        lines.push([
          u.username,
          u.id,
          u.role,
          u.status,
          u.conversationCount || 0,
          u.chatCount || 0,
          u.taskCount || 0,
          u.activeSessions || 0,
          u.lastActiveAt ? new Date(u.lastActiveAt).toISOString() : "",
          u.createdAt ? new Date(u.createdAt).toISOString() : ""
        ].map(sanitizeCsvCell).join(","));
      }
      const csv = "\\uFEFF" + lines.join(nl);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const stamp = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = "chatdog-users-" + stamp + ".csv";
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast("已匯出 " + list.length + " 筆帳戶資料（CSV）", "ok");
    });
  }

  // --- Table Renderers ---
  function renderResetRequests() {
    const fragment = document.createDocumentFragment();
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
      resetRows.replaceChildren(tr);
      return;
    }

    for (const item of filtered) {
      const tr = document.createElement("tr");
      tr.className = item.status === "pending" ? "row-highlight" : "";

      const matchedUser = cachedUsers.find((u) => u.id === item.userId || u.username === item.username);
      const nameTd = createAvatarCell(
        item.username,
        false,
        Boolean(matchedUser && matchedUser.activeSessions > 0),
        matchedUser ? () => openUserDetail(matchedUser.id) : null
      );

      const noteTd = document.createElement("td");
      noteTd.className = "note-cell";
      noteTd.textContent = item.note || "（未填備註）";
      if ((item.attempts || 0) > 0) {
        const attEl = document.createElement("div");
        attEl.className = "sub-warn";
        attEl.textContent = "驗證錯誤次數：" + item.attempts;
        noteTd.append(attEl);
      }

      const statusTd = document.createElement("td");
      const badge = document.createElement("span");
      const meta = STATUS_META[item.status] || { label: item.status, cls: "badge badge-muted" };
      badge.className = meta.cls;
      badge.textContent = meta.label;
      statusTd.append(badge);

      const timeTd = document.createElement("td");
      timeTd.className = "mono-cell";
      const rel = document.createElement("div");
      rel.className = "primary-time";
      rel.textContent = formatRelative(item.createdAt);
      rel.title = formatDate(item.createdAt);
      const exact = document.createElement("div");
      exact.className = "sub-muted";
      exact.textContent = formatDate(item.createdAt);
      timeTd.append(rel, exact);
      if (item.status === "approved" && item.codeExpiresAt) {
        const sub = document.createElement("div");
        sub.className = "sub-time";
        sub.textContent = "剩餘 " + formatRemainingShort(item.codeExpiresAt);
        timeTd.append(sub);
      } else if (item.status === "completed" && item.usedAt) {
        const sub = document.createElement("div");
        sub.className = "sub-ok";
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
          showToast("已批核並發出重設碼給 " + res.username, "ok");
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
        rejectBtn.addEventListener("click", () => {
          const isApproved = item.status === "approved";
          openConfirmDialog({
            tag: isApproved ? "REVOKE CODE" : "REJECT REQUEST",
            title: (isApproved ? "撤銷「" : "拒絕「") + item.username + "」的重設申請？",
            desc: isApproved
              ? "撤銷後，早前發出的重設碼會即時失效，會員需重新提出申請。"
              : "拒絕後此宗申請會標記為已拒絕，不會發出任何重設碼。",
            confirmLabel: isApproved ? "確認撤銷" : "確認拒絕",
            danger: true,
            onConfirm: async () => {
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
              showToast(isApproved ? "已撤銷重設碼" : "已拒絕申請", "info");
              try {
                await loadResetRequests();
              } catch (error) {
                handleApiError(error);
                disableRowButtons(btnGroup, false);
              }
            }
          });
        });

        btnGroup.append(approveBtn, rejectBtn);
        actionTd.append(btnGroup);
      } else {
        actionTd.className = "muted-cell";
        actionTd.textContent = item.resolvedBy ? ("由 " + item.resolvedBy + " 處理") : "已結束";
      }

      tr.append(nameTd, noteTd, statusTd, timeTd, actionTd);
      fragment.append(tr);
    }
    resetRows.replaceChildren(fragment);
  }

  function renderUsers() {
    const fragment = document.createDocumentFragment();
    const filtered = getFilteredSortedUsers();

    if (!filtered.length) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 5;
      td.className = "empty-cell";
      td.textContent = cachedUsers.length ? "目前無符合篩選或搜尋條件的帳戶。" : "目前未有帳戶。";
      tr.append(td);
      userRows.replaceChildren(tr);
      return;
    }

    for (const user of filtered) {
      const tr = document.createElement("tr");
      const isAdmin = user.role === "admin";
      const isOnline = (user.activeSessions || 0) > 0;
      const nameTd = createAvatarCell(user.username, isAdmin, isOnline, () => openUserDetail(user.id));

      const roleStatusTd = document.createElement("td");
      const badgeStack = document.createElement("div");
      badgeStack.className = "badge-stack";
      const roleBadge = document.createElement("span");
      roleBadge.className = isAdmin ? "badge badge-lime" : "badge badge-cyan";
      roleBadge.textContent = isAdmin ? "管理員" : "會員";
      const statusBadge = document.createElement("span");
      statusBadge.className = user.status === "active" ? "badge badge-done" : "badge badge-danger";
      statusBadge.textContent = user.status === "active" ? "啟用中" : "已停用";
      badgeStack.append(roleBadge, statusBadge);
      roleStatusTd.append(badgeStack);

      const activityTd = document.createElement("td");
      activityTd.className = "activity-cell";
      const convLine = document.createElement("div");
      convLine.className = "activity-main";
      convLine.textContent = (user.chatCount || 0) + " 對話 · " + (user.taskCount || 0) + " 任務";
      const sessLine = document.createElement("div");
      sessLine.className = isOnline ? "activity-online" : "sub-muted";
      sessLine.textContent = isOnline ? (user.activeSessions + " 裝置在線") : "目前離線";
      activityTd.append(convLine, sessLine);

      const timeTd = document.createElement("td");
      timeTd.className = "mono-cell";
      const lastAct = document.createElement("div");
      lastAct.className = "primary-time";
      lastAct.textContent = "活躍：" + formatRelative(user.lastActiveAt);
      lastAct.title = "最後活躍：" + formatDate(user.lastActiveAt);
      const createdSub = document.createElement("div");
      createdSub.className = "sub-muted";
      createdSub.textContent = "建立：" + formatDate(user.createdAt);
      timeTd.append(lastAct, createdSub);

      const actionTd = document.createElement("td");
      const btnGroup = document.createElement("div");
      btnGroup.className = "btn-group";

      const detailBtn = document.createElement("button");
      detailBtn.type = "button";
      detailBtn.className = "btn-secondary btn-compact";
      detailBtn.textContent = "詳情";
      detailBtn.addEventListener("click", () => openUserDetail(user.id));
      btnGroup.append(detailBtn);

      if (!isAdmin) {
        if (user.status === "active") {
          const resetBtn = document.createElement("button");
          resetBtn.type = "button";
          resetBtn.className = "btn-primary btn-compact";
          resetBtn.textContent = "重設碼";
          resetBtn.addEventListener("click", () => performIssueDirectCode(user, btnGroup));
          btnGroup.append(resetBtn);
        }

        const toggleBtn = document.createElement("button");
        toggleBtn.type = "button";
        toggleBtn.className = (user.status === "active" ? "btn-danger-ghost" : "btn-secondary") + " btn-compact";
        toggleBtn.textContent = user.status === "active" ? "停用" : "啟用";
        toggleBtn.addEventListener("click", () => promptToggleMemberStatus(user, btnGroup));
        btnGroup.append(toggleBtn);
      }

      actionTd.append(btnGroup);
      tr.append(nameTd, roleStatusTd, activityTd, timeTd, actionTd);
      fragment.append(tr);
    }
    userRows.replaceChildren(fragment);
  }

  function handleApiError(err) {
    if (syncMeta) syncMeta.textContent = "連線異常";
    if (err && (err.status === 401 || err.status === 403)) {
      const loginHref = location.pathname.startsWith("/api/") ? "/api/app/#account" : "/#account";
      setStatus(err.message || "管理員登入已失效，請重新登入。", "error", loginHref, "前往重新登入 →");
      return;
    }
    const text = err?.message || "操作失敗，請稍後再試。";
    setStatus(text, "error");
    showToast(text, "error");
  }

  async function loadResetRequests(deferRender = false) {
    const seq = ++resetReqSeq;
    const data = await api("/api/admin/reset-requests");
    if (seq !== resetReqSeq) return;
    cachedRequests = data.requests || [];
    if (deferRender) return true;
    updateKpis();
    renderResetRequests();
    updateSyncTime();
  }

  async function loadUsers() {
    const seq = ++usersReqSeq;
    const data = await api("/api/admin/users");
    if (seq !== usersReqSeq) return;
    cachedUsers = data.users || [];
    cachedSummary = data.summary || null;
    return true;
  }

  async function loadAll(opts) {
    const silent = Boolean(opts && opts.silent);
    pendingRefreshes++;
    if (!silent) refreshBtn.disabled = true;
    try {
      const [requests, users] = await Promise.allSettled([loadResetRequests(true), loadUsers()]);
      if (requests.value || users.value) {
        updateKpis();
        if (users.value) renderUsers();
        renderResetRequests();
        updateSyncTime();
      }
      if (requests.status === "rejected") throw requests.reason;
      if (users.status === "rejected") throw users.reason;
      if (activeDetailUserId && detailDialog && detailDialog.open) {
        renderUserDetailModal(activeDetailUserId);
      }
      return true;
    } catch (err) {
      handleApiError(err);
      return false;
    } finally {
      pendingRefreshes--;
      if (!silent) refreshBtn.disabled = false;
      finishAdminEntryTransition();
    }
  }

  refreshBtn.addEventListener("click", async () => {
    setStatus("正在同步 D1 雲端資料…", "info");
    const ok = await loadAll();
    if (ok && message.textContent === "正在同步 D1 雲端資料…") {
      setStatus("資料已同步更新。", "ok");
      showToast("雲端資料已同步", "ok");
    }
  });

  
  // Use the same handoff for normal return and confirmed sign-out.
  const returnBtn = document.querySelector(".top-row .actions .btn-link");
  function leaveStudio(href, signedOut = false) {
    const root = document.documentElement;
    if (root.dataset.adminRouteTransition === "leaving") return;
    const reduced = prefersReducedMotion();
    root.style.setProperty("--orbit-offset", -(Date.now() % 1800) + "ms");
    root.dataset.adminRouteTransition = "leaving";
    setTimeout(() => {
      if (root.dataset.adminRouteTransition !== "leaving") return;
      if (!reduced) {
        try { sessionStorage.setItem("chatdog-from-admin", "1"); } catch {}
      }
      if (signedOut) location.replace(href);
      else location.assign(href);
    }, reduced ? 0 : 560);
  }

  if (returnBtn) returnBtn.addEventListener("click", (e) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (!logoutBtn.disabled) leaveStudio(returnBtn.href);
  });

  logoutBtn.addEventListener("click", async () => {
    logoutBtn.disabled = true;
    try {
      const result = await api("/api/auth/logout", { method: "POST", body: "{}" });
      if (result.ok !== true) throw new Error();
    } catch {
      logoutBtn.disabled = false;
      setStatus("未能確認登出，請檢查網絡並重試。", "error");
      return;
    }
    leaveStudio(location.pathname.startsWith("/api/") ? "/api/app/" : "/", true);
  });

  // Keyboard shortcuts: / to focus search, R to refresh
  document.addEventListener("keydown", (ev) => {
    if (ev.metaKey || ev.ctrlKey || ev.altKey || isAnyModalOpen()) return;
    const tag = (ev.target && ev.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (ev.key === "/") {
      ev.preventDefault();
      if (userSearch) {
        smoothScrollTo(usersSection, "start");
        userSearch.focus();
      }
    } else if (ev.key === "r" || ev.key === "R") {
      ev.preventDefault();
      if (!refreshBtn.disabled) refreshBtn.click();
    }
  });

  if (!document.documentElement.dataset.adminRouteTransition) revealStudio();
  loadAll();
})();`;

export function renderAdminPage(backHref = "/") {
  const safeHref = backHref === "/api/app/" ? "/api/app/" : "/";
  const html = `<!doctype html>
<html lang="zh-Hant">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>ChatDOG 管理後台 // Studio Command Console</title>
  <link rel="icon" type="image/jpeg" href="/avatar.jpg">
  <script>(function(){try{var t=localStorage.getItem("chatdog.theme.v1");if(t==="dark"||t==="light")document.documentElement.setAttribute("data-theme",t);}catch(e){}})();</script>
  <script>(function(){try{if(sessionStorage.getItem("chatdog-admin-transition")==="1"){sessionStorage.removeItem("chatdog-admin-transition");document.documentElement.dataset.adminRouteTransition="loading";}}catch(e){}})();</script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;700&family=Noto+Sans+TC:wght@400;500;700&family=Space+Grotesk:wght@500;700&display=swap" rel="stylesheet">
  <style>
    :root{
      color-scheme:dark light;
      --bg:#050812;
      --surface:rgba(12,17,31,.92);
      --surface-solid:#0c111f;
      --surface-2:rgba(18,25,44,.94);
      --surface-hover:rgba(30,41,68,.55);
      --border:rgba(148,163,184,.16);
      --border-strong:rgba(148,163,184,.28);
      --text:#f1f5f9;
      --muted:#94a3b8;
      --dim:#64748b;
      --lime:#d9f16c;
      --cyan:#38bdf8;
      --indigo:#818cf8;
      --emerald:#34d399;
      --amber:#fbbf24;
      --rose:#fb7185;
      --table-head:rgba(15,23,42,.92);
      --table-bg:rgba(7,11,22,.68);
      --input-bg:rgba(7,11,22,.88);
      --vault-bg:linear-gradient(135deg, rgba(12,34,28,.92) 0%, rgba(13,22,40,.94) 100%);
      --vault-text:#ecfdf5;
      --vault-border:rgba(52,211,153,.52);
      --vault-chip-bg:rgba(217,241,108,.18);
      --vault-chip-text:#d9f16c;
      --vault-chip-border:rgba(217,241,108,.5);
      --vault-cd-bg:rgba(52,211,153,.16);
      --vault-cd-text:#6ee7b7;
      --vault-cd-border:rgba(52,211,153,.42);
      --vault-code-bg:rgba(4,9,14,.85);
      --vault-track-bg:rgba(255,255,255,.12);
      --shadow-lg:0 24px 56px rgba(0,0,0,.52);
      --font-sans:"Space Grotesk","Noto Sans TC",system-ui,-apple-system,sans-serif;
      --font-mono:"JetBrains Mono",ui-monospace,SFMono-Regular,Menlo,monospace;
    }

    @media (prefers-color-scheme: light){
      :root:not([data-theme="dark"]){
        color-scheme:light;
        --bg:#f3f6fc;
        --surface:rgba(255,255,255,.95);
        --surface-solid:#ffffff;
        --surface-2:#f8fafd;
        --surface-hover:#eef3fb;
        --border:rgba(15,23,42,.11);
        --border-strong:rgba(15,23,42,.22);
        --text:#0f172a;
        --muted:#475569;
        --dim:#64748b;
        --lime:#65a30d;
        --cyan:#0284c7;
        --indigo:#4f46e5;
        --emerald:#059669;
        --amber:#d97706;
        --rose:#e11d48;
        --table-head:#f1f5fb;
        --table-bg:#ffffff;
        --input-bg:#ffffff;
        --vault-bg:linear-gradient(135deg, #ecfdf5 0%, #eff6ff 100%);
        --vault-text:#064e3b;
        --vault-border:#34d399;
        --vault-chip-bg:#dcfce7;
        --vault-chip-text:#166534;
        --vault-chip-border:#86efac;
        --vault-cd-bg:#d1fae5;
        --vault-cd-text:#047857;
        --vault-cd-border:#6ee7b7;
        --vault-code-bg:#0f172a;
        --vault-track-bg:rgba(15,23,42,.1);
        --shadow-lg:0 18px 44px rgba(15,23,42,.08);
      }
    }

    html[data-theme="light"]{
      color-scheme:light;
      --bg:#f3f6fc;
      --surface:rgba(255,255,255,.95);
      --surface-solid:#ffffff;
      --surface-2:#f8fafd;
      --surface-hover:#eef3fb;
      --border:rgba(15,23,42,.11);
      --border-strong:rgba(15,23,42,.22);
      --text:#0f172a;
      --muted:#475569;
      --dim:#64748b;
      --lime:#65a30d;
      --cyan:#0284c7;
      --indigo:#4f46e5;
      --emerald:#059669;
      --amber:#d97706;
      --rose:#e11d48;
      --table-head:#f1f5fb;
      --table-bg:#ffffff;
      --input-bg:#ffffff;
      --vault-bg:linear-gradient(135deg, #ecfdf5 0%, #eff6ff 100%);
      --vault-text:#064e3b;
      --vault-border:#34d399;
      --vault-chip-bg:#dcfce7;
      --vault-chip-text:#166534;
      --vault-chip-border:#86efac;
      --vault-cd-bg:#d1fae5;
      --vault-cd-text:#047857;
      --vault-cd-border:#6ee7b7;
      --vault-code-bg:#0f172a;
      --vault-track-bg:rgba(15,23,42,.1);
      --shadow-lg:0 18px 44px rgba(15,23,42,.08);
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
      transition:background .22s ease, color .22s ease;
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
        radial-gradient(680px circle at 12% 8%, rgba(99,102,241,.16), transparent 60%),
        radial-gradient(620px circle at 88% 12%, rgba(56,189,248,.13), transparent 60%),
        radial-gradient(560px circle at 52% 94%, rgba(16,185,129,.11), transparent 62%);
      filter:blur(28px);
    }
    body[data-rgb="flow"] .ambient-backdrop::before{
      animation:rgbAuroraDrift 24s ease-in-out infinite alternate;
      will-change:transform,opacity;
    }
    .ambient-backdrop::after{
      content:"";
      position:absolute;
      inset:0;
      background-image:radial-gradient(rgba(148,163,184,.16) 1px, transparent 1px);
      background-size:28px 28px;
      mask-image:radial-gradient(ellipse 85% 65% at 50% 18%, #000 28%, transparent 92%);
      -webkit-mask-image:radial-gradient(ellipse 85% 65% at 50% 18%, #000 28%, transparent 92%);
    }

    @keyframes auraShift{
      0%{background-position:0% 50%, 0% 50%}
      50%{background-position:0% 50%, 100% 50%}
      100%{background-position:0% 50%, 0% 50%}
    }
    @keyframes rgbAuroraDrift{
      0%{transform:translate3d(-1.2%,-.5%,0) scale(1.02);opacity:.78}
      50%{transform:translate3d(.8%,1%,0) scale(1.08);opacity:.98}
      100%{transform:translate3d(1.2%,-.7%,0) scale(1.04);opacity:.86}
    }
    @keyframes beamRun{
      0%{background-position:0% 50%}
      100%{background-position:220% 50%}
    }
    @keyframes pulseDot{
      0%,100%{transform:scale(1);opacity:1}
      50%{transform:scale(1.35);opacity:.62}
    }

    .studio-frame{
      position:relative;
      border-radius:18px;
      border:1px solid var(--border);
      background:var(--surface);
      backdrop-filter:blur(18px) saturate(135%);
      -webkit-backdrop-filter:blur(18px) saturate(135%);
      box-shadow:var(--shadow-lg);
    }
    body[data-rgb="flow"] .studio-frame{
      border-color:transparent;
      background-image:
        linear-gradient(180deg, var(--surface), var(--surface)),
        linear-gradient(125deg, rgba(129,140,248,.40) 0%, rgba(56,189,248,.32) 38%, rgba(52,211,153,.30) 72%, rgba(129,140,248,.36) 100%);
      background-origin:border-box;
      background-clip:padding-box, border-box;
      background-size:100% 100%, 220% 220%;
      animation:auraShift 22s ease-in-out infinite;
      box-shadow:0 18px 48px rgba(2,6,23,.34),0 0 0 1px rgba(129,140,248,.12),0 0 28px rgba(56,189,248,.08);
    }

    .shell{
      position:relative;
      z-index:1;
      width:min(1180px, calc(100% - 32px));
      margin:24px auto 64px;
      display:grid;
      gap:18px;
    }

    .topbar{
      overflow:hidden;
      padding:20px 24px 18px;
    }
    .hero-laser{
      position:absolute;
      top:0;left:0;right:0;
      height:2px;
      background:linear-gradient(90deg, var(--indigo), var(--cyan), var(--emerald), var(--cyan), var(--indigo));
      background-size:220% 100%;
      opacity:.68;
    }
    body[data-rgb="flow"] .hero-laser{
      animation:beamRun 14s linear infinite;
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
      gap:14px;
      min-width:0;
    }
    .brand-icon-wrap{
      width:48px;
      height:48px;
      border-radius:14px;
      padding:2px;
      flex:none;
      display:grid;
      place-items:center;
      background:linear-gradient(135deg, rgba(129,140,248,.82), rgba(56,189,248,.72), rgba(52,211,153,.62));
      background-size:100% 100%;
      box-shadow:0 5px 16px rgba(56,189,248,.18),0 0 18px rgba(129,140,248,.11);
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
      margin-bottom:3px;
    }
    .eyebrow-pill{
      display:inline-flex;
      align-items:center;
      gap:7px;
      padding:2px 10px;
      border-radius:999px;
      font:700 10.5px/1.4 var(--font-mono);
      letter-spacing:.065em;
      color:var(--muted);
      background:rgba(129,140,248,.1);
      border:1px solid var(--border);
    }
    .live-dot{
      width:7px;
      height:7px;
      border-radius:999px;
      background:var(--emerald);
      box-shadow:0 0 7px rgba(52,211,153,.62);
    }
    body[data-rgb="flow"] .live-dot{
      animation:pulseDot 3.2s ease-in-out infinite;
    }
    .sync-pill{
      font:500 11.5px/1.4 var(--font-mono);
      color:var(--dim);
    }
    h1{
      margin:0;
      font-size:23px;
      line-height:1.2;
      font-weight:700;
      letter-spacing:-.02em;
    }
    .admin-title-brand{color:var(--text);font-weight:750}
    .admin-title-label{color:var(--muted);font-weight:600}
    .lead-copy{
      margin:10px 0 0;
      color:var(--muted);
      font-size:13px;
    }

    .actions{
      display:flex;
      align-items:center;
      gap:7px;
      flex-wrap:wrap;
    }

    button, .btn-link{
      appearance:none;
      display:inline-flex;
      align-items:center;
      justify-content:center;
      gap:6px;
      padding:8px 13px;
      border-radius:10px;
      font:600 12.5px/1.2 var(--font-sans);
      cursor:pointer;
      text-decoration:none;
      transition:transform .15s ease, box-shadow .18s ease, border-color .18s ease, background .18s ease, opacity .15s ease;
      white-space:nowrap;
    }
    .btn-compact{padding:6px 10px;font-size:12px;border-radius:8px}
    button:active,.btn-link:active{transform:translateY(0)}
    button:disabled{opacity:.45;cursor:not-allowed;transform:none;box-shadow:none}

    .btn-primary{
      border:1px solid rgba(129,140,248,.52);
      color:#ffffff;
      background:linear-gradient(135deg, #4f46e5 0%, #0284c7 100%);
      box-shadow:0 6px 16px rgba(79,70,229,.26);
    }
    .btn-primary:hover:not(:disabled){
      transform:translateY(-1px);
      border-color:var(--cyan);
      box-shadow:0 8px 22px rgba(56,189,248,.28);
    }

    .btn-lime{
      border:1px solid rgba(217,241,108,.85);
      color:#08100a;
      background:linear-gradient(135deg, #e5fb82, #a3e635);
      font-weight:700;
      box-shadow:0 6px 18px rgba(163,230,53,.22);
    }
    .btn-lime:hover:not(:disabled){
      transform:translateY(-1px);
      box-shadow:0 10px 24px rgba(163,230,53,.32);
    }

    .btn-secondary,.btn-link{
      border:1px solid var(--border);
      color:var(--text);
      background:var(--surface-2);
    }
    .btn-secondary:hover:not(:disabled),.btn-link:hover{
      transform:translateY(-1px);
      border-color:var(--cyan);
      background:var(--surface-hover);
      text-decoration:none;
    }

    .btn-toggle{
      border:1px solid var(--border);
      color:var(--text);
      background:var(--surface-2);
    }
    .btn-toggle:hover{
      transform:translateY(-1px);
      border-color:var(--indigo);
    }
    .btn-toggle.is-on{
      border-color:rgba(52,211,153,.55);
      background:rgba(16,185,129,.14);
      color:var(--emerald);
    }
    .rgb-orb{
      width:9px;
      height:9px;
      border-radius:999px;
      border:1px solid rgba(255,255,255,.48);
      background:conic-gradient(from 0deg, var(--indigo), var(--cyan), var(--emerald), var(--indigo));
      box-shadow:0 0 8px rgba(56,189,248,.38),0 0 15px rgba(129,140,248,.20);
      flex:none;
    }
    
    body[data-rgb="flow"] .rgb-orb{animation:spinOrb 10s linear infinite}

    /* Soft spectral detail: keep text calm and confine motion to surfaces. */
    body[data-rgb="flow"] .studio-frame,
    body[data-rgb="flow"] .kpi-card {
      position: relative;
    }
    body[data-rgb="flow"] .studio-frame::before,
    body[data-rgb="flow"] .kpi-card::before {
      content: "";
      position: absolute;
      inset: -1px;
      border-radius: inherit;
      padding: 1px;
      background: linear-gradient(100deg, rgba(129,140,248,.72), rgba(56,189,248,.58), rgba(52,211,153,.52), rgba(129,140,248,.72));
      background-size: 240% 100%;
      -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      -webkit-mask-composite: xor;
      mask-composite: exclude;
      animation: rgbBorder 16s linear infinite, rgbBorderPulse 9s ease-in-out infinite;
      pointer-events: none;
      opacity: 0.42;
    }
    @keyframes rgbBorder {
      to { background-position: 240% 0; }
    }
    @keyframes rgbBorderPulse {
      0%,100% { opacity:.28; }
      50% { opacity:.55; }
    }
    body[data-rgb="flow"] .kpi-card::after {
      content:"";
      position:absolute;
      top:1px;
      left:-55%;
      width:38%;
      height:1px;
      border-radius:999px;
      background:linear-gradient(90deg,transparent,rgba(255,255,255,.78),rgba(56,189,248,.58),transparent);
      box-shadow:0 0 8px rgba(56,189,248,.34);
      pointer-events:none;
      opacity:0;
      animation:rgbGlint 12s cubic-bezier(.22,1,.36,1) infinite;
    }
    @keyframes rgbGlint {
      0%,18%,100% { transform:translate3d(0,0,0); opacity:0; }
      28% { opacity:.52; }
      48% { transform:translate3d(390%,0,0); opacity:0; }
    }

    body[data-rgb="flow"] .kpi-value {
      color:var(--text);
      text-shadow:0 0 18px rgba(129,140,248,.14);
    }

    body[data-rgb="flow"] .kpi-card {
      box-shadow:var(--shadow-lg),0 0 18px rgba(56,189,248,.055);
    }
    body[data-rgb="flow"] .kpi-card:hover {
      border-color:rgba(56,189,248,.46);
      box-shadow:0 14px 34px rgba(2,6,23,.34),0 0 0 1px rgba(56,189,248,.16),0 0 22px rgba(99,102,241,.12);
    }
    body[data-rgb="flow"] .studio-frame:hover {
      box-shadow:0 20px 54px rgba(2,6,23,.38),0 0 0 1px rgba(56,189,248,.12),0 0 30px rgba(56,189,248,.10);
    }

    body[data-rgb="flow"] .btn-primary,
    body[data-rgb="flow"] .btn-toggle.is-on {
      box-shadow:0 0 16px rgba(99,102,241,.28),0 0 28px rgba(34,211,238,.14);
    }
    body[data-rgb="flow"] .hero-laser {
      height: 3px;
      filter: blur(0.5px);
      box-shadow: 0 0 12px rgba(34,211,238,.6);
    }
    
    @keyframes spinOrb{to{transform:rotate(360deg)}}

    body[data-rgb="flow"][data-rgb-paused="true"] *,
    body[data-rgb="flow"][data-rgb-paused="true"] *::before,
    body[data-rgb="flow"][data-rgb-paused="true"] *::after{
      animation-play-state:paused !important;
    }

    /* Freeze costly border paints only while the full-screen slide is active. */
    html[data-admin-route-transition] :is(.shell,.ambient-backdrop),
    html[data-admin-route-transition] .shell *,
    html[data-admin-route-transition] .shell *::before,
    html[data-admin-route-transition] .shell *::after,
    html[data-admin-route-transition] .ambient-backdrop::before{animation-play-state:paused!important}
    .route-transition{
      position:fixed;
      inset:0;
      z-index:10000;
      display:none;
      place-items:center;
      overflow:hidden;
      color:#f8fafc;
      background:#070b13;
      pointer-events:auto;
      will-change:transform;
    }
    .route-transition::before{
      content:"";
      position:absolute;
      inset:-22%;
      background:radial-gradient(ellipse at 28% 38%,rgba(99,102,241,.18),transparent 48%),radial-gradient(ellipse at 72% 66%,rgba(34,211,238,.11),transparent 46%);
    }
    .route-transition__card{
      position:relative;
      width:min(360px,calc(100% - 40px));
      padding:25px 27px 23px;
      border:1px solid rgba(203,213,225,.14);
      border-radius:22px;
      background:rgba(12,17,29,.92);
      box-shadow:0 24px 80px rgba(0,0,0,.34);
    }
    .route-transition__eyebrow{margin:0 0 14px;color:#9ba8bc;font:600 10px/1.3 var(--font-mono);letter-spacing:.13em}
    .route-transition__title{margin:0;color:#f8fafc;font-size:20px;font-weight:650;letter-spacing:-.025em}
    .route-transition__detail{margin:6px 0 18px;color:#9ba8bc;font-size:13px}
    .route-transition__track{height:2px;overflow:hidden;border-radius:999px;background:rgba(148,163,184,.18)}
    .route-transition__track span{display:block;width:38%;height:100%;border-radius:inherit;background:linear-gradient(90deg,#818cf8,#38bdf8,#34d399);animation:routeProgress 1.35s cubic-bezier(.45,0,.55,1) infinite}
    @keyframes routeProgress{0%{transform:translateX(-110%)}100%{transform:translateX(370%)}}
    html[data-admin-route-transition="loading"] .route-transition,
    html[data-admin-route-transition="leaving"] .route-transition,
    html[data-admin-route-transition="revealing"] .route-transition{display:grid}
    html[data-admin-route-transition="leaving"] .route-transition{animation:adminCurtainIn .42s .10s cubic-bezier(.65,0,.25,1) both}
    html[data-admin-route-transition="revealing"] .route-transition{animation:adminCurtainOut .42s cubic-bezier(.65,0,.25,1) both;pointer-events:none}
    @keyframes adminCurtainIn{from{transform:translateX(-100%)}to{transform:translateX(0)}}
    @media (prefers-reduced-motion:no-preference){
      html[data-admin-route-transition="leaving"] .route-transition__card{
        animation:studioReturnFocus .36s .17s cubic-bezier(.18,.86,.28,1) both;
      }
      html[data-admin-route-transition="leaving"] .shell{
        transform-origin:50% 24vh;
        transition:transform .46s cubic-bezier(.4,0,.2,1);
        transform:translateX(12%) scale(.965);
      }
      html[data-admin-route-transition="leaving"] :is(.topbar,#status-bar,.kpi-card,.telemetry-strip){
        opacity:0;translate:36px 8px;
        transition:opacity .23s ease-in var(--exit-delay,0ms),translate .26s ease-in var(--exit-delay,0ms);
      }
      .kpi-card:nth-child(3){--exit-delay:30ms}
      .kpi-card:nth-child(2){--exit-delay:60ms}
      .kpi-card:first-child{--exit-delay:90ms}
      #status-bar{--exit-delay:120ms}
      .topbar{--exit-delay:150ms}
    }
    @keyframes studioReturnFocus{
      from{opacity:0;transform:translateY(-14px) scale(1.14)}
      to{opacity:1;transform:none}
    }
    @keyframes adminCurtainOut{from{transform:translateX(0)}to{transform:translateX(-100%)}}
    html[data-admin-route-transition="revealing"] .route-transition__card{animation:studioLift .3s cubic-bezier(.4,0,.2,1) both}
    @keyframes studioLift{to{transform:translateY(-14px) scale(1.055);opacity:0}}
    html[data-admin-route-transition="leaving"] .route-transition__enter{display:none}
    html[data-admin-route-transition="loading"] .route-transition__return,
    html[data-admin-route-transition="revealing"] .route-transition__return{display:none}


html[data-admin-route-transition] .route-transition__card{
  box-sizing:border-box;text-align:center;padding:32px 18px 24px;
  border:0;background:none;box-shadow:none;
}
html[data-admin-route-transition] .route-transition__card::before,html[data-admin-route-transition] .route-transition__card::after{
  content:"";display:block;border-radius:50%;pointer-events:none;
}
html[data-admin-route-transition] .route-transition__card::before{
  width:88px;height:88px;margin:0 auto 24px;
  background:conic-gradient(from 30deg,#5af5ff,#666bff 27%,#ff65cd 48%,#754aff 65%,#3fffc2 88%,#5af5ff);
  box-shadow:0 0 0 1px #ffffff24,0 0 16px #37caff45,0 0 46px #8761ff50;
}
html[data-admin-route-transition] .route-transition__card::after{
  position:absolute;top:35px;left:50%;margin-left:-41px;width:82px;height:82px;
  box-sizing:border-box;border:4px solid #0c1221;
  background:linear-gradient(160deg,#fff2,transparent 35%,transparent 74%,#0a102433),
             #0c1221 url("/chatdog-mark.png") center/cover no-repeat;
  background-clip:padding-box;
  box-shadow:inset 0 0 0 1px #ffffff80,inset 0 -3px 7px #070b1326,0 0 0 1px #ffffff36;
}
html[data-admin-route-transition] .route-transition__eyebrow{color:#96dfff;letter-spacing:.23em;margin:0 0 10px;font:600 10px/1.3 ui-monospace,monospace}
html[data-admin-route-transition] .route-transition__title{font:650 21px/1.4 system-ui,sans-serif}
html[data-admin-route-transition] .route-transition__detail{margin:7px 0 0;font:400 13px/1.5 system-ui,sans-serif;color:#b1bfd5}
html[data-admin-route-transition] .route-transition__track{display:none}
@media (prefers-reduced-motion:no-preference){
  html[data-admin-route-transition] .route-transition__card::before{animation:studioOrbit 1.8s linear var(--orbit-offset,0ms) infinite}
  html[data-admin-route-transition] body[data-rgb="static"] .route-transition__card::before{animation:none}
}
@keyframes studioOrbit{to{transform:rotate(1turn)}}
    .sync-dot{
      width:7px;
      height:7px;
      border-radius:999px;
      background:var(--dim);
      flex:none;
    }
    .btn-toggle.is-on .sync-dot{
      background:var(--emerald);
      box-shadow:0 0 8px var(--emerald);
    }

    .btn-danger-ghost{
      border:1px solid rgba(251,113,133,.32);
      color:var(--rose);
      background:rgba(225,29,72,.1);
    }
    .btn-danger-ghost:hover:not(:disabled){
      transform:translateY(-1px);
      border-color:var(--rose);
      background:rgba(225,29,72,.22);
    }

    .btn-danger-solid{
      border:1px solid rgba(251,113,133,.55);
      color:#ffffff;
      background:linear-gradient(135deg, #ef4444, #be123c);
      box-shadow:0 6px 18px rgba(225,29,72,.3);
    }
    .btn-danger-solid:hover:not(:disabled){
      transform:translateY(-1px);
      filter:brightness(1.06);
    }

    .btn-logout{
      border:1px solid rgba(251,113,133,.32);
      color:var(--rose);
      background:rgba(225,29,72,.09);
    }
    .btn-logout:hover:not(:disabled){
      transform:translateY(-1px);
      border-color:var(--rose);
      background:rgba(225,29,72,.2);
    }

    .btn-group{display:flex;gap:6px;flex-wrap:wrap;align-items:center}

    #status-bar{
      display:flex;
      align-items:center;
      gap:10px;
      min-height:40px;
      padding:9px 14px;
      border-radius:12px;
      background:var(--surface);
      border:1px solid var(--border);
      font-size:13px;
      transition:border-color .2s ease, background .2s ease;
    }
    #status-bar[data-tone="ok"]{border-color:rgba(52,211,153,.45);background:rgba(16,185,129,.1)}
    #status-bar[data-tone="error"]{border-color:rgba(251,113,133,.5);background:rgba(225,29,72,.1)}
    #status-bar[data-tone="info"]{border-color:rgba(56,189,248,.42);background:rgba(14,165,233,.1)}
    .status-indicator{width:8px;height:8px;border-radius:999px;flex:none;background:var(--dim)}
    #status-bar[data-tone="ok"] .status-indicator{background:var(--emerald);box-shadow:0 0 10px var(--emerald)}
    #status-bar[data-tone="error"] .status-indicator{background:var(--rose);box-shadow:0 0 10px var(--rose)}
    #status-bar[data-tone="info"] .status-indicator{background:var(--cyan);box-shadow:0 0 10px var(--cyan)}
    #message{margin:0;color:var(--text);font-size:13px}
    .status-link{margin-left:8px;color:var(--cyan);text-decoration:underline;font-weight:600}
    #status-bar[data-tone="idle"] #message::before{
      content:"系統待命 · 可即時審批忘記密碼申請、檢視活躍統計或安全管理 D1 帳戶";
      color:var(--dim);
    }

    .kpi-grid{
      display:grid;
      grid-template-columns:repeat(4, minmax(0, 1fr));
      gap:14px;
    }
    .kpi-card{
      width:100%;
      text-align:left;
      position:relative;
      padding:16px 18px 15px;
      border-radius:16px;
      background:var(--surface);
      border:1px solid var(--border);
      display:grid;
      gap:6px;
      overflow:hidden;
      color:inherit;
      box-shadow:var(--shadow-lg);
    }
    .kpi-card::before{
      content:"";
      position:absolute;
      top:0;left:0;right:0;
      height:2.5px;
      background:var(--kpi-accent, linear-gradient(90deg, var(--cyan), var(--indigo)));
    }
    .kpi-card:hover{
      transform:translateY(-2px);
      border-color:var(--border-strong);
    }
    .kpi-amber{--kpi-accent:linear-gradient(90deg, #f59e0b, #fb7185)}
    .kpi-cyan{--kpi-accent:linear-gradient(90deg, #38bdf8, #818cf8)}
    .kpi-violet{--kpi-accent:linear-gradient(90deg, #818cf8, #34d399)}
    .kpi-lime{--kpi-accent:linear-gradient(90deg, #a3e635, #34d399)}
    .kpi-card[data-alert="true"]{
      border-color:rgba(251,191,36,.48);
      box-shadow:0 0 28px rgba(245,158,11,.14), var(--shadow-lg);
    }
    .kpi-label{
      font-size:12.5px;
      font-weight:600;
      color:var(--muted);
      display:flex;
      align-items:center;
      justify-content:space-between;
      gap:8px;
    }
    .kpi-tag{
      font:700 10px/1 var(--font-mono);
      letter-spacing:.06em;
      padding:3px 7px;
      border-radius:6px;
      background:rgba(148,163,184,.12);
      color:var(--muted);
    }
    .kpi-value{
      font:700 28px/1.15 var(--font-mono);
      letter-spacing:-.02em;
      color:var(--text);
    }
    .kpi-sub{font-size:12px;color:var(--dim)}

    .telemetry-strip{
      display:grid;
      grid-template-columns:1.6fr 1fr 1fr 1fr;
      gap:12px;
      padding:14px 18px;
      border-radius:16px;
      background:var(--surface);
      border:1px solid var(--border);
    }
    .tele-item{display:grid;gap:4px;min-width:0}
    .tele-label{font:600 11.5px/1.2 var(--font-sans);color:var(--muted);display:flex;align-items:center;gap:6px}
    .tele-value-row{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
    .tele-val{font:700 19px/1.15 var(--font-mono);color:var(--text)}
    .tele-sub{font:500 11.5px/1.2 var(--font-mono);color:var(--dim)}
    .metric-key{display:inline-flex;align-items:center;gap:5px;font:600 12px var(--font-sans);color:var(--muted)}
    .metric-key b{color:var(--text);font-variant-numeric:tabular-nums}
    .metric-key::before{content:"";width:8px;height:8px;border-radius:50%;background:#38bdf8}
    .metric-key + .metric-key::before{background:#10b981}
    #metric-convs{font-size:24px;margin-right:4px}
    .split-bar{
      height:5px;
      border-radius:999px;
      overflow:hidden;
      display:flex;
      background:rgba(148,163,184,.16);
      margin-top:3px;
    }
    #metric-chat-bar{height:100%;background:linear-gradient(90deg, #6366f1, #38bdf8);transition:width .35s ease}
    #metric-task-bar{height:100%;background:linear-gradient(90deg, #10b981, #a3e635);transition:width .35s ease}

    #issued-code-box{
      padding:18px 22px;
      display:grid;
      gap:12px;
      border-radius:18px;
      border:1.5px solid var(--vault-border);
      background:var(--vault-bg);
      color:var(--vault-text);
      box-shadow:0 18px 46px rgba(16,185,129,.18);
    }
    #issued-code-box[hidden]{display:none}
    .vault-head{
      display:flex;
      align-items:center;
      justify-content:space-between;
      gap:10px;
      flex-wrap:wrap;
      font-size:14px;
    }
    .vault-head-left{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
    .vault-chip{
      font:700 10.5px/1 var(--font-mono);
      letter-spacing:.08em;
      padding:4px 9px;
      border-radius:999px;
      background:var(--vault-chip-bg);
      border:1px solid var(--vault-chip-border);
      color:var(--vault-chip-text);
    }
    .countdown-pill{
      font:700 12px/1 var(--font-mono);
      padding:5px 10px;
      border-radius:999px;
      background:var(--vault-cd-bg);
      border:1px solid var(--vault-cd-border);
      color:var(--vault-cd-text);
    }
    .countdown-pill[data-state="warn"]{background:rgba(245,158,11,.18);border-color:rgba(251,191,36,.5);color:var(--amber)}
    .countdown-pill[data-state="expired"]{background:rgba(225,29,72,.2);border-color:rgba(251,113,133,.5);color:var(--rose)}
    .code-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
    #issued-code-value{
      font:700 23px/1.2 var(--font-mono);
      letter-spacing:.12em;
      padding:9px 16px;
      border-radius:12px;
      background:var(--vault-code-bg);
      color:#d9f16c;
      border:1px solid rgba(217,241,108,.45);
      user-select:all;
    }
    .vault-progress-track{
      height:4px;
      border-radius:999px;
      background:var(--vault-track-bg);
      overflow:hidden;
    }
    #issued-code-progress{
      height:100%;
      width:100%;
      background:linear-gradient(90deg, #34d399, #38bdf8, #d9f16c);
      transition:width .9s linear;
    }
    #issued-code-expiry{font-size:12.5px;opacity:.85}

    .panel{padding:20px 22px;display:grid;gap:15px}
    .panel-header{
      display:flex;
      justify-content:space-between;
      align-items:flex-start;
      gap:14px;
      flex-wrap:wrap;
    }
    .section-title-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
    h2{margin:0;font-size:17.5px;font-weight:700;letter-spacing:-.01em}
    .section-desc{margin:5px 0 0;color:var(--muted);font-size:13px}

    .toolbar{
      display:flex;
      justify-content:space-between;
      align-items:center;
      gap:10px;
      flex-wrap:wrap;
    }
    .toolbar-right{
      display:flex;
      align-items:center;
      gap:8px;
      flex-wrap:wrap;
      max-width:100%;
    }
    .filter-pills{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
    .filter-pill{
      padding:6px 11px;
      border-radius:999px;
      font-size:12px;
      font-weight:600;
      color:var(--muted);
      background:var(--surface-2);
      border:1px solid var(--border);
    }
    .filter-pill:hover{color:var(--text);border-color:var(--border-strong)}
    .filter-pill.is-active{
      color:#ffffff;
      background:linear-gradient(135deg, #4f46e5, #0284c7);
      border-color:transparent;
      box-shadow:0 4px 14px rgba(56,189,248,.24);
    }

    .search-input,.sort-select{
      padding:8px 12px;
      border-radius:10px;
      border:1px solid var(--border);
      background:var(--input-bg);
      color:var(--text);
      font:500 13px/1.3 var(--font-sans);
      outline:none;
      transition:border-color .16s ease, box-shadow .16s ease;
    }
    .search-input{width:min(260px, 100%)}
    .sort-select{cursor:pointer}
    .search-input::placeholder{color:var(--dim)}
    .search-input:focus,.sort-select:focus{
      border-color:var(--cyan);
      box-shadow:0 0 0 3px rgba(56,189,248,.16);
    }

    .table-wrap{
      overflow-x:auto;
      border-radius:12px;
      border:1px solid var(--border);
      background:var(--table-bg);
    }
    table{width:100%;border-collapse:collapse;min-width:720px}
    thead th{
      text-align:left;
      padding:11px 14px;
      font:700 11px/1.2 var(--font-mono);
      letter-spacing:.06em;
      text-transform:uppercase;
      color:var(--muted);
      background:var(--table-head);
      border-bottom:1px solid var(--border);
      white-space:nowrap;
    }
    tbody td{
      padding:12px 14px;
      border-bottom:1px solid var(--border);
      font-size:13.5px;
      vertical-align:middle;
    }
    tbody tr:last-child td{border-bottom:0}
    tbody tr{transition:background .14s ease}
    tbody tr:hover{background:var(--surface-hover)}
    tbody tr.row-highlight{background:rgba(251,191,36,.05)}
    tbody tr.row-highlight:hover{background:rgba(251,191,36,.09)}

    .user-cell{display:inline-flex;align-items:center;gap:10px}
    .user-cell-btn{
      padding:3px 6px 3px 3px;
      margin:-3px 0 -3px -3px;
      border:1px solid transparent;
      border-radius:10px;
      background:transparent;
      color:inherit;
    }
    .user-cell-btn:hover{
      border-color:var(--border-strong);
      background:var(--surface-2);
    }
    .user-name-wrap{display:inline-flex;align-items:center;gap:6px}
    .online-dot{
      width:7px;
      height:7px;
      border-radius:999px;
      background:var(--emerald);
      box-shadow:0 0 8px var(--emerald);
      flex:none;
    }
    .avatar{
      width:30px;
      height:30px;
      border-radius:9px;
      display:grid;
      place-items:center;
      font:700 12.5px/1 var(--font-mono);
      flex:none;
    }
    .avatar-lg{width:46px;height:46px;border-radius:14px;font-size:18px}
    .av-lime{background:rgba(163,230,53,.18);border:1px solid rgba(163,230,53,.52);color:var(--lime)}
    .av-cyan{background:rgba(56,189,248,.18);border:1px solid rgba(56,189,248,.48);color:var(--cyan)}
    .av-violet{background:rgba(129,140,248,.2);border:1px solid rgba(129,140,248,.48);color:var(--indigo)}
    .av-emerald{background:rgba(52,211,153,.18);border:1px solid rgba(52,211,153,.48);color:var(--emerald)}
    .av-blue{background:rgba(59,130,246,.2);border:1px solid rgba(59,130,246,.48);color:#60a5fa}
    .user-name{font-weight:600;color:var(--text)}

    .badge-stack{display:flex;gap:5px;flex-wrap:wrap;align-items:center}
    .activity-cell{display:grid;gap:2px}
    .activity-main{font:600 12.5px/1.3 var(--font-mono);color:var(--text)}
    .activity-online{font:600 11.5px/1.2 var(--font-sans);color:var(--emerald)}
    .note-cell{max-width:250px;overflow-wrap:anywhere;color:var(--text)}
    .mono-cell{font-family:var(--font-mono);font-size:12px;color:var(--muted);white-space:nowrap}
    .primary-time{color:var(--text);font-weight:600;font-size:12.5px}
    .sub-muted{font-size:11px;color:var(--dim);margin-top:2px}
    .sub-time{font-size:11px;color:var(--cyan);margin-top:3px;font-weight:600}
    .sub-ok{font-size:11px;color:var(--emerald);margin-top:3px}
    .sub-warn{font-size:11px;color:var(--amber);margin-top:4px;font-weight:600}
    .muted-cell{color:var(--dim);font-size:12.5px}
    .empty-cell{text-align:center;padding:28px 16px;color:var(--dim);font-size:13.5px}

    .badge{
      display:inline-flex;
      align-items:center;
      gap:5px;
      padding:3.5px 9px;
      border-radius:999px;
      font-size:11.5px;
      font-weight:600;
      white-space:nowrap;
    }
    .badge-pending{background:rgba(245,158,11,.15);color:var(--amber);border:1px solid rgba(245,158,11,.42)}
    .badge-approved{background:rgba(56,189,248,.14);color:var(--cyan);border:1px solid rgba(56,189,248,.4)}
    .badge-done{background:rgba(16,185,129,.14);color:var(--emerald);border:1px solid rgba(16,185,129,.38)}
    .badge-danger{background:rgba(225,29,72,.14);color:var(--rose);border:1px solid rgba(225,29,72,.38)}
    .badge-lime{background:rgba(163,230,53,.15);color:var(--lime);border:1px solid rgba(163,230,53,.42)}
    .badge-cyan{background:rgba(99,102,241,.14);color:var(--indigo);border:1px solid rgba(99,102,241,.36)}
    .badge-muted{background:rgba(148,163,184,.12);color:var(--muted);border:1px solid var(--border)}

    .shortcut-footer{
      display:flex;
      align-items:center;
      justify-content:center;
      gap:14px;
      flex-wrap:wrap;
      font-size:12px;
      color:var(--dim);
      padding-top:4px;
    }
    kbd{
      font:600 11px/1 var(--font-mono);
      padding:3px 6px;
      border-radius:6px;
      border:1px solid var(--border-strong);
      background:var(--surface-2);
      color:var(--text);
    }

    dialog.studio-dialog{
      padding:0;
      border:0;
      background:transparent;
      color:var(--text);
      width:min(520px, calc(100vw - 24px));
      max-width:calc(100vw - 24px);
      overflow:visible;
    }
    dialog.studio-dialog::backdrop{
      background:rgba(2,6,18,.72);
      backdrop-filter:blur(8px);
      -webkit-backdrop-filter:blur(8px);
    }
    .dialog-card{
      position:relative;
      padding:22px 24px;
      border-radius:20px;
      background:var(--surface-solid);
      border:1px solid var(--border-strong);
      box-shadow:0 28px 80px rgba(0,0,0,.6);
      display:grid;
      gap:16px;
    }
    .dialog-tag{font:700 10.5px/1 var(--font-mono);letter-spacing:.1em;color:var(--cyan)}
    .dialog-title{margin:4px 0 0;font-size:19px;font-weight:700;line-height:1.3}
    .dialog-desc{margin:0;color:var(--muted);font-size:13.5px;line-height:1.6}
    .dialog-match{display:grid;gap:7px}
    .dialog-match label{font-size:12.5px;font-weight:600;color:var(--rose)}
    .dialog-match input{
      width:100%;
      padding:10px 12px;
      border-radius:10px;
      border:1px solid rgba(251,113,133,.45);
      background:var(--input-bg);
      color:var(--text);
      font:600 14px/1.3 var(--font-mono);
    }
    .dialog-actions{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;padding-top:4px}

    .detail-head{display:flex;align-items:center;justify-content:space-between;gap:12px}
    .detail-profile{display:flex;align-items:center;gap:12px;min-width:0}
    .detail-name{font-size:18px;font-weight:700;margin:0 0 4px}
    .detail-id-row{
      display:flex;
      align-items:center;
      justify-content:space-between;
      gap:8px;
      padding:8px 12px;
      border-radius:10px;
      background:var(--surface-2);
      border:1px solid var(--border);
      font:500 11.5px/1.2 var(--font-mono);
      color:var(--muted);
    }
    .detail-id-code{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .detail-stats{display:grid;grid-template-columns:repeat(4, minmax(0, 1fr));gap:8px}
    .detail-stat{
      padding:10px;
      border-radius:12px;
      background:var(--surface-2);
      border:1px solid var(--border);
      text-align:center;
    }
    .detail-stat b{display:block;font:700 18px/1.2 var(--font-mono);color:var(--text)}
    .detail-stat small{font-size:11px;color:var(--muted)}
    .detail-meta-grid{display:grid;gap:6px;font-size:12.5px;color:var(--muted)}
    .detail-meta-grid strong{color:var(--text);font-family:var(--font-mono);font-size:12px}
    .detail-section-label{font:700 11px/1 var(--font-mono);letter-spacing:.08em;color:var(--muted);text-transform:uppercase}
    .detail-reset-list{display:grid;gap:8px;max-height:180px;overflow-y:auto}
    .detail-reset-row{
      display:flex;
      align-items:flex-start;
      gap:10px;
      padding:8px 10px;
      border-radius:10px;
      background:var(--surface-2);
      border:1px solid var(--border);
    }
    .detail-reset-info{min-width:0;flex:1}
    .detail-reset-note{font-size:12.5px;color:var(--text);overflow-wrap:anywhere}
    .detail-reset-time{font:500 11px/1.3 var(--font-mono);color:var(--dim);margin-top:2px}
    .detail-empty{font-size:12.5px;color:var(--dim);padding:10px;border-radius:10px;background:var(--surface-2);text-align:center}

    .admin-toast{
      position:fixed;
      right:20px;
      bottom:22px;
      z-index:200;
      display:inline-flex;
      align-items:center;
      gap:9px;
      padding:10px 15px;
      border-radius:12px;
      background:var(--surface-solid);
      border:1px solid var(--border-strong);
      box-shadow:0 16px 40px rgba(0,0,0,.45);
      font:600 13px/1.3 var(--font-sans);
      color:var(--text);
      opacity:0;
      transform:translateY(10px);
      transition:opacity .18s ease, transform .2s ease;
      max-width:min(380px, calc(100vw - 32px));
    }
    .admin-toast.is-visible{opacity:1;transform:translateY(0)}
    .admin-toast[hidden]{display:none}
    .toast-dot{width:8px;height:8px;border-radius:999px;background:var(--cyan);flex:none}
    .toast-dot[data-tone="ok"]{background:var(--emerald)}
    .toast-dot[data-tone="error"]{background:var(--rose)}

    @media (max-width: 960px){
      .kpi-grid{grid-template-columns:repeat(2, minmax(0, 1fr))}
      .telemetry-strip{grid-template-columns:repeat(2, minmax(0, 1fr))}
    }
    @media (max-width: 640px){
      .shell{width:calc(100% - 20px);margin:14px auto 40px;gap:14px}
      .topbar,.panel{padding:16px}
      h1{font-size:20px}
      .kpi-grid{gap:10px}
      .kpi-card{padding:13px 14px}
      .kpi-value{font-size:23px}
      .telemetry-strip{grid-template-columns:1fr 1fr;padding:12px 14px}
      .search-input{width:100%;font-size:16px}
      .detail-stats{grid-template-columns:repeat(2, minmax(0, 1fr))}
    }
    @media (pointer: coarse){
      .search-input,.sort-select,.dialog-match input{font-size:16px}
    }
    button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible{
      outline:2px solid var(--cyan);
      outline-offset:2px;
    }
    @media (prefers-reduced-motion: reduce){
      *,*::before,*::after{animation:none !important;transition-duration:.01ms !important}
    }

    /* Prism RGB engine: spectral perimeter, atmospheric bloom, and measured light sweeps. */
    @property --rgb-angle {
      syntax: "<angle>";
      inherits: false;
      initial-value: 0deg;
    }
    @keyframes rgbPrismOrbit {
      to { --rgb-angle: 360deg; }
    }
    @keyframes rgbLaserTravel {
      from { background-position: 0% 50%; }
      to { background-position: 300% 50%; }
    }
    @keyframes rgbCardSweep {
      0%, 15%, 100% { transform: translate3d(0,0,0) skewX(-18deg); opacity: 0; }
      24% { opacity: .62; }
      48% { transform: translate3d(280%,0,0) skewX(-18deg); opacity: 0; }
    }
    @keyframes rgbAccentTravel {
      from { background-position: 0% 50%; }
      to { background-position: 220% 50%; }
    }
    @keyframes rgbMeterDrift {
      to { background-position: 200% 50%; }
    }
    @keyframes rgbPrismPulse {
      0%, 100% { opacity: .48; }
      50% { opacity: .78; }
    }

    body[data-rgb="flow"] .ambient-backdrop::before {
      inset: -12%;
      background:
        radial-gradient(42rem circle at 12% 10%, rgba(129,140,248,.24), transparent 64%),
        radial-gradient(38rem circle at 88% 15%, rgba(34,211,238,.19), transparent 66%),
        radial-gradient(35rem circle at 58% 92%, rgba(52,211,153,.15), transparent 67%),
        radial-gradient(28rem circle at 52% 48%, rgba(244,114,182,.08), transparent 70%);
      filter: blur(24px) saturate(130%);
      animation: rgbAuroraDrift 26s ease-in-out infinite alternate;
      opacity: .86;
      will-change: transform, opacity;
    }
    @keyframes rgbAuroraDrift {
      0% { transform: translate3d(-1.7%,-.8%,0) scale(1.01); opacity: .7; }
      50% { transform: translate3d(.7%,1.2%,0) scale(1.075); opacity: .96; }
      100% { transform: translate3d(1.6%,-.6%,0) scale(1.035); opacity: .78; }
    }

    body[data-rgb="flow"] .studio-frame {
      --rgb-angle: 0deg;
      isolation: isolate;
      border-color: transparent;
      background-image:
        linear-gradient(180deg, var(--surface), var(--surface)),
        conic-gradient(from var(--rgb-angle),
          rgba(129,140,248,.78), rgba(56,189,248,.72), rgba(52,211,153,.63),
          rgba(217,241,108,.48), rgba(244,114,182,.54), rgba(129,140,248,.78));
      background-origin: border-box;
      background-clip: padding-box, border-box;
      background-size: 100% 100%;
      animation: rgbPrismOrbit 32s linear infinite;
      box-shadow:
        var(--shadow-lg),
        0 0 0 1px rgba(129,140,248,.08),
        0 0 24px rgba(56,189,248,.085),
        0 0 46px rgba(129,140,248,.045);
      transition: transform .34s cubic-bezier(.22,1,.36,1), box-shadow .34s ease;
    }
    body[data-rgb="flow"] .studio-frame::before {
      content: "";
      position: absolute;
      inset: -1px;
      z-index: -1;
      border-radius: inherit;
      padding: 1.5px;
      background: conic-gradient(from var(--rgb-angle),
        transparent 0deg 245deg,
        rgba(255,255,255,.66) 266deg,
        rgba(56,189,248,.88) 279deg,
        rgba(129,140,248,.72) 292deg,
        transparent 314deg 360deg);
      -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      -webkit-mask-composite: xor;
      mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      mask-composite: exclude;
      opacity: .64;
      animation: rgbPrismOrbit 20s linear infinite, rgbPrismPulse 8s ease-in-out infinite;
      pointer-events: none;
    }
    body[data-rgb="flow"] .studio-frame:hover {
      transform: translateY(-1px);
      box-shadow:
        var(--shadow-lg),
        0 0 0 1px rgba(56,189,248,.18),
        0 0 30px rgba(56,189,248,.13),
        0 0 58px rgba(129,140,248,.08);
    }

    body[data-rgb="flow"] .telemetry-strip,
    body[data-rgb="flow"] #status-bar {
      --rgb-angle: 0deg;
      border: 1px solid transparent;
      background-image:
        linear-gradient(var(--status-fill, var(--surface)), var(--status-fill, var(--surface))),
        conic-gradient(from var(--rgb-angle),
          rgba(129,140,248,.7), rgba(56,189,248,.66), rgba(52,211,153,.55),
          rgba(244,114,182,.48), rgba(129,140,248,.7));
      background-origin: border-box;
      background-clip: padding-box, border-box;
      animation: rgbPrismOrbit 36s linear infinite;
      box-shadow: var(--shadow-lg), 0 0 24px rgba(56,189,248,.055);
    }
    body[data-rgb="flow"] #status-bar[data-tone="ok"] { --status-fill: rgba(16,185,129,.10); }
    body[data-rgb="flow"] #status-bar[data-tone="error"] { --status-fill: rgba(225,29,72,.10); }
    body[data-rgb="flow"] #status-bar[data-tone="info"] { --status-fill: rgba(14,165,233,.10); }

    body[data-rgb="flow"] .kpi-card {
      --rgb-angle: 0deg;
      isolation: isolate;
      border: 1px solid transparent;
      background-image:
        linear-gradient(var(--surface), var(--surface)),
        conic-gradient(from var(--rgb-angle),
          rgba(129,140,248,.72), rgba(56,189,248,.68), rgba(52,211,153,.56),
          rgba(217,241,108,.40), rgba(244,114,182,.46), rgba(129,140,248,.72));
      background-origin: border-box;
      background-clip: padding-box, border-box;
      animation: rgbPrismOrbit 30s linear infinite;
      box-shadow: var(--shadow-lg), 0 0 22px var(--kpi-glow, rgba(56,189,248,.08));
      transition: transform .28s cubic-bezier(.22,1,.36,1), box-shadow .32s ease;
    }
    body[data-rgb="flow"] .kpi-amber { --kpi-glow: rgba(251,191,36,.12); }
    body[data-rgb="flow"] .kpi-cyan { --kpi-glow: rgba(56,189,248,.12); }
    body[data-rgb="flow"] .kpi-violet { --kpi-glow: rgba(129,140,248,.13); }
    body[data-rgb="flow"] .kpi-lime { --kpi-glow: rgba(52,211,153,.12); }
    body[data-rgb="flow"] .kpi-card::before {
      inset: 0 0 auto;
      top: 0;
      left: 0;
      width: auto;
      height: 2px;
      z-index: 2;
      padding: 0;
      border-radius: inherit;
      background: var(--kpi-accent, linear-gradient(90deg, var(--cyan), var(--indigo)));
      background-size: 220% 100%;
      -webkit-mask: none;
      mask: none;
      opacity: .95;
      animation: rgbAccentTravel 9s linear infinite;
    }
    body[data-rgb="flow"] .kpi-card::after {
      content: "";
      position: absolute;
      inset: 0 auto 0 -76%;
      z-index: 0;
      width: 58%;
      height: 100%;
      border-radius: inherit;
      background: linear-gradient(108deg, transparent 10%, rgba(255,255,255,.015) 35%, rgba(255,255,255,.12) 50%, rgba(56,189,248,.10) 58%, transparent 82%);
      box-shadow: 0 0 22px rgba(56,189,248,.08);
      pointer-events: none;
      opacity: 0;
      animation: rgbCardSweep 13s cubic-bezier(.22,1,.36,1) infinite;
    }
    body[data-rgb="flow"] .kpi-card > * {
      position: relative;
      z-index: 1;
    }
    body[data-rgb="flow"] .kpi-card:hover {
      transform: translateY(-3px);
      box-shadow: var(--shadow-lg), 0 0 28px var(--kpi-glow, rgba(56,189,248,.12)), 0 0 44px rgba(129,140,248,.07);
    }
    body[data-rgb="flow"] .kpi-value {
      color: var(--text);
      text-shadow: 0 0 18px rgba(129,140,248,.19), 0 0 32px rgba(56,189,248,.08);
    }

    body[data-rgb="flow"] .brand-icon-wrap {
      background: conic-gradient(from var(--rgb-angle, 0deg), #818cf8, #38bdf8, #34d399, #d9f16c, #f472b6, #818cf8);
      animation: rgbPrismOrbit 14s linear infinite;
      box-shadow: 0 0 18px rgba(56,189,248,.22), 0 0 30px rgba(129,140,248,.12);
    }
    body[data-rgb="flow"] .eyebrow-pill {
      border-color: rgba(56,189,248,.28);
      box-shadow: inset 0 0 16px rgba(56,189,248,.055), 0 0 18px rgba(129,140,248,.05);
    }
    body[data-rgb="flow"] .hero-laser {
      height: 2.5px;
      background: linear-gradient(90deg, #818cf8, #38bdf8, #34d399, #f472b6, #818cf8);
      background-size: 300% 100%;
      box-shadow: 0 0 12px rgba(56,189,248,.55), 0 0 26px rgba(129,140,248,.25);
      filter: none;
      animation: rgbLaserTravel 8s linear infinite;
    }
    body[data-rgb="flow"] .hero-laser::after {
      content: "";
      position: absolute;
      inset: -3px 0;
      background: inherit;
      filter: blur(5px);
      opacity: .52;
      pointer-events: none;
    }

    body[data-rgb="flow"] .rgb-orb {
      animation: spinOrb 8s linear infinite;
      box-shadow: 0 0 10px rgba(56,189,248,.48), 0 0 20px rgba(129,140,248,.23);
    }
    body[data-rgb="flow"] .btn-primary,
    body[data-rgb="flow"] .btn-toggle.is-on {
      box-shadow: 0 0 18px rgba(99,102,241,.30), 0 0 30px rgba(34,211,238,.16);
    }
    body[data-rgb="flow"] .btn-toggle.is-on {
      border-color: rgba(56,189,248,.58);
    }
    body[data-rgb="flow"] #metric-chat-bar,
    body[data-rgb="flow"] #metric-task-bar {
      background-size: 220% 100%;
      animation: rgbMeterDrift 8s linear infinite alternate;
    }


    /* High-intensity RGB pass for the complete admin dashboard. */
    body[data-rgb="flow"] .studio-frame {
      animation-duration: 18s;
      box-shadow:
        var(--shadow-lg),
        0 0 0 1px rgba(56,189,248,.26),
        0 0 32px rgba(56,189,248,.24),
        0 0 68px rgba(129,140,248,.18),
        0 0 100px rgba(244,114,182,.12);
    }
    body[data-rgb="flow"] .studio-frame::before {
      opacity: .94;
      filter: drop-shadow(0 0 8px rgba(56,189,248,.72)) drop-shadow(0 0 18px rgba(129,140,248,.42));
      animation-duration: 14s, 5.5s;
    }
    body[data-rgb="flow"] .topbar {
      box-shadow:
        inset 0 0 22px rgba(56,189,248,.07),
        0 0 24px rgba(129,140,248,.12);
    }
    body[data-rgb="flow"] .studio-frame h1 {
      text-shadow: 0 0 18px rgba(56,189,248,.20), 0 0 32px rgba(129,140,248,.14);
    }

    body[data-rgb="flow"] .telemetry-strip,
    body[data-rgb="flow"] #status-bar {
      animation-duration: 18s;
      box-shadow:
        var(--shadow-lg),
        0 0 0 1px rgba(56,189,248,.20),
        0 0 30px rgba(56,189,248,.20),
        0 0 58px rgba(129,140,248,.14);
    }
    body[data-rgb="flow"] .telemetry-strip .tele-val {
      text-shadow: 0 0 16px rgba(56,189,248,.32), 0 0 28px rgba(129,140,248,.20);
    }

    body[data-rgb="flow"] .kpi-card {
      animation-duration: 17s;
      box-shadow:
        var(--shadow-lg),
        0 0 30px var(--kpi-glow, rgba(56,189,248,.22)),
        0 0 54px rgba(56,189,248,.13);
    }
    body[data-rgb="flow"] .kpi-amber { --kpi-glow: rgba(251,191,36,.23); }
    body[data-rgb="flow"] .kpi-cyan { --kpi-glow: rgba(56,189,248,.24); }
    body[data-rgb="flow"] .kpi-violet { --kpi-glow: rgba(129,140,248,.25); }
    body[data-rgb="flow"] .kpi-lime { --kpi-glow: rgba(52,211,153,.23); }
    body[data-rgb="flow"] .kpi-card::before {
      height: 3px;
      filter: drop-shadow(0 0 7px rgba(56,189,248,.78)) drop-shadow(0 0 14px rgba(129,140,248,.40));
      animation-duration: 5.5s;
    }
    body[data-rgb="flow"] .kpi-card::after {
      background: linear-gradient(108deg, transparent 10%, rgba(255,255,255,.025) 35%, rgba(255,255,255,.20) 50%, rgba(56,189,248,.16) 58%, transparent 82%);
      box-shadow: 0 0 30px rgba(56,189,248,.20), 0 0 50px rgba(129,140,248,.12);
      animation-duration: 10s;
    }
    body[data-rgb="flow"] .kpi-value {
      text-shadow: 0 0 22px rgba(129,140,248,.26), 0 0 36px rgba(56,189,248,.14);
    }
    body[data-rgb="flow"] .studio-frame .btn-secondary,
    body[data-rgb="flow"] .studio-frame .btn-toggle {
      border-color: rgba(129,140,248,.30);
      box-shadow: inset 0 0 12px rgba(56,189,248,.06), 0 0 16px rgba(129,140,248,.10);
    }
    body[data-rgb="flow"] .studio-frame .btn-secondary:hover,
    body[data-rgb="flow"] .studio-frame .btn-toggle:hover {
      border-color: rgba(56,189,248,.64);
      box-shadow: inset 0 0 16px rgba(56,189,248,.10), 0 0 22px rgba(56,189,248,.20), 0 0 36px rgba(129,140,248,.13);
    }

    @media (max-width: 640px) {
      body[data-rgb="flow"] .ambient-backdrop::before {
        inset: -16%;
        filter: blur(25px) saturate(118%);
      }
      body[data-rgb="flow"] .studio-frame,
      body[data-rgb="flow"] .telemetry-strip,
      body[data-rgb="flow"] #status-bar,
      body[data-rgb="flow"] .kpi-card {
        animation-duration: 38s;
      }
      body[data-rgb="flow"] .studio-frame:hover { transform: none; }
    }

  </style>
</head>
<body data-rgb="flow">
  <div class="route-transition" id="admin-route-transition" role="status" aria-live="polite">
    <section class="route-transition__card">
      <p class="route-transition__eyebrow">CHATDOG · STUDIO</p>
      <h2 class="route-transition__title"><span class="route-transition__enter">正在載入管理後台</span><span class="route-transition__return">正在返回 ChatDOG</span></h2>
      <p class="route-transition__detail"><span class="route-transition__enter">同步雲端資料，請稍候</span><span class="route-transition__return">正在切換工作空間</span></p>
      <div class="route-transition__track" aria-hidden="true"><span></span></div>
    </section>
  </div>
  <div class="ambient-backdrop" aria-hidden="true"></div>

  <main class="shell">
    <header class="topbar studio-frame">
      <div class="hero-laser" aria-hidden="true"></div>
      <div class="top-row">
        <div class="brand-lockup">
          <div class="brand-icon-wrap">
            <img class="brand-icon" src="/chatdog-mark.png" alt="ChatDOG" width="44" height="44">
          </div>
          <div class="brand-text">
            <div class="eyebrow-row">
              <span class="eyebrow-pill"><span class="live-dot" aria-hidden="true"></span>CLOUDFLARE D1 // STUDIO ADMIN</span>
              <span id="sync-meta" class="sync-pill">連線中…</span>
            </div>
            <h1><span class="admin-title-brand">ChatDOG</span> <span class="admin-title-label">管理後台</span></h1>
          </div>
        </div>

        <div class="actions">
          <button id="auto-sync-toggle" class="btn-toggle" type="button" aria-pressed="false" title="切換每 30 秒自動同步雲端資料">
            <span class="sync-dot" aria-hidden="true"></span>
            <span id="auto-sync-label">手動同步</span>
          </button>
          <button id="theme-toggle" class="btn-toggle" type="button" title="切換介面主題（自動／深色／淺色）">
            <span id="theme-toggle-label">主題：自動</span>
          </button>
          <button id="rgb-toggle" class="btn-toggle" type="button" aria-pressed="true" title="切換動態光效／靜態模式">
            <span class="rgb-orb" aria-hidden="true"></span>
            <span id="rgb-toggle-label">動態光效</span>
          </button>
          <button id="refresh" class="btn-secondary" type="button">重新整理</button>
          <a class="btn-link" href="${safeHref}">← 返回 ChatDOG</a>
          <button id="logout" style="margin-left:8px;" class="btn-logout" type="button">登出</button>
        </div>
      </div>
      <p class="lead-copy">集中管理 Cloudflare D1 雲端帳戶、活躍數據、裝置工作階段與一次性密碼重設申請；所有高風險操作均設二次確認保護。</p>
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
        <div class="kpi-label"><span>生效中重設碼</span><span class="kpi-tag">ACTIVE</span></div>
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

    <section class="telemetry-strip" aria-label="雲端即時活躍指標">
      <div class="tele-item">
        <span class="tele-label">雲端對話與任務總量</span>
        <div class="tele-value-row">
          <span id="metric-convs" class="tele-val">—</span>
          <span class="metric-key">對話 <b id="metric-chat-count">—</b></span>
          <span class="metric-key">任務 <b id="metric-task-count">—</b></span>
        </div>
        <div class="split-bar" aria-hidden="true"><span id="metric-chat-bar" style="width:0%"></span><span id="metric-task-bar" style="width:0%"></span></div>
      </div>
      <div class="tele-item">
        <span class="tele-label"><span class="online-dot" aria-hidden="true"></span>目前在線工作階段</span>
        <div class="tele-value-row">
          <span id="metric-sessions" class="tele-val">—</span>
          <span class="tele-sub">個有效裝置</span>
        </div>
      </div>
      <div class="tele-item">
        <span class="tele-label">24 小時活躍帳戶</span>
        <div class="tele-value-row">
          <span id="metric-active24" class="tele-val">—</span>
          <span class="tele-sub">戶曾互動／在線</span>
        </div>
      </div>
      <div class="tele-item">
        <span class="tele-label">近 7 日新註冊</span>
        <div class="tele-value-row">
          <span id="metric-new7d" class="tele-val">—</span>
          <span class="tele-sub">位新會員</span>
        </div>
      </div>
    </section>

    <section id="issued-code-box" hidden aria-live="polite">
      <div class="vault-head">
        <div class="vault-head-left">
          <span class="vault-chip">ONE-TIME RESET CODE</span>
          <span>已為會員 <strong id="issued-code-user"></strong> 產生一次性重設密碼碼（僅顯示一次）</span>
        </div>
        <span id="issued-code-countdown" class="countdown-pill" data-state="active">剩餘 30:00</span>
      </div>
      <div class="code-row">
        <code id="issued-code-value"></code>
        <button id="copy-code-btn" class="btn-lime" type="button">複製重設碼</button>
        <button id="copy-guide-btn" class="btn-secondary" type="button">複製會員指引</button>
        <button id="close-code-btn" class="btn-secondary" type="button">關閉提示</button>
      </div>
      <div class="vault-progress-track" aria-hidden="true"><div id="issued-code-progress"></div></div>
      <div id="issued-code-expiry"></div>
    </section>

    <section id="requests-section" class="panel studio-frame">
      <div class="panel-header">
        <div>
          <div class="section-title-row">
            <h2>忘記密碼申請</h2>
            <span id="pending-count" class="badge badge-muted">載入中…</span>
          </div>
          <p class="section-desc">核實會員身份後按「批核並發碼」，可直接按「複製會員指引」將步驟同重設碼私下交給對方。</p>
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
            <tr><th>用戶名</th><th>核實備註</th><th>狀態</th><th>申請時間 / 效期</th><th>操作</th></tr>
          </thead>
          <tbody id="reset-requests"></tbody>
        </table>
      </div>
    </section>

    <section id="users-section" class="panel studio-frame">
      <div class="panel-header">
        <div>
          <div class="section-title-row">
            <h2>管理帳戶</h2>
            <span id="users-count" class="badge badge-cyan">載入中…</span>
          </div>
          <p class="section-desc">點擊任何帳戶或「詳情」可檢視對話統計、強制登出全部裝置或安全刪除會員；管理員帳戶受系統保護。</p>
        </div>
        <button id="export-users-btn" class="btn-secondary" type="button">↓ 匯出 CSV</button>
      </div>

      <div class="toolbar">
        <div class="filter-pills" role="group" aria-label="帳戶類別篩選">
          <button class="filter-pill is-active" type="button" data-user-filter="all" aria-pressed="true">全部</button>
          <button class="filter-pill" type="button" data-user-filter="member" aria-pressed="false">會員</button>
          <button class="filter-pill" type="button" data-user-filter="admin" aria-pressed="false">管理員</button>
          <button class="filter-pill" type="button" data-user-filter="disabled" aria-pressed="false">已停用</button>
        </div>
        <div class="toolbar-right">
          <select id="user-sort" class="sort-select" aria-label="帳戶排序方式">
            <option value="created">排序：最新建立</option>
            <option value="active">排序：最近活躍</option>
            <option value="conversations">排序：對話數最多</option>
            <option value="name">排序：名稱 A → Z</option>
          </select>
          <input id="user-search" class="search-input" type="search" placeholder="搜尋帳戶用戶名或 ID…" aria-label="搜尋帳戶">
        </div>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>用戶名</th><th>角色與狀態</th><th>雲端活動</th><th>活躍與建立時間</th><th>操作</th></tr>
          </thead>
          <tbody id="users"></tbody>
        </table>
      </div>
    </section>

    <footer class="shortcut-footer">
      <span><kbd>/</kbd> 搜尋帳戶</span>
      <span><kbd>R</kbd> 立即同步</span>
      <span><kbd>Esc</kbd> 關閉彈窗</span>
    </footer>
  </main>

  <dialog id="user-detail-dialog" class="studio-dialog" aria-labelledby="detail-username">
    <div class="dialog-card">
      <div class="detail-head">
        <div class="detail-profile">
          <span id="detail-avatar" class="avatar avatar-lg av-cyan">?</span>
          <div>
            <h3 id="detail-username" class="detail-name">—</h3>
            <div id="detail-badges" class="badge-stack"></div>
          </div>
        </div>
        <button id="detail-close-btn" class="btn-secondary btn-compact" type="button" aria-label="關閉詳情">關閉</button>
      </div>

      <div class="detail-id-row">
        <span class="detail-id-code">ID: <span id="detail-user-id">—</span></span>
        <button id="detail-copy-id" class="btn-secondary btn-compact" type="button">複製 ID</button>
      </div>

      <div class="detail-stats">
        <div class="detail-stat"><b id="detail-stat-chats">0</b><small>對話</small></div>
        <div class="detail-stat"><b id="detail-stat-tasks">0</b><small>任務</small></div>
        <div class="detail-stat"><b id="detail-stat-sessions">0</b><small>在線裝置</small></div>
        <div class="detail-stat"><b id="detail-stat-resets">0</b><small>重設申請</small></div>
      </div>

      <div class="detail-meta-grid">
        <div>建立時間：<strong id="detail-created">—</strong></div>
        <div>最後活躍：<strong id="detail-last-active">—</strong></div>
      </div>

      <div class="detail-section-label">近期密碼重設紀錄</div>
      <div id="detail-reset-history" class="detail-reset-list"></div>

      <div id="detail-actions" class="dialog-actions"></div>
    </div>
  </dialog>

  <dialog id="admin-confirm-dialog" class="studio-dialog" aria-labelledby="confirm-title">
    <div class="dialog-card">
      <div>
        <div id="confirm-tag" class="dialog-tag">SECURITY CHECK</div>
        <h3 id="confirm-title" class="dialog-title">確認操作</h3>
      </div>
      <p id="confirm-desc" class="dialog-desc"></p>
      <div id="confirm-match-wrap" class="dialog-match" hidden>
        <label id="confirm-match-label" for="confirm-match-input"></label>
        <input id="confirm-match-input" type="text" autocomplete="off" autocapitalize="none" spellcheck="false">
      </div>
      <div class="dialog-actions">
        <button id="confirm-cancel-btn" class="btn-secondary" type="button">取消</button>
        <button id="confirm-ok-btn" class="btn-danger-solid" type="button">確認執行</button>
      </div>
    </div>
  </dialog>

  <div id="admin-toast" class="admin-toast" hidden role="status" aria-live="polite">
    <span id="admin-toast-dot" class="toast-dot" aria-hidden="true"></span>
    <span id="admin-toast-text"></span>
  </div>

  <script>${ADMIN_CLIENT_SCRIPT}</script>
</body>
</html>`;
  return htmlResponse(html);
}
