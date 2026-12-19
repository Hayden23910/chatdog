(() => {
  "use strict";
function createChatdogAdminConsole(opts) {
  const cfg = opts || {};
  const isEmbedded = Boolean(cfg.isEmbedded);
  const rootNode = cfg.root || document;
  const htmlEl = cfg.htmlEl || document.documentElement;
  const bodyEl = cfg.bodyEl || document.body;
  const byId = (id) =>
    typeof rootNode.getElementById === "function"
      ? rootNode.getElementById(id)
      : rootNode.querySelector("#" + id);
  const qAll = (sel) => Array.from(rootNode.querySelectorAll(sel));

  const userRows = byId("users");
  const resetRows = byId("reset-requests");
  const pendingBadge = byId("pending-count");
  const usersCountBadge = byId("users-count");
  const message = byId("message");
  const messageWrap = byId("status-bar");
  const syncMeta = byId("sync-meta");
  const refreshBtn = byId("refresh");
  const logoutBtn = byId("logout");
  const rgbToggleBtn = byId("rgb-toggle");
  const rgbToggleLabel = byId("rgb-toggle-label");
  const themeToggleBtn = byId("theme-toggle");
  const themeToggleLabel = byId("theme-toggle-label");
  const autoSyncBtn = byId("auto-sync-toggle");
  const autoSyncLabel = byId("auto-sync-label");

  const codeBox = byId("issued-code-box");
  const codeUser = byId("issued-code-user");
  const codeValue = byId("issued-code-value");
  const codeExpiry = byId("issued-code-expiry");
  const codeCountdown = byId("issued-code-countdown");
  const codeProgress = byId("issued-code-progress");
  const copyCodeBtn = byId("copy-code-btn");
  const copyGuideBtn = byId("copy-guide-btn");
  const closeCodeBtn = byId("close-code-btn");

  const kpiPendingCard = byId("kpi-pending-card");
  const kpiApprovedCard = byId("kpi-approved-card");
  const kpiUsersCard = byId("kpi-users-card");
  const kpiAdminsCard = byId("kpi-admins-card");
  const kpiPending = byId("kpi-pending");
  const kpiApproved = byId("kpi-approved");
  const kpiUsers = byId("kpi-users");
  const kpiUsersSub = byId("kpi-users-sub");
  const kpiAdmins = byId("kpi-admins");
  const kpiDisabledSub = byId("kpi-disabled-sub");

  const metricConvs = byId("metric-convs");
  const chatCount = byId("metric-chat-count");
  const taskCount = byId("metric-task-count");
  const metricChatBar = byId("metric-chat-bar");
  const metricTaskBar = byId("metric-task-bar");
  const metricSessions = byId("metric-sessions");
  const metricActive24 = byId("metric-active24");
  const metricNew7d = byId("metric-new7d");

  const reqSearch = byId("request-search");
  const userSearch = byId("user-search");
  const userSortSelect = byId("user-sort");
  const exportUsersBtn = byId("export-users-btn");
  const reqTabs = qAll("[data-req-filter]");
  const userTabs = qAll("[data-user-filter]");
  const reqSection = byId("requests-section");
  const usersSection = byId("users-section");
  const usersFilteredMeta = byId("users-filtered-meta");

  const healthColo = byId("health-colo");
  const healthLatency = byId("health-latency");
  const healthStorage = byId("health-storage");
  const healthExpired = byId("health-expired");
  const healthKeyShield = byId("health-key-shield");
  const healthKeyShieldChip = byId("health-key-shield-chip");
  const healthPools = byId("health-pools");
  const securityShieldBadge = byId("security-shield-badge");
  const securityShieldLevelEl = byId("security-shield-level");
  const securityDefenseModeSelect = byId("security-defense-mode");
  const securityBlockedBadge = byId("security-blocked-badge");
  const securityBlockIpInput = byId("security-block-ip-input");
  const securityBlockIpBtn = byId("security-block-ip-btn");
  const securityLockoutsEl = byId("security-lockouts");
  const securityEventsEl = byId("security-events");
  const smartQuotaBadge = byId("smart-quota-badge");
  const smartQuotaTierEl = byId("smart-quota-tier");
  const smartQuotaModeSelect = byId("smart-quota-mode");
  const housekeepingBtn = byId("housekeeping-btn");

  const selectAllUsersCb = byId("select-all-users");
  const bulkActionBar = byId("bulk-action-bar");
  const bulkCountEl = byId("bulk-count");
  const bulkRevokeBtn = byId("bulk-revoke-btn");
  const bulkDisableBtn = byId("bulk-disable-btn");
  const bulkEnableBtn = byId("bulk-enable-btn");
  const bulkClearBtn = byId("bulk-clear-btn");

  const auditLogsEl = byId("audit-logs");
  const auditCountEl = byId("audit-count");

  const confirmDialog = byId("admin-confirm-dialog");
  const confirmTag = byId("confirm-tag");
  const confirmTitle = byId("confirm-title");
  const confirmDesc = byId("confirm-desc");
  const confirmMatchWrap = byId("confirm-match-wrap");
  const confirmMatchLabel = byId("confirm-match-label");
  const confirmMatchInput = byId("confirm-match-input");
  const confirmCancelBtn = byId("confirm-cancel-btn");
  const confirmOkBtn = byId("confirm-ok-btn");

  const detailDialog = byId("user-detail-dialog");
  const detailAvatar = byId("detail-avatar");
  const detailUsername = byId("detail-username");
  const detailBadges = byId("detail-badges");
  const detailUserId = byId("detail-user-id");
  const detailCopyIdBtn = byId("detail-copy-id");
  const detailStatChats = byId("detail-stat-chats");
  const detailStatTasks = byId("detail-stat-tasks");
  const detailStatSessions = byId("detail-stat-sessions");
  const detailStatResets = byId("detail-stat-resets");
  const detailCreated = byId("detail-created");
  const detailLastActive = byId("detail-last-active");
  const detailStorage = byId("detail-storage");
  const detailQuotaSummary = byId("detail-quota-summary");
  const detailQuotaChatInput = byId("detail-quota-chat-input");
  const detailQuotaImgInput = byId("detail-quota-image-input");
  const detailQuotaSaveBtn = byId("detail-quota-save-btn");
  const detailQuotaResetBtn = byId("detail-quota-reset-btn");
  const detailHistory = byId("detail-reset-history");
  const detailActions = byId("detail-actions");
  const detailCloseBtn = byId("detail-close-btn");

  const toastEl = byId("admin-toast");
  const toastDot = byId("admin-toast-dot");
  const toastText = byId("admin-toast-text");

  const RGB_STORAGE_KEY = "chatdog_admin_rgb";
  const THEME_STORAGE_KEY = "chatdog.theme.v1";
  const AUTOSYNC_STORAGE_KEY = "chatdog_admin_autosync";
  const RESET_TTL_MS = 30 * 60 * 1000;

  let isActive = cfg.initiallyActive !== undefined ? Boolean(cfg.initiallyActive) : true;
  let isDestroyed = false;
  let hasCompletedInitialLoad = false;

  let lastIssuedCode = "";
  let lastIssuedRequestId = "";
  let lastIssuedUser = "";
  let lastIssuedExpiresAt = 0;
  let codeTimerId = 0;

  let cachedRequests = [];
  let cachedUsers = [];
  let cachedSummary = null;
  let cachedAuditLogs = [];
  let cachedHealth = null;
  let usersById = new Map();
  let usersByName = new Map();
  const selectedUserIds = new Set();
  let reqFilter = "all";
  let userFilter = "all";
  let userSort = "created";
  let overviewReqSeq = 0;
  let resetReqSeq = 0;
  let usersReqSeq = 0;
  let autoSyncEnabled = false;
  let pendingRefreshes = 0;
  let autoSyncTimerId = 0;
  let liveTickTimerId = 0;
  let reqSearchTimerId = 0;
  let userSearchTimerId = 0;
  let toastTimerId = 0;
  let toastHideTimerId = 0;
  let activeDetailUserId = "";
  let lastFocusBeforeDialog = null;
  let pendingConfirmAction = null;
  let pendingConfirmMatch = "";
  let adminRouteFailSafeTimer = 0;
  let adminRevealDelayTimer = 0;
  const ADMIN_STANDALONE_HOLD_MS = 4200;
  const adminEntryStartedAt = Date.now();

  const prefersReducedMotion = () =>
    Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  function getStandaloneTransitionVideo() {
    if (isEmbedded) return null;
    return document.querySelector("#admin-route-transition .route-transition__video");
  }

  function syncStandaloneTransitionVideo(shouldPlay, restart) {
    const vid = getStandaloneTransitionVideo();
    if (!vid) return;
    if (!shouldPlay || prefersReducedMotion()) {
      try {
        vid.pause();
      } catch {}
      return;
    }
    vid.muted = true;
    vid.playsInline = true;
    if (vid.preload === "none") {
      vid.preload = "auto";
    }
    if (restart && vid.paused && vid.readyState >= 1) {
      try {
        vid.currentTime = 0;
      } catch {}
    }
    try {
      const p = vid.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    } catch {}
  }

  function revealStudio() {
    if (prefersReducedMotion() || !Element.prototype.animate) return;
    const panels = qAll(".shell > .topbar, #status-bar, .kpi-grid > .kpi-card, .telemetry-strip");
    panels.forEach((panel, index) => {
      panel.animate(
        [
          { opacity: 0, translate: "36px 8px" },
          { opacity: 1, translate: "0 0" }
        ],
        { duration: 390, delay: 45 + index * 42, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }
      );
    });
  }

  const onPageShow = (event) => {
    if (isEmbedded) return;
    if (event.persisted) {
      if (adminRevealDelayTimer) {
        clearTimeout(adminRevealDelayTimer);
        adminRevealDelayTimer = 0;
      }
      delete htmlEl.dataset.adminRouteTransition;
      syncStandaloneTransitionVideo(false, false);
    }
  };
  if (!isEmbedded) {
    window.addEventListener("pageshow", onPageShow);
  }

  function revealStandaloneAdminNow() {
    if (htmlEl.dataset.adminRouteTransition !== "loading") return;
    if (adminRouteFailSafeTimer) {
      clearTimeout(adminRouteFailSafeTimer);
      adminRouteFailSafeTimer = 0;
    }
    if (adminRevealDelayTimer) {
      clearTimeout(adminRevealDelayTimer);
      adminRevealDelayTimer = 0;
    }
    htmlEl.dataset.adminRouteTransition = "revealing";
    setTimeout(() => {
      if (htmlEl.dataset.adminRouteTransition === "revealing") {
        delete htmlEl.dataset.adminRouteTransition;
      }
      syncStandaloneTransitionVideo(false, false);
    }, prefersReducedMotion() ? 0 : 440);
    revealStudio();
  }

  function finishAdminEntryTransition() {
    if (isEmbedded) return;
    if (htmlEl.dataset.adminRouteTransition !== "loading") return;
    if (adminRevealDelayTimer) return;
    const remaining = prefersReducedMotion()
      ? 0
      : Math.max(0, ADMIN_STANDALONE_HOLD_MS - (Date.now() - adminEntryStartedAt));
    if (remaining > 0) {
      adminRevealDelayTimer = setTimeout(revealStandaloneAdminNow, remaining);
      return;
    }
    revealStandaloneAdminNow();
  }

  if (!isEmbedded && htmlEl.dataset.adminRouteTransition === "loading") {
    syncStandaloneTransitionVideo(true, false);
    adminRouteFailSafeTimer = setTimeout(revealStandaloneAdminNow, 6800);
  }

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
    if (toastTimerId) {
      clearTimeout(toastTimerId);
      toastTimerId = 0;
    }
    if (toastHideTimerId) {
      clearTimeout(toastHideTimerId);
      toastHideTimerId = 0;
    }
    toastText.textContent = text || "";
    if (toastDot) toastDot.setAttribute("data-tone", tone || "info");
    toastEl.setAttribute("data-tone", tone || "info");
    toastEl.hidden = false;
    requestAnimationFrame(() => toastEl.classList.add("is-visible"));
    toastTimerId = setTimeout(() => {
      toastTimerId = 0;
      toastEl.classList.remove("is-visible");
      toastHideTimerId = setTimeout(() => {
        toastHideTimerId = 0;
        if (!toastEl.classList.contains("is-visible")) toastEl.hidden = true;
      }, 220);
    }, 3200);
  }

  function formatBytes(bytes) {
    const num = Math.max(0, Number(bytes) || 0);
    if (num < 1024) return num + " B";
    if (num < 1024 * 1024) return (num / 1024).toFixed(1) + " KB";
    return (num / (1024 * 1024)).toFixed(2) + " MB";
  }

  function rebuildUserLookupMaps() {
    usersById = new Map();
    usersByName = new Map();
    for (const u of cachedUsers) {
      if (u && u.id) usersById.set(u.id, u);
      if (u && u.username) usersByName.set(String(u.username).toLowerCase(), u);
    }
    for (const id of Array.from(selectedUserIds)) {
      const found = usersById.get(id);
      if (!found || found.role === "admin") selectedUserIds.delete(id);
    }
  }

  function tickLiveTimestamps() {
    if (!isActive || isDestroyed || document.hidden) return;
    const relNodes = qAll("[data-rel-ts]");
    for (const el of relNodes) {
      const ts = Number(el.getAttribute("data-rel-ts") || 0);
      if (!ts) continue;
      const prefix = el.getAttribute("data-rel-prefix") || "";
      el.textContent = prefix + formatRelative(ts);
    }
    const expNodes = qAll("[data-exp-ts]");
    for (const el of expNodes) {
      const exp = Number(el.getAttribute("data-exp-ts") || 0);
      if (!exp) continue;
      el.textContent = "剩餘 " + formatRemainingShort(exp);
    }
  }

  function stopLiveTicker() {
    if (liveTickTimerId) {
      clearInterval(liveTickTimerId);
      liveTickTimerId = 0;
    }
  }

  function syncLiveTicker() {
    stopLiveTicker();
    if (!isActive || isDestroyed) return;
    const hasActiveCodes = cachedRequests.some((r) => r.status === "approved" && Number(r.codeExpiresAt || 0) > Date.now());
    liveTickTimerId = setInterval(tickLiveTimestamps, hasActiveCodes ? 1000 : 30000);
  }

  function setStatus(text, tone, actionLinkHref, actionLinkLabel) {
    if (!message) return;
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
    syncMeta.textContent =
      "同步於 " + now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  }

  // --- Theme & Motion Aura Controls ---
  const THEME_ORDER = ["auto", "dark", "light"];
  const THEME_LABELS = { auto: "主題：自動", dark: "主題：深色", light: "主題：淺色" };
  let themePref = "auto";

  function applyTheme(nextPref, persist) {
    const safe = nextPref === "dark" || nextPref === "light" ? nextPref : "auto";
    themePref = safe;
    if (safe === "auto") {
      htmlEl.removeAttribute("data-theme");
    } else {
      htmlEl.setAttribute("data-theme", safe);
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
      if (typeof cfg.onThemeChange === "function") {
        try {
          cfg.onThemeChange(safe);
        } catch {}
      }
    }
  }

  function syncThemeFromStorage() {
    let saved = "auto";
    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      if (stored === "dark" || stored === "light" || stored === "auto") {
        saved = stored;
      }
    } catch {}
    applyTheme(saved, false);
  }
  syncThemeFromStorage();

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
    bodyEl.setAttribute("data-rgb", safeMode);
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
  htmlEl.style.setProperty("--orbit-offset", -(Date.now() % 1800) + "ms");

  if (rgbToggleBtn) {
    rgbToggleBtn.addEventListener("click", () => {
      const current = bodyEl.getAttribute("data-rgb") === "static" ? "static" : "flow";
      applyRgbMode(current === "flow" ? "static" : "flow");
    });
  }

  function syncRgbAnimationVisibility() {
    if (document.hidden || !isActive) bodyEl.setAttribute("data-rgb-paused", "true");
    else bodyEl.removeAttribute("data-rgb-paused");
  }

  const onVisibilityChange = () => {
    syncRgbAnimationVisibility();
    if (!document.hidden && isActive && autoSyncEnabled && !isAnyModalOpen()) {
      if (!pendingRefreshes) loadAll({ silent: true });
    }
  };
  document.addEventListener("visibilitychange", onVisibilityChange);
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
    if (!autoSyncEnabled || !isActive || isDestroyed) return;
    autoSyncTimerId = setInterval(() => {
      if (!isActive || isDestroyed || document.hidden || isAnyModalOpen()) return;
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
    if (autoSyncEnabled && isActive) startAutoSyncTimer();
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

  function openConfirmDialog(cfgDialog) {
    if (!confirmDialog) return;
    pendingConfirmAction = cfgDialog.onConfirm || null;
    pendingConfirmMatch = cfgDialog.requireMatch || "";
    if (confirmTag) confirmTag.textContent = cfgDialog.tag || "SECURITY CHECK";
    if (confirmTitle) confirmTitle.textContent = cfgDialog.title || "確認操作";
    if (confirmDesc) confirmDesc.textContent = cfgDialog.desc || "";
    if (confirmOkBtn) {
      confirmOkBtn.textContent = cfgDialog.confirmLabel || "確認執行";
      confirmOkBtn.className = cfgDialog.danger ? "btn-danger-solid" : "btn-primary";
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
    lastIssuedExpiresAt = Number(expiresAt) || Date.now() + RESET_TTL_MS;
    codeUser.textContent = lastIssuedUser;
    codeValue.textContent = lastIssuedCode;
    codeExpiry.textContent =
      "有效至：" + formatDate(lastIssuedExpiresAt) + "（30 分鐘內單次有效，請核實身份後私下交給會員）";
    codeBox.hidden = false;
    copyCodeBtn.textContent = "複製重設碼";
    if (copyGuideBtn) copyGuideBtn.textContent = "複製會員指引";
    tickIssuedCodeCountdown();
    stopCodeTimer();
    codeTimerId = setInterval(tickIssuedCodeCountdown, 1000);
    smoothScrollTo(codeBox, "nearest");
  }

  if (copyCodeBtn) {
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
  }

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

  if (closeCodeBtn) {
    closeCodeBtn.addEventListener("click", clearIssuedCodeBox);
  }

  // --- Shared UI Builders (100% safe DOM) ---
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
      online: cachedUsers.filter((u) => (u.activeSessions || 0) > 0).length,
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
    const activeUsers = cachedSummary
      ? cachedSummary.activeUsers
      : cachedUsers.filter((u) => u.status === "active").length;
    const adminUsers = cachedSummary
      ? cachedSummary.adminUsers
      : cachedUsers.filter((u) => u.role === "admin").length;
    const disabledUsers = cachedSummary
      ? cachedSummary.disabledUsers
      : cachedUsers.filter((u) => u.status !== "active").length;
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

    if (pendingBadge) {
      pendingBadge.textContent = pendingCount ? "待處理 " + pendingCount + " 宗" : "目前無待處理申請";
      pendingBadge.className = pendingCount ? "badge badge-pending" : "badge badge-muted";
    }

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

  if (reqSearch) {
    reqSearch.addEventListener("input", () => {
      if (reqSearchTimerId) clearTimeout(reqSearchTimerId);
      reqSearchTimerId = setTimeout(() => {
        reqSearchTimerId = 0;
        renderResetRequests();
      }, 100);
    });
  }
  if (userSearch) {
    userSearch.addEventListener("input", () => {
      if (userSearchTimerId) clearTimeout(userSearchTimerId);
      userSearchTimerId = setTimeout(() => {
        userSearchTimerId = 0;
        renderUsers();
      }, 100);
    });
  }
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
      title: disabling ? "停用帳戶「" + user.username + "」？" : "重新啟用「" + user.username + "」？",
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
        const msg = disabling ? "已停用會員「" + user.username + "」。" : "已重新啟用會員「" + user.username + "」。";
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
      desc:
        "會即時清除該會員所有雲端登入工作階段（目前在線 " +
        (user.activeSessions || 0) +
        " 個），但保留帳戶與對話紀錄，對方需重新輸入密碼登入。",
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
      desc:
        "此操作無法復原！將會從 Cloudflare D1 永久刪除該帳戶、所有 " +
        (user.conversationCount || 0) +
        " 段雲端對話／任務、登入階段及密碼重設紀錄。",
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
    const user = usersById.get(userId) || cachedUsers.find((u) => u.id === userId);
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
    if (detailStorage) {
      detailStorage.textContent = formatBytes(user.storageBytes || 0);
    }
    const uq = user.quota || { chatRemaining: 0, chatLimit: 40, imageRemaining: 0, imageLimit: 8, custom: false };
    if (detailQuotaSummary) {
      detailQuotaSummary.textContent =
        "對話 " + uq.chatRemaining + "/" + uq.chatLimit + " · DOG Bark " + uq.imageRemaining + "/" + uq.imageLimit + (uq.custom ? "（自訂）" : "");
    }
    if (detailQuotaChatInput) {
      detailQuotaChatInput.value = uq.custom ? String(uq.chatLimit) : "";
      detailQuotaChatInput.placeholder = isAdmin ? "預設 120" : "預設 40";
    }
    if (detailQuotaImgInput) {
      detailQuotaImgInput.value = uq.custom ? String(uq.imageLimit) : "";
      detailQuotaImgInput.placeholder = isAdmin ? "預設 15" : "預設 8";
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
          timeEl.textContent = formatDate(req.createdAt) + (req.resolvedBy ? " · " + req.resolvedBy : "");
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

  function restoreDialogFocus() {
    if (lastFocusBeforeDialog && typeof lastFocusBeforeDialog.focus === "function" && lastFocusBeforeDialog.isConnected) {
      try {
        lastFocusBeforeDialog.focus({ preventScroll: true });
      } catch {}
    }
    lastFocusBeforeDialog = null;
  }

  function openUserDetail(userId) {
    lastFocusBeforeDialog = (rootNode && rootNode.activeElement) || document.activeElement;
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
    detailDialog.addEventListener("close", () => {
      activeDetailUserId = "";
      restoreDialogFocus();
    });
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
  if (detailQuotaSaveBtn) {
    detailQuotaSaveBtn.addEventListener("click", async () => {
      if (!activeDetailUserId) return;
      detailQuotaSaveBtn.disabled = true;
      try {
        const rawChat = detailQuotaChatInput ? detailQuotaChatInput.value.trim() : "";
        const rawImg = detailQuotaImgInput ? detailQuotaImgInput.value.trim() : "";
        await api("/api/admin/users/" + encodeURIComponent(activeDetailUserId) + "/quota", {
          method: "POST",
          body: JSON.stringify({
            chatLimit: rawChat ? Number(rawChat) : null,
            imageLimit: rawImg ? Number(rawImg) : null
          })
        });
        showToast("已更新帳戶每日限額", "ok");
        await loadAll({ silent: true });
      } catch (err) {
        handleApiError(err);
      } finally {
        detailQuotaSaveBtn.disabled = false;
      }
    });
  }
  if (detailQuotaResetBtn) {
    detailQuotaResetBtn.addEventListener("click", async () => {
      if (!activeDetailUserId) return;
      detailQuotaResetBtn.disabled = true;
      try {
        await api("/api/admin/users/" + encodeURIComponent(activeDetailUserId) + "/reset-quota", {
          method: "POST",
          body: "{}"
        });
        showToast("已重設帳戶今日已用量", "ok");
        await loadAll({ silent: true });
      } catch (err) {
        handleApiError(err);
      } finally {
        detailQuotaResetBtn.disabled = false;
      }
    });
  }

  // --- Filtered Lists & CSV Export ---
  function getFilteredSortedUsers() {
    const q = (userSearch ? userSearch.value : "").trim().toLowerCase();
    const list = cachedUsers.filter((user) => {
      if (userFilter === "online" && (user.activeSessions || 0) <= 0) return false;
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
    } else if (userSort === "quota") {
      copy.sort((a, b) => {
        const aRem = (Number(a.quota?.chatRemaining ?? 999)) + (Number(a.quota?.imageRemaining ?? 999)) * 4;
        const bRem = (Number(b.quota?.chatRemaining ?? 999)) + (Number(b.quota?.imageRemaining ?? 999)) * 4;
        return aRem - bRem;
      });
    } else if (userSort === "storage") {
      copy.sort((a, b) => (Number(b.storageBytes) || 0) - (Number(a.storageBytes) || 0));
    } else if (userSort === "name") {
      copy.sort((a, b) =>
        String(a.username || "").localeCompare(String(b.username || ""), undefined, { sensitivity: "base" })
      );
    } else {
      copy.sort((a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));
    }
    return copy;
  }

  function syncBulkBarUI(visibleMembers) {
    const count = selectedUserIds.size;
    if (bulkActionBar) bulkActionBar.hidden = count === 0;
    if (bulkCountEl) bulkCountEl.textContent = "已選取 " + count + " 位會員";
    if (selectAllUsersCb) {
      const selectable = Array.isArray(visibleMembers)
        ? visibleMembers.filter((u) => u.role !== "admin")
        : getFilteredSortedUsers().filter((u) => u.role !== "admin");
      const allSelected = selectable.length > 0 && selectable.every((u) => selectedUserIds.has(u.id));
      const someSelected = selectable.some((u) => selectedUserIds.has(u.id));
      selectAllUsersCb.checked = allSelected;
      selectAllUsersCb.indeterminate = !allSelected && someSelected;
      selectAllUsersCb.disabled = selectable.length === 0;
    }
  }

  function promptBulkAction(action, label, desc, danger) {
    const ids = Array.from(selectedUserIds);
    if (!ids.length) return;
    openConfirmDialog({
      tag: "BULK OPERATION",
      title: label + "（共 " + ids.length + " 位會員）？",
      desc,
      confirmLabel: "確認" + label,
      danger: Boolean(danger),
      onConfirm: async () => {
        try {
          const res = await api("/api/admin/users/bulk", {
            method: "POST",
            body: JSON.stringify({ userIds: ids, action })
          });
          selectedUserIds.clear();
          const msg =
            "已完成" + label + "（影響 " + Number(res.affectedUsers || 0) + " 位會員" +
            (res.revokedSessions ? "，清除 " + res.revokedSessions + " 個階段" : "") + "）。";
          setStatus(msg, "ok");
          showToast(msg, "ok");
          await loadAll({ silent: true });
        } catch (error) {
          handleApiError(error);
        }
      }
    });
  }

  if (selectAllUsersCb) {
    selectAllUsersCb.addEventListener("change", () => {
      const selectable = getFilteredSortedUsers().filter((u) => u.role !== "admin");
      if (selectAllUsersCb.checked) {
        for (const u of selectable) selectedUserIds.add(u.id);
      } else {
        for (const u of selectable) selectedUserIds.delete(u.id);
      }
      renderUsers();
    });
  }
  if (bulkRevokeBtn) {
    bulkRevokeBtn.addEventListener("click", () =>
      promptBulkAction("revoke-sessions", "批次強制登出", "即時清除已選取會員的全部雲端登入裝置，保留帳戶及對話紀錄。", false)
    );
  }
  if (bulkDisableBtn) {
    bulkDisableBtn.addEventListener("click", () =>
      promptBulkAction("disable", "批次停用帳戶", "停用已選取會員帳戶、強制登出全部裝置，並作廢任何未使用重設碼。", true)
    );
  }
  if (bulkEnableBtn) {
    bulkEnableBtn.addEventListener("click", () =>
      promptBulkAction("enable", "批次啟用帳戶", "重新啟用已選取會員帳戶，對方可立即重新登入 ChatDOG。", false)
    );
  }
  if (bulkClearBtn) {
    bulkClearBtn.addEventListener("click", () => {
      selectedUserIds.clear();
      renderUsers();
    });
  }

  // --- System Health & Housekeeping + Audit Log Renderers ---
  function renderHealth() {
    if (!cachedHealth) return;
    if (healthColo) healthColo.textContent = String(cachedHealth.colo || "LOCAL");
    if (healthLatency) healthLatency.textContent = Number(cachedHealth.d1LatencyMs || 0) + " ms";
    if (healthStorage) healthStorage.textContent = formatBytes(cachedHealth.totalStorageBytes || 0);
    if (healthExpired) healthExpired.textContent = String(Number(cachedHealth.expiredSessions || 0)) + " 個";
    if (healthKeyShield && cachedHealth.keyShield) {
      const ks = cachedHealth.keyShield;
      const checks = [
        ks.configured,
        ks.headerOnlyTransport,
        ks.logRedaction,
        ks.antiSybilIpShield,
        ks.concurrencyShield,
        ks.turnstileActive
      ];
      const activeCount = checks.filter(Boolean).length;
      healthKeyShield.textContent = ks.configured ? activeCount + "/" + checks.length + " 啟用" : "未設定";
      healthKeyShield.style.color = ks.configured ? "var(--emerald)" : "var(--rose)";
      if (healthKeyShieldChip) {
        healthKeyShieldChip.title =
          "API Key 防護：" +
          (ks.configured ? "Secret 加密儲存" : "未設定 Secret") +
          " · Header 傳輸 · 日誌脫敏 · 同 IP 防刷 · 並發限制" +
          (ks.turnstileActive ? " · Cloudflare Turnstile 防機械人" : " · Turnstile 未啟用") +
          (ks.signupClosed ? " · 已凍結公開註冊" : "");
      }
    }
    if (healthPools && Array.isArray(cachedHealth.modelPools)) {
      const frag = document.createDocumentFragment();
      for (const pool of cachedHealth.modelPools) {
        const pill = document.createElement("span");
        pill.className = "pool-pill";
        pill.setAttribute("data-state", pool.status || "healthy");
        const dot = document.createElement("span");
        dot.className = "pool-dot";
        dot.setAttribute("aria-hidden", "true");
        const txt = document.createElement("span");
        const suffix = pool.status === "healthy" ? "正常" : "冷卻 " + (pool.retryAfterSec || 0) + "s";
        txt.textContent = String(pool.label || pool.tier) + " · " + suffix;
        pill.append(dot, txt);
        frag.append(pill);
      }
      if (cachedHealth.imageStudio) {
        const bark = cachedHealth.imageStudio;
        const used = Number(bark.dailyUsed || 0);
        const limit = Number(bark.dailyLimit || 30);
        const aiReady = Boolean(bark.aiBound);
        const barkState = !aiReady ? "degraded" : used >= limit ? "cooldown" : "healthy";
        const barkPill = document.createElement("span");
        barkPill.className = "pool-pill";
        barkPill.id = "health-pool-dog-bark";
        barkPill.setAttribute("data-state", barkState);
        barkPill.title =
          "DOG Bark（" +
          String(bark.model || "FLUX.1") +
          "）：今日全站已生成 " +
          used +
          " / " +
          limit +
          " 張（剩餘 " +
          Math.max(0, limit - used) +
          " 張）· 雲端圖庫共 " +
          Number(bark.totalStoredImages || 0) +
          " 張";
        const dot = document.createElement("span");
        dot.className = "pool-dot";
        dot.setAttribute("aria-hidden", "true");
        const txt = document.createElement("span");
        const barkSuffix = !aiReady
          ? "未綁定"
          : used >= limit
            ? "今日額滿 (" + used + "/" + limit + ")"
            : "正常 (" + used + "/" + limit + ")";
        txt.textContent = "DOG Bark · " + barkSuffix;
        barkPill.append(dot, txt);
        frag.append(barkPill);
      }
      healthPools.replaceChildren(frag);
    }
    if (smartQuotaTierEl && cachedHealth.smartQuota) {
      const sq = cachedHealth.smartQuota;
      const tierColors = {
        relaxed: "var(--emerald)",
        balanced: "var(--amber)",
        guard: "var(--rose)"
      };
      const reasonLabels = {
        ample_capacity: "全站餘裕",
        normal_traffic: "正常流量",
        upstream_pressure: "上游限流保護",
        high_global_usage: "高流量水位",
        manual_override: "手動鎖定"
      };
      const chatRatio = Number(sq.globalChatUsed || 0) + "/" + Number(sq.globalChatBudget || 400);
      smartQuotaTierEl.textContent = String(sq.tierLabel || sq.effectiveTier) + " · " + chatRatio;
      smartQuotaTierEl.style.color = tierColors[sq.effectiveTier] || "var(--text)";
      if (smartQuotaModeSelect && sq.mode) {
        smartQuotaModeSelect.value = sq.mode;
      }
      if (smartQuotaBadge) {
        smartQuotaBadge.title =
          "智能配額（" +
          (reasonLabels[sq.reason] || sq.reason || "自動") +
          "）：今日全站對話 " +
          chatRatio +
          " · DOG Bark " +
          Number(sq.globalImageUsed || 0) +
          "/" +
          Number(sq.globalImageBudget || 30) +
          " · 近 15 分鐘 429 壓力 " +
          Number(sq.recentPressures || 0) +
          " 次 · 目前標準上限 會員 " +
          Number(sq.memberChatLimit || 40) +
          " / 管理員 " +
          Number(sq.adminChatLimit || 120);
      }
    }
    if (cachedHealth.securityShield) {
      renderSecuritySoc(cachedHealth.securityShield);
    }
  }

  function renderSecuritySoc(sec) {
    if (!sec) return;
    const levelMeta = {
      normal: { label: "標準正常", color: "var(--emerald)" },
      elevated: { label: "高度戒備", color: "var(--amber)" },
      lockdown: { label: "緊急鎖定", color: "var(--rose)" }
    };
    const meta = levelMeta[sec.defenseLevel] || levelMeta.normal;
    if (securityShieldLevelEl) {
      securityShieldLevelEl.textContent = meta.label + " · 攔截 " + Number(sec.blocked24h || 0);
      securityShieldLevelEl.style.color = meta.color;
    }
    if (securityDefenseModeSelect && sec.defenseLevel) {
      securityDefenseModeSelect.value = sec.defenseLevel;
    }
    if (securityShieldBadge) {
      const layerCount = sec.layers ? Object.values(sec.layers).filter(Boolean).length : 0;
      const layerTotal = sec.layers ? Object.keys(sec.layers).length : 0;
      securityShieldBadge.title =
        "VC防禦護盾：" +
        layerCount +
        "/" +
        layerTotal +
        " 層啟用 · 24h 攔截 " +
        Number(sec.blocked24h || 0) +
        " 次（高危 " +
        Number(sec.critical24h || 0) +
        " 次）· 生效鎖定 " +
        Number(sec.activeLockoutsCount || 0) +
        " 項";
    }
    if (securityBlockedBadge) {
      securityBlockedBadge.textContent =
        "24h 攔截 " +
        Number(sec.blocked24h || 0) +
        " 次" +
        (sec.activeLockoutsCount ? " · 生效封鎖 " + Number(sec.activeLockoutsCount) : "");
      securityBlockedBadge.className = Number(sec.critical24h || 0) > 0 ? "badge badge-danger" : "badge badge-done";
    }
    if (securityLockoutsEl) {
      const lockouts = Array.isArray(sec.activeLockouts) ? sec.activeLockouts : [];
      if (!lockouts.length) {
        const empty = document.createElement("div");
        empty.className = "audit-empty";
        empty.textContent = "目前未有被封鎖嘅 IP 或防爆破鎖定帳戶。";
        securityLockoutsEl.replaceChildren(empty);
      } else {
        const frag = document.createDocumentFragment();
        for (const item of lockouts) {
          const row = document.createElement("div");
          row.className = "security-lock-row";
          const info = document.createElement("div");
          info.className = "security-lock-meta";
          const keyEl = document.createElement("div");
          keyEl.className = "security-lock-key";
          keyEl.textContent = item.lockKey + "（剩餘 " + Math.max(1, Math.ceil((item.remainingSec || 0) / 60)) + " 分鐘）";
          const reasonEl = document.createElement("div");
          reasonEl.className = "security-lock-reason";
          reasonEl.textContent = item.reason || "自動安全保護鎖定";
          info.append(keyEl, reasonEl);

          const unlockBtn = document.createElement("button");
          unlockBtn.type = "button";
          unlockBtn.className = "btn-secondary btn-compact";
          unlockBtn.textContent = "解除封鎖";
          unlockBtn.addEventListener("click", async () => {
            unlockBtn.disabled = true;
            try {
              await api("/api/admin/security/unlock", {
                method: "POST",
                body: JSON.stringify({ lockKey: item.lockKey })
              });
              showToast("已解除 " + item.lockKey, "ok");
              await loadAll({ silent: true });
            } catch (error) {
              handleApiError(error);
              unlockBtn.disabled = false;
            }
          });
          row.append(info, unlockBtn);
          frag.append(row);
        }
        securityLockoutsEl.replaceChildren(frag);
      }
    }
    if (securityEventsEl) {
      const events = Array.isArray(sec.recentEvents) ? sec.recentEvents : [];
      if (!events.length) {
        const empty = document.createElement("div");
        empty.className = "audit-empty";
        empty.textContent = "過去 7 日無安全威脅攔截紀錄，系統運作正常。";
        securityEventsEl.replaceChildren(empty);
      } else {
        const sevCls = {
          critical: "badge badge-danger",
          high: "badge badge-pending",
          medium: "badge badge-muted"
        };
        const frag = document.createDocumentFragment();
        for (const ev of events) {
          const row = document.createElement("div");
          row.className = "audit-item";
          const badge = document.createElement("span");
          badge.className = sevCls[ev.severity] || "badge badge-muted";
          badge.textContent = String(ev.eventType || "event");
          const main = document.createElement("div");
          main.className = "audit-main";
          const head = document.createElement("div");
          head.className = "audit-headline";
          head.textContent =
            (ev.ip || "unknown") + (ev.username ? " · " + ev.username : "") + (ev.path ? " → " + ev.path : "");
          const detail = document.createElement("div");
          detail.className = "audit-detail";
          detail.textContent = ev.detail || "—";
          main.append(head, detail);
          const time = document.createElement("div");
          time.className = "audit-time";
          time.textContent = formatRelative(ev.createdAt);
          time.title = formatDate(ev.createdAt);
          row.append(badge, main, time);
          frag.append(row);
        }
        securityEventsEl.replaceChildren(frag);
      }
    }
  }

  if (securityDefenseModeSelect) {
    securityDefenseModeSelect.addEventListener("change", async () => {
      const nextLevel = securityDefenseModeSelect.value || "normal";
      securityDefenseModeSelect.disabled = true;
      try {
        await api("/api/admin/security/policy", {
          method: "POST",
          body: JSON.stringify({ defenseLevel: nextLevel })
        });
        setStatus("梁狗安全防禦等級已切換為：" + nextLevel, "ok");
        showToast("已更新梁狗安全防禦模式", "ok");
        await loadAll({ silent: true });
      } catch (error) {
        handleApiError(error);
      } finally {
        securityDefenseModeSelect.disabled = false;
      }
    });
  }

  if (securityBlockIpBtn && securityBlockIpInput) {
    securityBlockIpBtn.addEventListener("click", async () => {
      const targetIp = securityBlockIpInput.value.trim();
      if (!targetIp) {
        showToast("請輸入要封鎖嘅 IP 位址", "err");
        return;
      }
      securityBlockIpBtn.disabled = true;
      try {
        await api("/api/admin/security/block-ip", {
          method: "POST",
          body: JSON.stringify({ ip: targetIp, durationMinutes: 60, reason: "管理員手動緊急封鎖" })
        });
        securityBlockIpInput.value = "";
        showToast("已封鎖 IP：" + targetIp, "ok");
        await loadAll({ silent: true });
      } catch (error) {
        handleApiError(error);
      } finally {
        securityBlockIpBtn.disabled = false;
      }
    });
  }

  if (smartQuotaModeSelect) {
    smartQuotaModeSelect.addEventListener("change", async () => {
      const nextMode = smartQuotaModeSelect.value || "auto";
      smartQuotaModeSelect.disabled = true;
      try {
        const res = await api("/api/admin/smart-quota", {
          method: "POST",
          body: JSON.stringify({ mode: nextMode })
        });
        const label = res?.smartQuota?.tierLabel || nextMode;
        setStatus("全站智能配額已切換為：" + label + (nextMode === "auto" ? "（自動調節）" : "（手動鎖定）"), "ok");
        showToast("已更新全站智能配額模式", "ok");
        await loadAll({ silent: true });
      } catch (error) {
        handleApiError(error);
      } finally {
        smartQuotaModeSelect.disabled = false;
      }
    });
  }

  if (housekeepingBtn) {
    housekeepingBtn.addEventListener("click", async () => {
      housekeepingBtn.disabled = true;
      try {
        const res = await api("/api/admin/housekeeping", { method: "POST", body: "{}" });
        const msg =
          "清理完成：移除 " +
          Number(res.prunedSessions || 0) +
          " 個過期階段、" +
          Number(res.prunedResetRecords || 0) +
          " 筆舊重設紀錄。";
        setStatus(msg, "ok");
        showToast("D1 資料庫清理完成", "ok");
        await loadAll({ silent: true });
      } catch (error) {
        handleApiError(error);
      } finally {
        housekeepingBtn.disabled = false;
      }
    });
  }

  const AUDIT_ACTION_META = {
    approve_reset: { label: "批核重設", cls: "badge badge-approved" },
    reissue_reset_code: { label: "重發重設碼", cls: "badge badge-approved" },
    issue_direct_code: { label: "直接發碼", cls: "badge badge-approved" },
    reject_reset: { label: "拒絕申請", cls: "badge badge-danger" },
    revoke_reset_code: { label: "撤銷重設碼", cls: "badge badge-danger" },
    disable_user: { label: "停用帳戶", cls: "badge badge-danger" },
    enable_user: { label: "啟用帳戶", cls: "badge badge-done" },
    revoke_sessions: { label: "強制登出", cls: "badge badge-pending" },
    delete_user: { label: "刪除帳戶", cls: "badge badge-danger" },
    bulk_revoke_sessions: { label: "批次登出", cls: "badge badge-pending" },
    bulk_disable_users: { label: "批次停用", cls: "badge badge-danger" },
    bulk_enable_users: { label: "批次啟用", cls: "badge badge-done" },
    housekeeping: { label: "資料庫清理", cls: "badge badge-lime" },
    reset_user_quota: { label: "重設用量", cls: "badge badge-cyan" },
    update_user_quota: { label: "調整限額", cls: "badge badge-lime" },
    update_smart_quota: { label: "智能配額", cls: "badge badge-cyan" },
    update_security_policy: { label: "防禦等級", cls: "badge badge-danger" },
    security_block_ip: { label: "封鎖 IP", cls: "badge badge-danger" },
    security_unlock: { label: "解除鎖定", cls: "badge badge-done" }
  };

  function renderAuditLogs() {
    if (!auditLogsEl) return;
    if (auditCountEl) {
      auditCountEl.textContent = cachedAuditLogs.length + " 筆紀錄";
    }
    if (!cachedAuditLogs.length) {
      const empty = document.createElement("div");
      empty.className = "detail-empty";
      empty.textContent = "目前暫未有管理員操作日誌；執行任何核碼、狀態調整或清理後會即時記錄。";
      auditLogsEl.replaceChildren(empty);
      return;
    }
    const frag = document.createDocumentFragment();
    for (const log of cachedAuditLogs) {
      const row = document.createElement("div");
      row.className = "audit-row";
      const meta = AUDIT_ACTION_META[log.action] || { label: log.action, cls: "badge badge-muted" };
      const badge = document.createElement("span");
      badge.className = meta.cls;
      badge.textContent = meta.label;

      const main = document.createElement("div");
      main.className = "audit-main";
      const headline = document.createElement("div");
      headline.className = "audit-headline";
      headline.textContent =
        String(log.actorUsername || "admin") + (log.targetUsername ? " → " + log.targetUsername : "");
      const detail = document.createElement("div");
      detail.className = "audit-detail";
      detail.textContent = log.detail || "—";
      main.append(headline, detail);

      const timeEl = document.createElement("div");
      timeEl.className = "audit-time";
      timeEl.setAttribute("data-rel-ts", String(log.createdAt || 0));
      timeEl.textContent = formatRelative(log.createdAt);
      timeEl.title = formatDate(log.createdAt);

      row.append(badge, main, timeEl);
      frag.append(row);
    }
    auditLogsEl.replaceChildren(frag);
  }

  function sanitizeCsvCell(val) {
    let s = String(val === null || val === undefined ? "" : val);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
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
      const header = [
        "Username",
        "User ID",
        "Role",
        "Status",
        "Conversations",
        "Chats",
        "Tasks",
        "Chat Remaining",
        "Chat Daily Limit",
        "DOG Bark Remaining",
        "DOG Bark Daily Limit",
        "Active Sessions",
        "Last Active",
        "Created At"
      ];
      const lines = [header.map(sanitizeCsvCell).join(",")];
      for (const u of list) {
        lines.push(
          [
            u.username,
            u.id,
            u.role,
            u.status,
            u.conversationCount || 0,
            u.chatCount || 0,
            u.taskCount || 0,
            u.quota ? u.quota.chatRemaining : "",
            u.quota ? u.quota.chatLimit : "",
            u.quota ? u.quota.imageRemaining : "",
            u.quota ? u.quota.imageLimit : "",
            u.activeSessions || 0,
            u.lastActiveAt ? new Date(u.lastActiveAt).toISOString() : "",
            u.createdAt ? new Date(u.createdAt).toISOString() : ""
          ]
            .map(sanitizeCsvCell)
            .join(",")
        );
      }
      const csv = "\uFEFF" + lines.join(nl);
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
    if (!resetRows) return;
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

      const matchedUser =
        usersById.get(item.userId) || usersByName.get(String(item.username || "").toLowerCase()) || null;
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
      rel.setAttribute("data-rel-ts", String(item.createdAt || 0));
      rel.textContent = formatRelative(item.createdAt);
      rel.title = formatDate(item.createdAt);
      const exact = document.createElement("div");
      exact.className = "sub-muted";
      exact.textContent = formatDate(item.createdAt);
      timeTd.append(rel, exact);
      if (item.status === "approved" && item.codeExpiresAt) {
        const sub = document.createElement("div");
        sub.className = "sub-time";
        sub.setAttribute("data-exp-ts", String(item.codeExpiresAt));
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
        actionTd.textContent = item.resolvedBy ? "由 " + item.resolvedBy + " 處理" : "已結束";
      }

      tr.append(nameTd, noteTd, statusTd, timeTd, actionTd);
      fragment.append(tr);
    }
    resetRows.replaceChildren(fragment);
  }

  function renderUsers() {
    if (!userRows) return;
    const fragment = document.createDocumentFragment();
    const filtered = getFilteredSortedUsers();

    if (usersFilteredMeta) {
      usersFilteredMeta.textContent =
        filtered.length !== cachedUsers.length
          ? "顯示 " + filtered.length + " / " + cachedUsers.length + " 戶"
          : "";
    }
    syncBulkBarUI(filtered);

    if (!filtered.length) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 7;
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

      const checkTd = document.createElement("td");
      checkTd.className = "col-check";
      if (!isAdmin) {
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.className = "user-select-cb";
        cb.checked = selectedUserIds.has(user.id);
        cb.setAttribute("aria-label", "選取會員 " + user.username);
        cb.addEventListener("change", () => {
          if (cb.checked) selectedUserIds.add(user.id);
          else selectedUserIds.delete(user.id);
          syncBulkBarUI(filtered);
        });
        checkTd.append(cb);
      }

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
      convLine.textContent =
        (user.chatCount || 0) + " 對話 · " + (user.taskCount || 0) + " 任務" +
        (user.storageBytes ? " · " + formatBytes(user.storageBytes) : "");
      const sessLine = document.createElement("div");
      sessLine.className = isOnline ? "activity-online" : "sub-muted";
      sessLine.textContent = isOnline ? user.activeSessions + " 裝置在線" : "目前離線";
      activityTd.append(convLine, sessLine);

      const quotaTd = document.createElement("td");
      quotaTd.className = "quota-cell";
      const q = user.quota || { chatRemaining: 0, chatLimit: isAdmin ? 120 : 40, imageRemaining: 0, imageLimit: isAdmin ? 15 : 8, custom: false };
      const getQuotaLevel = (rem, lim) => (rem <= 0 ? "empty" : rem <= Math.max(1, Math.floor(lim * 0.25)) ? "warn" : "ok");
      const chatQLine = document.createElement("div");
      chatQLine.className = "quota-line";
      const chatQTag = document.createElement("span");
      chatQTag.className = "quota-tag";
      chatQTag.textContent = "對話" + (q.custom ? " · 自訂" : "");
      const chatQVal = document.createElement("span");
      chatQVal.className = "quota-val";
      chatQVal.setAttribute("data-level", getQuotaLevel(q.chatRemaining, q.chatLimit));
      chatQVal.textContent = q.chatRemaining + "/" + q.chatLimit;
      chatQLine.append(chatQTag, chatQVal);

      const imgQLine = document.createElement("div");
      imgQLine.className = "quota-line";
      const imgQTag = document.createElement("span");
      imgQTag.className = "quota-tag";
      imgQTag.textContent = "DOG Bark";
      const imgQVal = document.createElement("span");
      imgQVal.className = "quota-val";
      imgQVal.setAttribute("data-level", getQuotaLevel(q.imageRemaining, q.imageLimit));
      imgQVal.textContent = q.imageRemaining + "/" + q.imageLimit;
      imgQLine.append(imgQTag, imgQVal);
      quotaTd.append(chatQLine, imgQLine);

      const timeTd = document.createElement("td");
      timeTd.className = "mono-cell";
      const lastAct = document.createElement("div");
      lastAct.className = "primary-time";
      lastAct.setAttribute("data-rel-ts", String(user.lastActiveAt || 0));
      lastAct.setAttribute("data-rel-prefix", "活躍：");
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
      tr.append(checkTd, nameTd, roleStatusTd, activityTd, quotaTd, timeTd, actionTd);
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
    if (seq !== resetReqSeq || isDestroyed) return;
    cachedRequests = data.requests || [];
    if (deferRender) return true;
    updateKpis();
    renderResetRequests();
    updateSyncTime();
  }

  async function loadUsers() {
    const seq = ++usersReqSeq;
    const data = await api("/api/admin/users");
    if (seq !== usersReqSeq || isDestroyed) return;
    cachedUsers = data.users || [];
    cachedSummary = data.summary || null;
    return true;
  }

  async function loadAll(loadOpts) {
    if (isDestroyed) return false;
    const silent = Boolean(loadOpts && loadOpts.silent);
    const seq = ++overviewReqSeq;
    pendingRefreshes++;
    if (!silent && refreshBtn) refreshBtn.disabled = true;
    try {
      let loadedUnified = false;
      try {
        const data = await api("/api/admin/overview");
        if (seq !== overviewReqSeq || isDestroyed) return false;
        cachedUsers = data.users || [];
        cachedSummary = data.summary || null;
        cachedRequests = data.requests || [];
        cachedAuditLogs = data.auditLogs || [];
        cachedHealth = data.health || null;
        rebuildUserLookupMaps();
        loadedUnified = true;
      } catch (ovErr) {
        if (!ovErr || ovErr.status !== 404) throw ovErr;
      }

      if (!loadedUnified) {
        const [requests, users] = await Promise.allSettled([loadResetRequests(true), loadUsers()]);
        if (isDestroyed) return false;
        if (users.value) rebuildUserLookupMaps();
        if (requests.status === "rejected") throw requests.reason;
        if (users.status === "rejected") throw users.reason;
      }

      updateKpis();
      renderHealth();
      renderUsers();
      renderResetRequests();
      renderAuditLogs();
      updateSyncTime();
      syncLiveTicker();
      hasCompletedInitialLoad = true;

      if (activeDetailUserId && detailDialog && detailDialog.open) {
        renderUserDetailModal(activeDetailUserId);
      }
      return true;
    } catch (err) {
      if (!isDestroyed) handleApiError(err);
      return false;
    } finally {
      pendingRefreshes--;
      if (!silent && refreshBtn) refreshBtn.disabled = false;
      finishAdminEntryTransition();
    }
  }

  if (refreshBtn) {
    refreshBtn.addEventListener("click", async () => {
      setStatus("正在同步 D1 雲端資料…", "info");
      const ok = await loadAll();
      if (ok && message && message.textContent === "正在同步 D1 雲端資料…") {
        setStatus("資料已同步更新。", "ok");
        showToast("雲端資料已同步", "ok");
      }
    });
  }

  // Use the same handoff for normal return and confirmed sign-out.
  const returnBtn = document.querySelector(".top-row .actions .btn-link") || (isEmbedded ? rootNode.querySelector(".top-row .actions .btn-link") : null);
  function leaveStudio(href, signedOut = false) {
    if (isEmbedded && typeof cfg.onReturn === "function") {
      cfg.onReturn({ href, signedOut });
      return;
    }
    if (htmlEl.dataset.adminRouteTransition === "leaving") return;
    const reduced = prefersReducedMotion();
    htmlEl.style.setProperty("--orbit-offset", -(Date.now() % 1800) + "ms");
    syncStandaloneTransitionVideo(true, true);
    htmlEl.dataset.adminRouteTransition = "leaving";
    setTimeout(() => {
      if (htmlEl.dataset.adminRouteTransition !== "leaving") return;
      if (!reduced) {
        try {
          sessionStorage.setItem("chatdog-from-admin", "1");
        } catch {}
      }
      if (signedOut) location.replace(href);
      else location.assign(href);
    }, reduced ? 0 : 560);
  }

  if (returnBtn) returnBtn.addEventListener("click", (e) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (!logoutBtn || !logoutBtn.disabled) leaveStudio(returnBtn.href);
  });

  if (logoutBtn) {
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
  }

  // Keyboard shortcuts: / to focus search, R to refresh
  const onKeydown = (ev) => {
    if (!isActive || isDestroyed || ev.metaKey || ev.ctrlKey || ev.altKey || isAnyModalOpen()) return;
    const target = (typeof ev.composedPath === "function" && ev.composedPath()[0]) || ev.target;
    const tag = (target && target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (ev.key === "/") {
      ev.preventDefault();
      if (userSearch) {
        smoothScrollTo(usersSection, "start");
        userSearch.focus();
      }
    } else if (ev.key === "r" || ev.key === "R") {
      ev.preventDefault();
      if (refreshBtn && !refreshBtn.disabled) refreshBtn.click();
    }
  };
  document.addEventListener("keydown", onKeydown);

  if (!isEmbedded && !htmlEl.dataset.adminRouteTransition) revealStudio();
  const initialLoadPromise = loadAll({ silent: isEmbedded });

  return {
    refresh(loadOpts) {
      return loadAll(loadOpts);
    },
    isLoaded() {
      return hasCompletedInitialLoad;
    },
    whenInitialLoadDone() {
      return initialLoadPromise;
    },
    revealStudio,
    setActive(nextActive) {
      isActive = Boolean(nextActive);
      if (isActive) {
        syncThemeFromStorage();
        if (logoutBtn) logoutBtn.disabled = false;
        syncRgbAnimationVisibility();
        if (autoSyncEnabled) startAutoSyncTimer();
        syncLiveTicker();
      } else {
        stopAutoSyncTimer();
        stopLiveTicker();
        closeConfirmDialog();
        if (detailDialog && detailDialog.open) {
          detailDialog.close();
          activeDetailUserId = "";
        }
        syncRgbAnimationVisibility();
      }
    },
    destroy() {
      isDestroyed = true;
      isActive = false;
      stopAutoSyncTimer();
      stopLiveTicker();
      stopCodeTimer();
      if (reqSearchTimerId) {
        clearTimeout(reqSearchTimerId);
        reqSearchTimerId = 0;
      }
      if (userSearchTimerId) {
        clearTimeout(userSearchTimerId);
        userSearchTimerId = 0;
      }
      if (toastTimerId) {
        clearTimeout(toastTimerId);
        toastTimerId = 0;
      }
      if (toastHideTimerId) {
        clearTimeout(toastHideTimerId);
        toastHideTimerId = 0;
      }
      if (adminRouteFailSafeTimer) {
        clearTimeout(adminRouteFailSafeTimer);
        adminRouteFailSafeTimer = 0;
      }
      if (adminRevealDelayTimer) {
        clearTimeout(adminRevealDelayTimer);
        adminRevealDelayTimer = 0;
      }
      document.removeEventListener("visibilitychange", onVisibilityChange);
      document.removeEventListener("keydown", onKeydown);
      if (!isEmbedded) {
        window.removeEventListener("pageshow", onPageShow);
      }
      closeConfirmDialog();
      if (detailDialog && detailDialog.open) detailDialog.close();
    }
  };
}
  // Clean background for full-screen playback or capture, before account startup.
  const landscapeName = new URLSearchParams(location.search).get("background");
  if (landscapeName === "meadow" || landscapeName === "aurora") {
    // Optional frame index for deterministic 3840x2160, 60 Hz capture.
    const index = new URLSearchParams(location.search).get("frame");
    const capture = index !== null && /^\d{1,4}$/.test(index) && Number(index) < 1920;
    const canvas = document.createElement("canvas");
    canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;background:linear-gradient(#110d31,#57497e 57%,#0b2026)";
    if (capture) {
      canvas.style.objectFit = "contain";
      document.body.style.background = "black";
    }
    document.body.replaceChildren(canvas);
    const landscape = createLandscape(canvas, document.body, () => "ultra");
    if (!landscape.ensureInit()) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    // The WebGL canvas carries a square-root encoded signal with 4x headroom
    // only while a WebGPU extended-range presentation surface is available.
    let presenter = null;
    async function enableExtendedRange() {
      if (!navigator.gpu || !matchMedia("(dynamic-range: high)").matches ||
          !globalThis.GPUCanvasContext?.prototype.getConfiguration) return;
      const adapter = await navigator.gpu.requestAdapter();
      if (!adapter) return;
      const device = await adapter.requestDevice();
      const view = document.createElement("canvas");
      const context = view.getContext("webgpu");
      if (!context) { device.destroy(); return; }
      let source, group;
      function dispose() {
        presenter = null;
        view.remove();
        source?.destroy();
        device.destroy();
      }
      try {
        context.configure({device,format:"rgba16float",toneMapping:{mode:"extended"},alphaMode:"opaque"});
        if (context.getConfiguration?.()?.toneMapping?.mode !== "extended") return dispose();
        const module = device.createShaderModule({code:`
          @group(0) @binding(0) var src: texture_2d<f32>;
          @vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
            return vec4f(f32(i & 1u)*4.-1., f32(i & 2u)*2.-1., 0., 1.);
          }
          @fragment fn fs(@builtin(position) p: vec4f) -> @location(0) vec4f {
            let c = textureLoad(src, vec2i(p.xy), 0).rgb;
            return vec4f(4.*c*c,1.);
          }`});
        const pipeline = await device.createRenderPipelineAsync({
          layout:"auto",vertex:{module,entryPoint:"vs"},
          fragment:{module,entryPoint:"fs",targets:[{format:"rgba16float"}]}
        });
        view.style.cssText = canvas.style.cssText;
        device.lost.then(() => { if (view.isConnected) { presenter=null; view.remove(); restart(); } });
        device.addEventListener("uncapturederror", () => { if (presenter) { dispose(); restart(); } });
        presenter = () => {
          try {
            if (!source || view.width !== canvas.width || view.height !== canvas.height) {
              source?.destroy();
              view.width=canvas.width;
              view.height=canvas.height;
              source=device.createTexture({size:[view.width,view.height],format:"rgba8unorm",
                usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT});
              group=device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:[{binding:0,resource:source.createView()}]});
            }
            device.queue.copyExternalImageToTexture({source:canvas},{texture:source},[view.width,view.height]);
            const encoder=device.createCommandEncoder();
            const pass=encoder.beginRenderPass({colorAttachments:[{view:context.getCurrentTexture().createView(),
              loadOp:"clear",storeOp:"store",clearValue:[0,0,0,1]}]});
            pass.setPipeline(pipeline);
            pass.setBindGroup(0,group);
            pass.draw(3);
            pass.end();
            device.queue.submit([encoder.finish()]);
            if (!view.isConnected) document.body.append(view);
          } catch { dispose(); restart(); }
        };
        restart();
      } catch { dispose(); }
    }
    if (!capture) enableExtendedRange().catch(() => {});
    let time = capture ? Number(index)/60 : 0, last = null, frame = 0;
    function paint(now) {
      const dt = last == null ? 0 : (now-last)/1000;
      last = now;
      time = (time + dt) % 32;
      landscape.render(time,landscapeName === "aurora" ? 0 : 1,0,0,0,0,0,dt,0,0.5,Boolean(presenter));
      presenter?.();
      if (!capture && !motion.matches && !document.hidden) frame = requestAnimationFrame(paint);
    }
    function restart() {
      cancelAnimationFrame(frame);
      last = null;
      if (document.hidden) return;
      landscape.resize(innerWidth,innerHeight,{immediate:true,capture});
      frame = requestAnimationFrame(paint);
    }
    document.addEventListener("visibilitychange",restart);
    window.addEventListener("resize",restart);
    motion.addEventListener("change",restart);
    canvas.addEventListener("webglcontextrestored",restart);
    restart();
    return;
  }

  window.__chatdogAppV2 = true;

  const LANGUAGE_STORAGE_KEY = "chatdog-intro-language";
  const EFFORT_STORAGE_KEY = "chatdog-thinking-effort";
  const THEME_STORAGE_KEY = "chatdog.theme.v1";
  const BG_QUALITY_STORAGE_KEY = "chatdog.bgQuality.v1";
  const WEB_SEARCH_STORAGE_KEY = "chatdog.webSearch.v1";
  const IMAGE_GEN_STORAGE_KEY = "chatdog.imageGen.v1";
  const CUSTOM_INSTR_STORAGE_KEY = "chatdog.customInstructions.v1";
  const PINS_STORAGE_KEY = "chatdog.pinnedConvs.v1";
  const TASK_CHECKS_STORAGE_KEY = "chatdog.taskChecks.v1";
  const EFFORT_LEVELS = ["low", "medium", "high"];
  const MODEL_MENU_LEVELS = ["low", "medium", "high", "image"];
  const MAX_CUSTOM_INSTR_CHARS = 1000;
  const CHAT_TIMEOUT_MS = 190000;
  const MAX_CHAT_PAYLOAD_BYTES = 60 * 1024;
  const MAX_CONTEXT_MESSAGES = 20;
  const MAX_USER_CHARS = 7000;
  const MAX_ATTACHMENTS = 5;
  const MAX_ATTACHMENT_BYTES = 4 * 1024 * 1024;
  const MAX_TOTAL_ATTACHMENT_BYTES = 8 * 1024 * 1024;
  const MAX_TEXT_ATTACHMENT_CHARS = 40000;
  const MAX_VOICE_SECONDS = 120;
  const TEXT_FILE_EXTENSIONS = new Set([
    "txt", "md", "markdown", "csv", "tsv", "json", "xml", "html", "htm", "css",
    "js", "mjs", "cjs", "ts", "tsx", "jsx", "py", "java", "c", "cpp", "cc", "h",
    "hpp", "go", "rs", "rb", "php", "sh", "bash", "zsh", "sql", "yaml", "yml",
    "toml", "ini", "env", "log", "svg"
  ]);
  const ALLOWED_AUDIO_EXTENSIONS = new Set(["mp3", "wav", "m4a", "ogg", "webm", "aac", "flac"]);
  const ALLOWED_AUDIO_MIME_TYPES = new Set([
    "audio/webm",
    "audio/mp4",
    "audio/mpeg",
    "audio/wav",
    "audio/ogg",
    "audio/aac",
    "audio/flac"
  ]);

  const q = (selector, root = document) => root.querySelector(selector);
  const qa = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  // Ensure v2 styles exist even if running inside legacy static HTML via Quick Edit
  const CHATDOG_V2_UI_CSS = "#chatdog-language-control{display:inline-flex;align-items:center;gap:7px;margin-inline:10px;white-space:nowrap;color:inherit;font-size:13px}\n  #chatdog-language-control select{font:inherit;color:inherit;background:transparent;border:1px solid var(--line);border-radius:8px;padding:6px 10px;min-width:108px;cursor:pointer;color-scheme:light dark}\n  @media(prefers-color-scheme:dark){#chatdog-language-control select{background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.22)}}\n  .account-sidebar-bottom{min-width:0;max-width:100%;overflow:hidden;padding:10px 0 0}\n  .account-profile{min-width:0;display:grid;grid-template-columns:32px minmax(0,1fr);align-items:center;column-gap:10px;row-gap:8px;padding:6px 0}\n  .account-sidebar-bottom>p{margin:6px 2px 0}\n  .account-profile-copy{min-width:0;display:grid;gap:2px}\n  .account-profile-copy b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13.5px;line-height:1.25}\n  .account-profile-copy small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px}\n  .account-profile-actions{grid-column:1 / -1;margin-left:0;display:grid;grid-template-columns:1fr 1fr;gap:6px;width:100%;flex:none}\n  .account-profile-actions .account-signout{margin-left:0;width:100%;padding:6px 8px;border-radius:8px;border:1px solid rgba(148,163,184,.18);background:rgba(255,255,255,.04);color:#cbd5e1;font:500 12px/1.2 var(--sans);text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:background .15s ease,border-color .15s ease,color .15s ease}\n  .account-profile-actions .account-signout:hover{background:rgba(129,140,248,.16);border-color:rgba(129,140,248,.38);color:#f8fafc}\n  @media(prefers-color-scheme:light){.account-profile-actions .account-signout{background:#ffffff;border-color:#d2dcd0;color:#2c3a2e}.account-profile-actions .account-signout:hover{background:#e4ece2;border-color:#9bb098;color:#18241a}}\n  .account-admin-link{display:block;margin:0 0 10px;padding:8px 10px;border:1px solid #343741;border-radius:8px;color:#d5dcff;text-decoration:none;font-size:13px;text-align:center}\n  .account-admin-link:hover{background:#1b1e25}\n  @media(prefers-color-scheme:light){.account-admin-link{border-color:#cbd4c8;color:#243c93}.account-admin-link:hover{background:#e2e8df}}\n  .account-side-brand,.account-new-chat,.account-search,.account-side-label,.account-sidebar-bottom{flex-shrink:0}\n  .account-main{grid-template-columns:minmax(0,1fr);z-index:1}\n  .account-history{flex:1 1 auto;min-height:120px;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch}\n  .account-history-row{position:relative;display:flex;align-items:center;gap:4px;width:100%;min-width:0;flex:0 0 auto;overflow:hidden}\n  .account-history .account-history-open{flex:1 1 auto;width:auto;min-width:0;padding:7px 8px;gap:6px;touch-action:manipulation}\n  .account-history .account-history-open:disabled,.account-history .account-history-delete:disabled,.account-send:disabled{opacity:.45;cursor:not-allowed}\n  .account-history .account-history-delete{flex:0 0 28px;width:28px;min-width:28px;height:28px;min-height:28px;padding:0;display:grid;place-items:center;border:0;border-radius:6px;background:transparent;color:#78808b;font-size:15px;cursor:pointer;opacity:.75;touch-action:manipulation}\n  .account-history .account-history-delete:hover{background:#2a2d36;color:#ff9e9e;opacity:1}\n  @media(prefers-color-scheme:light){.account-history .account-history-delete:hover{background:#dce3d8;color:#b42318}}\n  .account-reply pre{white-space:pre-wrap;overflow-wrap:anywhere}\n  .account-stream-cursor{display:inline-block;width:2px;height:1.05em;margin-left:3px;vertical-align:-.15em;border-radius:1px;background:currentColor;opacity:.85;animation:chatdog-cursor-blink .85s steps(1,end) infinite}\n  @keyframes chatdog-cursor-blink{0%,50%{opacity:.9}50.01%,100%{opacity:0}}\n  .account-composer-position{position:relative;left:auto;right:auto;bottom:auto;z-index:12;width:min(680px,calc(100% - 24px))}\n  .account-composer-shell{position:relative;padding:5px;border-radius:26px;background:#0e0f13;border:1px solid rgba(255,255,255,.08);box-shadow:0 16px 42px rgba(0,0,0,.52);transition:border-color .18s ease,box-shadow .18s ease}\n  .account-composer-shell:focus-within{border-color:rgba(255,255,255,.16);box-shadow:0 18px 46px rgba(0,0,0,.62),0 0 0 1px rgba(255,255,255,.05)}\n  .account-composer-shell.is-dragover{border-color:rgba(147,197,253,.7);box-shadow:0 0 0 2px rgba(96,165,250,.28),0 18px 46px rgba(0,0,0,.6)}\n  .account-composer{position:relative;border-radius:21px;background:#1a1b1f;border:1px solid rgba(255,255,255,.11);padding:13px 14px 10px;box-shadow:none;display:grid;gap:8px;transition:border-color .18s ease,background-color .18s ease}\n  .account-composer:focus-within{border-color:rgba(255,255,255,.2);box-shadow:none}\n  .account-composer .account-composer-context{display:none}\n  .account-composer textarea{min-height:28px;max-height:150px;padding:2px 4px;font:400 16px/1.5 var(--sans);color:#eef0f4;background:transparent;border:0;resize:none}\n  .account-composer textarea::placeholder{color:#8f949e;opacity:1}\n  .account-drop-hint{position:absolute;inset:0;z-index:8;border-radius:20px;background:rgba(22,25,34,.92);border:1.5px dashed rgba(147,197,253,.75);display:grid;place-items:center;font:600 14px var(--sans);color:#dbeafe;pointer-events:none;backdrop-filter:blur(4px)}\n  .account-drop-hint[hidden]{display:none}\n  .account-attachments{display:flex;align-items:center;gap:8px;overflow-x:auto;padding:2px 2px 4px;scrollbar-width:thin}\n  .account-attachments[hidden]{display:none}\n  .account-att-chip{position:relative;flex:none;display:inline-flex;align-items:center;gap:8px;max-width:210px;padding:6px 28px 6px 8px;border-radius:12px;background:#24262d;border:1px solid rgba(255,255,255,.1);color:#e5e7eb;font:500 12px/1.25 var(--sans)}\n  .account-att-chip--image{padding:0;width:58px;height:58px;overflow:hidden;border-radius:12px;background:#141519}\n  .account-att-chip--image img{width:100%;height:100%;object-fit:cover;display:block}\n  .account-att-badge{flex:none;padding:3px 6px;border-radius:6px;background:rgba(129,140,248,.18);color:#c7d2fe;font:700 10px/1 var(--mono);text-transform:uppercase}\n  .account-att-info{min-width:0;display:grid;gap:2px}\n  .account-att-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600;color:#f3f4f6}\n  .account-att-size{font:10px var(--mono);color:#9ca3af}\n  .account-att-remove{position:absolute;top:4px;right:4px;width:20px;height:20px;border-radius:50%;border:0;background:rgba(10,11,15,.78);color:#f3f4f6;font-size:13px;line-height:1;display:grid;place-items:center;cursor:pointer;transition:background .15s ease,transform .12s ease}\n  .account-att-remove:hover{background:#ef4444;color:#fff;transform:scale(1.06)}\n  .account-voice-banner{display:flex;align-items:center;gap:8px;padding:6px 10px;border-radius:12px;background:rgba(239,68,68,.12);border:1px solid rgba(248,113,113,.32);color:#fecaca;font:500 12px/1.3 var(--sans)}\n  .account-voice-banner[hidden]{display:none}\n  .account-voice-banner.is-transcribing{background:rgba(129,140,248,.14);border-color:rgba(165,180,252,.36);color:#e0e7ff}\n  .account-voice-dot{width:8px;height:8px;border-radius:50%;background:#ef4444;flex:none;animation:chatdog-voice-pulse 1.1s ease-in-out infinite}\n  .account-voice-banner.is-transcribing .account-voice-dot{background:#818cf8}\n  @keyframes chatdog-voice-pulse{0%,100%{transform:scale(.85);opacity:.6}50%{transform:scale(1.25);opacity:1}}\n  .account-voice-text{min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n  .account-voice-timer{font:600 11px var(--mono);color:#fca5a5;flex:none}\n  .account-voice-cancel{border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:inherit;border-radius:999px;padding:3px 9px;font:600 11px var(--sans);cursor:pointer;flex:none}\n  .account-voice-cancel:hover{background:rgba(255,255,255,.15)}\n  .account-composer-bottom{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:2px;min-width:0}\n  .account-composer-left,.account-composer-right{display:flex;align-items:center;gap:6px;min-width:0}\n  .account-composer-left{flex:1 1 auto}\n  .account-composer-right{flex:none}\n  .account-pop-wrap{position:static;flex:none}\n  .account-effort-wrap{min-width:0;flex:0 1 auto}\n  .account-tool-btn{width:34px;height:34px;border-radius:50%;border:0;background:transparent;color:#9da2ac;display:grid;place-items:center;cursor:pointer;flex:none;transition:background .16s ease,color .16s ease,transform .12s ease}\n  .account-tool-btn:hover:not(:disabled){background:rgba(255,255,255,.08);color:#f3f4f6}\n  .account-tool-btn:active:not(:disabled){transform:scale(.94)}\n  .account-tool-btn:disabled{opacity:.4;cursor:not-allowed}\n  .account-voice-btn[aria-pressed=\"true\"]{color:#fca5a5;background:rgba(239,68,68,.2);box-shadow:0 0 0 2px rgba(239,68,68,.28)}\n  .account-effort-trigger{display:inline-flex;align-items:center;gap:7px;max-width:100%;height:34px;padding:0 10px 0 8px;border-radius:999px;border:0;background:transparent;color:#c8ccd4;font:500 14px/1 var(--sans);cursor:pointer;transition:background .16s ease,color .16s ease}\n  .account-effort-trigger:hover:not(:disabled),.account-effort-trigger[aria-expanded=\"true\"]{background:rgba(255,255,255,.08);color:#f5f6f8}\n  .account-effort-trigger:disabled{opacity:.45;cursor:not-allowed}\n  .account-sparkle-icon{width:20px;height:20px;border-radius:50%;object-fit:cover;object-position:50% 36%;border:1.5px solid rgba(217,241,108,.75);box-shadow:0 0 0 1px rgba(0,0,0,.35);display:block;flex:none}\n  .account-chevron-icon{flex:none}\n  .account-effort-trigger-text{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:190px}\n  .account-chevron-icon{opacity:.75;transition:transform .18s ease}\n  .account-effort-trigger[aria-expanded=\"true\"] .account-chevron-icon{transform:rotate(180deg)}\n  .account-popover{position:absolute;left:0;bottom:calc(100% + 12px);z-index:30;min-width:248px;padding:6px;border-radius:16px;background:#1f2128;border:1px solid rgba(255,255,255,.12);box-shadow:0 18px 46px rgba(0,0,0,.62);display:grid;gap:3px;transform-origin:bottom left;animation:chatdog-pop-in .16s cubic-bezier(.22,1,.36,1)}\n  .account-effort-menu{left:48px}\n  .account-popover[hidden]{display:none}\n  @keyframes chatdog-pop-in{from{opacity:0;transform:translateY(6px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}\n  .account-pop-head{padding:6px 10px 4px;font:600 11px var(--mono);letter-spacing:.04em;color:#8e95a3}\n  .account-pop-foot{padding:6px 10px 4px;margin-top:2px;border-top:1px solid rgba(255,255,255,.08);font:500 11px var(--sans);color:#8a919f}\n  .account-pop-item,.account-effort-btn{width:100%;display:flex;align-items:center;gap:10px;padding:9px 10px;border:0;border-radius:11px;background:transparent;color:#e5e7eb;text-align:left;cursor:pointer;font:500 13px/1.3 var(--sans);transition:background .14s ease,color .14s ease}\n  .account-pop-item:hover:not(:disabled),.account-effort-btn:hover:not(:disabled){background:rgba(255,255,255,.08);color:#fff}\n  .account-pop-item:disabled,.account-effort-btn:disabled{opacity:.45;cursor:not-allowed}\n  .account-pop-icon{width:30px;height:30px;border-radius:9px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);display:grid;place-items:center;color:#d1d5db;flex:none}\n  .account-pop-copy,.account-effort-copy{min-width:0;flex:1;display:grid;gap:2px}\n  .account-pop-copy b,.account-effort-name{font:600 13px/1.2 var(--sans);color:#f3f4f6}\n  .account-pop-copy small,.account-effort-sub{font:400 11px/1.3 var(--sans);color:#9ca3af}\n  .account-effort-dot{width:8px;height:8px;border-radius:50%;flex:none}\n  .account-effort-btn[data-effort=\"low\"] .account-effort-dot{background:#d9f16c}\n  .account-effort-btn[data-effort=\"medium\"] .account-effort-dot{background:#c084fc}\n  .account-effort-btn[data-effort=\"high\"] .account-effort-dot{background:#fb923c}\n  .account-effort-btn[data-effort=\"image\"] .account-effort-dot{background:linear-gradient(135deg,#38bdf8,#c084fc)}\n  .account-effort-check{opacity:0;font-weight:700;color:#e4f88a;margin-left:auto;flex:none}\n  .account-effort-btn[aria-checked=\"true\"]{background:rgba(255,255,255,.09)}\n  .account-effort-btn[aria-checked=\"true\"] .account-effort-check{opacity:1}\n  .account-ai-voice-btn{width:36px;height:36px;border-radius:50%;border:0;background:#ffffff;color:#111317;display:grid;place-items:center;cursor:pointer;flex:none;box-shadow:0 4px 14px rgba(0,0,0,.35);transition:transform .14s ease,background .16s ease,color .16s ease,box-shadow .16s ease}\n  .account-ai-voice-btn:hover:not(:disabled){transform:scale(1.04);background:#f3f4f6}\n  .account-ai-voice-btn:active:not(:disabled){transform:scale(.94)}\n  .account-ai-voice-btn:disabled{opacity:.48;cursor:not-allowed;transform:none}\n  .account-ai-voice-btn[aria-pressed=\"true\"]{background:#ef4444;color:#ffffff;box-shadow:0 0 0 4px rgba(239,68,68,.28)}\n  .account-ai-voice-btn.is-transcribing{background:#818cf8;color:#ffffff}\n  .account-composer-bottom .account-send{width:36px;height:36px;border-radius:50%;border:0;background:#2a2c32;color:#a0a5b1;display:grid;place-items:center;cursor:pointer;flex:none;padding:0;transition:background .16s ease,color .16s ease,transform .14s ease,box-shadow .16s ease}\n  .account-composer-bottom .account-send.is-ready{background:#eef0f4;color:#111317;box-shadow:0 4px 14px rgba(0,0,0,.3)}\n  .account-composer-bottom .account-send.is-ready:hover{background:#ffffff;transform:scale(1.04)}\n  .account-composer-bottom .account-send.is-stopping{background:#2b2c31;color:#ef5350;opacity:1;cursor:pointer}\n  .account-composer-bottom .account-send.is-stopping:hover{background:#373840}\n  .account-stop-square{display:none;width:12px;height:12px;border-radius:3px;background:#ef5350}\n  .account-composer-bottom .account-send.is-stopping .account-send-arrow{display:none}\n  .account-composer-bottom .account-send.is-stopping .account-stop-square{display:block}\n  .account-composer-meta{display:flex;align-items:center;justify-content:center;padding:5px 8px 0;min-height:18px}\n  .account-composer-meta #account-chat-status{font:500 11px/1.3 var(--sans);color:#7c8391;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}\n  .account-user-message{display:flex;flex-direction:column;gap:8px}\n  .account-msg-attachments{display:flex;flex-wrap:wrap;gap:8px}\n  .account-msg-photo{max-width:220px;max-height:170px;border-radius:12px;object-fit:cover;border:1px solid rgba(255,255,255,.12);display:block}\n  .account-msg-file-pill{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:10px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);font:500 12px/1.2 var(--sans);color:inherit;max-width:100%}\n  .account-msg-file-pill span:not(.account-att-badge){flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:180px}\n  .account-msg-text{white-space:pre-wrap;overflow-wrap:anywhere}\n  @media(max-width:520px){.account-composer-shell{border-radius:23px;padding:4px}.account-composer{border-radius:19px;padding:11px 11px 9px}.account-composer-left,.account-composer-right{gap:4px}.account-effort-trigger{padding:0 7px 0 6px;font-size:13px;gap:5px}.account-effort-trigger-text{max-width:108px}.account-tool-btn{width:32px;height:32px}.account-ai-voice-btn,.account-composer-bottom .account-send{width:34px;height:34px}.account-popover{min-width:220px;max-width:calc(100vw - 32px);left:0}.account-effort-menu{left:0}}\n  @media(prefers-color-scheme:light){.account-sparkle-icon{border-color:#98b448;box-shadow:0 1px 3px rgba(0,0,0,.14)}.account-composer-shell{background:#ecefe8;border-color:#d8e0d4;box-shadow:0 12px 30px rgba(32,44,32,.1)}.account-composer{background:#ffffff;border-color:#d6dfd2}.account-composer:focus-within{border-color:#5e782c}.account-composer textarea{color:#1f2820}.account-composer textarea::placeholder{color:#626e62}.account-drop-hint{background:rgba(247,248,243,.94);color:#1f3a8a;border-color:#2563eb}.account-att-chip{background:#f2f5ef;border-color:#d5ded1;color:#222c23}.account-att-name{color:#1f2820}.account-att-size{color:#5b675b}.account-att-badge{background:#e3e8fc;color:#243c93}.account-tool-btn{color:#4d5b4e}.account-tool-btn:hover:not(:disabled){background:#edf2ea;color:#1d261e}.account-effort-trigger{color:#323e33}.account-effort-trigger:hover:not(:disabled),.account-effort-trigger[aria-expanded=\"true\"]{background:#edf2ea;color:#1b241c}.account-popover{background:#ffffff;border-color:#d4ddd0;box-shadow:0 16px 40px rgba(24,36,24,.15)}.account-pop-head,.account-pop-foot{color:#5c685d;border-color:#e4eae0}.account-pop-item,.account-effort-btn{color:#263228}.account-pop-item:hover:not(:disabled),.account-effort-btn:hover:not(:disabled){background:#eef3eb;color:#1a241b}.account-pop-icon{background:#f3f6f0;border-color:#dce4d8;color:#3d4b3f}.account-pop-copy b,.account-effort-name{color:#1e2920}.account-pop-copy small,.account-effort-sub{color:#5c685d}.account-effort-btn[aria-checked=\"true\"]{background:#ebf1e6}.account-effort-check{color:#35691a}.account-ai-voice-btn{background:#1c251d;color:#ffffff;box-shadow:0 4px 12px rgba(24,36,24,.2)}.account-ai-voice-btn:hover:not(:disabled){background:#2d3b2f}.account-composer-bottom .account-send{background:#e7ece4;color:#5c685d}.account-composer-bottom .account-send.is-ready{background:#1c2b22;color:#ffffff}.account-composer-bottom .account-send.is-stopping{background:#e7ece4;color:#dc2626}.account-composer-meta #account-chat-status{color:#5b675b}.account-msg-file-pill{background:rgba(0,0,0,.05);border-color:#cfd8cc}.account-voice-banner{background:#fef2f2;border-color:#fecaca;color:#991b1b}.account-voice-banner.is-transcribing{background:#eef2ff;border-color:#c7d2fe;color:#312e81}.account-voice-timer{color:#b91c1c}.account-voice-cancel{border-color:rgba(0,0,0,.18);background:rgba(0,0,0,.04)}.account-voice-cancel:hover{background:rgba(0,0,0,.08)}}\n  .account-message{font-size:12px;line-height:1.45}\n  .account-forgot-btn{display:block;margin:8px auto 0;padding:4px 8px;border:0;background:transparent;color:inherit;text-decoration:underline;cursor:pointer;font-size:12px}\n  .account-forgot-help{margin:6px 0 0;text-align:center;font-size:11px;color:#5b675b;line-height:1.5}\n  @media(pointer:coarse),(max-width:720px){\n    .composer textarea,.account-field input,.account-search input,.account-reset-form input,.account-reset-form textarea,#account-security-form input,#chatdog-language-control select{font-size:16px!important}\n  }\n  .account-retry{display:inline-block;margin-top:8px;border:1px solid #53596b;border-radius:8px;padding:6px 12px;color:inherit;background:#20232d;cursor:pointer;font-size:13px}\n  @media(prefers-color-scheme:light){.account-retry{background:#edf1ea;border-color:#c6d0c3;color:#202820}}\n  #account-security-dialog{color-scheme:light dark;width:min(92vw,440px);max-width:92vw;border:1px solid color-mix(in srgb,CanvasText 18%,transparent);border-radius:18px;padding:24px;background:Canvas;color:CanvasText;box-shadow:0 20px 70px #0005}\n  #account-security-dialog::backdrop{background:#0008}\n  #account-security-dialog h2{margin:0 0 14px;font-size:20px}\n  #account-security-form{display:grid;gap:12px}\n  #account-security-form label{display:grid;gap:6px;font:inherit;font-size:14px}\n  #account-security-form input{box-sizing:border-box;width:100%;padding:11px 12px;border:1px solid color-mix(in srgb,CanvasText 22%,transparent);border-radius:10px;background:Canvas;color:CanvasText;font:inherit}\n  #account-security-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:4px}\n  #account-security-actions button{padding:10px 14px;border-radius:10px;border:1px solid color-mix(in srgb,CanvasText 20%,transparent);background:transparent;color:inherit;font:inherit;cursor:pointer}\n  #account-security-actions button[type=\"submit\"]{background:#243c93;border-color:#243c93;color:#fff}\n  #account-security-status{min-height:1.4em;margin:0;font-size:13px;color:inherit}\n  #account-reset-dialog{color-scheme:light dark;width:min(92vw,460px);max-width:92vw;border:1px solid color-mix(in srgb,CanvasText 18%,transparent);border-radius:18px;padding:24px;background:Canvas;color:CanvasText;box-shadow:0 20px 70px #0006}\n  #account-reset-dialog::backdrop{background:#0008}\n  #account-reset-dialog h2{margin:0 0 8px;font-size:20px}\n  .account-reset-desc{margin:0 0 14px;font-size:13px;opacity:.78;line-height:1.55}\n  .account-reset-tabs{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;margin:0 0 16px;border-radius:10px;background:color-mix(in srgb,CanvasText 8%,transparent)}\n  .account-reset-tab{border:0;border-radius:8px;padding:9px 8px;background:transparent;color:inherit;font:inherit;font-size:13px;font-weight:600;cursor:pointer;opacity:.75}\n  .account-reset-tab[aria-selected=\"true\"]{background:Canvas;opacity:1;box-shadow:0 1px 4px #0002}\n  .account-reset-form{display:grid;gap:12px}\n  .account-reset-form label{display:grid;gap:6px;font:inherit;font-size:13px;font-weight:600}\n  .account-reset-form input,.account-reset-form textarea{box-sizing:border-box;width:100%;padding:10px 12px;border:1px solid color-mix(in srgb,CanvasText 22%,transparent);border-radius:10px;background:Canvas;color:CanvasText;font:inherit;font-weight:400}\n  .account-reset-form textarea{min-height:70px;resize:vertical}\n  .account-reset-code-input{font-family:var(--mono),monospace!important;letter-spacing:.08em;text-transform:uppercase}\n  .account-reset-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:4px;flex-wrap:wrap}\n  .account-reset-actions button{padding:10px 14px;border-radius:10px;border:1px solid color-mix(in srgb,CanvasText 20%,transparent);background:transparent;color:inherit;font:inherit;font-size:13px;font-weight:600;cursor:pointer}\n  .account-reset-actions button[type=\"submit\"]{background:#243c93;border-color:#243c93;color:#fff}\n  .account-reset-actions button:disabled{opacity:.55;cursor:not-allowed}\n  #account-reset-status{min-height:1.4em;margin:10px 0 0;font-size:13px;line-height:1.5;color:inherit}\n  #account-delete-dialog{color-scheme:light dark;padding:0;border:0;background:transparent;color:#f3f4f4;width:min(92vw,430px);max-width:92vw;overflow:visible;opacity:0;transform:translateY(10px) scale(.96);transition:opacity .22s cubic-bezier(.22,1,.36,1),transform .24s cubic-bezier(.22,1,.36,1)}\n  #account-delete-dialog[open].is-open{opacity:1;transform:translateY(0) scale(1)}\n  #account-delete-dialog::backdrop{background:rgba(4,6,12,.68);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);opacity:0;transition:opacity .22s ease}\n  #account-delete-dialog[open].is-open::backdrop{opacity:1}\n  .account-delete-card{position:relative;overflow:hidden;padding:24px;border-radius:22px;background:linear-gradient(165deg,#151925 0%,#0d1018 100%);border:1px solid rgba(248,113,113,.26);box-shadow:0 28px 80px rgba(0,0,0,.68),0 0 0 1px rgba(255,255,255,.05) inset;color:#f3f4f4}\n  .account-delete-card::before{content:\"\";position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent,rgba(248,113,113,.75),rgba(239,68,68,.9),transparent)}\n  .account-delete-head{display:flex;align-items:flex-start;gap:14px}\n  .account-delete-icon{width:44px;height:44px;border-radius:14px;flex:none;display:grid;place-items:center;background:rgba(239,68,68,.14);border:1px solid rgba(248,113,113,.3);color:#fca5a5}\n  .account-delete-titles{min-width:0;flex:1;padding-right:28px}\n  .account-delete-tag{font:600 10px var(--mono);letter-spacing:.1em;color:#fca5a5;text-transform:uppercase;margin:0 0 4px}\n  #account-delete-title{margin:0;font:700 19px/1.25 var(--display);letter-spacing:-.03em;color:#f7f8fa}\n  .account-delete-close{position:absolute;top:16px;right:16px;width:32px;height:32px;border-radius:50%;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.04);color:#9ca3af;font-size:18px;line-height:1;display:grid;place-items:center;cursor:pointer;transition:background .16s ease,color .16s ease,border-color .16s ease}\n  .account-delete-close:hover:not(:disabled){background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.22);color:#fff}\n  .account-delete-close:disabled{opacity:.45;cursor:not-allowed}\n  .account-delete-preview{margin:18px 0 14px;padding:14px 15px;border-radius:14px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.09);display:grid;gap:7px}\n  .account-delete-preview-top{display:flex;align-items:center;gap:8px}\n  .account-delete-mode-pill{font:600 11px var(--mono);padding:3px 9px;border-radius:999px;border:1px solid transparent}\n  .account-delete-mode-pill[data-mode=\"chat\"]{color:#a5b4fc;background:rgba(99,102,241,.16);border-color:rgba(129,140,248,.32)}\n  .account-delete-mode-pill[data-mode=\"task\"]{color:#ddd6fe;background:rgba(139,92,246,.16);border-color:rgba(167,139,250,.36)}\n  .account-delete-meta{margin-left:auto;font:11px var(--mono);color:#8f98a8}\n  .account-delete-preview-title{font:600 14px/1.45 var(--sans);color:#eef0f4;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}\n  #account-delete-desc{margin:0;font-size:13px;line-height:1.6;color:#a1a9b8}\n  #account-delete-error{min-height:0;margin:10px 0 0;font-size:12px;line-height:1.5;color:#fca5a5}\n  #account-delete-error:empty{display:none}\n  .account-delete-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:20px}\n  .account-delete-actions button{min-height:42px;padding:10px 16px;border-radius:12px;font:600 13px var(--sans);cursor:pointer;transition:transform .16s ease,background .16s ease,border-color .16s ease,box-shadow .16s ease,opacity .16s ease}\n  .account-delete-cancel{border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:#e5e7eb}\n  .account-delete-cancel:hover:not(:disabled){background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.24)}\n  .account-delete-confirm{border:1px solid rgba(248,113,113,.45);background:linear-gradient(135deg,#ef4444,#dc2626);color:#fff;box-shadow:0 8px 22px rgba(220,38,38,.32)}\n  .account-delete-confirm:hover:not(:disabled){background:linear-gradient(135deg,#f87171,#dc2626);transform:translateY(-1px);box-shadow:0 12px 26px rgba(220,38,38,.4)}\n  .account-delete-confirm:active:not(:disabled){transform:scale(.98)}\n  .account-delete-close:focus-visible,.account-delete-actions button:focus-visible{outline:2px solid #fca5a5;outline-offset:2px}\n  .account-delete-actions button:disabled{opacity:.55;cursor:not-allowed;transform:none;box-shadow:none}\n  @media(max-width:480px){.account-delete-card{padding:20px 18px;border-radius:20px}.account-delete-actions{display:grid;grid-template-columns:1fr 1fr}}\n  @media(prefers-color-scheme:light){#account-delete-dialog::backdrop{background:rgba(18,28,20,.42)}.account-delete-card{background:linear-gradient(165deg,#ffffff 0%,#f8faf6 100%);border-color:#ecd2d2;box-shadow:0 24px 64px rgba(24,34,24,.18);color:#202820}.account-delete-icon{background:#fef2f2;border-color:#fecaca;color:#dc2626}.account-delete-tag{color:#b91c1c}#account-delete-title{color:#1b241c}.account-delete-close{border-color:#dde3da;background:#f3f6f0;color:#5c675d}.account-delete-close:hover:not(:disabled){background:#e6ece2;color:#202820}.account-delete-preview{background:#f3f6f0;border-color:#dfe6db}.account-delete-mode-pill[data-mode=\"chat\"]{background:#e7ecfc;border-color:#c5d1f8;color:#2b449e}.account-delete-mode-pill[data-mode=\"task\"]{background:#ede9fe;border-color:#c4b5fd;color:#5b21b6}.account-delete-meta{color:#6c776d}.account-delete-preview-title{color:#1f2a20}#account-delete-desc{color:#566357}#account-delete-error{color:#b91c1c}.account-delete-cancel{border-color:#d3dcd0;background:#eef2ea;color:#263228}.account-delete-cancel:hover:not(:disabled){background:#e3e9de}}\n  .account-workspace{grid-template-columns:304px minmax(0,1fr);transition:grid-template-columns .3s cubic-bezier(.22,1,.36,1)}\n  .account-workspace .account-sidebar{width:304px;min-width:304px;overflow-y:auto;overflow-x:hidden;visibility:visible;opacity:1;transform:translateX(0);transition:transform .3s cubic-bezier(.22,1,.36,1),opacity .24s ease,visibility 0s linear 0s}\n  .account-workspace.sidebar-collapsed{grid-template-columns:0px minmax(0,1fr)}\n  .account-workspace.sidebar-collapsed .account-sidebar{transform:translateX(-100%);opacity:0;visibility:hidden;pointer-events:none;transition:transform .3s cubic-bezier(.22,1,.36,1),opacity .22s ease,visibility 0s linear .3s}\n  .account-icon-button{transition:transform .22s cubic-bezier(.22,1,.36,1),background-color .18s ease,border-color .18s ease,opacity .24s ease}\n  .account-icon-button:active{transform:scale(.93)}\n  .account-menu-icon i{transform-origin:center;transition:transform .3s cubic-bezier(.22,1,.36,1),opacity .2s ease}\n  .account-icon-button[aria-expanded=\"true\"] .account-menu-icon i:nth-child(1){transform:translateY(4.5px) rotate(45deg)}\n  .account-icon-button[aria-expanded=\"true\"] .account-menu-icon i:nth-child(2){opacity:0;transform:scaleX(.2)}\n  .account-icon-button[aria-expanded=\"true\"] .account-menu-icon i:nth-child(3){transform:translateY(-4.5px) rotate(-45deg)}\n  .account-workspace .account-top-left .account-icon-button{display:grid;flex:none;overflow:hidden}\n  @media(min-width:721px){\n    .account-workspace:not(.sidebar-collapsed) .account-top-left .account-icon-button{width:0;min-width:0;padding:0;margin-right:-11px;border-width:0;opacity:0;visibility:hidden;pointer-events:none;transform:scale(.72);transition:width .3s cubic-bezier(.22,1,.36,1),margin-right .3s cubic-bezier(.22,1,.36,1),border-width .24s ease,opacity .2s ease,transform .3s cubic-bezier(.22,1,.36,1),visibility 0s linear .3s}\n    .account-workspace.sidebar-collapsed .account-top-left .account-icon-button{width:34px;margin-right:0;border-width:1px;opacity:1;visibility:visible;pointer-events:auto;transform:scale(1);transition:width .3s cubic-bezier(.22,1,.36,1),margin-right .3s cubic-bezier(.22,1,.36,1),border-width .24s ease,opacity .24s ease .06s,transform .3s cubic-bezier(.22,1,.36,1),visibility 0s linear 0s}\n  }\n  @media(max-width:720px){\n    .account-workspace{display:block;transition:none}\n    .account-workspace .account-side-brand #account-sidebar-toggle{display:grid}\n    .account-workspace .account-sidebar{width:min(290px,84vw);min-width:0;transform:translateX(-105%);opacity:0;visibility:hidden;pointer-events:none;transition:transform .3s cubic-bezier(.22,1,.36,1),opacity .24s ease,visibility 0s linear .3s}\n    .account-workspace.sidebar-open .account-sidebar{transform:translateX(0);opacity:1;visibility:visible;pointer-events:auto;transition:transform .3s cubic-bezier(.22,1,.36,1),opacity .24s ease,visibility 0s linear 0s}\n    .account-workspace .account-sidebar-backdrop{display:block;position:absolute;z-index:2;inset:0;background:#0009;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .26s ease,visibility 0s linear .26s}\n    .account-workspace.sidebar-open .account-sidebar-backdrop{opacity:1;visibility:visible;pointer-events:auto;transition:opacity .26s ease,visibility 0s linear 0s}\n  }\n  .nav-wrap{position:relative}\n  .menu{cursor:pointer;border-radius:8px;transition:background .2s ease}\n  .menu:hover{background:color-mix(in srgb,currentColor 8%,transparent)}\n  .menu:focus-visible{outline:2px solid var(--lime);outline-offset:2px}\n  .menu i{transform-origin:center;transition:transform .3s cubic-bezier(.22,1,.36,1),opacity .2s ease}\n  .nav-wrap.open .menu i:first-child{transform:translateY(3.25px) rotate(45deg)}\n  .nav-wrap.open .menu i:last-child{transform:translateY(-3.25px) rotate(-45deg)}\n  @media(max-width:650px){\n    .nav-wrap .links{display:flex;flex-direction:column;gap:14px;position:absolute;z-index:20;top:100%;left:0;right:0;padding:18px 20px 22px;background:var(--paper);border-bottom:1px solid var(--line);box-shadow:0 18px 40px rgba(0,0,0,.14);opacity:0;visibility:hidden;pointer-events:none;transform:translateY(-12px);clip-path:inset(0 0 100% 0);transition:transform .36s cubic-bezier(.22,1,.36,1),opacity .28s ease .08s,clip-path .36s cubic-bezier(.22,1,.36,1),visibility 0s linear .38s}\n    .nav-wrap.open .links{top:100%;opacity:1;visibility:visible;pointer-events:auto;transform:translateY(0);clip-path:inset(0 0 -60px 0);transition:transform .38s cubic-bezier(.22,1,.36,1),opacity .26s ease 0s,clip-path .38s cubic-bezier(.22,1,.36,1),visibility 0s linear 0s}\n    .nav-wrap .links>*{opacity:0;transform:translateY(-8px);transition:transform .24s cubic-bezier(.22,1,.36,1),opacity .2s ease}\n    .nav-wrap .links>:nth-child(1){transition-delay:.10s}\n    .nav-wrap .links>:nth-child(2){transition-delay:.08s}\n    .nav-wrap .links>:nth-child(3){transition-delay:.06s}\n    .nav-wrap .links>:nth-child(4){transition-delay:.04s}\n    .nav-wrap .links>:nth-child(5){transition-delay:.02s}\n    .nav-wrap .links>:nth-child(6){transition-delay:0s}\n    .nav-wrap.open .links>*{opacity:1;transform:translateY(0);transition:transform .32s cubic-bezier(.22,1,.36,1),opacity .24s ease}\n    .nav-wrap.open .links>:nth-child(1){transition-delay:.04s}\n    .nav-wrap.open .links>:nth-child(2){transition-delay:.08s}\n    .nav-wrap.open .links>:nth-child(3){transition-delay:.12s}\n    .nav-wrap.open .links>:nth-child(4){transition-delay:.16s}\n    .nav-wrap.open .links>:nth-child(5){transition-delay:.20s}\n    .nav-wrap.open .links>:nth-child(6){transition-delay:.24s}\n    .nav-wrap .links #chatdog-language-control{margin-inline:0}\n  }\n  @media(max-width:650px) and (prefers-color-scheme:dark){\n    .nav-wrap .links{box-shadow:0 22px 48px rgba(0,0,0,.55)}\n  }\n  .account-assistant-message.is-waiting .account-assistant-avatar{transition:box-shadow .24s ease,border-color .24s ease}\n  .account-assistant-message.is-waiting[data-effort=\"low\"] .account-assistant-avatar{border-color:#d9f16c;animation:chatdog-avatar-lite 1.15s ease-in-out infinite}\n  .account-assistant-message.is-waiting[data-effort=\"medium\"] .account-assistant-avatar{border-color:#c084fc;animation:chatdog-avatar-pro 1.65s ease-in-out infinite}\n  .account-assistant-message.is-waiting[data-effort=\"high\"] .account-assistant-avatar{border-color:#fb923c;animation:chatdog-avatar-ultra 2.1s ease-in-out infinite}\n  @keyframes chatdog-avatar-lite{0%,100%{box-shadow:0 0 0 0 rgba(217,241,108,.48)}50%{box-shadow:0 0 0 6px rgba(217,241,108,0)}}\n  @keyframes chatdog-avatar-pro{0%,100%{box-shadow:0 0 0 1px rgba(192,132,252,.35),0 0 12px rgba(96,165,250,.2)}50%{box-shadow:0 0 0 5px rgba(192,132,252,.12),0 0 18px rgba(192,132,252,.42)}}\n  @keyframes chatdog-avatar-ultra{0%,100%{box-shadow:0 0 0 1.5px rgba(251,146,60,.45),0 0 14px rgba(168,85,247,.25)}50%{box-shadow:0 0 0 6px rgba(244,63,94,.16),0 0 22px rgba(251,146,60,.48)}}\n  .account-wait-card{position:relative;overflow:hidden;min-width:min(280px,calc(100vw - 96px));max-width:440px;padding:12px 15px 13px;border-radius:16px;border:1px solid rgba(255,255,255,.1);background:linear-gradient(155deg,rgba(22,25,35,.94),rgba(13,15,22,.96));box-shadow:0 12px 30px rgba(0,0,0,.35);display:grid;gap:9px;white-space:normal}\n  .account-wait-card[data-effort=\"low\"]{border-color:rgba(217,241,108,.26);background:linear-gradient(155deg,rgba(22,29,20,.94),rgba(12,16,14,.96))}\n  .account-wait-card[data-effort=\"medium\"]{border-color:rgba(192,132,252,.28);background:linear-gradient(155deg,rgba(24,20,38,.94),rgba(13,15,24,.96))}\n  .account-wait-card[data-effort=\"high\"]{border-color:rgba(251,146,60,.34);background:linear-gradient(155deg,rgba(35,20,28,.95),rgba(16,14,26,.97));box-shadow:0 14px 36px rgba(0,0,0,.42),0 0 24px rgba(251,146,60,.08)}\n  .account-wait-rail{position:absolute;top:0;left:0;right:0;height:2px;background:rgba(255,255,255,.06);overflow:hidden}\n  .account-wait-rail::after{content:\"\";position:absolute;top:0;bottom:0;width:44%;left:-44%;border-radius:999px}\n  .account-wait-card[data-effort=\"low\"] .account-wait-rail::after{background:linear-gradient(90deg,transparent,#a3e635,#d9f16c,transparent);animation:chatdog-wait-sweep 1.05s cubic-bezier(.4,0,.2,1) infinite}\n  .account-wait-card[data-effort=\"medium\"] .account-wait-rail::after{background:linear-gradient(90deg,transparent,#60a5fa,#c084fc,transparent);animation:chatdog-wait-sweep 1.55s ease-in-out infinite}\n  .account-wait-card[data-effort=\"high\"] .account-wait-rail::after{width:56%;left:-56%;background:linear-gradient(90deg,transparent,#fb923c,#f43f5e,#a855f7,transparent);animation:chatdog-wait-sweep 2.1s ease-in-out infinite}\n  @keyframes chatdog-wait-sweep{0%{transform:translateX(0)}100%{transform:translateX(330%)}}\n  .account-wait-head{display:flex;align-items:center;gap:9px;min-width:0}\n  .account-wait-emblem{width:22px;height:22px;flex:none;display:grid;place-items:center;position:relative}\n  .account-wait-bars{display:flex;align-items:flex-end;justify-content:center;gap:2.5px;height:15px}\n  .account-wait-bars i{display:block;width:3px;height:15px;transform-origin:bottom;border-radius:999px;background:#d9f16c;animation:chatdog-wait-bar .72s ease-in-out infinite}\n  .account-wait-bars i:nth-child(2){animation-delay:.12s;background:#bef264}\n  .account-wait-bars i:nth-child(3){animation-delay:.24s;background:#86efac}\n  .account-wait-bars i:nth-child(4){animation-delay:.36s;background:#d9f16c}\n  @keyframes chatdog-wait-bar{0%,100%{transform:scaleY(.34);opacity:.45}50%{transform:scaleY(1);opacity:1}}\n  .account-wait-orbit{position:relative;width:20px;height:20px;display:grid;place-items:center}\n  .account-wait-orbit::before{content:\"\";position:absolute;inset:0;border-radius:50%;border:2px solid rgba(192,132,252,.2);border-top-color:#c084fc;border-right-color:#60a5fa;animation:chatdog-wait-spin 1.25s linear infinite}\n  .account-wait-orbit i{width:6px;height:6px;border-radius:50%;background:linear-gradient(135deg,#c084fc,#60a5fa);animation:chatdog-wait-core 1.25s ease-in-out infinite}\n  @keyframes chatdog-wait-spin{to{transform:rotate(360deg)}}\n  @keyframes chatdog-wait-core{0%,100%{transform:scale(.78);opacity:.65}50%{transform:scale(1.22);opacity:1}}\n  .account-wait-ultra{position:relative;width:22px;height:22px;display:grid;place-items:center}\n  .account-wait-ultra::before{content:\"\";position:absolute;inset:0;border-radius:50%;border:2px solid transparent;border-top-color:#fb923c;border-right-color:#f43f5e;animation:chatdog-wait-spin 1.8s linear infinite}\n  .account-wait-ultra::after{content:\"\";position:absolute;inset:3px;border-radius:50%;border:1.5px solid transparent;border-bottom-color:#a855f7;border-left-color:#fbbf24;animation:chatdog-wait-spin 1.25s linear infinite reverse}\n  .account-wait-ultra i{width:5.5px;height:5.5px;border-radius:50%;background:radial-gradient(circle,#fde047 0%,#fb923c 55%,#f43f5e 100%);box-shadow:0 0 10px rgba(251,146,60,.8);animation:chatdog-wait-core 1.6s ease-in-out infinite}\n  .account-wait-badge{flex:none;padding:2px 7px;border-radius:999px;font:700 10px/1.3 var(--mono);letter-spacing:.03em}\n  .account-wait-card[data-effort=\"low\"] .account-wait-badge{background:rgba(217,241,108,.16);color:#e4f88a;border:1px solid rgba(217,241,108,.3)}\n  .account-wait-card[data-effort=\"medium\"] .account-wait-badge{background:rgba(192,132,252,.16);color:#e2c6ff;border:1px solid rgba(192,132,252,.32)}\n  .account-wait-card[data-effort=\"high\"] .account-wait-badge{background:linear-gradient(135deg,rgba(251,146,60,.22),rgba(168,85,247,.22));color:#fed7aa;border:1px solid rgba(251,146,60,.36)}\n  .account-wait-label{min-width:0;flex:1;font:500 13px/1.35 var(--sans);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;background-size:220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:chatdog-text-shimmer 2.1s linear infinite}\n  .account-wait-card[data-effort=\"low\"] .account-wait-label{background-image:linear-gradient(90deg,#aeb8a6 0%,#f0fcd0 50%,#aeb8a6 100%);animation-duration:1.45s}\n  .account-wait-card[data-effort=\"medium\"] .account-wait-label{background-image:linear-gradient(90deg,#b7b0d6 0%,#f3e8ff 48%,#bae6fd 62%,#b7b0d6 100%);animation-duration:1.95s}\n  .account-wait-card[data-effort=\"high\"] .account-wait-label{background-image:linear-gradient(90deg,#d4a998 0%,#ffedd5 45%,#f5d0fe 65%,#d4a998 100%);animation-duration:2.35s}\n  @keyframes chatdog-text-shimmer{0%{background-position:100% 0}100%{background-position:-120% 0}}\n  .account-wait-timer{flex:none;font:600 11px/1 var(--mono);color:#8f96a6;font-variant-numeric:tabular-nums}\n  .account-wait-lines{display:grid;gap:6px}\n  .account-wait-line{height:6px;border-radius:999px;background-size:240% 100%;animation:chatdog-line-shimmer 1.6s ease-in-out infinite}\n  .account-wait-card[data-effort=\"low\"] .account-wait-line{background-image:linear-gradient(90deg,rgba(217,241,108,.08) 0%,rgba(217,241,108,.24) 50%,rgba(217,241,108,.08) 100%);animation-duration:1.2s}\n  .account-wait-card[data-effort=\"medium\"] .account-wait-line{background-image:linear-gradient(90deg,rgba(192,132,252,.09) 0%,rgba(192,132,252,.26) 50%,rgba(96,165,250,.12) 75%,rgba(192,132,252,.09) 100%);animation-duration:1.65s}\n  .account-wait-card[data-effort=\"high\"] .account-wait-line{background-image:linear-gradient(90deg,rgba(251,146,60,.1) 0%,rgba(244,63,94,.24) 45%,rgba(168,85,247,.26) 70%,rgba(251,146,60,.1) 100%);animation-duration:2.1s}\n  .account-wait-line:nth-child(2){animation-delay:.18s}\n  .account-wait-line:nth-child(3){animation-delay:.36s}\n  @keyframes chatdog-line-shimmer{0%{background-position:120% 0}100%{background-position:-120% 0}}\n  @media(prefers-color-scheme:light){\n    .account-wait-card{box-shadow:0 8px 22px rgba(24,36,24,.08)}\n    .account-wait-card[data-effort=\"low\"]{background:linear-gradient(155deg,#f8fcf0,#eef5e3);border-color:#c6dca0}\n    .account-wait-card[data-effort=\"medium\"]{background:linear-gradient(155deg,#faf6ff,#f0ebfc);border-color:#d8c4f7}\n    .account-wait-card[data-effort=\"high\"]{background:linear-gradient(155deg,#fff8f3,#fdf0f5);border-color:#f6c5a3;box-shadow:0 10px 26px rgba(194,65,12,.09)}\n    .account-wait-rail{background:rgba(0,0,0,.04)}\n    .account-wait-bars i{background:#4d7c0f}\n    .account-wait-bars i:nth-child(2){background:#65a30d}\n    .account-wait-bars i:nth-child(3){background:#15803d}\n    .account-wait-bars i:nth-child(4){background:#4d7c0f}\n    .account-wait-orbit::before{border-color:rgba(124,58,237,.16);border-top-color:#7c3aed;border-right-color:#2563eb}\n    .account-wait-orbit i{background:linear-gradient(135deg,#7c3aed,#2563eb)}\n    .account-wait-ultra::before{border-top-color:#ea580c;border-right-color:#e11d48}\n    .account-wait-ultra::after{border-bottom-color:#9333ea;border-left-color:#d97706}\n    .account-wait-card[data-effort=\"low\"] .account-wait-badge{background:#e7f3cf;color:#365314;border-color:#bfd692}\n    .account-wait-card[data-effort=\"medium\"] .account-wait-badge{background:#ede4ff;color:#5b21b6;border-color:#d4bdfb}\n    .account-wait-card[data-effort=\"high\"] .account-wait-badge{background:linear-gradient(135deg,#ffedd5,#f3e8ff);color:#9a3412;border-color:#fdba74}\n    .account-wait-card[data-effort=\"low\"] .account-wait-label{background-image:linear-gradient(90deg,#3f6212 0%,#1a2e05 50%,#3f6212 100%)}\n    .account-wait-card[data-effort=\"medium\"] .account-wait-label{background-image:linear-gradient(90deg,#5b21b6 0%,#1e3a8a 50%,#5b21b6 100%)}\n    .account-wait-card[data-effort=\"high\"] .account-wait-label{background-image:linear-gradient(90deg,#9a3412 0%,#6b21a8 50%,#9a3412 100%)}\n    .account-wait-timer{color:#5b675b}\n    .account-wait-card[data-effort=\"low\"] .account-wait-line{background-image:linear-gradient(90deg,rgba(77,124,15,.1) 0%,rgba(77,124,15,.26) 50%,rgba(77,124,15,.1) 100%)}\n    .account-wait-card[data-effort=\"medium\"] .account-wait-line{background-image:linear-gradient(90deg,rgba(124,58,237,.1) 0%,rgba(124,58,237,.25) 50%,rgba(37,99,235,.14) 75%,rgba(124,58,237,.1) 100%)}\n    .account-wait-card[data-effort=\"high\"] .account-wait-line{background-image:linear-gradient(90deg,rgba(234,88,12,.11) 0%,rgba(225,29,72,.22) 48%,rgba(147,51,234,.22) 72%,rgba(234,88,12,.11) 100%)}\n  }\n  @media(prefers-reduced-motion:reduce){\n    #account-delete-dialog,#account-delete-dialog::backdrop,.account-workspace,.account-workspace .account-sidebar,.account-workspace .account-sidebar-backdrop,.account-icon-button,.account-menu-icon i,.menu i,.nav-wrap .links,.nav-wrap .links>*{transition:none!important;transition-delay:0s!important}\n    .account-stream-cursor,.account-assistant-message.is-waiting .account-assistant-avatar,.account-wait-rail::after,.account-wait-bars i,.account-wait-orbit::before,.account-wait-orbit i,.account-wait-ultra::before,.account-wait-ultra::after,.account-wait-ultra i,.account-wait-label,.account-wait-line,.scifi-nebula,.scifi-orbital,.scifi-holo-grid,.scifi-scan-beam,.scifi-task-aurora,.scifi-transition-sweep,.scifi-mode-hud,.scifi-hud-bracket,.scifi-hud-bar i,.account-effort-trigger.is-lock-sheen::after,.account-main.is-entering-task .account-home,.account-main.is-entering-task .account-thread,.account-main.is-entering-task .account-composer-shell,.account-main.is-entering-chat .account-home,.account-main.is-entering-chat .account-thread,.account-main.is-entering-chat .account-composer-shell{animation:none!important}\n    .scifi-mode-hud{display:none!important}\n    .scifi-layer{transition:none!important}\n    .account-wait-label{background-image:none!important;color:inherit!important;-webkit-background-clip:border-box!important;background-clip:border-box!important}\n    .account-stream-cursor{opacity:.6}\n  }\n  /* Dual-Mode Dynamic Backgrounds (Chat: Volumetric Aurora Silk / Task: Astral Violet Meadow) */\n  .account-main{position:relative;overflow:hidden;isolation:isolate;background:radial-gradient(ellipse at 50% 108%,#0d2544 0%,#071228 46%,#030816 100%)!important;transition:background .7s ease}\n  .account-workspace[data-mode=\"task\"] .account-main{background:radial-gradient(ellipse at 50% 108%,#1b153c 0%,#0c0c24 52%,#050714 100%)!important}\n  .account-main>:not(.account-scifi-bg){z-index:2}\n  .account-scifi-bg{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden;user-select:none;contain:strict}\n  .scifi-layer{position:absolute;inset:0;opacity:0;transform:scale(1.03);transition:opacity .75s cubic-bezier(.22,1,.36,1),transform .85s cubic-bezier(.22,1,.36,1);will-change:opacity,transform}\n  .account-workspace:not([data-mode=\"task\"]) .scifi-chat-layer,.account-workspace[data-mode=\"chat\"] .scifi-chat-layer{opacity:1;transform:scale(1)}\n  .account-workspace[data-mode=\"task\"] .scifi-task-layer{opacity:1;transform:scale(1)}\n  .scifi-gl-canvas,.scifi-canvas{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}\n  .account-scifi-bg.has-webgl .scifi-nebula,.account-scifi-bg.has-webgl .scifi-orbital,.account-scifi-bg.has-webgl .scifi-horizon-glow,.account-scifi-bg.has-webgl .scifi-task-aurora,.account-scifi-bg.has-webgl .scifi-holo-grid,.account-scifi-bg.has-webgl .scifi-scan-beam,.account-scifi-bg.has-webgl .scifi-hud-brackets,.scifi-task-layer .scifi-hud-brackets,.scifi-task-layer .scifi-holo-grid,.scifi-task-layer .scifi-scan-beam{display:none}\n  .scifi-nebula{position:absolute;border-radius:50%;filter:blur(72px);mix-blend-mode:screen;opacity:.58;will-change:transform}\n  .scifi-nebula--a{width:min(76vw,840px);height:min(48vh,420px);top:-12%;left:-10%;background:radial-gradient(ellipse at 42% 48%,rgba(14,165,233,.46) 0%,rgba(45,212,191,.24) 44%,transparent 72%);animation:chatdog-nebula-a 22s ease-in-out infinite alternate}\n  .scifi-nebula--b{width:min(72vw,780px);height:min(46vh,420px);top:4%;right:-12%;background:radial-gradient(ellipse at 55% 48%,rgba(99,102,241,.42) 0%,rgba(56,189,248,.22) 48%,transparent 72%);animation:chatdog-nebula-b 26s ease-in-out infinite alternate}\n  .scifi-nebula--c{width:min(78vw,860px);height:min(38vh,340px);bottom:-16%;left:12%;background:radial-gradient(ellipse at 50% 55%,rgba(45,212,191,.34) 0%,rgba(14,165,233,.20) 48%,transparent 76%);animation:chatdog-nebula-c 19s ease-in-out infinite alternate}\n  @keyframes chatdog-nebula-a{0%{transform:translate3d(0,0,0) scale(1)}100%{transform:translate3d(6%,7%,0) scale(1.12)}}\n  @keyframes chatdog-nebula-b{0%{transform:translate3d(0,0,0) scale(1.04)}100%{transform:translate3d(-7%,5%,0) scale(.94)}}\n  @keyframes chatdog-nebula-c{0%{transform:translate3d(-3%,0,0) scale(1)}100%{transform:translate3d(5%,-5%,0) scale(1.08)}}\n  .scifi-orbital{position:absolute;left:50%;top:46%;border-radius:50%;border:1px solid rgba(129,140,248,.14);box-shadow:0 0 36px rgba(99,102,241,.08) inset;transform-origin:center}\n  .scifi-orbital--outer{width:min(82vw,840px);height:min(82vw,840px);margin-left:calc(min(82vw,840px)/-2);margin-top:calc(min(82vw,840px)/-2);border-top-color:rgba(56,189,248,.34);border-right-color:rgba(192,132,252,.24);animation:chatdog-orbit-spin 48s linear infinite}\n  .scifi-orbital--inner{width:min(54vw,540px);height:min(54vw,540px);margin-left:calc(min(54vw,540px)/-2);margin-top:calc(min(54vw,540px)/-2);border-style:dashed;border-color:rgba(168,85,247,.16);border-bottom-color:rgba(56,189,248,.32);animation:chatdog-orbit-spin 34s linear infinite reverse}\n  @keyframes chatdog-orbit-spin{from{transform:rotate(0deg) scaleY(.58)}to{transform:rotate(360deg) scaleY(.58)}}\n  .scifi-horizon-glow{position:absolute;left:-10%;right:-10%;bottom:-14%;height:38%;filter:blur(54px);opacity:.78}\n  .scifi-horizon-glow--chat{background:radial-gradient(ellipse at 50% 85%,rgba(56,189,248,.30) 0%,rgba(45,212,191,.18) 42%,transparent 72%)}\n  .scifi-horizon-glow--task{background:radial-gradient(ellipse at 50% 85%,rgba(167,139,250,.34) 0%,rgba(124,58,237,.22) 44%,transparent 72%)}\n  .scifi-task-aurora{position:absolute;inset:-8% -6% auto -6%;height:58%;background:radial-gradient(ellipse at 26% 24%,rgba(139,92,246,.28) 0%,transparent 52%),radial-gradient(ellipse at 76% 26%,rgba(196,181,253,.20) 0%,transparent 50%),radial-gradient(ellipse at 50% 48%,rgba(168,85,247,.16) 0%,transparent 55%);filter:blur(56px);animation:chatdog-task-breathe 14s ease-in-out infinite alternate}\n  @keyframes chatdog-task-breathe{0%{opacity:.72;transform:scale(1)}100%{opacity:1;transform:scale(1.06)}}\n  .scifi-holo-grid{position:absolute;left:-32%;right:-32%;bottom:-14%;height:60%;transform-origin:50% 100%;transform:perspective(560px) rotateX(68deg);background-image:linear-gradient(to right,rgba(167,139,250,.22) 1px,transparent 1px),linear-gradient(to bottom,rgba(139,92,246,.26) 1px,transparent 1px);background-size:60px 60px;mask-image:linear-gradient(to top,rgba(0,0,0,.92) 0%,rgba(0,0,0,.58) 52%,transparent 94%);-webkit-mask-image:linear-gradient(to top,rgba(0,0,0,.92) 0%,rgba(0,0,0,.58) 52%,transparent 94%);animation:chatdog-grid-scroll 5.8s linear infinite;opacity:.82}\n  @keyframes chatdog-grid-scroll{from{background-position:0 0}to{background-position:0 60px}}\n  .scifi-scan-beam{position:absolute;left:0;right:0;top:-12%;height:140px;background:linear-gradient(to bottom,transparent 0%,rgba(167,139,250,.05) 55%,rgba(196,181,253,.18) 97%,rgba(253,230,138,.36) 100%);opacity:.42;animation:chatdog-scan-beam 9s cubic-bezier(.4,0,.2,1) infinite}\n  @keyframes chatdog-scan-beam{0%{transform:translateY(-15vh);opacity:0}12%{opacity:.55}82%{opacity:.45}100%{transform:translateY(112vh);opacity:0}}\n  .scifi-hud-brackets{position:absolute;inset:14px;pointer-events:none;opacity:.46}\n  .scifi-hud-brackets i{position:absolute;width:22px;height:22px;border-color:rgba(196,181,253,.46);border-style:solid;border-width:0}\n  .scifi-hud-brackets i:nth-child(1){top:0;left:0;border-top-width:1.5px;border-left-width:1.5px;border-top-left-radius:4px}\n  .scifi-hud-brackets i:nth-child(2){top:0;right:0;border-top-width:1.5px;border-right-width:1.5px;border-top-right-radius:4px}\n  .scifi-hud-brackets i:nth-child(3){bottom:0;left:0;border-bottom-width:1.5px;border-left-width:1.5px;border-bottom-left-radius:4px}\n  .scifi-hud-brackets i:nth-child(4){bottom:0;right:0;border-bottom-width:1.5px;border-right-width:1.5px;border-bottom-right-radius:4px}\n  .scifi-transition-sweep{position:absolute;inset:0;opacity:0;pointer-events:none;background:linear-gradient(112deg,transparent 28%,rgba(56,189,248,.16) 45%,rgba(94,234,212,.18) 51%,rgba(129,140,248,.14) 57%,transparent 74%);transform:translateX(-110%)}\n  .account-workspace[data-mode=\"task\"] .scifi-transition-sweep{background:linear-gradient(112deg,transparent 28%,rgba(167,139,250,.18) 45%,rgba(221,214,254,.16) 51%,rgba(253,230,138,.12) 57%,transparent 74%)}\n  .scifi-transition-sweep.is-sweeping{animation:chatdog-phase-sweep .82s cubic-bezier(.22,1,.36,1) forwards}\n  @keyframes chatdog-phase-sweep{0%{opacity:0;transform:translateX(-105%)}24%{opacity:1}100%{opacity:0;transform:translateX(105%)}}\n  .scifi-readability-vignette{position:absolute;inset:0;background:radial-gradient(ellipse 62% 58% at 50% 44%,rgba(4,10,24,.30) 0%,rgba(4,10,24,.10) 58%,transparent 100%),linear-gradient(to top,rgba(4,10,24,.48) 0%,transparent 18%)}\n  .account-workspace[data-mode=\"task\"] .scifi-readability-vignette{background:radial-gradient(ellipse 62% 58% at 50% 44%,rgba(14,7,32,.30) 0%,rgba(14,7,32,.10) 58%,transparent 100%),linear-gradient(to top,rgba(10,5,24,.50) 0%,transparent 18%)}\n  .account-home p{color:#b6c0d4;text-shadow:0 1px 10px rgba(0,0,0,.65)}\n  .account-composer-meta,.account-workspace-note{color:#9aa6be;text-shadow:0 1px 8px rgba(0,0,0,.8)}\n  .account-composer-shell{background:rgba(7,14,28,.92);border-color:rgba(125,211,252,.22);box-shadow:0 18px 46px rgba(0,0,0,.55),0 0 28px rgba(56,189,248,.10),inset 0 1px 0 rgba(224,242,254,.08)}\n  .account-composer-shell:focus-within{border-color:rgba(125,211,252,.48);box-shadow:0 20px 50px rgba(0,0,0,.62),0 0 34px rgba(56,189,248,.20),inset 0 1px 0 rgba(224,242,254,.14)}\n  .account-composer{background:rgba(11,20,38,.92);border-color:rgba(186,230,253,.11)}\n  .account-workspace[data-mode=\"task\"] .account-composer-shell{background:rgba(16,8,34,.90);border-color:rgba(196,181,253,.30);box-shadow:0 18px 46px rgba(4,2,14,.56),0 0 30px rgba(139,92,246,.16),inset 0 1px 0 rgba(237,233,254,.12)}\n  .account-workspace[data-mode=\"task\"] .account-composer-shell:focus-within{border-color:rgba(216,180,254,.54);box-shadow:0 20px 50px rgba(4,2,14,.64),0 0 36px rgba(167,139,250,.24),inset 0 1px 0 rgba(245,243,255,.16)}\n  .account-workspace[data-mode=\"task\"] .account-composer{background:rgba(22,12,44,.92);border-color:rgba(196,181,253,.16)}\n  .account-workspace[data-mode=\"task\"] .account-composer-bottom .account-send{background:#6d28d9;color:#faf5ff;box-shadow:0 4px 16px rgba(109,40,217,.36)}\n  .account-workspace[data-mode=\"task\"] .account-composer-bottom .account-send:hover:not(:disabled){background:#7c3aed}\n  .account-workspace[data-mode=\"task\"] .account-composer-bottom .account-send.is-ready{background:linear-gradient(135deg,#8b5cf6,#6d28d9);color:#fff;box-shadow:0 4px 18px rgba(139,92,246,.48)}\n  .account-user-message{background:rgba(18,32,60,.93);border-color:rgba(125,211,252,.30);color:#f0f9ff;box-shadow:0 8px 24px rgba(0,0,0,.32),inset 0 1px 0 rgba(224,242,254,.08)}\n  .account-workspace[data-mode=\"task\"] .account-user-message{background:rgba(42,22,74,.93);border-color:rgba(196,181,253,.34);color:#f5f3ff}\n  .account-assistant-message{padding:13px 16px;border-radius:18px;background:rgba(7,14,28,.90);border:1px solid rgba(148,163,184,.18);color:#eef2f8;box-shadow:0 12px 32px rgba(0,0,0,.36),inset 0 1px 0 rgba(255,255,255,.06);text-shadow:none}\n  .account-workspace[data-mode=\"task\"] .account-assistant-message{background:rgba(14,8,30,.91);border-color:rgba(167,139,250,.24);color:#f3effe}\n  .account-home-mode{letter-spacing:.14em;padding-inline-start:.14em;text-shadow:0 0 18px rgba(125,211,252,.42)}\n  .account-workspace[data-mode=\"task\"] .account-home-mode{text-shadow:0 0 18px rgba(196,181,253,.50)}\n  .account-home-avatar{box-shadow:0 0 0 1px rgba(125,211,252,.38),0 0 34px rgba(56,189,248,.26)}\n  .account-workspace[data-mode=\"task\"] .account-home-avatar{box-shadow:0 0 0 1px rgba(196,181,253,.46),0 0 36px rgba(139,92,246,.32)}\n  .account-effort-trigger.is-locked,.account-workspace[data-mode=\"task\"] .account-effort-trigger{position:relative;overflow:hidden;cursor:default;pointer-events:none;opacity:1!important;padding:0 11px 0 7px;background:rgba(167,139,250,.15);border:1px solid rgba(196,181,253,.38);color:#f5f3ff;box-shadow:0 0 16px rgba(167,139,250,.18)}\n  .account-effort-trigger.is-lock-sheen{animation:chatdog-lock-pulse .85s cubic-bezier(.16,1,.3,1)}\n  .account-effort-trigger.is-lock-sheen::after{content:\"\";position:absolute;inset:0;background:linear-gradient(110deg,transparent 20%,rgba(237,233,254,.58) 48%,rgba(253,230,138,.44) 56%,transparent 80%);transform:translateX(-120%);animation:chatdog-lock-sheen .72s cubic-bezier(.22,1,.36,1) .14s forwards}\n  @keyframes chatdog-lock-pulse{0%{box-shadow:0 0 0 0 rgba(167,139,250,.68),0 0 28px rgba(253,230,138,.42)}45%{box-shadow:0 0 0 7px rgba(167,139,250,0),0 0 22px rgba(196,181,253,.34)}100%{box-shadow:0 0 16px rgba(167,139,250,.18)}}\n  @keyframes chatdog-lock-sheen{0%{transform:translateX(-120%)}100%{transform:translateX(140%)}}\n  /* Dual-Mode Cinematic Entry HUD & Stage Materialization */\n  .scifi-mode-hud{position:absolute;top:60px;left:50%;z-index:6;transform:translateX(-50%);display:grid;grid-template-columns:8px minmax(0,1fr) 8px;align-items:center;column-gap:12px;padding:7px 16px;border-radius:14px;overflow:hidden;isolation:isolate;-webkit-mask-image:-webkit-radial-gradient(white,black);pointer-events:none;opacity:0;visibility:hidden;max-width:calc(100% - 32px)}\n  @media(max-width:720px){.scifi-mode-hud{top:56px;padding:6px 12px;column-gap:10px}}\n  .scifi-mode-hud[data-dir=\"task\"]{background:linear-gradient(135deg,rgba(26,12,50,.88),rgba(40,18,72,.84));border:1px solid rgba(196,181,253,.48);box-shadow:0 12px 38px rgba(8,3,22,.60),0 0 34px rgba(167,139,250,.26),inset 0 1px 0 rgba(245,243,255,.32)}\n  .scifi-mode-hud[data-dir=\"chat\"]{background:linear-gradient(135deg,rgba(10,18,44,.86),rgba(16,28,60,.82));border:1px solid rgba(125,211,252,.42);box-shadow:0 12px 38px rgba(2,8,22,.56),0 0 34px rgba(99,102,241,.22),inset 0 1px 0 rgba(224,242,254,.30)}\n  .scifi-mode-hud.is-playing{visibility:visible;animation:chatdog-aaa-hud .76s cubic-bezier(.16,1,.3,1) forwards}\n  @keyframes chatdog-aaa-hud{0%{opacity:0;transform:translateX(-50%) translateY(-10px) scale(.94)}16%{opacity:1;transform:translateX(-50%) translateY(0) scale(1)}76%{opacity:1;transform:translateX(-50%) translateY(0) scale(1)}100%{opacity:0;transform:translateX(-50%) translateY(-6px) scale(1.02)}}\n  .scifi-hud-bracket{width:8px;align-self:stretch;min-height:32px;margin-block:1px;border-style:solid;border-width:0;opacity:.92}\n  .scifi-mode-hud[data-dir=\"task\"] .scifi-hud-bracket{border-color:#c4b5fd;filter:drop-shadow(0 0 7px rgba(167,139,250,.78))}\n  .scifi-mode-hud[data-dir=\"chat\"] .scifi-hud-bracket{border-color:#93c5fd;filter:drop-shadow(0 0 7px rgba(129,140,248,.72))}\n  .scifi-hud-bracket--l{border-top-width:1.75px;border-left-width:1.75px;border-bottom-width:1.75px;border-radius:5px 0 0 5px}\n  .scifi-hud-bracket--r{border-top-width:1.75px;border-right-width:1.75px;border-bottom-width:1.75px;border-radius:0 5px 5px 0}\n  .scifi-mode-hud.is-playing .scifi-hud-bracket--l{animation:chatdog-bracket-l .50s cubic-bezier(.16,1,.3,1) forwards}\n  .scifi-mode-hud.is-playing .scifi-hud-bracket--r{animation:chatdog-bracket-r .50s cubic-bezier(.16,1,.3,1) forwards}\n  @keyframes chatdog-bracket-l{0%{transform:translateX(-14px);opacity:0}100%{transform:translateX(0);opacity:1}}\n  @keyframes chatdog-bracket-r{0%{transform:translateX(14px);opacity:0}100%{transform:translateX(0);opacity:1}}\n  .scifi-hud-core{display:grid;justify-items:stretch;gap:3px;text-align:center;min-width:0}\n  .scifi-hud-kicker{font:700 9.5px/1.1 var(--mono);letter-spacing:.22em;text-indent:.22em;text-transform:uppercase;opacity:.88;white-space:nowrap}\n  .scifi-mode-hud[data-dir=\"task\"] .scifi-hud-kicker{color:#ddd6fe}\n  .scifi-mode-hud[data-dir=\"chat\"] .scifi-hud-kicker{color:#a5b4fc}\n  .scifi-hud-title{font:700 12.5px/1.25 var(--sans);letter-spacing:.12em;text-indent:.12em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n  .scifi-mode-hud[data-dir=\"task\"] .scifi-hud-title{color:#faf5ff;text-shadow:0 0 14px rgba(196,181,253,.62)}\n  .scifi-mode-hud[data-dir=\"chat\"] .scifi-hud-title{color:#f0f9ff;text-shadow:0 0 14px rgba(125,211,252,.52)}\n  .scifi-mode-hud.is-playing .scifi-hud-title{animation:chatdog-hud-track .48s cubic-bezier(.16,1,.3,1) forwards}\n  @keyframes chatdog-hud-track{0%{opacity:.35;transform:scale(.96)}100%{opacity:1;transform:scale(1)}}\n  .scifi-hud-bar{width:100%;height:2px;margin-top:2px;border-radius:999px;background:rgba(224,242,254,.14);overflow:hidden}\n  .scifi-hud-bar i{display:block;height:100%;width:100%;transform-origin:center center;transform:scaleX(0)}\n  .scifi-mode-hud[data-dir=\"task\"] .scifi-hud-bar i{background:linear-gradient(90deg,#a78bfa,#e9d5ff,#fde68a)}\n  .scifi-mode-hud[data-dir=\"chat\"] .scifi-hud-bar i{background:linear-gradient(90deg,#818cf8,#38bdf8,#5eead4)}\n  .scifi-mode-hud.is-playing .scifi-hud-bar i{animation:chatdog-hud-charge .42s cubic-bezier(.22,1,.36,1) .04s forwards}\n  @keyframes chatdog-hud-charge{0%{transform:scaleX(0)}100%{transform:scaleX(1)}}\n  .account-main.is-entering-task .account-home,.account-main.is-entering-task .account-thread{animation:chatdog-stage-in-task .32s cubic-bezier(.16,1,.3,1)}\n  .account-main.is-entering-chat .account-home,.account-main.is-entering-chat .account-thread{animation:chatdog-stage-in-chat .32s cubic-bezier(.16,1,.3,1)}\n  .account-main.is-entering-task .account-composer-shell,.account-main.is-entering-chat .account-composer-shell{animation:chatdog-composer-snap .32s cubic-bezier(.16,1,.3,1)}\n  @keyframes chatdog-stage-in-task{from{opacity:.7;transform:translate3d(18px,0,0)}to{opacity:1;transform:none}}\n  @keyframes chatdog-stage-in-chat{from{opacity:.7;transform:translate3d(-18px,0,0)}to{opacity:1;transform:none}}\n  @keyframes chatdog-composer-snap{0%{transform:translateY(6px) scale(.988)}100%{transform:translateY(0) scale(1)}}\n  .account-effort-trigger.is-locked .account-chevron-icon,.account-workspace[data-mode=\"task\"] .account-effort-trigger .account-chevron-icon{display:none}\n  .account-workspace[data-mode=\"task\"] #account-effort-bar{display:none!important}\n  @media(prefers-color-scheme:light){\n    .account-main{background:radial-gradient(ellipse at 50% 108%,#dde7fb 0%,#eef3fb 46%,#f7f9fd 100%)!important}\n    .account-workspace[data-mode=\"task\"] .account-main{background:radial-gradient(ellipse at 50% 108%,#e5dcfa 0%,#f2ecfd 46%,#f9f6ff 100%)!important}\n    .scifi-nebula{mix-blend-mode:multiply;opacity:.34;filter:blur(68px)}\n    .scifi-nebula--a{background:radial-gradient(circle at 42% 45%,rgba(99,102,241,.42) 0%,rgba(56,189,248,.24) 45%,transparent 72%)}\n    .scifi-nebula--b{background:radial-gradient(circle at 55% 48%,rgba(168,85,247,.34) 0%,rgba(236,72,153,.14) 46%,transparent 72%)}\n    .scifi-nebula--c{background:radial-gradient(circle at 50% 55%,rgba(14,165,233,.28) 0%,rgba(99,102,241,.16) 48%,transparent 76%)}\n    .scifi-orbital{border-color:rgba(79,70,229,.16);box-shadow:none}\n    .scifi-orbital--outer{border-top-color:rgba(14,165,233,.38);border-right-color:rgba(147,51,234,.28)}\n    .scifi-orbital--inner{border-color:rgba(124,58,237,.16);border-bottom-color:rgba(14,165,233,.32)}\n    .scifi-horizon-glow--chat{background:radial-gradient(ellipse at 50% 85%,rgba(99,102,241,.22) 0%,rgba(56,189,248,.14) 40%,transparent 72%)}\n    .scifi-horizon-glow--task{background:radial-gradient(ellipse at 50% 85%,rgba(124,58,237,.22) 0%,rgba(167,139,250,.14) 42%,transparent 72%)}\n    .scifi-task-aurora{background:radial-gradient(ellipse at 24% 18%,rgba(124,58,237,.18) 0%,transparent 52%),radial-gradient(ellipse at 78% 24%,rgba(168,85,247,.16) 0%,transparent 50%)}\n    .scifi-holo-grid{background-image:linear-gradient(to right,rgba(124,58,237,.20) 1px,transparent 1px),linear-gradient(to bottom,rgba(109,40,217,.22) 1px,transparent 1px);opacity:.56}\n    .scifi-scan-beam{background:linear-gradient(to bottom,transparent 0%,rgba(124,58,237,.05) 55%,rgba(139,92,246,.16) 97%,rgba(167,139,250,.32) 100%)}\n    .scifi-hud-brackets i{border-color:rgba(124,58,237,.38)}\n    .scifi-readability-vignette,.account-workspace[data-mode=\"task\"] .scifi-readability-vignette{background:radial-gradient(ellipse 64% 68% at 50% 48%,rgba(248,250,253,.46) 0%,rgba(248,250,253,.12) 62%,transparent 100%)}\n    .account-home p{color:#4b5870;text-shadow:none}\n    .account-composer-meta,.account-workspace-note{color:#566378;text-shadow:none}\n    .account-composer-shell{background:rgba(244,247,253,.82);border-color:rgba(99,102,241,.22);box-shadow:0 12px 32px rgba(30,41,82,.1)}\n    .account-composer{background:rgba(255,255,255,.88);border-color:rgba(99,102,241,.18)}\n    .account-workspace[data-mode=\"task\"] .account-composer-shell{background:rgba(245,240,255,.86);border-color:rgba(124,58,237,.24);box-shadow:0 12px 32px rgba(76,29,149,.10)}\n    .account-workspace[data-mode=\"task\"] .account-composer{background:rgba(255,255,255,.92);border-color:rgba(124,58,237,.18)}\n    .account-user-message{background:rgba(234,240,252,.92);border-color:rgba(99,102,241,.24);color:#182036;box-shadow:0 6px 18px rgba(30,41,82,.06)}\n    .account-workspace[data-mode=\"task\"] .account-user-message{background:rgba(237,233,254,.92);border-color:rgba(124,58,237,.26);color:#2e1065}\n    .account-assistant-message{background:rgba(255,255,255,.88);border-color:rgba(99,102,241,.16);color:#182032;box-shadow:0 8px 24px rgba(15,23,42,.06);text-shadow:none}\n    .account-workspace[data-mode=\"task\"] .account-assistant-message{background:rgba(252,250,255,.92);border-color:rgba(124,58,237,.18);color:#23144a}\n    .account-home-mode,.account-workspace[data-mode=\"task\"] .account-home-mode{text-shadow:none}\n    .account-effort-trigger.is-locked,.account-workspace[data-mode=\"task\"] .account-effort-trigger{background:rgba(124,58,237,.10);border-color:rgba(124,58,237,.30);color:#5b21b6;box-shadow:none}\n    .scifi-mode-hud[data-dir=\"task\"]{background:linear-gradient(135deg,rgba(245,243,255,.94),rgba(237,233,254,.92));border-color:rgba(124,58,237,.40);box-shadow:0 12px 30px rgba(76,29,149,.14)}\n    .scifi-mode-hud[data-dir=\"chat\"]{background:linear-gradient(135deg,rgba(240,246,255,.94),rgba(238,242,255,.92));border-color:rgba(99,102,241,.36);box-shadow:0 12px 30px rgba(49,46,129,.12)}\n    .scifi-mode-hud[data-dir=\"task\"] .scifi-hud-kicker{color:#6d28d9}\n    .scifi-mode-hud[data-dir=\"chat\"] .scifi-hud-kicker{color:#4338ca}\n    .scifi-mode-hud[data-dir=\"task\"] .scifi-hud-title{color:#2e1065;text-shadow:none}\n    .scifi-mode-hud[data-dir=\"chat\"] .scifi-hud-title{color:#1e293b;text-shadow:none}\n    .scifi-mode-hud[data-dir=\"task\"] .scifi-hud-bracket{border-color:#7c3aed;filter:none}\n    .scifi-mode-hud[data-dir=\"chat\"] .scifi-hud-bracket{border-color:#6366f1;filter:none}\n    .scifi-hud-bar{background:rgba(0,0,0,.08)}\n  }\n\n  /* =========================================================================\n     ChatDOG v2.1.0 — Tier 1/2/3 Workspace UX, Syntax/Math/Tables, Task Board,\n     Grounding Citations, Quick Settings, Manual Theme & Battery-Saver Modes\n     ========================================================================= */\n  .account-top-action{width:34px;height:34px;border-radius:10px;border:1px solid rgba(148,163,184,.22);background:rgba(13,19,35,.82);color:#cbd5e1;display:grid;place-items:center;cursor:pointer;transition:background .16s ease,border-color .16s ease,color .16s ease,transform .12s ease}\n  .account-top-action:hover{background:rgba(99,102,241,.22);border-color:rgba(129,140,248,.48);color:#f8fafc}\n  .account-top-action:active{transform:scale(.94)}\n  .account-top-action[hidden]{display:none}\n\n  .account-websearch-btn,.account-imggen-btn{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 11px;border-radius:999px;border:1px solid rgba(148,163,184,.2);background:rgba(255,255,255,.04);color:#9ca3af;font:500 12.5px/1 var(--sans);cursor:pointer;flex:none;transition:background .16s ease,border-color .16s ease,color .16s ease,box-shadow .16s ease}\n  .account-websearch-btn:hover:not(:disabled),.account-imggen-btn:hover:not(:disabled){background:rgba(255,255,255,.09);color:#e5e7eb}\n  .account-websearch-btn:disabled,.account-imggen-btn:disabled{opacity:.45;cursor:not-allowed}\n  .account-websearch-btn[aria-pressed=\"true\"]{background:rgba(14,165,233,.18);border-color:rgba(56,189,248,.58);color:#bae6fd;box-shadow:0 0 16px rgba(56,189,248,.22)}\n  .account-imggen-btn[aria-pressed=\"true\"]{background:linear-gradient(135deg,rgba(56,189,248,.22),rgba(192,132,252,.22));border-color:rgba(167,139,250,.68);color:#f3e8ff;box-shadow:0 0 18px rgba(167,139,250,.28)}\n  @media(max-width:560px){.account-websearch-btn span,.account-imggen-btn span{display:none}.account-websearch-btn,.account-imggen-btn{padding:0 9px}}\n\n  .account-assistant-body{min-width:0;flex:1;display:grid;gap:10px}\n  .account-msg-actions{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin-top:6px;padding-top:6px}\n  .account-msg-act-btn{display:inline-flex;align-items:center;gap:5px;padding:5px 10px;border-radius:10px;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.03);color:#a1a1aa;font:500 12.5px/1 var(--sans);cursor:pointer;transition:background-color .18s ease,border-color .18s ease,color .18s ease,transform .18s ease}\n  .account-msg-act-btn:hover{background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.16);color:#f4f4f5;transform:translateY(-1px)}\n  .account-msg-act-btn:active{transform:translateY(0)}\n  .account-msg-act-btn.is-active{background:rgba(16,185,129,.15);border-color:rgba(16,185,129,.4);color:#6ee7b7}\n  .account-msg-act-btn svg{flex-shrink:0;opacity:.85}\n\n  .account-user-message{position:relative}\n  .account-user-edit-btn{align-self:flex-end;width:fit-content;max-width:max-content;flex:none;display:inline-flex;align-items:center;gap:4px;margin-top:2px;padding:3px 10px;border-radius:999px;border:1px solid rgba(148,163,184,.24);background:rgba(255,255,255,.06);color:#cbd5e1;font:500 11.5px/1.25 var(--sans);cursor:pointer;opacity:.82;transition:opacity .15s ease,background .15s ease,border-color .15s ease,color .15s ease}\n  .account-user-message:hover .account-user-edit-btn,.account-user-edit-btn:focus-visible{opacity:1;background:rgba(129,140,248,.22);border-color:rgba(129,140,248,.46);color:#eef2ff}\n  .account-truncated-banner{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;padding:9px 12px;border-radius:12px;background:rgba(245,158,11,.12);border:1px solid rgba(251,191,36,.36);color:#fde68a;font:500 12.5px/1.4 var(--sans)}\n  .account-continue-btn{flex:none;display:inline-flex;align-items:center;gap:5px;padding:5px 12px;border-radius:999px;border:1px solid rgba(251,191,36,.56);background:linear-gradient(135deg,rgba(245,158,11,.3),rgba(234,88,12,.28));color:#fef3c7;font:600 12px/1.2 var(--sans);cursor:pointer;transition:background .15s ease,transform .12s ease,box-shadow .15s ease}\n  .account-continue-btn:hover{background:linear-gradient(135deg,rgba(245,158,11,.46),rgba(234,88,12,.42));transform:translateY(-1px);box-shadow:0 4px 12px rgba(245,158,11,.24)}\n  .account-user-message.is-editing{max-width:100%;width:min(560px,100%)}\n  .account-user-edit-box{display:grid;gap:8px;width:100%}\n  .account-user-edit-input{width:100%;min-height:66px;padding:9px 11px;border-radius:10px;border:1px solid rgba(129,140,248,.45);background:rgba(8,12,24,.78);color:#f8fafc;font:400 14.5px/1.5 var(--sans);resize:vertical}\n  .account-user-edit-actions{display:flex;justify-content:flex-end;gap:8px}\n  .account-user-edit-cancel,.account-user-edit-save{padding:6px 12px;border-radius:8px;font:600 12px/1 var(--sans);cursor:pointer;border:1px solid transparent}\n  .account-user-edit-cancel{background:rgba(255,255,255,.08);color:#cbd5e1;border-color:rgba(148,163,184,.22)}\n  .account-user-edit-save{background:linear-gradient(135deg,#6366f1,#38bdf8);color:#ffffff}\n\n  /* Upgraded Code Blocks with Language Header + Syntax Highlighting */\n  .account-code-block{margin:10px 0;border-radius:13px;overflow:hidden;border:1px solid rgba(148,163,184,.2);background:rgba(7,10,20,.92);box-shadow:0 8px 22px rgba(0,0,0,.32)}\n  .account-code-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 12px;background:rgba(255,255,255,.04);border-bottom:1px solid rgba(148,163,184,.14)}\n  .account-code-lang{font:600 10.5px/1 var(--mono);letter-spacing:.09em;color:#94a3b8}\n  .account-code-copy{padding:4px 9px;border-radius:7px;border:1px solid rgba(148,163,184,.22);background:rgba(255,255,255,.05);color:#cbd5e1;font:500 11.5px/1 var(--sans);cursor:pointer;transition:background .15s ease,color .15s ease}\n  .account-code-copy:hover{background:rgba(129,140,248,.22);color:#ffffff}\n  .account-code-copy.is-copied{background:rgba(16,185,129,.22);border-color:rgba(52,211,153,.5);color:#a7f3d0}\n  .account-code-block pre{margin:0!important;padding:12px 14px!important;border:0!important;border-radius:0!important;background:transparent!important;overflow-x:auto;font:400 13px/1.6 var(--mono);color:#e2e8f0}\n  .tok-kw{color:#c084fc;font-weight:600}\n  .tok-str{color:#86efac}\n  .tok-com{color:#64748b;font-style:italic}\n  .tok-num{color:#fbbf24}\n  .tok-fn{color:#38bdf8}\n  .tok-lit{color:#fb7185}\n  .tok-tag{color:#7dd3fc}\n\n  /* Responsive Markdown Tables */\n  .account-md-table-wrap{margin:10px 0;overflow-x:auto;border-radius:12px;border:1px solid rgba(148,163,184,.2);background:rgba(8,12,24,.64)}\n  .account-md-table{width:100%;border-collapse:collapse;font-size:13.5px;line-height:1.45}\n  .account-md-table th,.account-md-table td{padding:9px 12px;border-bottom:1px solid rgba(148,163,184,.14);text-align:left}\n  .account-md-table th{background:rgba(99,102,241,.14);color:#e0e7ff;font-weight:700;white-space:nowrap}\n  .account-md-table tr:last-child td{border-bottom:0}\n  .account-md-table tbody tr:hover{background:rgba(255,255,255,.03)}\n\n  /* Zero-Dependency Safe LaTeX Math Styling */\n  .account-math-block{margin:10px 0;padding:12px 16px;border-radius:12px;background:rgba(15,23,42,.56);border:1px solid rgba(129,140,248,.22);font:500 17px/1.55 Georgia,\"Times New Roman\",serif;text-align:center;overflow-x:auto;color:#f1f5f9}\n  .account-math-inline{font:500 1.03em/1.2 Georgia,\"Times New Roman\",serif;padding:0 2px;color:#e0e7ff}\n  .math-frac{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;margin:0 4px;line-height:1.15;font-size:.88em}\n  .math-num{padding:0 4px 2px;border-bottom:1px solid currentColor}\n  .math-den{padding:2px 4px 0}\n  .math-sqrt{display:inline-flex;align-items:baseline;margin:0 2px}\n  .math-sqrt-sign{font-size:1.12em;margin-right:1px}\n  .math-rad{border-top:1px solid currentColor;padding:0 3px}\n  .math-bf{font-weight:700}\n  .math-rm{font-family:var(--sans);font-style:normal}\n\n  /* Grounding Source Citation Chips */\n  .account-sources-bar{display:grid;gap:6px;padding-top:8px;border-top:1px solid rgba(148,163,184,.12)}\n  .account-sources-label{font:600 11px/1 var(--mono);letter-spacing:.08em;text-transform:uppercase;color:#7dd3fc}\n  .account-sources-list{display:flex;flex-wrap:wrap;gap:6px}\n  .account-source-chip{display:inline-flex;align-items:center;gap:6px;max-width:260px;padding:5px 10px;border-radius:999px;border:1px solid rgba(56,189,248,.26);background:rgba(14,165,233,.1);color:#e0f2fe;text-decoration:none;font:500 12px/1.2 var(--sans);transition:background .15s ease,border-color .15s ease,transform .12s ease}\n  .account-source-chip:hover{background:rgba(14,165,233,.22);border-color:rgba(56,189,248,.58);transform:translateY(-1px)}\n  .account-source-dot{width:6px;height:6px;border-radius:50%;background:#38bdf8;flex:none}\n  .account-source-title{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n  .account-source-host{color:#7dd3fc;font:400 10.5px var(--mono);flex:none}\n\n  /* Interactive Task Mode Checklist Board & Progress Bar */\n  .account-task-progress{margin:8px 0 10px;padding:10px 12px;border-radius:12px;background:rgba(16,185,129,.1);border:1px solid rgba(52,211,153,.28);display:grid;gap:7px}\n  .account-task-progress.is-complete{background:rgba(139,92,246,.20);border-color:rgba(196,181,253,.58)}\n  .account-task-progress-head{display:flex;align-items:center;justify-content:space-between;font:600 12px/1 var(--sans);color:#e9d5ff}\n  .account-task-progress-pct{font-family:var(--mono);color:#fde68a}\n  .account-task-progress-track{height:6px;border-radius:999px;background:rgba(255,255,255,.1);overflow:hidden}\n  .account-task-progress-fill{height:100%;width:0;border-radius:999px;background:linear-gradient(90deg,#8b5cf6,#c4b5fd,#fde68a);transition:width .28s cubic-bezier(.22,1,.36,1)}\n  .account-task-list{list-style:none!important;padding-left:0!important;display:grid;gap:7px;margin:6px 0}\n  .account-task-item{padding:9px 11px;border-radius:11px;border:1px solid rgba(167,139,250,.22);background:rgba(18,10,36,.58);transition:border-color .16s ease,background .16s ease,opacity .16s ease}\n  .account-task-item.is-done{background:rgba(139,92,246,.10);border-color:rgba(196,181,253,.36)}\n  .account-task-item.is-done .account-task-step-body{text-decoration:line-through;opacity:.62}\n  .account-task-row{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}\n  .account-task-check-label{display:flex;align-items:flex-start;gap:9px;flex:1;min-width:0;cursor:pointer}\n  .account-task-check{width:17px;height:17px;margin-top:2px;flex:none;accent-color:#a78bfa;cursor:pointer}\n  .account-task-step-body{min-width:0;flex:1}\n  .account-task-ask-btn{flex:none;padding:4px 9px;border-radius:8px;border:1px solid rgba(167,139,250,.32);background:rgba(139,92,246,.14);color:#e9d5ff;font:600 11px/1.2 var(--sans);cursor:pointer;transition:background .15s ease,border-color .15s ease}\n  .account-task-ask-btn:hover{background:rgba(139,92,246,.28);border-color:rgba(216,180,254,.64);color:#faf5ff}\n\n  /* Sidebar Pin, Rename, Inline Input & Search Snippet */\n  .account-history-row.is-pinned .account-history-open{border-left:2px solid #facc15;padding-left:8px}\n  .account-history-copy{display:grid;gap:2px;min-width:0;flex:1;text-align:left}\n  .account-history-title{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n  .account-history-snippet{font:400 11px/1.25 var(--sans);font-style:normal;color:#94a3b8;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n  .account-history-actions{display:flex;align-items:center;gap:1px;flex:none}\n  @media(hover:hover) and (pointer:fine){\n    .account-history-actions{position:absolute;right:4px;top:50%;transform:translateY(-50%);padding:2px 3px;border-radius:8px;background:rgba(20,22,28,.95);border:1px solid rgba(148,163,184,.16);box-shadow:-12px 0 14px rgba(8,9,12,.92);opacity:0;pointer-events:none;transition:opacity .14s ease}\n    .account-history-row:hover .account-history-actions,.account-history-row:focus-within .account-history-actions{opacity:1;pointer-events:auto}\n    .account-history-row:hover .account-history-open small,.account-history-row:focus-within .account-history-open small{opacity:0}\n  }\n  .account-history-pin,.account-history-rename{flex:0 0 24px;width:24px;height:26px;padding:0;display:grid;place-items:center;border:0;border-radius:6px;background:transparent;color:#78808b;font-size:13px;cursor:pointer;opacity:.65;transition:background .14s ease,color .14s ease,opacity .14s ease}\n  .account-history-pin.is-pinned{color:#facc15;opacity:1}\n  .account-history-row:hover .account-history-pin,.account-history-row:hover .account-history-rename{opacity:1}\n  .account-history-pin:hover,.account-history-rename:hover{background:#2a2d36;color:#e2e8f0}\n  .account-history-rename-form{display:flex;align-items:center;gap:4px;width:100%;padding:2px 0}\n  .account-history-rename-input{flex:1;min-width:0;padding:6px 8px;border-radius:8px;border:1px solid rgba(129,140,248,.55);background:#121520;color:#f8fafc;font:500 13px/1.2 var(--sans)}\n  .account-history-act-btn{width:26px;height:26px;border-radius:7px;border:1px solid rgba(148,163,184,.22);background:#1f2433;color:#e2e8f0;cursor:pointer;display:grid;place-items:center;font-size:13px;flex:none}\n  .account-history-act-btn.is-save{background:#4f46e5;border-color:#6366f1;color:#fff}\n\n  /* In-Workspace Quick Settings Dialog */\n  .account-settings-dialog{padding:0;border:0;background:transparent;max-width:min(500px,calc(100vw - 24px));width:100%;color:#f1f5f9;overflow:visible}\n  .account-settings-dialog::backdrop{background:rgba(3,6,15,.72);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}\n  .account-settings-card{display:grid;gap:16px;padding:22px;border-radius:20px;background:rgba(13,17,30,.96);border:1px solid rgba(129,140,248,.26);box-shadow:0 24px 64px rgba(0,0,0,.65)}\n  .account-settings-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}\n  .account-settings-head h2{margin:0;font:700 18px/1.25 var(--display);color:#f8fafc}\n  .account-settings-desc{margin:4px 0 0;font:400 12.5px/1.45 var(--sans);color:#94a3b8}\n  .account-settings-group{display:grid;gap:7px}\n  .account-settings-label-row{display:flex;align-items:center;justify-content:space-between;gap:8px}\n  .account-settings-label{font:600 12.5px/1.2 var(--sans);color:#cbd5e1}\n  .account-settings-count{font:500 11px/1 var(--mono);color:#94a3b8}\n  .account-seg-row{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:6px;padding:4px;border-radius:12px;background:rgba(255,255,255,.04);border:1px solid rgba(148,163,184,.16)}\n  .account-seg-btn{padding:8px 8px;border:0;border-radius:9px;background:transparent;color:#94a3b8;font:600 12.5px/1.2 var(--sans);cursor:pointer;transition:background .15s ease,color .15s ease,box-shadow .15s ease}\n  .account-seg-btn:hover{color:#e2e8f0;background:rgba(255,255,255,.05)}\n  .account-seg-btn[aria-checked=\"true\"]{background:linear-gradient(135deg,rgba(99,102,241,.4),rgba(14,165,233,.34));color:#ffffff;box-shadow:0 2px 10px rgba(79,70,229,.28)}\n  .account-settings-textarea{width:100%;padding:10px 12px;border-radius:12px;border:1px solid rgba(148,163,184,.24);background:rgba(7,10,20,.82);color:#f1f5f9;font:400 13.5px/1.5 var(--sans);resize:vertical;min-height:76px}\n  .account-settings-textarea:focus{outline:none;border-color:#818cf8;box-shadow:0 0 0 3px rgba(99,102,241,.22)}\n  .account-settings-hint{margin:0;font:400 11.5px/1.4 var(--sans);color:#94a3b8}\n  .account-settings-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:4px}\n  .account-settings-status{font:500 12px/1 var(--sans);color:#6ee7b7}\n  .account-settings-done{padding:9px 18px;border:0;border-radius:10px;background:linear-gradient(135deg,#6366f1,#0ea5e9);color:#ffffff;font:700 13px/1 var(--sans);cursor:pointer}\n  .account-settings-done:hover{filter:brightness(1.08)}\n\n  /* Floating Undo / Status Toast */\n  .account-toast{position:fixed;left:50%;bottom:26px;z-index:160;transform:translate(-50%,14px);opacity:0;display:inline-flex;align-items:center;gap:10px;max-width:min(460px,calc(100vw - 24px));padding:10px 14px;border-radius:14px;background:rgba(15,23,42,.95);border:1px solid rgba(129,140,248,.38);box-shadow:0 16px 40px rgba(0,0,0,.55);color:#f1f5f9;font:500 13px/1.35 var(--sans);transition:opacity .18s ease,transform .2s cubic-bezier(.22,1,.36,1)}\n  .account-toast.is-visible{opacity:1;transform:translate(-50%,0)}\n  .account-toast[hidden]{display:none}\n  .account-toast-action{padding:5px 11px;border-radius:8px;border:0;background:linear-gradient(135deg,#6366f1,#38bdf8);color:#fff;font:700 12px/1 var(--sans);cursor:pointer;flex:none}\n  .account-toast-close{border:0;background:transparent;color:#94a3b8;font-size:16px;line-height:1;cursor:pointer;padding:2px 4px}\n\n  /* Static Battery-Saver Background Mode */\n  html[data-bg-quality=\"minimal\"] .scifi-gl-canvas,html[data-bg-quality=\"minimal\"] .scifi-canvas,html[data-bg-quality=\"minimal\"] .scifi-layer{display:none!important}\n  html[data-bg-quality=\"minimal\"] .account-main{background:radial-gradient(ellipse at 50% 0%,#0f1526 0%,#070911 58%,#04060c 100%)!important}\n  html[data-bg-quality=\"minimal\"] .account-workspace[data-mode=\"task\"] .account-main{background:radial-gradient(ellipse at 50% 0%,#241142 0%,#120826 58%,#070411 100%)!important}\n\n  /* Light Mode styling for v2.1 components (System Light OR Manual Light override) */\n  @media(prefers-color-scheme:light){\n    .account-top-action{background:rgba(255,255,255,.82);border-color:rgba(99,102,241,.2);color:#334155}\n    .account-top-action:hover{background:#e0e7ff;color:#1e1b4b}\n    .account-websearch-btn,.account-imggen-btn{background:rgba(15,23,42,.04);border-color:rgba(15,23,42,.14);color:#475569}\n    .account-websearch-btn[aria-pressed=\"true\"]{background:rgba(14,165,233,.14);border-color:rgba(2,132,199,.45);color:#0369a1;box-shadow:none}\n    .account-imggen-btn[aria-pressed=\"true\"]{background:rgba(124,58,237,.12);border-color:rgba(124,58,237,.45);color:#6d28d9;box-shadow:none}\n    .account-msg-actions{border-top-color:rgba(15,23,42,.09)}\n    .account-msg-act-btn{background:rgba(15,23,42,.03);border-color:rgba(15,23,42,.1);color:#64748b}\n    .account-msg-act-btn:hover{background:rgba(99,102,241,.1);border-color:rgba(99,102,241,.3);color:#1e1b4b}\n    .account-msg-act-btn.is-active{background:rgba(16,185,129,.12);border-color:rgba(5,150,105,.35);color:#047857}\n    .account-user-edit-btn{background:rgba(15,23,42,.06);border-color:rgba(15,23,42,.16);color:#475569}\n    .account-user-message:hover .account-user-edit-btn,.account-user-edit-btn:focus-visible{background:rgba(99,102,241,.14);border-color:rgba(99,102,241,.36);color:#1e1b4b}\n    .account-truncated-banner{background:#fffbeb;border-color:#fcd34d;color:#92400e}\n    .account-continue-btn{background:linear-gradient(135deg,#f59e0b,#d97706);border-color:#d97706;color:#ffffff}\n    .account-continue-btn:hover{background:linear-gradient(135deg,#d97706,#b45309);box-shadow:0 4px 12px rgba(217,119,6,.28)}\n    .account-user-edit-input{background:#ffffff;color:#0f172a;border-color:#6366f1}\n    .account-code-block{background:#0f172a;border-color:#cbd5e1;box-shadow:0 6px 18px rgba(15,23,42,.08)}\n    .account-md-table-wrap{background:#ffffff;border-color:#cbd5e1}\n    .account-md-table th{background:#eef2ff;color:#1e1b4b}\n    .account-md-table td{color:#1e293b;border-bottom-color:#e2e8f0}\n    .account-math-block{background:#f8fafc;border-color:#cbd5e1;color:#0f172a}\n    .account-math-inline{color:#1e1b4b}\n    .account-sources-label{color:#0369a1}\n    .account-source-chip{background:#f0f9ff;border-color:#bae6fd;color:#0c4a6e}\n    .account-source-host{color:#0284c7}\n    .account-task-progress{background:rgba(139,92,246,.08);border-color:rgba(124,58,237,.26)}\n    .account-task-progress-head{color:#5b21b6}\n    .account-task-progress-pct{color:#6d28d9}\n    .account-task-progress-track{background:rgba(15,23,42,.09)}\n    .account-task-item{background:rgba(255,255,255,.88);border-color:rgba(124,58,237,.22)}\n    .account-task-ask-btn{background:rgba(124,58,237,.10);border-color:rgba(124,58,237,.28);color:#5b21b6}\n    .account-history-pin:hover,.account-history-rename:hover{background:#dce3d8;color:#1e293b}\n    .account-history-rename-input{background:#ffffff;color:#0f172a}\n    .account-settings-card{background:#ffffff;border-color:#cbd5e1;color:#0f172a;box-shadow:0 24px 60px rgba(15,23,42,.18)}\n    .account-settings-head h2,.account-settings-label{color:#0f172a}\n    .account-settings-desc,.account-settings-hint,.account-settings-count{color:#64748b}\n    .account-seg-row{background:#f1f5f9;border-color:#e2e8f0}\n    .account-seg-btn{color:#475569}\n    .account-seg-btn[aria-checked=\"true\"]{background:linear-gradient(135deg,#4f46e5,#0284c7);color:#ffffff}\n    .account-settings-textarea{background:#f8fafc;border-color:#cbd5e1;color:#0f172a}\n    .account-settings-status{color:#059669}\n    html[data-bg-quality=\"minimal\"] .account-main{background:radial-gradient(ellipse at 50% 0%,#e8eefb 0%,#f4f7fc 60%,#f8fafd 100%)!important}\n    html[data-bg-quality=\"minimal\"] .account-workspace[data-mode=\"task\"] .account-main{background:radial-gradient(ellipse at 50% 0%,#ebe3fc 0%,#f5f0ff 60%,#faf8ff 100%)!important}\n  }\n  @media(prefers-color-scheme:light) and (hover:hover) and (pointer:fine){\n    .account-history-actions{background:rgba(232,237,229,.96);border-color:#cfd8cc;box-shadow:-12px 0 14px rgba(238,241,233,.94)}\n  }\n\n  /* Explicit Manual Light Override (works even when OS is in Dark mode) */\n  html[data-theme=\"light\"]{color-scheme:light}\n  html[data-theme=\"light\"] .account-workspace{background:#f7f8f3!important;color:#1e293b!important}\n  html[data-theme=\"light\"] .account-sidebar{background:#eef2f7!important;border-right-color:#dbe3ee!important;color:#1e293b!important}\n  html[data-theme=\"light\"] .account-main{background:radial-gradient(ellipse at 50% 108%,#dde7fb 0%,#eef3fb 46%,#f7f9fd 100%)!important;color:#1e293b!important}\n  html[data-theme=\"light\"] .account-workspace[data-mode=\"task\"] .account-main{background:radial-gradient(ellipse at 50% 108%,#e5dcfa 0%,#f2ecfd 46%,#f9f6ff 100%)!important}\n  html[data-theme=\"light\"] .account-topbar,html[data-theme=\"light\"] .account-home-title,html[data-theme=\"light\"] .account-app-name{color:#0f172a!important}\n  html[data-theme=\"light\"] .account-home p,html[data-theme=\"light\"] .account-composer-meta,html[data-theme=\"light\"] .account-workspace-note{color:#475569!important;text-shadow:none!important}\n  html[data-theme=\"light\"] .account-new-chat,html[data-theme=\"light\"] .account-search,html[data-theme=\"light\"] .account-mode-item{background:#ffffff!important;border-color:#d8e1ec!important;color:#1e293b!important}\n  html[data-theme=\"light\"] .account-mode-item.active{background:#e0e7ff!important;border-color:#818cf8!important;color:#1e1b4b!important}\n  html[data-theme=\"light\"] .account-search input{color:#0f172a!important}\n  html[data-theme=\"light\"] .account-history-open{color:#1e293b!important}\n  html[data-theme=\"light\"] .account-history-open[aria-current=\"true\"]{background:#dfe8f6!important;color:#0f172a!important}\n  html[data-theme=\"light\"] .account-composer-shell{background:rgba(244,247,253,.88)!important;border-color:rgba(99,102,241,.24)!important;box-shadow:0 12px 32px rgba(30,41,82,.1)!important}\n  html[data-theme=\"light\"] .account-composer{background:#ffffff!important;border-color:rgba(99,102,241,.2)!important}\n  html[data-theme=\"light\"] .account-composer textarea{color:#0f172a!important}\n  html[data-theme=\"light\"] .account-effort-trigger{color:#334155!important}\n  html[data-theme=\"light\"] .account-user-message{background:rgba(234,240,252,.94)!important;border-color:rgba(99,102,241,.26)!important;color:#182036!important}\n  html[data-theme=\"light\"] .account-assistant-message{background:rgba(255,255,255,.92)!important;border-color:rgba(99,102,241,.18)!important;color:#182032!important;text-shadow:none!important}\n  html[data-theme=\"light\"] .account-top-action{background:rgba(255,255,255,.88);border-color:rgba(99,102,241,.22);color:#334155}\n  html[data-theme=\"light\"] .account-websearch-btn,html[data-theme=\"light\"] .account-imggen-btn{background:rgba(15,23,42,.04);border-color:rgba(15,23,42,.15);color:#475569}\n  html[data-theme=\"light\"] .account-websearch-btn[aria-pressed=\"true\"]{background:rgba(14,165,233,.14);border-color:rgba(2,132,199,.45);color:#0369a1}\n  html[data-theme=\"light\"] .account-imggen-btn[aria-pressed=\"true\"]{background:rgba(124,58,237,.12);border-color:rgba(124,58,237,.45);color:#6d28d9}\n  html[data-theme=\"light\"] .account-msg-act-btn{background:rgba(15,23,42,.04);border-color:rgba(15,23,42,.12);color:#475569}\n  html[data-theme=\"light\"] .account-settings-card{background:#ffffff;border-color:#cbd5e1;color:#0f172a}\n  html[data-theme=\"light\"] .account-settings-head h2,html[data-theme=\"light\"] .account-settings-label{color:#0f172a}\n  html[data-theme=\"light\"] .account-seg-row{background:#f1f5f9;border-color:#e2e8f0}\n  html[data-theme=\"light\"] .account-seg-btn{color:#475569}\n  html[data-theme=\"light\"] .account-seg-btn[aria-checked=\"true\"]{background:linear-gradient(135deg,#4f46e5,#0284c7);color:#ffffff}\n  html[data-theme=\"light\"] .account-settings-textarea{background:#f8fafc;border-color:#cbd5e1;color:#0f172a}\n  html[data-theme=\"light\"] .account-md-table-wrap{background:#ffffff;border-color:#cbd5e1}\n  html[data-theme=\"light\"] .account-md-table th{background:#eef2ff;color:#1e1b4b}\n  html[data-theme=\"light\"] .account-md-table td{color:#1e293b}\n  html[data-theme=\"light\"] .account-math-block{background:#f8fafc;border-color:#cbd5e1;color:#0f172a}\n  html[data-theme=\"light\"] .account-math-inline{color:#1e1b4b}\n  html[data-theme=\"light\"] .account-task-item{background:rgba(255,255,255,.90);border-color:rgba(124,58,237,.24)}\n  html[data-theme=\"light\"] .account-task-progress-head{color:#5b21b6}\n  html[data-theme=\"light\"] .account-source-chip{background:#f0f9ff;border-color:#bae6fd;color:#0c4a6e}\n  html[data-theme=\"light\"] .account-user-edit-btn{background:rgba(15,23,42,.06);border-color:rgba(15,23,42,.16);color:#475569}\n  html[data-theme=\"light\"] .account-truncated-banner{background:#fffbeb;border-color:#fcd34d;color:#92400e}\n  html[data-theme=\"light\"] .account-continue-btn{background:linear-gradient(135deg,#f59e0b,#d97706);border-color:#d97706;color:#ffffff}\n  html[data-theme=\"light\"] .account-popover{background:#ffffff;border-color:#cbd5e1;box-shadow:0 16px 40px rgba(15,23,42,.16)}\n  html[data-theme=\"light\"] .account-pop-head,html[data-theme=\"light\"] .account-pop-foot{color:#475569;border-color:#e2e8f0}\n  html[data-theme=\"light\"] .account-pop-item,html[data-theme=\"light\"] .account-effort-btn{color:#1e293b}\n  html[data-theme=\"light\"] .account-pop-copy b,html[data-theme=\"light\"] .account-effort-name{color:#0f172a}\n  html[data-theme=\"light\"] .account-pop-copy small,html[data-theme=\"light\"] .account-effort-sub{color:#475569}\n  html[data-theme=\"light\"] .account-pop-item:hover:not(:disabled),html[data-theme=\"light\"] .account-effort-btn:hover:not(:disabled),html[data-theme=\"light\"] .account-effort-btn[aria-checked=\"true\"]{background:#eef2ff;color:#1e1b4b}\n  html[data-theme=\"light\"] .account-profile-actions .account-signout{background:#ffffff;border-color:#cbd5e1;color:#334155}\n  html[data-theme=\"light\"] .account-profile-actions .account-signout:hover{background:#e0e7ff;border-color:#818cf8;color:#1e1b4b}\n  @media(hover:hover) and (pointer:fine){html[data-theme=\"light\"] .account-history-actions{background:rgba(238,242,247,.96);border-color:#cbd5e1;box-shadow:-12px 0 14px rgba(238,242,247,.95)}}\n\n  /* Explicit Manual Dark Override (works even when OS is in Light mode) */\n  html[data-theme=\"dark\"]{color-scheme:dark}\n  html[data-theme=\"dark\"] .account-workspace{background:#050609!important;color:#f1f5f9!important}\n  html[data-theme=\"dark\"] .account-sidebar{background:#0e1017!important;border-right-color:#202534!important;color:#e2e8f0!important}\n  html[data-theme=\"dark\"] .account-main{background:radial-gradient(ellipse at 50% 108%,#0d2544 0%,#071228 46%,#030816 100%)!important;color:#f1f5f9!important}\n  html[data-theme=\"dark\"] .account-workspace[data-mode=\"task\"] .account-main{background:radial-gradient(ellipse at 50% 108%,#1b153c 0%,#0c0c24 52%,#050714 100%)!important}\n  html[data-theme=\"dark\"] .account-topbar,html[data-theme=\"dark\"] .account-home-title,html[data-theme=\"dark\"] .account-app-name{color:#f8fafc!important}\n  html[data-theme=\"dark\"] .account-composer-shell{background:rgba(8,10,20,.82)!important;border-color:rgba(129,140,248,.22)!important}\n  html[data-theme=\"dark\"] .account-composer{background:rgba(16,19,32,.88)!important;border-color:rgba(148,163,184,.18)!important}\n  html[data-theme=\"dark\"] .account-composer textarea{color:#eef2ff!important}\n  html[data-theme=\"dark\"] .account-user-message{background:rgba(18,24,44,.88)!important;border-color:rgba(129,140,248,.28)!important;color:#f1f5f9!important}\n  html[data-theme=\"dark\"] .account-assistant-message{background:rgba(10,13,24,.78)!important;border-color:rgba(148,163,184,.18)!important;color:#eef2f8!important}\n  html[data-theme=\"dark\"] .account-settings-card{background:rgba(13,17,30,.96);border-color:rgba(129,140,248,.28);color:#f1f5f9}\n  html[data-theme=\"dark\"] .account-settings-head h2,html[data-theme=\"dark\"] .account-settings-label{color:#f8fafc}\n  html[data-theme=\"dark\"] .account-seg-row{background:rgba(255,255,255,.04);border-color:rgba(148,163,184,.16)}\n  html[data-theme=\"dark\"] .account-seg-btn{color:#94a3b8}\n  html[data-theme=\"dark\"] .account-settings-textarea{background:rgba(7,10,20,.82);border-color:rgba(148,163,184,.24);color:#f1f5f9}\n  html[data-theme=\"dark\"] .account-user-edit-btn{background:rgba(255,255,255,.06);border-color:rgba(148,163,184,.24);color:#cbd5e1}\n  html[data-theme=\"dark\"] .account-truncated-banner{background:rgba(245,158,11,.12);border-color:rgba(251,191,36,.36);color:#fde68a}\n  html[data-theme=\"dark\"] .account-continue-btn{background:linear-gradient(135deg,rgba(245,158,11,.3),rgba(234,88,12,.28));border-color:rgba(251,191,36,.56);color:#fef3c7}\n  html[data-theme=\"dark\"] .account-profile-actions .account-signout{background:rgba(255,255,255,.04);border-color:rgba(148,163,184,.18);color:#cbd5e1}\n  @media(hover:hover) and (pointer:fine){html[data-theme=\"dark\"] .account-history-actions{background:rgba(20,22,28,.95);border-color:rgba(148,163,184,.16);box-shadow:-12px 0 14px rgba(14,16,23,.94)}}\n\n/* ========== Optimized Interface Animations (v2.4) ========== */\n@media (prefers-reduced-motion: no-preference) {\n  .message-enter {\n    animation: chatdog-msg-enter 0.42s cubic-bezier(0.22, 1, 0.36, 1) both;\n  }\n  .account-user-message.message-enter {\n    animation-name: chatdog-msg-enter-user;\n  }\n  .account-assistant-message.message-enter {\n    animation-name: chatdog-msg-enter-assistant;\n  }\n}\n\n@keyframes chatdog-msg-enter-user {\n  from { opacity: 0; transform: translate3d(12px, 8px, 0) scale(0.97); }\n  to   { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }\n}\n@keyframes chatdog-msg-enter-assistant {\n  from { opacity: 0; transform: translate3d(-8px, 6px, 0) scale(0.98); }\n  to   { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }\n}\n\n/* Smooth hover & interaction polish (zero permanent GPU layer bloat) */\n.account-msg-act-btn,\n.account-user-edit-btn,\n.account-send,\n.account-tool-btn,\n.account-history button,\n.account-new-chat {\n  transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease, transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.18s ease;\n}\n/* Mobile visualViewport height sync */\n.account-workspace {\n  height: var(--chatdog-vvh, 100dvh);\n}\n/* Minimal / Static battery-saver mode disables glass backdrop blur compositing */\nhtml[data-bg-quality=\"minimal\"] .account-user-message,\nhtml[data-bg-quality=\"minimal\"] .account-assistant-message,\nhtml[data-bg-quality=\"minimal\"] .account-composer-shell {\n  backdrop-filter: none !important;\n  -webkit-backdrop-filter: none !important;\n}\n.account-msg-act-btn:hover,\n.account-user-edit-btn:hover {\n  transform: translateY(-1px);\n}\n.account-send.is-ready:hover,\n.account-tool-btn:hover {\n  transform: scale(1.05);\n}\n.account-send:active,\n.account-msg-act-btn:active,\n.account-user-edit-btn:active {\n  transform: scale(0.96);\n}\n\n/* Composer focus glow */\n.account-composer-shell {\n  transition: border-color 0.22s ease, box-shadow 0.28s cubic-bezier(0.22, 1, 0.36, 1);\n}\n.account-composer-shell:focus-within {\n  border-color: rgba(129, 140, 248, 0.45);\n  box-shadow: 0 0 0 3px rgba(129, 140, 248, 0.15), 0 16px 42px rgba(0, 0, 0, 0.52);\n}\n\n/* Sidebar & dialog polish */\n.account-sidebar {\n  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.22s ease;\n}\n#account-delete-dialog,\n.account-popover,\n.account-effort-menu {\n  transition: opacity 0.2s ease, transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n/* Reduced motion fallback */\n@media (prefers-reduced-motion: reduce) {\n  .message-enter,\n  .account-msg-act-btn,\n  .account-send,\n  .account-sidebar,\n  #account-delete-dialog {\n    animation: none !important;\n    transition: none !important;\n  }\n}\n\n/* Zero-reload in-page Shadow DOM Admin overlay host */\n#chatdog-admin-host {\n  position: fixed;\n  inset: 0;\n  z-index: 9800;\n  overflow-y: auto;\n  overflow-x: hidden;\n  overscroll-behavior: contain;\n  background: #050812;\n}\n#chatdog-admin-host[hidden] {\n  display: none !important;\n}\nhtml.chatdog-admin-open #account-workspace {\n  visibility: hidden;\n  pointer-events: none;\n}\n\n/* Shared cinema-video slide transition between ChatDOG and the admin studio. */\n#chatdog-route-transition {\n  position: fixed;\n  inset: 0;\n  z-index: 12000;\n  display: none;\n  place-items: center;\n  overflow: hidden;\n  color: #f8fafc;\n  background: #050812;\n  pointer-events: auto;\n  will-change: transform;\n}\n.chatdog-route-transition__video {\n  position: absolute;\n  inset: 0;\n  z-index: 0;\n  width: 100%;\n  height: 100%;\n  object-fit: cover;\n  object-position: center 26%;\n  filter: saturate(1.12) contrast(1.05) brightness(0.92);\n  transform: scale(1.02);\n  pointer-events: none;\n}\n.chatdog-route-transition__scrim {\n  position: absolute;\n  inset: 0;\n  z-index: 1;\n  background:\n    radial-gradient(ellipse at 50% 38%, rgba(5, 9, 20, .06) 0%, rgba(5, 9, 20, .34) 68%, rgba(4, 7, 15, .64) 100%),\n    linear-gradient(180deg, rgba(5, 8, 18, .22) 0%, rgba(5, 8, 18, .04) 44%, rgba(5, 8, 18, .66) 100%);\n  pointer-events: none;\n}\n#chatdog-route-transition::before {\n  content: \"\";\n  position: absolute;\n  inset: -22%;\n  z-index: 1;\n  background: radial-gradient(ellipse at 28% 38%, rgba(99, 102, 241, .1), transparent 48%), radial-gradient(ellipse at 72% 66%, rgba(34, 211, 238, .08), transparent 46%);\n  pointer-events: none;\n}\n.chatdog-route-transition__card {\n  position: relative;\n  z-index: 2;\n  align-self: end;\n  justify-self: center;\n  margin-bottom: clamp(26px, 6vh, 62px);\n  width: min(352px, calc(100% - 32px));\n  min-height: 92px;\n  padding: 16px 22px 16px 96px;\n  border: 1px solid rgba(203, 213, 225, .24);\n  border-radius: 24px;\n  background: rgba(7, 11, 22, .64);\n  backdrop-filter: blur(14px) saturate(1.3);\n  -webkit-backdrop-filter: blur(14px) saturate(1.3);\n  box-shadow: 0 22px 64px rgba(0, 0, 0, .56), inset 0 1px 0 rgba(255, 255, 255, .14);\n}\n.chatdog-route-transition__eyebrow {\n  margin: 0 0 14px;\n  color: #96dfff;\n  font: 600 10px/1.3 var(--mono);\n  letter-spacing: .23em;\n  text-shadow: 0 2px 10px rgba(0, 0, 0, .55);\n}\n.chatdog-route-transition__title {\n  margin: 0;\n  color: #f8fafc;\n  font-size: 20px;\n  font-weight: 650;\n  letter-spacing: -.025em;\n  text-shadow: 0 2px 14px rgba(0, 0, 0, .6);\n}\n.chatdog-route-transition__detail {\n  margin: 6px 0 18px;\n  color: #d6e2f5;\n  font-size: 13px;\n  text-shadow: 0 1px 10px rgba(0, 0, 0, .6);\n}\n.chatdog-route-transition__track {\n  height: 2px;\n  overflow: hidden;\n  border-radius: 999px;\n  background: rgba(148, 163, 184, .18);\n}\n.chatdog-route-transition__track span {\n  display: block;\n  width: 38%;\n  height: 100%;\n  border-radius: inherit;\n  background: linear-gradient(90deg, #818cf8, #38bdf8, #34d399);\n  animation: chatdogRouteProgress 1.35s cubic-bezier(.45, 0, .55, 1) infinite;\n}\nhtml[data-chatdog-route-transition=\"admin-leaving\"] #chatdog-route-transition,\nhtml[data-chatdog-route-transition=\"admin-entering\"] #chatdog-route-transition,\nhtml[data-chatdog-route-transition=\"admin-entered-reveal\"] #chatdog-route-transition,\nhtml[data-chatdog-route-transition=\"admin-exiting\"] #chatdog-route-transition,\nhtml[data-chatdog-route-transition=\"admin-exited-reveal\"] #chatdog-route-transition,\nhtml[data-chatdog-route-transition=\"admin-return\"] #chatdog-route-transition,\nhtml[data-chatdog-route-transition=\"admin-return-ready\"] #chatdog-route-transition {\n  display: grid;\n}\nhtml[data-chatdog-route-transition=\"admin-leaving\"] #chatdog-route-transition,\nhtml[data-chatdog-route-transition=\"admin-entering\"] #chatdog-route-transition {\n  animation: chatdogRouteCoverIn .42s cubic-bezier(.22, 1, .36, 1) both;\n}\nhtml[data-chatdog-route-transition=\"admin-entered-reveal\"] #chatdog-route-transition {\n  animation: chatdogRouteCoverOutLeft .44s cubic-bezier(.22, 1, .36, 1) both;\n  pointer-events: none;\n}\nhtml[data-chatdog-route-transition=\"admin-exiting\"] #chatdog-route-transition {\n  animation: chatdogRouteCoverInLeft .42s cubic-bezier(.22, 1, .36, 1) both;\n}\nhtml[data-chatdog-route-transition=\"admin-exited-reveal\"] #chatdog-route-transition {\n  animation: chatdogRouteCoverOut .44s cubic-bezier(.22, 1, .36, 1) both;\n  pointer-events: none;\n}\nhtml[data-chatdog-route-transition=\"admin-return\"] #chatdog-route-transition {\n  animation: chatdogRouteFailsafe 6.8s cubic-bezier(.22, 1, .36, 1) both;\n}\nhtml[data-chatdog-route-transition=\"admin-return-ready\"] #chatdog-route-transition {\n  animation: chatdogRouteCoverOut .44s cubic-bezier(.22, 1, .36, 1) both;\n  pointer-events: none;\n}\nhtml[data-chatdog-route-transition=\"admin-entered-reveal\"] .chatdog-route-transition__card {\n  animation: studioEnterRelease .32s cubic-bezier(.4, 0, .2, 1) both;\n}\nhtml[data-chatdog-route-transition=\"admin-exited-reveal\"] .chatdog-route-transition__card,\nhtml[data-chatdog-route-transition=\"admin-return-ready\"] .chatdog-route-transition__card {\n  animation: studioReturnRelease .32s cubic-bezier(.4, 0, .2, 1) both;\n}\n@keyframes studioEnterRelease {\n  to { opacity: 0; transform: translate3d(0, -12px, 0) scale(1.04); }\n}\n@keyframes studioReturnRelease {\n  to { opacity: 0; transform: translate3d(0, 12px, 0) scale(.9); }\n}\nhtml[data-chatdog-route-transition=\"admin-leaving\"] .account-workspace,\nhtml[data-chatdog-route-transition=\"admin-entering\"] .account-workspace {\n  transform: translate3d(-6%, 0, 0) scale(.98);\n  opacity: .72;\n  transition: transform .42s cubic-bezier(.22, 1, .36, 1), opacity .36s ease;\n  will-change: transform, opacity;\n}\nhtml[data-chatdog-route-transition=\"admin-leaving\"] .chatdog-route-transition__return,\nhtml[data-chatdog-route-transition=\"admin-entering\"] .chatdog-route-transition__return,\nhtml[data-chatdog-route-transition=\"admin-entered-reveal\"] .chatdog-route-transition__return,\nhtml[data-chatdog-route-transition=\"admin-exiting\"] .chatdog-route-transition__enter,\nhtml[data-chatdog-route-transition=\"admin-exited-reveal\"] .chatdog-route-transition__enter,\nhtml[data-chatdog-route-transition=\"admin-return\"] .chatdog-route-transition__enter,\nhtml[data-chatdog-route-transition=\"admin-return-ready\"] .chatdog-route-transition__enter {\n  display: none;\n}\n@keyframes chatdogRouteProgress {\n  from { transform: translateX(-110%); }\n  to { transform: translateX(370%); }\n}\n@keyframes chatdogRouteCoverIn {\n  from { transform: translate3d(100%, 0, 0); }\n  to { transform: translate3d(0, 0, 0); }\n}\n@keyframes chatdogRouteCoverInLeft {\n  from { transform: translate3d(-100%, 0, 0); }\n  to { transform: translate3d(0, 0, 0); }\n}\nhtml[data-chatdog-route-transition=\"admin-leaving\"] .chatdog-route-transition__card,\nhtml[data-chatdog-route-transition=\"admin-entering\"] .chatdog-route-transition__card,\nhtml[data-chatdog-route-transition=\"admin-exiting\"] .chatdog-route-transition__card {\n  animation: studioFocus .3s cubic-bezier(.22, 1, .36, 1) both;\n}\n@keyframes studioFocus {\n  from { opacity: 0; transform: translate3d(0, 12px, 0) scale(.94); }\n  to { opacity: 1; transform: none; }\n}\n@keyframes chatdogRouteCoverOut {\n  from { transform: translate3d(0, 0, 0); }\n  to { transform: translate3d(100%, 0, 0); }\n}\n@keyframes chatdogRouteCoverOutLeft {\n  from { transform: translate3d(0, 0, 0); }\n  to { transform: translate3d(-100%, 0, 0); }\n}\n@keyframes chatdogRouteFailsafe {\n  0%, 82% { opacity: 1; }\n  100% { opacity: 0; visibility: hidden; }\n}\n@media (prefers-reduced-motion: reduce) {\n  #chatdog-route-transition,\n  #chatdog-route-transition * {\n    animation: none !important;\n    transition: none !important;\n  }\n  html[data-chatdog-route-transition=\"admin-leaving\"] .account-workspace,\n  html[data-chatdog-route-transition=\"admin-entering\"] .account-workspace {\n    transform: none;\n    opacity: 1;\n    transition: none !important;\n  }\n}\n\nhtml[data-chatdog-route-transition] .chatdog-route-transition__card {\n  box-sizing: border-box;\n  display: flex;\n  flex-direction: column;\n  justify-content: center;\n  text-align: left;\n  padding: 16px 22px 16px 96px;\n}\nhtml[data-chatdog-route-transition] .chatdog-route-transition__card::before,\nhtml[data-chatdog-route-transition] .chatdog-route-transition__card::after {\n  content: \"\";\n  display: block;\n  border-radius: 50%;\n  pointer-events: none;\n}\nhtml[data-chatdog-route-transition] .chatdog-route-transition__card::before {\n  position: absolute;\n  left: 16px;\n  top: 50%;\n  margin-top: -32px;\n  width: 64px;\n  height: 64px;\n  background: conic-gradient(from 30deg, #5af5ff, #666bff 27%, #ff65cd 48%, #754aff 65%, #3fffc2 88%, #5af5ff);\n  box-shadow: 0 0 0 1px #ffffff24, 0 0 16px #37caff55, 0 0 38px #8761ff60;\n}\nhtml[data-chatdog-route-transition] .chatdog-route-transition__card::after {\n  position: absolute;\n  left: 19px;\n  top: 50%;\n  margin-top: -29px;\n  width: 58px;\n  height: 58px;\n  box-sizing: border-box;\n  border: 3px solid #0c1221;\n  background:\n    linear-gradient(160deg, #fff2, transparent 35%, transparent 74%, #0a102433),\n    #0c1221 url(\"/chatdog-mark.png\") center/cover no-repeat;\n  background-clip: padding-box;\n  box-shadow: inset 0 0 0 1px #ffffff80, inset 0 -3px 7px #070b1326, 0 0 0 1px #ffffff36;\n}\nhtml[data-chatdog-route-transition] .chatdog-route-transition__eyebrow {\n  color: #96dfff;\n  letter-spacing: .2em;\n  margin: 0 0 3px;\n  font: 600 9.5px/1.25 ui-monospace, monospace;\n}\nhtml[data-chatdog-route-transition] .chatdog-route-transition__title {\n  font: 650 18px/1.3 system-ui, sans-serif;\n}\nhtml[data-chatdog-route-transition] .chatdog-route-transition__detail {\n  margin: 3px 0 0;\n  font: 400 12.5px/1.4 system-ui, sans-serif;\n  color: #d6e2f5;\n}\nhtml[data-chatdog-route-transition] .chatdog-route-transition__track {\n  display: none;\n}\n@media (prefers-reduced-motion: no-preference) {\n  html[data-chatdog-route-transition] .chatdog-route-transition__card::before {\n    animation: studioOrbit 1.8s linear var(--orbit-offset, 0ms) infinite;\n  }\n  html[data-studio-static] .chatdog-route-transition__card::before {\n    animation: none;\n  }\n}\n@keyframes studioOrbit {\n  to { transform: rotate(1turn); }\n}\n\n/* =========================================================================\n   ChatDOG v2.9.0 — Flagship UX: Live Char Counter, Floating Scroll-to-Bottom\n   Pill, Topbar Command Trigger & Spotlight Cmd/Ctrl+K Command Palette\n   ========================================================================= */\n.account-composer-meta {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n}\n.account-char-counter {\n  margin-left: auto;\n  flex: none;\n  font: 500 11px/1 var(--mono);\n  font-variant-numeric: tabular-nums;\n  color: rgba(148, 163, 184, 0.72);\n  letter-spacing: 0.02em;\n  pointer-events: none;\n  user-select: none;\n  transition: color 0.16s ease;\n}\n.account-char-counter.is-warn {\n  color: #fb7185;\n  font-weight: 700;\n}\n\n/* Topbar Quick Command Trigger Pill */\n.account-cmd-trigger {\n  height: 34px;\n  padding: 0 10px;\n  border-radius: 10px;\n  border: 1px solid rgba(148, 163, 184, 0.22);\n  background: rgba(15, 23, 42, 0.56);\n  color: #cbd5e1;\n  display: inline-flex;\n  align-items: center;\n  gap: 7px;\n  font: 500 12px/1 var(--sans);\n  cursor: pointer;\n  transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease, transform 0.12s ease;\n}\n.account-cmd-trigger:hover {\n  background: rgba(99, 102, 241, 0.22);\n  border-color: rgba(129, 140, 248, 0.52);\n  color: #f8fafc;\n}\n.account-cmd-trigger:active {\n  transform: scale(0.96);\n}\n.account-cmd-kbd {\n  font: 600 10.5px/1 var(--mono);\n  padding: 2px 5px;\n  border-radius: 5px;\n  background: rgba(255, 255, 255, 0.08);\n  border: 1px solid rgba(255, 255, 255, 0.14);\n  color: #e2e8f0;\n  letter-spacing: 0.03em;\n}\n@media (max-width: 560px) {\n  .account-cmd-kbd {\n    display: none;\n  }\n  .account-cmd-trigger {\n    width: 34px;\n    padding: 0;\n    justify-content: center;\n  }\n}\n\n/* Floating Scroll-to-Bottom Pill */\n.account-scroll-bottom-btn {\n  grid-area: 2 / 1;\n  align-self: end;\n  justify-self: center;\n  margin-bottom: 14px;\n  z-index: 15;\n  display: inline-flex;\n  align-items: center;\n  gap: 7px;\n  height: 36px;\n  padding: 0 11px;\n  border-radius: 999px;\n  border: 1px solid rgba(129, 140, 248, 0.42);\n  background: rgba(12, 16, 32, 0.94);\n  color: #eef2ff;\n  font: 600 12px/1 var(--sans);\n  cursor: pointer;\n  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.48), 0 0 18px rgba(99, 102, 241, 0.22);\n  opacity: 0;\n  transform: translateY(8px) scale(0.94);\n  transition: opacity 0.18s ease, transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.16s ease, border-color 0.16s ease;\n}\n.account-scroll-bottom-btn.is-visible {\n  opacity: 1;\n  transform: translateY(0) scale(1);\n}\n.account-scroll-bottom-btn:hover {\n  background: rgba(30, 41, 78, 0.94);\n  border-color: rgba(165, 180, 252, 0.68);\n  transform: translateY(-2px) scale(1.02);\n}\n.account-scroll-bottom-btn.has-new {\n  border-color: rgba(52, 211, 153, 0.66);\n  background: linear-gradient(135deg, rgba(16, 185, 129, 0.28), rgba(14, 165, 233, 0.26)), rgba(10, 18, 28, 0.92);\n  color: #ecfdf5;\n  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.5), 0 0 22px rgba(52, 211, 153, 0.32);\n}\n.account-scroll-bottom-label {\n  padding-right: 3px;\n  white-space: nowrap;\n}\n.account-scroll-bottom-btn[hidden] {\n  display: none !important;\n}\n\n/* Spotlight Cmd/Ctrl+K Command Palette */\n.account-cmd-dialog {\n  padding: 0;\n  margin: min(12vh, 96px) auto auto;\n  width: min(580px, calc(100vw - 24px));\n  max-height: min(72vh, 520px);\n  border: 0;\n  background: transparent;\n  overflow: visible;\n  color: #f1f5f9;\n}\n.account-cmd-dialog::backdrop {\n  background: rgba(3, 6, 16, 0.64);\n  backdrop-filter: blur(8px);\n  -webkit-backdrop-filter: blur(8px);\n}\n.account-cmd-card {\n  display: flex;\n  flex-direction: column;\n  max-height: min(72vh, 520px);\n  border-radius: 18px;\n  overflow: hidden;\n  background: rgba(13, 17, 30, 0.96);\n  border: 1px solid rgba(129, 140, 248, 0.34);\n  box-shadow: 0 28px 80px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(255, 255, 255, 0.05) inset;\n}\n.account-cmd-head {\n  display: flex;\n  align-items: center;\n  gap: 11px;\n  padding: 13px 16px;\n  border-bottom: 1px solid rgba(148, 163, 184, 0.16);\n  color: #94a3b8;\n}\n.account-cmd-input {\n  flex: 1;\n  min-width: 0;\n  border: 0;\n  outline: 0;\n  background: transparent;\n  color: #f8fafc;\n  font: 500 15px/1.4 var(--sans);\n}\n.account-cmd-input::placeholder {\n  color: #7c879c;\n}\n.account-cmd-esc {\n  flex: none;\n  padding: 3px 6px;\n  border-radius: 6px;\n  border: 1px solid rgba(148, 163, 184, 0.24);\n  background: rgba(255, 255, 255, 0.05);\n  color: #94a3b8;\n  font: 600 10px/1 var(--mono);\n}\n.account-cmd-list {\n  flex: 1;\n  min-height: 0;\n  overflow-y: auto;\n  padding: 8px;\n  display: grid;\n  gap: 2px;\n  overscroll-behavior: contain;\n}\n.account-cmd-group {\n  padding: 8px 10px 4px;\n  font: 600 10.5px/1.2 var(--mono);\n  letter-spacing: 0.09em;\n  text-transform: uppercase;\n  color: #7c8aa3;\n}\n.account-cmd-item {\n  width: 100%;\n  display: flex;\n  align-items: center;\n  gap: 11px;\n  padding: 9px 11px;\n  border: 1px solid transparent;\n  border-radius: 11px;\n  background: transparent;\n  color: #e2e8f0;\n  text-align: left;\n  font: 500 13.5px/1.35 var(--sans);\n  cursor: pointer;\n  transition: background-color 0.12s ease, border-color 0.12s ease, color 0.12s ease;\n}\n.account-cmd-item.is-active,\n.account-cmd-item:hover:not(:disabled) {\n  background: rgba(99, 102, 241, 0.18);\n  border-color: rgba(129, 140, 248, 0.36);\n  color: #ffffff;\n}\n.account-cmd-item:disabled {\n  opacity: 0.45;\n  cursor: not-allowed;\n}\n.account-cmd-item-icon {\n  width: 24px;\n  height: 24px;\n  flex: none;\n  display: grid;\n  place-items: center;\n  border-radius: 7px;\n  background: rgba(255, 255, 255, 0.06);\n  font-size: 13px;\n}\n.account-cmd-item-copy {\n  flex: 1;\n  min-width: 0;\n  display: grid;\n  gap: 2px;\n}\n.account-cmd-item-title {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.account-cmd-item-sub {\n  font-size: 11.5px;\n  color: #94a3b8;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.account-cmd-item-badge {\n  flex: none;\n  padding: 3px 7px;\n  border-radius: 7px;\n  background: rgba(255, 255, 255, 0.06);\n  border: 1px solid rgba(148, 163, 184, 0.2);\n  color: #a5b4fc;\n  font: 600 10.5px/1 var(--mono);\n  white-space: nowrap;\n}\n.account-cmd-empty {\n  padding: 28px 16px;\n  text-align: center;\n  color: #8b96ab;\n  font: 500 13px/1.4 var(--sans);\n}\n.account-cmd-footer {\n  padding: 9px 16px;\n  border-top: 1px solid rgba(148, 163, 184, 0.14);\n  background: rgba(255, 255, 255, 0.02);\n  color: #7c8aa3;\n  font: 500 11px/1.2 var(--mono);\n}\n\n/* Light theme support (system & manual override) */\n@media (prefers-color-scheme: light) {\n  .account-char-counter { color: #64748b; }\n  .account-char-counter.is-warn { color: #dc2626; }\n  .account-cmd-trigger { background: rgba(255, 255, 255, 0.88); border-color: rgba(99, 102, 241, 0.22); color: #334155; }\n  .account-cmd-trigger:hover { background: #eef2ff; border-color: #818cf8; color: #1e1b4b; }\n  .account-cmd-kbd { background: #f1f5f9; border-color: #cbd5e1; color: #334155; }\n  .account-scroll-bottom-btn { background: rgba(255, 255, 255, 0.94); border-color: rgba(99, 102, 241, 0.32); color: #1e293b; box-shadow: 0 10px 24px rgba(15, 23, 42, 0.14); }\n  .account-scroll-bottom-btn:hover { background: #eef2ff; border-color: #6366f1; }\n  .account-scroll-bottom-btn.has-new { background: linear-gradient(135deg, #ecfdf5, #e0f2fe); border-color: #10b981; color: #065f46; }\n  .account-cmd-card { background: #ffffff; border-color: #cbd5e1; color: #0f172a; box-shadow: 0 24px 60px rgba(15, 23, 42, 0.2); }\n  .account-cmd-head { border-bottom-color: #e2e8f0; color: #64748b; }\n  .account-cmd-input { color: #0f172a; }\n  .account-cmd-esc { background: #f1f5f9; border-color: #cbd5e1; color: #475569; }\n  .account-cmd-item { color: #1e293b; }\n  .account-cmd-item.is-active, .account-cmd-item:hover:not(:disabled) { background: #eef2ff; border-color: #a5b4fc; color: #1e1b4b; }\n  .account-cmd-item-icon { background: #f1f5f9; }\n  .account-cmd-item-badge { background: #f1f5f9; border-color: #cbd5e1; color: #4338ca; }\n  .account-cmd-footer { border-top-color: #e2e8f0; background: #f8fafc; color: #64748b; }\n}\nhtml[data-theme=\"light\"] .account-char-counter { color: #64748b; }\nhtml[data-theme=\"light\"] .account-char-counter.is-warn { color: #dc2626; }\nhtml[data-theme=\"light\"] .account-cmd-trigger { background: rgba(255, 255, 255, 0.9); border-color: rgba(99, 102, 241, 0.24); color: #334155; }\nhtml[data-theme=\"light\"] .account-cmd-kbd { background: #f1f5f9; border-color: #cbd5e1; color: #334155; }\nhtml[data-theme=\"light\"] .account-scroll-bottom-btn { background: rgba(255, 255, 255, 0.95); border-color: rgba(99, 102, 241, 0.34); color: #1e293b; box-shadow: 0 10px 24px rgba(15, 23, 42, 0.14); }\nhtml[data-theme=\"light\"] .account-scroll-bottom-btn.has-new { background: linear-gradient(135deg, #ecfdf5, #e0f2fe); border-color: #10b981; color: #065f46; }\nhtml[data-theme=\"light\"] .account-cmd-card { background: #ffffff; border-color: #cbd5e1; color: #0f172a; }\nhtml[data-theme=\"light\"] .account-cmd-head { border-bottom-color: #e2e8f0; color: #64748b; }\nhtml[data-theme=\"light\"] .account-cmd-input { color: #0f172a; }\nhtml[data-theme=\"light\"] .account-cmd-esc { background: #f1f5f9; border-color: #cbd5e1; color: #475569; }\nhtml[data-theme=\"light\"] .account-cmd-item { color: #1e293b; }\nhtml[data-theme=\"light\"] .account-cmd-item.is-active, html[data-theme=\"light\"] .account-cmd-item:hover:not(:disabled) { background: #eef2ff; border-color: #a5b4fc; color: #1e1b4b; }\nhtml[data-theme=\"light\"] .account-cmd-item-icon { background: #f1f5f9; }\nhtml[data-theme=\"light\"] .account-cmd-item-badge { background: #f1f5f9; border-color: #cbd5e1; color: #4338ca; }\nhtml[data-theme=\"light\"] .account-cmd-footer { border-top-color: #e2e8f0; background: #f8fafc; color: #64748b; }\n\nhtml[data-theme=\"dark\"] .account-cmd-card { background: rgba(13, 17, 30, 0.96); border-color: rgba(129, 140, 248, 0.34); color: #f1f5f9; }\nhtml[data-theme=\"dark\"] .account-cmd-head { border-bottom-color: rgba(148, 163, 184, 0.16); color: #94a3b8; }\nhtml[data-theme=\"dark\"] .account-cmd-input { color: #f8fafc; }\nhtml[data-theme=\"dark\"] .account-cmd-item { color: #e2e8f0; }\nhtml[data-theme=\"dark\"] .account-cmd-item.is-active, html[data-theme=\"dark\"] .account-cmd-item:hover:not(:disabled) { background: rgba(99, 102, 241, 0.22); border-color: rgba(129, 140, 248, 0.42); color: #ffffff; }\nhtml[data-theme=\"dark\"] .account-cmd-footer { border-top-color: rgba(148, 163, 184, 0.14); background: rgba(255, 255, 255, 0.02); color: #7c8aa3; }\nhtml[data-theme=\"dark\"] .account-scroll-bottom-btn { background: rgba(12, 16, 32, 0.9); border-color: rgba(129, 140, 248, 0.44); color: #eef2ff; }\nhtml[data-theme=\"dark\"] .account-cmd-trigger { background: rgba(15, 23, 42, 0.62); border-color: rgba(148, 163, 184, 0.24); color: #cbd5e1; }\nhtml[data-theme=\"dark\"] .account-cmd-kbd { background: rgba(255, 255, 255, 0.08); border-color: rgba(255, 255, 255, 0.14); color: #e2e8f0; }\n\n/* =========================================================================\n   ChatDOG v2.9.2 — Cloudflare Turnstile Anti-Bot Verification Container\n   ========================================================================= */\n.account-turnstile-field {\n  display: grid;\n  gap: 7px;\n  padding: 10px 12px;\n  border-radius: 13px;\n  border: 1px solid rgba(148, 163, 184, 0.2);\n  background: rgba(15, 23, 42, 0.56);\n  transition: border-color 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease;\n}\n.account-turnstile-field[hidden] {\n  display: none !important;\n}\n.account-turnstile-field.is-attention {\n  border-color: rgba(251, 113, 133, 0.72);\n  box-shadow: 0 0 0 3px rgba(251, 113, 133, 0.18);\n}\n.account-turnstile-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n}\n.account-turnstile-label {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  font: 600 11.5px/1.3 var(--sans);\n  letter-spacing: 0.02em;\n  color: #cbd5e1;\n}\n.account-turnstile-label::before {\n  content: \"\";\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n  background: #34d399;\n  box-shadow: 0 0 8px rgba(52, 211, 153, 0.75);\n  flex: none;\n}\n.account-turnstile-retry {\n  padding: 3px 9px;\n  border-radius: 999px;\n  border: 1px solid rgba(129, 140, 248, 0.36);\n  background: rgba(99, 102, 241, 0.16);\n  color: #c7d2fe;\n  font: 600 11px/1.2 var(--sans);\n  cursor: pointer;\n  transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease;\n}\n.account-turnstile-retry:hover {\n  background: rgba(99, 102, 241, 0.3);\n  border-color: rgba(165, 180, 252, 0.65);\n  color: #ffffff;\n}\n.account-turnstile-retry[hidden] {\n  display: none !important;\n}\n.account-turnstile-host {\n  min-height: 65px;\n  width: 100%;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  overflow-x: auto;\n}\n.account-turnstile-host > div,\n.account-turnstile-host iframe {\n  max-width: 100% !important;\n}\n.account-turnstile-hint {\n  margin: 0;\n  font: 500 11.5px/1.45 var(--sans);\n  color: #94a3b8;\n}\n.account-turnstile-hint.is-error {\n  color: #fda4af;\n}\n.account-turnstile-hint[hidden] {\n  display: none !important;\n}\n@media (prefers-color-scheme: light) {\n  .account-turnstile-field {\n    background: #f8faff;\n    border-color: #dbe4f3;\n  }\n  .account-turnstile-label {\n    color: #334155;\n  }\n  .account-turnstile-retry {\n    background: #eef2ff;\n    border-color: #c7d2fe;\n    color: #4338ca;\n  }\n  .account-turnstile-retry:hover {\n    background: #e0e7ff;\n    border-color: #818cf8;\n    color: #1e1b4b;\n  }\n  .account-turnstile-hint {\n    color: #64748b;\n  }\n  .account-turnstile-hint.is-error {\n    color: #be123c;\n  }\n}\nhtml[data-theme=\"light\"] .account-turnstile-field {\n  background: #f8faff;\n  border-color: #dbe4f3;\n}\nhtml[data-theme=\"light\"] .account-turnstile-label {\n  color: #334155;\n}\nhtml[data-theme=\"light\"] .account-turnstile-retry {\n  background: #eef2ff;\n  border-color: #c7d2fe;\n  color: #4338ca;\n}\nhtml[data-theme=\"light\"] .account-turnstile-hint {\n  color: #64748b;\n}\nhtml[data-theme=\"light\"] .account-turnstile-hint.is-error {\n  color: #be123c;\n}\nhtml[data-theme=\"dark\"] .account-turnstile-field {\n  background: rgba(15, 23, 42, 0.56);\n  border-color: rgba(148, 163, 184, 0.2);\n}\nhtml[data-theme=\"dark\"] .account-turnstile-label {\n  color: #cbd5e1;\n}\nhtml[data-theme=\"dark\"] .account-turnstile-retry {\n  background: rgba(99, 102, 241, 0.16);\n  border-color: rgba(129, 140, 248, 0.36);\n  color: #c7d2fe;\n}\nhtml[data-theme=\"dark\"] .account-turnstile-hint {\n  color: #94a3b8;\n}\nhtml[data-theme=\"dark\"] .account-turnstile-hint.is-error {\n  color: #fda4af;\n}\n\n/* =========================================================================\n   ChatDOG v2.9.3 — Mobile / iPad Soft-Keyboard & Touch Drawer Polish\n   ========================================================================= */\n.account-thread,\n.account-history {\n  touch-action: pan-y;\n  -webkit-overflow-scrolling: touch;\n}\n.account-sidebar,\n.account-sidebar-backdrop {\n  overscroll-behavior: contain;\n}\n@media (max-width: 720px) {\n  .account-workspace {\n    height: 100dvh;\n    min-height: 0;\n  }\n  .account-composer-position {\n    padding-bottom: env(safe-area-inset-bottom, 0px);\n  }\n}\n\n/* =========================================================================\n   ChatDOG v2.9.6 — Extreme FPS GPU Containment, Off-Screen Virtualization\n   & Live Real-Time FPS / DRS Telemetry Pill\n   ========================================================================= */\n.account-thread {\n  contain: layout style;\n}\n.account-thread > .account-user-message,\n.account-thread > .account-assistant-message:not([data-streaming-bubble=\"true\"]) {\n  content-visibility: auto;\n  contain-intrinsic-size: auto 96px;\n}\n.account-scifi-bg .scifi-gl-canvas,\n.account-scifi-bg .scifi-canvas {\n  transform: translateZ(0);\n}\n.account-fps-pill {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  height: 28px;\n  padding: 0 9px;\n  border-radius: 999px;\n  border: 1px solid rgba(52, 211, 153, 0.36);\n  background: rgba(8, 18, 28, 0.88);\n  color: #a7f3d0;\n  font: 700 10.5px/1 var(--mono);\n  font-variant-numeric: tabular-nums;\n  letter-spacing: 0.03em;\n  white-space: nowrap;\n  user-select: none;\n}\n.account-fps-pill[hidden] {\n  display: none !important;\n}\n.account-fps-pill[data-tier=\"mid\"] {\n  border-color: rgba(251, 191, 36, 0.42);\n  color: #fde68a;\n}\n.account-fps-pill[data-tier=\"low\"] {\n  border-color: rgba(251, 113, 133, 0.48);\n  color: #fecdd3;\n}\n@media (prefers-color-scheme: light) {\n  .account-fps-pill {\n    background: rgba(240, 253, 244, 0.94);\n    border-color: #6ee7b7;\n    color: #065f46;\n  }\n  .account-fps-pill[data-tier=\"mid\"] {\n    background: #fffbeb;\n    border-color: #fcd34d;\n    color: #92400e;\n  }\n  .account-fps-pill[data-tier=\"low\"] {\n    background: #fff1f2;\n    border-color: #fda4af;\n    color: #9f1239;\n  }\n}\nhtml[data-theme=\"light\"] .account-fps-pill {\n  background: rgba(240, 253, 244, 0.94);\n  border-color: #6ee7b7;\n  color: #065f46;\n}\nhtml[data-theme=\"dark\"] .account-fps-pill {\n  background: rgba(8, 18, 28, 0.88);\n  border-color: rgba(52, 211, 153, 0.36);\n  color: #a7f3d0;\n}\n\n/* ChatDOG v2.10.2 — DOG Bark Image Cards, Diffusion Stage Animation & Lightbox */\n.account-wait-card[data-effort=\"image\"] {\n  min-width: min(320px, calc(100vw - 88px));\n  max-width: 480px;\n  border-color: rgba(129, 140, 248, 0.36);\n  background: linear-gradient(155deg, rgba(16, 22, 42, 0.96), rgba(14, 12, 30, 0.98));\n  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.44), 0 0 28px rgba(56, 189, 248, 0.12);\n}\n.account-wait-card[data-effort=\"image\"] .account-wait-rail::after {\n  width: 58%;\n  left: -58%;\n  background: linear-gradient(90deg, transparent, #38bdf8, #c084fc, #f472b6, transparent);\n  animation: chatdog-wait-sweep 1.45s ease-in-out infinite;\n}\n.account-wait-card[data-effort=\"image\"] .account-wait-badge {\n  background: linear-gradient(135deg, rgba(56, 189, 248, 0.24), rgba(168, 85, 247, 0.24));\n  border-color: rgba(167, 139, 250, 0.5);\n  color: #e9d5ff;\n}\n.account-wait-card[data-effort=\"image\"] .account-wait-label {\n  background-image: linear-gradient(90deg, #93c5fd 0%, #f5d0fe 48%, #ffffff 62%, #93c5fd 100%);\n  animation-duration: 1.75s;\n}\n.account-wait-palette {\n  position: relative;\n  width: 22px;\n  height: 22px;\n  display: grid;\n  place-items: center;\n}\n.account-wait-palette::before {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  border-radius: 50%;\n  background: conic-gradient(#38bdf8, #818cf8, #c084fc, #f472b6, #38bdf8);\n  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 2.5px));\n  mask: radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 2.5px));\n  animation: chatdog-wait-spin 1.15s linear infinite;\n}\n.account-wait-palette i {\n  width: 8px;\n  height: 8px;\n  border-radius: 50%;\n  background: radial-gradient(circle, #ffffff 0%, #38bdf8 55%, #a855f7 100%);\n  box-shadow: 0 0 10px rgba(56, 189, 248, 0.85);\n  animation: chatdog-wait-core 1.25s ease-in-out infinite;\n}\n.account-wait-artframe {\n  position: relative;\n  height: 158px;\n  border-radius: 13px;\n  overflow: hidden;\n  border: 1px solid rgba(148, 163, 184, 0.2);\n  background: radial-gradient(circle at 30% 25%, rgba(56, 189, 248, 0.14), rgba(10, 14, 28, 0.92) 70%);\n  display: flex;\n  flex-direction: column;\n  justify-content: flex-end;\n  padding: 10px 12px;\n}\n.account-wait-artframe-grid {\n  position: absolute;\n  inset: 0;\n  background-image:\n    linear-gradient(rgba(148, 163, 184, 0.08) 1px, transparent 1px),\n    linear-gradient(90deg, rgba(148, 163, 184, 0.08) 1px, transparent 1px);\n  background-size: 24px 24px;\n  mask-image: radial-gradient(ellipse at center, #000 40%, transparent 95%);\n}\n.account-wait-orb {\n  position: absolute;\n  border-radius: 50%;\n  filter: blur(22px);\n  opacity: 0.72;\n  will-change: transform, opacity;\n}\n.account-wait-orb.is-a {\n  width: 140px;\n  height: 140px;\n  left: -18px;\n  top: -22px;\n  background: radial-gradient(circle, rgba(56, 189, 248, 0.72), rgba(56, 189, 248, 0));\n  animation: chatdog-bark-orb-a 3.2s ease-in-out infinite alternate;\n}\n.account-wait-orb.is-b {\n  width: 156px;\n  height: 156px;\n  right: -24px;\n  top: -12px;\n  background: radial-gradient(circle, rgba(192, 132, 252, 0.68), rgba(192, 132, 252, 0));\n  animation: chatdog-bark-orb-b 3.8s ease-in-out infinite alternate;\n}\n.account-wait-orb.is-c {\n  width: 132px;\n  height: 132px;\n  left: 34%;\n  bottom: -36px;\n  background: radial-gradient(circle, rgba(244, 114, 182, 0.6), rgba(244, 114, 182, 0));\n  animation: chatdog-bark-orb-c 2.9s ease-in-out infinite alternate;\n}\n.account-wait-scan {\n  position: absolute;\n  left: 0;\n  right: 0;\n  top: -28px;\n  height: 44px;\n  background: linear-gradient(180deg, transparent 0%, rgba(56, 189, 248, 0.24) 55%, rgba(232, 121, 249, 0.45) 94%, rgba(255, 255, 255, 0.8) 100%);\n  border-bottom: 1.5px solid rgba(186, 230, 253, 0.85);\n  box-shadow: 0 4px 16px rgba(56, 189, 248, 0.35);\n  will-change: transform;\n  animation: chatdog-bark-scan 2.2s cubic-bezier(0.42, 0, 0.58, 1) infinite;\n}\n.account-wait-sparks {\n  position: absolute;\n  inset: 0;\n  pointer-events: none;\n}\n.account-wait-sparks i {\n  position: absolute;\n  width: 5px;\n  height: 5px;\n  border-radius: 50%;\n  background: #bae6fd;\n  box-shadow: 0 0 10px rgba(186, 230, 253, 0.9);\n  animation: chatdog-bark-spark 2.1s ease-in-out infinite;\n}\n.account-wait-sparks i:nth-child(1) { left: 16%; top: 28%; animation-delay: 0s; }\n.account-wait-sparks i:nth-child(2) { left: 38%; top: 54%; animation-delay: 0.35s; background: #e9d5ff; }\n.account-wait-sparks i:nth-child(3) { left: 56%; top: 24%; animation-delay: 0.7s; }\n.account-wait-sparks i:nth-child(4) { left: 74%; top: 48%; animation-delay: 1.05s; background: #fbcfe8; }\n.account-wait-sparks i:nth-child(5) { left: 26%; top: 68%; animation-delay: 1.4s; }\n.account-wait-sparks i:nth-child(6) { left: 82%; top: 26%; animation-delay: 1.75s; background: #c4b5fd; }\n.account-wait-artfoot {\n  position: relative;\n  z-index: 2;\n  display: grid;\n  gap: 6px;\n}\n.account-wait-artchip {\n  font: 700 10px/1 var(--mono);\n  letter-spacing: 0.08em;\n  color: rgba(226, 232, 240, 0.88);\n  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.5);\n}\n.account-wait-artbar {\n  position: relative;\n  display: block;\n  height: 5px;\n  border-radius: 999px;\n  background: rgba(148, 163, 184, 0.2);\n  overflow: hidden;\n}\n.account-wait-artbar::after {\n  content: \"\";\n  position: absolute;\n  inset: 0 auto 0 -46%;\n  width: 46%;\n  border-radius: 999px;\n  background: linear-gradient(90deg, #38bdf8, #c084fc, #f472b6);\n  animation: chatdog-wait-sweep 1.55s ease-in-out infinite;\n}\n@keyframes chatdog-bark-orb-a {\n  0% { transform: translate3d(0, 0, 0) scale(0.95); }\n  100% { transform: translate3d(90px, 42px, 0) scale(1.22); }\n}\n@keyframes chatdog-bark-orb-b {\n  0% { transform: translate3d(0, 0, 0) scale(1.05); }\n  100% { transform: translate3d(-84px, 50px, 0) scale(0.88); }\n}\n@keyframes chatdog-bark-orb-c {\n  0% { transform: translate3d(-24px, 0, 0) scale(0.92); }\n  100% { transform: translate3d(40px, -48px, 0) scale(1.18); }\n}\n@keyframes chatdog-bark-scan {\n  0% { transform: translate3d(0, 0, 0); opacity: 0; }\n  12% { opacity: 1; }\n  88% { opacity: 1; }\n  100% { transform: translate3d(0, 188px, 0); opacity: 0; }\n}\n@keyframes chatdog-bark-spark {\n  0%, 100% { transform: scale(0.5); opacity: 0.25; }\n  50% { transform: scale(1.35); opacity: 1; }\n}\n@media (prefers-reduced-motion: reduce) {\n  .account-wait-palette::before,\n  .account-wait-palette i,\n  .account-wait-orb,\n  .account-wait-scan,\n  .account-wait-sparks i,\n  .account-wait-artbar::after {\n    animation: none !important;\n  }\n}\n.account-gen-images {\n  display: grid;\n  gap: 10px;\n  max-width: 520px;\n}\n.account-gen-image-card {\n  border-radius: 16px;\n  overflow: hidden;\n  border: 1px solid rgba(148, 163, 184, 0.24);\n  background: rgba(10, 15, 28, 0.72);\n  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.28);\n}\n.account-gen-img-btn {\n  display: block;\n  width: 100%;\n  padding: 0;\n  border: 0;\n  background: rgba(15, 23, 42, 0.7);\n  cursor: zoom-in;\n}\n.account-gen-img {\n  display: block;\n  width: 100%;\n  max-height: 440px;\n  object-fit: cover;\n  aspect-ratio: 1 / 1;\n  transition: transform 0.22s ease;\n}\n.account-gen-img-btn:hover .account-gen-img {\n  transform: scale(1.015);\n}\n.account-gen-meta {\n  display: grid;\n  gap: 8px;\n  padding: 10px 12px;\n  border-top: 1px solid rgba(148, 163, 184, 0.14);\n}\n.account-gen-prompt {\n  margin: 0;\n  color: #94a3b8;\n  font: 400 12px/1.45 var(--sans);\n  word-break: break-word;\n}\n.account-gen-actions {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 6px;\n}\n.account-gen-act {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  padding: 5px 10px;\n  border-radius: 999px;\n  border: 1px solid rgba(148, 163, 184, 0.25);\n  background: rgba(255, 255, 255, 0.05);\n  color: #e2e8f0;\n  text-decoration: none;\n  font: 500 12px/1.1 var(--sans);\n  cursor: pointer;\n  transition: background 0.15s ease, border-color 0.15s ease;\n}\n.account-gen-act:hover {\n  background: rgba(129, 140, 248, 0.22);\n  border-color: rgba(129, 140, 248, 0.48);\n}\n.account-lightbox-dialog {\n  max-width: min(94vw, 880px);\n  max-height: 92vh;\n  padding: 0;\n  border: 1px solid rgba(148, 163, 184, 0.28);\n  border-radius: 18px;\n  background: rgba(8, 12, 24, 0.96);\n  color: #f8fafc;\n  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.65);\n}\n.account-lightbox-dialog::backdrop {\n  background: rgba(2, 6, 23, 0.8);\n}\n.account-lightbox-card {\n  display: grid;\n  gap: 12px;\n  padding: 14px;\n}\n.account-lightbox-img {\n  display: block;\n  max-width: 100%;\n  max-height: 72vh;\n  margin: 0 auto;\n  border-radius: 12px;\n  object-fit: contain;\n}\n.account-lightbox-foot {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n}\n.account-lightbox-caption {\n  flex: 1 1 260px;\n  margin: 0;\n  color: #cbd5e1;\n  font: 400 13px/1.45 var(--sans);\n}\n@media (prefers-color-scheme: light) {\n  .account-gen-image-card {\n    background: #ffffff;\n    border-color: #d6dfd2;\n    box-shadow: 0 10px 26px rgba(24, 36, 24, 0.08);\n  }\n  .account-gen-meta {\n    border-top-color: #e4eae0;\n  }\n  .account-gen-prompt {\n    color: #5b675b;\n  }\n  .account-gen-act {\n    background: #f3f6f0;\n    border-color: #d4ddd0;\n    color: #1f2820;\n  }\n  .account-gen-act:hover {\n    background: #e7eee2;\n    border-color: #98b448;\n  }\n  .account-wait-card[data-effort=\"image\"] {\n    background: linear-gradient(155deg, #f3f8ff, #f5f0ff);\n    border-color: #c4b5fd;\n    box-shadow: 0 12px 28px rgba(79, 70, 229, 0.12);\n  }\n  .account-wait-card[data-effort=\"image\"] .account-wait-badge {\n    background: linear-gradient(135deg, #e0f2fe, #f3e8ff);\n    border-color: #a5b4fc;\n    color: #4c1d95;\n  }\n  .account-wait-card[data-effort=\"image\"] .account-wait-label {\n    background-image: linear-gradient(90deg, #0369a1 0%, #6d28d9 50%, #0369a1 100%);\n  }\n  .account-wait-artframe {\n    background: radial-gradient(circle at 30% 25%, rgba(56, 189, 248, 0.18), rgba(241, 245, 249, 0.94) 70%);\n    border-color: #cbd5e1;\n  }\n  .account-wait-artchip {\n    color: #334155;\n    text-shadow: none;\n  }\n}\nhtml[data-theme=\"light\"] .account-wait-card[data-effort=\"image\"] {\n  background: linear-gradient(155deg, #f3f8ff, #f5f0ff);\n  border-color: #c4b5fd;\n}\nhtml[data-theme=\"light\"] .account-wait-card[data-effort=\"image\"] .account-wait-label {\n  background-image: linear-gradient(90deg, #0369a1 0%, #6d28d9 50%, #0369a1 100%);\n}\nhtml[data-theme=\"light\"] .account-wait-artframe {\n  background: radial-gradient(circle at 30% 25%, rgba(56, 189, 248, 0.18), rgba(241, 245, 249, 0.94) 70%);\n  border-color: #cbd5e1;\n}\nhtml[data-theme=\"light\"] .account-wait-artchip {\n  color: #334155;\n  text-shadow: none;\n}\nhtml[data-theme=\"light\"] .account-gen-image-card {\n  background: #ffffff;\n  border-color: #d6dfd2;\n  box-shadow: 0 10px 26px rgba(24, 36, 24, 0.08);\n}\nhtml[data-theme=\"light\"] .account-gen-prompt {\n  color: #5b675b;\n}\nhtml[data-theme=\"light\"] .account-gen-act {\n  background: #f3f6f0;\n  border-color: #d4ddd0;\n  color: #1f2820;\n}";
  if (!document.getElementById("chatdog-v2-ui")) {
    const style = document.createElement("style");
    style.id = "chatdog-v2-ui";
    style.textContent = CHATDOG_V2_UI_CSS;
    document.head.append(style);
  }
  const LANDING_DEMO_REPLIES = {
    "zh-Hant": [
      "呢個起點幾好！我哋可以先將難題拆細：邊一小部分你已經有頭緒？可以從嗰度開始推演。",
      "換個新角度好有趣。試下反問自己：點樣做可以令呢個想法更驚喜、更實用，或者更似你？揀一個方向我哋一齊拆解。",
      "呢個問題好值得諗深一層。我哋可以分拆成幾個小問題、列好選項，或者順住最吸引你嘅脈絡試下去。你想由邊度入手？"
    ],
    "zh-Hans": [
      "这个起点很不错！我们可以先把难题拆小：哪一小部分你已经有头绪了？可以从那里开始推演。",
      "换个新角度很有趣。试着反问自己：怎么做能让这个想法更惊喜、更实用，或者更有你的风格？选一个方向我们一起拆解。",
      "这个问题很值得深想。我们可以拆成几个小问题、列出选项，或者顺着最吸引你的思路往下推演。想从哪里开始？"
    ],
    en: [
      "I like that starting point. Let’s make the tricky part smaller: what’s one piece you already understand? We can build from there.",
      "Fresh angles are fun. Try flipping the question around: what would make this idea more surprising, more useful, or more you? Pick one and we’ll explore it.",
      "That’s a good thing to wonder about. We can break it into smaller questions, map the options, or follow the most interesting thread. Where should we start?"
    ],
    ja: [
      "いい出発点ですね。まずは難しい部分を小さく分けてみましょう。すでに分かっているところはどこですか？そこから組み立てていけます。",
      "新しい視点は楽しいですよね。逆に『もっと驚くように、もっと実用的に、もっとあなたらしくするには？』と問いかけてみましょう。気になるものを一つ深掘りしましょう。",
      "それは考えがいのあるテーマです。小さな問いに分けたり、選択肢を整理したり、一番おもしろい筋道をたどったりできます。どこから始めましょうか？"
    ]
  };

  function formatLandingDemoReply(promptText, turnIdx, langCode) {
    const lang = LANDING_DEMO_REPLIES[langCode] ? langCode : "en";
    const pool = LANDING_DEMO_REPLIES[lang];
    const reply = pool[Math.max(0, Number(turnIdx) || 0) % pool.length];
    return lang === "ja" || lang === "zh-Hant" || lang === "zh-Hans"
      ? `「${promptText}」—— ${reply}`
      : `“${promptText}” — ${reply}`;
  }

  // =========================================================================
  // 1. Landing page preview widget + mobile menu (safe against double-binding)
  // =========================================================================
  (function initLandingDemo() {
    const output = q(".reply-text");
    const replyBox = output?.closest(".reply");
    const field = q("#prompt");
    const composerForm = q(".composer");
    const menu = q(".menu");
    if (composerForm && !composerForm.dataset.chatdogDemoBound) {
      composerForm.dataset.chatdogDemoBound = "1";
      let turn = 0;
      let demoComposing = false;
      let demoCompEndAt = 0;

      const ensureDemoUserEcho = () => {
        if (!replyBox) return null;
        let wrap = q("#chatdog-demo-user-echo");
        if (!wrap) {
          wrap = document.createElement("div");
          wrap.id = "chatdog-demo-user-echo";
          wrap.className = "demo-user-echo";
          wrap.hidden = true;
          const bubble = document.createElement("div");
          bubble.className = "demo-user-bubble";
          const lbl = document.createElement("span");
          lbl.className = "demo-user-label";
          lbl.id = "chatdog-demo-user-label";
          const txt = document.createElement("span");
          txt.id = "chatdog-demo-user-text";
          bubble.append(lbl, txt);
          wrap.append(bubble);
          replyBox.before(wrap);
        }
        return wrap;
      };

      const respond = (text, origPromptKey = "") => {
        const clean = String(text || "").trim();
        if (!clean || !output || !field) return;
        output.dataset.chatdogDemoEdited = "1";
        output.dataset.chatdogDemoState = "custom";
        output.dataset.chatdogDemoTurn = String(turn);
        output.dataset.chatdogDemoPrompt = clean;
        output.dataset.chatdogDemoPromptOrig = origPromptKey || "";

        const echoWrap = ensureDemoUserEcho();
        if (echoWrap) {
          const lbl = q("#chatdog-demo-user-label", echoWrap);
          const txt = q("#chatdog-demo-user-text", echoWrap);
          if (lbl) lbl.textContent = typeof t === "function" ? t("demoYouLabel") : "YOU ASKED";
          if (txt) txt.textContent = clean;
          echoWrap.hidden = false;
        }

        const lang = LANDING_TRANSLATIONS[currentLanguage] ? currentLanguage : "en";
        output.textContent = formatLandingDemoReply(clean, turn, lang);
        if (replyBox) {
          replyBox.classList.remove("is-updated");
          void replyBox.offsetWidth;
          replyBox.classList.add("is-updated");
        }
        turn += 1;
        field.value = "";
        field.style.height = "auto";
        (echoWrap || replyBox)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      };
      qa(".prompt-card").forEach(btn => {
        const origKey = btn.dataset.prompt || "";
        btn.dataset.chatdogOrigPrompt = origKey;
        btn.addEventListener("click", () => respond(btn.dataset.prompt || "", btn.dataset.chatdogOrigPrompt || ""));
      });
      const demoLinks = qa(".demo .side-link");
      if (demoLinks.length >= 2) {
        demoLinks[0].addEventListener("click", event => {
          event.preventDefault();
          demoLinks.forEach((link, idx) => link.classList.toggle("active", idx === 0));
          const echoWrap = q("#chatdog-demo-user-echo");
          if (echoWrap) echoWrap.hidden = true;
          if (output) {
            delete output.dataset.chatdogDemoEdited;
            output.dataset.chatdogDemoState = "welcome";
            const copyMap = {
              en: "Good questions make great starting points. Tap a prompt above and let’s see where it takes us.",
              ja: "いい質問は、素晴らしい出発点です。上の問いを選んで、どこへ広がるか見てみましょう。",
              "zh-Hans": "好问题是很好的起点。点击上方提示，或者直接登录工作区开始真正对话。",
              "zh-Hant": "好問題是很好的起點。點選上方提示，或者直接登入工作區開始真正對話。"
            };
            output.textContent = copyMap[currentLanguage] || copyMap["zh-Hant"];
          }
        });
        demoLinks[1].addEventListener("click", event => {
          event.preventDefault();
          demoLinks.forEach((link, idx) => link.classList.toggle("active", idx === 1));
          const echoWrap = q("#chatdog-demo-user-echo");
          if (echoWrap) echoWrap.hidden = true;
          if (output) {
            output.dataset.chatdogDemoEdited = "1";
            output.dataset.chatdogDemoState = "recent";
            const recentMap = {
              en: "This is the landing-page preview. Sign in to view and reopen your saved cloud conversations in the workspace.",
              ja: "こちらはプレビューです。ログインするとワークスペースで保存済みの会話履歴を開けます。",
              "zh-Hans": "这里是首页互动预览；登录账户后即可在工作区左侧“最近对话”查看并重开所有云端记录。",
              "zh-Hant": "這裡是首頁互動預覽；登入帳戶後即可在工作區左側「最近對話」查看及重開所有雲端紀錄。"
            };
            output.textContent = recentMap[currentLanguage] || recentMap["zh-Hant"];
          }
        });
      }
      composerForm.addEventListener("submit", event => {
        event.preventDefault();
        respond(field ? field.value : "");
      });
      if (field) {
        field.addEventListener("compositionstart", () => {
          demoComposing = true;
        });
        field.addEventListener("compositionend", () => {
          demoComposing = false;
          demoCompEndAt = Date.now();
        });
        field.addEventListener("input", () => {
          field.style.height = "auto";
          field.style.height = Math.min(field.scrollHeight, 95) + "px";
        });
        field.addEventListener("keydown", event => {
          if (
            event.key !== "Enter" ||
            event.shiftKey ||
            demoComposing ||
            event.isComposing ||
            event.keyCode === 229 ||
            Date.now() - demoCompEndAt < 80
          ) {
            return;
          }
          event.preventDefault();
          respond(field.value);
        });
      }
    }
    if (menu && !menu.dataset.chatdogMenuBound) {
      menu.dataset.chatdogMenuBound = "1";
      const navWrap = q(".nav-wrap");
      const setNavOpen = open => {
        menu.setAttribute("aria-expanded", String(open));
        const navMenuLabels = {
          "zh-Hant": open ? "關閉導覽選單" : "開啟導覽選單",
          "zh-Hans": open ? "关闭导航菜单" : "打开导航菜单",
          en: open ? "Close navigation" : "Open navigation",
          ja: open ? "ナビゲーションを閉じる" : "ナビゲーションを開く"
        };
        menu.setAttribute("aria-label", (navMenuLabels[currentLanguage] || navMenuLabels["zh-Hant"]));
        navWrap?.classList.toggle("open", open);
      };
      menu.addEventListener("click", () => {
        setNavOpen(menu.getAttribute("aria-expanded") !== "true");
      });
      qa(".links a").forEach(link => {
        link.addEventListener("click", () => setNavOpen(false));
      });
      document.addEventListener("click", event => {
        if (!navWrap?.classList.contains("open")) return;
        if (event.target instanceof Node && !navWrap.contains(event.target)) {
          setNavOpen(false);
        }
      });
      document.addEventListener("keydown", event => {
        if (event.key === "Escape" && navWrap?.classList.contains("open")) {
          setNavOpen(false);
          menu.focus();
        }
      });
    }
  })();
  // =========================================================================
  // 2. Internationalization (4 languages, strictly scoped to chrome — never chats)
  // =========================================================================
  const LANG_CHOICES = [
    ["zh-Hant", "繁體中文"],
    ["zh-Hans", "简体中文"],
    ["en", "English"],
    ["ja", "日本語"]
  ];

  const LANDING_TRANSLATIONS = {
    en: {},
    "zh-Hant": {
      "A new kind of AI is taking shape": "一種全新的 AI 正在成形",
      "Meet the idea ↗": "看看理念 ↗",
      "The product": "產品",
      "Our approach": "我們的理念",
      "About": "關於",
      "Sign in": "登入",
      "Create account": "建立帳戶",
      "Main navigation": "主導覽列",
      "ChatDOG home": "ChatDOG 首頁",
      "DOG AI models": "DOG AI 模型等級",
      "Open navigation": "開啟導覽選單",
      "Close navigation": "關閉導覽選單",
      "ChatDOG hero photo gently floating": "ChatDOG 主視覺人物輕柔浮動",
      "What if": "如果我哋",
      "we tried?": "試一次呢？",
      "Thinking": "陪你一齊",
      "with you": "慢慢諗",
      "A little curiosity goes a long way.": "少少好奇心，可以帶你走得好遠。",
      "SCROLL TO EXPLORE": "向下捲動探索",
      "YOUR THINKING PARTNER": "你的思考夥伴",
      "New conversation": "新對話",
      "Recent ideas": "最近靈感",
      "Help me make a hard thing feel simple": "幫我把複雜的事變得簡單易懂",
      "Help me find a fresh angle for a project": "幫我的專題尋找一個全新角度",
      "VCDog can be powerful and still feel": "VCDog 可以很強大，同時依然保有",
      "HI,": "嗨，",
      "THINKER!": "思考者！",
      "© 2026": "© 2026",
      "MADE OF IDEAS": "以靈感打造",
      "+ A LITTLE JOY": "＋ 一點點快樂",
      "HUMAN IDEAS, MEET VC": "人類創意，遇上 VC",
      "Meet ChatDOG — an AI companion built to help you think things through, make something new, and keep moving.": "認識 ChatDOG——陪你理清想法、創作新事物，繼續向前的 AI 夥伴。",
      "Meet your new sidekick": "認識你的新夥伴",
      "See what we believe": "看看我們的信念",
      "Made for curious minds": "為好奇的心靈而設",
      "A good idea": "好點子",
      "likes": "值得",
      "company.": "有人同行。",
      "Somewhere between “I have a question” and “look what I made” there’s a lot of room to explore. ChatDOG is here for all of it.": "從「我有個問題」到「看看我做到了甚麼」，中間有很多探索空間。ChatDOG 陪你走過每一步。",
      "YOUR SPACE": "你的空間",
      "Curious by nature": "天生好奇",
      "PREVIEW": "預覽",
      "Hey there, curious human.": "你好呀，好奇的你。",
      "What’s on your mind?": "你在想甚麼？",
      "Pick a starting point, or bring your own big idea.": "選個起點，或者帶上你的好點子。",
      "Make it make sense": "把事情講清楚",
      "Turn a tricky topic into a clear explanation": "把難題變成清楚易懂的解說",
      "Find a fresh angle": "換個新角度",
      "Get unstuck and explore a new direction": "走出卡關，探索新方向",
      "A NOTE FROM CHATDOG": "CHATDOG 的話",
      "Good questions make great starting points. Tap a prompt above and let’s see where it takes us.": "好問題是很好的起點。點選上方提示，看看接下來會有甚麼發現。",
      "Write a message for ChatDOG": "寫訊息給 ChatDOG",
      "Ask anything. Start anywhere.": "想問甚麼都可以，從任何地方開始。",
      "A demo of the idea · sample replies only": "理念示範 · 僅供參考的回覆",
      "Send message": "傳送訊息",
      "A first look at the ChatDOG experience. Sample responses are illustrative.": "初探 ChatDOG 體驗。示範回覆僅供參考。",
      "THE WAY WE SEE IT": "我們的想法",
      "Make room": "留一點空間",
      "for wonder.": "給好奇。",
      "01 — STAY CURIOUS": "01 — 保持好奇",
      "The best conversations leave you with more good questions than you came in with.": "好的對話，會讓你帶走更多值得探索的問題。",
      "Clarity is": "清晰",
      "a kindness.": "也是一種體貼。",
      "02 — KEEP IT CLEAR": "02 — 清楚表達",
      "Useful ideas should feel easy to understand, easy to shape, and yours to take forward.": "有用的想法應該容易理解、容易塑造，也能由你帶着向前。",
      "Trust comes": "信任",
      "first.": "優先。",
      "03 — BUILD WITH CARE": "03 — 用心打造",
      "Thoughtful AI starts with thoughtful choices about how it helps and who it helps.": "貼心的 AI，始於謹慎思考它如何幫忙、以及幫助誰。",
      "SMALL TEAM. BIG QUESTIONS.": "小小團隊，大大問題。",
      "We’re building": "我們正在打造",
      "a friendlier kind": "更友善的",
      "of": "AI",
      "intelligence.": "智能。",
      "ChatDOG is an early-stage idea about what AI could feel like: capable, curious, and genuinely useful in the middle of real life. We’re just getting started.": "ChatDOG 是一個初步構想，探索 AI 如何融入日常：有能力、充滿好奇，也真正實用。我們才剛起步。",
      "Back to the beginning ↗": "返回頂部 ↗",
      "THERE’S A LOT TO THINK ABOUT": "還有很多值得思考",
      "Let’s see where": "看看你的想法",
      "your mind": "會帶你到",
      "goes.": "哪裏。",
      "Try the little demo": "試試小示範",
      "Good company for good ideas.": "陪好點子同行。",
      "An early-stage concept · © ChatDOG 2026": "早期概念 · © ChatDOG 2026"
    },
    "zh-Hans": {
      "A new kind of AI is taking shape": "一种全新的 AI 正在成形",
      "Meet the idea ↗": "了解理念 ↗",
      "The product": "产品",
      "Our approach": "我们的理念",
      "About": "关于",
      "Sign in": "登录",
      "Create account": "创建账户",
      "Main navigation": "主导航栏",
      "ChatDOG home": "ChatDOG 首页",
      "DOG AI models": "DOG AI 模型等级",
      "Open navigation": "打开导航菜单",
      "Close navigation": "关闭导航菜单",
      "ChatDOG hero photo gently floating": "ChatDOG 主视觉人物轻柔浮动",
      "What if": "如果我们",
      "we tried?": "试一次呢？",
      "Thinking": "陪你一起",
      "with you": "理清想法",
      "A little curiosity goes a long way.": "一点点好奇心，可以带你走得很远。",
      "SCROLL TO EXPLORE": "向下滚动探索",
      "YOUR THINKING PARTNER": "你的思考伙伴",
      "New conversation": "新对话",
      "Recent ideas": "最近灵感",
      "Help me make a hard thing feel simple": "帮我把复杂的事情变得简单易懂",
      "Help me find a fresh angle for a project": "帮我的项目寻找一个全新角度",
      "VCDog can be powerful and still feel": "VCDog 可以很强大，同时依然保持",
      "HI,": "嗨，",
      "THINKER!": "思考者！",
      "© 2026": "© 2026",
      "MADE OF IDEAS": "以灵感打造",
      "+ A LITTLE JOY": "＋ 一点点快乐",
      "HUMAN IDEAS, MEET VC": "人类创意，遇见 VC",
      "Meet ChatDOG — an AI companion built to help you think things through, make something new, and keep moving.": "认识 ChatDOG——陪你理清想法、创作新事物并继续前进的 AI 伙伴。",
      "Meet your new sidekick": "认识你的新伙伴",
      "See what we believe": "看看我们的理念",
      "Made for curious minds": "为好奇的心灵而设",
      "A good idea": "好点子",
      "likes": "值得",
      "company.": "有人同行。",
      "Somewhere between “I have a question” and “look what I made” there’s a lot of room to explore. ChatDOG is here for all of it.": "从“我有个问题”到“看看我做到了什么”，中间有很多探索空间。ChatDOG 陪你走过每一步。",
      "YOUR SPACE": "你的空间",
      "Curious by nature": "天生好奇",
      "PREVIEW": "预览",
      "Hey there, curious human.": "你好呀，好奇的你。",
      "What’s on your mind?": "你在想什么？",
      "Pick a starting point, or bring your own big idea.": "选一个起点，或者带上你的好点子。",
      "Make it make sense": "把事情讲清楚",
      "Turn a tricky topic into a clear explanation": "把难题变成清晰易懂的解释",
      "Find a fresh angle": "换个新角度",
      "Get unstuck and explore a new direction": "走出卡关，探索新方向",
      "A NOTE FROM CHATDOG": "CHATDOG 的话",
      "Good questions make great starting points. Tap a prompt above and let’s see where it takes us.": "好问题是很好的起点。点击上方提示，看看接下来会有什么发现。",
      "Write a message for ChatDOG": "给 ChatDOG 写消息",
      "Ask anything. Start anywhere.": "想问什么都可以，从任何地方开始。",
      "A demo of the idea · sample replies only": "理念演示 · 回复仅供参考",
      "Send message": "发送消息",
      "A first look at the ChatDOG experience. Sample responses are illustrative.": "初探 ChatDOG 体验。示范回复仅供参考。",
      "THE WAY WE SEE IT": "我们的想法",
      "Make room": "留一点空间",
      "for wonder.": "给好奇。",
      "01 — STAY CURIOUS": "01 — 保持好奇",
      "The best conversations leave you with more good questions than you came in with.": "好的对话，会让你带走更多值得探索的问题。",
      "Clarity is": "清晰",
      "a kindness.": "也是一种体贴。",
      "02 — KEEP IT CLEAR": "02 — 清楚表达",
      "Useful ideas should feel easy to understand, easy to shape, and yours to take forward.": "有用的想法应该容易理解、容易塑造，也能由你带着向前。",
      "Trust comes": "信任",
      "first.": "优先。",
      "03 — BUILD WITH CARE": "03 — 用心打造",
      "Thoughtful AI starts with thoughtful choices about how it helps and who it helps.": "贴心的 AI，始于认真思考它如何帮助人、以及帮助谁。",
      "SMALL TEAM. BIG QUESTIONS.": "小小团队，大大问题。",
      "We’re building": "我们正在打造",
      "a friendlier kind": "更友善的",
      "of": "AI",
      "intelligence.": "智能。",
      "ChatDOG is an early-stage idea about what AI could feel like: capable, curious, and genuinely useful in the middle of real life. We’re just getting started.": "ChatDOG 是一个初步构想，探索 AI 如何融入日常：有能力、充满好奇，也真正实用。我们才刚起步。",
      "Back to the beginning ↗": "返回顶部 ↗",
      "THERE’S A LOT TO THINK ABOUT": "还有很多值得思考",
      "Let’s see where": "看看你的想法",
      "your mind": "会带你到",
      "goes.": "哪里。",
      "Try the little demo": "试试小演示",
      "Good company for good ideas.": "陪好点子同行。",
      "An early-stage concept · © ChatDOG 2026": "早期概念 · © ChatDOG 2026"
    },
    ja: {
      "A new kind of AI is taking shape": "新しいかたちの AI が生まれています",
      "Meet the idea ↗": "アイデアを見る ↗",
      "The product": "プロダクト",
      "Our approach": "私たちの考え方",
      "About": "概要",
      "Sign in": "ログイン",
      "Create account": "アカウント作成",
      "Main navigation": "メインナビゲーション",
      "ChatDOG home": "ChatDOG ホーム",
      "DOG AI models": "DOG AI モデルラインアップ",
      "Open navigation": "ナビゲーションを開く",
      "Close navigation": "ナビゲーションを閉じる",
      "ChatDOG hero photo gently floating": "ChatDOG のメインビジュアルがやさしく浮かぶアニメーション",
      "What if": "もしも",
      "we tried?": "試してみたら？",
      "Thinking": "あなたと一緒に",
      "with you": "考える",
      "A little curiosity goes a long way.": "小さな好奇心が、遠くまで連れていってくれる。",
      "SCROLL TO EXPLORE": "スクロールして探索",
      "YOUR THINKING PARTNER": "あなたの思考パートナー",
      "New conversation": "新しいチャット",
      "Recent ideas": "最近のアイデア",
      "Help me make a hard thing feel simple": "難しいことをシンプルに分かりやすく説明して",
      "Help me find a fresh angle for a project": "プロジェクトの新しい切り口を一緒に見つけて",
      "VCDog can be powerful and still feel": "VCDog はパワフルでありながら、らしさもある：",
      "HI,": "やあ、",
      "THINKER!": "アイデア探検家！",
      "© 2026": "© 2026",
      "MADE OF IDEAS": "アイデアから生まれた",
      "+ A LITTLE JOY": "＋ ささやかな喜び",
      "HUMAN IDEAS, MEET VC": "人のアイデアと VC が出会う",
      "Meet ChatDOG — an AI companion built to help you think things through, make something new, and keep moving.": "ChatDOG は、考えを整理し、新しいものをつくり、前へ進むのを手伝う AI パートナーです。",
      "Meet your new sidekick": "新しい相棒に会う",
      "See what we believe": "私たちの大切にすること",
      "Made for curious minds": "好奇心あふれる人のために",
      "A good idea": "いいアイデアには",
      "likes": "",
      "company.": "仲間がいる。",
      "Somewhere between “I have a question” and “look what I made” there’s a lot of room to explore. ChatDOG is here for all of it.": "「質問がある」から「できたよ」まで、探求する余地はたくさんあります。ChatDOG はそのすべてに寄り添います。",
      "YOUR SPACE": "あなたのスペース",
      "Curious by nature": "好奇心のままに",
      "PREVIEW": "プレビュー",
      "Hey there, curious human.": "こんにちは、好奇心いっぱいのあなた。",
      "What’s on your mind?": "何を考えていますか？",
      "Pick a starting point, or bring your own big idea.": "きっかけを選ぶか、自分の大きなアイデアを持ち込んでください。",
      "Make it make sense": "わかりやすく整理",
      "Turn a tricky topic into a clear explanation": "難しいテーマをわかりやすく説明",
      "Find a fresh angle": "新しい視点を見つける",
      "Get unstuck and explore a new direction": "行き詰まりを抜け、新しい方向を探る",
      "A NOTE FROM CHATDOG": "CHATDOG からひとこと",
      "Good questions make great starting points. Tap a prompt above and let’s see where it takes us.": "いい質問は、素晴らしい出発点です。上の問いを選んで、どこへ広がるか見てみましょう。",
      "Write a message for ChatDOG": "ChatDOG にメッセージを書く",
      "Ask anything. Start anywhere.": "何でも聞いてください。どこからでも始められます。",
      "A demo of the idea · sample replies only": "アイデアのデモ · 回答例のみ",
      "Send message": "メッセージを送信",
      "A first look at the ChatDOG experience. Sample responses are illustrative.": "ChatDOG の体験を少しご紹介します。回答例はイメージです。",
      "THE WAY WE SEE IT": "私たちの考え",
      "Make room": "余白をつくろう",
      "for wonder.": "好奇心のために。",
      "01 — STAY CURIOUS": "01 — 好奇心を大切に",
      "The best conversations leave you with more good questions than you came in with.": "いい会話は、始める前よりも多くの問いを残してくれます。",
      "Clarity is": "わかりやすさは",
      "a kindness.": "思いやりです。",
      "02 — KEEP IT CLEAR": "02 — 明快に伝える",
      "Useful ideas should feel easy to understand, easy to shape, and yours to take forward.": "役立つアイデアは、理解しやすく、形にしやすく、自分のものとして前に進めるものです。",
      "Trust comes": "信頼を",
      "first.": "第一に。",
      "03 — BUILD WITH CARE": "03 — 心を込めてつくる",
      "Thoughtful AI starts with thoughtful choices about how it helps and who it helps.": "思いやりのある AI は、誰にどう役立てるかを慎重に考えることから始まります。",
      "SMALL TEAM. BIG QUESTIONS.": "小さなチーム。大きな問い。",
      "We’re building": "私たちは作っています",
      "a friendlier kind": "もっと親しみやすい",
      "of": "",
      "intelligence.": "知性を。",
      "ChatDOG is an early-stage idea about what AI could feel like: capable, curious, and genuinely useful in the middle of real life. We’re just getting started.": "ChatDOG は、AI が日常でどんな存在になれるかを考える初期のアイデアです。頼もしく、好奇心があり、本当に役立つ存在を目指しています。まだ始まったばかりです。",
      "Back to the beginning ↗": "最初に戻る ↗",
      "THERE’S A LOT TO THINK ABOUT": "考えることはたくさんある",
      "Let’s see where": "あなたの考えが",
      "your mind": "どこへ向かうか",
      "goes.": "見てみましょう。",
      "Try the little demo": "デモを試す",
      "Good company for good ideas.": "いいアイデアに、いい仲間を。",
      "An early-stage concept · © ChatDOG 2026": "初期コンセプト · © ChatDOG 2026"
    }
  };

  const UI_COPY = {
    "zh-Hant": {
      pageTitle: "ChatDOG — 好點子，值得有人同行",
      language: "語言",
      selectLanguage: "選擇語言",
      homeAriaLabel: "ChatDOG 首頁",
      closeSignIn: "關閉登入視窗",
      authTabsAriaLabel: "選擇登入或建立帳戶",
      sideHeadlineBefore: "好點子，值得",
      sideHeadlineEm: "有人同行。",
      accountTag: "CHATDOG 帳戶",
      sideBadge: "帳戶存取 · 雲端同步",
      sideSubtitle: "登入或建立 ChatDOG 帳戶，無需電郵。",
      signIn: "登入",
      createAccount: "建立帳戶",
      signInTitle: "登入",
      createTitle: "建立你的帳戶",
      signInIntro: "登入 ChatDOG 工作區。",
      createIntro: "選擇用戶名稱和密碼，加入 ChatDOG。",
      username: "用戶名稱",
      usernamePlaceholder: "3–24 個英文字母、數字、_ 或 -",
      password: "密碼",
      passwordHint: "（至少 8 個字元）",
      passwordPlaceholderLogin: "輸入密碼",
      passwordPlaceholderCreate: "建立密碼",
      confirmPassword: "確認密碼",
      confirmPasswordPlaceholder: "請再輸入一次密碼",
      errInvalidCustomInstructions: "個人化指示格式無效或超過字數上限。",
      errInvalidConvTitle: "對話標題唔可以空白。",
      copyMsg: "複製",
      copiedMsg: "已複製",
      copyCode: "複製程式碼",
      copiedCode: "已複製",
      regenerateMsg: "重新生成",
      editMsg: "編輯",
      editSaveSend: "儲存並重新發送",
      editCancel: "取消",
      ttsPlay: "朗讀",
      ttsStop: "停止朗讀",
      ttsUnsupported: "此瀏覽器暫不支援語音朗讀",
      sourcesLabel: "參考來源",
      webSearchLabel: "聯網搜尋",
      webSearchOnTip: "已開啟 Google 即時聯網搜尋（$0 免費）",
      webSearchOffTip: "點擊開啟 Google 即時聯網搜尋",
      taskProgressLabel: "已完成 {done} / {total} 步",
      taskStepAsk: "深入拆解",
      taskStepPrompt: "請幫我詳細拆解呢一步並提供具體做法：{step}",
      pinConv: "置頂對話",
      unpinConv: "取消置頂",
      renameConv: "重新命名",
      renameSave: "儲存名稱",
      renameCancel: "取消重新命名",
      exportEmpty: "目前對話未有可複製內容",
      undoDeleteText: "已刪除「{title}」",
      undoDeleteBtn: "復原",
      undoRestoredToast: "已復原對話",
      pinnedBadge: "置頂",
      settingsBtn: "工作區設定",
      settingsTitle: "工作區設定",
      settingsDesc: "即時切換介面語言、外觀主題、RTX 背景效能模式與 AI 個人化指示。",
      settingsLangLabel: "介面語言",
      settingsThemeLabel: "外觀主題",
      settingsThemeAuto: "跟隨系統",
      settingsThemeDark: "深色太空",
      settingsThemeLight: "淺色明鏡",
      settingsBgLabel: "科幻動態背景",
      settingsBgUltra: "極致 RTX",
      settingsBgBalanced: "均衡省電",
      settingsBgMinimal: "靜態極簡",
      settingsAutoTts: "自動朗讀 AI 回覆（免提語音）",
      autoTtsOff: "關閉",
      autoTtsOn: "開啟",
      settingsFpsHud: "顯示即時 FPS 效能監測",
      settingsCustomLabel: "AI 個人化指示（長期記憶）",
      settingsCustomPlaceholder: "例如：請優先用香港廣東話書面語簡潔回覆，程式碼以 TypeScript 為主…",
      settingsCustomHint: "每次對話都會安全附帶此偏好指示（最多 1000 字，僅存於你嘅瀏覽器）。",
      settingsClose: "完成",
      settingsSaved: "設定已自動儲存",
      truncatedNotice: "此回覆因長度或連線中斷而未完整",
      continueMsg: "繼續生成",
      continuePrompt: "請由上一則回覆最後一個字之後無縫繼續寫完，唔好重複前文或重新開頭。",
      statusFailover: "主通道繁忙，已自動切換高速通道…",
      statusContinuing: "回覆較長，正在自動續寫剩餘內容…",
      statusSearchFallback: "聯網搜尋額度暫滿，已自動改用一般模式回覆…",
      demoYouLabel: "你剛剛問",
      show: "顯示",
      hide: "隱藏",
      adminCodeLabel: "管理員確認密碼",
      adminCodePlaceholder: "管理員專用確認密碼",
      signingIn: "登入中…",
      creating: "建立中…",
      accountNote: "ChatDOG 會在 Cloudflare 安全同步你的帳戶及對話紀錄。",
      forgot: "忘記密碼？",
      forgotHelp: "請聯絡管理員協助處理帳戶存取；目前未提供自動電郵重設功能。",
      errMissingFields: "請輸入用戶名和密碼。",
      errInvalidUsername: "用 3–24 個英文字母、數字、底線或連字號作為用戶名。",
      errInvalidPassword: "密碼至少需要 8 個字元，且不可超過 1024 個字元。",
      errPasswordMismatch: "兩次輸入嘅密碼唔一致。",
      errInvalidCredentials: "用戶名或密碼不正確。",
      errAccountNotFound: "搵唔到呢個帳戶，請先建立帳戶。",
      errUsernameExists: "呢個用戶名已經存在。",
      errAccountDisabled: "呢個帳戶暫時未能使用，請聯絡管理員。",
      errSignupClosed: "目前暫停公開註冊，請聯絡管理員。",
      botCheckLabel: "Cloudflare 防機械人驗證",
      botCheckLoading: "正在載入 Cloudflare 安全驗證…",
      botCheckRequired: "請先完成上方的 Cloudflare 防機械人驗證再繼續。",
      botCheckExpired: "安全驗證已過期，正在自動重新整理，請再確認一次。",
      botCheckError: "無法載入 Cloudflare 驗證，請檢查網路連線或關閉廣告攔截器後重試。",
      botCheckRetry: "重新載入驗證",
      errBotVerificationFailed: "Cloudflare 防機械人驗證未通過或已過期，請重新驗證再試。",
      errAdminCode: "管理員確認密碼不正確。",
      errAdminSetupRequired: "管理員確認密碼尚未設定，請稍後再試。",
      errAdminOnly: "只有管理員可以執行此操作。",
      errPasswordUpgradeRequired: "此帳戶需先升級密碼方可登入。",
      errAuthConflict: "帳戶安全狀態已更新，請重新整理後再試。",
      errBadRequest: "請求格式無效，請檢查輸入內容後再試。",
      errServiceUnavailable: "雲端服務暫時無法使用，請稍後再試。",
      errInvalidChatInput: "對話內容或模型選項格式無效，請檢查後重試。",
      errConversationAction: "對話紀錄已更新或找不到該對話，請重新整理。",
      errContentFiltered: "AI 回應因安全政策未能顯示，請調整提問再試。",
      errUpstreamTimeout: "AI 回應逾時，請再試一次。",
      errRateLimited: "操作太頻繁，請稍候再試。",
      errAiQuotaExceeded: "AI 免費額度暫時已滿（每分鐘或每日上限），請稍候一分鐘或關閉「聯網搜尋」後再試。",
      errGeneric: "AI 而家忙緊，陣間再試吓。",
      errOffline: "網絡已中斷，訊息已保留，連線後可一鍵重試。",
      onlineRestoredToast: "網絡已恢復連線！",
      shareConv: "複製對話摘要（純文字）",
      copiedShareToast: "已複製對話摘要，可直接貼上分享",
      errSaveWarning: "已收到 AI 回覆，但雲端儲存暫時失敗。",
      signoutFailed: "未能確認登出，請檢查網絡並重試。",
      signedOutNotice: "你已登出；帳戶與紀錄安全儲存在 Cloudflare。",
      upgradePrefix: "此帳戶需先升級密碼，",
      upgradeLink: "立即升級密碼",
      upgradeSuffix: "。",
      roleAdmin: "管理員",
      roleMember: "會員",
      adminPortal: "管理後台",
      security: "安全性",
      signOut: "登出",
      cloudBadge: "雲端同步",
      idleStatus: "雲端同步 · AI 會回覆你",
      workspaceNote: "帳戶與對話紀錄安全儲存於 Cloudflare；請勿輸入極度敏感私密資料",
      chatModeName: "對話",
      chatModeDesc: "自由傾下想法",
      taskModeName: "任務",
      taskModeDesc: "分步完成目標",
      newChat: "新對話",
      newTask: "新任務",
      recentChats: "最近對話",
      recentTasks: "最近任務",
      searchChats: "搜尋對話",
      searchTasks: "搜尋任務",
      emptyChats: "你嘅對話會顯示喺呢度。",
      emptyTasks: "你嘅任務紀錄會顯示喺呢度。",
      emptySearch: "找不到相關紀錄。",
      homeModeChat: "CHATDOG · 對話",
      homeModeTask: "CHATDOG · 任務",
      greetingChat: "你好，",
      greetingTask: "準備好，",
      subtitleChat: "今日想由咩開始？",
      subtitleTask: "寫低目標，ChatDOG 會幫你拆成清晰步驟。",
      composerHintChat: "直接問 ChatDOG 任何問題",
      composerHintTask: "先講目標，ChatDOG 會逐步協助",
      promptChat: "問 ChatDOG 任何問題，可加相片、檔案或語音…",
      promptTask: "描述想完成嘅任務，可加相片、檔案或語音…",
      thinkingChat: "諗緊",
      thinkingTask: "整理步驟中",
      waitingEffortLow: "極速整理回覆中…",
      waitingEffortLowTask: "極速拆解步驟中…",
      waitingEffortMedium: "均衡推理分析中…",
      waitingEffortMediumTask: "均衡規劃步驟中…",
      waitingEffortHigh: "深度推理思考中…",
      waitingEffortHighTask: "深度推演方案中…",
      waitingChat: "正在等候 AI 回覆…",
      waitingTask: "正在整理任務步驟…",
      retryBtn: "再試一次",
      retryStatus: "未收到回覆，可以再試一次。",
      deleteConfirm: "確定要永久刪除呢段對話嗎？",
      deleteAria: "刪除對話",
      deleteTag: "永久刪除",
      deleteTitle: "刪除呢段對話？",
      deleteDesc: "刪除後將無法復原，對話記錄亦會同步從雲端永久移除。",
      deleteConfirmBtn: "永久刪除",
      deletingBtn: "刪除中…",
      deleteMsgOne: "1 則訊息",
      deleteMsgCount: "{n} 則訊息",
      effortAria: "DOG 模型與思考強度",
      effortLabel: "DOG 模型與思考強度",
      effortLowModel: "DOG Lite",
      effortLow: "極速",
      effortLowSub: "DOG Lite · 最快回覆",
      effortLowTip: "DOG Lite — 極速回覆（最低延遲）",
      effortMediumModel: "DOG Pro",
      effortMedium: "均衡",
      effortMediumSub: "DOG Pro · 均衡推理",
      effortMediumTip: "DOG Pro — 均衡思考（較深入分析問題）",
      effortHighModel: "DOG Ultra",
      effortHigh: "深度",
      effortHighSub: "DOG Ultra · 深度推理",
      effortHighTip: "DOG Ultra — 深度思考（適合複雜推理與規劃）",
      effortTaskLocked: "任務模式固定使用最強模型 DOG Ultra · 深度",
      hudTaskKicker: "MEADOW // 02 · ASTRAL NIGHT",
      hudTaskTitle: "紫夜星原 · 已鎖定 DOG ULTRA",
      hudChatKicker: "AURORA // 01 · SILK SKY",
      hudChatTitle: "極光絲綢星雲 · 自由切換模型",
      attachAria: "附加圖片或檔案",
      attachmentsAria: "已附加圖片與檔案",
      addPhoto: "上傳相片",
      addPhotoDesc: "PNG、JPG、WebP（支援貼上截圖）",
      addFile: "上傳檔案",
      addFileDesc: "PDF、文字、CSV、程式碼或音訊",
      attachLimitNote: "最多 5 個附件 · 單檔上限 4 MB",
      dropHint: "放開即可附加圖片或檔案",
      removeAttachmentAria: "移除附件",
      voiceBtnAria: "即時語音輸入",
      aiVoiceBtnAria: "AI 高準度語音轉文字（廣東話／中英夾雜）",
      voiceListening: "正在聆聽… 講完再撳咪高峰停止",
      voiceRecording: "AI 錄音中… 再撳一下開始轉寫",
      voiceTranscribing: "AI 正在轉寫語音…",
      voiceCancel: "取消",
      voiceDone: "語音已轉成文字，可編輯或直接送出。",
      voiceEmpty: "未偵測到清晰語音，請再試一次。",
      sendAria: "送出訊息",
      stopAria: "停止回覆",
      stoppedStatus: "已停止生成回覆。",
      errTooManyAttachments: `每次最多可附帶 ${MAX_ATTACHMENTS} 個圖片或檔案。`,
      errAttachmentTooLarge: "單一檔案上限為 4 MB，請縮小後再試。",
      errTotalAttachmentsTooLarge: "所有附件合計唔可以超過 8 MB。",
      errUnsupportedFile: "暫不支援呢種檔案格式，請用圖片、PDF、音訊或純文字／程式碼檔案。",
      errAttachmentRead: "讀取檔案失敗，請再試一次。",
      errMicDenied: "未有咪高峰權限，請喺瀏覽器允許使用咪高峰。",
      errVoiceUnsupported: "目前瀏覽器未支援錄音／語音輸入。",
      errTranscribeFailed: "語音轉文字失敗，請稍後再試。",
      pwTitle: "更改密碼",
      pwOld: "舊密碼",
      pwNext: "新密碼",
      pwConfirm: "確認新密碼",
      pwSave: "更新密碼",
      pwCancel: "取消",
      pwSuccess: "密碼已更新，其他登入工作階段已登出。",
      pwInvalidOld: "舊密碼不正確。",
      pwSignedOut: "請先登入。",
      pwError: "暫時無法更改密碼，請稍後再試。",
      resetTitle: "忘記密碼／重設密碼",
      resetDesc: "ChatDOG 無需電郵。你可以提交重設申請俾管理員審批，取得一次性重設碼後即可自行設定新密碼。",
      resetTabRequest: "提交重設申請",
      resetTabRedeem: "我有重設碼",
      resetNoteLabel: "身份核實備註（選填）",
      resetNotePlaceholder: "例如你嘅名字、WhatsApp 或聯絡方法，方便管理員確認身份",
      resetSubmitReq: "送出申請俾管理員",
      resetSending: "處理中…",
      resetReqSent: "已送出重設密碼申請！請聯絡管理員核實身份並領取 30 分鐘一次性重設碼。",
      resetCodeLabel: "一次性重設碼",
      resetCodePlaceholder: "例如 ABCD-EFGH-2345",
      resetApplyBtn: "重設密碼並登入",
      resetInvalidCode: "用戶名或一次性重設碼無效／已過期。",
      resetClose: "關閉",
      errPromptTooLong: `每則提問不可超過 ${MAX_USER_CHARS} 個字。`,
      emptyFallback: "（此段對話暫時未有可顯示的訊息內容。）",
      historyFallback: "對話記錄",
      photoFallback: "相片",
      fileFallback: "檔案",
      wsAriaLabel: "ChatDOG 工作區",
      navAriaLabel: "選擇工作區",
      sidebarCloseAria: "收合側欄",
      sidebarOpenAria: "開啟側欄",
      promptLabelAria: "輸入訊息",
      scrollBottomAria: "捲動至最新訊息",
      scrollBottomNew: "有新回覆",
      cmdBtnAria: "快速指令面板（⌘K / Ctrl+K）",
      cmdPlaceholder: "搜尋對話或輸入指令（例如：新對話、深色模式、聯網）…",
      cmdSecActions: "快速指令",
      cmdSecConvs: "目前模式對話",
      cmdEmpty: "找不到符合的對話或指令",
      cmdHintNav: "↑↓ 選擇 · Enter 執行 · Esc 關閉",
      cmdSwitchTask: "切換至任務模式（DOG Ultra）",
      cmdSwitchChat: "切換至對話模式",
      cmdToggleWebSearch: "開關 Google 聯網搜尋",
      cmdCycleModel: "切換 DOG 模型（Lite / Pro / Ultra）",
      cmdToggleTheme: "切換深色 / 淺色主題",
      cmdToggleSidebar: "展開 / 收合側欄",
      cmdOpenAdmin: "進入管理後台（Studio Console）",
      cmdOn: "已開啟",
      cmdOff: "已關閉",
      effortImageModel: "DOG Bark",
      effortImage: "繪圖",
      effortImageSub: "DOG Bark · AI 製作圖片",
      effortImageTip: "DOG Bark — 免費每日額度 AI 繪圖（Gemini 優化描述 + FLUX.1）",
      imageGenLabel: "製作圖片",
      imageGenOnTip: "已切換至 AI 製作圖片模式（每日免費額度）",
      imageGenOffTip: "點擊開啟 AI 製作圖片模式（或在對話講「幫我畫…」）",
      composerHintImage: "描述你想製作嘅畫面，ChatDOG 會幫你繪製圖片",
      promptImage: "描述你想製作嘅圖片（例如：喺星空下飲咖啡嘅柴犬，賽博龐克風格）…",
      waitingImageGen: "Gemini 構思畫面中 · 正在繪製高清圖片…",
      waitingImageSearchGen: "正在聯網搜尋真實參考並繪製圖片…",
      statusImageSearchDone: "已結合聯網搜尋參考資料生成圖片",
      statusImageSearchFallback: "搜尋暫時忙碌，已自動改用一般繪圖完成",
      imgZoomBtn: "放大睇圖",
      imgDownloadBtn: "下載圖片",
      imgRedrawBtn: "再畫一張",
      imgPromptToggle: "查看英文繪圖提示詞",
      imgLightboxClose: "關閉預覽",
      cmdToggleImageGen: "開關 AI 製作圖片（DOG Bark）",
      errImageQuotaExceeded: "今日個人 AI 繪圖免費額度已用完，聽日 00:00 UTC 自動重置。",
      errImageGlobalQuota: "全站今日免費 AI 繪圖安全額度已達上限，將於 00:00 UTC 重置。",
      errImageUnavailable: "AI 繪圖引擎尚未就緒，請稍後再試。",
      errImageFailed: "AI 繪圖暫時忙碌或無法生成，請換個描述再試。",
      errInvalidImagePrompt: "請輸入想製作圖片嘅描述文字。",
      errChatQuotaExceeded: "今日帳戶 AI 對話免費額度已用完，聽日 00:00 UTC 自動重置。",
      errSecurityBlocked: "請求已被企業安全防火牆攔截，如有誤判請稍候或聯絡管理員。",
      errServiceLockdown: "系統正處於緊急安全鎖定模式，暫停一般操作，請稍後再試。"
    },
    "zh-Hans": {
      pageTitle: "ChatDOG — 好点子，值得有人同行",
      language: "语言",
      selectLanguage: "选择语言",
      homeAriaLabel: "ChatDOG 首页",
      closeSignIn: "关闭登录窗口",
      authTabsAriaLabel: "选择登录或创建账户",
      sideHeadlineBefore: "好点子，值得",
      sideHeadlineEm: "有人同行。",
      accountTag: "CHATDOG 账户",
      sideBadge: "账户访问 · 云端同步",
      sideSubtitle: "登录或创建 ChatDOG 账户，无需邮箱。",
      signIn: "登录",
      createAccount: "创建账户",
      signInTitle: "登录",
      createTitle: "创建你的账户",
      signInIntro: "登录 ChatDOG 工作区。",
      createIntro: "选择用户名和密码，加入 ChatDOG。",
      username: "用户名",
      usernamePlaceholder: "3–24 个英文字母、数字、_ 或 -",
      password: "密码",
      passwordHint: "（至少 8 个字符）",
      passwordPlaceholderLogin: "输入密码",
      passwordPlaceholderCreate: "创建密码",
      confirmPassword: "确认密码",
      confirmPasswordPlaceholder: "请再次输入密码",
      errInvalidCustomInstructions: "个性化指令格式无效或超过字数上限。",
      errInvalidConvTitle: "对话标题不能为空。",
      copyMsg: "复制",
      copiedMsg: "已复制",
      copyCode: "复制代码",
      copiedCode: "已复制",
      regenerateMsg: "重新生成",
      editMsg: "编辑",
      editSaveSend: "保存并重新发送",
      editCancel: "取消",
      ttsPlay: "朗读",
      ttsStop: "停止朗读",
      ttsUnsupported: "当前浏览器暂不支持语音朗读",
      sourcesLabel: "参考来源",
      webSearchLabel: "联网搜索",
      webSearchOnTip: "已开启 Google 实时联网搜索（免费）",
      webSearchOffTip: "点击开启 Google 实时联网搜索",
      taskProgressLabel: "已完成 {done} / {total} 步",
      taskStepAsk: "深入拆解",
      taskStepPrompt: "请帮我详细拆解这一步并提供具体做法：{step}",
      pinConv: "置顶对话",
      unpinConv: "取消置顶",
      renameConv: "重命名",
      renameSave: "保存名称",
      renameCancel: "取消重命名",
      exportEmpty: "当前对话暂无可复制内容",
      undoDeleteText: "已删除“{title}”",
      undoDeleteBtn: "撤销",
      undoRestoredToast: "已恢复对话",
      pinnedBadge: "置顶",
      settingsBtn: "工作区设置",
      settingsTitle: "工作区设置",
      settingsDesc: "实时切换界面语言、外观主题、RTX 背景性能模式与 AI 个性化指令。",
      settingsLangLabel: "界面语言",
      settingsThemeLabel: "外观主题",
      settingsThemeAuto: "跟随系统",
      settingsThemeDark: "深色星际",
      settingsThemeLight: "浅色明镜",
      settingsBgLabel: "科幻动态背景",
      settingsBgUltra: "极致 RTX",
      settingsBgBalanced: "均衡省电",
      settingsBgMinimal: "静态极简",
      settingsAutoTts: "自动朗读 AI 回复（免提语音）",
      autoTtsOff: "关闭",
      autoTtsOn: "开启",
      settingsFpsHud: "显示实时 FPS 性能监测",
      settingsCustomLabel: "AI 个性化指令（长期记忆）",
      settingsCustomPlaceholder: "例如：请用简洁清晰的方式回答，代码优先使用 TypeScript…",
      settingsCustomHint: "每次对话都会安全附带此偏好指令（最多 1000 字，仅保存在本地浏览器）。",
      settingsClose: "完成",
      settingsSaved: "设置已自动保存",
      truncatedNotice: "此回复因长度或连接中断而未完整",
      continueMsg: "继续生成",
      continuePrompt: "请直接从上一条回复最后一个字之后无缝继续写完，不要重复前文或重新开头。",
      statusFailover: "主通道繁忙，已自动切换高速通道…",
      statusContinuing: "回复较长，正在自动续写剩余内容…",
      statusSearchFallback: "联网搜索额度暂满，已自动改用常规模式回复…",
      demoYouLabel: "你刚刚问",
      show: "显示",
      hide: "隐藏",
      adminCodeLabel: "管理员确认密码",
      adminCodePlaceholder: "管理员专用确认密码",
      signingIn: "登录中…",
      creating: "创建中…",
      accountNote: "ChatDOG 会在 Cloudflare 安全同步你的账户和对话记录。",
      forgot: "忘记密码？",
      forgotHelp: "请联系管理员协助处理账户访问；目前未提供自动邮件重置功能。",
      errMissingFields: "请输入用户名和密码。",
      errInvalidUsername: "请使用 3–24 个英文字母、数字、下划线或连字符作为用户名。",
      errInvalidPassword: "密码至少需要 8 个字符，且不可超过 1024 个字符。",
      errPasswordMismatch: "两次输入的密码不一致。",
      errInvalidCredentials: "用户名或密码不正确。",
      errAccountNotFound: "找不到该账户，请先创建账户。",
      errUsernameExists: "该用户名已存在。",
      errAccountDisabled: "该账户暂时无法使用，请联系管理员。",
      errSignupClosed: "目前暂停公开注册，请联系管理员。",
      botCheckLabel: "Cloudflare 防机器人验证",
      botCheckLoading: "正在加载 Cloudflare 安全验证…",
      botCheckRequired: "请先完成上方的 Cloudflare 防机器人验证再继续。",
      botCheckExpired: "安全验证已过期，正在自动刷新，请再次确认。",
      botCheckError: "无法加载 Cloudflare 验证，请检查网络连接或关闭广告拦截器后重试。",
      botCheckRetry: "重新加载验证",
      errBotVerificationFailed: "Cloudflare 防机器人验证未通过或已过期，请重新验证再试。",
      errAdminCode: "管理员确认密码不正确。",
      errAdminSetupRequired: "管理员确认密码尚未设置，请稍后再试。",
      errAdminOnly: "仅管理员可执行此操作。",
      errPasswordUpgradeRequired: "此账户需先升级密码后才可登录。",
      errAuthConflict: "账户安全状态已更改，请刷新后重试。",
      errBadRequest: "请求格式无效，请检查输入内容后重试。",
      errServiceUnavailable: "云端服务暂时不可用，请稍后再试。",
      errInvalidChatInput: "对话内容或模型选项格式无效，请检查后重试。",
      errConversationAction: "对话记录已更改或未找到该对话，请刷新重试。",
      errContentFiltered: "由于安全策略未能显示 AI 回复，请调整问题后重试。",
      errUpstreamTimeout: "AI 响应超时，请再试一次。",
      errRateLimited: "操作过于频繁，请稍后再试。",
      errAiQuotaExceeded: "AI 免费额度暂时已满（每分钟或每日上限），请稍候一分钟或关闭「联网搜索」后再试。",
      errGeneric: "AI 暂时繁忙，请稍后再试。",
      errOffline: "网络已断开，消息已保留，连接后可一键重试。",
      onlineRestoredToast: "网络已恢复连接！",
      shareConv: "复制对话摘要（纯文本）",
      copiedShareToast: "已复制对话摘要，可直接粘贴分享",
      errSaveWarning: "已收到 AI 回复，但云端保存暂时失败。",
      signoutFailed: "未能确认退出登录，请检查网络后重试。",
      signedOutNotice: "你已退出登录；账户与记录安全保存在 Cloudflare。",
      upgradePrefix: "此账户需先升级密码，",
      upgradeLink: "立即升级密码",
      upgradeSuffix: "。",
      roleAdmin: "管理员",
      roleMember: "会员",
      adminPortal: "管理后台",
      security: "安全性",
      signOut: "登出",
      cloudBadge: "云端同步",
      idleStatus: "云端同步 · AI 会回复你",
      workspaceNote: "账户与对话记录安全存储于 Cloudflare；请勿输入高度敏感私密信息",
      chatModeName: "对话",
      chatModeDesc: "自由交流想法",
      taskModeName: "任务",
      taskModeDesc: "分步完成目标",
      newChat: "新对话",
      newTask: "新任务",
      recentChats: "最近对话",
      recentTasks: "最近任务",
      searchChats: "搜索对话",
      searchTasks: "搜索任务",
      emptyChats: "你的对话会显示在这里。",
      emptyTasks: "你的任务记录会显示在这里。",
      emptySearch: "找不到相关记录。",
      homeModeChat: "CHATDOG · 对话",
      homeModeTask: "CHATDOG · 任务",
      greetingChat: "你好，",
      greetingTask: "准备好，",
      subtitleChat: "今天想从哪里开始？",
      subtitleTask: "写下目标，ChatDOG 会帮你拆成清晰步骤。",
      composerHintChat: "直接向 ChatDOG 提问",
      composerHintTask: "先说目标，ChatDOG 会逐步协助",
      promptChat: "问 ChatDOG 任何问题，可加图片、文件或语音…",
      promptTask: "描述想完成的任务，可加图片、文件或语音…",
      thinkingChat: "思考中",
      thinkingTask: "整理步骤中",
      waitingEffortLow: "极速整理回复中…",
      waitingEffortLowTask: "极速拆解步骤中…",
      waitingEffortMedium: "均衡推理分析中…",
      waitingEffortMediumTask: "均衡规划步骤中…",
      waitingEffortHigh: "深度推理思考中…",
      waitingEffortHighTask: "深度推演方案中…",
      waitingChat: "正在等待 AI 回复…",
      waitingTask: "正在整理任务步骤…",
      retryBtn: "重试",
      retryStatus: "未收到回复，可以重试。",
      deleteConfirm: "确定要永久删除这段对话吗？",
      deleteAria: "删除对话",
      deleteTag: "永久删除",
      deleteTitle: "删除这段对话？",
      deleteDesc: "删除后将无法恢复，对话记录也会同步从云端永久移除。",
      deleteConfirmBtn: "永久删除",
      deletingBtn: "删除中…",
      deleteMsgOne: "1 条消息",
      deleteMsgCount: "{n} 条消息",
      effortAria: "DOG 模型与思考强度",
      effortLabel: "DOG 模型与思考强度",
      effortLowModel: "DOG Lite",
      effortLow: "极速",
      effortLowSub: "DOG Lite · 最快回复",
      effortLowTip: "DOG Lite — 极速回复（最低延迟）",
      effortMediumModel: "DOG Pro",
      effortMedium: "均衡",
      effortMediumSub: "DOG Pro · 均衡推理",
      effortMediumTip: "DOG Pro — 均衡思考（较深入分析问题）",
      effortHighModel: "DOG Ultra",
      effortHigh: "深度",
      effortHighSub: "DOG Ultra · 深度推理",
      effortHighTip: "DOG Ultra — 深度思考（适合复杂推理与规划）",
      effortTaskLocked: "任务模式固定使用最强模型 DOG Ultra · 深度",
      hudTaskKicker: "MEADOW // 02 · ASTRAL NIGHT",
      hudTaskTitle: "紫夜星原 · 已锁定 DOG ULTRA",
      hudChatKicker: "AURORA // 01 · SILK SKY",
      hudChatTitle: "极光丝绸星云 · 自由切换模型",
      attachAria: "附加图片或文件",
      attachmentsAria: "已附加图片与文件",
      addPhoto: "上传图片",
      addPhotoDesc: "PNG、JPG、WebP（支持粘贴截图）",
      addFile: "上传文件",
      addFileDesc: "PDF、文本、CSV、代码或音频",
      attachLimitNote: "最多 5 个附件 · 单文件上限 4 MB",
      dropHint: "松开即可附加图片或文件",
      removeAttachmentAria: "移除附件",
      voiceBtnAria: "实时语音输入",
      aiVoiceBtnAria: "AI 高准确度语音转文字",
      voiceListening: "正在聆听… 说完再点麦克风停止",
      voiceRecording: "AI 录音中… 再点一次开始转写",
      voiceTranscribing: "AI 正在转写语音…",
      voiceCancel: "取消",
      voiceDone: "语音已转为文字，可编辑或直接发送。",
      voiceEmpty: "未检测到清晰语音，请再试一次。",
      sendAria: "发送消息",
      stopAria: "停止回复",
      stoppedStatus: "已停止生成回复。",
      errTooManyAttachments: `每次最多可附带 ${MAX_ATTACHMENTS} 个图片或文件。`,
      errAttachmentTooLarge: "单个文件上限为 4 MB，请压缩后再试。",
      errTotalAttachmentsTooLarge: "所有附件合计不可超过 8 MB。",
      errUnsupportedFile: "暂不支持此文件格式，请使用图片、PDF、音频或纯文本／代码文件。",
      errAttachmentRead: "读取文件失败，请再试一次。",
      errMicDenied: "未获得麦克风权限，请在浏览器允许使用麦克风。",
      errVoiceUnsupported: "当前浏览器暂不支持录音或语音输入。",
      errTranscribeFailed: "语音转文字失败，请稍后再试。",
      pwTitle: "修改密码",
      pwOld: "当前密码",
      pwNext: "新密码",
      pwConfirm: "确认新密码",
      pwSave: "更新密码",
      pwCancel: "取消",
      pwSuccess: "密码已更新，其他登录会话已退出。",
      pwInvalidOld: "当前密码不正确。",
      pwSignedOut: "请先登录。",
      pwError: "暂时无法修改密码，请稍后再试。",
      resetTitle: "忘记密码／重置密码",
      resetDesc: "ChatDOG 无需邮箱。你可以向管理员提交重置申请，获取一次性重置码后即可自行设置新密码。",
      resetTabRequest: "提交重置申请",
      resetTabRedeem: "我有重置码",
      resetNoteLabel: "身份核实备注（选填）",
      resetNotePlaceholder: "例如你的名字或联系方式，方便管理员确认身份",
      resetSubmitReq: "提交申请给管理员",
      resetSending: "处理中…",
      resetReqSent: "已提交重置密码申请！请联系管理员核实身份并领取 30 分钟一次性重置码。",
      resetCodeLabel: "一次性重置码",
      resetCodePlaceholder: "例如 ABCD-EFGH-2345",
      resetApplyBtn: "重置密码并登录",
      resetInvalidCode: "用户名或一次性重置码无效／已过期。",
      resetClose: "关闭",
      errPromptTooLong: `每条提问不可超过 ${MAX_USER_CHARS} 个字。`,
      emptyFallback: "（此段对话暂时没有可显示的消息内容。）",
      historyFallback: "对话记录",
      photoFallback: "图片",
      fileFallback: "文件",
      wsAriaLabel: "ChatDOG 工作区",
      navAriaLabel: "选择工作区",
      sidebarCloseAria: "收起侧栏",
      sidebarOpenAria: "打开侧栏",
      promptLabelAria: "输入消息",
      scrollBottomAria: "滚动至最新消息",
      scrollBottomNew: "有新回复",
      cmdBtnAria: "快速命令面板（⌘K / Ctrl+K）",
      cmdPlaceholder: "搜索对话或输入命令（例如：新对话、深色模式、联网）…",
      cmdSecActions: "快速命令",
      cmdSecConvs: "当前模式对话",
      cmdEmpty: "找不到匹配的对话或命令",
      cmdHintNav: "↑↓ 选择 · Enter 执行 · Esc 关闭",
      cmdSwitchTask: "切换至任务模式（DOG Ultra）",
      cmdSwitchChat: "切换至对话模式",
      cmdToggleWebSearch: "开关 Google 联网搜索",
      cmdCycleModel: "切换 DOG 模型（Lite / Pro / Ultra）",
      cmdToggleTheme: "切换深色 / 浅色主题",
      cmdToggleSidebar: "展开 / 收起侧栏",
      cmdOpenAdmin: "进入管理后台（Studio Console）",
      cmdOn: "已开启",
      cmdOff: "已关闭",
      effortImageModel: "DOG Bark",
      effortImage: "绘图",
      effortImageSub: "DOG Bark · AI 制作图片",
      effortImageTip: "DOG Bark — 免费每日额度 AI 绘图（Gemini 优化描述 + FLUX.1）",
      imageGenLabel: "制作图片",
      imageGenOnTip: "已切换至 AI 制作图片模式（每日免费额度）",
      imageGenOffTip: "点击开启 AI 制作图片模式（或在对话说“帮我画…”）",
      composerHintImage: "描述你想制作的画面，ChatDOG 会为你绘制图片",
      promptImage: "描述你想制作的图片（例如：星空下喝咖啡的柴犬，赛博朋克风格）…",
      waitingImageGen: "Gemini 构思画面中 · 正在绘制高清图片…",
      waitingImageSearchGen: "正在联网搜索真实参考并绘制图片…",
      statusImageSearchDone: "已结合联网搜索参考资料生成图片",
      statusImageSearchFallback: "搜索暂时忙碌，已自动改用普通绘图完成",
      imgZoomBtn: "查看大图",
      imgDownloadBtn: "下载图片",
      imgRedrawBtn: "再画一张",
      imgPromptToggle: "查看英文绘图提示词",
      imgLightboxClose: "关闭预览",
      cmdToggleImageGen: "开关 AI 制作图片（DOG Bark）",
      errImageQuotaExceeded: "今日个人 AI 绘图免费额度已用完，明天 00:00 UTC 自动重置。",
      errImageGlobalQuota: "全站今日免费 AI 绘图安全额度已达上限，将于 00:00 UTC 重置。",
      errImageUnavailable: "AI 绘图引擎尚未就绪，请稍后再试。",
      errImageFailed: "AI 绘图暂时忙碌或无法生成，请换个描述再试。",
      errInvalidImagePrompt: "请输入想制作图片的描述文字。",
      errChatQuotaExceeded: "今日账户 AI 对话免费额度已用完，明天 00:00 UTC 自动重置。",
      errSecurityBlocked: "请求已被企业安全防火墙拦截，如有误判请稍候或联系管理员。",
      errServiceLockdown: "系统正处于紧急安全锁定模式，暂停常规操作，请稍后再试。"
    },
    en: {
      pageTitle: "ChatDOG — Good company for big ideas",
      language: "Language",
      selectLanguage: "Select language",
      homeAriaLabel: "ChatDOG home",
      closeSignIn: "Close sign in",
      authTabsAriaLabel: "Choose sign in or account creation",
      sideHeadlineBefore: "Good ideas like ",
      sideHeadlineEm: "company.",
      accountTag: "CHATDOG ACCOUNT",
      sideBadge: "ACCOUNT ACCESS · CLOUD SYNC",
      sideSubtitle: "Sign in or create your ChatDOG account. No email needed.",
      signIn: "Sign in",
      createAccount: "Create account",
      signInTitle: "Sign in",
      createTitle: "Create your account",
      signInIntro: "Sign in to your ChatDOG workspace.",
      createIntro: "Choose a username and password to join ChatDOG.",
      username: "Username",
      usernamePlaceholder: "3–24 letters, numbers, _ or -",
      password: "Password",
      passwordHint: "(8 characters or more)",
      passwordPlaceholderLogin: "Enter your password",
      passwordPlaceholderCreate: "Create a password",
      confirmPassword: "Confirm password",
      confirmPasswordPlaceholder: "Re-enter your password",
      errInvalidCustomInstructions: "Custom instructions are invalid or exceed the character limit.",
      errInvalidConvTitle: "Conversation title cannot be empty.",
      copyMsg: "Copy",
      copiedMsg: "Copied",
      copyCode: "Copy code",
      copiedCode: "Copied",
      regenerateMsg: "Regenerate",
      editMsg: "Edit",
      editSaveSend: "Save & Send",
      editCancel: "Cancel",
      ttsPlay: "Read aloud",
      ttsStop: "Stop reading",
      ttsUnsupported: "Speech synthesis is not supported in this browser",
      sourcesLabel: "Sources",
      webSearchLabel: "Web Search",
      webSearchOnTip: "Google Search Grounding enabled (Free tier)",
      webSearchOffTip: "Enable live Google Search Grounding",
      taskProgressLabel: "Completed {done} / {total} steps",
      taskStepAsk: "Expand step",
      taskStepPrompt: "Please break down this step in detail with concrete actions: {step}",
      pinConv: "Pin conversation",
      unpinConv: "Unpin conversation",
      renameConv: "Rename",
      renameSave: "Save title",
      renameCancel: "Cancel rename",
      exportEmpty: "No messages to copy yet",
      undoDeleteText: "Deleted “{title}”",
      undoDeleteBtn: "Undo",
      undoRestoredToast: "Conversation restored",
      pinnedBadge: "Pinned",
      settingsBtn: "Workspace settings",
      settingsTitle: "Workspace settings",
      settingsDesc: "Switch interface language, theme, RTX backdrop performance, and custom AI instructions.",
      settingsLangLabel: "Language",
      settingsThemeLabel: "Appearance",
      settingsThemeAuto: "System",
      settingsThemeDark: "Obsidian Dark",
      settingsThemeLight: "Pearl Light",
      settingsBgLabel: "Sci-Fi Backdrop",
      settingsBgUltra: "RTX Ultra",
      settingsBgBalanced: "Balanced",
      settingsBgMinimal: "Static Saver",
      settingsAutoTts: "Auto-read AI replies (hands-free)",
      autoTtsOff: "Off",
      autoTtsOn: "On",
      settingsFpsHud: "Live FPS & DRS performance HUD",
      settingsCustomLabel: "Custom Instructions (Personal Memory)",
      settingsCustomPlaceholder: "e.g., Keep replies concise, explain trade-offs clearly, prefer TypeScript examples...",
      settingsCustomHint: "Included safely with each AI request (up to 1000 chars, stored locally in your browser).",
      settingsClose: "Done",
      settingsSaved: "Settings saved automatically",
      truncatedNotice: "This reply was cut short before finishing",
      continueMsg: "Continue generating",
      continuePrompt: "Continue seamlessly from the exact last character of your previous reply without repeating earlier text.",
      statusFailover: "Primary lane busy — switching to backup lane…",
      statusContinuing: "Long reply — seamlessly continuing…",
      statusSearchFallback: "Web Search quota reached — continuing in standard mode…",
      demoYouLabel: "YOU ASKED",
      show: "Show",
      hide: "Hide",
      adminCodeLabel: "Admin confirmation password",
      adminCodePlaceholder: "Required for administrator access",
      signingIn: "Signing in…",
      creating: "Creating…",
      accountNote: "ChatDOG syncs your account and conversations securely in Cloudflare.",
      forgot: "Forgot password?",
      forgotHelp: "Contact an administrator for help with account access. Automatic email recovery is not available.",
      errMissingFields: "Please enter your username and password.",
      errInvalidUsername: "Use 3–24 letters, numbers, underscores, or hyphens.",
      errInvalidPassword: "Password must be 8–1024 characters.",
      errPasswordMismatch: "Passwords do not match.",
      errInvalidCredentials: "Incorrect username or password.",
      errAccountNotFound: "Account not found. Please create an account first.",
      errUsernameExists: "That username is already taken.",
      errAccountDisabled: "This account is disabled. Please contact an administrator.",
      errSignupClosed: "New public sign-ups are currently paused. Please contact an administrator.",
      botCheckLabel: "Cloudflare Bot Protection",
      botCheckLoading: "Loading Cloudflare security check…",
      botCheckRequired: "Please complete the Cloudflare verification above before continuing.",
      botCheckExpired: "Verification expired — refreshing automatically. Please confirm again.",
      botCheckError: "Could not load Cloudflare verification. Check your connection or content blocker and retry.",
      botCheckRetry: "Reload check",
      errBotVerificationFailed: "Cloudflare bot verification failed or expired. Please complete the check again.",
      errAdminCode: "Incorrect admin confirmation password.",
      errAdminSetupRequired: "Admin confirmation password is not configured on the server yet.",
      errAdminOnly: "Administrator access is required for this action.",
      errPasswordUpgradeRequired: "This account requires a password upgrade before signing in.",
      errAuthConflict: "Account credentials changed recently. Please refresh and try again.",
      errBadRequest: "Invalid request. Please check your input and try again.",
      errServiceUnavailable: "Cloud service is temporarily unavailable. Please try again shortly.",
      errInvalidChatInput: "Invalid message format or model option. Please review and try again.",
      errConversationAction: "That conversation could not be updated or was not found.",
      errContentFiltered: "The AI response could not be shown due to safety filters. Please rephrase and try again.",
      errUpstreamTimeout: "The AI took too long to respond. Please try again.",
      errRateLimited: "Too many requests. Please wait a moment and try again.",
      errAiQuotaExceeded: "AI free-tier quota is temporarily full. Please wait a minute or try turning off Web Search.",
      errGeneric: "ChatDOG is busy right now. Please try again shortly.",
      errOffline: "You are offline. Your message is preserved — tap Retry once reconnected.",
      onlineRestoredToast: "Back online!",
      shareConv: "Copy clean conversation summary",
      copiedShareToast: "Conversation summary copied — ready to paste and share",
      errSaveWarning: "Reply received, but cloud save failed temporarily.",
      signoutFailed: "Sign-out could not be confirmed. Check your connection and try again.",
      signedOutNotice: "You have signed out. Your account and conversations remain safe in Cloudflare.",
      upgradePrefix: "This account requires a password upgrade. ",
      upgradeLink: "Upgrade password now",
      upgradeSuffix: ".",
      roleAdmin: "Admin",
      roleMember: "Member",
      adminPortal: "Admin Portal",
      security: "Security",
      signOut: "Sign out",
      cloudBadge: "Cloud Sync",
      idleStatus: "Cloud Sync · AI ready",
      workspaceNote: "Account & conversations sync in Cloudflare; avoid sharing highly sensitive secrets",
      chatModeName: "Chat",
      chatModeDesc: "Explore ideas freely",
      taskModeName: "Task",
      taskModeDesc: "Step-by-step action plan",
      newChat: "New chat",
      newTask: "New task",
      recentChats: "Recent chats",
      recentTasks: "Recent tasks",
      searchChats: "Search chats",
      searchTasks: "Search tasks",
      emptyChats: "Your conversations will appear here.",
      emptyTasks: "Your task sessions will appear here.",
      emptySearch: "No matching conversations.",
      homeModeChat: "CHATDOG · CHAT",
      homeModeTask: "CHATDOG · TASK",
      greetingChat: "Hello, ",
      greetingTask: "Ready, ",
      subtitleChat: "What would you like to start with today?",
      subtitleTask: "Describe your goal and ChatDOG will break it into clear steps.",
      composerHintChat: "Ask ChatDOG anything",
      composerHintTask: "Share your goal for step-by-step help",
      promptChat: "Ask anything — add photos, files, or voice…",
      promptTask: "Describe your task — add photos, files, or voice…",
      thinkingChat: "Thinking",
      thinkingTask: "Planning steps",
      waitingEffortLow: "Drafting a fast reply…",
      waitingEffortLowTask: "Drafting quick steps…",
      waitingEffortMedium: "Analyzing with balanced reasoning…",
      waitingEffortMediumTask: "Planning balanced steps…",
      waitingEffortHigh: "Deep reasoning in progress…",
      waitingEffortHighTask: "Building deep action plan…",
      waitingChat: "Waiting for AI reply…",
      waitingTask: "Preparing task steps…",
      retryBtn: "Try again",
      retryStatus: "No reply received. You can try again.",
      deleteConfirm: "Permanently delete this conversation?",
      deleteAria: "Delete conversation",
      deleteTag: "PERMANENT DELETE",
      deleteTitle: "Delete this conversation?",
      deleteDesc: "This action cannot be undone. The conversation will be permanently removed from Cloudflare.",
      deleteConfirmBtn: "Delete permanently",
      deletingBtn: "Deleting…",
      deleteMsgCount: "{n} messages",
      deleteMsgOne: "1 message",
      effortAria: "DOG model & thinking effort",
      effortLabel: "DOG Models",
      effortLowModel: "DOG Lite",
      effortLow: "Fast",
      effortLowSub: "DOG Lite · Fastest replies",
      effortLowTip: "DOG Lite — Fastest replies with low latency",
      effortMediumModel: "DOG Pro",
      effortMedium: "Balanced",
      effortMediumSub: "DOG Pro · Balanced reasoning",
      effortMediumTip: "DOG Pro — Balanced reasoning for harder prompts",
      effortHighModel: "DOG Ultra",
      effortHigh: "Deep",
      effortHighSub: "DOG Ultra · Deep reasoning",
      effortHighTip: "DOG Ultra — Deepest thinking for complex reasoning",
      effortTaskLocked: "Task mode is locked to DOG Ultra · Deep",
      hudTaskKicker: "MEADOW // 02 · ASTRAL NIGHT",
      hudTaskTitle: "ASTRAL VIOLET MEADOW · DOG ULTRA LOCKED",
      hudChatKicker: "AURORA // 01 · SILK SKY",
      hudChatTitle: "AURORA SILK SKY · ALL MODELS UNLOCKED",
      attachAria: "Attach photos or files",
      attachmentsAria: "Attached photos and files",
      addPhoto: "Upload photo",
      addPhotoDesc: "PNG, JPG, WebP (or paste screenshots)",
      addFile: "Upload files",
      addFileDesc: "PDF, text, CSV, code, or audio",
      attachLimitNote: "Up to 5 attachments · 4 MB max each",
      dropHint: "Drop photos or files to attach",
      removeAttachmentAria: "Remove attachment",
      voiceBtnAria: "Live voice dictation",
      aiVoiceBtnAria: "AI voice transcription",
      voiceListening: "Listening… click mic again to stop",
      voiceRecording: "Recording for AI transcription… click to stop",
      voiceTranscribing: "Transcribing voice with AI…",
      voiceCancel: "Cancel",
      voiceDone: "Voice transcribed. Review or press Enter to send.",
      voiceEmpty: "No clear speech detected. Please try again.",
      sendAria: "Send message",
      stopAria: "Stop generating",
      stoppedStatus: "Generation stopped.",
      errTooManyAttachments: `You can attach up to ${MAX_ATTACHMENTS} photos or files per message.`,
      errAttachmentTooLarge: "Each attachment must be 4 MB or smaller.",
      errTotalAttachmentsTooLarge: "Total attachments cannot exceed 8 MB.",
      errUnsupportedFile: "Unsupported file type. Use images, PDF, audio, or text/code files.",
      errAttachmentRead: "Could not read that file. Please try again.",
      errMicDenied: "Microphone access was denied. Please allow microphone permission.",
      errVoiceUnsupported: "Voice recording/dictation is not supported in this browser.",
      errTranscribeFailed: "Voice transcription failed. Please try again.",
      pwTitle: "Change password",
      pwOld: "Current password",
      pwNext: "New password",
      pwConfirm: "Confirm new password",
      pwSave: "Update password",
      pwCancel: "Cancel",
      pwSuccess: "Password updated. Other sessions have been signed out.",
      pwInvalidOld: "The current password is incorrect.",
      pwSignedOut: "Please sign in first.",
      pwError: "Password could not be changed. Please try again later.",
      resetTitle: "Forgot / Reset password",
      resetDesc: "ChatDOG doesn't use email. Submit a reset request to an administrator, then use the one-time 30-minute reset code to choose a new password.",
      resetTabRequest: "Request reset",
      resetTabRedeem: "I have a code",
      resetNoteLabel: "Verification note (optional)",
      resetNotePlaceholder: "Your name or how the admin can verify your identity",
      resetSubmitReq: "Send request to admin",
      resetSending: "Processing…",
      resetReqSent: "Reset request submitted! Contact an administrator to verify your identity and receive a 30-minute one-time reset code.",
      resetCodeLabel: "One-time reset code",
      resetCodePlaceholder: "e.g. ABCD-EFGH-2345",
      resetApplyBtn: "Reset password & sign in",
      resetInvalidCode: "Invalid or expired username or reset code.",
      resetClose: "Close",
      errPromptTooLong: `Each message cannot exceed ${MAX_USER_CHARS} characters.`,
      emptyFallback: "(No visible messages in this conversation yet.)",
      historyFallback: "Conversation",
      photoFallback: "photo",
      fileFallback: "file",
      wsAriaLabel: "ChatDOG workspace",
      navAriaLabel: "Choose workspace",
      sidebarCloseAria: "Collapse sidebar",
      sidebarOpenAria: "Open sidebar",
      promptLabelAria: "Message input",
      scrollBottomAria: "Scroll to latest message",
      scrollBottomNew: "New reply",
      cmdBtnAria: "Quick command palette (⌘K / Ctrl+K)",
      cmdPlaceholder: "Search conversations or jump to a command…",
      cmdSecActions: "Quick actions",
      cmdSecConvs: "Conversations",
      cmdEmpty: "No matching conversations or commands",
      cmdHintNav: "↑↓ Navigate · Enter Run · Esc Close",
      cmdSwitchTask: "Switch to Task mode (DOG Ultra)",
      cmdSwitchChat: "Switch to Chat mode",
      cmdToggleWebSearch: "Toggle Google Web Search",
      cmdCycleModel: "Cycle DOG model (Lite / Pro / Ultra)",
      cmdToggleTheme: "Toggle dark / light theme",
      cmdToggleSidebar: "Toggle sidebar",
      cmdOpenAdmin: "Open Admin Studio Console",
      cmdOn: "On",
      cmdOff: "Off",
      effortImageModel: "DOG Bark",
      effortImage: "Image",
      effortImageSub: "DOG Bark · AI Image Creation",
      effortImageTip: "DOG Bark — Free daily AI image generation (Gemini prompt + FLUX.1)",
      imageGenLabel: "Create Image",
      imageGenOnTip: "AI Image Studio active (free daily quota)",
      imageGenOffTip: "Enable AI Image Studio (or say 'draw an image of...' in chat)",
      composerHintImage: "Describe the image you want and ChatDOG will create it",
      promptImage: "Describe an image to create (e.g. a Shiba Inu drinking coffee in space, cyberpunk)…",
      waitingImageGen: "Crafting visual prompt with Gemini · Rendering image…",
      waitingImageSearchGen: "Searching the web for real references & rendering image…",
      statusImageSearchDone: "Generated image using live web references",
      statusImageSearchFallback: "Search busy — generated image without web references",
      imgZoomBtn: "Zoom",
      imgDownloadBtn: "Download",
      imgRedrawBtn: "Redraw",
      imgPromptToggle: "View refined prompt",
      imgLightboxClose: "Close preview",
      cmdToggleImageGen: "Toggle AI Image Studio (DOG Bark)",
      errImageQuotaExceeded: "Your daily free image quota is used up. Resets at 00:00 UTC.",
      errImageGlobalQuota: "Daily site-wide free image limit reached to stay $0. Resets at 00:00 UTC.",
      errImageUnavailable: "AI image engine is unavailable right now.",
      errImageFailed: "Image generation failed temporarily. Please try a different prompt.",
      errInvalidImagePrompt: "Please enter a description for the image you want to create.",
      errChatQuotaExceeded: "Your daily free AI chat quota is used up. Resets at 00:00 UTC.",
      errSecurityBlocked: "Request blocked by the Enterprise Security Shield. Please try again later or contact an administrator.",
      errServiceLockdown: "System is currently in emergency security lockdown mode. Please try again later."
    },
    ja: {
      pageTitle: "ChatDOG — いいアイデアに、いい仲間を",
      language: "言語",
      selectLanguage: "言語を選択",
      homeAriaLabel: "ChatDOG ホーム",
      closeSignIn: "ログイン画面を閉じる",
      authTabsAriaLabel: "ログインまたはアカウント作成を選択",
      sideHeadlineBefore: "いいアイデアには",
      sideHeadlineEm: "仲間がいる。",
      accountTag: "CHATDOG アカウント",
      sideBadge: "アカウント · クラウド同期",
      sideSubtitle: "ログインまたは ChatDOG アカウントを作成。メールは不要です。",
      signIn: "ログイン",
      createAccount: "アカウント作成",
      signInTitle: "ログイン",
      createTitle: "アカウントを作成",
      signInIntro: "ChatDOG ワークスペースにログインしてください。",
      createIntro: "ユーザー名とパスワードを選んで ChatDOG に参加しましょう。",
      username: "ユーザー名",
      usernamePlaceholder: "3〜24文字（英数字、_、-）",
      password: "パスワード",
      passwordHint: "（8文字以上）",
      passwordPlaceholderLogin: "パスワードを入力",
      passwordPlaceholderCreate: "パスワードを作成",
      confirmPassword: "パスワードを確認",
      confirmPasswordPlaceholder: "パスワードをもう一度入力",
      errInvalidCustomInstructions: "カスタム指示の形式が無効か、文字数上限を超えています。",
      errInvalidConvTitle: "会話タイトルは空にできません。",
      copyMsg: "コピー",
      copiedMsg: "コピー済み",
      copyCode: "コードをコピー",
      copiedCode: "コピー済み",
      regenerateMsg: "再生成",
      editMsg: "編集",
      editSaveSend: "保存して再送信",
      editCancel: "キャンセル",
      ttsPlay: "読み上げ",
      ttsStop: "読み上げ停止",
      ttsUnsupported: "このブラウザは音声読み上げに対応していません",
      sourcesLabel: "参照ソース",
      webSearchLabel: "ウェブ検索",
      webSearchOnTip: "Google リアルタイム検索が有効です（無料）",
      webSearchOffTip: "Google リアルタイム検索を有効にする",
      taskProgressLabel: "完了 {done} / {total} ステップ",
      taskStepAsk: "詳しく分解",
      taskStepPrompt: "このステップを具体的な手順とともに詳しく解説してください：{step}",
      pinConv: "会話をピン留め",
      unpinConv: "ピン留めを解除",
      renameConv: "名前を変更",
      renameSave: "保存",
      renameCancel: "キャンセル",
      exportEmpty: "コピーできるメッセージがありません",
      undoDeleteText: "「{title}」を削除しました",
      undoDeleteBtn: "元に戻す",
      undoRestoredToast: "会話を復元しました",
      pinnedBadge: "ピン留め",
      settingsBtn: "ワークスペース設定",
      settingsTitle: "ワークスペース設定",
      settingsDesc: "表示言語、テーマ、RTX 背景パフォーマンス、AI カスタム指示をリアルタイムに切替えます。",
      settingsLangLabel: "表示言語",
      settingsThemeLabel: "外観テーマ",
      settingsThemeAuto: "システム準拠",
      settingsThemeDark: "ダーク",
      settingsThemeLight: "ライト",
      settingsBgLabel: "SF 背景品質",
      settingsBgUltra: "RTX ウルトラ",
      settingsBgBalanced: "バランス",
      settingsBgMinimal: "省電力スタティック",
      settingsAutoTts: "AIの返信を自動読み上げ",
      autoTtsOff: "オフ",
      autoTtsOn: "オン",
      settingsFpsHud: "リアルタイム FPS パフォーマンス表示",
      settingsCustomLabel: "AI カスタム指示（パーソナル設定）",
      settingsCustomPlaceholder: "例：簡潔に要点を先に答えてください。コードは TypeScript を優先…",
      settingsCustomHint: "毎回のリクエストに安全に反映されます（最大 1000 文字、ブラウザに保存）。",
      settingsClose: "完了",
      settingsSaved: "設定を自動保存しました",
      truncatedNotice: "この返信は長さまたは接続の中断により途中で止まりました",
      continueMsg: "続きを生成",
      continuePrompt: "直前の返信の最後の文字から、前文を繰り返さずにそのまま続きを書いて完成させてください。",
      statusFailover: "回線が混雑しているため高速ルートへ切替中…",
      statusContinuing: "長文のため自動で続きを生成中…",
      statusSearchFallback: "ウェブ検索の上限に達したため、通常モードで応答中…",
      demoYouLabel: "あなたの質問",
      show: "表示",
      hide: "非表示",
      adminCodeLabel: "管理者確認用パスワード",
      adminCodePlaceholder: "管理者ログイン時のみ入力",
      signingIn: "ログイン中…",
      creating: "作成中…",
      accountNote: "ChatDOG は Cloudflare にアカウントと会話を安全に同期します。",
      forgot: "パスワードをお忘れですか？",
      forgotHelp: "アカウントへのアクセスについては管理者に連絡してください。メールによる自動復旧は現在利用できません。",
      errMissingFields: "ユーザー名とパスワードを入力してください。",
      errInvalidUsername: "ユーザー名は3〜24文字の英数字、_、-で入力してください。",
      errInvalidPassword: "パスワードは8〜1024文字で入力してください。",
      errPasswordMismatch: "パスワードが一致しません。",
      errInvalidCredentials: "ユーザー名またはパスワードが正しくありません。",
      errAccountNotFound: "アカウントが見つかりません。先に作成してください。",
      errUsernameExists: "そのユーザー名はすでに使われています。",
      errAccountDisabled: "このアカウントは現在無効です。管理者に連絡してください。",
      errSignupClosed: "現在、新規公開登録を一時停止しています。管理者にお問い合わせください。",
      botCheckLabel: "Cloudflare ボット対策認証",
      botCheckLoading: "Cloudflare セキュリティ認証を読み込み中…",
      botCheckRequired: "続行する前に上の Cloudflare 認証を完了してください。",
      botCheckExpired: "認証の有効期限が切れました。自動で再読み込みしています。もう一度確認してください。",
      botCheckError: "Cloudflare 認証を読み込めませんでした。接続やコンテンツブロッカーを確認して再試行してください。",
      botCheckRetry: "認証を再読み込み",
      errBotVerificationFailed: "Cloudflare ボット認証に失敗したか期限切れです。もう一度認証してください。",
      errAdminCode: "管理者確認用パスワードが正しくありません。",
      errAdminSetupRequired: "管理者確認用パスワードがサーバーに未設定です。しばらくしてからお試しください。",
      errAdminOnly: "この操作には管理者権限が必要です。",
      errPasswordUpgradeRequired: "ログイン前にパスワードの更新が必要です。",
      errAuthConflict: "アカウントの状態が更新されました。再読み込みしてお試しください。",
      errBadRequest: "入力内容またはリクエスト形式が正しくありません。",
      errServiceUnavailable: "クラウドサービスが一時的に利用できません。しばらくしてからお試しください。",
      errInvalidChatInput: "メッセージ形式またはモデル選択が無効です。内容を確認して再試行してください。",
      errConversationAction: "会話が見つからないか、更新できませんでした。再読み込みしてください。",
      errContentFiltered: "安全性フィルターにより応答を表示できませんでした。表現を変えてお試しください。",
      errUpstreamTimeout: "AI の応答がタイムアウトしました。もう一度お試しください。",
      errRateLimited: "リクエストが多すぎます。しばらくしてから再試行してください。",
      errAiQuotaExceeded: "AI の無料枠上限に一時的に達しました。1分ほど待つか「ウェブ検索」をオフにして再試行してください。",
      errGeneric: "AI が混み合っています。しばらくしてからお試しください。",
      errOffline: "オフラインです。メッセージは保持されており、再接続後に再試行できます。",
      onlineRestoredToast: "オンラインに復帰しました！",
      shareConv: "会話の要約をコピー（プレーンテキスト）",
      copiedShareToast: "会話の要約をコピーしました。そのまま貼り付けて共有できます",
      errSaveWarning: "回答を受信しましたが、クラウド保存に一時的に失敗しました。",
      signoutFailed: "ログアウトを確認できませんでした。接続を確認して再試行してください。",
      signedOutNotice: "ログアウトしました。アカウントと履歴は Cloudflare に安全に保存されています。",
      upgradePrefix: "このアカウントはパスワードの更新が必要です。",
      upgradeLink: "今すぐ更新",
      upgradeSuffix: "",
      roleAdmin: "管理者",
      roleMember: "会員",
      adminPortal: "管理画面",
      security: "セキュリティ",
      signOut: "ログアウト",
      cloudBadge: "クラウド同期",
      idleStatus: "クラウド同期 · AI 準備完了",
      workspaceNote: "アカウントと会話履歴は Cloudflare に保存されます。機密情報の入力はお控えください",
      chatModeName: "チャット",
      chatModeDesc: "自由にアイデアを話す",
      taskModeName: "タスク",
      taskModeDesc: "手順ごとに目標を達成",
      newChat: "新しいチャット",
      newTask: "新しいタスク",
      recentChats: "最近のチャット",
      recentTasks: "最近のタスク",
      searchChats: "チャットを検索",
      searchTasks: "タスクを検索",
      emptyChats: "ここに会話履歴が表示されます。",
      emptyTasks: "ここにタスク履歴が表示されます。",
      emptySearch: "該当する履歴がありません。",
      homeModeChat: "CHATDOG · チャット",
      homeModeTask: "CHATDOG · タスク",
      greetingChat: "こんにちは、",
      greetingTask: "準備OK、",
      subtitleChat: "今日は何から始めましょうか？",
      subtitleTask: "目標を書くと、ChatDOG が手順を整理します。",
      composerHintChat: "ChatDOG に何でも聞いてください",
      composerHintTask: "目標を入力すると手順ごとに支援します",
      promptChat: "何でも聞いてください（写真・ファイル・音声対応）…",
      promptTask: "タスクを入力（写真・ファイル・音声対応）…",
      thinkingChat: "考え中",
      thinkingTask: "手順を整理中",
      waitingEffortLow: "すばやく回答を作成中…",
      waitingEffortLowTask: "すばやく手順を整理中…",
      waitingEffortMedium: "バランスよく推論・分析中…",
      waitingEffortMediumTask: "バランスよく手順を設計中…",
      waitingEffortHigh: "深く推論・思考中…",
      waitingEffortHighTask: "深い実行プランを構築中…",
      waitingChat: "AI の応答を待っています…",
      waitingTask: "タスク手順を整理しています…",
      retryBtn: "もう一度試す",
      retryStatus: "応答を受信できませんでした。再試行できます。",
      deleteConfirm: "この会話を完全に削除しますか？",
      deleteAria: "会話を削除",
      deleteTag: "完全削除",
      deleteTitle: "この会話を削除しますか？",
      deleteDesc: "この操作は取り消せません。会話履歴はクラウドから完全に削除されます。",
      deleteConfirmBtn: "完全に削除",
      deletingBtn: "削除中…",
      deleteMsgOne: "1 件のメッセージ",
      deleteMsgCount: "{n} 件のメッセージ",
      effortAria: "DOG モデルと思考レベル",
      effortLabel: "DOG モデル",
      effortLowModel: "DOG Lite",
      effortLow: "最速",
      effortLowSub: "DOG Lite · 最速応答",
      effortLowTip: "DOG Lite — 最速応答でスムーズに回答",
      effortMediumModel: "DOG Pro",
      effortMedium: "標準",
      effortMediumSub: "DOG Pro · バランス推論",
      effortMediumTip: "DOG Pro — バランスの取れた推論",
      effortHighModel: "DOG Ultra",
      effortHigh: "深い",
      effortHighSub: "DOG Ultra · 深い推論",
      effortHighTip: "DOG Ultra — 複雑な課題向けの深い思考",
      effortTaskLocked: "タスクモードは最強モデル DOG Ultra · 高度 に固定されています",
      hudTaskKicker: "MEADOW // 02 · ASTRAL NIGHT",
      hudTaskTitle: "紫夜星原 · DOG ULTRA 固定",
      hudChatKicker: "AURORA // 01 · SILK SKY",
      hudChatTitle: "オーロラシルク · 全モデル選択可",
      attachAria: "写真またはファイルを添付",
      attachmentsAria: "添付された写真とファイル",
      addPhoto: "写真をアップロード",
      addPhotoDesc: "PNG・JPG・WebP（貼り付け対応）",
      addFile: "ファイルをアップロード",
      addFileDesc: "PDF・テキスト・CSV・コード・音声",
      attachLimitNote: "最大 5 件 · 1ファイル上限 4 MB",
      dropHint: "ここにドロップして添付",
      removeAttachmentAria: "添付を削除",
      voiceBtnAria: "リアルタイム音声入力",
      aiVoiceBtnAria: "AI 高精度音声文字起こし",
      voiceListening: "聞き取り中… もう一度押すと停止",
      voiceRecording: "AI 録音中… もう一度押すと文字起こし",
      voiceTranscribing: "AI が音声を文字起こし中…",
      voiceCancel: "キャンセル",
      voiceDone: "音声を文字起こししました。",
      voiceEmpty: "音声を認識できませんでした。もう一度お試しください。",
      sendAria: "送信",
      stopAria: "生成を停止",
      stoppedStatus: "生成を停止しました。",
      errTooManyAttachments: `添付は最大 ${MAX_ATTACHMENTS} 件までです。`,
      errAttachmentTooLarge: "1ファイルあたり 4 MB 以下にしてください。",
      errTotalAttachmentsTooLarge: "添付ファイルの合計は 8 MB 以下にしてください。",
      errUnsupportedFile: "この形式には未対応です。画像・PDF・音声・テキスト／コードをご利用ください。",
      errAttachmentRead: "ファイルの読み込みに失敗しました。",
      errMicDenied: "マイクの権限が許可されていません。",
      errVoiceUnsupported: "このブラウザは音声入力に対応していません。",
      errTranscribeFailed: "音声の文字起こしに失敗しました。",
      pwTitle: "パスワードを変更",
      pwOld: "現在のパスワード",
      pwNext: "新しいパスワード",
      pwConfirm: "新しいパスワードを確認",
      pwSave: "パスワードを更新",
      pwCancel: "キャンセル",
      pwSuccess: "パスワードを更新しました。他のセッションからログアウトしました。",
      pwInvalidOld: "現在のパスワードが正しくありません。",
      pwSignedOut: "先にログインしてください。",
      pwError: "パスワードを変更できませんでした。後でもう一度お試しください。",
      resetTitle: "パスワードの再設定",
      resetDesc: "ChatDOG はメール不要です。管理者に再設定を申請し、30分間有効なワンタイムコードを受け取って新しいパスワードを設定してください。",
      resetTabRequest: "再設定を申請",
      resetTabRedeem: "コードを入力",
      resetNoteLabel: "本人確認メモ（任意）",
      resetNotePlaceholder: "お名前や連絡先など、管理者が本人確認できる情報",
      resetSubmitReq: "管理者に申請を送信",
      resetSending: "処理中…",
      resetReqSent: "申請を送信しました！管理者に本人確認の上、30分間有効なワンタイムコードを受け取ってください。",
      resetCodeLabel: "ワンタイム再設定コード",
      resetCodePlaceholder: "例: ABCD-EFGH-2345",
      resetApplyBtn: "パスワードを再設定してログイン",
      resetInvalidCode: "ユーザー名または再設定コードが無効か期限切れです。",
      resetClose: "閉じる",
      errPromptTooLong: `1回の質問は ${MAX_USER_CHARS} 文字以内にしてください。`,
      emptyFallback: "（表示できるメッセージがまだありません。）",
      historyFallback: "会話履歴",
      photoFallback: "写真",
      fileFallback: "ファイル",
      wsAriaLabel: "ChatDOG ワークスペース",
      navAriaLabel: "ワークスペースを選択",
      sidebarCloseAria: "サイドバーを閉じる",
      sidebarOpenAria: "サイドバーを開く",
      promptLabelAria: "メッセージ入力",
      scrollBottomAria: "最新のメッセージへスクロール",
      scrollBottomNew: "新着返信",
      cmdBtnAria: "クイックコマンド（⌘K / Ctrl+K）",
      cmdPlaceholder: "会話を検索またはコマンドを実行…",
      cmdSecActions: "クイックアクション",
      cmdSecConvs: "会話履歴",
      cmdEmpty: "一致する会話やコマンドがありません",
      cmdHintNav: "↑↓ 選択 · Enter 実行 · Esc 閉じる",
      cmdSwitchTask: "タスクモードへ切替（DOG Ultra）",
      cmdSwitchChat: "チャットモードへ切替",
      cmdToggleWebSearch: "ウェブ検索を切替",
      cmdCycleModel: "DOG モデルを切替（Lite / Pro / Ultra）",
      cmdToggleTheme: "ダーク / ライトテーマを切替",
      cmdToggleSidebar: "サイドバーを開閉",
      cmdOpenAdmin: "管理画面（Studio Console）を開く",
      cmdOn: "オン",
      cmdOff: "オフ",
      effortImageModel: "DOG Bark",
      effortImage: "画像生成",
      effortImageSub: "DOG Bark · AI 画像生成",
      effortImageTip: "DOG Bark — 毎日無料枠の AI 画像生成（Gemini + FLUX.1）",
      imageGenLabel: "画像生成",
      imageGenOnTip: "AI 画像生成モードが有効です（毎日無料枠）",
      imageGenOffTip: "AI 画像生成モードを切替（「画像を作って…」でも起動可能）",
      composerHintImage: "作成したい画像のイメージを入力してください",
      promptImage: "作りたい画像を説明（例：宇宙でコーヒーを飲む柴犬、サイバーパンク風）…",
      waitingImageGen: "Gemini が構図を最適化し、画像を生成しています…",
      waitingImageSearchGen: "ウェブで実物を検索し、画像を生成しています…",
      statusImageSearchDone: "ウェブ検索の参考情報をもとに画像を生成しました",
      statusImageSearchFallback: "検索が混雑しているため、通常モードで画像を生成しました",
      imgZoomBtn: "拡大",
      imgDownloadBtn: "保存",
      imgRedrawBtn: "再生成",
      imgPromptToggle: "生成プロンプトを表示",
      imgLightboxClose: "閉じる",
      cmdToggleImageGen: "AI 画像生成（DOG Bark）を切替",
      errImageQuotaExceeded: "本日の無料画像生成枠を使い切りました（00:00 UTC にリセット）。",
      errImageGlobalQuota: "サイト全体の本日無料画像枠の上限に達しました（00:00 UTC リセット）。",
      errImageUnavailable: "画像生成エンジンは現在利用できません。",
      errImageFailed: "画像生成に失敗しました。別の説明で再度お試しください。",
      errInvalidImagePrompt: "生成したい画像の説明を入力してください。",
      errChatQuotaExceeded: "本日の AI チャット無料枠を使い切りました（00:00 UTC リセット）。",
      errSecurityBlocked: "リクエストはエンタープライズセキュリティファイアウォールによりブロックされました。",
      errServiceLockdown: "現在システムは緊急セキュリティロックダウン中です。しばらくしてから再試行してください。"
    }
  };

  let currentLanguage = "zh-Hant";
  try {
    const savedLang = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (savedLang && UI_COPY[savedLang]) currentLanguage = savedLang;
  } catch {}

  const t = key => (UI_COPY[currentLanguage] || UI_COPY["zh-Hant"])[key] || UI_COPY.en[key] || key;

  // Store original English strings for landing page nodes only (never overlay/workspace!)
  const landingAttrOriginals = new WeakMap();
  const landingRoots = () =>
    [q(".announcement"), q("header.nav-wrap"), q("main#top"), q("footer.footer")].filter(Boolean);

  function translateLandingPage(langCode) {
    const dict = LANDING_TRANSLATIONS[langCode] || {};
    document.documentElement.lang = langCode;
    document.title = t("pageTitle");

    for (const root of landingRoots()) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        if (node.parentElement?.closest("#chatdog-language-control")) continue;
        if (node.parentElement?.dataset?.chatdogDemoEdited) continue;
        if (node.__origText === undefined) node.__origText = node.nodeValue;
        const orig = node.__origText;
        const trimmed = orig.trim();
        if (!trimmed) continue;
        if (Object.prototype.hasOwnProperty.call(dict, trimmed)) {
          const next = orig.replace(trimmed, dict[trimmed]);
          if (node.nodeValue !== next) node.nodeValue = next;
        } else if (node.nodeValue !== orig) {
          node.nodeValue = orig;
        }
      }

      qa("[placeholder], [aria-label], [title], [data-prompt]", root).forEach(el => {
        if (el.closest("#chatdog-language-control")) return;
        if (!landingAttrOriginals.has(el)) {
          landingAttrOriginals.set(el, {
            placeholder: el.getAttribute("placeholder"),
            "aria-label": el.getAttribute("aria-label"),
            title: el.getAttribute("title"),
            "data-prompt": el.getAttribute("data-prompt")
          });
        }
        const origs = landingAttrOriginals.get(el);
        for (const attr of ["placeholder", "aria-label", "title", "data-prompt"]) {
          const orig = origs[attr];
          if (orig === null) continue;
          const next = dict[orig.trim()] || orig;
          if (el.getAttribute(attr) !== next) el.setAttribute(attr, next);
        }
      });
    }

    const demoOut = q(".reply-text");
    if (demoOut?.dataset?.chatdogDemoState === "recent") {
      const recentMap = {
        en: "This is the landing-page preview. Sign in to view and reopen your saved cloud conversations in the workspace.",
        ja: "こちらはプレビューです。ログインするとワークスペースで保存済みの会話履歴を開けます。",
        "zh-Hans": "这里是首页互动预览；登录账户后即可在工作区左侧“最近对话”查看并重开所有云端记录。",
        "zh-Hant": "這裡是首頁互動預覽；登入帳戶後即可在工作區左側「最近對話」查看及重開所有雲端紀錄。"
      };
      demoOut.textContent = recentMap[langCode] || recentMap["zh-Hant"];
    } else if (demoOut?.dataset?.chatdogDemoState === "custom") {
      const origKey = demoOut.dataset.chatdogDemoPromptOrig || "";
      const promptDisplay = origKey ? dict[origKey.trim()] || origKey : demoOut.dataset.chatdogDemoPrompt || "";
      const turnIdx = Number(demoOut.dataset.chatdogDemoTurn || 0);
      if (promptDisplay) {
        demoOut.textContent = formatLandingDemoReply(promptDisplay, turnIdx, langCode);
        const echoLbl = q("#chatdog-demo-user-label");
        const echoTxt = q("#chatdog-demo-user-text");
        if (echoLbl) echoLbl.textContent = t("demoYouLabel");
        if (echoTxt) echoTxt.textContent = promptDisplay;
      }
    }

    const menuBtn = q(".menu");
    if (menuBtn) {
      const menuOpen = q(".nav-wrap")?.classList.contains("open");
      const key = menuOpen ? "Close navigation" : "Open navigation";
      menuBtn.setAttribute("aria-label", dict[key] || key);
    }

    const langLabel = q("#chatdog-language-control span");
    if (langLabel) langLabel.textContent = t("language");
    const langSelect = q("#chatdog-language-control select");
    if (langSelect) {
      langSelect.setAttribute("aria-label", t("selectLanguage"));
      if (langSelect.value !== currentLanguage) langSelect.value = currentLanguage;
    }
  }

  function mountLanguagePicker() {
    const nav = q("nav[aria-label='Main navigation'], header nav, nav");
    if (!nav || q("#chatdog-language-control")) return;
    const control = document.createElement("label");
    control.id = "chatdog-language-control";
    const span = document.createElement("span");
    span.textContent = t("language");
    const select = document.createElement("select");
    select.setAttribute("aria-label", t("selectLanguage"));
    for (const [value, label] of LANG_CHOICES) {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = label;
      select.append(option);
    }
    select.value = currentLanguage;
    select.addEventListener("change", () => {
      currentLanguage = UI_COPY[select.value] ? select.value : "zh-Hant";
      try {
        localStorage.setItem(LANGUAGE_STORAGE_KEY, currentLanguage);
      } catch {}
      applyAllTranslations();
    });
    control.append(span, select);
    const signInLink = qa("a", nav).find(a => a.dataset.accountMode === "signin" || /sign in/i.test(a.textContent || ""));
    if (signInLink) signInLink.before(control);
    else nav.append(control);
  }
  // =========================================================================
  // 3. DOM references & Compatibility Patching for legacy static HTML
  // =========================================================================
  const overlay = q("#account-overlay");
  const workspace = q("#account-workspace");
  const authForm = q("#account-form") || overlay?.querySelector("form");
  if (!overlay || !workspace || !authForm) {
    mountLanguagePicker();
    translateLandingPage(currentLanguage);
    return;
  }

  // Clean up any legacy local-demo UI remnants if running on old static HTML via Quick Edit
  q("#account-reset")?.remove();
  qa("button", overlay).forEach(btn => {
    if ((btn.textContent || "").includes("Reset local accounts")) btn.remove();
  });
  // Read server-verified boot user if present so exiting /admin or reloading signed-in skips landing page completely
  function readBootUser() {
    const el = document.getElementById("chatdog-boot-user");
    if (!el) return null;
    try {
      const parsed = JSON.parse(el.textContent || "null");
      if (parsed && typeof parsed === "object" && typeof parsed.username === "string" && parsed.id) {
        return parsed;
      }
    } catch {}
    return null;
  }
  const initialBootUser = readBootUser();

  // Ensure page is never stuck with premature scroll lock on initial load when signed out
  if (!initialBootUser) {
    document.documentElement.classList.remove("chatdog-ui-open", "chatdog-boot-workspace", "chatdog-workspace-open");
    document.body.classList.remove("chatdog-ui-open", "chatdog-workspace-open");
    delete document.documentElement.dataset.workspaceMode;
  }

  const loginTab = q("#account-login-tab");
  const createTab = q("#account-create-tab");
  const closeAuthBtn = q("#account-close");
  const authTitle = q("#account-title");
  const authIntro = q("#account-intro");
  const authSubmit = q("#account-submit") || authForm.querySelector('button[type="submit"]');
  const authMessage = q("#account-message") || overlay.querySelector(".account-message");
  const usernameInput = q("#admin-username") || authForm.querySelector('input[autocomplete="username"]');
  const passwordInput = q("#admin-password") || authForm.querySelectorAll('input[type="password"]')[0];
  const confirmRow = q("#admin-confirm-row");
  const confirmInput = q("#admin-confirm") || authForm.querySelectorAll('input[type="password"]')[1] || null;
  const passHint = q("#admin-pass-hint");

  // Ensure admin code row exists
  let adminCodeRow = q("#chatdog-admin-code-row");
  let adminCodeInput = q("#chatdog-admin-code");
  let adminCodeLabel = q("#chatdog-admin-code-label");
  if (!adminCodeRow) {
    adminCodeRow = document.createElement("div");
    adminCodeRow.className = "account-field";
    adminCodeRow.id = "chatdog-admin-code-row";
    adminCodeRow.hidden = true;
    adminCodeLabel = document.createElement("label");
    adminCodeLabel.htmlFor = "chatdog-admin-code";
    adminCodeLabel.id = "chatdog-admin-code-label";
    adminCodeInput = document.createElement("input");
    adminCodeInput.id = "chatdog-admin-code";
    adminCodeInput.type = "password";
    adminCodeInput.autocomplete = "off";
    adminCodeRow.append(adminCodeLabel, adminCodeInput);
    authSubmit?.before(adminCodeRow);
  }

  // Ensure Cloudflare Turnstile widget container exists in auth modal (Login & Create Account)
  function createTurnstileContainer(prefix) {
    const wrap = document.createElement("div");
    wrap.className = "account-turnstile-field";
    wrap.id = `${prefix}-wrap`;
    wrap.hidden = true;
    const head = document.createElement("div");
    head.className = "account-turnstile-head";
    const label = document.createElement("span");
    label.className = "account-turnstile-label";
    label.id = `${prefix}-label`;
    const retry = document.createElement("button");
    retry.className = "account-turnstile-retry";
    retry.id = `${prefix}-retry`;
    retry.type = "button";
    retry.hidden = true;
    head.append(label, retry);
    const host = document.createElement("div");
    host.className = "account-turnstile-host";
    host.id = `${prefix}-host`;
    const hint = document.createElement("p");
    hint.className = "account-turnstile-hint";
    hint.id = `${prefix}-hint`;
    hint.setAttribute("role", "status");
    hint.setAttribute("aria-live", "polite");
    hint.hidden = true;
    wrap.append(head, host, hint);
    return { wrap, label, retry, host, hint };
  }

  let authTurnstileWrap = q("#account-turnstile-wrap");
  let authTurnstileLabel = q("#account-turnstile-label");
  let authTurnstileRetry = q("#account-turnstile-retry");
  let authTurnstileHost = q("#account-turnstile-host");
  let authTurnstileHint = q("#account-turnstile-hint");
  if (!authTurnstileWrap && authSubmit) {
    const built = createTurnstileContainer("account-turnstile");
    authTurnstileWrap = built.wrap;
    authTurnstileLabel = built.label;
    authTurnstileRetry = built.retry;
    authTurnstileHost = built.host;
    authTurnstileHint = built.hint;
    authSubmit.before(authTurnstileWrap);
  }

  // Ensure forgot password button + help exist
  let forgotBtn = q("#account-forgot-password");
  let forgotHelp = q("#account-forgot-help");
  if (!forgotBtn && authSubmit) {
    forgotBtn = document.createElement("button");
    forgotBtn.type = "button";
    forgotBtn.id = "account-forgot-password";
    forgotBtn.className = "account-forgot-btn";
    forgotBtn.setAttribute("aria-expanded", "false");
    forgotHelp = document.createElement("p");
    forgotHelp.id = "account-forgot-help";
    forgotHelp.className = "account-forgot-help";
    forgotHelp.setAttribute("role", "status");
    forgotHelp.hidden = true;
    authSubmit.after(forgotBtn, forgotHelp);
  }

  // Ensure Security button exists cleanly grouped with Sign Out
  const signoutBtn = q("#account-signout");
  let securityBtn = q("#account-security");
  if (signoutBtn && !securityBtn) {
    const actionsWrap = document.createElement("span");
    actionsWrap.className = "account-profile-actions";
    securityBtn = document.createElement("button");
    securityBtn.type = "button";
    securityBtn.id = "account-security";
    securityBtn.className = "account-signout";
    signoutBtn.before(actionsWrap);
    actionsWrap.append(securityBtn, signoutBtn);
  }

  // Workspace elements
  const sidebar = q("#account-sidebar");
  const topToggle = q("#account-top-toggle");
  const sideToggle = q("#account-sidebar-toggle");
  const sidebarBackdrop = q("#account-sidebar-backdrop");
  const homeSection = q("#account-home");
  const threadSection = q("#account-thread");
  const historyList = q("#account-history");
  const searchInput = q("#account-search");
  const newChatBtn = q("#account-new-chat");
  const chatForm = q("#account-chat-form");
  const promptInput = q("#account-prompt");
  const sendBtn = q("#account-send-btn", workspace) || q(".account-send", workspace);
  const chatStatus = q("#account-chat-status");

  const SVG_NS = "http://www.w3.org/2000/svg";
  function createSvgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, String(v));
    }
    return el;
  }

  // Upgrade legacy static HTML composer (e.g. Quick Edit) into the modern multimodal composer
  if (chatForm && !q("#account-attach-btn", chatForm)) {
    const pos = chatForm.parentElement;
    if (pos && !chatForm.closest(".account-composer-shell")) {
      const shell = document.createElement("div");
      shell.className = "account-composer-shell";
      shell.id = "account-composer-shell";
      chatForm.before(shell);
      shell.append(chatForm);
    }
    const attachmentsEl = document.createElement("div");
    attachmentsEl.className = "account-attachments";
    attachmentsEl.id = "account-attachments";
    attachmentsEl.hidden = true;
    const photoIn = document.createElement("input");
    photoIn.type = "file";
    photoIn.id = "account-photo-input";
    photoIn.accept = "image/*";
    photoIn.multiple = true;
    photoIn.hidden = true;
    const fileIn = document.createElement("input");
    fileIn.type = "file";
    fileIn.id = "account-file-input";
    fileIn.accept =
      ".pdf,.txt,.md,.markdown,.csv,.tsv,.json,.xml,.html,.htm,.css,.js,.mjs,.cjs,.ts,.tsx,.jsx,.py,.java,.c,.cpp,.cc,.h,.hpp,.go,.rs,.rb,.php,.sh,.bash,.zsh,.sql,.yaml,.yml,.toml,.ini,.env,.log,.svg,application/pdf,text/*,audio/*";
    fileIn.multiple = true;
    fileIn.hidden = true;
    if (threadSection) {
      threadSection.removeAttribute("aria-live");
    }
    const dropHintEl = document.createElement("div");
    dropHintEl.className = "account-drop-hint";
    dropHintEl.id = "account-drop-hint";
    dropHintEl.hidden = true;
    dropHintEl.setAttribute("aria-hidden", "true");
    promptInput?.before(attachmentsEl, photoIn, fileIn, dropHintEl);

    const voiceBannerEl = document.createElement("div");
    voiceBannerEl.className = "account-voice-banner";
    voiceBannerEl.id = "account-voice-banner";
    voiceBannerEl.hidden = true;
    voiceBannerEl.setAttribute("role", "status");
    voiceBannerEl.setAttribute("aria-live", "polite");
    const vDot = document.createElement("span");
    vDot.className = "account-voice-dot";
    vDot.setAttribute("aria-hidden", "true");
    const vText = document.createElement("span");
    vText.className = "account-voice-text";
    vText.id = "account-voice-text";
    const vTimer = document.createElement("span");
    vTimer.className = "account-voice-timer";
    vTimer.id = "account-voice-timer";
    const vCancel = document.createElement("button");
    vCancel.type = "button";
    vCancel.className = "account-voice-cancel";
    vCancel.id = "account-voice-cancel";
    voiceBannerEl.append(vDot, vText, vTimer, vCancel);
    promptInput?.after(voiceBannerEl);

    const composerBottom = q(".account-composer-bottom", chatForm);
    if (composerBottom) {
      if (chatStatus && composerBottom.contains(chatStatus)) {
        const metaRow = document.createElement("div");
        metaRow.className = "account-composer-meta";
        chatStatus.setAttribute("role", "status");
        chatStatus.setAttribute("aria-live", "polite");
        metaRow.append(chatStatus);
        (chatForm.closest(".account-composer-shell") || chatForm).after(metaRow);
      }
      composerBottom.replaceChildren();

      const leftGroup = document.createElement("div");
      leftGroup.className = "account-composer-left";

      // Attach + popover
      const attachWrap = document.createElement("div");
      attachWrap.className = "account-pop-wrap";
      const plusBtn = document.createElement("button");
      plusBtn.type = "button";
      plusBtn.className = "account-tool-btn account-plus-btn";
      plusBtn.id = "account-attach-btn";
      plusBtn.setAttribute("aria-haspopup", "menu");
      plusBtn.setAttribute("aria-expanded", "false");
      plusBtn.setAttribute("aria-controls", "account-attach-menu");
      const plusSvg = createSvgEl("svg", {
        width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
        "stroke-width": 2, "stroke-linecap": "round", "aria-hidden": "true"
      });
      plusSvg.append(createSvgEl("path", { d: "M12 5v14M5 12h14" }));
      plusBtn.append(plusSvg);

      const attMenu = document.createElement("div");
      attMenu.className = "account-popover account-attach-menu";
      attMenu.id = "account-attach-menu";
      attMenu.setAttribute("role", "menu");
      attMenu.hidden = true;

      const makePopBtn = (id, labelId, descId, iconSvg) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "account-pop-item";
        btn.id = id;
        btn.setAttribute("role", "menuitem");
        const iconSpan = document.createElement("span");
        iconSpan.className = "account-pop-icon";
        iconSpan.setAttribute("aria-hidden", "true");
        iconSpan.append(iconSvg);
        const copySpan = document.createElement("span");
        copySpan.className = "account-pop-copy";
        const b = document.createElement("b");
        b.id = labelId;
        const sm = document.createElement("small");
        sm.id = descId;
        copySpan.append(b, sm);
        btn.append(iconSpan, copySpan);
        return btn;
      };

      const photoSvg = createSvgEl("svg", {
        width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
        "stroke-width": 1.9, "stroke-linecap": "round", "stroke-linejoin": "round"
      });
      photoSvg.append(
        createSvgEl("rect", { x: 3, y: 4, width: 18, height: 16, rx: 3 }),
        createSvgEl("circle", { cx: 9, cy: 10, r: 1.6 }),
        createSvgEl("path", { d: "M21 16l-5.2-5.2a1.5 1.5 0 0 0-2.1 0L6 18.5" })
      );
      const fileSvg = createSvgEl("svg", {
        width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
        "stroke-width": 1.9, "stroke-linecap": "round", "stroke-linejoin": "round"
      });
      fileSvg.append(
        createSvgEl("path", { d: "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" }),
        createSvgEl("path", { d: "M14 3v5h5" }),
        createSvgEl("path", { d: "M9 13h6M9 17h4" })
      );
      const limitFoot = document.createElement("div");
      limitFoot.className = "account-pop-foot";
      limitFoot.id = "account-attach-limit-note";
      attMenu.append(
        makePopBtn("account-add-photo", "account-add-photo-label", "account-add-photo-desc", photoSvg),
        makePopBtn("account-add-file", "account-add-file-label", "account-add-file-desc", fileSvg),
        limitFoot
      );
      attachWrap.append(plusBtn, attMenu);

      // Effort dropdown popover
      const effortWrap = document.createElement("div");
      effortWrap.className = "account-pop-wrap account-effort-wrap";
      const effTrigger = document.createElement("button");
      effTrigger.type = "button";
      effTrigger.className = "account-effort-trigger";
      effTrigger.id = "account-effort-trigger";
      effTrigger.setAttribute("aria-haspopup", "menu");
      effTrigger.setAttribute("aria-expanded", "false");
      effTrigger.setAttribute("aria-controls", "account-effort-bar");
      const sparkIcon = document.createElement("img");
      sparkIcon.className = "account-sparkle-icon";
      sparkIcon.src = "/avatar.jpg";
      sparkIcon.alt = "";
      sparkIcon.setAttribute("aria-hidden", "true");
      sparkIcon.width = 20;
      sparkIcon.height = 20;
      const effText = document.createElement("span");
      effText.className = "account-effort-trigger-text";
      effText.id = "account-effort-trigger-text";
      const chevSvg = createSvgEl("svg", {
        class: "account-chevron-icon", width: 13, height: 13, viewBox: "0 0 24 24", fill: "none",
        stroke: "currentColor", "stroke-width": 2.2, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true"
      });
      chevSvg.append(createSvgEl("path", { d: "M6 9l6 6 6-6" }));
      effTrigger.append(sparkIcon, effText, chevSvg);

      const effMenu = document.createElement("div");
      effMenu.className = "account-popover account-effort-menu";
      effMenu.id = "account-effort-bar";
      effMenu.setAttribute("role", "menu");
      effMenu.hidden = true;
      const effHead = document.createElement("div");
      effHead.className = "account-pop-head";
      effHead.id = "account-effort-label";
      effMenu.append(effHead);
      for (const level of MODEL_MENU_LEVELS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "account-effort-btn";
        btn.setAttribute("role", "menuitemradio");
        btn.dataset.effort = level;
        btn.setAttribute("aria-checked", String(level === "low"));
        btn.tabIndex = level === "low" ? 0 : -1;
        const dot = document.createElement("span");
        dot.className = "account-effort-dot";
        dot.setAttribute("aria-hidden", "true");
        const copy = document.createElement("span");
        copy.className = "account-effort-copy";
        const nameEl = document.createElement("b");
        nameEl.className = "account-effort-name";
        const subEl = document.createElement("small");
        subEl.className = "account-effort-sub";
        copy.append(nameEl, subEl);
        const chk = document.createElement("span");
        chk.className = "account-effort-check";
        chk.setAttribute("aria-hidden", "true");
        chk.textContent = "✓";
        btn.append(dot, copy, chk);
        effMenu.append(btn);
      }
      effortWrap.append(effTrigger, effMenu);
      leftGroup.append(attachWrap, effortWrap);

      const rightGroup = document.createElement("div");
      rightGroup.className = "account-composer-right";

      const micBtn = document.createElement("button");
      micBtn.type = "button";
      micBtn.className = "account-tool-btn account-voice-btn";
      micBtn.id = "account-voice-btn";
      micBtn.setAttribute("aria-pressed", "false");
      const micSvg = createSvgEl("svg", {
        width: 17, height: 17, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
        "stroke-width": 1.9, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true"
      });
      micSvg.append(
        createSvgEl("rect", { x: 9, y: 3, width: 6, height: 11, rx: 3 }),
        createSvgEl("path", { d: "M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6" })
      );
      micBtn.append(micSvg);

      const aiVBtn = document.createElement("button");
      aiVBtn.type = "button";
      aiVBtn.className = "account-ai-voice-btn";
      aiVBtn.id = "account-ai-voice-btn";
      aiVBtn.setAttribute("aria-pressed", "false");
      const waveSvg = createSvgEl("svg", {
        width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true"
      });
      waveSvg.append(
        createSvgEl("path", { d: "M6 10.5v3M9.5 7.5v9M13 5.5v13M16.5 9.5v5", stroke: "currentColor", "stroke-width": 2.1, "stroke-linecap": "round" }),
        createSvgEl("path", {
          fill: "currentColor",
          d: "M18.6 3.2c.25 1.8 1.55 3.1 3.35 3.35-1.8.25-3.1 1.55-3.35 3.35-.25-1.8-1.55-3.1-3.35-3.35 1.8-.25 3.1-1.55 3.35-3.35z"
        })
      );
      aiVBtn.append(waveSvg);

      if (sendBtn) {
        sendBtn.id = "account-send-btn";
        sendBtn.replaceChildren();
        const arrowSvg = createSvgEl("svg", {
          class: "account-send-arrow", width: 16, height: 16, viewBox: "0 0 24 24", fill: "none",
          stroke: "currentColor", "stroke-width": 2.4, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true"
        });
        arrowSvg.append(createSvgEl("path", { d: "M12 19V5M6 11l6-6 6 6" }));
        const stopSq = document.createElement("span");
        stopSq.className = "account-stop-square";
        stopSq.setAttribute("aria-hidden", "true");
        sendBtn.append(arrowSvg, stopSq);
        rightGroup.append(micBtn, aiVBtn, sendBtn);
      } else {
        rightGroup.append(micBtn, aiVBtn);
      }

      composerBottom.append(leftGroup, rightGroup);
    }
  }

  const composerShell = q("#account-composer-shell", workspace) || chatForm;
  const attachmentsBar = q("#account-attachments", workspace);
  const photoInput = q("#account-photo-input", workspace);
  const fileInput = q("#account-file-input", workspace);
  const dropHint = q("#account-drop-hint", workspace);
  const voiceBanner = q("#account-voice-banner", workspace);
  const voiceText = q("#account-voice-text", workspace);
  const voiceTimer = q("#account-voice-timer", workspace);
  const voiceCancelBtn = q("#account-voice-cancel", workspace);
  const attachBtn = q("#account-attach-btn", workspace);
  const attachMenu = q("#account-attach-menu", workspace);
  const addPhotoBtn = q("#account-add-photo", workspace);
  const addFileBtn = q("#account-add-file", workspace);
  const effortTrigger = q("#account-effort-trigger", workspace);
  const effortTriggerText = q("#account-effort-trigger-text", workspace);
  const effortBar = q("#account-effort-bar", workspace);
  const effortLabelEl = q("#account-effort-label", workspace);
  const effortButtons = effortBar ? qa(".account-effort-btn", effortBar) : [];
  const voiceBtn = q("#account-voice-btn", workspace);
  const aiVoiceBtn = q("#account-ai-voice-btn", workspace);
  let shareBtn = q("#account-share-btn", workspace);
  let settingsBtn = q("#account-settings-btn", workspace);
  let webSearchBtn = q("#account-websearch-btn", workspace);
  let webSearchLabelEl = q("#account-websearch-label", workspace);
  let imageGenBtn = q("#account-imggen-btn", workspace);
  let imageGenLabelEl = q("#account-imggen-label", workspace);
  const topRightEl = q(".account-top-right", workspace);
  if (topRightEl && !settingsBtn) {
    settingsBtn = document.createElement("button");
    settingsBtn.type = "button";
    settingsBtn.id = "account-settings-btn";
    settingsBtn.className = "account-top-action";
    settingsBtn.textContent = "⚙";
    topRightEl.prepend(settingsBtn);
  }
  let cmdTriggerBtn = q("#account-cmd-btn", workspace);
  if (topRightEl && !cmdTriggerBtn) {
    cmdTriggerBtn = document.createElement("button");
    cmdTriggerBtn.type = "button";
    cmdTriggerBtn.id = "account-cmd-btn";
    cmdTriggerBtn.className = "account-cmd-trigger";
    const cmdIcon = createSvgEl("svg", {
      width: 14,
      height: 14,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": 2,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true"
    });
    cmdIcon.append(
      createSvgEl("circle", { cx: 11, cy: 11, r: 7 }),
      createSvgEl("line", { x1: 21, y1: 21, x2: 16.65, y2: 16.65 })
    );
    const cmdKbd = document.createElement("kbd");
    cmdKbd.className = "account-cmd-kbd";
    cmdKbd.textContent = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || "") ? "⌘K" : "Ctrl K";
    cmdTriggerBtn.append(cmdIcon, cmdKbd);
    topRightEl.prepend(cmdTriggerBtn);
  }
  const composerLeftEl = q(".account-composer-left", workspace);
  if (composerLeftEl && !webSearchBtn) {
    webSearchBtn = document.createElement("button");
    webSearchBtn.type = "button";
    webSearchBtn.id = "account-websearch-btn";
    webSearchBtn.className = "account-websearch-btn";
    webSearchBtn.setAttribute("aria-pressed", "false");
    webSearchLabelEl = document.createElement("span");
    webSearchLabelEl.id = "account-websearch-label";
    webSearchBtn.append(webSearchLabelEl);
    composerLeftEl.append(webSearchBtn);
  }
  if (composerLeftEl && !imageGenBtn) {
    imageGenBtn = document.createElement("button");
    imageGenBtn.type = "button";
    imageGenBtn.id = "account-imggen-btn";
    imageGenBtn.className = "account-imggen-btn";
    imageGenBtn.setAttribute("aria-pressed", "false");
    imageGenLabelEl = document.createElement("span");
    imageGenLabelEl.id = "account-imggen-label";
    imageGenBtn.append(imageGenLabelEl);
    composerLeftEl.append(imageGenBtn);
  }

  // =========================================================================
  // 4. State
  // =========================================================================
  let authMode = "login"; // "login" | "create"
  let currentUser = null;
  let chatMode = workspace.dataset.mode === "task" ? "task" : "chat";
  let thinkingEffort = "low";
  try {
    const rawSavedEffort = localStorage.getItem(EFFORT_STORAGE_KEY);
    const savedEffort = rawSavedEffort === "minimal" ? "low" : rawSavedEffort;
    if (savedEffort && EFFORT_LEVELS.includes(savedEffort)) thinkingEffort = savedEffort;
  } catch {}
  let themePreference = "auto"; // "auto" | "dark" | "light"
  let bgQualityPreference = "ultra"; // "ultra" | "balanced" | "minimal"
  let webSearchEnabled = false;
  let imageGenMode = false;
  try {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (savedTheme === "dark" || savedTheme === "light" || savedTheme === "auto") themePreference = savedTheme;
    const savedBg = localStorage.getItem(BG_QUALITY_STORAGE_KEY);
    if (savedBg === "ultra" || savedBg === "balanced" || savedBg === "minimal") bgQualityPreference = savedBg;
    webSearchEnabled = localStorage.getItem(WEB_SEARCH_STORAGE_KEY) === "1";
    imageGenMode = localStorage.getItem(IMAGE_GEN_STORAGE_KEY) === "1";
  } catch {}
  let customInstructionsText = "";
  let pinnedConvIds = new Set();
  let taskStepChecks = {};
  let renamingConvId = null;
  let editingUserMsgIndex = null;
  let lastDeletedSnapshot = null;
  let toastTimerId = null;
  let activeTtsBtn = null;
  let activeTtsUtterance = null;

  function getUserStorageKey(baseKey) {
    const uid = currentUser?.id ? String(currentUser.id) : "anon";
    return `${baseKey}.${uid}`;
  }

  function loadUserPreferences() {
    customInstructionsText = "";
    pinnedConvIds = new Set();
    taskStepChecks = {};
    try {
      const savedInstr = localStorage.getItem(getUserStorageKey(CUSTOM_INSTR_STORAGE_KEY));
      if (typeof savedInstr === "string") customInstructionsText = savedInstr.slice(0, MAX_CUSTOM_INSTR_CHARS);
      const rawPins = localStorage.getItem(getUserStorageKey(PINS_STORAGE_KEY));
      if (rawPins) {
        const parsedPins = JSON.parse(rawPins);
        if (Array.isArray(parsedPins)) pinnedConvIds = new Set(parsedPins.map(String));
      }
      const rawChecks = localStorage.getItem(getUserStorageKey(TASK_CHECKS_STORAGE_KEY));
      if (rawChecks) {
        const parsedChecks = JSON.parse(rawChecks);
        if (parsedChecks && typeof parsedChecks === "object" && !Array.isArray(parsedChecks)) {
          taskStepChecks = parsedChecks;
        }
      }
    } catch {}
    if (settingsCustomInput) {
      settingsCustomInput.value = customInstructionsText;
      updateSettingsCustomCount();
    }
  }

  function persistPinnedConvIds() {
    try {
      localStorage.setItem(getUserStorageKey(PINS_STORAGE_KEY), JSON.stringify(Array.from(pinnedConvIds)));
    } catch {}
  }

  function persistTaskStepChecks() {
    try {
      const keys = Object.keys(taskStepChecks);
      if (keys.length > 600) {
        for (const k of keys.slice(0, keys.length - 600)) delete taskStepChecks[k];
      }
      localStorage.setItem(getUserStorageKey(TASK_CHECKS_STORAGE_KEY), JSON.stringify(taskStepChecks));
    } catch {}
  }

  function saveCustomInstructions(nextText) {
    customInstructionsText = String(nextText || "").replace(/\x00/g, "").slice(0, MAX_CUSTOM_INSTR_CHARS);
    try {
      localStorage.setItem(getUserStorageKey(CUSTOM_INSTR_STORAGE_KEY), customInstructionsText);
    } catch {}
  }

  function applyThemePreference(nextTheme = themePreference, { persist = false } = {}) {
    themePreference = nextTheme === "dark" || nextTheme === "light" ? nextTheme : "auto";
    if (themePreference === "auto") {
      delete document.documentElement.dataset.theme;
    } else {
      document.documentElement.dataset.theme = themePreference;
    }
    if (persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, themePreference);
      } catch {}
    }
    syncSettingsDialogState();
    if (fpsPillEl) fpsPillEl.hidden = !fpsHudEnabled || bgQualityPreference === "minimal";
    if (typeof syncSciFiBackdrop === "function") syncSciFiBackdrop();
    if (typeof syncActiveTurnstileWidgets === "function") syncActiveTurnstileWidgets();
  }

  function applyBgQualityPreference(nextQuality = bgQualityPreference, { persist = false } = {}) {
    bgQualityPreference =
      nextQuality === "balanced" || nextQuality === "minimal" ? nextQuality : "ultra";
    document.documentElement.dataset.bgQuality = bgQualityPreference;
    if (persist) {
      try {
        localStorage.setItem(BG_QUALITY_STORAGE_KEY, bgQualityPreference);
      } catch {}
    }
    syncSettingsDialogState();
    if (fpsPillEl) fpsPillEl.hidden = !fpsHudEnabled || bgQualityPreference === "minimal";
    if (typeof syncSciFiBackdrop === "function") syncSciFiBackdrop();
    if (typeof syncActiveTurnstileWidgets === "function") syncActiveTurnstileWidgets();
  }

  function setWebSearchEnabled(nextEnabled, { persist = true } = {}) {
    webSearchEnabled = Boolean(nextEnabled);
    if (persist) {
      try {
        localStorage.setItem(WEB_SEARCH_STORAGE_KEY, webSearchEnabled ? "1" : "0");
      } catch {}
    }
    if (webSearchBtn) {
      webSearchBtn.setAttribute("aria-pressed", String(webSearchEnabled));
      const tip = webSearchEnabled ? t("webSearchOnTip") : t("webSearchOffTip");
      webSearchBtn.title = tip;
      webSearchBtn.setAttribute("aria-label", `${t("webSearchLabel")} — ${tip}`);
    }
  }

  function syncComposerImagePromptUi() {
    const isTask = chatMode === "task";
    const hintKey = imageGenMode ? "composerHintImage" : isTask ? "composerHintTask" : "composerHintChat";
    const promptKey = imageGenMode ? "promptImage" : isTask ? "promptTask" : "promptChat";
    const hintEl = q("#account-composer-hint", workspace);
    if (hintEl) hintEl.textContent = t(hintKey);
    if (promptInput) promptInput.placeholder = t(promptKey);
  }

  function setImageGenMode(nextEnabled, { persist = true, focusButton = false, closeMenu = false } = {}) {
    imageGenMode = Boolean(nextEnabled);
    if (persist) {
      try {
        localStorage.setItem(IMAGE_GEN_STORAGE_KEY, imageGenMode ? "1" : "0");
      } catch {}
    }
    if (imageGenBtn) {
      imageGenBtn.setAttribute("aria-pressed", String(imageGenMode));
      const tip = imageGenMode ? t("imageGenOnTip") : t("imageGenOffTip");
      imageGenBtn.title = tip;
      imageGenBtn.setAttribute("aria-label", `${t("imageGenLabel")} — ${tip}`);
    }
    if (effortTriggerText) {
      if (chatMode === "task") {
        effortTriggerText.textContent = `${t("effortHighModel")} · ${t("effortHigh")}`;
      } else if (imageGenMode) {
        effortTriggerText.textContent = `${t("effortImageModel")} · ${t("effortImage")}`;
      } else {
        const keyMap = {
          low: ["effortLowModel", "effortLow"],
          medium: ["effortMediumModel", "effortMedium"],
          high: ["effortHighModel", "effortHigh"]
        };
        const [mk, lk] = keyMap[thinkingEffort] || keyMap.low;
        effortTriggerText.textContent = `${t(mk)} · ${t(lk)}`;
      }
    }
    if (effortTrigger && chatMode !== "task") {
      effortTrigger.title = imageGenMode
        ? t("effortImageTip")
        : t(thinkingEffort === "high" ? "effortHighTip" : thinkingEffort === "medium" ? "effortMediumTip" : "effortLowTip");
    }
    const activeChoice = chatMode === "task" ? "high" : imageGenMode ? "image" : thinkingEffort;
    effortButtons.forEach(btn => {
      const active = btn.dataset.effort === activeChoice;
      btn.setAttribute("aria-checked", String(active));
      btn.tabIndex = active ? 0 : -1;
      if (active && focusButton) btn.focus({ preventScroll: true });
    });
    syncComposerImagePromptUi();
    if (closeMenu && typeof closeComposerPopovers === "function") {
      closeComposerPopovers({ focusTrigger: "effort" });
    }
  }
  let cachedConversations = [];
  let activeConversation = null; // { id, mode, title, messages: [{role, content, at, attachments?}], createdAt, updatedAt }
  let pendingTurn = null; // { prompt, attachments?, failed, errorText }
  const failedTurns = new Map(); // key -> { prompt, attachments?, failed: true, errorText }
  const deletingIds = new Set();
  const deletedConvIds = new Set();
  const saveQueueByConvId = new Map();
  let waitingTimerId = null;
  let activeSend = null; // { controller, saving, mode, effort, startedAt, convId, isNew, prompt, attachments, streamText, userStopped }
  let isSending = false;
  let forceShowAdminField = false;
  let historyRequestSeq = 0;
  let isAuthSubmitting = false;
  let isSecSubmitting = false;
  let isResetSubmitting = false;
  let lastFocusedBeforeOverlay = null;
  let lastCompositionEndAt = 0;
  let pendingDeleteConvId = null;
  let pendingDeleteItem = null;
  let isDeleteSubmitting = false;
  let deleteDialogCloseTimer = null;
  let lastFocusedBeforeDelete = null;
  const modeDrafts = { chat: "", task: "" };
  const modeAttachments = { chat: [], task: [] };
  let pendingAttachments = []; // [{ id, kind, name, mimeType, size, data?, text?, preview? }]
  let attachmentQueue = Promise.resolve();
  let attachEpoch = 0;
  let dragDepth = 0;

  // Voice transcription state (Web Speech API live dictation + Gemini AI audio recording)
  let voiceSessionId = 0;
  let transcribeController = null;
  let isRequestingMic = false;
  let isSettlingRecorder = false;
  let speechRecognition = null;
  let speechBaseText = "";
  let speechStopping = false;
  let speechStopTimer = null;
  let isLiveDictating = false;
  let mediaRecorder = null;
  let mediaStream = null;
  let mediaChunks = [];
  let mediaMimeType = "";
  let isAiRecording = false;
  let isTranscribing = false;
  let voiceCanceled = false;
  let voiceTimerId = null;
  let voiceStartedAt = 0;

  function getPendingKey(mode, convId, isNew) {
    return `${mode}:${isNew || !convId ? "__new__" : String(convId)}`;
  }

  function getCurrentPendingTurn() {
    if (isViewingActiveSend()) {
      return {
        prompt: activeSend.prompt,
        attachments: activeSend.storedAttachments || [],
        failed: false,
        errorText: ""
      };
    }
    if (pendingTurn) return pendingTurn;
    return failedTurns.get(getPendingKey(chatMode, activeConversation?.id, !activeConversation)) || null;
  }

  function clearAllFailedTurns() {
    failedTurns.clear();
    pendingTurn = null;
  }

  // =========================================================================
  // 5. Security Dialog (Change Password)
  // =========================================================================
  const securityDialog = document.createElement("dialog");
  securityDialog.id = "account-security-dialog";
  securityDialog.setAttribute("aria-labelledby", "account-security-title");

  const secTitle = document.createElement("h2");
  secTitle.id = "account-security-title";

  const secForm = document.createElement("form");
  secForm.id = "account-security-form";
  secForm.noValidate = true;

  const makePwField = (id, autocomplete, minLength) => {
    const label = document.createElement("label");
    label.htmlFor = id;
    const caption = document.createElement("span");
    const input = document.createElement("input");
    input.id = id;
    input.name = id;
    input.type = "password";
    input.autocomplete = autocomplete;
    input.required = true;
    input.maxLength = 1024;
    if (minLength) input.minLength = minLength;
    label.append(caption, input);
    return { label, caption, input };
  };

  const secCurrent = makePwField("account-current-password", "current-password", 0);
  const secNew = makePwField("account-new-password", "new-password", 8);
  const secConfirm = makePwField("account-confirm-password", "new-password", 8);
  const secStatus = document.createElement("p");
  secStatus.id = "account-security-status";
  secStatus.setAttribute("role", "status");
  secStatus.setAttribute("aria-live", "polite");

  const secActions = document.createElement("div");
  secActions.id = "account-security-actions";
  const secCancel = document.createElement("button");
  secCancel.type = "button";
  const secSave = document.createElement("button");
  secSave.type = "submit";
  secActions.append(secCancel, secSave);

  secForm.append(secCurrent.label, secNew.label, secConfirm.label, secStatus, secActions);
  securityDialog.append(secTitle, secForm);
  document.body.append(securityDialog);

  // =========================================================================
  // 5b. Admin-Assisted Forgot / Reset Password Dialog
  // =========================================================================
  const resetDialog = document.createElement("dialog");
  resetDialog.id = "account-reset-dialog";
  resetDialog.setAttribute("aria-labelledby", "account-reset-title");

  const resetTitle = document.createElement("h2");
  resetTitle.id = "account-reset-title";

  const resetDesc = document.createElement("p");
  resetDesc.className = "account-reset-desc";

  const resetTabBar = document.createElement("div");
  resetTabBar.className = "account-reset-tabs";
  resetTabBar.setAttribute("role", "tablist");
  const resetTabReq = document.createElement("button");
  resetTabReq.type = "button";
  resetTabReq.className = "account-reset-tab";
  resetTabReq.setAttribute("role", "tab");
  resetTabReq.setAttribute("aria-selected", "true");
  const resetTabRedeem = document.createElement("button");
  resetTabRedeem.type = "button";
  resetTabRedeem.className = "account-reset-tab";
  resetTabRedeem.setAttribute("role", "tab");
  resetTabRedeem.setAttribute("aria-selected", "false");
  resetTabBar.append(resetTabReq, resetTabRedeem);

  // Tab 1: Submit reset request to Admin
  const resetReqForm = document.createElement("form");
  resetReqForm.className = "account-reset-form";
  resetReqForm.id = "account-reset-request-form";
  resetReqForm.noValidate = true;

  const resetReqUserLabel = document.createElement("label");
  const resetReqUserCaption = document.createElement("span");
  const resetReqUserInput = document.createElement("input");
  resetReqUserInput.type = "text";
  resetReqUserInput.autocomplete = "username";
  resetReqUserInput.autocapitalize = "none";
  resetReqUserInput.autocorrect = "off";
  resetReqUserInput.spellcheck = false;
  resetReqUserInput.minLength = 3;
  resetReqUserInput.maxLength = 64;
  resetReqUserInput.required = true;
  resetReqUserLabel.append(resetReqUserCaption, resetReqUserInput);

  const resetNoteLabel = document.createElement("label");
  const resetNoteCaption = document.createElement("span");
  const resetNoteInput = document.createElement("textarea");
  resetNoteInput.maxLength = 200;
  resetNoteLabel.append(resetNoteCaption, resetNoteInput);

  const resetTurnstileUi = createTurnstileContainer("account-reset-turnstile");

  const resetReqActions = document.createElement("div");
  resetReqActions.className = "account-reset-actions";
  const resetReqClose = document.createElement("button");
  resetReqClose.type = "button";
  const resetReqSubmit = document.createElement("button");
  resetReqSubmit.type = "submit";
  resetReqActions.append(resetReqClose, resetReqSubmit);
  resetReqForm.append(resetReqUserLabel, resetNoteLabel, resetTurnstileUi.wrap, resetReqActions);

  // Tab 2: Redeem admin-issued one-time code
  const resetRedeemForm = document.createElement("form");
  resetRedeemForm.className = "account-reset-form";
  resetRedeemForm.id = "account-reset-redeem-form";
  resetRedeemForm.hidden = true;
  resetRedeemForm.noValidate = true;

  const resetRedeemUserLabel = document.createElement("label");
  const resetRedeemUserCaption = document.createElement("span");
  const resetRedeemUserInput = document.createElement("input");
  resetRedeemUserInput.type = "text";
  resetRedeemUserInput.autocomplete = "username";
  resetRedeemUserInput.autocapitalize = "none";
  resetRedeemUserInput.autocorrect = "off";
  resetRedeemUserInput.spellcheck = false;
  resetRedeemUserInput.maxLength = 64;
  resetRedeemUserInput.required = true;
  resetRedeemUserLabel.append(resetRedeemUserCaption, resetRedeemUserInput);

  const resetCodeLabel = document.createElement("label");
  const resetCodeCaption = document.createElement("span");
  const resetCodeInput = document.createElement("input");
  resetCodeInput.type = "text";
  resetCodeInput.autocomplete = "one-time-code";
  resetCodeInput.autocapitalize = "characters";
  resetCodeInput.autocorrect = "off";
  resetCodeInput.spellcheck = false;
  resetCodeInput.className = "account-reset-code-input";
  resetCodeInput.maxLength = 24;
  resetCodeInput.required = true;
  resetCodeLabel.append(resetCodeCaption, resetCodeInput);

  const resetNewPw = makePwField("account-reset-new-password", "new-password", 8);
  const resetConfirmPw = makePwField("account-reset-confirm-password", "new-password", 8);

  const resetRedeemActions = document.createElement("div");
  resetRedeemActions.className = "account-reset-actions";
  const resetRedeemClose = document.createElement("button");
  resetRedeemClose.type = "button";
  const resetRedeemSubmit = document.createElement("button");
  resetRedeemSubmit.type = "submit";
  resetRedeemActions.append(resetRedeemClose, resetRedeemSubmit);
  resetRedeemForm.append(
    resetRedeemUserLabel,
    resetCodeLabel,
    resetNewPw.label,
    resetConfirmPw.label,
    resetRedeemActions
  );

  const resetStatus = document.createElement("p");
  resetStatus.id = "account-reset-status";
  resetStatus.setAttribute("role", "status");
  resetStatus.setAttribute("aria-live", "polite");

  resetDialog.append(resetTitle, resetDesc, resetTabBar, resetReqForm, resetRedeemForm, resetStatus);
  document.body.append(resetDialog);

  function setResetTab(tab) {
    const isRedeem = tab === "redeem";
    resetTabReq.setAttribute("aria-selected", String(!isRedeem));
    resetTabRedeem.setAttribute("aria-selected", String(isRedeem));
    resetReqForm.hidden = isRedeem;
    resetRedeemForm.hidden = !isRedeem;
    resetStatus.textContent = "";
    if (isRedeem && resetReqUserInput.value.trim() && !resetRedeemUserInput.value.trim()) {
      resetRedeemUserInput.value = resetReqUserInput.value.trim();
    } else if (!isRedeem && resetRedeemUserInput.value.trim() && !resetReqUserInput.value.trim()) {
      resetReqUserInput.value = resetRedeemUserInput.value.trim();
    }
    if (isRedeem) {
      unmountTurnstileSlot("reset");
    } else if (resetDialog.open) {
      mountTurnstile("reset", "reset_request");
    }
  }

  // =========================================================================
  // 5b-ii. Cloudflare Turnstile Explicit Lifecycle Manager (Auth + Reset)
  // =========================================================================
  const TURNSTILE_API_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
  const TURNSTILE_SITEKEY = (
    document.querySelector('meta[name="chatdog-turnstile-sitekey"]')?.getAttribute("content") || ""
  ).trim();
  let turnstileApiPromise = null;

  const turnstileSlots = {
    auth: {
      wrap: authTurnstileWrap,
      label: authTurnstileLabel,
      retry: authTurnstileRetry,
      host: authTurnstileHost,
      hint: authTurnstileHint,
      widgetId: null,
      token: "",
      action: "",
      theme: "",
      lang: "",
      mountSeq: 0
    },
    reset: {
      wrap: resetTurnstileUi.wrap,
      label: resetTurnstileUi.label,
      retry: resetTurnstileUi.retry,
      host: resetTurnstileUi.host,
      hint: resetTurnstileUi.hint,
      widgetId: null,
      token: "",
      action: "",
      theme: "",
      lang: "",
      mountSeq: 0
    }
  };

  function isTurnstileEnabled() {
    return Boolean(TURNSTILE_SITEKEY);
  }

  function resolveTurnstileTheme() {
    if (themePreference === "light") return "light";
    if (themePreference === "dark") return "dark";
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }

  function resolveTurnstileLanguage() {
    if (currentLanguage === "zh-Hant") return "zh-tw";
    if (currentLanguage === "zh-Hans") return "zh-cn";
    if (currentLanguage === "ja") return "ja";
    return "en";
  }

  function isTurnstileSlotVisible(slotName) {
    if (slotName === "auth") return !overlay.hidden;
    if (slotName === "reset") return Boolean(resetDialog.open && !resetReqForm.hidden);
    return false;
  }

  function setTurnstileHint(slot, text, { isError = false, showRetry = false } = {}) {
    if (slot.hint) {
      slot.hint.textContent = text || "";
      slot.hint.hidden = !text;
      slot.hint.classList.toggle("is-error", Boolean(isError && text));
    }
    if (slot.retry) {
      slot.retry.hidden = !showRetry;
    }
  }

  function loadTurnstileApi() {
    if (window.turnstile && typeof window.turnstile.render === "function") {
      return Promise.resolve(window.turnstile);
    }
    if (turnstileApiPromise) return turnstileApiPromise;

    turnstileApiPromise = new Promise((resolve, reject) => {
      let settled = false;
      const fail = reason => {
        if (settled) return;
        settled = true;
        clearInterval(pollId);
        clearTimeout(timeoutId);
        turnstileApiPromise = null;
        document.getElementById("chatdog-turnstile-api")?.remove();
        reject(new Error(reason));
      };
      const succeed = () => {
        if (settled) return;
        if (!window.turnstile || typeof window.turnstile.render !== "function") return;
        settled = true;
        clearInterval(pollId);
        clearTimeout(timeoutId);
        resolve(window.turnstile);
      };

      const existing = document.getElementById("chatdog-turnstile-api");
      if (!existing) {
        const script = document.createElement("script");
        script.id = "chatdog-turnstile-api";
        script.src = TURNSTILE_API_SRC;
        script.async = true;
        script.defer = true;
        script.addEventListener("load", succeed);
        script.addEventListener("error", () => fail("turnstile_script_error"));
        document.head.append(script);
      } else {
        existing.addEventListener("load", succeed);
        existing.addEventListener("error", () => fail("turnstile_script_error"));
      }

      const pollId = setInterval(succeed, 80);
      const timeoutId = setTimeout(() => fail("turnstile_script_timeout"), 12_000);
    });

    return turnstileApiPromise;
  }

  function unmountTurnstileSlot(slotName) {
    const slot = turnstileSlots[slotName];
    if (!slot) return;
    slot.mountSeq += 1;
    slot.token = "";
    slot.action = "";
    slot.theme = "";
    slot.lang = "";
    slot.wrap?.classList.remove("is-attention");
    if (slot.widgetId !== null) {
      try {
        if (window.turnstile && typeof window.turnstile.remove === "function") {
          window.turnstile.remove(slot.widgetId);
        }
      } catch {}
      slot.widgetId = null;
    }
    slot.host?.replaceChildren();
    setTurnstileHint(slot, "", { isError: false, showRetry: false });
    if (!isTurnstileEnabled() && slot.wrap) {
      slot.wrap.hidden = true;
    }
  }

  async function mountTurnstile(slotName, action, { force = false } = {}) {
    const slot = turnstileSlots[slotName];
    if (!slot || !slot.wrap || !slot.host) return;
    if (!isTurnstileEnabled()) {
      slot.wrap.hidden = true;
      return;
    }

    slot.wrap.hidden = false;
    if (slot.label) slot.label.textContent = t("botCheckLabel");
    if (slot.retry) slot.retry.textContent = t("botCheckRetry");

    const nextTheme = resolveTurnstileTheme();
    const nextLang = resolveTurnstileLanguage();
    if (
      !force &&
      slot.widgetId !== null &&
      slot.action === action &&
      slot.theme === nextTheme &&
      slot.lang === nextLang
    ) {
      return;
    }

    if (slot.widgetId !== null) {
      try {
        if (window.turnstile && typeof window.turnstile.remove === "function") {
          window.turnstile.remove(slot.widgetId);
        }
      } catch {}
      slot.widgetId = null;
    }

    const seq = (slot.mountSeq += 1);
    slot.token = "";
    slot.action = action;
    slot.theme = nextTheme;
    slot.lang = nextLang;
    slot.wrap.classList.remove("is-attention");
    slot.host.replaceChildren();
    setTurnstileHint(slot, t("botCheckLoading"), { isError: false, showRetry: false });

    let api;
    try {
      api = await loadTurnstileApi();
    } catch {
      if (seq !== slot.mountSeq) return;
      setTurnstileHint(slot, t("botCheckError"), { isError: true, showRetry: true });
      return;
    }

    if (seq !== slot.mountSeq || !isTurnstileSlotVisible(slotName)) return;

    slot.host.replaceChildren();
    try {
      slot.widgetId = api.render(slot.host, {
        sitekey: TURNSTILE_SITEKEY,
        action,
        theme: nextTheme,
        language: nextLang,
        size: "flexible",
        appearance: "always",
        retry: "auto",
        "refresh-expired": "auto",
        callback(token) {
          if (seq !== slot.mountSeq) return;
          slot.token = typeof token === "string" ? token.trim() : "";
          slot.wrap.classList.remove("is-attention");
          setTurnstileHint(slot, "", { isError: false, showRetry: false });
        },
        "expired-callback"() {
          if (seq !== slot.mountSeq) return;
          slot.token = "";
          setTurnstileHint(slot, t("botCheckExpired"), { isError: false, showRetry: false });
          try {
            if (slot.widgetId !== null && window.turnstile && typeof window.turnstile.reset === "function") {
              window.turnstile.reset(slot.widgetId);
            }
          } catch {}
        },
        "timeout-callback"() {
          if (seq !== slot.mountSeq) return;
          slot.token = "";
          setTurnstileHint(slot, t("botCheckExpired"), { isError: true, showRetry: true });
        },
        "error-callback"() {
          if (seq !== slot.mountSeq) return;
          slot.token = "";
          setTurnstileHint(slot, t("botCheckError"), { isError: true, showRetry: true });
        }
      });
      setTurnstileHint(slot, "", { isError: false, showRetry: false });
    } catch {
      if (seq !== slot.mountSeq) return;
      slot.widgetId = null;
      setTurnstileHint(slot, t("botCheckError"), { isError: true, showRetry: true });
    }
  }

  function resetTurnstileSlot(slotName) {
    const slot = turnstileSlots[slotName];
    if (!slot || !isTurnstileEnabled()) return;
    slot.token = "";
    if (slot.widgetId !== null && window.turnstile && typeof window.turnstile.reset === "function") {
      try {
        window.turnstile.reset(slot.widgetId);
        return;
      } catch {}
    }
    if (isTurnstileSlotVisible(slotName)) {
      const action = slotName === "auth" ? (authMode === "create" ? "signup" : "login") : "reset_request";
      mountTurnstile(slotName, action, { force: true });
    }
  }

  function getTurnstileToken(slotName) {
    const slot = turnstileSlots[slotName];
    if (!slot || !isTurnstileEnabled()) return "";
    if (slot.token) return slot.token;
    if (slot.widgetId !== null && window.turnstile && typeof window.turnstile.getResponse === "function") {
      try {
        const current = window.turnstile.getResponse(slot.widgetId);
        if (typeof current === "string" && current.trim()) {
          slot.token = current.trim();
          return slot.token;
        }
      } catch {}
    }
    return "";
  }

  function highlightTurnstileRequired(slotName) {
    const slot = turnstileSlots[slotName];
    if (!slot?.wrap) return;
    slot.wrap.classList.add("is-attention");
    slot.wrap.scrollIntoView?.({ behavior: "smooth", block: "nearest" });
  }

  function syncActiveTurnstileWidgets() {
    for (const [slotName, slot] of Object.entries(turnstileSlots)) {
      if (slot.label) slot.label.textContent = t("botCheckLabel");
      if (slot.retry) slot.retry.textContent = t("botCheckRetry");
      if (isTurnstileEnabled() && isTurnstileSlotVisible(slotName)) {
        const action = slotName === "auth" ? (authMode === "create" ? "signup" : "login") : "reset_request";
        mountTurnstile(slotName, action);
      }
    }
  }

  authTurnstileRetry?.addEventListener("click", () => {
    mountTurnstile("auth", authMode === "create" ? "signup" : "login", { force: true });
  });
  resetTurnstileUi.retry.addEventListener("click", () => {
    mountTurnstile("reset", "reset_request", { force: true });
  });

  // =========================================================================
  // 5c. Delete Conversation Confirmation Dialog
  // =========================================================================
  const deleteDialog = document.createElement("dialog");
  deleteDialog.id = "account-delete-dialog";
  deleteDialog.setAttribute("role", "alertdialog");
  deleteDialog.setAttribute("aria-modal", "true");
  deleteDialog.setAttribute("aria-labelledby", "account-delete-title");
  deleteDialog.setAttribute("aria-describedby", "account-delete-desc");

  const deleteCard = document.createElement("div");
  deleteCard.className = "account-delete-card";

  const deleteHead = document.createElement("div");
  deleteHead.className = "account-delete-head";

  const deleteIconWrap = document.createElement("div");
  deleteIconWrap.className = "account-delete-icon";
  const svgNs = "http://www.w3.org/2000/svg";
  const trashSvg = document.createElementNS(svgNs, "svg");
  trashSvg.setAttribute("width", "20");
  trashSvg.setAttribute("height", "20");
  trashSvg.setAttribute("viewBox", "0 0 24 24");
  trashSvg.setAttribute("fill", "none");
  trashSvg.setAttribute("stroke", "currentColor");
  trashSvg.setAttribute("stroke-width", "1.9");
  trashSvg.setAttribute("stroke-linecap", "round");
  trashSvg.setAttribute("stroke-linejoin", "round");
  trashSvg.setAttribute("aria-hidden", "true");
  for (const d of [
    "M3 6h18",
    "M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2",
    "M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6",
    "M10 11v6",
    "M14 11v6"
  ]) {
    const path = document.createElementNS(svgNs, "path");
    path.setAttribute("d", d);
    trashSvg.append(path);
  }
  deleteIconWrap.append(trashSvg);

  const deleteTitles = document.createElement("div");
  deleteTitles.className = "account-delete-titles";
  const deleteTag = document.createElement("p");
  deleteTag.className = "account-delete-tag";
  const deleteTitle = document.createElement("h2");
  deleteTitle.id = "account-delete-title";
  deleteTitles.append(deleteTag, deleteTitle);

  const deleteCloseBtn = document.createElement("button");
  deleteCloseBtn.type = "button";
  deleteCloseBtn.className = "account-delete-close";
  deleteCloseBtn.textContent = "×";

  deleteHead.append(deleteIconWrap, deleteTitles, deleteCloseBtn);

  const deletePreview = document.createElement("div");
  deletePreview.className = "account-delete-preview";
  const deletePreviewTop = document.createElement("div");
  deletePreviewTop.className = "account-delete-preview-top";
  const deleteModePill = document.createElement("span");
  deleteModePill.className = "account-delete-mode-pill";
  deleteModePill.dataset.mode = "chat";
  const deleteMeta = document.createElement("span");
  deleteMeta.className = "account-delete-meta";
  deletePreviewTop.append(deleteModePill, deleteMeta);
  const deletePreviewTitle = document.createElement("div");
  deletePreviewTitle.className = "account-delete-preview-title";
  deletePreview.append(deletePreviewTop, deletePreviewTitle);

  const deleteDesc = document.createElement("p");
  deleteDesc.id = "account-delete-desc";

  const deleteError = document.createElement("p");
  deleteError.id = "account-delete-error";
  deleteError.setAttribute("role", "alert");
  deleteError.setAttribute("aria-live", "assertive");

  const deleteActions = document.createElement("div");
  deleteActions.className = "account-delete-actions";
  const deleteCancelBtn = document.createElement("button");
  deleteCancelBtn.type = "button";
  deleteCancelBtn.className = "account-delete-cancel";
  const deleteConfirmBtn = document.createElement("button");
  deleteConfirmBtn.type = "button";
  deleteConfirmBtn.className = "account-delete-confirm";
  deleteActions.append(deleteCancelBtn, deleteConfirmBtn);

  deleteCard.append(deleteHead, deletePreview, deleteDesc, deleteError, deleteActions);
  deleteDialog.append(deleteCard);
  document.body.append(deleteDialog);

  // =========================================================================
  // 5d. In-Workspace Quick Settings Dialog & Floating Undo Toast
  // =========================================================================
  const settingsDialog = document.createElement("dialog");
  settingsDialog.id = "account-settings-dialog";
  settingsDialog.className = "account-settings-dialog";
  settingsDialog.setAttribute("aria-labelledby", "account-settings-title");

  const settingsCard = document.createElement("div");
  settingsCard.className = "account-settings-card";

  const settingsHead = document.createElement("div");
  settingsHead.className = "account-settings-head";
  const settingsHeadCopy = document.createElement("div");
  const settingsTitle = document.createElement("h2");
  settingsTitle.id = "account-settings-title";
  const settingsDesc = document.createElement("p");
  settingsDesc.className = "account-settings-desc";
  settingsHeadCopy.append(settingsTitle, settingsDesc);
  const settingsCloseX = document.createElement("button");
  settingsCloseX.type = "button";
  settingsCloseX.className = "account-delete-close";
  settingsCloseX.textContent = "×";
  settingsHead.append(settingsHeadCopy, settingsCloseX);

  const makeSegmentedGroup = (labelId, options, onSelect) => {
    const group = document.createElement("div");
    group.className = "account-settings-group";
    const label = document.createElement("div");
    label.className = "account-settings-label";
    label.id = labelId;
    const row = document.createElement("div");
    row.className = "account-seg-row";
    row.setAttribute("role", "radiogroup");
    row.setAttribute("aria-labelledby", labelId);
    const buttons = [];
    for (const [val, initialText] of options) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "account-seg-btn";
      btn.dataset.val = val;
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", "false");
      btn.textContent = initialText || val;
      btn.addEventListener("click", () => onSelect(val));
      row.append(btn);
      buttons.push(btn);
    }
    group.append(label, row);
    return { group, label, buttons };
  };

  const settingsLangGroup = makeSegmentedGroup("settings-lang-lbl", LANG_CHOICES, nextLang => {
    currentLanguage = UI_COPY[nextLang] ? nextLang : "zh-Hant";
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, currentLanguage);
    } catch {}
    applyAllTranslations();
    syncSettingsDialogState();
    pulseSettingsSaved();
  });

  const settingsThemeGroup = makeSegmentedGroup(
    "settings-theme-lbl",
    [
      ["auto", "System"],
      ["dark", "Dark"],
      ["light", "Light"]
    ],
    nextTheme => {
      applyThemePreference(nextTheme, { persist: true });
      pulseSettingsSaved();
    }
  );

  const settingsBgGroup = makeSegmentedGroup(
    "settings-bg-lbl",
    [
      ["ultra", "RTX Ultra"],
      ["balanced", "Balanced"],
      ["minimal", "Static"]
    ],
    nextBg => {
      applyBgQualityPreference(nextBg, { persist: true });
      pulseSettingsSaved();
    }
  );

  const AUTO_TTS_STORAGE_KEY = "chatdog.autoTts.v1";
  let autoTtsEnabled = false;
  try {
    autoTtsEnabled = localStorage.getItem(AUTO_TTS_STORAGE_KEY) === "1";
  } catch {}

  const settingsAutoTtsGroup = makeSegmentedGroup(
    "settings-autotts-lbl",
    [
      ["off", "Off"],
      ["on", "On"]
    ],
    nextVal => {
      autoTtsEnabled = nextVal === "on";
      try {
        localStorage.setItem(AUTO_TTS_STORAGE_KEY, autoTtsEnabled ? "1" : "0");
      } catch {}
      syncSettingsDialogState();
      pulseSettingsSaved();
    }
  );

  const FPS_HUD_STORAGE_KEY = "chatdog.fpsHud.v1";
  let fpsHudEnabled = false;
  try {
    fpsHudEnabled = localStorage.getItem(FPS_HUD_STORAGE_KEY) === "1";
  } catch {}
  let fpsPillEl = q("#account-fps-pill", workspace);
  if (topRightEl && !fpsPillEl) {
    fpsPillEl = document.createElement("span");
    fpsPillEl.id = "account-fps-pill";
    fpsPillEl.className = "account-fps-pill";
    fpsPillEl.hidden = !fpsHudEnabled;
    fpsPillEl.textContent = "-- FPS";
    topRightEl.prepend(fpsPillEl);
  }
  function renderFpsHudBadge(fps, frameMs, drsScale, webglActive, tier = 2) {
    if (!fpsPillEl) return;
    fpsPillEl.hidden = !fpsHudEnabled || bgQualityPreference === "minimal";
    if (fpsPillEl.hidden) return;
    const pct = Math.round((drsScale || 1) * 100);
    const tierTag = tier === 2 ? "RTX" : tier === 1 ? "T1" : "TURBO";
    fpsPillEl.textContent = webglActive ? `${fps} FPS · ${tierTag} ${pct}%` : `${fps} FPS`;
    fpsPillEl.dataset.tier = fps >= 55 ? "high" : fps >= 35 ? "mid" : "low";
    fpsPillEl.title = `${fps} FPS (${frameMs.toFixed(1)} ms/frame) · ${webglActive ? `${tierTag} DRS ${pct}%` : "2D"}`;
  }

  const settingsFpsHudGroup = makeSegmentedGroup(
    "settings-fpshud-lbl",
    [
      ["off", "Off"],
      ["on", "On"]
    ],
    nextVal => {
      fpsHudEnabled = nextVal === "on";
      try {
        localStorage.setItem(FPS_HUD_STORAGE_KEY, fpsHudEnabled ? "1" : "0");
      } catch {}
      if (fpsPillEl) fpsPillEl.hidden = !fpsHudEnabled || bgQualityPreference === "minimal";
      syncSettingsDialogState();
      pulseSettingsSaved();
    }
  );

  const settingsCustomGroup = document.createElement("div");
  settingsCustomGroup.className = "account-settings-group";
  const settingsCustomHead = document.createElement("div");
  settingsCustomHead.className = "account-settings-label-row";
  const settingsCustomLabel = document.createElement("label");
  settingsCustomLabel.className = "account-settings-label";
  settingsCustomLabel.htmlFor = "account-custom-instructions";
  const settingsCustomCount = document.createElement("span");
  settingsCustomCount.className = "account-settings-count";
  settingsCustomHead.append(settingsCustomLabel, settingsCustomCount);
  const settingsCustomInput = document.createElement("textarea");
  settingsCustomInput.id = "account-custom-instructions";
  settingsCustomInput.className = "account-settings-textarea";
  settingsCustomInput.rows = 3;
  settingsCustomInput.maxLength = MAX_CUSTOM_INSTR_CHARS;
  const settingsCustomHint = document.createElement("p");
  settingsCustomHint.className = "account-settings-hint";
  settingsCustomGroup.append(settingsCustomHead, settingsCustomInput, settingsCustomHint);

  const settingsFoot = document.createElement("div");
  settingsFoot.className = "account-settings-foot";
  const settingsStatus = document.createElement("span");
  settingsStatus.className = "account-settings-status";
  settingsStatus.setAttribute("role", "status");
  settingsStatus.setAttribute("aria-live", "polite");
  const settingsDoneBtn = document.createElement("button");
  settingsDoneBtn.type = "button";
  settingsDoneBtn.className = "account-settings-done";
  settingsFoot.append(settingsStatus, settingsDoneBtn);

  settingsCard.append(
    settingsHead,
    settingsLangGroup.group,
    settingsThemeGroup.group,
    settingsBgGroup.group,
    settingsAutoTtsGroup.group,
    settingsFpsHudGroup.group,
    settingsCustomGroup,
    settingsFoot
  );
  settingsDialog.append(settingsCard);
  document.body.append(settingsDialog);

  let settingsSavedTimer = null;
  function pulseSettingsSaved() {
    settingsStatus.textContent = t("settingsSaved");
    if (settingsSavedTimer) clearTimeout(settingsSavedTimer);
    settingsSavedTimer = setTimeout(() => {
      settingsStatus.textContent = "";
    }, 2000);
  }

  function updateSettingsCustomCount() {
    const len = [...(settingsCustomInput.value || "")].length;
    settingsCustomCount.textContent = `${len} / ${MAX_CUSTOM_INSTR_CHARS}`;
  }

  function syncSettingsDialogState() {
    settingsLangGroup.buttons.forEach(btn => {
      btn.setAttribute("aria-checked", String(btn.dataset.val === currentLanguage));
    });
    settingsThemeGroup.buttons.forEach(btn => {
      btn.setAttribute("aria-checked", String(btn.dataset.val === themePreference));
    });
    settingsBgGroup.buttons.forEach(btn => {
      btn.setAttribute("aria-checked", String(btn.dataset.val === bgQualityPreference));
    });
    settingsAutoTtsGroup.buttons.forEach(btn => {
      btn.setAttribute("aria-checked", String(btn.dataset.val === (autoTtsEnabled ? "on" : "off")));
    });
    settingsFpsHudGroup.buttons.forEach(btn => {
      btn.setAttribute("aria-checked", String(btn.dataset.val === (fpsHudEnabled ? "on" : "off")));
    });
  }

  // Floating Toast Bar (supports Export feedback & Undo Delete)
  const toastBar = document.createElement("div");
  toastBar.id = "account-toast";
  toastBar.className = "account-toast";
  toastBar.setAttribute("role", "status");
  toastBar.setAttribute("aria-live", "polite");
  toastBar.hidden = true;
  const toastMsg = document.createElement("span");
  toastMsg.className = "account-toast-msg";
  const toastActionBtn = document.createElement("button");
  toastActionBtn.type = "button";
  toastActionBtn.className = "account-toast-action";
  toastActionBtn.hidden = true;
  const toastCloseBtn = document.createElement("button");
  toastCloseBtn.type = "button";
  toastCloseBtn.className = "account-toast-close";
  toastCloseBtn.textContent = "×";
  toastCloseBtn.setAttribute("aria-label", "Close");
  toastBar.append(toastMsg, toastActionBtn, toastCloseBtn);
  document.body.append(toastBar);

  let activeToastHandler = null;
  function hideToast() {
    if (toastTimerId) {
      clearTimeout(toastTimerId);
      toastTimerId = null;
    }
    activeToastHandler = null;
    toastBar.classList.remove("is-visible");
    toastBar.hidden = true;
    toastActionBtn.hidden = true;
  }

  function showToast(message, { actionLabel = "", onAction = null, durationMs = 3600 } = {}) {
    if (toastTimerId) {
      clearTimeout(toastTimerId);
      toastTimerId = null;
    }
    toastMsg.textContent = message;
    if (actionLabel && typeof onAction === "function") {
      toastActionBtn.textContent = actionLabel;
      toastActionBtn.hidden = false;
      activeToastHandler = onAction;
    } else {
      toastActionBtn.hidden = true;
      activeToastHandler = null;
    }
    toastBar.hidden = false;
    requestAnimationFrame(() => toastBar.classList.add("is-visible"));
    toastTimerId = setTimeout(hideToast, durationMs);
  }

  toastActionBtn.addEventListener("click", () => {
    const fn = activeToastHandler;
    hideToast();
    if (typeof fn === "function") fn();
  });
  toastCloseBtn.addEventListener("click", hideToast);


  // Live character counter cleanly docked in .account-composer-meta
  let promptCharCounter = null;
  function syncPromptCharCounter() {
    if (!promptCharCounter || !promptInput) return;
    const val = promptInput.value || "";
    const len = val ? [...val].length : 0;
    promptCharCounter.textContent = `${len} / ${MAX_USER_CHARS}`;
    promptCharCounter.classList.toggle("is-warn", len > MAX_USER_CHARS * 0.9);
  }
  if (promptInput) {
    promptCharCounter = document.createElement("span");
    promptCharCounter.id = "account-char-counter";
    promptCharCounter.className = "account-char-counter";
    promptCharCounter.setAttribute("aria-hidden", "true");
    const metaRow = q(".account-composer-meta", workspace);
    if (metaRow) {
      metaRow.append(promptCharCounter);
    } else {
      const shell = promptInput.closest(".account-composer-shell") || promptInput.parentElement;
      if (shell) shell.appendChild(promptCharCounter);
    }
    promptInput.addEventListener("input", syncPromptCharCounter);
    promptInput.maxLength = MAX_USER_CHARS;
    syncPromptCharCounter();
  }

  // Floating Scroll-to-Bottom Pill anchored cleanly above the composer
  const mainWorkspaceEl = q(".account-main", workspace);
  let scrollBottomBtn = q("#account-scroll-bottom-btn", workspace);
  let scrollBottomNewLabel = null;
  if (mainWorkspaceEl && !scrollBottomBtn) {
    scrollBottomBtn = document.createElement("button");
    scrollBottomBtn.type = "button";
    scrollBottomBtn.id = "account-scroll-bottom-btn";
    scrollBottomBtn.className = "account-scroll-bottom-btn";
    scrollBottomBtn.hidden = true;
    const downSvg = createSvgEl("svg", {
      width: 16,
      height: 16,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": 2.3,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true"
    });
    downSvg.append(createSvgEl("path", { d: "M12 5v14M6 13l6 6 6-6" }));
    scrollBottomNewLabel = document.createElement("span");
    scrollBottomNewLabel.className = "account-scroll-bottom-label";
    scrollBottomNewLabel.hidden = true;
    scrollBottomBtn.append(downSvg, scrollBottomNewLabel);
    mainWorkspaceEl.append(scrollBottomBtn);
  }

  // Quick Command & Conversation Palette (Cmd/Ctrl + K) — pure DOM, zero innerHTML
  const cmdDialog = document.createElement("dialog");
  cmdDialog.id = "account-cmd-dialog";
  cmdDialog.className = "account-cmd-dialog";
  cmdDialog.setAttribute("aria-label", "Command palette");

  const cmdCard = document.createElement("div");
  cmdCard.className = "account-cmd-card";

  const cmdSearchWrap = document.createElement("div");
  cmdSearchWrap.className = "account-cmd-head";
  const cmdSearchIcon = createSvgEl("svg", {
    width: 17,
    height: 17,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": 2,
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true"
  });
  cmdSearchIcon.append(
    createSvgEl("circle", { cx: 11, cy: 11, r: 7 }),
    createSvgEl("line", { x1: 21, y1: 21, x2: 16.65, y2: 16.65 })
  );
  const cmdInput = document.createElement("input");
  cmdInput.id = "account-cmd-input";
  cmdInput.type = "text";
  cmdInput.className = "account-cmd-input";
  cmdInput.autocomplete = "off";
  cmdInput.spellcheck = false;
  const cmdEscBadge = document.createElement("kbd");
  cmdEscBadge.className = "account-cmd-esc";
  cmdEscBadge.textContent = "ESC";
  cmdSearchWrap.append(cmdSearchIcon, cmdInput, cmdEscBadge);

  const cmdList = document.createElement("div");
  cmdList.id = "account-cmd-list";
  cmdList.className = "account-cmd-list";
  cmdList.setAttribute("role", "listbox");

  const cmdFooter = document.createElement("div");
  cmdFooter.id = "account-cmd-footer";
  cmdFooter.className = "account-cmd-footer";

  cmdCard.append(cmdSearchWrap, cmdList, cmdFooter);
  cmdDialog.append(cmdCard);
  document.body.append(cmdDialog);

  // Image Studio Lightbox Dialog (pure DOM, zero innerHTML)
  const imgLightboxDialog = document.createElement("dialog");
  imgLightboxDialog.id = "account-lightbox-dialog";
  imgLightboxDialog.className = "account-lightbox-dialog";
  const imgLightboxCard = document.createElement("div");
  imgLightboxCard.className = "account-lightbox-card";
  const imgLightboxImg = document.createElement("img");
  imgLightboxImg.className = "account-lightbox-img";
  imgLightboxImg.alt = "";
  const imgLightboxFoot = document.createElement("div");
  imgLightboxFoot.className = "account-lightbox-foot";
  const imgLightboxCaption = document.createElement("p");
  imgLightboxCaption.className = "account-lightbox-caption";
  const imgLightboxActions = document.createElement("div");
  imgLightboxActions.className = "account-gen-actions";
  const imgLightboxDownloadBtn = document.createElement("a");
  imgLightboxDownloadBtn.className = "account-gen-act";
  imgLightboxDownloadBtn.download = "chatdog-image.jpg";
  const imgLightboxCloseBtn = document.createElement("button");
  imgLightboxCloseBtn.type = "button";
  imgLightboxCloseBtn.className = "account-gen-act";
  imgLightboxActions.append(imgLightboxDownloadBtn, imgLightboxCloseBtn);
  imgLightboxFoot.append(imgLightboxCaption, imgLightboxActions);
  imgLightboxCard.append(imgLightboxImg, imgLightboxFoot);
  imgLightboxDialog.append(imgLightboxCard);
  document.body.append(imgLightboxDialog);

  imgLightboxCloseBtn.addEventListener("click", () => {
    if (imgLightboxDialog.open) imgLightboxDialog.close();
  });
  imgLightboxDialog.addEventListener("click", event => {
    if (event.target === imgLightboxDialog) imgLightboxDialog.close();
  });

  function openImageLightbox(imgMeta) {
    if (!imgMeta?.url) return;
    imgLightboxImg.src = imgMeta.url;
    imgLightboxImg.alt = imgMeta.prompt || "ChatDOG AI Image";
    imgLightboxCaption.textContent = imgMeta.revisedPrompt && imgMeta.revisedPrompt !== imgMeta.prompt
      ? `${imgMeta.prompt || ""} (${imgMeta.revisedPrompt})`
      : imgMeta.prompt || "";
    const ext = (imgMeta.mimeType || "").includes("svg") ? "svg" : (imgMeta.mimeType || "").includes("png") ? "png" : "jpg";
    imgLightboxDownloadBtn.href = imgMeta.url;
    imgLightboxDownloadBtn.download = `chatdog-image-${String(imgMeta.id || "art").slice(0, 12)}.${ext}`;
    imgLightboxDownloadBtn.textContent = `⬇ ${t("imgDownloadBtn")}`;
    imgLightboxCloseBtn.textContent = t("imgLightboxClose");
    if (!imgLightboxDialog.open) imgLightboxDialog.showModal();
  }
  // =========================================================================
  // 6. API Helper
  // =========================================================================
  function handleSessionExpired() {
    if (!currentUser) return;
    destroyAdminOverlay();
    stopAllVoice({ cancel: true });
    stopActiveTts();
    closeComposerPopovers();
    if (activeSend) {
      activeSend.controller.abort();
      activeSend = null;
      setSendingState(false);
    }
    if (securityDialog.open) securityDialog.close();
    if (resetDialog.open) resetDialog.close();
    if (settingsDialog.open) settingsDialog.close();
    forceCloseDeleteDialog();
    hideToast();
    currentUser = null;
    resetSessionWorkspaceState();
    closeDrawer(false);
    openAuthOverlay("login", t("pwSignedOut"), { restoreFocus: false });
  }

  async function apiRequest(path, options = {}) {
    const { suppressSessionRedirect = false, ...fetchOptions } = options;
    const response = await fetch(path, {
      credentials: "same-origin",
      ...fetchOptions,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(fetchOptions.headers || {})
      }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const code = data?.error?.code || "request_failed";
      const reason = data?.error?.reason || "";
      const err = new Error(mapServerError(code, data?.error?.message, reason));
      err.code = code;
      err.reason = reason;
      err.status = response.status;
      err.rawMessage = data?.error?.message || "";
      if (
        !suppressSessionRedirect &&
        (response.status === 401 || code === "not_signed_in") &&
        currentUser
      ) {
        handleSessionExpired();
      }
      throw err;
    }
    return data;
  }

  function mapServerError(code, fallback) {
    const reason = arguments[2] || "";
    if (code === "rate_limited" && reason === "upstream_quota") {
      return t("errAiQuotaExceeded");
    }
    const map = {
      invalid_credentials: t("errInvalidCredentials"),
      invalid_current_password: t("pwInvalidOld"),
      account_not_found: t("errAccountNotFound"),
      username_exists: t("errUsernameExists"),
      account_disabled: t("errAccountDisabled"),
      signup_closed: t("errSignupClosed"),
      bot_verification_failed: t("errBotVerificationFailed"),
      admin_verification_failed: t("errAdminCode"),
      admin_setup_required: t("errAdminSetupRequired"),
      admin_only: t("errAdminOnly"),
      invalid_username: t("errInvalidUsername"),
      invalid_password: t("errInvalidPassword"),
      password_mismatch: t("errPasswordMismatch"),
      password_upgrade_required: t("errPasswordUpgradeRequired"),
      password_conflict: t("errAuthConflict"),
      upgrade_conflict: t("errAuthConflict"),
      invalid_challenge: t("errAuthConflict"),
      invalid_reset_code: t("resetInvalidCode"),
      not_signed_in: t("pwSignedOut"),
      rate_limited: t("errRateLimited"),
      forbidden_origin: t("errBadRequest"),
      method_not_allowed: t("errBadRequest"),
      invalid_request: t("errBadRequest"),
      invalid_action: t("errBadRequest"),
      invalid_json: t("errBadRequest"),
      unsupported_media_type: t("errBadRequest"),
      request_too_large: t("errBadRequest"),
      storage_unavailable: t("errServiceUnavailable"),
      server_error: t("errServiceUnavailable"),
      service_not_configured: t("errServiceUnavailable"),
      server_misconfigured: t("errServiceUnavailable"),
      assets_unavailable: t("errServiceUnavailable"),
      attachment_too_large: t("errAttachmentTooLarge"),
      unsupported_attachment_type: t("errUnsupportedFile"),
      invalid_attachment: t("errAttachmentRead"),
      audio_too_large: t("errAttachmentTooLarge"),
      unsupported_audio_type: t("errTranscribeFailed"),
      invalid_audio: t("errTranscribeFailed"),
      invalid_encoding: t("errTranscribeFailed"),
      invalid_mode: t("errInvalidChatInput"),
      invalid_messages: t("errInvalidChatInput"),
      invalid_message: t("errInvalidChatInput"),
      invalid_message_length: t("errInvalidChatInput"),
      invalid_turn: t("errInvalidChatInput"),
      invalid_thinking_effort: t("errInvalidChatInput"),
      invalid_custom_instructions: t("errInvalidCustomInstructions"),
      invalid_conversation: t("errConversationAction"),
      invalid_conversation_title: t("errInvalidConvTitle"),
      conversation_too_large: t("errConversationAction"),
      conversation_conflict: t("errConversationAction"),
      not_found: t("errConversationAction"),
      invalid_target: t("errBadRequest"),
      invalid_status: t("errBadRequest"),
      invalid_import_payload: t("errBadRequest"),
      invalid_account_record: t("errBadRequest"),
      duplicate_account_record: t("errBadRequest"),
      account_conflict: t("errAuthConflict"),
      invalid_history_group: t("errBadRequest"),
      invalid_history_entry: t("errBadRequest"),
      invalid_history_record: t("errBadRequest"),
      unsupported_history_record: t("errBadRequest"),
      invalid_history_message: t("errBadRequest"),
      duplicate_history_record: t("errBadRequest"),
      history_record_too_large: t("errConversationAction"),
      history_count_mismatch: t("errBadRequest"),
      archive_count_mismatch: t("errBadRequest"),
      invalid_archive_record: t("errBadRequest"),
      archive_conflict: t("errConversationAction"),
      content_filtered: t("errContentFiltered"),
      upstream_timeout: t("errUpstreamTimeout"),
      upstream_unavailable: t("errGeneric"),
      upstream_error: t("errGeneric"),
      empty_reply: t("errGeneric"),
      incomplete_reply: t("errGeneric"),
      image_quota_exceeded: t("errImageQuotaExceeded"),
      image_global_quota_exceeded: t("errImageGlobalQuota"),
      image_engine_unavailable: t("errImageUnavailable"),
      image_generation_failed: t("errImageFailed"),
      invalid_image_prompt: t("errInvalidImagePrompt"),
      daily_chat_quota_exceeded: t("errChatQuotaExceeded"),
      invalid_quota_limit: t("errBadRequest"),
      invalid_smart_quota_mode: t("errBadRequest"),
      security_blocked: t("errSecurityBlocked"),
      service_lockdown: t("errServiceLockdown"),
      uri_too_long: t("errBadRequest"),
      invalid_security_policy: t("errBadRequest"),
      invalid_ip: t("errBadRequest")
    };
    if (map[code]) return map[code];
    // Never leak untranslated backend Cantonese/Traditional Chinese error messages into non-zh-Hant UIs
    if (currentLanguage === "zh-Hant" && fallback) return fallback;
    return t("errGeneric");
  }

  // =========================================================================
  // 7. UI Locking & Sidebar Drawer
  // =========================================================================
  function setBackgroundLock(locked) {
    const workspaceVisible = locked && !workspace.hidden;
    document.documentElement.classList.toggle("chatdog-ui-open", locked);
    document.body.classList.toggle("chatdog-ui-open", locked);
    document.documentElement.classList.toggle("chatdog-workspace-open", workspaceVisible);
    document.body.classList.toggle("chatdog-workspace-open", workspaceVisible);
    if (workspaceVisible) {
      document.documentElement.dataset.workspaceMode = chatMode;
    } else {
      delete document.documentElement.dataset.workspaceMode;
    }
    if (!locked) {
      document.documentElement.classList.remove("chatdog-boot-workspace");
    }
    for (const el of qa(".announcement,.nav-wrap,#top,.footer")) {
      el.inert = locked;
    }
    workspace.inert = false;
  }

  const narrowScreen = matchMedia("(max-width: 720px)");
  function syncSidebar() {
    if (!sidebar) return;
    const isDrawer = narrowScreen.matches && workspace.classList.contains("sidebar-open");
    const isVisible = narrowScreen.matches ? isDrawer : !workspace.classList.contains("sidebar-collapsed");
    sidebar.inert = !isVisible;
    const main = q(".account-main", workspace);
    if (main) main.inert = isDrawer;
    topToggle?.setAttribute("aria-expanded", String(isVisible));
    sideToggle?.setAttribute("aria-expanded", String(isVisible));
  }

  function closeDrawer(restoreFocus = false) {
    workspace.classList.remove("sidebar-open");
    syncSidebar();
    if (restoreFocus) topToggle?.focus({ preventScroll: true });
  }

  topToggle?.addEventListener("click", () => {
    workspace.classList.remove("sidebar-collapsed");
    if (narrowScreen.matches) workspace.classList.add("sidebar-open");
    syncSidebar();
    requestAnimationFrame(() => sideToggle?.focus({ preventScroll: true }));
  });

  sideToggle?.addEventListener("click", () => {
    if (!narrowScreen.matches) workspace.classList.add("sidebar-collapsed");
    closeDrawer(true);
  });

  sidebarBackdrop?.addEventListener("click", () => closeDrawer(true));
  narrowScreen.addEventListener("change", () => closeDrawer(false));
  window.addEventListener("pageshow", syncSidebar);
  syncSidebar();

  // =========================================================================
  // 8. Safe DOM Markdown, Syntax Highlighting, Math, Task Checklist & TTS
  // =========================================================================
  async function copyTextToClipboard(text) {
    const clean = String(text || "");
    if (!clean) return false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(clean);
        return true;
      }
    } catch {}
    try {
      const ta = document.createElement("textarea");
      ta.value = clean;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.append(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return Boolean(ok);
    } catch {
      return false;
    }
  }

  function stripMarkdownForSpeech(raw) {
    return String(raw || "")
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/\$\$[\s\S]*?\$\$/g, " ")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, "$1")
      .replace(/^\s*#{1,6}\s+/gm, "")
      .replace(/^\s*[-*+]\s+\[[ xX]\]\s+/gm, "")
      .replace(/[*_~>#|]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function stopActiveTts() {
    try {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    } catch {}
    if (activeTtsBtn) {
      activeTtsBtn.setAttribute("aria-pressed", "false");
      activeTtsBtn.classList.remove("is-active");
      const lbl = q(".account-act-lbl", activeTtsBtn);
      if (lbl) lbl.textContent = t("ttsPlay");
      activeTtsBtn.setAttribute("aria-label", t("ttsPlay"));
      activeTtsBtn.title = t("ttsPlay");
      activeTtsBtn = null;
    }
    activeTtsUtterance = null;
  }

  function toggleTtsSpeak(btn, rawText) {
    if (typeof window === "undefined" || !window.speechSynthesis || typeof SpeechSynthesisUtterance === "undefined") {
      showToast(t("ttsUnsupported"));
      return;
    }
    const wasSame = activeTtsBtn === btn;
    stopActiveTts();
    if (wasSame) return;

    const clean = stripMarkdownForSpeech(rawText);
    if (!clean) return;
    try {
      const utter = new SpeechSynthesisUtterance(clean);
      const localeMap = {
        "zh-Hant": "zh-HK",
        "zh-Hans": "zh-CN",
        en: "en-US",
        ja: "ja-JP"
      };
      utter.lang = localeMap[currentLanguage] || "zh-HK";
      utter.rate = 1.02;
      activeTtsBtn = btn;
      activeTtsUtterance = utter;
      btn.setAttribute("aria-pressed", "true");
      btn.classList.add("is-active");
      const lbl = q(".account-act-lbl", btn);
      if (lbl) lbl.textContent = t("ttsStop");
      btn.setAttribute("aria-label", t("ttsStop"));
      btn.title = t("ttsStop");
      const cleanup = () => {
        if (activeTtsUtterance === utter) stopActiveTts();
      };
      utter.onend = cleanup;
      utter.onerror = cleanup;
      window.speechSynthesis.speak(utter);
    } catch {
      stopActiveTts();
      showToast(t("ttsUnsupported"));
    }
  }

  async function shareActiveConversation() {
    if (!activeConversation || !Array.isArray(activeConversation.messages) || !activeConversation.messages.length) {
      showToast(t("exportEmpty"));
      return;
    }
    const conv = activeConversation;
    const title = conv.title || t("historyFallback");
    const modeLabel = conv.mode === "task" ? t("taskModeName") : t("chatModeName");
    const lines = [`ChatDOG · ${title} (${modeLabel})`, ""];
    for (const msg of conv.messages) {
      const speaker = msg?.role === "user" ? "You" : "ChatDOG";
      const cleanBody = String(msg?.content || "")
        .replace(/```[\w-]*\n?/g, "")
        .replace(/\*\*([^*]+)\*\*/g, "$1")
        .replace(/`([^`]+)`/g, "$1")
        .trim();
      const imageNote =
        Array.isArray(msg?.images) && msg.images.length > 0
          ? msg.images.map(img => `[AI Image: ${img?.prompt || "image"}]`).join(" ")
          : "";
      const combined = [cleanBody, imageNote].filter(Boolean).join("\n");
      lines.push(`${speaker}:`, combined, "");
    }
    try {
      await navigator.clipboard.writeText(lines.join("\n").trim());
      showToast(t("copiedShareToast"));
    } catch {
      showToast(t("errGeneric"));
    }
  }

  // Zero-dependency safe LaTeX math DOM builder (CSP-safe, zero innerHTML)
  const MATH_SYMBOLS = {
    alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ε", varepsilon: "ε",
    zeta: "ζ", eta: "η", theta: "θ", iota: "ι", kappa: "κ", lambda: "λ", mu: "μ",
    nu: "ν", xi: "ξ", pi: "π", rho: "ρ", sigma: "σ", tau: "τ", upsilon: "υ",
    phi: "φ", varphi: "φ", chi: "χ", psi: "ψ", omega: "ω",
    Gamma: "Γ", Delta: "Δ", Theta: "Θ", Lambda: "Λ", Xi: "Ξ", Pi: "Π",
    Sigma: "Σ", Phi: "Φ", Psi: "Ψ", Omega: "Ω",
    pm: "±", mp: "∓", times: "×", div: "÷", cdot: "·", ast: "∗", star: "⋆",
    le: "≤", leq: "≤", ge: "≥", geq: "≥", ne: "≠", neq: "≠", approx: "≈",
    equiv: "≡", sim: "∼", propto: "∝", infty: "∞",
    sum: "∑", prod: "∏", int: "∫", oint: "∮", partial: "∂", nabla: "∇",
    to: "→", rightarrow: "→", leftarrow: "←", leftrightarrow: "↔",
    Rightarrow: "⇒", Leftarrow: "⇐", Leftrightarrow: "⇔", mapsto: "↦",
    in: "∈", notin: "∉", subset: "⊂", subseteq: "⊆", supset: "⊃", supseteq: "⊇",
    cup: "∪", cap: "∩", emptyset: "∅", forall: "∀", exists: "∃", neg: "¬",
    land: "∧", lor: "∨", therefore: "∴", because: "∵",
    ldots: "…", cdots: "⋯", vdots: "⋮", ddots: "⋱", deg: "°", angle: "∠",
    sin: "sin", cos: "cos", tan: "tan", log: "log", ln: "ln", exp: "exp", lim: "lim", max: "max", min: "min"
  };

  function readMathGroup(str, startIdx) {
    let i = startIdx;
    while (i < str.length && str[i] === " ") i += 1;
    if (i >= str.length) return { content: "", next: i };
    if (str[i] === "{") {
      let depth = 0;
      let j = i;
      for (; j < str.length; j += 1) {
        if (str[j] === "{") depth += 1;
        else if (str[j] === "}") {
          depth -= 1;
          if (depth === 0) return { content: str.slice(i + 1, j), next: j + 1 };
        }
      }
      return { content: str.slice(i + 1), next: str.length };
    }
    if (str[i] === "\\") {
      const m = /^\\[A-Za-z]+/.exec(str.slice(i));
      if (m) return { content: m[0], next: i + m[0].length };
    }
    return { content: str[i], next: i + 1 };
  }

  function appendMathNodes(parent, expr, depth = 0) {
    const str = String(expr || "");
    if (depth > 8) {
      parent.append(document.createTextNode(str));
      return;
    }
    let i = 0;
    while (i < str.length) {
      const ch = str[i];
      if (ch === "\\") {
        const cmdMatch = /^\\([A-Za-z]+|[{}\\%_&,;! ])/.exec(str.slice(i));
        if (!cmdMatch) {
          parent.append(document.createTextNode(ch));
          i += 1;
          continue;
        }
        const cmd = cmdMatch[1];
        i += cmdMatch[0].length;
        if (cmd === "frac" || cmd === "dfrac" || cmd === "tfrac") {
          const num = readMathGroup(str, i);
          const den = readMathGroup(str, num.next);
          i = den.next;
          const frac = document.createElement("span");
          frac.className = "math-frac";
          const numEl = document.createElement("span");
          numEl.className = "math-num";
          appendMathNodes(numEl, num.content, depth + 1);
          const denEl = document.createElement("span");
          denEl.className = "math-den";
          appendMathNodes(denEl, den.content, depth + 1);
          frac.append(numEl, denEl);
          parent.append(frac);
        } else if (cmd === "sqrt") {
          if (str[i] === "[") {
            const closeBracket = str.indexOf("]", i);
            if (closeBracket !== -1) i = closeBracket + 1;
          }
          const rad = readMathGroup(str, i);
          i = rad.next;
          const wrap = document.createElement("span");
          wrap.className = "math-sqrt";
          const sign = document.createElement("span");
          sign.className = "math-sqrt-sign";
          sign.textContent = "√";
          const body = document.createElement("span");
          body.className = "math-rad";
          appendMathNodes(body, rad.content, depth + 1);
          wrap.append(sign, body);
          parent.append(wrap);
        } else if (cmd === "text" || cmd === "mathrm" || cmd === "mathbf" || cmd === "operatorname") {
          const grp = readMathGroup(str, i);
          i = grp.next;
          const span = document.createElement("span");
          span.className = cmd === "mathbf" ? "math-bf" : "math-rm";
          span.textContent = grp.content;
          parent.append(span);
        } else if (cmd === "left" || cmd === "right") {
          // Consume following delimiter naturally
        } else if (cmd === "," || cmd === ";" || cmd === " ") {
          parent.append(document.createTextNode("\u2009"));
        } else if (cmd === "{" || cmd === "}" || cmd === "%" || cmd === "_" || cmd === "&") {
          parent.append(document.createTextNode(cmd));
        } else if (Object.hasOwn(MATH_SYMBOLS, cmd)) {
          parent.append(document.createTextNode(MATH_SYMBOLS[cmd]));
        } else {
          parent.append(document.createTextNode(cmd));
        }
      } else if (ch === "^" || ch === "_") {
        const grp = readMathGroup(str, i + 1);
        i = grp.next;
        const scriptEl = document.createElement(ch === "^" ? "sup" : "sub");
        appendMathNodes(scriptEl, grp.content, depth + 1);
        parent.append(scriptEl);
      } else if (ch === "{" || ch === "}") {
        i += 1;
      } else if (ch === "-") {
        parent.append(document.createTextNode("−"));
        i += 1;
      } else {
        parent.append(document.createTextNode(ch));
        i += 1;
      }
    }
  }

  function renderMathNode(expr, display = false) {
    const el = document.createElement(display ? "div" : "span");
    el.className = display ? "account-math-block" : "account-math-inline";
    appendMathNodes(el, expr.trim(), 0);
    return el;
  }

  // Zero-dependency Syntax Highlighter (pure DOM tokens, zero innerHTML)
  const CODE_KEYWORDS = new Set([
    "async", "await", "break", "case", "catch", "class", "const", "continue", "debugger",
    "def", "default", "del", "delete", "do", "elif", "else", "enum", "except", "export",
    "extends", "finally", "fn", "for", "from", "func", "function", "global", "go", "if",
    "impl", "import", "in", "instanceof", "interface", "is", "lambda", "let", "match",
    "mut", "new", "nonlocal", "not", "or", "and", "package", "pass", "private", "protected",
    "pub", "public", "raise", "readonly", "return", "select", "self", "static", "struct",
    "super", "switch", "this", "throw", "trait", "try", "type", "typeof", "use", "var",
    "void", "where", "while", "with", "yield",
    "SELECT", "FROM", "WHERE", "INSERT", "INTO", "VALUES", "UPDATE", "SET", "DELETE",
    "CREATE", "TABLE", "INDEX", "JOIN", "LEFT", "INNER", "ON", "GROUP", "BY", "ORDER",
    "LIMIT", "AS", "AND", "OR", "NOT", "NULL", "PRIMARY", "KEY", "DEFAULT"
  ]);
  const CODE_LITERALS = new Set([
    "true", "false", "null", "undefined", "NaN", "Infinity", "True", "False", "None",
    "console", "window", "document", "Math", "JSON", "Promise", "Array", "Object", "String", "Number", "Error"
  ]);

  function renderHighlightedCode(codeEl, source, lang = "") {
    codeEl.replaceChildren();
    const raw = String(source || "");
    if (!raw) return;
    const normLang = String(lang || "").trim().toLowerCase();
    const isPlain = !normLang || normLang === "text" || normLang === "txt" || normLang === "plain";
    if (isPlain || raw.length > 24000) {
      codeEl.textContent = raw;
      return;
    }

    const tokenRe =
      /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|#[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`|\b0x[0-9a-fA-F]+\b|\b\d+(?:\.\d+)?\b|<\/?[A-Za-z][\w:-]*|\b[A-Za-z_$][\w$]*\b(?=\s*\()|\b[A-Za-z_$][\w$]*\b)/g;

    const frag = document.createDocumentFragment();
    let lastIndex = 0;
    let m;
    while ((m = tokenRe.exec(raw)) !== null) {
      if (m.index > lastIndex) {
        frag.append(document.createTextNode(raw.slice(lastIndex, m.index)));
      }
      const tok = m[0];
      lastIndex = m.index + tok.length;
      let cls = "";
      if (tok.startsWith("//") || tok.startsWith("/*") || (tok.startsWith("#") && normLang !== "css")) {
        cls = "tok-com";
      } else if (tok.startsWith('"') || tok.startsWith("'") || tok.startsWith("`")) {
        cls = "tok-str";
      } else if (/^(?:0x|\d)/.test(tok)) {
        cls = "tok-num";
      } else if (tok.startsWith("<")) {
        cls = "tok-tag";
      } else if (CODE_KEYWORDS.has(tok) || (normLang === "sql" && CODE_KEYWORDS.has(tok.toUpperCase()))) {
        cls = "tok-kw";
      } else if (CODE_LITERALS.has(tok)) {
        cls = "tok-lit";
      } else if (raw[lastIndex] === "(" || (raw.slice(lastIndex, lastIndex + 4).trimStart().startsWith("("))) {
        cls = "tok-fn";
      }

      if (cls) {
        const span = document.createElement("span");
        span.className = cls;
        span.textContent = tok;
        frag.append(span);
      } else {
        frag.append(document.createTextNode(tok));
      }
    }
    if (lastIndex < raw.length) {
      frag.append(document.createTextNode(raw.slice(lastIndex)));
    }
    codeEl.append(frag);
  }

  function createCodeBlockEl(langRaw, codeText, isStreaming = false) {
    const lang = String(langRaw || "").replace(/[^A-Za-z0-9_+#.-]/g, "").slice(0, 24);
    const wrap = document.createElement("div");
    wrap.className = "account-code-block";

    const head = document.createElement("div");
    head.className = "account-code-head";
    const langSpan = document.createElement("span");
    langSpan.className = "account-code-lang";
    langSpan.textContent = (lang || "code").toUpperCase();

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "account-code-copy";
    copyBtn.textContent = t("copyCode");
    copyBtn.addEventListener("click", async () => {
      const currentText = codeEl.textContent || "";
      const ok = await copyTextToClipboard(currentText);
      if (ok) {
        copyBtn.textContent = "✓ " + t("copiedCode");
        copyBtn.classList.add("is-copied");
        setTimeout(() => {
          copyBtn.textContent = t("copyCode");
          copyBtn.classList.remove("is-copied");
        }, 1600);
      }
    });
    head.append(langSpan, copyBtn);

    const pre = document.createElement("pre");
    const codeEl = document.createElement("code");
    if (lang) codeEl.dataset.lang = lang.toLowerCase();
    if (isStreaming) {
      codeEl.textContent = codeText;
    } else {
      renderHighlightedCode(codeEl, codeText, lang);
    }
    pre.append(codeEl);
    wrap.append(head, pre);
    return { wrap, pre, codeEl, lang };
  }

  function isLikelyInlineMath(expr) {
    const clean = expr.trim();
    if (!clean || clean.length > 180) return false;
    // Do not mis-parse plain currency like "$100" or "$49.99"
    if (/^\d[\d,.]*(?:\s*(?:USD|HKD|EUR|JPY|CNY|RMB|k|m|b|%)?)?$/i.test(clean)) return false;
    return true;
  }

  function appendInlineMarkdown(parent, text) {
    const tokenRe =
      /(\*\*(?:[^*\n]|\*(?!\*))+\*\*|`[^`\n]+`|\[[^\]\n]+\]\(https?:\/\/[^\s)]+\)|\$\$[^$\n]+\$\$|\$(?!\s)(?:\\.|[^$\n])+?(?<!\s)\$)/g;
    for (const part of String(text || "").split(tokenRe)) {
      if (!part) continue;
      if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
        const strong = document.createElement("strong");
        appendInlineMarkdown(strong, part.slice(2, -2));
        parent.append(strong);
      } else if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
        const code = document.createElement("code");
        code.textContent = part.slice(1, -1);
        parent.append(code);
      } else if (part.startsWith("$$") && part.endsWith("$$") && part.length > 4) {
        parent.append(renderMathNode(part.slice(2, -2), false));
      } else if (part.startsWith("$") && part.endsWith("$") && part.length > 2 && isLikelyInlineMath(part.slice(1, -1))) {
        parent.append(renderMathNode(part.slice(1, -1), false));
      } else if (part.startsWith("[")) {
        const linkMatch = /^\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)$/.exec(part);
        if (linkMatch) {
          const a = document.createElement("a");
          a.href = linkMatch[2];
          a.target = "_blank";
          a.rel = "noopener noreferrer nofollow";
          a.textContent = linkMatch[1];
          parent.append(a);
        } else {
          parent.append(document.createTextNode(part));
        }
      } else {
        parent.append(document.createTextNode(part));
      }
    }
  }

  function parseTableCells(line) {
    let trimmed = line.trim();
    if (trimmed.startsWith("|")) trimmed = trimmed.slice(1);
    if (trimmed.endsWith("|")) trimmed = trimmed.slice(0, -1);
    return trimmed.split("|").map(cell => cell.trim());
  }

  function isTableSeparatorLine(line) {
    const trimmed = line.trim();
    if (!trimmed.includes("|") && !trimmed.includes("-")) return false;
    const cells = parseTableCells(trimmed);
    return cells.length >= 2 && cells.every(c => /^:?-{3,}:?$/.test(c));
  }

  function renderSourcesBar(sources) {
    if (!Array.isArray(sources) || !sources.length) return null;
    const valid = [];
    for (const src of sources) {
      if (!src || typeof src.url !== "string" || !/^https?:\/\//i.test(src.url)) continue;
      try {
        const u = new URL(src.url);
        if (u.protocol === "http:" || u.protocol === "https:") {
          valid.push({ title: String(src.title || u.hostname).trim(), url: u.toString(), host: u.hostname.replace(/^www\./, "") });
        }
      } catch {}
    }
    if (!valid.length) return null;

    const bar = document.createElement("div");
    bar.className = "account-sources-bar";
    const head = document.createElement("div");
    head.className = "account-sources-label";
    head.textContent = t("sourcesLabel");
    const list = document.createElement("div");
    list.className = "account-sources-list";

    for (const item of valid) {
      const a = document.createElement("a");
      a.className = "account-source-chip";
      a.href = item.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer nofollow";
      const dot = document.createElement("span");
      dot.className = "account-source-dot";
      dot.setAttribute("aria-hidden", "true");
      const titleSpan = document.createElement("span");
      titleSpan.className = "account-source-title";
      titleSpan.textContent = item.title;
      const hostSpan = document.createElement("small");
      hostSpan.className = "account-source-host";
      hostSpan.textContent = item.host;
      a.append(dot, titleSpan, hostSpan);
      list.append(a);
    }

    bar.append(head, list);
    return bar;
  }

  function enhanceTaskChecklistBoard(root, { convId = "", msgIndex = 0 } = {}) {
    const explicitCheckLis = qa("li.account-task-item", root);
    let targetItems = explicitCheckLis;

    // If the task reply used numbered steps (<ol> > <li>) without `- [ ]`, upgrade top-level numbered steps too!
    if (targetItems.length === 0) {
      const topOls = Array.from(root.children).filter(el => el.tagName === "OL");
      const candidateLis = [];
      for (const ol of topOls) {
        for (const li of Array.from(ol.children)) {
          if (li.tagName === "LI") candidateLis.push(li);
        }
      }
      if (candidateLis.length >= 2) {
        targetItems = candidateLis;
      }
    }
    if (targetItems.length === 0) return;

    const firstList = targetItems[0].parentElement;
    if (!firstList) return;

    const progressWrap = document.createElement("div");
    progressWrap.className = "account-task-progress";
    const progressHead = document.createElement("div");
    progressHead.className = "account-task-progress-head";
    const progressText = document.createElement("span");
    progressText.className = "account-task-progress-text";
    const progressPct = document.createElement("span");
    progressPct.className = "account-task-progress-pct";
    progressHead.append(progressText, progressPct);
    const track = document.createElement("div");
    track.className = "account-task-progress-track";
    const fill = document.createElement("div");
    fill.className = "account-task-progress-fill";
    track.append(fill);
    progressWrap.append(progressHead, track);
    firstList.before(progressWrap);

    const checkboxes = [];
    const syncProgress = () => {
      const total = checkboxes.length;
      const done = checkboxes.filter(cb => cb.checked).length;
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
      progressText.textContent = t("taskProgressLabel")
        .replace("{done}", String(done))
        .replace("{total}", String(total));
      progressPct.textContent = `${pct}%`;
      fill.style.width = `${pct}%`;
      progressWrap.classList.toggle("is-complete", done === total && total > 0);
    };

    targetItems.forEach((li, stepIdx) => {
      const parentList = li.parentElement;
      if (parentList) parentList.classList.add("account-task-list");
      li.classList.add("account-task-item");
      const checkKey = `${convId || "draft"}:${msgIndex}:${stepIdx}`;
      const defaultChecked = li.dataset.defaultChecked === "true";
      const isChecked = Object.hasOwn(taskStepChecks, checkKey) ? Boolean(taskStepChecks[checkKey]) : defaultChecked;

      const existingNodes = Array.from(li.childNodes);
      const plainStepText = (li.textContent || "").trim().slice(0, 180);

      const row = document.createElement("div");
      row.className = "account-task-row";

      const label = document.createElement("label");
      label.className = "account-task-check-label";
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.className = "account-task-check";
      cb.checked = isChecked;
      const bodySpan = document.createElement("span");
      bodySpan.className = "account-task-step-body";
      for (const n of existingNodes) bodySpan.append(n);
      label.append(cb, bodySpan);

      const askBtn = document.createElement("button");
      askBtn.type = "button";
      askBtn.className = "account-task-ask-btn";
      askBtn.textContent = t("taskStepAsk");
      askBtn.addEventListener("click", () => {
        if (!plainStepText || isSending) return;
        const followUp = t("taskStepPrompt").replace("{step}", plainStepText);
        sendChatMessage(followUp);
      });

      li.classList.toggle("is-done", isChecked);
      cb.addEventListener("change", () => {
        taskStepChecks[checkKey] = cb.checked;
        li.classList.toggle("is-done", cb.checked);
        persistTaskStepChecks();
        syncProgress();
      });

      row.append(label, askBtn);
      li.replaceChildren(row);
      checkboxes.push(cb);
    });

    syncProgress();
  }

  function renderMarkdownReply(source, opts = {}) {
    const isStreaming = Boolean(opts.isStreaming);
    const interactiveChecklist = Boolean(opts.interactiveChecklist && !isStreaming);
    const root = document.createElement("div");
    root.className = "account-reply";
    let paragraph = null;
    let blockquote = null;
    let activeCode = null;
    let codeLines = [];
    let activeMathBlock = false;
    let mathLines = [];
    const listStack = [];

    const flushCodeBlock = () => {
      if (!activeCode) return;
      const fullCode = codeLines.join("\n");
      if (isStreaming) {
        activeCode.codeEl.textContent = fullCode;
      } else {
        renderHighlightedCode(activeCode.codeEl, fullCode, activeCode.lang);
      }
      activeCode = null;
      codeLines = [];
    };

    const flushMathBlock = () => {
      if (!activeMathBlock) return;
      const expr = mathLines.join(" ").trim();
      if (expr) root.append(renderMathNode(expr, true));
      activeMathBlock = false;
      mathLines = [];
    };

    const lines = String(source || "").split(/\r?\n/);
    for (let idx = 0; idx < lines.length; idx += 1) {
      const line = lines[idx];
      const trimmed = line.trim();

      // Multi-line display math $$ ... $$
      if (!activeCode && activeMathBlock) {
        if (trimmed === "$$") {
          flushMathBlock();
        } else {
          mathLines.push(line);
        }
        continue;
      }
      if (!activeCode && trimmed === "$$") {
        paragraph = null;
        blockquote = null;
        listStack.length = 0;
        activeMathBlock = true;
        mathLines = [];
        continue;
      }
      if (!activeCode && /^\$\$[\s\S]+\$\$$/.test(trimmed) && trimmed.length > 4) {
        paragraph = null;
        blockquote = null;
        listStack.length = 0;
        root.append(renderMathNode(trimmed.slice(2, -2), true));
        continue;
      }

      // Handle single-line fenced inline snippet like ```hello``` without swallowing rest of reply
      if (!activeCode && /^```[^`]+```$/.test(trimmed)) {
        blockquote = null;
        listStack.length = 0;
        if (!paragraph) {
          paragraph = document.createElement("p");
          root.append(paragraph);
        } else {
          paragraph.append(document.createTextNode("\n"));
        }
        const code = document.createElement("code");
        code.textContent = trimmed.slice(3, -3).trim();
        paragraph.append(code);
        continue;
      }

      if (/^```/.test(trimmed)) {
        if (activeCode) {
          flushCodeBlock();
          continue;
        }
        paragraph = null;
        blockquote = null;
        listStack.length = 0;
        const lang = trimmed.slice(3).trim().split(/\s+/)[0] || "";
        activeCode = createCodeBlockEl(lang, "", isStreaming);
        codeLines = [];
        root.append(activeCode.wrap);
        continue;
      }

      if (activeCode) {
        codeLines.push(line);
        continue;
      }

      if (!trimmed) {
        paragraph = null;
        blockquote = null;
        continue;
      }

      // Markdown Pipe Table detection (header row + separator row)
      if (
        trimmed.includes("|") &&
        idx + 1 < lines.length &&
        isTableSeparatorLine(lines[idx + 1])
      ) {
        paragraph = null;
        blockquote = null;
        listStack.length = 0;
        const headers = parseTableCells(line);
        const sepCells = parseTableCells(lines[idx + 1]);
        const aligns = sepCells.map(c => {
          if (c.startsWith(":") && c.endsWith(":")) return "center";
          if (c.endsWith(":")) return "right";
          return "left";
        });
        const wrap = document.createElement("div");
        wrap.className = "account-md-table-wrap";
        const table = document.createElement("table");
        table.className = "account-md-table";
        const thead = document.createElement("thead");
        const headTr = document.createElement("tr");
        headers.forEach((cellText, ci) => {
          const th = document.createElement("th");
          if (aligns[ci]) th.style.textAlign = aligns[ci];
          appendInlineMarkdown(th, cellText);
          headTr.append(th);
        });
        thead.append(headTr);
        const tbody = document.createElement("tbody");
        idx += 2;
        while (idx < lines.length) {
          const rowLine = lines[idx].trim();
          if (!rowLine || !rowLine.includes("|")) {
            idx -= 1;
            break;
          }
          const cells = parseTableCells(rowLine);
          const tr = document.createElement("tr");
          for (let ci = 0; ci < headers.length; ci += 1) {
            const td = document.createElement("td");
            if (aligns[ci]) td.style.textAlign = aligns[ci];
            appendInlineMarkdown(td, cells[ci] || "");
            tr.append(td);
          }
          tbody.append(tr);
          idx += 1;
        }
        table.append(thead, tbody);
        wrap.append(table);
        root.append(wrap);
        continue;
      }

      if (/^>\s?/.test(trimmed)) {
        paragraph = null;
        listStack.length = 0;
        if (!blockquote) {
          blockquote = document.createElement("blockquote");
          root.append(blockquote);
        } else {
          blockquote.append(document.createTextNode("\n"));
        }
        appendInlineMarkdown(blockquote, trimmed.replace(/^>\s?/, ""));
        continue;
      }
      blockquote = null;

      const bullet = /^(\s*)([-*+] |\d+[.)] )(.+)$/.exec(line);
      if (bullet) {
        paragraph = null;
        const indent = bullet[1].length;
        const listTag = /^\d/.test(bullet[2]) ? "ol" : "ul";
        while (listStack.length && listStack[listStack.length - 1].indent > indent) {
          listStack.pop();
        }
        const top = listStack[listStack.length - 1];
        if (top && top.indent === indent && top.type !== listTag) {
          listStack.pop();
        }
        if (!listStack.length || listStack[listStack.length - 1].indent !== indent) {
          const listEl = document.createElement(listTag);
          if (listTag === "ol") listEl.start = parseInt(bullet[2], 10);
          const parentContainer = listStack.length
            ? listStack[listStack.length - 1].element.lastElementChild || root
            : root;
          parentContainer.append(listEl);
          listStack.push({ indent, type: listTag, element: listEl });
        }
        const li = document.createElement("li");
        const taskCheckMatch = /^\[([ xX])\]\s+(.+)$/.exec(bullet[3]);
        if (taskCheckMatch && indent === 0) {
          li.classList.add("account-task-item");
          li.dataset.defaultChecked = taskCheckMatch[1].toLowerCase() === "x" ? "true" : "false";
          appendInlineMarkdown(li, taskCheckMatch[2]);
        } else {
          appendInlineMarkdown(li, bullet[3]);
        }
        listStack[listStack.length - 1].element.append(li);
        continue;
      }

      listStack.length = 0;
      if (/^---+$/.test(trimmed)) {
        root.append(document.createElement("hr"));
        paragraph = null;
        continue;
      }
      if (/^#{1,6}\s/.test(trimmed)) {
        const heading = document.createElement("h3");
        appendInlineMarkdown(heading, trimmed.replace(/^#{1,6}\s+/, ""));
        root.append(heading);
        paragraph = null;
        continue;
      }

      if (!paragraph) {
        paragraph = document.createElement("p");
        root.append(paragraph);
      } else {
        paragraph.append(document.createTextNode("\n"));
      }
      appendInlineMarkdown(paragraph, line);
    }

    flushCodeBlock();
    flushMathBlock();
    if (interactiveChecklist) {
      enhanceTaskChecklistBoard(root, opts);
    }
    return root;
  }
  // =========================================================================
  // 9. UI Synchronization (Translations + Mode Labels) & Zero-Reload Admin SPA
  // =========================================================================
  const ADMIN_FONT_HREF =
    "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;700&family=Noto+Sans+TC:wght@400;500;700&family=Space+Grotesk:wght@500;700&display=swap";
  const ADMIN_ENTER_VIDEO_HOLD_MS = 4200;
  const ADMIN_EXIT_VIDEO_HOLD_MS = 3800;
  let adminOverlayHost = null;
  let adminOverlayController = null;
  let adminMountPromise = null;
  let adminTransitionBusy = false;
  let adminPrewarmTimer = 0;
  let adminReturnHref = location.pathname.startsWith("/api/app") ? "/api/app/" : "/";
  let adminSavedTitle = document.title || "ChatDOG — Good company for big ideas";

  function delayMs(ms) {
    return new Promise(resolve => setTimeout(resolve, Math.max(0, Number(ms) || 0)));
  }

  function isReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function waitForCurtainAnimation(curtainEl, fallbackMs) {
    if (!curtainEl || isReducedMotion()) return Promise.resolve();
    return new Promise(resolve => {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        curtainEl.removeEventListener("animationend", onEnd);
        resolve();
      };
      const onEnd = ev => {
        if (ev.target === curtainEl) done();
      };
      curtainEl.addEventListener("animationend", onEnd);
      const timer = setTimeout(done, fallbackMs);
    });
  }

  function ensureRouteTransitionMedia() {
    const curtain = q("#chatdog-route-transition");
    if (!curtain) return null;
    let vid = q(".chatdog-route-transition__video", curtain);
    if (!vid) {
      vid = document.createElement("video");
      vid.className = "chatdog-route-transition__video";
      vid.src = "/admin-transition-bg.mp4";
      vid.poster = "/admin-transition-poster.jpg";
      vid.muted = true;
      vid.loop = true;
      vid.playsInline = true;
      vid.preload = "none";
      vid.setAttribute("aria-hidden", "true");
      curtain.prepend(vid);
    }
    if (!q(".chatdog-route-transition__scrim", curtain)) {
      const scrim = document.createElement("div");
      scrim.className = "chatdog-route-transition__scrim";
      scrim.setAttribute("aria-hidden", "true");
      vid.after(scrim);
    }
    return vid;
  }

  function prewarmRouteTransitionVideo() {
    const vid = ensureRouteTransitionMedia();
    if (!vid || vid.dataset.prewarmed === "1") return;
    vid.dataset.prewarmed = "1";
    vid.muted = true;
    vid.loop = true;
    vid.playsInline = true;
    vid.preload = "auto";
    try {
      vid.load();
    } catch {}
  }

  function playRouteTransitionVideo({ restart = false } = {}) {
    const vid = ensureRouteTransitionMedia();
    if (!vid) return;
    prewarmRouteTransitionVideo();
    if (isReducedMotion()) {
      try {
        vid.pause();
      } catch {}
      return;
    }
    vid.muted = true;
    vid.playsInline = true;
    if (restart && vid.paused && vid.readyState >= 1) {
      try {
        vid.currentTime = 0;
      } catch {}
    }
    try {
      const p = vid.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    } catch {}
  }

  function pauseRouteTransitionVideo() {
    const vid = q("#chatdog-route-transition .chatdog-route-transition__video");
    if (!vid) return;
    try {
      vid.pause();
    } catch {}
  }

  function ensureAdminFontsLoaded() {
    if (document.getElementById("chatdog-admin-fonts")) return;
    const link = document.createElement("link");
    link.id = "chatdog-admin-fonts";
    link.rel = "stylesheet";
    link.href = ADMIN_FONT_HREF;
    document.head.append(link);
  }

  function transformAdminCssForShadow(cssText) {
    const scoped = String(cssText || "")
      .replace(/:root:not\(\[data-theme="dark"\]\)/g, '.admin-shadow-html:not([data-theme="dark"])')
      .replace(/:root\b/g, ".admin-shadow-html")
      .replace(/\bhtml\[data-theme=/g, ".admin-shadow-html[data-theme=")
      .replace(/\bhtml\[data-admin-route-transition/g, ".admin-shadow-html[data-admin-route-transition")
      .replace(/\bhtml\s*,\s*body\b/g, ".admin-shadow-html,.admin-shadow-body")
      .replace(/\bbody\[data-rgb/g, ".admin-shadow-body[data-rgb")
      .replace(/(^|[}\s;])body(?=\s*\{)/gm, "$1.admin-shadow-body");
    return (
      ":host{all:initial;display:block;width:100%;min-height:100%;box-sizing:border-box;}\n" +
      ".admin-shadow-html{min-height:100vh;min-height:100dvh;background:var(--bg);color:var(--text);font:15px/1.55 var(--font-sans);}\n" +
      ".admin-shadow-body{min-height:100vh;min-height:100dvh;position:relative;display:flow-root;}\n" +
      ".admin-shadow-html .ambient-backdrop{position:fixed;inset:0;}\n" +
      scoped
    );
  }

  function destroyAdminOverlay() {
    if (adminPrewarmTimer) {
      clearTimeout(adminPrewarmTimer);
      adminPrewarmTimer = 0;
    }
    if (adminOverlayController) {
      try {
        adminOverlayController.destroy();
      } catch {}
      adminOverlayController = null;
    }
    if (adminOverlayHost) {
      adminOverlayHost.remove();
      adminOverlayHost = null;
    }
    adminMountPromise = null;
    document.documentElement.classList.remove("chatdog-admin-open");
    if (!document.documentElement.dataset.chatdogRouteTransition) {
      pauseRouteTransitionVideo();
    }
  }

  function ensureAdminOverlayMounted(adminHref) {
    if (adminOverlayHost && adminOverlayController) {
      return Promise.resolve({ host: adminOverlayHost, controller: adminOverlayController });
    }
    if (adminMountPromise) return adminMountPromise;

    adminMountPromise = (async () => {
      if (typeof Element.prototype.attachShadow !== "function" || typeof createChatdogAdminConsole !== "function") {
        throw new Error("admin_spa_unsupported");
      }
      ensureAdminFontsLoaded();
      const fragmentUrl = `${adminHref}${adminHref.includes("?") ? "&" : "?"}fragment=1`;
      const response = await fetch(fragmentUrl, {
        credentials: "same-origin",
        headers: { Accept: "text/html" }
      });
      const contentType = (response.headers.get("content-type") || "").toLowerCase();
      if (!response.ok || response.redirected || !contentType.includes("text/html")) {
        throw new Error("admin_fetch_failed");
      }
      const html = await response.text();
      if (!currentUser || currentUser.role !== "admin") {
        throw new Error("admin_session_changed");
      }
      const parsedDoc = new DOMParser().parseFromString(html, "text/html");
      if (!parsedDoc.querySelector("main.shell") || !parsedDoc.querySelector("#users")) {
        throw new Error("admin_markup_invalid");
      }

      const host = document.createElement("div");
      host.id = "chatdog-admin-host";
      host.className = "chatdog-admin-host";
      host.hidden = true;
      host.setAttribute("aria-label", "ChatDOG 管理後台");

      const shadow = host.attachShadow({ mode: "open" });
      const styleTexts = Array.from(parsedDoc.head.querySelectorAll("style"))
        .map(s => s.textContent || "")
        .join("\n");
      const shadowStyle = document.createElement("style");
      shadowStyle.textContent = transformAdminCssForShadow(styleTexts);

      const shadowHtml = document.createElement("div");
      shadowHtml.className = "admin-shadow-html";
      const shadowBody = document.createElement("div");
      shadowBody.className = "admin-shadow-body";
      shadowBody.setAttribute("data-rgb", "flow");

      for (const node of Array.from(parsedDoc.body.children)) {
        if (node.tagName === "SCRIPT" || node.id === "admin-route-transition") continue;
        shadowBody.append(document.importNode(node, true));
      }
      shadowHtml.append(shadowBody);
      shadow.append(shadowStyle, shadowHtml);

      const routeCurtain = q("#chatdog-route-transition");
      if (routeCurtain && routeCurtain.parentNode === document.body) {
        document.body.insertBefore(host, routeCurtain);
      } else {
        document.body.append(host);
      }

      const controller = createChatdogAdminConsole({
        root: shadow,
        htmlEl: shadowHtml,
        bodyEl: shadowBody,
        isEmbedded: true,
        initiallyActive: false,
        onReturn: ({ signedOut } = {}) => {
          closeAdminOverlay({ signedOut: Boolean(signedOut) });
        },
        onThemeChange: nextPref => {
          applyThemePreference(nextPref, { persist: false });
        }
      });

      adminOverlayHost = host;
      adminOverlayController = controller;
      return { host, controller };
    })().catch(err => {
      adminMountPromise = null;
      throw err;
    });

    return adminMountPromise;
  }

  function shouldPrewarmHeavyMedia() {
    if (isReducedMotion()) return false;
    try {
      if (navigator.connection?.saveData) return false;
    } catch {}
    return true;
  }

  function scheduleAdminPrewarm(adminHref) {
    if (shouldPrewarmHeavyMedia()) {
      prewarmRouteTransitionVideo();
    }
    if (adminOverlayHost || adminMountPromise) return;
    if (adminPrewarmTimer) {
      clearTimeout(adminPrewarmTimer);
      adminPrewarmTimer = 0;
    }
    const run = () => {
      adminPrewarmTimer = 0;
      if (!currentUser || currentUser.role !== "admin" || adminOverlayHost || adminMountPromise) return;
      ensureAdminOverlayMounted(adminHref).catch(() => {});
    };
    adminPrewarmTimer = setTimeout(() => {
      if (typeof window.requestIdleCallback === "function") {
        window.requestIdleCallback(run, { timeout: 1400 });
      } else {
        run();
      }
    }, 650);
  }

  async function openAdminOverlay(adminHref, { fromPopstate = false } = {}) {
    if (adminTransitionBusy || document.documentElement.classList.contains("chatdog-admin-open")) return;
    if (!currentUser || currentUser.role !== "admin") return;
    adminTransitionBusy = true;

    const docEl = document.documentElement;
    const reduced = isReducedMotion();
    adminReturnHref = location.pathname.startsWith("/api/app") ? "/api/app/" : "/";
    adminSavedTitle = document.title || "ChatDOG — Good company for big ideas";

    stopAllVoice({ cancel: true });
    stopActiveTts();
    closeComposerPopovers();
    closeDrawer(false);

    docEl.style.setProperty("--orbit-offset", -(Date.now() % 1800) + "ms");
    try {
      docEl.toggleAttribute("data-studio-static", localStorage.getItem("chatdog_admin_rgb") === "static");
    } catch {}

    const curtainEl = q("#chatdog-route-transition");
    playRouteTransitionVideo({ restart: true });
    docEl.dataset.chatdogRouteTransition = "admin-entering";

    let mounted;
    try {
      const mountTask = ensureAdminOverlayMounted(adminHref);
      const [result] = await Promise.all([mountTask, waitForCurtainAnimation(curtainEl, 620)]);
      mounted = result;
    } catch {
      adminTransitionBusy = false;
      try {
        sessionStorage.setItem("chatdog-admin-transition", "1");
      } catch {}
      location.assign(adminHref);
      return;
    }

    const { host, controller } = mounted;
    if (controller.isLoaded()) {
      controller.refresh({ silent: true });
    } else {
      await Promise.race([controller.whenInitialLoadDone().catch(() => {}), delayMs(reduced ? 300 : 900)]);
    }

    host.hidden = false;
    host.scrollTop = 0;
    docEl.classList.add("chatdog-admin-open");
    syncSciFiBackdrop();
    controller.setActive(true);
    document.title = "ChatDOG 管理後台 // Studio Command Console";

    if (!fromPopstate) {
      try {
        const targetPath = new URL(adminHref, location.origin).pathname;
        if (location.pathname !== targetPath) {
          history.pushState({ chatdogAdminOverlay: true }, "", targetPath);
        }
      } catch {}
    }

    await delayMs(reduced ? 0 : ADMIN_ENTER_VIDEO_HOLD_MS);
    docEl.dataset.chatdogRouteTransition = "admin-entered-reveal";
    controller.revealStudio();

    await waitForCurtainAnimation(curtainEl, 640);
    if (docEl.dataset.chatdogRouteTransition === "admin-entered-reveal") {
      delete docEl.dataset.chatdogRouteTransition;
    }
    pauseRouteTransitionVideo();
    adminTransitionBusy = false;
  }

  async function closeAdminOverlay({ fromPopstate = false, signedOut = false } = {}) {
    if (adminTransitionBusy || !document.documentElement.classList.contains("chatdog-admin-open")) return;
    adminTransitionBusy = true;

    const docEl = document.documentElement;
    const reduced = isReducedMotion();
    const curtainEl = q("#chatdog-route-transition");
    docEl.style.setProperty("--orbit-offset", -(Date.now() % 1800) + "ms");
    try {
      docEl.toggleAttribute("data-studio-static", localStorage.getItem("chatdog_admin_rgb") === "static");
    } catch {}

    playRouteTransitionVideo({ restart: false });
    docEl.dataset.chatdogRouteTransition = "admin-exiting";

    await waitForCurtainAnimation(curtainEl, 620);

    if (adminOverlayController) {
      adminOverlayController.setActive(false);
    }
    if (adminOverlayHost) {
      adminOverlayHost.hidden = true;
    }
    docEl.classList.remove("chatdog-admin-open");
    document.title = adminSavedTitle || "ChatDOG — Good company for big ideas";

    try {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === "auto" || savedTheme === "dark" || savedTheme === "light") {
        applyThemePreference(savedTheme, { persist: false });
      }
    } catch {}

    if (!fromPopstate) {
      try {
        if (location.pathname !== adminReturnHref) {
          history.pushState({ chatdogWorkspace: true }, "", adminReturnHref);
        }
      } catch {}
    }

    if (signedOut) {
      destroyAdminOverlay();
      currentUser = null;
      stopAllVoice({ cancel: true });
      closeComposerPopovers();
      if (activeSend) {
        activeSend.controller.abort();
        activeSend = null;
        isSending = false;
      }
      if (securityDialog.open) securityDialog.close();
      if (resetDialog.open) resetDialog.close();
      if (settingsDialog.open) settingsDialog.close();
      forceCloseDeleteDialog();
      hideToast();
      resetSessionWorkspaceState();
      closeDrawer(false);
      openAuthOverlay("login", t("signedOutNotice"), { restoreFocus: false });
    } else {
      syncSciFiBackdrop();
    }

    await delayMs(reduced ? 0 : ADMIN_EXIT_VIDEO_HOLD_MS);
    docEl.dataset.chatdogRouteTransition = "admin-exited-reveal";

    await waitForCurtainAnimation(curtainEl, 640);
    if (docEl.dataset.chatdogRouteTransition === "admin-exited-reveal") {
      delete docEl.dataset.chatdogRouteTransition;
    }
    pauseRouteTransitionVideo();
    adminTransitionBusy = false;
  }

  window.addEventListener("popstate", () => {
    const onAdminPath =
      location.pathname === "/admin" || location.pathname === "/admin/" || location.pathname === "/api/admin";
    const isOpen = document.documentElement.classList.contains("chatdog-admin-open");
    if (!onAdminPath && isOpen) {
      closeAdminOverlay({ fromPopstate: true });
    } else if (onAdminPath && !isOpen && currentUser && currentUser.role === "admin") {
      openAdminOverlay(location.pathname, { fromPopstate: true });
    }
  });

  // Reveal the workspace after a standalone admin-return curtain has showcased the transition video.
  if (document.documentElement.dataset.chatdogRouteTransition === "admin-return") {
    playRouteTransitionVideo({ restart: false });
    const returnHold = isReducedMotion() ? 0 : ADMIN_EXIT_VIDEO_HOLD_MS;
    setTimeout(() => {
      if (document.documentElement.dataset.chatdogRouteTransition !== "admin-return") return;
      document.documentElement.dataset.chatdogRouteTransition = "admin-return-ready";
      setTimeout(() => {
        if (document.documentElement.dataset.chatdogRouteTransition === "admin-return-ready") {
          delete document.documentElement.dataset.chatdogRouteTransition;
        }
        pauseRouteTransitionVideo();
      }, isReducedMotion() ? 0 : 450);
    }, returnHold);
  }

  window.addEventListener("pageshow", event => {
    if (event.persisted) {
      delete document.documentElement.dataset.chatdogRouteTransition;
      pauseRouteTransitionVideo();
    }
  });

  function updateAdminFieldVisibility() {
    if (!adminCodeRow) return;
    const isHayden = (usernameInput?.value || "").trim().toLowerCase() === "hayden";
    adminCodeRow.hidden = !(isHayden || forceShowAdminField);
  }

  function updateAuthModalCopy() {
    const creating = authMode === "create";
    loginTab?.setAttribute("aria-selected", String(!creating));
    createTab?.setAttribute("aria-selected", String(creating));
    if (loginTab) loginTab.textContent = t("signIn");
    if (createTab) createTab.textContent = t("createAccount");
    if (authTitle) authTitle.textContent = creating ? t("createTitle") : t("signInTitle");
    if (authIntro) authIntro.textContent = creating ? t("createIntro") : t("signInIntro");
    if (authSubmit && !authSubmit.disabled) {
      authSubmit.textContent = creating ? t("createAccount") : t("signIn");
    }
    if (closeAuthBtn) closeAuthBtn.setAttribute("aria-label", t("closeSignIn"));
    q(".account-side a[href='#top']", overlay)?.setAttribute("aria-label", t("homeAriaLabel"));
    q(".account-tabs", overlay)?.setAttribute("aria-label", t("authTabsAriaLabel"));
    const sideHeading = q(".account-side h2", overlay);
    if (sideHeading) {
      const em = document.createElement("em");
      em.textContent = t("sideHeadlineEm");
      sideHeading.replaceChildren(
        document.createTextNode(t("sideHeadlineBefore")),
        document.createElement("br"),
        em
      );
    }
    const tagEl = q(".account-tag", overlay);
    if (tagEl) tagEl.textContent = t("accountTag");
    const sideBadge = q("#account-side-badge") || q(".account-side small", overlay);
    if (sideBadge) sideBadge.textContent = t("sideBadge");
    const sideP = q(".account-side p", overlay);
    if (sideP) sideP.textContent = t("sideSubtitle");
    const noteEl = q("#account-note") || q(".account-note", overlay);
    if (noteEl) noteEl.textContent = t("accountNote");

    const userLabel = q('label[for="admin-username"]', overlay);
    if (userLabel) userLabel.textContent = t("username");
    if (usernameInput) usernameInput.placeholder = t("usernamePlaceholder");

    const passLabel = q('label[for="admin-password"]', overlay);
    if (passLabel && passHint) {
      passLabel.textContent = t("password") + " ";
      passHint.textContent = creating ? t("passwordHint") : "";
      passLabel.append(passHint);
    }
    if (passwordInput) {
      passwordInput.autocomplete = creating ? "new-password" : "current-password";
      passwordInput.placeholder = creating ? t("passwordPlaceholderCreate") : t("passwordPlaceholderLogin");
      if (creating) passwordInput.minLength = 8;
      else passwordInput.removeAttribute("minlength");
    }

    const confirmLabel = q('label[for="admin-confirm"]', overlay);
    if (confirmLabel) confirmLabel.textContent = t("confirmPassword");
    if (confirmRow) confirmRow.hidden = !creating;
    if (confirmInput) {
      confirmInput.required = creating;
      confirmInput.minLength = 8;
      confirmInput.placeholder = t("confirmPasswordPlaceholder");
    }

    if (adminCodeLabel) adminCodeLabel.textContent = t("adminCodeLabel");
    if (adminCodeInput) adminCodeInput.placeholder = t("adminCodePlaceholder");

    qa(".account-show", overlay).forEach(btn => {
      const target = document.getElementById(btn.dataset.show || "");
      const visible = target?.type === "text";
      btn.textContent = visible ? t("hide") : t("show");
    });

    if (forgotBtn) {
      forgotBtn.textContent = t("forgot");
      forgotBtn.hidden = creating;
    }
    if (forgotHelp) {
      forgotHelp.textContent = t("forgotHelp");
      if (creating) forgotHelp.hidden = true;
    }
    updateAdminFieldVisibility();
    syncActiveTurnstileWidgets();
  }

  function updateWorkspaceCopy() {
    const isTask = chatMode === "task";
    workspace.dataset.mode = chatMode;
    if (!workspace.hidden) {
      document.documentElement.dataset.workspaceMode = chatMode;
    }
    workspace.lang = currentLanguage;

    const setText = (selector, text) => {
      const el = q(selector);
      if (el) el.textContent = text;
    };

    const chatModeBtn = q('[data-chat-mode="chat"]', workspace);
    const taskModeBtn = q('[data-chat-mode="task"]', workspace);
    if (chatModeBtn) {
      const b = q("b", chatModeBtn);
      const small = q("small", chatModeBtn);
      if (b) b.textContent = t("chatModeName");
      if (small) small.textContent = t("chatModeDesc");
    }
    if (taskModeBtn) {
      const b = q("b", taskModeBtn);
      const small = q("small", taskModeBtn);
      if (b) b.textContent = t("taskModeName");
      if (small) small.textContent = t("taskModeDesc");
    }

    qa("[data-chat-mode]", workspace).forEach(btn => {
      const active = btn.dataset.chatMode === chatMode;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
      btn.disabled = false;
    });

    setText("#account-mode-title", isTask ? t("taskModeName") : t("chatModeName"));
    setText("#account-new-chat-label", isTask ? t("newTask") : t("newChat"));
    setText("#account-side-label", isTask ? t("recentTasks") : t("recentChats"));
    setText("#account-home-mode", isTask ? t("homeModeTask") : t("homeModeChat"));
    setText("#account-greeting-prefix", isTask ? t("greetingTask") : t("greetingChat"));
    setText("#account-home-subtitle", isTask ? t("subtitleTask") : t("subtitleChat"));
    setText("#account-composer-mode", isTask ? t("taskModeName") : t("chatModeName"));
    setText("#account-composer-hint", imageGenMode ? t("composerHintImage") : isTask ? t("composerHintTask") : t("composerHintChat"));
    setText("#account-cloud-badge-text", t("cloudBadge"));
    setText("#account-sidebar-footer-note", t("idleStatus"));
    setText("#account-workspace-note", t("workspaceNote"));

    // Legacy static HTML badge fallback
    const legacyBadge = q(".account-local-badge", workspace);
    if (legacyBadge && !q("#account-cloud-badge-text", legacyBadge)) {
      legacyBadge.replaceChildren(document.createElement("i"), document.createTextNode(t("cloudBadge")));
    }
    const legacyFooterNote = q(".account-sidebar-bottom > p", workspace);
    if (legacyFooterNote) legacyFooterNote.textContent = t("idleStatus");
    const legacyWsNote = q(".account-workspace-note", workspace);
    if (legacyWsNote) legacyWsNote.textContent = t("workspaceNote");

    if (searchInput) {
      const sp = isTask ? t("searchTasks") : t("searchChats");
      searchInput.placeholder = sp;
      searchInput.setAttribute("aria-label", sp);
    }
    if (promptInput) {
      promptInput.placeholder = imageGenMode ? t("promptImage") : isTask ? t("promptTask") : t("promptChat");
    }
    workspace.setAttribute("aria-label", t("wsAriaLabel"));
    q(".account-mode-nav", workspace)?.setAttribute("aria-label", t("navAriaLabel"));
    sideToggle?.setAttribute("aria-label", t("sidebarCloseAria"));
    topToggle?.setAttribute("aria-label", t("sidebarOpenAria"));
    q('label[for="account-prompt"]', workspace)?.setAttribute("aria-label", t("promptLabelAria"));
    if (securityBtn) securityBtn.textContent = t("security");
    if (signoutBtn) signoutBtn.textContent = t("signOut");
    const adminLink = q("#chatdog-admin-link");
    if (adminLink) adminLink.textContent = t("adminPortal");
    if (currentUser) {
      setText("#account-role-label", currentUser.role === "admin" ? t("roleAdmin") : t("roleMember"));
    }
    if (chatStatus) {
      if (isSending && activeSend && !activeSend.saving) {
        chatStatus.textContent = activeSend.mode === "task" ? t("waitingTask") : t("waitingChat");
      } else {
        chatStatus.textContent = t("idleStatus");
      }
    }

    // Security dialog labels
    secTitle.textContent = t("pwTitle");
    secCurrent.caption.textContent = t("pwOld");
    secNew.caption.textContent = t("pwNext");
    secConfirm.caption.textContent = t("pwConfirm");
    secCancel.textContent = t("pwCancel");
    secSave.textContent = t("pwSave");

    // Forgot / Reset password dialog labels
    resetTitle.textContent = t("resetTitle");
    resetDesc.textContent = t("resetDesc");
    resetTabReq.textContent = t("resetTabRequest");
    resetTabRedeem.textContent = t("resetTabRedeem");
    resetReqUserCaption.textContent = t("username");
    resetReqUserInput.placeholder = t("usernamePlaceholder");
    resetNoteCaption.textContent = t("resetNoteLabel");
    resetNoteInput.placeholder = t("resetNotePlaceholder");
    resetReqClose.textContent = t("resetClose");
    if (!resetReqSubmit.disabled) resetReqSubmit.textContent = t("resetSubmitReq");
    resetRedeemUserCaption.textContent = t("username");
    resetRedeemUserInput.placeholder = t("usernamePlaceholder");
    resetCodeCaption.textContent = t("resetCodeLabel");
    resetCodeInput.placeholder = t("resetCodePlaceholder");
    resetNewPw.caption.textContent = t("pwNext");
    resetConfirmPw.caption.textContent = t("pwConfirm");
    resetRedeemClose.textContent = t("resetClose");
    if (!resetRedeemSubmit.disabled) resetRedeemSubmit.textContent = t("resetApplyBtn");

    // Delete confirmation dialog labels
    deleteTag.textContent = t("deleteTag");
    deleteTitle.textContent = t("deleteTitle");
    deleteDesc.textContent = t("deleteDesc");
    deleteCloseBtn.setAttribute("aria-label", t("pwCancel"));
    deleteCancelBtn.textContent = t("pwCancel");
    deleteConfirmBtn.textContent = isDeleteSubmitting ? t("deletingBtn") : t("deleteConfirmBtn");
    if (pendingDeleteItem) {
      deleteModePill.textContent = pendingDeleteItem.mode === "task" ? t("taskModeName") : t("chatModeName");
      const dateStr = formatDate(pendingDeleteItem.updatedAt);
      const countText = formatDeleteMessageCount(pendingDeleteItem.msgCount);
      deleteMeta.textContent = dateStr ? `${countText} · ${dateStr}` : countText;
    }

    // Thinking effort selector & composer controls copy
    if (effortBar) effortBar.setAttribute("aria-label", t("effortAria"));
    if (effortLabelEl) effortLabelEl.textContent = t("effortLabel");
    if (effortTrigger) effortTrigger.setAttribute("aria-label", t("effortAria"));
    if (attachBtn) {
      attachBtn.setAttribute("aria-label", t("attachAria"));
      attachBtn.title = t("attachAria");
    }
    if (attachmentsBar) attachmentsBar.setAttribute("aria-label", t("attachmentsAria"));
    setText("#account-add-photo-label", t("addPhoto"));
    setText("#account-add-photo-desc", t("addPhotoDesc"));
    setText("#account-add-file-label", t("addFile"));
    setText("#account-add-file-desc", t("addFileDesc"));
    setText("#account-attach-limit-note", t("attachLimitNote"));
    if (dropHint) dropHint.textContent = t("dropHint");
    if (voiceCancelBtn) voiceCancelBtn.textContent = t("voiceCancel");
    if (voiceBtn) {
      voiceBtn.setAttribute("aria-label", t("voiceBtnAria"));
      voiceBtn.title = t("voiceBtnAria");
    }
    if (aiVoiceBtn) {
      aiVoiceBtn.setAttribute("aria-label", t("aiVoiceBtnAria"));
      aiVoiceBtn.title = t("aiVoiceBtnAria");
    }

    const effortCopyMap = {
      low: { model: t("effortLowModel"), label: t("effortLow"), sub: t("effortLowSub"), tip: t("effortLowTip") },
      medium: { model: t("effortMediumModel"), label: t("effortMedium"), sub: t("effortMediumSub"), tip: t("effortMediumTip") },
      high: { model: t("effortHighModel"), label: t("effortHigh"), sub: t("effortHighSub"), tip: t("effortHighTip") },
      image: { model: t("effortImageModel"), label: t("effortImage"), sub: t("effortImageSub"), tip: t("effortImageTip") }
    };
    const isTaskLocked = chatMode === "task";
    const effectiveEffort = isTaskLocked ? "high" : imageGenMode ? "image" : getEffectiveEffort(chatMode);
    const activeEffortCopy = effortCopyMap[effectiveEffort] || effortCopyMap.low;
    if (effortTriggerText) {
      effortTriggerText.textContent = `${activeEffortCopy.model} · ${activeEffortCopy.label}`;
    }
    if (effortTrigger) {
      effortTrigger.classList.toggle("is-locked", isTaskLocked);
      if (isTaskLocked) {
        effortTrigger.disabled = true;
        effortTrigger.tabIndex = -1;
        effortTrigger.removeAttribute("aria-haspopup");
        effortTrigger.removeAttribute("aria-expanded");
        effortTrigger.setAttribute("aria-label", t("effortTaskLocked"));
        effortTrigger.title = t("effortTaskLocked");
        if (effortBar) effortBar.hidden = true;
      } else {
        effortTrigger.disabled = isSending;
        effortTrigger.tabIndex = 0;
        effortTrigger.setAttribute("aria-haspopup", "menu");
        effortTrigger.setAttribute("aria-expanded", String(Boolean(effortBar && !effortBar.hidden)));
        effortTrigger.setAttribute("aria-label", t("effortAria"));
        effortTrigger.title = activeEffortCopy.tip;
      }
    }
    effortButtons.forEach(btn => {
      const level = btn.dataset.effort;
      const copy = effortCopyMap[level];
      if (!copy) return;
      const nameEl = q(".account-effort-name", btn);
      const subEl = q(".account-effort-sub", btn);
      if (nameEl) nameEl.textContent = copy.label;
      else btn.textContent = copy.label;
      if (subEl) subEl.textContent = copy.sub;
      btn.title = copy.tip;
      const active = level === effectiveEffort;
      btn.setAttribute("aria-checked", String(active));
      btn.tabIndex = active ? 0 : -1;
    });
    updateVoiceUi();
    updateSendButtonState();
    renderPendingAttachments();

    // v2.1 Topbar Export / Settings, Command Palette, Web Search pill & Quick Settings Dialog copy
    if (cmdTriggerBtn) {
      cmdTriggerBtn.setAttribute("aria-label", t("cmdBtnAria"));
      cmdTriggerBtn.title = t("cmdBtnAria");
    }
    if (scrollBottomBtn) {
      scrollBottomBtn.setAttribute("aria-label", t("scrollBottomAria"));
      scrollBottomBtn.title = t("scrollBottomAria");
    }
    if (scrollBottomNewLabel) {
      scrollBottomNewLabel.textContent = t("scrollBottomNew");
    }
    cmdDialog.setAttribute("aria-label", t("cmdBtnAria"));
    cmdInput.placeholder = t("cmdPlaceholder");
    cmdInput.setAttribute("aria-label", t("cmdPlaceholder"));
    cmdFooter.textContent = t("cmdHintNav");
    if (shareBtn) {
      shareBtn.setAttribute("aria-label", t("shareConv"));
      shareBtn.title = t("shareConv");
    }
    if (settingsBtn) {
      settingsBtn.setAttribute("aria-label", t("settingsBtn"));
      settingsBtn.title = t("settingsBtn");
    }
    if (webSearchLabelEl) webSearchLabelEl.textContent = t("webSearchLabel");
    setWebSearchEnabled(webSearchEnabled, { persist: false });
    if (imageGenLabelEl) imageGenLabelEl.textContent = t("imageGenLabel");
    setImageGenMode(imageGenMode, { persist: false });

    settingsTitle.textContent = t("settingsTitle");
    settingsDesc.textContent = t("settingsDesc");
    settingsCloseX.setAttribute("aria-label", t("settingsClose"));
    settingsLangGroup.label.textContent = t("settingsLangLabel");
    settingsThemeGroup.label.textContent = t("settingsThemeLabel");
    const themeCopyMap = {
      auto: t("settingsThemeAuto"),
      dark: t("settingsThemeDark"),
      light: t("settingsThemeLight")
    };
    settingsThemeGroup.buttons.forEach(btn => {
      btn.textContent = themeCopyMap[btn.dataset.val] || btn.dataset.val;
    });
    settingsBgGroup.label.textContent = t("settingsBgLabel");
    const bgCopyMap = {
      ultra: t("settingsBgUltra"),
      balanced: t("settingsBgBalanced"),
      minimal: t("settingsBgMinimal")
    };
    settingsBgGroup.buttons.forEach(btn => {
      btn.textContent = bgCopyMap[btn.dataset.val] || btn.dataset.val;
    });
    settingsAutoTtsGroup.label.textContent = t("settingsAutoTts");
    settingsAutoTtsGroup.buttons[0].textContent = t("autoTtsOff");
    settingsAutoTtsGroup.buttons[1].textContent = t("autoTtsOn");
    settingsFpsHudGroup.label.textContent = t("settingsFpsHud");
    settingsFpsHudGroup.buttons[0].textContent = t("autoTtsOff");
    settingsFpsHudGroup.buttons[1].textContent = t("autoTtsOn");
    settingsCustomLabel.textContent = t("settingsCustomLabel");
    settingsCustomInput.placeholder = t("settingsCustomPlaceholder");
    settingsCustomHint.textContent = t("settingsCustomHint");
    settingsDoneBtn.textContent = t("settingsClose");
    updateSettingsCustomCount();
    syncSettingsDialogState();
  }

  function getEffectiveEffort(mode = chatMode) {
    return mode === "task" ? "high" : thinkingEffort;
  }

  function setThinkingEffort(nextEffort, { focusButton = false, closeMenu = false } = {}) {
    if (chatMode === "task" || !MODEL_MENU_LEVELS.includes(nextEffort) || isSending) return;
    if (nextEffort === "image") {
      setImageGenMode(true, { persist: true, focusButton, closeMenu });
      return;
    }
    if (imageGenMode) {
      imageGenMode = false;
      try {
        localStorage.setItem(IMAGE_GEN_STORAGE_KEY, "0");
      } catch {}
    }
    thinkingEffort = nextEffort;
    try {
      localStorage.setItem(EFFORT_STORAGE_KEY, thinkingEffort);
    } catch {}
    if (imageGenBtn) {
      imageGenBtn.setAttribute("aria-pressed", "false");
      imageGenBtn.title = t("imageGenOffTip");
      imageGenBtn.setAttribute("aria-label", `${t("imageGenLabel")} — ${t("imageGenOffTip")}`);
    }
    const labelKeyMap = {
      low: ["effortLowModel", "effortLow", "effortLowTip"],
      medium: ["effortMediumModel", "effortMedium", "effortMediumTip"],
      high: ["effortHighModel", "effortHigh", "effortHighTip"]
    };
    const [modelKey, lblKey, tipKey] = labelKeyMap[thinkingEffort] || labelKeyMap.low;
    if (effortTriggerText) {
      effortTriggerText.textContent = `${t(modelKey)} · ${t(lblKey)}`;
    }
    if (effortTrigger) {
      effortTrigger.title = t(tipKey);
    }
    effortButtons.forEach(btn => {
      const active = btn.dataset.effort === thinkingEffort;
      btn.setAttribute("aria-checked", String(active));
      btn.tabIndex = active ? 0 : -1;
      if (active && focusButton) btn.focus({ preventScroll: true });
    });
    syncComposerImagePromptUi();
    if (closeMenu) {
      closeComposerPopovers({ focusTrigger: "effort" });
    }
  }

  // =========================================================================
  // 9b. Composer Popovers, Photo/File Attachments & Voice Transcription
  // =========================================================================
  function closeComposerPopovers({ focusTrigger = null } = {}) {
    if (attachMenu && !attachMenu.hidden) {
      attachMenu.hidden = true;
      attachBtn?.setAttribute("aria-expanded", "false");
    }
    if (effortBar && !effortBar.hidden) {
      effortBar.hidden = true;
      effortTrigger?.setAttribute("aria-expanded", "false");
    }
    if (focusTrigger === "attach") attachBtn?.focus({ preventScroll: true });
    if (focusTrigger === "effort") effortTrigger?.focus({ preventScroll: true });
  }

  function toggleAttachMenu() {
    if (!attachMenu || isSending) return;
    const willOpen = attachMenu.hidden;
    closeComposerPopovers();
    if (willOpen) {
      attachMenu.hidden = false;
      attachBtn?.setAttribute("aria-expanded", "true");
      (addPhotoBtn || addFileBtn)?.focus({ preventScroll: true });
    }
  }

  function toggleEffortMenu() {
    if (chatMode === "task" || !effortBar || isSending) return;
    const willOpen = effortBar.hidden;
    closeComposerPopovers();
    if (willOpen) {
      effortBar.hidden = false;
      effortTrigger?.setAttribute("aria-expanded", "true");
      const activeKey = imageGenMode ? "image" : thinkingEffort;
      const activeBtn = effortButtons.find(b => b.dataset.effort === activeKey) || effortButtons[0];
      activeBtn?.focus({ preventScroll: true });
    }
  }

  function formatFileSize(bytes) {
    const num = Number(bytes) || 0;
    if (num < 1024) return `${num} B`;
    if (num < 1024 * 1024) return `${Math.max(1, Math.round(num / 1024))} KB`;
    return `${(num / (1024 * 1024)).toFixed(1)} MB`;
  }

  function getFileExtension(name) {
    const clean = String(name || "").trim();
    const dot = clean.lastIndexOf(".");
    return dot > 0 && dot < clean.length - 1 ? clean.slice(dot + 1).toLowerCase() : "";
  }

  function getFileBadge(name, mimeType) {
    const ext = getFileExtension(name);
    if (ext && ext.length <= 5) return ext.toUpperCase();
    const m = String(mimeType || "").toLowerCase();
    if (m.includes("pdf")) return "PDF";
    if (m.startsWith("audio/")) return "AUDIO";
    if (m.startsWith("text/")) return "TXT";
    return "FILE";
  }

  function readBlobAsDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("read_failed"));
      reader.readAsDataURL(blob);
    });
  }

  function extractBase64FromDataUrl(dataUrl) {
    const idx = String(dataUrl || "").indexOf(",");
    return idx >= 0 ? dataUrl.slice(idx + 1) : "";
  }

  function estimateBase64Bytes(b64) {
    const len = String(b64 || "").length;
    if (!len) return 0;
    const pad = b64.endsWith("==") ? 2 : b64.endsWith("=") ? 1 : 0;
    return Math.max(0, Math.floor((len * 3) / 4) - pad);
  }

  function loadImageFromBlob(blob) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("image_decode_failed"));
      };
      img.src = url;
    });
  }

  function renderCanvasDataUrl(img, maxEdge, quality) {
    const w = img.naturalWidth || img.width || 1;
    const h = img.naturalHeight || img.height || 1;
    const scale = Math.min(1, maxEdge / Math.max(w, h));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) return "";
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", quality);
  }

  async function processImageAttachment(file) {
    const origMime = String(file.type || "").split(";")[0].trim().toLowerCase();
    const ext = getFileExtension(file.name);
    const inferredMime =
      origMime === "image/jpg"
        ? "image/jpeg"
        : origMime || ({ jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", heic: "image/heic", heif: "image/heif" }[ext] || "");
    const allowedRaster = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/heic", "image/heif"];
    if (!allowedRaster.includes(inferredMime)) {
      throw new Error(t("errUnsupportedFile"));
    }
    const safeMime = inferredMime;

    let finalMime = safeMime;
    let base64Data = "";
    let previewUrl = "";

    try {
      const img = await loadImageFromBlob(file);
      const maxDim = Math.max(img.naturalWidth || 0, img.naturalHeight || 0);
      if (file.size <= 250 * 1024 && maxDim <= 1280 && safeMime !== "image/heic" && safeMime !== "image/heif") {
        const rawDataUrl = await readBlobAsDataUrl(file);
        base64Data = extractBase64FromDataUrl(rawDataUrl);
        finalMime = safeMime;
      } else {
        const compressedUrl = renderCanvasDataUrl(img, 1280, 0.8);
        if (compressedUrl) {
          base64Data = extractBase64FromDataUrl(compressedUrl);
          finalMime = "image/jpeg";
        }
      }
      const thumbUrl = renderCanvasDataUrl(img, 320, 0.72);
      if (thumbUrl && thumbUrl.length <= 44000) {
        previewUrl = thumbUrl;
      } else {
        const smallerThumb = renderCanvasDataUrl(img, 200, 0.6);
        if (smallerThumb && smallerThumb.length <= 44000) previewUrl = smallerThumb;
      }
    } catch {
      const rawDataUrl = await readBlobAsDataUrl(file);
      base64Data = extractBase64FromDataUrl(rawDataUrl);
      if (rawDataUrl.length <= 44000 && /^data:image\/(?:jpeg|png|webp|gif);base64,/.test(rawDataUrl)) {
        previewUrl = rawDataUrl;
      }
    }

    const encodedBytes = estimateBase64Bytes(base64Data);
    if (!base64Data || encodedBytes <= 0) {
      throw new Error(t("errAttachmentRead"));
    }
    if (encodedBytes > MAX_ATTACHMENT_BYTES) {
      throw new Error(t("errAttachmentTooLarge"));
    }
    if (!previewUrl && ["image/jpeg", "image/png", "image/webp", "image/gif"].includes(finalMime)) {
      previewUrl = `data:${finalMime};base64,${base64Data}`;
    }

    return {
      id: crypto.randomUUID(),
      kind: "image",
      name: String(file.name || "photo.jpg").slice(0, 120),
      mimeType: finalMime,
      size: encodedBytes,
      data: base64Data,
      preview: previewUrl
    };
  }

  function isTextLikeFile(file) {
    const mime = String(file.type || "").split(";")[0].trim().toLowerCase();
    if (
      mime.startsWith("text/") ||
      mime === "image/svg+xml" ||
      mime === "application/json" ||
      mime === "application/xml" ||
      mime === "application/javascript" ||
      mime === "application/x-javascript" ||
      mime === "application/typescript"
    ) {
      return true;
    }
    return TEXT_FILE_EXTENSIONS.has(getFileExtension(file.name));
  }

  function normalizeClientAudioMime(file) {
    const mime = String(file.type || "").split(";")[0].trim().toLowerCase();
    if (mime.startsWith("audio/")) {
      let normalized = mime;
      if (mime === "audio/x-m4a" || mime === "audio/m4a") normalized = "audio/mp4";
      else if (mime === "audio/mp3") normalized = "audio/mpeg";
      else if (mime === "audio/x-wav" || mime === "audio/wave") normalized = "audio/wav";
      return ALLOWED_AUDIO_MIME_TYPES.has(normalized) ? normalized : "";
    }
    const ext = getFileExtension(file.name);
    const extMap = {
      mp3: "audio/mpeg",
      wav: "audio/wav",
      m4a: "audio/mp4",
      ogg: "audio/ogg",
      webm: "audio/webm",
      aac: "audio/aac",
      flac: "audio/flac"
    };
    return extMap[ext] || "";
  }

  async function processSingleAttachment(file) {
    if (!file) throw new Error(t("errAttachmentRead"));
    const mime = String(file.type || "").split(";")[0].trim().toLowerCase();
    const ext = getFileExtension(file.name);

    // 1. Plain text / code / markdown / CSV / JSON / SVG files (check before image/* so SVG stays text!)
    if (isTextLikeFile(file)) {
      if (file.size > MAX_ATTACHMENT_BYTES) {
        throw new Error(t("errAttachmentTooLarge"));
      }
      const rawText = await file.text();
      const trimmed = rawText.trim();
      if (!trimmed) {
        throw new Error(t("errAttachmentRead"));
      }
      const clipped =
        [...trimmed].length > MAX_TEXT_ATTACHMENT_CHARS
          ? [...trimmed].slice(0, MAX_TEXT_ATTACHMENT_CHARS).join("")
          : trimmed;
      return {
        id: crypto.randomUUID(),
        kind: "text",
        name: String(file.name || "file.txt").slice(0, 120),
        mimeType: mime || "text/plain",
        size: new TextEncoder().encode(clipped).byteLength,
        text: clipped
      };
    }

    // 2. Photos (including HEIC/HEIF)
    if (mime.startsWith("image/") || ["png", "jpg", "jpeg", "webp", "gif", "heic", "heif"].includes(ext)) {
      return processImageAttachment(file);
    }

    // 3. PDF or Audio files
    const isPdf = mime === "application/pdf" || ext === "pdf";
    const audioMime = !isPdf && (mime.startsWith("audio/") || ALLOWED_AUDIO_EXTENSIONS.has(ext)) ? normalizeClientAudioMime(file) : "";
    if (isPdf || audioMime) {
      if (file.size > MAX_ATTACHMENT_BYTES) {
        throw new Error(t("errAttachmentTooLarge"));
      }
      const dataUrl = await readBlobAsDataUrl(file);
      const b64 = extractBase64FromDataUrl(dataUrl);
      const bytes = estimateBase64Bytes(b64);
      if (!b64 || bytes <= 0) {
        throw new Error(t("errAttachmentRead"));
      }
      if (bytes > MAX_ATTACHMENT_BYTES) {
        throw new Error(t("errAttachmentTooLarge"));
      }
      return {
        id: crypto.randomUUID(),
        kind: isPdf ? "file" : "audio",
        name: String(file.name || (isPdf ? "document.pdf" : "audio.webm")).slice(0, 120),
        mimeType: isPdf ? "application/pdf" : audioMime,
        size: bytes,
        data: b64
      };
    }

    throw new Error(t("errUnsupportedFile"));
  }

  function getTotalAttachmentBytes(list) {
    return (list || []).reduce((sum, item) => sum + (Number(item?.size) || 0), 0);
  }

  function addAttachmentsFromFiles(fileList) {
    if (isSending || !fileList || !fileList.length) return Promise.resolve();
    const files = Array.from(fileList);
    const targetMode = chatMode;
    const startEpoch = attachEpoch;
    const startUser = currentUser;

    attachmentQueue = attachmentQueue
      .catch(() => {})
      .then(async () => {
        let lastError = "";
        for (const file of files) {
          if (!currentUser || currentUser !== startUser || attachEpoch !== startEpoch || isSending || chatMode !== targetMode) {
            break;
          }
          const targetList = targetMode === chatMode ? pendingAttachments : modeAttachments[targetMode];
          if (targetList.length >= MAX_ATTACHMENTS) {
            lastError = t("errTooManyAttachments");
            break;
          }
          try {
            const processed = await processSingleAttachment(file);
            if (!currentUser || currentUser !== startUser || attachEpoch !== startEpoch || isSending || chatMode !== targetMode) {
              break;
            }
            if (pendingAttachments.length >= MAX_ATTACHMENTS) {
              lastError = t("errTooManyAttachments");
              break;
            }
            if (getTotalAttachmentBytes(pendingAttachments) + processed.size > MAX_TOTAL_ATTACHMENT_BYTES) {
              lastError = t("errTotalAttachmentsTooLarge");
              continue;
            }
            pendingAttachments.push(processed);
          } catch (err) {
            lastError = err?.message || t("errAttachmentRead");
          }
        }

        if (currentUser && currentUser === startUser && attachEpoch === startEpoch && chatMode === targetMode && !isSending) {
          modeAttachments[targetMode] = pendingAttachments.slice();
          renderPendingAttachments();
          updateSendButtonState();
          if (chatStatus && lastError) {
            chatStatus.textContent = lastError;
          }
        }
      });
    return attachmentQueue;
  }

  function removePendingAttachment(id) {
    pendingAttachments = pendingAttachments.filter(item => item.id !== id);
    modeAttachments[chatMode] = pendingAttachments.slice();
    renderPendingAttachments();
    updateSendButtonState();
  }

  function clearPendingAttachments() {
    attachEpoch += 1;
    pendingAttachments = [];
    modeAttachments[chatMode] = [];
    renderPendingAttachments();
    updateSendButtonState();
  }

  function renderPendingAttachments() {
    if (!attachmentsBar) return;
    attachmentsBar.replaceChildren();
    if (!pendingAttachments.length) {
      attachmentsBar.hidden = true;
      return;
    }
    attachmentsBar.hidden = false;
    const frag = document.createDocumentFragment();
    for (const att of pendingAttachments) {
      const chip = document.createElement("div");
      chip.className = att.kind === "image" ? "account-att-chip account-att-chip--image" : "account-att-chip";
      chip.title = `${att.name} (${formatFileSize(att.size)})`;

      if (att.kind === "image" && att.preview) {
        const img = document.createElement("img");
        img.src = att.preview;
        img.alt = att.name;
        chip.append(img);
      } else {
        const badge = document.createElement("span");
        badge.className = "account-att-badge";
        badge.textContent = getFileBadge(att.name, att.mimeType);
        const info = document.createElement("span");
        info.className = "account-att-info";
        const nameEl = document.createElement("span");
        nameEl.className = "account-att-name";
        nameEl.textContent = att.name;
        const sizeEl = document.createElement("span");
        sizeEl.className = "account-att-size";
        sizeEl.textContent = formatFileSize(att.size);
        info.append(nameEl, sizeEl);
        chip.append(badge, info);
      }

      const rmBtn = document.createElement("button");
      rmBtn.type = "button";
      rmBtn.className = "account-att-remove";
      rmBtn.textContent = "×";
      rmBtn.setAttribute("aria-label", `${t("removeAttachmentAria")}: ${att.name}`);
      rmBtn.disabled = isSending;
      rmBtn.addEventListener("click", () => removePendingAttachment(att.id));
      chip.append(rmBtn);
      frag.append(chip);
    }
    attachmentsBar.append(frag);
  }

  function toStoredAttachmentMeta(list) {
    return (list || []).map(att => {
      const entry = {
        name: att.name,
        kind: att.kind,
        mimeType: att.mimeType,
        size: att.size
      };
      if (
        att.kind === "image" &&
        typeof att.preview === "string" &&
        att.preview.length <= 46000 &&
        /^data:image\/(?:jpeg|png|webp|gif);base64,/.test(att.preview)
      ) {
        entry.preview = att.preview;
      }
      return entry;
    });
  }

  function toApiAttachmentPayload(list) {
    return (list || []).map(att => {
      if (att.kind === "text") {
        return { kind: "text", name: att.name, mimeType: att.mimeType, text: att.text };
      }
      return { kind: att.kind, name: att.name, mimeType: att.mimeType, data: att.data };
    });
  }

  function getSpeechLangCode() {
    const map = { "zh-Hant": "zh-HK", "zh-Hans": "zh-CN", en: "en-US", ja: "ja-JP" };
    return map[currentLanguage] || "zh-HK";
  }

  function formatVoiceDuration(ms) {
    const sec = Math.max(0, Math.floor(ms / 1000));
    const m = Math.floor(sec / 60);
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  }

  function updateVoiceUi() {
    const active = isLiveDictating || isAiRecording || isTranscribing;
    if (voiceBanner) {
      voiceBanner.hidden = !active;
      voiceBanner.classList.toggle("is-transcribing", isTranscribing);
    }
    if (voiceText) {
      if (isTranscribing) voiceText.textContent = t("voiceTranscribing");
      else if (isAiRecording) voiceText.textContent = t("voiceRecording");
      else if (isLiveDictating) voiceText.textContent = t("voiceListening");
    }
    if (voiceTimer) {
      voiceTimer.textContent = isAiRecording && voiceStartedAt ? formatVoiceDuration(Date.now() - voiceStartedAt) : "";
    }
    if (voiceCancelBtn) {
      voiceCancelBtn.hidden = isTranscribing;
    }
    if (voiceBtn) {
      voiceBtn.setAttribute("aria-pressed", String(isLiveDictating));
      voiceBtn.disabled = isSending || isAiRecording || isTranscribing || isRequestingMic || isSettlingRecorder;
    }
    if (aiVoiceBtn) {
      aiVoiceBtn.setAttribute("aria-pressed", String(isAiRecording));
      aiVoiceBtn.classList.toggle("is-transcribing", isTranscribing);
      aiVoiceBtn.disabled = isSending || isLiveDictating || isTranscribing || isRequestingMic || isSettlingRecorder;
    }
  }

  function appendTranscribedText(text) {
    if (!promptInput) return;
    const clean = String(text || "").trim();
    if (!clean) return;
    const existing = promptInput.value.trim();
    const joiner = existing ? (/[\s\n]$/.test(promptInput.value) ? "" : " ") : "";
    promptInput.value = existing ? `${existing}${joiner}${clean}` : clean;
    modeDrafts[chatMode] = promptInput.value;
    resizePrompt();
    updateSendButtonState();
    if (!matchMedia("(pointer: coarse)").matches && !promptInput.disabled) {
      promptInput.focus({ preventScroll: true });
    }
  }

  function releaseMediaResources() {
    if (voiceTimerId) {
      clearInterval(voiceTimerId);
      voiceTimerId = null;
    }
    voiceStartedAt = 0;
    if (mediaStream) {
      mediaStream.getTracks().forEach(track => {
        try {
          track.stop();
        } catch {}
      });
      mediaStream = null;
    }
  }

  function clearSpeechStopTimer() {
    if (speechStopTimer) {
      clearTimeout(speechStopTimer);
      speechStopTimer = null;
    }
  }

  function stopAllVoice({ cancel = false } = {}) {
    if (cancel) {
      voiceSessionId += 1;
      voiceCanceled = true;
      isRequestingMic = false;
      clearSpeechStopTimer();
      speechStopping = false;
      if (transcribeController) {
        try {
          transcribeController.abort();
        } catch {}
        transcribeController = null;
      }
      isTranscribing = false;
    }

    if (speechRecognition) {
      const rec = speechRecognition;
      if (cancel) {
        speechRecognition = null;
        isLiveDictating = false;
        try {
          rec.abort();
        } catch {}
        if (promptInput) {
          promptInput.value = speechBaseText;
          modeDrafts[chatMode] = speechBaseText;
          resizePrompt();
        }
      } else {
        speechStopping = true;
        isLiveDictating = false;
        try {
          rec.stop();
        } catch {
          speechRecognition = null;
          speechStopping = false;
        }
        if (speechRecognition === rec) {
          clearSpeechStopTimer();
          speechStopTimer = setTimeout(() => {
            if (speechRecognition === rec) {
              speechRecognition = null;
              speechStopping = false;
              updateVoiceUi();
              updateSendButtonState();
            }
          }, 1200);
        }
      }
    }

    if (mediaRecorder) {
      const mr = mediaRecorder;
      isAiRecording = false;
      if (mr.state === "inactive") {
        mediaRecorder = null;
        isSettlingRecorder = false;
        releaseMediaResources();
      } else {
        isSettlingRecorder = true;
        try {
          mr.stop();
        } catch {
          mediaRecorder = null;
          isSettlingRecorder = false;
          releaseMediaResources();
        }
      }
    } else {
      isSettlingRecorder = false;
      releaseMediaResources();
    }

    updateVoiceUi();
    updateSendButtonState();
  }

  async function transcribeRecordedBlob(blob, mimeType, sessionId = voiceSessionId) {
    if (sessionId !== voiceSessionId || !currentUser || isSending) return;
    isTranscribing = true;
    const ctrl = new AbortController();
    transcribeController = ctrl;
    updateVoiceUi();
    updateSendButtonState();
    try {
      if (!blob || blob.size === 0) {
        if (sessionId === voiceSessionId && chatStatus) chatStatus.textContent = t("voiceEmpty");
        return;
      }
      if (blob.size > MAX_ATTACHMENT_BYTES) {
        if (sessionId === voiceSessionId && chatStatus) chatStatus.textContent = t("errAttachmentTooLarge");
        return;
      }
      const dataUrl = await readBlobAsDataUrl(blob);
      if (sessionId !== voiceSessionId || !currentUser || isSending) return;
      const b64 = extractBase64FromDataUrl(dataUrl);
      if (!b64) throw new Error(t("errTranscribeFailed"));
      const normalizedMime = String(mimeType || blob.type || "audio/webm").split(";")[0].trim().toLowerCase() || "audio/webm";
      const res = await apiRequest("/api/transcribe", {
        method: "POST",
        signal: ctrl.signal,
        body: JSON.stringify({
          mimeType: normalizedMime,
          data: b64,
          language: currentLanguage
        })
      });
      if (sessionId !== voiceSessionId || !currentUser || isSending) return;
      const transcript = String(res?.text || "").trim();
      if (transcript) {
        appendTranscribedText(transcript);
        if (chatStatus) chatStatus.textContent = t("voiceDone");
      } else if (chatStatus) {
        chatStatus.textContent = t("voiceEmpty");
      }
    } catch (error) {
      if (error?.name === "AbortError" || sessionId !== voiceSessionId) return;
      if (currentUser && chatStatus) chatStatus.textContent = error?.message || t("errTranscribeFailed");
    } finally {
      if (transcribeController === ctrl) transcribeController = null;
      if (sessionId === voiceSessionId) {
        isTranscribing = false;
        updateVoiceUi();
        updateSendButtonState();
      }
    }
  }

  async function startAiVoiceRecording() {
    if (isSending || isTranscribing || isAiRecording || isRequestingMic || isSettlingRecorder) return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      if (chatStatus) chatStatus.textContent = t("errVoiceUnsupported");
      return;
    }
    stopAllVoice({ cancel: true });
    const mySessionId = ++voiceSessionId;
    voiceCanceled = false;
    isRequestingMic = true;
    closeComposerPopovers();
    updateVoiceUi();
    updateSendButtonState();

    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      if (mySessionId === voiceSessionId) {
        isRequestingMic = false;
        updateVoiceUi();
        updateSendButtonState();
        if (chatStatus) chatStatus.textContent = t("errMicDenied");
      }
      return;
    } finally {
      if (mySessionId === voiceSessionId) {
        isRequestingMic = false;
      }
    }

    if (mySessionId !== voiceSessionId || voiceCanceled || !currentUser || isSending) {
      stream.getTracks().forEach(tr => {
        try {
          tr.stop();
        } catch {}
      });
      updateVoiceUi();
      updateSendButtonState();
      return;
    }

    const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus", "audio/ogg"];
    let chosenMime = "";
    if (typeof MediaRecorder.isTypeSupported === "function") {
      chosenMime = candidates.find(m => MediaRecorder.isTypeSupported(m)) || "";
    }

    let recorder;
    try {
      recorder = chosenMime ? new MediaRecorder(stream, { mimeType: chosenMime }) : new MediaRecorder(stream);
    } catch {
      stream.getTracks().forEach(tr => tr.stop());
      updateVoiceUi();
      updateSendButtonState();
      if (chatStatus) chatStatus.textContent = t("errVoiceUnsupported");
      return;
    }

    mediaStream = stream;
    mediaRecorder = recorder;
    mediaChunks = [];
    mediaMimeType = recorder.mimeType || chosenMime || "audio/webm";
    isAiRecording = true;
    isSettlingRecorder = false;
    voiceStartedAt = Date.now();
    updateVoiceUi();
    updateSendButtonState();

    voiceTimerId = setInterval(() => {
      if (!isAiRecording || mediaRecorder !== recorder) return;
      if (voiceTimer) voiceTimer.textContent = formatVoiceDuration(Date.now() - voiceStartedAt);
      if (Date.now() - voiceStartedAt >= MAX_VOICE_SECONDS * 1000) {
        stopAllVoice({ cancel: false });
      }
    }, 500);

    recorder.addEventListener("dataavailable", ev => {
      if (ev.data && ev.data.size > 0 && mySessionId === voiceSessionId) mediaChunks.push(ev.data);
    });
    recorder.addEventListener("stop", () => {
      const isCurrentRecorder = mediaRecorder === recorder;
      const wasCanceled = voiceCanceled || mySessionId !== voiceSessionId;
      const chunks = mediaChunks.slice();
      const recordedMime = mediaMimeType || "audio/webm";
      if (isCurrentRecorder) {
        mediaRecorder = null;
        mediaChunks = [];
        isAiRecording = false;
        isSettlingRecorder = false;
        releaseMediaResources();
      } else {
        stream.getTracks().forEach(tr => {
          try {
            tr.stop();
          } catch {}
        });
      }
      updateVoiceUi();
      if (!wasCanceled && chunks.length > 0 && currentUser && !isSending) {
        const blob = new Blob(chunks, { type: recordedMime });
        transcribeRecordedBlob(blob, recordedMime, mySessionId);
      } else {
        updateSendButtonState();
      }
    });
    recorder.addEventListener("error", () => {
      const isCurrentRecorder = mediaRecorder === recorder;
      if (isCurrentRecorder) {
        voiceCanceled = true;
        mediaRecorder = null;
        mediaChunks = [];
        isAiRecording = false;
        isSettlingRecorder = false;
        releaseMediaResources();
        if (chatStatus) chatStatus.textContent = t("errTranscribeFailed");
      }
      stream.getTracks().forEach(tr => {
        try {
          tr.stop();
        } catch {}
      });
      updateVoiceUi();
      updateSendButtonState();
    });

    recorder.start(250);
  }

  function toggleAiVoiceRecording() {
    if (isSending || isTranscribing || isRequestingMic || isSettlingRecorder) return;
    if (isAiRecording) {
      stopAllVoice({ cancel: false });
    } else {
      startAiVoiceRecording();
    }
  }

  function toggleLiveDictation() {
    if (isSending || isTranscribing || isRequestingMic || isSettlingRecorder) return;
    if (isLiveDictating) {
      stopAllVoice({ cancel: false });
      return;
    }
    if (isAiRecording) {
      stopAllVoice({ cancel: false });
      return;
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      // Seamless fallback to Gemini AI audio recording when Web Speech API is unavailable
      startAiVoiceRecording();
      return;
    }

    closeComposerPopovers();
    voiceCanceled = false;
    speechStopping = false;
    clearSpeechStopTimer();
    speechBaseText = promptInput ? promptInput.value : "";

    let rec;
    try {
      rec = new SpeechRec();
    } catch {
      startAiVoiceRecording();
      return;
    }

    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = getSpeechLangCode();

    let finalTranscript = "";
    speechRecognition = rec;
    isLiveDictating = true;
    updateVoiceUi();
    updateSendButtonState();

    rec.onresult = event => {
      if (speechRecognition !== rec || voiceCanceled) return;
      let rebuiltFinal = "";
      let interim = "";
      for (let i = 0; i < event.results.length; i += 1) {
        const res = event.results[i];
        const piece = res?.[0]?.transcript || "";
        if (res?.isFinal) rebuiltFinal += piece;
        else interim += piece;
      }
      finalTranscript = rebuiltFinal;
      const combinedSpeech = `${finalTranscript}${interim}`.trim();
      if (promptInput) {
        const base = speechBaseText.trim();
        promptInput.value = base && combinedSpeech ? `${base} ${combinedSpeech}` : combinedSpeech || speechBaseText;
        modeDrafts[chatMode] = promptInput.value;
        resizePrompt();
        updateSendButtonState();
      }
    };

    rec.onerror = event => {
      if (speechRecognition !== rec) return;
      const errCode = event?.error || "";
      clearSpeechStopTimer();
      speechRecognition = null;
      speechStopping = false;
      isLiveDictating = false;
      updateVoiceUi();
      updateSendButtonState();
      if (errCode === "not-allowed" || errCode === "audio-capture") {
        if (chatStatus) chatStatus.textContent = t("errMicDenied");
      } else if (["service-not-allowed", "language-not-supported", "network"].includes(errCode)) {
        // Auto-fallback to Gemini AI audio transcription when browser speech service fails
        startAiVoiceRecording();
      } else if (errCode !== "aborted" && errCode !== "no-speech") {
        if (chatStatus) chatStatus.textContent = t("errTranscribeFailed");
      }
    };

    rec.onend = () => {
      if (speechRecognition !== rec) return;
      clearSpeechStopTimer();
      speechRecognition = null;
      speechStopping = false;
      isLiveDictating = false;
      updateVoiceUi();
      updateSendButtonState();
      if (!voiceCanceled && finalTranscript.trim() && chatStatus) {
        chatStatus.textContent = t("voiceDone");
      }
    };

    try {
      rec.start();
    } catch {
      speechRecognition = null;
      speechStopping = false;
      isLiveDictating = false;
      updateVoiceUi();
      startAiVoiceRecording();
    }
  }

  function updateSendButtonState() {
    syncPromptCharCounter();
    if (!sendBtn) return;
    const canStop = Boolean(isSending && activeSend && !activeSend.saving);
    if (canStop) {
      sendBtn.classList.add("is-stopping");
      sendBtn.classList.remove("is-ready");
      sendBtn.disabled = false;
      sendBtn.setAttribute("aria-label", t("stopAria"));
      sendBtn.title = t("stopAria");
      return;
    }
    sendBtn.classList.remove("is-stopping");
    const hasInput = Boolean((promptInput?.value || "").trim() || pendingAttachments.length > 0);
    sendBtn.classList.toggle("is-ready", hasInput && !isSending && !isTranscribing);
    sendBtn.disabled = isSending || isTranscribing;
    sendBtn.setAttribute("aria-label", t("sendAria"));
    sendBtn.title = t("sendAria");
  }

  function stopActiveGeneration() {
    if (!activeSend || activeSend.saving) return;
    activeSend.userStopped = true;
    activeSend.controller.abort();
  }

  function applyAllTranslations() {
    translateLandingPage(currentLanguage);
    updateAuthModalCopy();
    updateWorkspaceCopy();
    if (currentUser) {
      renderHistoryList();
      if (!isSending) renderThread({ animate: false });
    }
    document.documentElement.classList.remove("chatdog-lang-pending", "chatdog-ws-lang-pending");
  }

  // =========================================================================
  // 10. Auth Flow & Legacy localStorage History Migration
  // =========================================================================
  function setAuthMessage(text, code = "") {
    if (!authMessage) return;
    authMessage.replaceChildren();
    if (code === "password_upgrade_required" || String(text || "").includes("/api/auth/upgrade")) {
      const link = document.createElement("a");
      link.href = "/api/auth/upgrade";
      link.textContent = t("upgradeLink");
      link.style.color = "inherit";
      link.style.textDecoration = "underline";
      link.style.fontWeight = "700";
      authMessage.append(
        document.createTextNode(t("upgradePrefix")),
        link,
        document.createTextNode(t("upgradeSuffix"))
      );
      return;
    }
    authMessage.textContent = String(text || "");
  }

  function resetPasswordInputVisibility() {
    [passwordInput, confirmInput, adminCodeInput].forEach(el => {
      if (el) el.type = "password";
    });
    qa(".account-show", overlay).forEach(btn => {
      btn.setAttribute("aria-pressed", "false");
      btn.textContent = t("show");
    });
  }

  function setAuthMode(nextMode, notice = "") {
    if (isAuthSubmitting) return;
    authMode = nextMode === "create" ? "create" : "login";
    forceShowAdminField = false;
    if (usernameInput) usernameInput.value = "";
    if (passwordInput) passwordInput.value = "";
    if (confirmInput) confirmInput.value = "";
    if (adminCodeInput) adminCodeInput.value = "";
    resetPasswordInputVisibility();
    if (forgotHelp) forgotHelp.hidden = true;
    forgotBtn?.setAttribute("aria-expanded", "false");
    setAuthMessage(notice);
    updateAuthModalCopy();
    if (!overlay.hidden) {
      mountTurnstile("auth", authMode === "create" ? "signup" : "login");
    }
  }

  function openAuthOverlay(nextMode = "login", notice = "", { restoreFocus = true } = {}) {
    document.documentElement.classList.remove("chatdog-boot-workspace");
    if (!restoreFocus) {
      lastFocusedBeforeOverlay = null;
    } else if (overlay.hidden && document.activeElement instanceof HTMLElement) {
      lastFocusedBeforeOverlay = document.activeElement;
    }
    overlay.hidden = false;
    workspace.hidden = true;
    setBackgroundLock(true);
    syncSciFiBackdrop();
    setAuthMode(nextMode, notice);
    setTimeout(() => usernameInput?.focus(), 30);
  }

  function closeAuthOverlay() {
    if (isAuthSubmitting) return;
    resetPasswordInputVisibility();
    unmountTurnstileSlot("auth");
    overlay.hidden = true;
    if (!currentUser) {
      workspace.hidden = true;
      syncSciFiBackdrop();
      setBackgroundLock(false);
      if (lastFocusedBeforeOverlay && document.contains(lastFocusedBeforeOverlay)) {
        lastFocusedBeforeOverlay.focus();
      }
      lastFocusedBeforeOverlay = null;
    }
  }

  function matchesUsernameToken(key, needle) {
    if (!needle) return false;
    const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const boundaryRe = new RegExp(`(^|[^a-z0-9_-])${escaped}([^a-z0-9_-]|$)`, "i");
    return boundaryRe.test(String(key || ""));
  }

  function collectLegacyLocalHistory(username) {
    const needle = String(username || "").trim().toLowerCase();
    if (!needle) return [];
    const entries = [];
    try {
      for (const key of Object.keys(localStorage)) {
        if (!/history/i.test(key) || !matchesUsernameToken(key, needle)) continue;
        try {
          entries.push({ key, value: JSON.parse(localStorage.getItem(key) || "null") });
        } catch {}
      }
    } catch {}
    return entries;
  }

  function clearLegacyLocalHistory(username, keysToClear = null) {
    const needle = String(username || "").trim().toLowerCase();
    if (!needle) return;
    const allowedSet = keysToClear ? new Set(keysToClear) : null;
    try {
      for (const key of Object.keys(localStorage)) {
        if (/history/i.test(key) && matchesUsernameToken(key, needle)) {
          if (!allowedSet || allowedSet.has(key)) {
            localStorage.removeItem(key);
          }
        }
        if (/account/i.test(key)) {
          try {
            const value = JSON.parse(localStorage.getItem(key) || "null");
            if (Array.isArray(value) && value.some(item => item?.username?.toLowerCase() === needle)) {
              const kept = value.filter(item => item?.username?.toLowerCase() !== needle);
              if (kept.length) localStorage.setItem(key, JSON.stringify(kept));
              else localStorage.removeItem(key);
            }
          } catch {}
        }
      }
    } catch {}
  }

  async function migrateLegacyHistoryIfAny(user) {
    const legacyData = collectLegacyLocalHistory(user.username);
    if (!legacyData.length) return false;
    try {
      const res = await apiRequest("/api/auth/import-history", {
        method: "POST",
        body: JSON.stringify({ legacyData })
      });
      if (res && res.ok) {
        clearLegacyLocalHistory(
          user.username,
          legacyData.map(item => item.key)
        );
        return true;
      }
    } catch {
      // Non-fatal
    }
    return false;
  }

  // =========================================================================
  // 11. Workspace Thread & History Rendering (FIXES P0 #account-thread hidden!)
  // =========================================================================
  const dateFormatterCache = new Map();
  function formatDate(ts) {
    const date = new Date(Number(ts) || Date.now());
    if (Number.isNaN(date.getTime())) return "";
    const langKey = currentLanguage || "default";
    try {
      let fmt = dateFormatterCache.get(langKey);
      if (!fmt) {
        fmt = new Intl.DateTimeFormat(langKey === "default" ? undefined : langKey);
        dateFormatterCache.set(langKey, fmt);
      }
      return fmt.format(date);
    } catch {
      return date.toLocaleDateString(currentLanguage);
    }
  }

  // Mobile soft-keyboard visualViewport height sync (prevents 100dvh jump/overlap)
  if (window.visualViewport) {
    let vvhRaf = 0;
    const syncVisualViewportHeight = () => {
      vvhRaf = 0;
      if (workspace.hidden) {
        document.documentElement.style.removeProperty("--chatdog-vvh");
        return;
      }
      const h = Math.round(window.visualViewport.height || window.innerHeight || 0);
      if (h > 200) {
        document.documentElement.style.setProperty("--chatdog-vvh", `${h}px`);
      }
    };
    const queueVisualViewportSync = () => {
      if (!vvhRaf) vvhRaf = requestAnimationFrame(syncVisualViewportHeight);
    };
    window.visualViewport.addEventListener("resize", queueVisualViewportSync, { passive: true });
    window.addEventListener("orientationchange", queueVisualViewportSync, { passive: true });
  }

  function createUserEditButton(msgIndex) {
    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "account-user-edit-btn";
    const editIcon = createSvgEl("svg", {
      width: 12,
      height: 12,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": 2,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true"
    });
    editIcon.append(
      createSvgEl("path", { d: "M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" }),
      createSvgEl("path", { d: "M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" })
    );
    const editLbl = document.createElement("span");
    editLbl.textContent = t("editMsg");
    editBtn.append(editIcon, editLbl);
    editBtn.setAttribute("aria-label", t("editMsg"));
    editBtn.title = t("editMsg");
    editBtn.addEventListener("click", () => {
      if (isSending) return;
      editingUserMsgIndex = msgIndex;
      renderThread();
    });
    return editBtn;
  }

  function buildAssistantActionBar(rawContent, { canRegenerate = false, onRegenerate = null } = {}) {
    const actions = document.createElement("div");
    actions.className = "account-msg-actions";

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "account-msg-act-btn account-act-copy";
    const copyIcon = createSvgEl("svg", {
      width: 14,
      height: 14,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": 2,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true"
    });
    copyIcon.append(
      createSvgEl("rect", { x: 9, y: 9, width: 13, height: 13, rx: 2, ry: 2 }),
      createSvgEl("path", { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" })
    );
    const copyLbl = document.createElement("span");
    copyLbl.className = "account-act-lbl";
    copyLbl.textContent = t("copyMsg");
    copyBtn.append(copyIcon, copyLbl);
    copyBtn.setAttribute("aria-label", t("copyMsg"));
    copyBtn.title = t("copyMsg");
    copyBtn.addEventListener("click", async () => {
      const ok = await copyTextToClipboard(rawContent);
      if (ok) {
        copyLbl.textContent = t("copiedMsg");
        copyBtn.classList.add("is-active");
        setTimeout(() => {
          copyLbl.textContent = t("copyMsg");
          copyBtn.classList.remove("is-active");
        }, 1600);
      }
    });
    actions.append(copyBtn);

    const ttsBtn = document.createElement("button");
    ttsBtn.type = "button";
    ttsBtn.className = "account-msg-act-btn account-act-tts";
    ttsBtn.setAttribute("aria-pressed", "false");
    const ttsLbl = document.createElement("span");
    ttsLbl.className = "account-act-lbl";
    ttsLbl.textContent = t("ttsPlay");
    const ttsIcon = createSvgEl("svg", {
      width: 14,
      height: 14,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": 2,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true"
    });
    ttsIcon.append(
      createSvgEl("polygon", { points: "11 5 6 9 2 9 2 15 6 15 11 19 11 5" }),
      createSvgEl("path", { d: "M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" })
    );
    ttsBtn.append(ttsIcon, ttsLbl);
    ttsBtn.setAttribute("aria-label", t("ttsPlay"));
    ttsBtn.title = t("ttsPlay");
    ttsBtn.addEventListener("click", () => toggleTtsSpeak(ttsBtn, rawContent));
    actions.append(ttsBtn);

    if (canRegenerate && typeof onRegenerate === "function") {
      const regenBtn = document.createElement("button");
      regenBtn.type = "button";
      regenBtn.className = "account-msg-act-btn account-act-regen";
      const regenLbl = document.createElement("span");
      regenLbl.className = "account-act-lbl";
      regenLbl.textContent = t("regenerateMsg");
      const regenIcon = createSvgEl("svg", {
        width: 14,
        height: 14,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        "stroke-width": 2,
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        "aria-hidden": "true"
      });
      regenIcon.append(
        createSvgEl("polyline", { points: "23 4 23 10 17 10" }),
        createSvgEl("polyline", { points: "1 20 1 14 7 14" }),
        createSvgEl("path", { d: "M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" })
      );
      regenBtn.append(regenIcon, regenLbl);
      regenBtn.setAttribute("aria-label", t("regenerateMsg"));
      regenBtn.title = t("regenerateMsg");
      regenBtn.addEventListener("click", onRegenerate);
      actions.append(regenBtn);
    }

    return actions;
  }

  function createTruncatedNoticeBar(msgIndex, allowContinue) {
    const notice = document.createElement("div");
    notice.className = "account-truncated-banner";
    const noteSpan = document.createElement("span");
    noteSpan.textContent = "⚠ " + t("truncatedNotice");
    notice.append(noteSpan);
    if (allowContinue) {
      const contBtn = document.createElement("button");
      contBtn.type = "button";
      contBtn.className = "account-continue-btn";
      contBtn.textContent = "↳ " + t("continueMsg");
      contBtn.addEventListener("click", () => {
        if (isSending) return;
        stopActiveTts();
        sendChatMessage(t("continuePrompt"), false, null, { appendToAssistantIndex: msgIndex });
      });
      notice.append(contBtn);
    }
    return notice;
  }

  function isViewingActiveSend() {
    if (!activeSend || activeSend.saving || activeSend.mode !== chatMode) return false;
    if (activeConversation) return String(activeConversation.id) === String(activeSend.convId);
    return Boolean(activeSend.isNew && !activeSend.hiddenByNewChat);
  }

  function setSendingState(sending) {
    isSending = sending;
    if (sending) closeComposerPopovers();
    if (promptInput) promptInput.disabled = sending;
    if (attachBtn) attachBtn.disabled = sending;
    if (webSearchBtn) webSearchBtn.disabled = sending;
    if (imageGenBtn) imageGenBtn.disabled = sending;
    if (effortTrigger) effortTrigger.disabled = sending || chatMode === "task";
    effortButtons.forEach(btn => {
      btn.disabled = sending;
    });
    qa(".account-att-remove", attachmentsBar || workspace).forEach(btn => {
      btn.disabled = sending;
    });
    updateVoiceUi();
    updateSendButtonState();
    if (newChatBtn) newChatBtn.disabled = false;
    qa("[data-chat-mode], .account-history-open", workspace).forEach(btn => {
      btn.disabled = false;
    });
    qa(".account-history-delete", workspace).forEach(btn => {
      btn.disabled = sending && Boolean(activeSend && btn.dataset.convId === String(activeSend.convId));
    });
  }

  function stopWaitingTimer() {
    if (waitingTimerId) {
      clearInterval(waitingTimerId);
      waitingTimerId = null;
    }
  }

  function syncWaitingTimer() {
    stopWaitingTimer();
    if (!activeSend || activeSend.saving || activeSend.streamText || !isViewingActiveSend()) return;
    const job = activeSend;
    waitingTimerId = setInterval(() => {
      if (activeSend !== job || job.saving || job.streamText || !isViewingActiveSend()) {
        stopWaitingTimer();
        return;
      }
      const timerEl = threadSection ? q('[data-waiting-timer="true"]', threadSection) : null;
      if (!timerEl) {
        stopWaitingTimer();
        return;
      }
      const sec = Math.max(0, Math.floor((Date.now() - job.startedAt) / 1000));
      timerEl.textContent = `${sec}s`;
    }, 500);
  }

  function renderWaitingNode(effort, mode, startedAt) {
    const safeEffort = effort === "image" ? "image" : EFFORT_LEVELS.includes(effort) ? effort : "low";
    const isTask = mode === "task";
    const card = document.createElement("div");
    card.className = "account-wait-card";
    card.dataset.effort = safeEffort;
    card.setAttribute("role", "status");
    card.setAttribute("aria-live", "polite");

    const rail = document.createElement("div");
    rail.className = "account-wait-rail";
    rail.setAttribute("aria-hidden", "true");

    const head = document.createElement("div");
    head.className = "account-wait-head";

    const emblem = document.createElement("span");
    emblem.className = "account-wait-emblem";
    emblem.setAttribute("aria-hidden", "true");
    if (safeEffort === "image") {
      const palette = document.createElement("span");
      palette.className = "account-wait-palette";
      palette.append(document.createElement("i"));
      emblem.append(palette);
    } else if (safeEffort === "low") {
      const bars = document.createElement("span");
      bars.className = "account-wait-bars";
      bars.append(
        document.createElement("i"),
        document.createElement("i"),
        document.createElement("i"),
        document.createElement("i")
      );
      emblem.append(bars);
    } else if (safeEffort === "medium") {
      const orbit = document.createElement("span");
      orbit.className = "account-wait-orbit";
      orbit.append(document.createElement("i"));
      emblem.append(orbit);
    } else {
      const ultra = document.createElement("span");
      ultra.className = "account-wait-ultra";
      ultra.append(document.createElement("i"));
      emblem.append(ultra);
    }

    const badge = document.createElement("span");
    badge.className = "account-wait-badge";
    badge.textContent =
      safeEffort === "image"
        ? t("effortImageModel")
        : safeEffort === "high"
          ? t("effortHighModel")
          : safeEffort === "medium"
            ? t("effortMediumModel")
            : t("effortLowModel");

    const label = document.createElement("span");
    label.className = "account-wait-label";
    label.textContent =
      safeEffort === "image"
        ? activeSend?.imageWebSearch || webSearchEnabled
          ? t("waitingImageSearchGen")
          : t("waitingImageGen")
        : safeEffort === "high"
          ? isTask
            ? t("waitingEffortHighTask")
            : t("waitingEffortHigh")
          : safeEffort === "medium"
            ? isTask
              ? t("waitingEffortMediumTask")
              : t("waitingEffortMedium")
            : isTask
              ? t("waitingEffortLowTask")
              : t("waitingEffortLow");

    const timerEl = document.createElement("span");
    timerEl.className = "account-wait-timer";
    timerEl.dataset.waitingTimer = "true";
    const elapsedSec = Math.max(0, Math.floor((Date.now() - (startedAt || Date.now())) / 1000));
    timerEl.textContent = `${elapsedSec}s`;

    head.append(emblem, badge, label, timerEl);

    if (safeEffort === "image") {
      const stage = document.createElement("div");
      stage.className = "account-wait-artframe";
      stage.setAttribute("aria-hidden", "true");

      const gridLayer = document.createElement("div");
      gridLayer.className = "account-wait-artframe-grid";

      const orbA = document.createElement("div");
      orbA.className = "account-wait-orb is-a";
      const orbB = document.createElement("div");
      orbB.className = "account-wait-orb is-b";
      const orbC = document.createElement("div");
      orbC.className = "account-wait-orb is-c";

      const scanBeam = document.createElement("div");
      scanBeam.className = "account-wait-scan";

      const sparks = document.createElement("div");
      sparks.className = "account-wait-sparks";
      for (let i = 0; i < 6; i += 1) {
        sparks.append(document.createElement("i"));
      }

      const stageFoot = document.createElement("div");
      stageFoot.className = "account-wait-artfoot";
      const chip = document.createElement("span");
      chip.className = "account-wait-artchip";
      chip.textContent = "FLUX.1 · LATENT DIFFUSION";
      const artbar = document.createElement("span");
      artbar.className = "account-wait-artbar";
      stageFoot.append(chip, artbar);

      stage.append(gridLayer, orbA, orbB, orbC, scanBeam, sparks, stageFoot);
      card.append(rail, head, stage);
      return card;
    }

    const lines = document.createElement("div");
    lines.className = "account-wait-lines";
    lines.setAttribute("aria-hidden", "true");
    const widths = safeEffort === "high" ? ["94%", "76%", "48%"] : safeEffort === "medium" ? ["82%", "54%"] : ["62%"];
    for (const w of widths) {
      const line = document.createElement("span");
      line.className = "account-wait-line";
      line.style.width = w;
      lines.append(line);
    }

    card.append(rail, head, lines);
    return card;
  }

  function renderGeneratedImagesGrid(images, onRedraw = null) {
    if (!Array.isArray(images) || images.length === 0) return null;
    const grid = document.createElement("div");
    grid.className = "account-gen-images";
    for (const imgMeta of images) {
      if (!imgMeta?.url) continue;
      const card = document.createElement("figure");
      card.className = "account-gen-image-card";

      const zoomTrigger = document.createElement("button");
      zoomTrigger.type = "button";
      zoomTrigger.className = "account-gen-img-btn";
      zoomTrigger.setAttribute("aria-label", t("imgZoomBtn"));
      const imgEl = document.createElement("img");
      imgEl.className = "account-gen-img";
      imgEl.src = imgMeta.url;
      imgEl.alt = imgMeta.prompt || "ChatDOG AI Image";
      imgEl.loading = "lazy";
      zoomTrigger.append(imgEl);
      zoomTrigger.addEventListener("click", () => openImageLightbox(imgMeta));

      const meta = document.createElement("figcaption");
      meta.className = "account-gen-meta";
      if (imgMeta.revisedPrompt) {
        const promptDet = document.createElement("details");
        const summary = document.createElement("summary");
        summary.className = "account-gen-prompt";
        summary.style.cursor = "pointer";
        summary.textContent = t("imgPromptToggle");
        const promptText = document.createElement("p");
        promptText.className = "account-gen-prompt";
        promptText.style.marginTop = "4px";
        promptText.textContent = imgMeta.revisedPrompt;
        promptDet.append(summary, promptText);
        meta.append(promptDet);
      }

      const actions = document.createElement("div");
      actions.className = "account-gen-actions";
      const zoomBtn = document.createElement("button");
      zoomBtn.type = "button";
      zoomBtn.className = "account-gen-act";
      zoomBtn.textContent = `🔍 ${t("imgZoomBtn")}`;
      zoomBtn.addEventListener("click", () => openImageLightbox(imgMeta));

      const ext = (imgMeta.mimeType || "").includes("svg") ? "svg" : (imgMeta.mimeType || "").includes("png") ? "png" : "jpg";
      const dlLink = document.createElement("a");
      dlLink.className = "account-gen-act";
      dlLink.href = imgMeta.url;
      dlLink.download = `chatdog-image-${String(imgMeta.id || "art").slice(0, 12)}.${ext}`;
      dlLink.textContent = `⬇ ${t("imgDownloadBtn")}`;

      actions.append(zoomBtn, dlLink);
      if (typeof onRedraw === "function" && imgMeta.prompt) {
        const redrawBtn = document.createElement("button");
        redrawBtn.type = "button";
        redrawBtn.className = "account-gen-act";
        redrawBtn.textContent = `🎨 ${t("imgRedrawBtn")}`;
        redrawBtn.addEventListener("click", () => onRedraw(imgMeta.prompt));
        actions.append(redrawBtn);
      }
      meta.append(actions);
      card.append(zoomTrigger, meta);
      grid.append(card);
    }
    return grid.childElementCount > 0 ? grid : null;
  }

  function renderThread({ loading = false, animate = false, scrollToStart = false } = {}) {
    if (!threadSection) return;
    stopWaitingTimer();
    const savedMessages = Array.isArray(activeConversation?.messages) ? activeConversation.messages : [];
    const showingActiveSend = isViewingActiveSend();
    const effectivePending = getCurrentPendingTurn();
    const busySending = Boolean(isSending && activeSend && !activeSend.saving);
    const showLoading = Boolean(loading || showingActiveSend);
    const hasContent = savedMessages.length > 0 || Boolean(effectivePending) || Boolean(activeConversation);

    const hasSavedMsgs = Boolean(activeConversation && savedMessages.length > 0);
    if (shareBtn) shareBtn.hidden = !hasSavedMsgs;

    // P0 FIX: explicitly toggle welcome home vs conversation thread!
    if (homeSection) homeSection.hidden = hasContent;
    threadSection.hidden = !hasContent;
    threadSection.replaceChildren();

    if (!hasContent) return;

    const lastAssistantIdx = (() => {
      for (let i = savedMessages.length - 1; i >= 0; i -= 1) {
        if (savedMessages[i]?.role === "assistant") return i;
      }
      return -1;
    })();

    const renderUserBubble = (text, withEnter, attachments = null, msgIndex = null) => {
      const div = document.createElement("div");
      div.className = "account-user-message" + (withEnter ? " message-enter" : "");
      if (Array.isArray(attachments) && attachments.length > 0) {
        const gallery = document.createElement("div");
        gallery.className = "account-msg-attachments";
        for (const att of attachments) {
          if (att?.kind === "image" && typeof att.preview === "string" && att.preview.startsWith("data:image/")) {
            const img = document.createElement("img");
            img.className = "account-msg-photo";
            img.src = att.preview;
            img.alt = att.name || t("photoFallback");
            gallery.append(img);
          } else {
            const pill = document.createElement("div");
            pill.className = "account-msg-file-pill";
            const badge = document.createElement("span");
            badge.className = "account-att-badge";
            badge.textContent = getFileBadge(att?.name, att?.mimeType);
            const nameSpan = document.createElement("span");
            nameSpan.textContent = att?.name || t("fileFallback");
            pill.append(badge, nameSpan);
            gallery.append(pill);
          }
        }
        div.append(gallery);
      }

      const isEditingThis =
        msgIndex !== null && !effectivePending && !busySending && editingUserMsgIndex === msgIndex;
      if (isEditingThis) {
        div.classList.add("is-editing");
        const box = document.createElement("div");
        box.className = "account-user-edit-box";
        const ta = document.createElement("textarea");
        ta.className = "account-user-edit-input";
        ta.value = text;
        ta.rows = Math.min(6, Math.max(2, String(text || "").split("\n").length));
        ta.maxLength = MAX_USER_CHARS;
        const bar = document.createElement("div");
        bar.className = "account-user-edit-actions";
        const cancelBtn = document.createElement("button");
        cancelBtn.type = "button";
        cancelBtn.className = "account-user-edit-cancel";
        cancelBtn.textContent = t("editCancel");
        cancelBtn.addEventListener("click", () => {
          editingUserMsgIndex = null;
          renderThread();
        });
        const saveBtn = document.createElement("button");
        saveBtn.type = "button";
        saveBtn.className = "account-user-edit-save";
        saveBtn.textContent = t("editSaveSend");
        const submitEdit = () => {
          const nextPrompt = ta.value.trim();
          if (!nextPrompt || isSending) return;
          editingUserMsgIndex = null;
          const prefixMessages = savedMessages.slice(0, msgIndex);
          sendChatMessage(nextPrompt, false, null, { baseMessagesOverride: prefixMessages });
        };
        saveBtn.addEventListener("click", submitEdit);
        ta.addEventListener("keydown", ev => {
          if (ev.key === "Escape") {
            ev.preventDefault();
            editingUserMsgIndex = null;
            renderThread();
          } else if (ev.key === "Enter" && (ev.metaKey || ev.ctrlKey)) {
            ev.preventDefault();
            submitEdit();
          }
        });
        bar.append(cancelBtn, saveBtn);
        box.append(ta, bar);
        div.append(box);
        requestAnimationFrame(() => {
          ta.focus({ preventScroll: true });
          ta.setSelectionRange(ta.value.length, ta.value.length);
        });
        return div;
      }

      if (text) {
        const textNode = document.createElement("div");
        textNode.className = "account-msg-text";
        textNode.textContent = text;
        div.append(textNode);
      }

      if (msgIndex !== null && !effectivePending && !busySending && text) {
        div.append(createUserEditButton(msgIndex));
      }

      return div;
    };

    const createAssistantActionBar = (rawContent, msgIndex) => {
      let canRegenerate = false;
      let onRegenerate = null;
      if (msgIndex === lastAssistantIdx && !effectivePending && !busySending) {
        let prevUserIdx = -1;
        for (let k = msgIndex - 1; k >= 0; k -= 1) {
          if (savedMessages[k]?.role === "user") {
            prevUserIdx = k;
            break;
          }
        }
        if (prevUserIdx >= 0) {
          const prevUser = savedMessages[prevUserIdx];
          const prevText = typeof prevUser?.content === "string" ? prevUser.content.trim() : "";
          if (prevText) {
            canRegenerate = true;
            onRegenerate = () => {
              if (isSending) return;
              stopActiveTts();
              const prefixMessages = savedMessages.slice(0, prevUserIdx);
              const hadImages = Array.isArray(savedMessages[msgIndex]?.images) && savedMessages[msgIndex].images.length > 0;
              sendChatMessage(prevText, false, null, {
                baseMessagesOverride: prefixMessages,
                ...(hadImages ? { forceImageGen: true } : {})
              });
            };
          }
        }
      }
      return buildAssistantActionBar(rawContent, { canRegenerate, onRegenerate });
    };

    const renderAssistantBubble = (
      contentNode,
      withEnter,
      { sources = null, images = null, rawContent = null, msgIndex = null, truncated = false } = {}
    ) => {
      const div = document.createElement("div");
      div.className = "account-assistant-message" + (withEnter ? " message-enter" : "");
      const avatar = document.createElement("img");
      avatar.className = "account-assistant-avatar";
      avatar.src = "/avatar.jpg";
      avatar.alt = "ChatDOG";

      const bodyWrap = document.createElement("div");
      bodyWrap.className = "account-assistant-body";
      bodyWrap.append(contentNode);

      const imagesGrid = renderGeneratedImagesGrid(images, promptForRedraw => {
        if (isSending) return;
        sendChatMessage(promptForRedraw, false, null, { forceImageGen: true });
      });
      if (imagesGrid) bodyWrap.append(imagesGrid);

      if (truncated && msgIndex !== null) {
        bodyWrap.append(createTruncatedNoticeBar(msgIndex, !effectivePending && !busySending));
      }

      const sourcesBar = renderSourcesBar(sources);
      if (sourcesBar) bodyWrap.append(sourcesBar);

      if (typeof rawContent === "string" && rawContent.trim() && msgIndex !== null) {
        bodyWrap.append(createAssistantActionBar(rawContent, msgIndex));
      }

      div.append(avatar, bodyWrap);
      return div;
    };

    if (!savedMessages.length && !effectivePending && activeConversation) {
      const fallback = document.createElement("div");
      fallback.className = "account-reply";
      const p = document.createElement("p");
      p.textContent = t("emptyFallback");
      fallback.append(p);
      threadSection.append(renderAssistantBubble(fallback, false));
    }

    savedMessages.forEach((msg, index) => {
      const isLast = !effectivePending && index >= savedMessages.length - 2;
      const withEnter = animate && isLast;
      const content = typeof msg?.content === "string" ? msg.content : String(msg?.content ?? "");
      if (msg?.role === "user") {
        threadSection.append(renderUserBubble(content, withEnter, msg?.attachments || null, index));
      } else {
        const rendered = renderMarkdownReply(content, {
          interactiveChecklist: chatMode === "task",
          convId: activeConversation?.id ? String(activeConversation.id) : "",
          msgIndex: index
        });
        threadSection.append(
          renderAssistantBubble(rendered, withEnter, {
            sources: msg?.sources || null,
            images: Array.isArray(msg?.images) ? msg.images : null,
            rawContent: content,
            msgIndex: index,
            truncated: Boolean(msg?.truncated)
          })
        );
      }
    });

    if (effectivePending) {
      threadSection.append(renderUserBubble(effectivePending.prompt, animate, effectivePending.attachments || null, null));
      if (showLoading) {
        let contentNode;
        let isWaitingState = false;
        let waitEffort = thinkingEffort;
        if (isViewingActiveSend() && activeSend.streamText) {
          contentNode = renderStreamingReplyNode(activeSend.streamText);
        } else {
          isWaitingState = true;
          waitEffort = isViewingActiveSend() ? activeSend.effort : thinkingEffort;
          const waitMode = isViewingActiveSend() ? activeSend.mode : chatMode;
          const waitStartedAt = isViewingActiveSend() ? activeSend.startedAt : Date.now();
          contentNode = renderWaitingNode(waitEffort, waitMode, waitStartedAt);
        }
        const bubble = renderAssistantBubble(contentNode, animate);
        bubble.dataset.streamingBubble = "true";
        if (isWaitingState) {
          bubble.classList.add("is-waiting");
          bubble.dataset.effort = waitEffort;
        }
        threadSection.append(bubble);
        if (isWaitingState) syncWaitingTimer();
      } else if (effectivePending.failed) {
        const body = renderMarkdownReply(effectivePending.errorText || t("errGeneric"));
        const retryBtn = document.createElement("button");
        retryBtn.type = "button";
        retryBtn.className = "account-retry";
        retryBtn.textContent = t("retryBtn");
        retryBtn.addEventListener("click", () => {
          const retryTurn = getCurrentPendingTurn();
          if (retryTurn && (retryTurn.prompt || retryTurn.rawAttachments?.length)) {
            sendChatMessage(retryTurn.prompt || "", true, retryTurn.rawAttachments || null);
          }
        });
        body.append(retryBtn);
        threadSection.append(renderAssistantBubble(body, false));
      }
    }

    if (scrollToStart) {
      threadSection.scrollTop = 0;
    } else {
      threadSection.scrollTop = threadSection.scrollHeight;
    }
    syncScrollToBottomButton({ resetNew: !scrollToStart });
  }

  // Floating Scroll-to-Bottom Pill (passive rAF-throttled listener + unread delta badge)
  let scrollBottomHasNew = false;
  function syncScrollToBottomButton({ hasNewDelta = false, resetNew = false, isNearBottom = null } = {}) {
    if (!scrollBottomBtn || !threadSection) return;
    if (threadSection.hidden || workspace.hidden) {
      scrollBottomHasNew = false;
      scrollBottomBtn.hidden = true;
      scrollBottomBtn.classList.remove("is-visible", "has-new");
      if (scrollBottomNewLabel) scrollBottomNewLabel.hidden = true;
      return;
    }
    const farFromBottom =
      typeof isNearBottom === "boolean"
        ? !isNearBottom
        : threadSection.scrollHeight - threadSection.scrollTop - threadSection.clientHeight > 160;
    if (!farFromBottom || resetNew) {
      scrollBottomHasNew = false;
    } else if (hasNewDelta) {
      scrollBottomHasNew = true;
    }
    scrollBottomBtn.hidden = !farFromBottom;
    scrollBottomBtn.classList.toggle("is-visible", farFromBottom);
    scrollBottomBtn.classList.toggle("has-new", farFromBottom && scrollBottomHasNew);
    if (scrollBottomNewLabel) {
      scrollBottomNewLabel.hidden = !(farFromBottom && scrollBottomHasNew);
    }
  }

  if (threadSection && scrollBottomBtn) {
    let threadScrollRaf = 0;
    threadSection.addEventListener(
      "scroll",
      () => {
        if (threadScrollRaf) return;
        threadScrollRaf = requestAnimationFrame(() => {
          threadScrollRaf = 0;
          syncScrollToBottomButton();
        });
      },
      { passive: true }
    );
    scrollBottomBtn.addEventListener("click", () => {
      if (!threadSection) return;
      scrollBottomHasNew = false;
      scrollBottomBtn.hidden = true;
      scrollBottomBtn.classList.remove("is-visible", "has-new");
      if (scrollBottomNewLabel) scrollBottomNewLabel.hidden = true;
      threadSection.scrollTo({
        top: threadSection.scrollHeight,
        behavior: isReducedMotion() ? "auto" : "smooth"
      });
    });
  }

  function toggleWorkspaceSidebar() {
    if (narrowScreen.matches) {
      if (workspace.classList.contains("sidebar-open")) {
        closeDrawer(true);
      } else {
        workspace.classList.remove("sidebar-collapsed");
        workspace.classList.add("sidebar-open");
        syncSidebar();
        requestAnimationFrame(() => sideToggle?.focus({ preventScroll: true }));
      }
    } else {
      const collapsed = workspace.classList.toggle("sidebar-collapsed");
      syncSidebar();
      if (collapsed) topToggle?.focus({ preventScroll: true });
    }
  }

  // Quick Command & Conversation Palette (Cmd/Ctrl + K)
  let cmdItems = [];
  let cmdActiveIndex = 0;
  let cmdReturnFocusEl = null;
  let cmdClosedAt = 0;

  function closeCommandPalette({ restoreFocus = true } = {}) {
    cmdClosedAt = performance.now();
    if (cmdDialog.open) cmdDialog.close();
    if (restoreFocus && cmdReturnFocusEl && typeof cmdReturnFocusEl.focus === "function" && document.contains(cmdReturnFocusEl)) {
      cmdReturnFocusEl.focus({ preventScroll: true });
    }
    cmdReturnFocusEl = null;
  }

  function buildCommandPaletteEntries(rawQuery) {
    const query = String(rawQuery || "").trim().toLowerCase();
    const isTask = chatMode === "task";
    const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || "");
    const mod = isMac ? "⌘" : "Ctrl+";

    const effortNextMap = { low: "medium", medium: "high", high: "low" };
    const effortLabelMap = {
      low: `${t("effortLowModel")} · ${t("effortLow")}`,
      medium: `${t("effortMediumModel")} · ${t("effortMedium")}`,
      high: `${t("effortHighModel")} · ${t("effortHigh")}`
    };

    const actions = [
      {
        id: "act:new",
        section: "actions",
        icon: "＋",
        title: isTask ? t("newTask") : t("newChat"),
        badge: `${mod}⇧O`,
        keywords: "new chat task reset 新對話 新任務 新对话 新建 create",
        run: () => startNewConversation()
      },
      {
        id: "act:mode",
        section: "actions",
        icon: isTask ? "💬" : "⚡",
        title: isTask ? t("cmdSwitchChat") : t("cmdSwitchTask"),
        badge: isTask ? t("chatModeName") : "DOG Ultra",
        keywords: "mode switch chat task 切換 模式 對話 任務 ultra",
        run: () => switchChatMode(isTask ? "chat" : "task")
      },
      {
        id: "act:websearch",
        section: "actions",
        icon: "🌐",
        title: t("cmdToggleWebSearch"),
        badge: webSearchEnabled ? t("cmdOn") : t("cmdOff"),
        keywords: "web search google grounding 聯網 搜尋 联网 搜索",
        disabled: isSending,
        run: () => {
          if (!isSending) setWebSearchEnabled(!webSearchEnabled, { persist: true });
        }
      },
      {
        id: "act:imggen",
        section: "actions",
        icon: "🎨",
        title: t("cmdToggleImageGen"),
        badge: imageGenMode ? t("cmdOn") : t("cmdOff"),
        keywords: "image draw generate studio bark dog 製作圖片 繪圖 畫圖 生成图片 绘图 画像生成",
        disabled: isSending,
        run: () => {
          if (!isSending) setImageGenMode(!imageGenMode, { persist: true });
        }
      }
    ];

    if (!isTask) {
      const nextEff = effortNextMap[thinkingEffort] || "low";
      actions.push({
        id: "act:model",
        section: "actions",
        icon: "✦",
        title: t("cmdCycleModel"),
        badge: `${effortLabelMap[thinkingEffort]} → ${effortLabelMap[nextEff]}`,
        keywords: "model dog lite pro ultra effort 思考 強度 模型 深度 極速 均衡",
        disabled: isSending,
        run: () => {
          if (!isSending) setThinkingEffort(nextEff);
        }
      });
    }

    actions.push(
      {
        id: "act:theme",
        section: "actions",
        icon: "◐",
        title: t("cmdToggleTheme"),
        badge:
          themePreference === "dark"
            ? t("settingsThemeDark")
            : themePreference === "light"
              ? t("settingsThemeLight")
              : t("settingsThemeAuto"),
        keywords: "theme dark light appearance 主題 深色 淺色 浅色 外觀 テーマ",
        run: () => {
          const isCurrentlyDark =
            themePreference === "dark" ||
            (themePreference === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
          applyThemePreference(isCurrentlyDark ? "light" : "dark", { persist: true });
        }
      },
      {
        id: "act:sidebar",
        section: "actions",
        icon: "◧",
        title: t("cmdToggleSidebar"),
        badge: `${mod}B`,
        keywords: "sidebar drawer toggle 側欄 侧栏 展開 收合",
        run: () => toggleWorkspaceSidebar()
      },
      {
        id: "act:settings",
        section: "actions",
        icon: "⚙",
        title: t("settingsTitle"),
        badge: `${mod},`,
        keywords: "settings preferences language rtx custom instructions 設定 设置 語言 语言",
        run: () => openSettingsDialog()
      }
    );

    if (currentUser?.role === "admin") {
      const adminHref = location.pathname.startsWith("/api/app") ? "/api/admin" : "/admin";
      actions.push({
        id: "act:admin",
        section: "actions",
        icon: "⌘",
        title: t("cmdOpenAdmin"),
        badge: "ADMIN",
        keywords: "admin studio console backend 管理 後台 后台 系統 系統健康",
        run: () => openAdminOverlay(adminHref)
      });
    }

    const matchedActions = actions.filter(item => {
      if (!query) return true;
      return `${item.title} ${item.badge || ""} ${item.keywords || ""}`.toLowerCase().includes(query);
    });

    const convSorted = cachedConversations.slice().sort((a, b) => {
      const aPin = pinnedConvIds.has(String(a.id)) ? 1 : 0;
      const bPin = pinnedConvIds.has(String(b.id)) ? 1 : 0;
      if (aPin !== bPin) return bPin - aPin;
      return (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0);
    });

    const matchedConvs = [];
    for (const conv of convSorted) {
      if (matchedConvs.length >= 12) break;
      const titleStr = String(conv.title || t("historyFallback"));
      let matched = !query || titleStr.toLowerCase().includes(query);
      let sub = "";
      if (!matched) {
        sub = getSearchMatchSnippet(conv, query);
        matched = Boolean(sub);
      }
      if (!matched) continue;
      const idStr = String(conv.id);
      matchedConvs.push({
        id: `conv:${idStr}`,
        section: "convs",
        icon: pinnedConvIds.has(idStr) ? "★" : "◷",
        title: titleStr,
        sub,
        badge: formatDate(conv.updatedAt),
        run: () => openConversationById(idStr)
      });
    }

    return { matchedActions, matchedConvs };
  }

  function syncCommandPaletteActive() {
    const btns = qa(".account-cmd-item", cmdList);
    btns.forEach((btn, idx) => {
      const active = idx === cmdActiveIndex;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
      if (active) {
        btn.scrollIntoView({ block: "nearest" });
      }
    });
  }

  function renderCommandPaletteItems() {
    const { matchedActions, matchedConvs } = buildCommandPaletteEntries(cmdInput.value);
    cmdItems = [...matchedActions, ...matchedConvs];
    cmdActiveIndex = 0;
    cmdList.replaceChildren();

    if (!cmdItems.length) {
      const empty = document.createElement("div");
      empty.className = "account-cmd-empty";
      empty.textContent = t("cmdEmpty");
      cmdList.append(empty);
      return;
    }

    const frag = document.createDocumentFragment();
    let flatIdx = 0;
    const appendGroup = (label, list) => {
      if (!list.length) return;
      const groupTitle = document.createElement("div");
      groupTitle.className = "account-cmd-group";
      groupTitle.textContent = label;
      frag.append(groupTitle);
      for (const item of list) {
        const myIdx = flatIdx++;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "account-cmd-item" + (myIdx === 0 ? " is-active" : "");
        btn.setAttribute("role", "option");
        btn.setAttribute("aria-selected", String(myIdx === 0));
        if (item.disabled) btn.disabled = true;

        const iconEl = document.createElement("span");
        iconEl.className = "account-cmd-item-icon";
        iconEl.setAttribute("aria-hidden", "true");
        iconEl.textContent = item.icon || "•";

        const copyEl = document.createElement("span");
        copyEl.className = "account-cmd-item-copy";
        const titleEl = document.createElement("span");
        titleEl.className = "account-cmd-item-title";
        titleEl.textContent = item.title;
        copyEl.append(titleEl);
        if (item.sub) {
          const subEl = document.createElement("small");
          subEl.className = "account-cmd-item-sub";
          subEl.textContent = item.sub;
          copyEl.append(subEl);
        }

        btn.append(iconEl, copyEl);
        if (item.badge) {
          const badgeEl = document.createElement("span");
          badgeEl.className = "account-cmd-item-badge";
          badgeEl.textContent = item.badge;
          btn.append(badgeEl);
        }

        btn.addEventListener("mouseenter", () => {
          cmdActiveIndex = myIdx;
          syncCommandPaletteActive();
        });
        btn.addEventListener("click", () => {
          if (item.disabled) return;
          closeCommandPalette({ restoreFocus: false });
          item.run();
        });
        frag.append(btn);
      }
    };

    appendGroup(t("cmdSecActions"), matchedActions);
    appendGroup(t("cmdSecConvs"), matchedConvs);
    cmdList.append(frag);
  }

  function openCommandPalette() {
    if (!currentUser || workspace.hidden || document.documentElement.classList.contains("chatdog-admin-open")) return;
    if (performance.now() - cmdClosedAt < 220) return;
    if (cmdDialog.open) {
      closeCommandPalette();
      return;
    }
    closeComposerPopovers();
    const activeBefore = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    cmdReturnFocusEl = activeBefore;
    if (activeBefore && activeBefore === cmdTriggerBtn) {
      activeBefore.blur();
    }
    cmdInput.value = "";
    renderCommandPaletteItems();
    cmdDialog.showModal();
    cmdInput.focus({ preventScroll: true });
  }

  cmdInput.addEventListener("input", renderCommandPaletteItems);
  cmdDialog.addEventListener("keydown", event => {
    if (!cmdDialog.open || event.isComposing || event.keyCode === 229) return;
    if (!cmdItems.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      cmdActiveIndex = (cmdActiveIndex + 1) % cmdItems.length;
      syncCommandPaletteActive();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      cmdActiveIndex = (cmdActiveIndex - 1 + cmdItems.length) % cmdItems.length;
      syncCommandPaletteActive();
    } else if (event.key === "Enter") {
      event.preventDefault();
      event.stopPropagation();
      const chosen = cmdItems[cmdActiveIndex];
      if (chosen && !chosen.disabled) {
        closeCommandPalette({ restoreFocus: false });
        chosen.run();
      }
    }
  });
  cmdDialog.addEventListener("click", event => {
    if (event.target === cmdDialog) closeCommandPalette();
  });
  cmdDialog.addEventListener("cancel", event => {
    event.preventDefault();
    closeCommandPalette();
  });

  function syncActiveHistorySelection() {
    if (!historyList) return;
    const activeId = activeConversation?.id ? String(activeConversation.id) : "";
    qa(".account-history-open", historyList).forEach(btn => {
      if (activeId && btn.dataset.convId === activeId) {
        btn.setAttribute("aria-current", "true");
      } else {
        btn.removeAttribute("aria-current");
      }
    });
  }

  function openConversationById(convId) {
    if (deletingIds.has(String(convId))) return;
    const item = cachedConversations.find(c => String(c.id) === String(convId));
    if (!item) return;
    stopActiveTts();
    editingUserMsgIndex = null;
    activeConversation = {
      ...item,
      messages: Array.isArray(item.messages) ? item.messages.slice() : []
    };
    pendingTurn = failedTurns.get(getPendingKey(chatMode, activeConversation.id, false)) || null;
    const viewingSend = isViewingActiveSend();
    if (chatStatus) {
      if (isSending && activeSend && !activeSend.saving) {
        chatStatus.textContent = activeSend.mode === "task" ? t("waitingTask") : t("waitingChat");
      } else {
        chatStatus.textContent = pendingTurn?.failed ? t("retryStatus") : t("idleStatus");
      }
    }
    renderThread({ loading: viewingSend, scrollToStart: true });
    syncActiveHistorySelection();
    closeDrawer(false);
  }

  function formatDeleteMessageCount(count) {
    const safeCount = Math.max(0, Number(count) || 0);
    if (safeCount === 1 && currentLanguage === "en") return t("deleteMsgOne");
    return t("deleteMsgCount").replace("{n}", String(safeCount));
  }

  function setDeleteDialogBusy(busy) {
    isDeleteSubmitting = Boolean(busy);
    deleteConfirmBtn.disabled = isDeleteSubmitting;
    deleteCancelBtn.disabled = isDeleteSubmitting;
    deleteCloseBtn.disabled = isDeleteSubmitting;
    deleteConfirmBtn.textContent = isDeleteSubmitting ? t("deletingBtn") : t("deleteConfirmBtn");
  }

  function forceCloseDeleteDialog() {
    if (deleteDialogCloseTimer) {
      clearTimeout(deleteDialogCloseTimer);
      deleteDialogCloseTimer = null;
    }
    deleteDialog.classList.remove("is-open");
    pendingDeleteConvId = null;
    pendingDeleteItem = null;
    lastFocusedBeforeDelete = null;
    setDeleteDialogBusy(false);
    deleteError.textContent = "";
    if (deleteDialog.open) deleteDialog.close();
  }

  function closeDeleteDialog({ restoreFocus = true, afterDelete = false } = {}) {
    if (isDeleteSubmitting) return;
    if (deleteDialogCloseTimer) {
      clearTimeout(deleteDialogCloseTimer);
      deleteDialogCloseTimer = null;
    }
    const prevFocus = lastFocusedBeforeDelete;
    pendingDeleteConvId = null;
    pendingDeleteItem = null;
    lastFocusedBeforeDelete = null;
    deleteDialog.classList.remove("is-open");

    const finishClose = () => {
      deleteDialogCloseTimer = null;
      if (deleteDialog.open) deleteDialog.close();
      deleteError.textContent = "";
      if (restoreFocus) {
        if (!afterDelete && prevFocus && document.contains(prevFocus) && !prevFocus.disabled) {
          prevFocus.focus({ preventScroll: true });
        } else if (afterDelete && currentUser && !workspace.hidden) {
          const fallbackTarget =
            newChatBtn && !sidebar?.inert
              ? newChatBtn
              : promptInput && !q(".account-main", workspace)?.inert && !promptInput.disabled
                ? promptInput
                : topToggle;
          fallbackTarget?.focus?.({ preventScroll: true });
        }
      }
    };

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !deleteDialog.open) {
      finishClose();
    } else {
      deleteDialogCloseTimer = setTimeout(finishClose, 220);
    }
  }

  function openDeleteDialog(convId, triggerEl = null) {
    const idStr = String(convId);
    if ((activeSend && String(activeSend.convId) === idStr) || deletingIds.has(idStr) || isDeleteSubmitting) return;
    const item =
      cachedConversations.find(c => String(c.id) === idStr) ||
      (activeConversation && String(activeConversation.id) === idStr ? activeConversation : null);
    if (!item) return;

    if (deleteDialogCloseTimer) {
      clearTimeout(deleteDialogCloseTimer);
      deleteDialogCloseTimer = null;
    }
    if (deleteDialog.open) {
      deleteDialog.classList.remove("is-open");
      deleteDialog.close();
    }

    const itemMode = item.mode === "task" ? "task" : "chat";
    const msgCount = Array.isArray(item.messages) ? item.messages.length : 0;
    const dateStr = formatDate(item.updatedAt);
    const titleText = item.title || t("historyFallback");

    pendingDeleteConvId = idStr;
    pendingDeleteItem = { title: titleText, mode: itemMode, msgCount, updatedAt: item.updatedAt };
    lastFocusedBeforeDelete =
      triggerEl instanceof HTMLElement
        ? triggerEl
        : document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;

    deleteModePill.dataset.mode = itemMode;
    deleteModePill.textContent = itemMode === "task" ? t("taskModeName") : t("chatModeName");
    const countText = formatDeleteMessageCount(msgCount);
    deleteMeta.textContent = dateStr ? `${countText} · ${dateStr}` : countText;
    deletePreviewTitle.textContent = titleText;
    deleteError.textContent = "";
    setDeleteDialogBusy(false);

    deleteDialog.classList.remove("is-open");
    deleteDialog.showModal();
    requestAnimationFrame(() => {
      if (deleteDialog.open && pendingDeleteConvId === idStr) {
        deleteDialog.classList.add("is-open");
      }
    });
    deleteCancelBtn.focus({ preventScroll: true });
  }

  async function restoreDeletedConversation(snapshot, wasPinned) {
    if (!snapshot || !currentUser || !Array.isArray(snapshot.messages) || snapshot.messages.length < 2) return;
    const idStr = String(snapshot.id);
    try {
      await apiRequest("/api/conversations", {
        method: "POST",
        body: JSON.stringify(snapshot)
      });
      deletedConvIds.delete(idStr);
      if (wasPinned) {
        pinnedConvIds.add(idStr);
        persistPinnedConvIds();
      }
      if (snapshot.mode === chatMode) {
        cachedConversations = [
          snapshot,
          ...cachedConversations.filter(c => String(c.id) !== idStr)
        ];
        activeConversation = {
          ...snapshot,
          messages: snapshot.messages.slice()
        };
        renderThread({ scrollToStart: true });
        renderHistoryList();
      }
      showToast(t("undoRestoredToast"));
    } catch (error) {
      showToast(error?.message || t("errGeneric"));
    }
  }

  async function confirmDeleteConversation() {
    if (!pendingDeleteConvId || isDeleteSubmitting || !currentUser) return;
    const idStr = pendingDeleteConvId;
    if ((activeSend && String(activeSend.convId) === idStr) || deletingIds.has(idStr)) return;

    const targetItem =
      cachedConversations.find(c => String(c.id) === idStr) ||
      (activeConversation && String(activeConversation.id) === idStr ? activeConversation : null);
    const deletedSnapshot = targetItem
      ? {
          ...targetItem,
          messages: Array.isArray(targetItem.messages) ? targetItem.messages.slice() : []
        }
      : null;
    const wasPinned = pinnedConvIds.has(idStr);

    deleteError.textContent = "";
    setDeleteDialogBusy(true);
    deletingIds.add(idStr);
    deletedConvIds.add(idStr);
    renderHistoryList();
    try {
      const pendingSave = saveQueueByConvId.get(idStr);
      if (pendingSave) await pendingSave.catch(() => {});
      await apiRequest("/api/conversations/" + encodeURIComponent(idStr), { method: "DELETE" });
      failedTurns.delete(getPendingKey("chat", idStr, false));
      failedTurns.delete(getPendingKey("task", idStr, false));
      if (wasPinned) {
        pinnedConvIds.delete(idStr);
        persistPinnedConvIds();
      }
      if (renamingConvId === idStr) renamingConvId = null;
      cachedConversations = cachedConversations.filter(c => String(c.id) !== idStr);
      if (activeConversation && String(activeConversation.id) === idStr) {
        stopActiveTts();
        editingUserMsgIndex = null;
        activeConversation = null;
        pendingTurn = null;
        renderThread();
      }
      setDeleteDialogBusy(false);
      closeDeleteDialog({ restoreFocus: true, afterDelete: true });
      if (deletedSnapshot && deletedSnapshot.messages.length >= 2) {
        lastDeletedSnapshot = deletedSnapshot;
        const shortTitle = (deletedSnapshot.title || t("historyFallback")).slice(0, 24);
        showToast(t("undoDeleteText").replace("{title}", shortTitle), {
          actionLabel: t("undoDeleteBtn"),
          durationMs: 7000,
          onAction: () => restoreDeletedConversation(deletedSnapshot, wasPinned)
        });
      }
    } catch (error) {
      setDeleteDialogBusy(false);
      deletedConvIds.delete(idStr);
      if (currentUser) {
        deleteError.textContent = error?.message || t("errGeneric");
      }
    } finally {
      deletingIds.delete(idStr);
      if (currentUser) renderHistoryList();
    }
  }

  function togglePinConversation(convId) {
    const idStr = String(convId);
    if (pinnedConvIds.has(idStr)) pinnedConvIds.delete(idStr);
    else pinnedConvIds.add(idStr);
    persistPinnedConvIds();
    renderHistoryList();
  }

  async function saveRenamedConversation(convId, nextRawTitle) {
    const idStr = String(convId);
    const cleaned = String(nextRawTitle || "").replace(/[\r\n\t\x00-\x1f\x7f]/g, " ").trim().slice(0, 120);
    if (!cleaned) {
      renamingConvId = null;
      renderHistoryList();
      return;
    }
    const existing = cachedConversations.find(c => String(c.id) === idStr);
    if (existing && existing.title === cleaned) {
      renamingConvId = null;
      renderHistoryList();
      return;
    }
    try {
      const res = await apiRequest("/api/conversations/" + encodeURIComponent(idStr), {
        method: "PATCH",
        body: JSON.stringify({ title: cleaned })
      });
      const finalTitle = res?.title || cleaned;
      cachedConversations = cachedConversations.map(c =>
        String(c.id) === idStr ? { ...c, title: finalTitle, updatedAt: res?.updatedAt || c.updatedAt } : c
      );
      if (activeConversation && String(activeConversation.id) === idStr) {
        activeConversation.title = finalTitle;
      }
    } catch (error) {
      showToast(error?.message || t("errGeneric"));
    } finally {
      renamingConvId = null;
      renderHistoryList();
    }
  }

  function getSearchMatchSnippet(conv, query) {
    if (!query || (conv.title || "").toLowerCase().includes(query)) return "";
    for (const msg of conv.messages || []) {
      const text = String(msg?.content || "");
      const pos = text.toLowerCase().indexOf(query);
      if (pos !== -1) {
        const start = Math.max(0, pos - 16);
        const end = Math.min(text.length, pos + query.length + 28);
        return (start > 0 ? "…" : "") + text.slice(start, end).replace(/\s+/g, " ").trim() + (end < text.length ? "…" : "");
      }
    }
    return "";
  }

  function renderHistoryList() {
    if (!historyList) return;
    const prevScrollTop = historyList.scrollTop;
    const query = (searchInput?.value || "").trim().toLowerCase();
    historyList.replaceChildren();

    // Single-pass filter + snippet extraction (avoids scanning every conversation twice)
    const filteredEntries = [];
    for (const conv of cachedConversations) {
      if (!query) {
        filteredEntries.push({ item: conv, snippet: "" });
        continue;
      }
      if ((conv.title || "").toLowerCase().includes(query)) {
        filteredEntries.push({ item: conv, snippet: "" });
        continue;
      }
      const snippet = getSearchMatchSnippet(conv, query);
      if (snippet) {
        filteredEntries.push({ item: conv, snippet });
      }
    }
    filteredEntries.sort((a, b) => {
      const aPin = pinnedConvIds.has(String(a.item.id)) ? 1 : 0;
      const bPin = pinnedConvIds.has(String(b.item.id)) ? 1 : 0;
      if (aPin !== bPin) return bPin - aPin;
      return (Number(b.item.updatedAt) || 0) - (Number(a.item.updatedAt) || 0);
    });

    if (!filteredEntries.length) {
      const empty = document.createElement("div");
      empty.className = "account-empty";
      empty.textContent = query
        ? t("emptySearch")
        : chatMode === "task"
          ? t("emptyTasks")
          : t("emptyChats");
      historyList.append(empty);
      return;
    }

    const fragment = document.createDocumentFragment();
    for (const { item, snippet } of filteredEntries) {
      const itemId = String(item.id);
      const isDeleting = deletingIds.has(itemId);
      const isBusyConv = Boolean(activeSend && String(activeSend.convId) === itemId);
      const isPinned = pinnedConvIds.has(itemId);
      const row = document.createElement("div");
      row.className = "account-history-row" + (isPinned ? " is-pinned" : "");

      if (renamingConvId === itemId) {
        const form = document.createElement("form");
        form.className = "account-history-rename-form";
        const input = document.createElement("input");
        input.type = "text";
        input.className = "account-history-rename-input";
        input.value = item.title || "";
        input.maxLength = 120;
        input.setAttribute("aria-label", t("renameConv"));
        const saveBtn = document.createElement("button");
        saveBtn.type = "submit";
        saveBtn.className = "account-history-act-btn is-save";
        saveBtn.textContent = "✓";
        saveBtn.setAttribute("aria-label", t("renameSave"));
        saveBtn.title = t("renameSave");
        const cancelBtn = document.createElement("button");
        cancelBtn.type = "button";
        cancelBtn.className = "account-history-act-btn";
        cancelBtn.textContent = "×";
        cancelBtn.setAttribute("aria-label", t("renameCancel"));
        cancelBtn.title = t("renameCancel");
        cancelBtn.addEventListener("click", () => {
          renamingConvId = null;
          renderHistoryList();
        });
        input.addEventListener("keydown", ev => {
          if (ev.key === "Escape") {
            ev.preventDefault();
            renamingConvId = null;
            renderHistoryList();
          }
        });
        form.addEventListener("submit", ev => {
          ev.preventDefault();
          saveRenamedConversation(itemId, input.value);
        });
        form.append(input, saveBtn, cancelBtn);
        row.append(form);
        fragment.append(row);
        requestAnimationFrame(() => {
          input.focus({ preventScroll: true });
          input.select();
        });
        continue;
      }

      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "account-history-open";
      openBtn.dataset.convId = itemId;
      openBtn.disabled = isDeleting;
      if (activeConversation && String(activeConversation.id) === itemId) {
        openBtn.setAttribute("aria-current", "true");
      }
      const copyWrap = document.createElement("span");
      copyWrap.className = "account-history-copy";
      const label = document.createElement("span");
      label.className = "account-history-title";
      label.textContent = (isPinned ? "★ " : "◷　") + (item.title || t("historyFallback"));
      copyWrap.append(label);
      if (snippet) {
        const snipEl = document.createElement("em");
        snipEl.className = "account-history-snippet";
        snipEl.textContent = snippet;
        copyWrap.append(snipEl);
      }
      const time = document.createElement("small");
      time.textContent = formatDate(item.updatedAt);
      openBtn.append(copyWrap, time);

      const actWrap = document.createElement("span");
      actWrap.className = "account-history-actions";

      const pinBtn = document.createElement("button");
      pinBtn.type = "button";
      pinBtn.className = "account-history-pin" + (isPinned ? " is-pinned" : "");
      pinBtn.dataset.convId = itemId;
      pinBtn.textContent = isPinned ? "★" : "☆";
      pinBtn.disabled = isDeleting;
      const pinTip = isPinned ? t("unpinConv") : t("pinConv");
      pinBtn.setAttribute("aria-label", pinTip);
      pinBtn.title = pinTip;

      const renameBtn = document.createElement("button");
      renameBtn.type = "button";
      renameBtn.className = "account-history-rename";
      renameBtn.dataset.convId = itemId;
      renameBtn.textContent = "✎";
      renameBtn.disabled = isDeleting || isBusyConv;
      renameBtn.setAttribute("aria-label", t("renameConv"));
      renameBtn.title = t("renameConv");

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "account-history-delete";
      delBtn.dataset.convId = itemId;
      delBtn.textContent = "×";
      delBtn.disabled = isDeleting || isBusyConv;
      delBtn.setAttribute("aria-label", t("deleteAria"));
      delBtn.title = t("deleteAria");

      actWrap.append(pinBtn, renameBtn, delBtn);
      row.append(openBtn, actWrap);
      fragment.append(row);
    }
    historyList.append(fragment);
    historyList.scrollTop = prevScrollTop;
  }

  historyList?.addEventListener("click", event => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const pinBtn = target.closest(".account-history-pin");
    if (pinBtn && historyList.contains(pinBtn)) {
      event.stopPropagation();
      const convId = pinBtn.dataset.convId;
      if (convId) togglePinConversation(convId);
      return;
    }
    const renameBtn = target.closest(".account-history-rename");
    if (renameBtn && historyList.contains(renameBtn)) {
      event.stopPropagation();
      const convId = renameBtn.dataset.convId;
      if (convId) {
        renamingConvId = convId;
        renderHistoryList();
      }
      return;
    }
    const delBtn = target.closest(".account-history-delete");
    if (delBtn && historyList.contains(delBtn)) {
      event.stopPropagation();
      const convId = delBtn.dataset.convId;
      if (convId) openDeleteDialog(convId, delBtn);
      return;
    }
    const openBtn = target.closest(".account-history-open");
    if (openBtn && historyList.contains(openBtn)) {
      const convId = openBtn.dataset.convId;
      if (convId) openConversationById(convId);
    }
  });

  const historyCacheByMode = { chat: null, task: null };

  let modeHistoryTimer;
  async function refreshHistory() {
    clearTimeout(modeHistoryTimer);
    if (!currentUser) return;
    const reqSeq = ++historyRequestSeq;
    const requestedMode = chatMode;
    try {
      const data = await apiRequest("/api/conversations?mode=" + encodeURIComponent(requestedMode));
      if (!currentUser || reqSeq !== historyRequestSeq || requestedMode !== chatMode) return;
      const fetched = Array.isArray(data.conversations) ? data.conversations : [];
      const fetchedIds = new Set(fetched.map(c => String(c.id)));
      const prevModeList = Array.isArray(historyCacheByMode[requestedMode]) ? historyCacheByMode[requestedMode] : cachedConversations;
      const localNewer = prevModeList.filter(
        c => !fetchedIds.has(String(c.id)) && ((activeSend && String(activeSend.convId) === String(c.id)) || (activeConversation && String(activeConversation.id) === String(c.id)))
      );
      const merged = [...localNewer, ...fetched];
      historyCacheByMode[requestedMode] = merged;
      cachedConversations = merged;
      renderHistoryList();
    } catch (error) {
      if (!currentUser || reqSeq !== historyRequestSeq || requestedMode !== chatMode) return;
      if (!cachedConversations.length) renderHistoryList();
      if (chatStatus && !isSending) chatStatus.textContent = error.message;
    }
  }

  function startNewConversation() {
    stopAllVoice({ cancel: true });
    stopActiveTts();
    editingUserMsgIndex = null;
    closeComposerPopovers();
    activeConversation = null;
    if (activeSend && activeSend.isNew) {
      activeSend.hiddenByNewChat = true;
    }
    failedTurns.delete(getPendingKey(chatMode, null, true));
    pendingTurn = null;
    if (chatStatus) {
      if (isSending && activeSend && !activeSend.saving) {
        chatStatus.textContent = activeSend.mode === "task" ? t("waitingTask") : t("waitingChat");
      } else {
        chatStatus.textContent = t("idleStatus");
      }
    }
    renderThread({ loading: false });
    syncActiveHistorySelection();
    if (promptInput) {
      promptInput.value = "";
      modeDrafts[chatMode] = "";
      promptInput.style.height = "auto";
      syncPromptCharCounter();
      if (!matchMedia("(pointer: coarse)").matches && !promptInput.disabled) promptInput.focus();
    }
    clearPendingAttachments();
    renderPendingAttachments();
    updateSendButtonState();
    closeDrawer(false);
  }

  function switchChatMode(nextMode) {
    if ((nextMode !== "chat" && nextMode !== "task") || nextMode === chatMode) return;
    stopAllVoice({ cancel: true });
    stopActiveTts();
    editingUserMsgIndex = null;
    renamingConvId = null;
    if (cmdDialog.open) cmdDialog.close();
    closeComposerPopovers();
    if (promptInput) modeDrafts[chatMode] = promptInput.value;
    modeAttachments[chatMode] = pendingAttachments.slice();
    historyCacheByMode[chatMode] = cachedConversations.slice();
    chatMode = nextMode;
    pendingAttachments = (modeAttachments[chatMode] || []).slice();
    activeConversation = null;
    pendingTurn = failedTurns.get(getPendingKey(chatMode, null, true)) || null;
    cachedConversations = Array.isArray(historyCacheByMode[chatMode]) ? historyCacheByMode[chatMode].slice() : [];
    if (searchInput) searchInput.value = "";
    renderHistoryList();
    if (promptInput) {
      promptInput.value = modeDrafts[chatMode] || "";
      resizePrompt();
    }
    updateWorkspaceCopy();
    renderThread({ loading: isViewingActiveSend() });
    closeDrawer(false);
    syncSciFiBackdrop({ sweep: true });
    // Invalidate immediately, even while a cached switch is waiting to refresh.
    ++historyRequestSeq;
    clearTimeout(modeHistoryTimer);
    if (historyCacheByMode[chatMode] == null) refreshHistory();
    else modeHistoryTimer = setTimeout(refreshHistory, 160);
  }

  function resetSessionWorkspaceState() {
    ++historyRequestSeq;
    clearTimeout(modeHistoryTimer);
    stopWaitingTimer();
    stopAllVoice({ cancel: true });
    stopActiveTts();
    editingUserMsgIndex = null;
    renamingConvId = null;
    if (cmdDialog.open) cmdDialog.close();
    closeComposerPopovers();
    setSendingState(false);
    chatMode = "chat";
    modeDrafts.chat = "";
    modeDrafts.task = "";
    modeAttachments.chat = [];
    modeAttachments.task = [];
    attachEpoch += 1;
    pendingAttachments = [];
    renderPendingAttachments();
    if (promptInput) {
      promptInput.value = "";
      promptInput.style.height = "auto";
    }
    if (searchInput) searchInput.value = "";
    activeConversation = null;
    clearAllFailedTurns();
    cachedConversations = [];
    historyCacheByMode.chat = null;
    historyCacheByMode.task = null;
    deletingIds.clear();
    deletedConvIds.clear();
    saveQueueByConvId.clear();
    updateSendButtonState();
  }

  function activateWorkspace(user) {
    currentUser = user;
    overlay.hidden = true;
    workspace.hidden = false;
    setBackgroundLock(true);
    try {
      window.scrollTo(0, 0);
    } catch {}
    resetSessionWorkspaceState();
    loadUserPreferences();
    syncSidebar();

    const setText = (selector, value) => {
      const el = q(selector);
      if (el) el.textContent = value;
    };
    const initial = user.username.slice(0, 1).toUpperCase();
    setText("#account-user-label", user.username);
    setText("#account-greeting", user.username);
    setText("#account-avatar", initial);
    setText("#account-avatar-top", initial);

    const sidebarBottom = q(".account-sidebar-bottom");
    let adminLink = q("#chatdog-admin-link");
    if (user.role === "admin") {
      if (!adminLink && sidebarBottom) {
        adminLink = document.createElement("a");
        adminLink.id = "chatdog-admin-link";
        adminLink.className = "account-admin-link";
        adminLink.href = location.pathname.startsWith("/api/app") ? "/api/admin" : "/admin";
        sidebarBottom.insertBefore(adminLink, sidebarBottom.firstChild);
      }
      if (adminLink) {
        scheduleAdminPrewarm(adminLink.href);
      }
    } else {
      if (adminLink) adminLink.remove();
      destroyAdminOverlay();
    }

    // Zero-reload cinema-video SPA transition for Admin Studio
    if (adminLink && adminLink.dataset.transitionReady !== "true") {
      adminLink.dataset.transitionReady = "true";
      const warmOnIntent = () => {
        if (shouldPrewarmHeavyMedia()) prewarmRouteTransitionVideo();
        ensureAdminOverlayMounted(adminLink.href).catch(() => {});
      };
      adminLink.addEventListener("pointerenter", warmOnIntent, { passive: true });
      adminLink.addEventListener("focus", warmOnIntent, { passive: true });
      adminLink.addEventListener("click", (e) => {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        openAdminOverlay(adminLink.href);
      });
    }

    updateWorkspaceCopy();
    syncSciFiBackdrop();
    renderThread();
    refreshHistory();
    workspace.scrollTop = 0;
  }
  function createLandscape(glCanvas, bgRoot, quality) {
      if (!glCanvas) return { active: false, resize() {}, render() {} };
      const VERT_SRC = `
precision highp float;
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;
      const SCENE_FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUv;

uniform vec2 uRes;
uniform float uTime;
uniform float uMode;
uniform float uExtended;
uniform float uEnergy;
uniform float uWarp;
uniform float uLight;
uniform vec2 uPointer;
uniform float uFocusY;
uniform float uQuality;
uniform float uDirect;
uniform float uReading;
// CPU-precomputed per-frame aurora drift & meridian camera parameters
uniform vec4 uAuroraPhase;
uniform vec2 uAuroraDrift;
uniform float uScanPos;
uniform float uScanGlow;
uniform vec2 uTerrainOffset;
uniform float uMesh;

mat2 rot2(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm2(vec2 p) {
  mat2 m = mat2(0.80, -0.60, 0.60, 0.80);
  float v = 0.62 * vnoise(p);
  p = m * p * 2.04 + vec2(17.3, 11.7);
  v += 0.38 * vnoise(p);
  return v;
}

float fbm3(vec2 p) {
  float v = 0.0;
  float amp = 0.54;
  mat2 m = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 3; i++) {
    v += amp * vnoise(p);
    p = m * p * 2.04 + vec2(17.3, 11.7);
    amp *= 0.48;
  }
  return v;
}

vec4 hexCoords(vec2 uv) {
  vec2 r = vec2(1.0, 1.7320508);
  vec2 h = r * 0.5;
  vec2 a = mod(uv, r) - h;
  vec2 b = mod(uv - h, r) - h;
  vec2 gv = dot(a, a) < dot(b, b) ? a : b;
  vec2 id = uv - gv;
  float d = max(abs(gv.x), dot(abs(gv), vec2(0.5, 0.8660254)));
  return vec4(d, 0.5 - d, id.x, id.y);
}

vec3 polarStarField(vec2 uv, float t, float energy, float layers) {
  vec3 stars = vec3(0.0);
  for (int layer = 0; layer < 2; layer++) {
    if (float(layer) >= layers) break;
    float sc = layer == 0 ? 11.5 : 21.0;
    vec2 g = uv * sc + vec2(float(layer) * 19.3 + t * (layer == 0 ? 0.006 : 0.003), float(layer) * 7.1);
    vec2 gv = fract(g) - 0.5;
    vec2 id = floor(g);
    vec2 rnd = hash22(id);
    if (rnd.x < (layer == 0 ? 0.42 : 0.54)) continue;
    vec2 d = gv - (rnd - 0.5) * 0.72;
    float dist2 = dot(d, d);
    float invD = inversesqrt(max(0.00001, dist2));
    float dist = dist2 * invD;
    float sz = mix(0.012, 0.036, pow(max(0.0001, (rnd.x - 0.42) / 0.58), 2.8));
    float tw = 0.62 + 0.38 * sin(t * (0.95 + rnd.y * 1.9 + energy * 0.85) + rnd.x * 52.0);
    float core = 1.0 - smoothstep(0.0, sz, dist);
    float halo = exp(-dist * 26.0) * 0.34;
    float crossSpike = 0.0;
    if (rnd.x > 0.90 && layer == 0) {
      crossSpike = (exp(-abs(d.y) * 120.0) * exp(-abs(d.x) * 18.0) + exp(-abs(d.x) * 120.0) * exp(-abs(d.y) * 18.0)) * 0.38;
    }
    vec3 tint = mix(vec3(0.72, 0.88, 1.0), vec3(0.84, 0.98, 0.95), rnd.y);
    tint = mix(tint, vec3(0.86, 0.78, 1.0), step(0.82, rnd.y));
    stars += tint * (core + halo + crossSpike) * tw * (layer == 0 ? 0.82 : 0.46);
  }
  return stars;
}

// =========================================================================
// WORLD 0 (CHAT): VOLUMETRIC AURORA SILK (Polar Night Silk Curtains)
// =========================================================================
// Evaluates one sweeping, optically striated northern-lights ribbon sheet.
vec4 evalAuroraRibbon(vec2 p, float baseY, float slope, float amp, float freq, float phase, float thickness, float t, float detail, vec3 lowCol, vec3 highCol) {
  float wave = sin(p.x * freq + phase) * amp
    + sin(p.x * (freq * 1.83) - phase * 0.62) * (amp * 0.38)
    + cos(p.x * (freq * 0.58) + phase * 0.41) * (amp * 0.44);
  float warp = fbm2(vec2(p.x * 1.25 + phase * 0.32, p.y * 0.65 - t * 0.045));
  float ribbonY = baseY + p.x * slope + wave + (warp - 0.5) * amp * 1.25;

  // Asymmetric borealis curtain profile: luminous lower edge fading gracefully upward
  float dy = p.y - ribbonY;
  float upH = thickness * (1.25 + 0.55 * warp);
  float downH = thickness * 0.30;
  float lowerMask = smoothstep(-downH, 0.018, dy);
  float upperFade = exp(-max(0.0, dy) / max(0.04, upH));
  float sheet = lowerMask * upperFade;

  // Fine vertical magnetic-field ray striations for silky volumetric northern-lights depth
  float rayX = p.x * (6.2 + freq * 1.45) + warp * 2.45 + sin(t * 0.16 + phase) * 0.35;
  float rayN = detail > 0.25
    ? fbm3(vec2(rayX, dy * 1.15 - t * 0.13))
    : fbm2(vec2(rayX, dy * 1.15 - t * 0.13));
  float fineCurtain = 0.55 + 0.45 * sin(rayX * 3.1 + rayN * 3.6);
  float striations = 0.34 + 0.88 * smoothstep(0.20, 0.84, rayN) * fineCurtain;
  float silkEdge = exp(-abs(dy) * (16.5 / max(0.18, thickness))) * (0.48 + 0.52 * rayN);

  // Softly blend luminous mint-cyan oxygen base into high-altitude indigo-violet emission
  float altMix = smoothstep(0.0, upH * 0.92, max(0.0, dy));
  vec3 tint = mix(lowCol, highCol, altMix);
  float crest = smoothstep(0.0, 0.58, silkEdge);
  tint = mix(tint, mix(lowCol, vec3(0.74, 0.98, 0.96), 0.42), crest * 0.42);

  float density = clamp(sheet * striations * 0.78 + silkEdge * 0.52, 0.0, 1.25);
  return vec4(tint * density, clamp(sheet * 0.58 + silkEdge * 0.26, 0.0, 0.90));
}

// Meteor paths use viewport coordinates for framing and pixel-isotropic distances.
vec3 meteorTrail(vec2 uv, float clock, float seed) {
  float slot = floor(clock);
  float age = fract(clock)*3.1;
  if (age > 1.0) return vec3(0.);
  vec2 r = hash22(vec2(mod(slot,8.),seed));
  float dir = r.x < .5 ? 1. : -1.;
  vec2 start = vec2(.5-dir*(.23+.2*r.y),.95-.12*r.x);
  vec2 travel = vec2(dir*(.32+.21*r.x),-.22-.14*r.y);
  vec2 metric = uRes/min(uRes.x,uRes.y);
  vec2 head = (start+travel*age-uv)*metric;
  vec2 axis = normalize(travel*metric);
  float along = clamp(dot(head,axis),0.,min(.34,age*length(travel*metric)));
  float tail = exp(-along*12.);
  vec2 offset = head-axis*along;
  float d = length(offset);
  if (d > .042) return vec3(0.);
  float width = max(.00065,.85/min(uRes.x,uRes.y));
  float life = smoothstep(0.,.09,age)*(1.-smoothstep(.54,1.,age));
  vec3 ice = mix(vec3(.23,.58,1.),vec3(1.,.81,.56),step(.71,r.y));
  return life*(ice*tail*(2.8*exp(-d/width)+.31*exp(-d*235.))+
    vec3(1.,.96,.84)*(3.8*exp(-length(head)*480.)+.32*exp(-length(head)*88.)));
}

float alpineRidge(float x,float seed) {
  float ridges = 1.-abs(2.*fbm3(vec2(x*5.1,seed))-1.);
  float peaks = .55+.45*cos(x*10.+seed);
  return (.037+.104*peaks+.067*ridges+.014*vnoise(vec2(x*95.,seed)))
    *(.34+.66*smoothstep(.015,.66,abs(x)));
}

vec3 renderChatWorld(vec2 p, vec2 uv01, float t, float energy, float light) {
  float cycle = uAuroraDrift.x;
  float a = cycle*6.28318530718;
  float horizon = .32+.003*sin(2.*a);
  float lake = horizon-uv01.y;
  vec2 sky = uv01;
  float ripple = 0.;
  if (lake > 0.) {
    float warp = 1./(.062+lake);
    vec2 q = vec2((uv01.x-.5)*warp*3.,warp*9.);
    ripple = vnoise(q+vec2(sin(a),cos(a)*2.))-.5;
    ripple += .36*sin(q.y*3.+5.*a+q.x*1.7);
    sky.y = horizon+lake*(1.42+0.15*cos(a)) + ripple*(.012+.15*lake);
    sky.x += .012*ripple;
  }
  vec2 ptr = uPointer * vec2(1.0,-1.0);
  p = (sky-vec2(.5,.50))*vec2(uRes.x/uRes.y,1.);
  p.x += .016*sin(a);
  t = 5.*sin(a)+2.*cos(2.*a);
  float spd = 1.0;
  float skyHeight = sky.y-horizon;
  vec3 meteor = meteorTrail(sky,cycle*8.+.035,4.1)
              + meteorTrail(sky,cycle*8.+.64,17.7)*.48;

  // Serene deep polar-night sky gradient (rich midnight navy, never harsh pure black!)
  float skyGrad = clamp(sky.y, 0.0, 1.0);
  vec3 zenith = vec3(0.011, 0.020, 0.056);
  vec3 midSky = vec3(0.017, 0.036, 0.088);
  vec3 horiz = vec3(0.024, 0.068, 0.126);
  vec3 col = mix(horiz, midSky, smoothstep(0.0, 0.52, skyGrad));
  col = mix(col, zenith, smoothstep(0.36, 1.0, skyGrad));

  // Soft outer corner nebula aura so edges feel cinematic & spacious
  float qBase = fbm2(p * 1.12 + vec2(t * 0.022, -t * 0.014) + ptr * 0.06);
  float outerNeb = smoothstep(0.28, 0.92, fbm2(p * 1.65 + vec2(1.5 * qBase - t * 0.018, 1.1 * (1.0 - qBase))));
  float sideFraming = smoothstep(0.18, 0.95, length(p * vec2(0.86, 1.05)));
  col += vec3(0.035, 0.092, 0.24) * outerNeb * (0.34 + 0.34 * sideFraming);
  col += vec3(0.095, 0.055, 0.22) * smoothstep(0.36, 0.90, qBase) * sideFraming * 0.36;

  // Crisp polar starfield across the upper sky (occluded softly where curtains thicken)
  vec3 stars = polarStarField(p * 0.92 - ptr * 0.035, t, energy, uQuality > 0.2 ? 2.0 : 1.0);
  float starSky = smoothstep(-0.32, 0.42, p.y);
  col += stars * 1.65 * (0.36 + 0.64 * starSky) * (0.62 + 0.38 * sideFraming);

  // 4 layered Volumetric Aurora Silk curtains framing top & flanks gracefully
  vec3 auroraAcc = vec3(0.0);
  float auroraAlpha = 0.0;

  // Layer 1: High-altitude indigo-violet sweeping veil (far depth)
  vec2 p1 = p - ptr * 0.035;
  vec4 r1 = evalAuroraRibbon(
    p1, 0.30, -0.10, 0.14, 1.38, uAuroraPhase.x, 0.36, t * spd, uQuality,
    vec3(0.20, 0.46, 0.96), vec3(0.42, 0.24, 0.88)
  );
  auroraAcc += r1.rgb * (0.48 + 0.16 * energy);
  auroraAlpha = max(auroraAlpha, r1.a * 0.55);

  // Layer 2: Primary glacial emerald-cyan sweeping silk curtain (hero arc)
  vec2 p2 = p - ptr * 0.068;
  vec4 r2 = evalAuroraRibbon(
    p2, 0.18, 0.13, 0.16, 1.72, uAuroraPhase.y, 0.33, t * spd, uQuality,
    vec3(0.08, 0.88, 0.78), vec3(0.28, 0.40, 0.96)
  );
  auroraAcc += r2.rgb * (0.86 + 0.24 * energy);
  auroraAlpha = max(auroraAlpha, r2.a * 0.74);

  // Layer 3: Flanking lower teal-seafoam silk ribbon drifting softly around left/right edges
  vec2 p3 = p - ptr * 0.095;
  vec4 r3 = evalAuroraRibbon(
    p3, -0.026, -0.16, 0.13, 2.05, uAuroraPhase.z, 0.25, t * spd, uQuality * 0.5,
    vec3(0.06, 0.78, 0.82), vec3(0.22, 0.44, 0.96)
  );
  auroraAcc += r3.rgb * (0.62 + 0.18 * energy) * smoothstep(0.08, 0.74, abs(p.x) + 0.18);
  auroraAlpha = max(auroraAlpha, r3.a * 0.58);

  // Layer 4: Delicate shimmering violet-cyan silk wisp high above (parallax foreground)
  if (uQuality > 0.25) {
    vec2 p4 = p - ptr * 0.12;
    vec4 r4 = evalAuroraRibbon(
      p4, 0.39, 0.06, 0.11, 2.28, uAuroraPhase.w, 0.26, t * spd, 0.0,
      vec3(0.22, 0.88, 0.92), vec3(0.56, 0.34, 0.94)
    );
    auroraAcc += r4.rgb * (0.48 + 0.16 * energy);
  }

  // Calm center reading sanctuary: keeps "你好，Hayden" & chat messages crisp and restful
  vec2 cDelta = p * vec2(0.86, 1.18);
  float centerQuiet = 1.0 - exp(-dot(cDelta, cDelta) * 2.65);
  float sanctuaryMask = mix(0.32, 1.0, centerQuiet);
  // Subtle further softening when reading an active multi-turn conversation thread
  sanctuaryMask *= mix(1.0, 0.78, uReading * (1.0 - centerQuiet));

  // Attenuate starfield lightly behind dense aurora ribbons for realistic optical depth
  col = mix(col, col * 0.62, auroraAlpha * sanctuaryMask * 0.45);
  col += auroraAcc * sanctuaryMask * (0.86 + energy * 0.18);

  // A pearl crescent and its halo share the reflected view.
  vec2 moon = (sky-vec2(.758,.777))*vec2(uRes.x/uRes.y,1.);
  float md = length(moon);
  float disc = (1.-smoothstep(.034,.0355,md))*smoothstep(.030,.0315,length(moon-vec2(.012,.009)));
  col += vec3(.68,.9,1.)*(disc*1.65+.23*exp(-md*12.)+.23*exp(-abs(md-.034)*115.));
  col += meteor;
  col += vec3(.09,.27,.36)*exp(-abs(skyHeight)*10.);
  float x = p.x+ptr.x*.028;
  float hidden = 0.;
  if (skyHeight < .26) {
    for(int i=0;i<3;i++) {
      float f=float(i);
      float z=x*(1.+f*.26)+f*.53+.009*f*sin(a);
      float ridge=alpineRidge(z,3.7+f*5.)*(1.-f*.31);
      float below=ridge-skyHeight;
      float mask=smoothstep(-.001,.001,below);
      float rock=fbm3(vec2(z*51.+skyHeight*17.,skyHeight*8.+f));
      float snow=smoothstep(.44,.70,rock+.18-below*6.)*smoothstep(.018,.085,ridge);
      vec3 mountain=mix(vec3(.083,.132,.232),vec3(.009,.024,.058),f*.5);
      mountain+=vec3(.21,.34,.43)*snow*(1.-.42*f);
      mountain+=vec3(.05,.094,.119)*exp(-max(0.,skyHeight)*38.);
      col=mix(col,mountain,mask);
      hidden=max(hidden,mask);
    }
  }
  if (light>.001) {
    vec3 daylight=vec3(.86,.931,.996)-auroraAcc*vec3(.37,.18,.06);
    daylight=mix(daylight,vec3(.47,.61,.72)+col*.59,hidden);
    daylight-=vec3(.48,.30,.13)*min(1.,meteor.g+disc)*(1.-hidden);
    col=mix(col,daylight,light);
  }
  if (lake>0.) {
    float fresnel=exp(-lake*3.6);
    vec3 deep=mix(vec3(.009,.032,.073),vec3(.53,.74,.82),light);
    col=mix(deep,col,.23+.61*fresnel);
    col+=vec3(.12,.38,.42)*smoothstep(.38,.74,ripple)*(.24+fresnel);
  }
  col+=vec3(.07,.14,.17)*exp(-abs(lake)*80.);
  return mix(col,mix(vec3(.023,.049,.092),vec3(.95,.98,1.),light),
             uReading*.54*exp(-dot(p,p)*6.));
}

// WORLD 1 (TASK): ASTRAL VIOLET MEADOW — INSTANCED GRASS AND WILDFLOWERS
// Low-angle FPV camera + subtle breathing sway, 3D modeled grass/weeds/wildflowers
// with physical wind waves & cold moonlight rim light, rolling misty hills,
// deep purple-indigo HDR night sky, slowly rotating stars, nebulae & Milky Way.
// =========================================================================
// Smooth natural central swale guiding the forward focal line through the meadow.
float meadowPathCenter(float z) {
  return sin(z * 0.115) * 0.95 + sin(z * 0.048 + 1.1) * 0.55;
}

// Multi-harmonic rolling highland ridge profile with organic FBM micro-roughness.
float meadowHillLine(float x, float freq, float seed, float amp) {
  float h = sin(x * freq + seed) * 0.48
    + sin(x * freq * 2.17 - seed * 0.7) * 0.28
    + cos(x * freq * 3.92 + seed * 1.4) * 0.14
    + (fbm2(vec2(x * freq * 2.6 + seed, seed * 1.7)) - 0.5) * 0.34;
  return (h * 0.5 + 0.5) * amp;
}

// Kept as helper alias for perf marker contract; models 3D undulating meadow knolls.
float polarRidgeHeight(vec2 xz) {
  float swaleX = meadowPathCenter(xz.y);
  float dSwale = abs(xz.x - swaleX);
  float flankLift = smoothstep(0.55, 4.6, dSwale);
  float knoll = fbm2(xz * 0.18 + vec2(2.4, 5.1)) * 0.68
    + 0.32 * sin(xz.x * 0.26 + xz.y * 0.15);
  return (knoll - 0.34) * (0.35 + 0.65 * flankLift);
}

// High-contrast 3-layer 4K pinpoint HDR starfield with Planckian colors & horizon scintillation.
vec3 astralStarField(vec2 uv, float galDensity, float altFade, float t, float energy, float layers) {
  vec3 stars = vec3(0.0);
  for (int layer = 0; layer < 3; layer++) {
    if (float(layer) >= layers) break;
    // Fine astrophotography grid scales for razor-sharp 1-2px diamond pinpoints (no cotton-ball blobs)
    float sc = layer == 0 ? 32.0 : (layer == 1 ? 64.0 : 118.0);
    vec2 g = uv * sc + vec2(float(layer) * 23.7, float(layer) * 11.3);
    vec2 gv = fract(g) - 0.5;
    vec2 id = floor(g);
    vec2 rnd = hash22(id);
    float thresh = layer == 0 ? 0.66 : (layer == 1 ? mix(0.68, 0.34, galDensity) : mix(0.76, 0.22, galDensity));
    if (rnd.x < thresh) continue;

    vec2 d = gv - (rnd - 0.5) * 0.72;
    float dist2 = dot(d, d);
    float invD = inversesqrt(max(0.000006, dist2));
    float dist = dist2 * invD;

    float mag = clamp((rnd.x - thresh) / max(0.06, 1.0 - thresh), 0.0, 1.0);
    float magCurve = pow(max(0.0001, mag), layer == 0 ? 3.0 : 2.3);
    float sz = mix(0.010, layer == 0 ? 0.028 : 0.020, magCurve);

    // Subtle atmospheric scintillation (steadier near zenith, livelier near horizon)
    float scintAmp = mix(0.30, 0.12, altFade);
    float tw = (1.0 - scintAmp) + scintAmp * sin(t * (4.0 + floor(rnd.y * 9.0)) + rnd.x * 61.0);

    float core = 1.0 - smoothstep(0.0, sz, dist);
    float halo = exp(-dist * (layer == 0 ? 58.0 : 76.0)) * (0.18 + 0.26 * magCurve);
    float airy = 0.0;
    if (layer == 0 && mag > 0.88) {
      airy = (exp(-abs(d.y) * 210.0) * exp(-abs(d.x) * 32.0) + exp(-abs(d.x) * 210.0) * exp(-abs(d.y) * 32.0)) * 0.36;
    }

    // Realistic stellar Kelvin palette: O/B ice-blue, A diamond-white, soft violet, G/K warm gold
    vec3 tint = mix(vec3(0.68, 0.84, 1.0), vec3(0.98, 0.98, 1.0), smoothstep(0.0, 0.55, rnd.y));
    tint = mix(tint, vec3(0.88, 0.78, 1.0), smoothstep(0.55, 0.82, rnd.y) * 0.62);
    tint = mix(tint, vec3(1.0, 0.86, 0.68), step(0.88, rnd.y) * 0.80);

    float gain = layer == 0 ? (1.85 + magCurve * 1.55) : (layer == 1 ? 0.95 : 0.52);
    stars += tint * (core * 1.45 + halo + airy) * tw * gain;
  }
  return stars;
}

// The nebula and stars rotate together. Bake their radiance once on first use.
uniform sampler2D uGalaxy;
uniform vec2 uAtlasSize;
uniform vec2 uBake;
vec4 galaxy(vec2 celP, float skyT, float t, float energy) {
    // Arching Milky Way galactic plane framed gracefully across the upper sky
    vec2 galShift = celP - vec2(0.02, 0.27);
    vec2 galUV = rot2(-0.48) * galShift;
    galUV.y += galUV.x * galUV.x * 0.24;

    float galSpine = exp(-(galUV.y * galUV.y) * 22.0);
    float galHalo = exp(-(galUV.y * galUV.y) * 5.8);
    float coreBulge = exp(-((galUV.x - 0.16) * (galUV.x - 0.16)) * 2.8) * galHalo;

    // Multi-octave filamentary galactic clouds & sharp ridged Great Rift dark dust lanes
    float mwWarp = fbm2(galUV * vec2(2.6, 4.2) + vec2(3.1, 7.4));
    float starCloud = uQuality > 0.25
      ? fbm3(galUV * vec2(4.4, 8.6) + vec2(mwWarp * 1.35, -mwWarp * 0.95))
      : fbm2(galUV * vec2(4.4, 8.6) + vec2(mwWarp * 1.35, -mwWarp * 0.95));
    float riftA = vnoise(galUV * vec2(6.5, 16.0) + vec2(mwWarp * 2.1 + 5.2, 2.8));
    float riftB = vnoise(galUV * vec2(13.5, 31.0) - vec2(mwWarp * 1.5, 4.1));
    float sharpDust = (1.0 - abs(riftA * 2.0 - 1.0)) * 0.65 + riftB * 0.35;

    float riftSpine = exp(-(galUV.y * galUV.y) * 68.0);
    float darkRift = smoothstep(0.40, 0.78, sharpDust) * riftSpine;

    // Crisp 4K unresolved micro-star granulation inside galactic star clouds
    float fineGranule = vnoise(galUV * 95.0 + mwWarp * 3.0) * 0.5 + vnoise(galUV * 195.0) * 0.5;
    float cloudLuma = smoothstep(0.28, 0.86, starCloud) * (0.58 + 0.68 * fineGranule);

    vec3 mwCol = vec3(0.065, 0.078, 0.185) * galHalo * (0.32 + 0.68 * starCloud);
    mwCol += vec3(0.18, 0.15, 0.34) * galSpine * cloudLuma * 0.95;
    mwCol += vec3(0.28, 0.21, 0.38) * coreBulge * cloudLuma * 0.82;

    // Subtle deep violet-rose H-alpha & cobalt reflection nebula filaments
    float nebKnotA = smoothstep(0.52, 0.90, fbm2(galUV * vec2(4.6, 6.8) + vec2(11.4, 4.1)));
    float nebKnotB = smoothstep(0.54, 0.90, fbm2(galUV * vec2(5.2, 7.4) + vec2(21.7, 9.3)));
    mwCol += vec3(0.20, 0.052, 0.25) * nebKnotA * galHalo * 0.52;
    mwCol += vec3(0.045, 0.125, 0.30) * nebKnotB * galHalo * 0.48;

    // Carve high-contrast dark dust filaments through the Milky Way spine
    mwCol *= (1.0 - darkRift * 0.86);



    // 3-layer razor-sharp pinpoint HDR starfield rotating slowly with the cosmos
    float starLayers = uQuality > 0.6 ? 3.0 : (uQuality > 0.2 ? 2.0 : 1.0);
    vec3 stars = astralStarField(celP * 1.04, clamp(galHalo, 0.0, 1.0), skyT, t, energy, starLayers);
    stars *= (1.0 - darkRift * 0.52);
    return vec4(mwCol+stars,clamp(max(stars.r,max(stars.g,stars.b)),0.,1.));

}

vec3 renderTaskWorld(vec2 pIn, vec2 uv01, float t, float energy, float light) {
  vec2 ptr = uPointer * vec2(1.0, -1.0);

  // 1. Low-angle stabilized first-person camera with ultra-subtle organic breathing sway
  float walkZ = uTerrainOffset.y;
  t = walkZ * 0.2617993878;
  ptr *= 0.0;
  float breathY = sin(t * 6.0) * 0.0034 + sin(t * 3.0 + 0.85) * 0.0017;
  float breathX = sin(t * 3.0) * 0.014 + cos(t * 4.0) * 0.006;
  float breathRoll = sin(t * 2.0 + 0.4) * 0.0042;
  vec2 p = rot2(breathRoll) * pIn;
  float horizY = -0.082 + ptr.y * 0.026 + breathY;
  float dy = p.y - horizY;

  // 2. Vast Deep Purple & Midnight-Indigo HDR Night Sky (true high-contrast dark astrophotography tone)
  vec3 zenith = vec3(0.006, 0.008, 0.030);
  vec3 midIndigo = vec3(0.020, 0.013, 0.068);
  vec3 lowerViolet = vec3(0.052, 0.032, 0.122);
  vec3 horizMistCol = vec3(0.078, 0.062, 0.155);
  float skyT = clamp((p.y - horizY) * 1.62, 0.0, 1.0);
  vec3 col = mix(horizMistCol, lowerViolet, smoothstep(0.0, 0.24, skyT));
  col = mix(col, midIndigo, smoothstep(0.18, 0.60, skyT));
  col = mix(col, zenith, smoothstep(0.48, 1.0, skyT));

  // Subtle high-altitude cool moonlight directional airglow from upper-left zenith
  vec2 moonOrigin = vec2(-0.46, 0.54) - ptr * 0.02;
  float moonSkyDist = length(p - moonOrigin);
  col += vec3(0.032, 0.052, 0.118) * exp(-moonSkyDist * 2.4) * 0.48;

  // 3. Slowly Rotating Celestial Sphere: Crisp Filamentary Milky Way, Dark Rifts, Nebulae & Stars
  if (dy > -0.035) {
    vec2 skyBase = p - ptr * 0.022;
    vec2 celPole = vec2(-0.62, 0.66);
    vec2 celP = celPole + rot2(sin(t) * 0.015) * (skyBase - celPole);

    vec4 sky;
    if (uAtlasSize.x > 0.) {
      vec2 coord = celP/uAtlasSize + vec2(.5,.10);
      sky = texture2D(uGalaxy,coord);
      sky.rgb *= sky.rgb*4.;
      sky.rgb *= 1. + .15*sky.a*sin(7.*t+celP.x*140.+celP.y*215.);
    } else {
      sky = galaxy(celP,skyT,t,energy);
    }
    col += sky.rgb * smoothstep(0.,.16,dy);

    // Subtle volumetric moonlight mist shafts near low horizon
    if (uQuality > 0.2) {
      float shaftCoord = (p.x - moonOrigin.x) * 3.2 + (p.y - moonOrigin.y) * 1.1;
      float shaftN = fbm2(vec2(shaftCoord * 1.8 - sin(t) * 0.08, p.y * 1.4));
      float shaftMask = smoothstep(0.46, 0.90, shaftN) * exp(-moonSkyDist * 2.3) * (1.0 - smoothstep(0.0, 0.38, skyT));
      col += vec3(0.065, 0.095, 0.185) * shaftMask * 0.24;
    }
  }

  // 4. Three Layered Rolling Distant Highland Ridges Dissolving into Volumetric Mist
  if (abs(dy) < .21) {
  float mFar = horizY + max(0.008, meadowHillLine(p.x - ptr.x * 0.018, 1.75, 0.8, 0.092));
  float mMid = horizY + max(0.005, meadowHillLine(p.x - ptr.x * 0.032, 2.65, 2.4, 0.060));
  float mNear = horizY + max(0.003, meadowHillLine(p.x - ptr.x * 0.048, 3.85, 4.1, 0.036));

  if (p.y < mFar + 0.010) {
    float fMask = 1.0 - smoothstep(mFar - 0.006, mFar + 0.006, p.y);
    vec3 fRidge = mix(vec3(0.056, 0.046, 0.118), vec3(0.074, 0.060, 0.146), smoothstep(horizY, mFar, p.y));
    col = mix(col, fRidge, fMask * 0.88);
  }
  float valleyMist1 = exp(-abs(p.y - (horizY + 0.024)) * 36.0) * (0.65 + 0.35 * vnoise(vec2(p.x * 4.2 - sin(t) * 0.18, 1.7)));
  col = mix(col, vec3(0.086, 0.076, 0.168), clamp(valleyMist1 * 0.38, 0.0, 0.45));

  if (p.y < mMid + 0.008) {
    float mMask = 1.0 - smoothstep(mMid - 0.005, mMid + 0.005, p.y);
    float mRim = exp(-max(0.0, mMid - p.y) * 150.0);
    vec3 mRidge = mix(vec3(0.032, 0.030, 0.080), vec3(0.050, 0.046, 0.112), smoothstep(horizY, mMid, p.y));
    mRidge += vec3(0.10, 0.14, 0.25) * mRim * 0.38;
    col = mix(col, mRidge, mMask * 0.94);
  }
  float valleyMist2 = exp(-abs(p.y - (horizY + 0.005)) * 44.0) * (0.60 + 0.40 * vnoise(vec2(p.x * 5.6 + cos(t) * 0.24, 4.3)));
  col = mix(col, vec3(0.082, 0.080, 0.165), clamp(valleyMist2 * 0.48, 0.0, 0.56));

  if (p.y < mNear + 0.006) {
    float nMask = 1.0 - smoothstep(mNear - 0.004, mNear + 0.004, p.y);
    float nRim = exp(-max(0.0, mNear - p.y) * 180.0);
    vec3 nRidge = mix(vec3(0.015, 0.020, 0.048), vec3(0.028, 0.036, 0.076), smoothstep(horizY - 0.01, mNear, p.y));
    nRidge += vec3(0.11, 0.16, 0.28) * nRim * 0.34;
    col = mix(col, nRidge, nMask * 0.97);
  }

  }
  // 5. Procedural 3D Grass, Wispy Weeds & Perspective Wildflowers + Wind Waves & Volumetric Fog
  float camH = 0.49; // Low-angle FPV camera gliding smoothly right through the living meadow
  if (dy < 0.042) {
    float groundY = max(0.0060, -dy);
    float depth = clamp(camH / groundY, 0.34, 48.0);
    float worldPhase = depth * 0.2617993878 + t;
    float worldZ = sin(worldPhase)*3.82;
    float camOffX = breathX + ptr.x * 0.92;
    float worldX = p.x * depth + camOffX;

    float swell = polarRidgeHeight(vec2(worldX, worldZ));
    float distFog = 1.0 - exp(-depth * 0.075);

    // Physical travelling dual-octave wind waves sweeping diagonally across the 3D grass ocean
    float wavePhaseA = worldX * 0.44 + worldPhase * 2.0 - t * 7.0;
    float wavePhaseB = worldX * 0.18 - worldPhase * 3.0 + t * 4.0;
    float windMacro = sin(wavePhaseA) * 0.64 + cos(wavePhaseB) * 0.36;
    float gustWave = smoothstep(-0.42, 0.88, windMacro);

    // Dense multi-octave undergrowth turf thatch (eliminates flat bare ground gaps!)
    float strandA = vnoise(vec2(worldX * 22.0 + sin(worldPhase)*8.0 + gustWave * 1.1, cos(worldPhase) * 28.6));
    float strandB = vnoise(vec2(worldX * 46.0 + cos(worldPhase)*12.0 - gustWave * 0.8, sin(worldPhase) * 57.3));
    float thatchTex = strandA * 0.62 + strandB * 0.38;
    float patchNoise = fbm2(vec2(worldX * 0.42, worldZ * 0.36));

    vec3 soilAO = vec3(0.007, 0.015, 0.022);
    vec3 denseTurf = mix(vec3(0.018, 0.056, 0.048), vec3(0.032, 0.072, 0.050), patchNoise);
    vec3 windCrestSheen = vec3(0.075, 0.138, 0.182);

    vec3 meadowCol = mix(soilAO, denseTurf, clamp(0.32 + thatchTex * 0.62 + swell * 0.22, 0.0, 1.0));
    meadowCol += vec3(0.012, 0.015, 0.038) * (0.5 + 0.5 * patchNoise);
    meadowCol += windCrestSheen * (gustWave * gustWave) * (0.32 + 0.46 * thatchTex);

    vec3 volFogTone = mix(vec3(0.048, 0.052, 0.115), vec3(0.078, 0.072, 0.156), smoothstep(5.5, 32.0, depth));
    meadowCol = mix(meadowCol, volFogTone, distFog * 0.93);

    // Layered fallback for WebGL 1.
    if (uMesh < 0.5) {
    float sliceStep = 0.375;
    float baseSlice = floor(walkZ / sliceStep);
    float maxSlices = uQuality > 0.6 ? 20.0 : (uQuality > 0.2 ? 15.0 : 10.0);

    for (int si = 22; si >= 1; si--) {
      if (float(si) > maxSlices) continue;
      float rowAnchorZ = (baseSlice + float(si)) * sliceStep;
      float dzBase = rowAnchorZ - walkZ;
      rowAnchorZ = mod(rowAnchorZ,24.0);
      if (dzBase < 0.42) continue;

      float rowScaleBase = 1.0 / dzBase;
      float rowXApprox = p.x * dzBase * 1.24 + camOffX;
      float terrainElev = polarRidgeHeight(vec2(rowXApprox, rowAnchorZ)) * 0.072;
      float rowBaseYApprox = horizY - (camH - terrainElev) * rowScaleBase;

      float nearDetail = 1.0 - smoothstep(0.9, 8.2, dzBase);
      float maxBladeH = mix(0.16, 0.37, nearDetail) * rowScaleBase;
      float hBand = p.y - rowBaseYApprox;
      if (hBand < -0.07 * rowScaleBase || hBand > maxBladeH * 1.24) continue;

      // Natural slightly lower grass swale along center forward sightline (no bare dirt strip!)
      float swaleDist = abs(rowXApprox - meadowPathCenter(rowAnchorZ));
      float swaleOpen = smoothstep(0.08, 1.25, swaleDist);
      float centerScale = mix(0.50, 1.06, swaleOpen);

      float clumpMod = 0.56 + 0.58 * vnoise(vec2(rowXApprox * 0.65, rowAnchorZ * 0.52));
      float botanicalPatch = vnoise(vec2(rowXApprox * 0.26 + 4.2, rowAnchorZ * 0.22));
      float rowFog = 1.0 - exp(-dzBase * 0.108);

      float sliceWindPhase = rowAnchorZ * 0.34 + rowXApprox * 0.44 - t * 7.0;
      float sliceGust = sin(sliceWindPhase) * 0.66 + cos(rowAnchorZ * 0.50 - t * 4.0) * 0.34;
      float gust01 = clamp(sliceGust * 0.5 + 0.5, 0.0, 1.0);
      float windSpecBase = gust01 * gust01 * sqrt(gust01);

      // 2 High-Density Crisscrossing World-Sheared Layers (slender fescue blades + weeds + 3D wildflowers)
      for (int li = 0; li < 2; li++) {
        float fl = float(li);
        float layerHApprox = maxBladeH * (li == 0 ? 0.82 : 1.04);
        float hNorm = clamp(hBand / max(0.002, layerHApprox), 0.0, 1.0);
        // Fast cubic-quadratic arch (h^1.6 approximated in 2 ops: h * sqrt(h)!)
        float hShearCurve = hNorm * sqrt(hNorm);

        // Opposite splay directions between li=0 and li=1 create organic crisscrossing grass tufts
        float layerSplay = li == 0 ? -0.115 : 0.095;
        float swalePart = sign(rowXApprox - meadowPathCenter(rowAnchorZ)) * (1.0 - swaleOpen) * 0.085;
        float worldWindBend = (layerSplay + swalePart + sliceGust * (0.175 + 0.065 * energy)) * hShearCurve;
        float shearedWorldX = rowXApprox - worldWindBend;

        // Higher cell frequency -> slender, hair-fine photorealistic meadow blades instead of chunky leaves
        float cellFreq = (li == 0 ? 25.5 : 20.5) + float(si) * 0.22;
        float rowSeed = hash21(vec2(rowAnchorZ, 3.7 + fl * 6.1));
        float gx = shearedWorldX * cellFreq + rowSeed * 19.0;
        float cellId = floor(gx);
        float cellU = fract(gx) - 0.5;

        vec2 rPair = hash22(vec2(cellId + fl * 5.3, rowAnchorZ * (1.31 + fl * 0.47)));
        float rnd = rPair.x;
        float rnd2 = rPair.y;
        float species = hash21(vec2(cellId * 1.73 + fl * 11.0, rowAnchorZ * 0.89));

        // Per-blade Z-depth jitter breaks any horizontal row alignment
        float dz = max(0.40, dzBase + (rnd2 - 0.5) * sliceStep * 0.90);
        float rowScale = 1.0 / dz;
        float rootY = horizY - (camH - terrainElev) * rowScale;
        float hRel = p.y - rootY;
        if (hRel < 0.0) continue;

        bool isWeedPlume = (li == 1 && species > 0.895 && swaleOpen > 0.28);
        bool isWildflower = (li == 1 && species < 0.078 && swaleOpen > 0.36 && dz > 0.72 && dz < 6.8);

        float layerHMult = li == 0 ? 0.80 : (isWeedPlume ? 1.26 : (isWildflower ? 0.92 : 1.0));
        float bHeight = maxBladeH * clumpMod * centerScale * layerHMult * mix(0.34, 1.08, rnd * (0.38 + 0.62 * rnd2));
        float hFrac = hRel / max(0.0015, bHeight);
        if (hFrac > (isWildflower ? 1.15 : 1.0)) continue;

        float hClamped = min(1.0, hFrac);
        float hSq = hClamped * hClamped;
        float indivCurve = hClamped * sqrt(hClamped);
        float tipFlutter = sin(t * (22.0 + floor(rnd2 * 12.0)) + cellId * 2.3) * 0.065 * max(0.0, sliceGust + 0.45);
        float indivLean = ((rnd2 - 0.5) * 0.48 + (isWeedPlume ? sliceGust * 0.22 : 0.0) + tipFlutter) * indivCurve;
        float rootXCell = (rnd - 0.5) * 0.24;
        float dxCell = cellU - rootXCell - indivLean;

        // --- A) Slender 3D Arching Blade & Feathery Wild-Oat Panicle Geometry ---
        float bladeMask = 0.0;
        float uCross = 0.0;
        float plumeWisps = 0.0;

        if (hFrac <= 1.0) {
          float baseHalfW = (li == 0 ? 0.165 : (isWeedPlume ? 0.082 : (isWildflower ? 0.070 : 0.148))) * mix(0.72, 1.16, rnd);
          float taper = sqrt(hClamped) * (0.35 + 0.65 * hClamped);
          float halfW = max(0.005, baseHalfW * (1.0 - 0.93 * taper));
          uCross = clamp(dxCell / max(0.003, halfW), -1.0, 1.0);
          float aaEdge = max(halfW * 0.36, 0.013);
          bladeMask = 1.0 - smoothstep(max(0.0, halfW - aaEdge), halfW + aaEdge * 0.55, abs(dxCell));

          // Delicate airy wild-oat / reed panicle spikelets arching above the grass canopy
          if (isWeedPlume && hFrac > 0.54) {
            float pT = (hFrac - 0.54) / 0.46;
            float env = sin(pT * 3.14159265) * (1.0 - pT * 0.22);
            float wispW = baseHalfW * 2.95 * env;
            float sideDist = abs(dxCell);
            if (sideDist < wispW) {
              float awnCoord = hFrac * 58.0 - sideDist * 16.0 + rnd * 9.0;
              float awnThreads = smoothstep(0.28, 0.86, 0.5 + 0.5 * sin(awnCoord * 6.28318));
              float wispFade = (1.0 - smoothstep(wispW * 0.22, wispW, sideDist)) * env;
              float wispAlpha = wispFade * (0.36 + 0.58 * awnThreads);
              plumeWisps = wispAlpha;
              bladeMask = max(bladeMask, wispAlpha * 0.86);
              uCross = clamp(dxCell / max(0.005, wispW), -1.0, 1.0);
            }
          }
        }

        // --- B) True 3D Perspective-Foreshortened Wildflowers (facing skyward with 3D calyx cup) ---
        float flowerMask = 0.0;
        vec3 flowerLit = vec3(0.0);
        if (isWildflower && hFrac > 0.80) {
          float tipLean = ((rnd2 - 0.5) * 0.48 + tipFlutter);
          vec2 fUv = vec2(
            (cellU - rootXCell - tipLean) / max(0.075, cellFreq * rowScale * 0.13),
            (hRel - bHeight * 0.97) / max(0.0032, rowScale * 0.13)
          );
          fUv = rot2((rnd - 0.5) * 0.65 + sliceGust * 0.22) * fUv;
          vec2 fDisk = vec2(fUv.x, fUv.y * mix(2.25, 3.25, rnd2));
          float fR = length(fDisk);
          if (fR < 0.22) {
            float invFR = inversesqrt(max(0.00002, fR * fR));
            vec2 fDir = fDisk * invFR;
            float ang = atan(fDir.y, fDir.x) + rnd * 6.28318;
            float petalWave = 0.78 + 0.22 * cos(ang * 5.0);
            float maxPetalR = (0.105 + 0.042 * rnd2) * petalWave;
            flowerMask = 1.0 - smoothstep(maxPetalR * 0.60, maxPetalR, fR);

            vec2 calyxUv = vec2(fUv.x * 1.6, (fUv.y + 0.022) * 2.2);
            float calyxMask = (1.0 - smoothstep(0.028, 0.052, length(calyxUv))) * step(fUv.y, 0.005);

            if (flowerMask > 0.02 || calyxMask > 0.02) {
              vec3 petalBase = rnd2 > 0.56
                ? vec3(0.36, 0.32, 0.62)
                : (rnd2 > 0.24 ? vec3(0.44, 0.50, 0.72) : vec3(0.52, 0.50, 0.44));
              float centerCup = 1.0 - smoothstep(0.0, maxPetalR * 0.36, fR);
              float petalRim = smoothstep(maxPetalR * 0.38, maxPetalR * 0.94, fR);
              float moonFace = clamp(0.50 - fDir.x * 0.32 + fDir.y * 0.38, 0.20, 1.0);
              flowerLit = petalBase * (0.44 + 0.64 * moonFace) + vec3(0.46, 0.62, 0.92) * petalRim * 0.38;
              flowerLit = mix(flowerLit, vec3(0.28, 0.22, 0.10), centerCup * 0.75);
              flowerLit = mix(flowerLit, vec3(0.022, 0.065, 0.052), calyxMask * (1.0 - flowerMask * 0.6));
              flowerMask = max(flowerMask, calyxMask * 0.85);
            }
          }
        }

        float totalMask = max(bladeMask, flowerMask);
        if (totalMask < 0.025) continue;

        // --- C) Foliage Shading (fast polynomial Fresnel & SSS + cold moonlight rim) ---
        float rootAO = smoothstep(0.0, 0.46, hClamped);
        float absU = abs(uCross);
        float midrib = 1.0 - 0.18 * (1.0 - min(1.0, absU * 2.2));
        float edgeFresnel = absU * absU * sqrt(max(0.0001, absU));
        float moonSide = 0.58 + 0.42 * clamp(-uCross * 0.85 + sliceGust * 0.48, -1.0, 1.0);
        float coldRim = edgeFresnel * moonSide * smoothstep(0.16, 0.96, hClamped);
        float windSpec = windSpecBase * smoothstep(0.26, 1.0, hClamped);

        vec3 LushRoot = vec3(0.008, 0.020, 0.024);
        vec3 LushMid = mix(vec3(0.020, 0.088, 0.068), vec3(0.032, 0.118, 0.084), rnd2);
        vec3 OliveDry = vec3(0.058, 0.078, 0.054);
        vec3 bladeBody = mix(LushMid, OliveDry, smoothstep(0.48, 0.90, botanicalPatch) * 0.62 + (isWeedPlume ? 0.52 : 0.0));
        vec3 bladeCol = mix(LushRoot, bladeBody, smoothstep(0.0, 0.66, hClamped)) * midrib;

        float sss = hSq * (0.32 + 0.68 * windSpec);
        bladeCol += vec3(0.026, 0.064, 0.078) * sss;
        bladeCol += vec3(0.018, 0.018, 0.050) * rootAO;

        vec3 rimTone = mix(vec3(0.44, 0.66, 0.96), vec3(0.64, 0.60, 0.96), 0.30 + 0.28 * rnd);
        float layerRimScale = li == 0 ? 0.32 : 0.64;
        bladeCol += rimTone * coldRim * layerRimScale * (1.0 + windSpec * 0.52);

        if (plumeWisps > 0.01) {
          vec3 panicleCol = vec3(0.14, 0.15, 0.14) + rimTone * (0.32 + 0.34 * windSpec);
          bladeCol = mix(bladeCol, panicleCol, plumeWisps * 0.78);
        }
        bladeCol *= mix(0.32, 1.0, rootAO);

        vec3 elemCol = mix(bladeCol, flowerLit, step(bladeMask, flowerMask) * flowerMask);

        float sliceMist = exp(-max(0.0, hRel) * (11.0 + dz * 1.8)) * smoothstep(2.4, 11.0, dz) * 0.34;
        elemCol = mix(elemCol, vec3(0.082, 0.086, 0.172), sliceMist);
        vec3 foggedElem = mix(elemCol, volFogTone, clamp(rowFog * 0.90, 0.0, 0.95));

        meadowCol = mix(meadowCol, foggedElem, clamp(totalMask * (li == 0 ? 0.88 : 0.95), 0.0, 1.0));
      }
    }

    }
    // Drifting low-lying 3D volumetric mist ribbons weaving softly across meadow hollows
    float mistRibbon = fbm2(vec2(worldX * 0.26 - sin(t) * 0.36, worldZ * 0.18 - cos(t) * 0.15));
    float mistDensity = smoothstep(0.44, 0.88, mistRibbon) * smoothstep(1.8, 14.0, depth) * exp(-depth * 0.045);
    meadowCol = mix(meadowCol, vec3(0.084, 0.084, 0.176), mistDensity * 0.34);

    float bottomGrounding = 0.74 + 0.26 * smoothstep(0.0, 0.15, uv01.y);
    float terrainMask = 1.0 - smoothstep(-0.008, 0.032, dy);
    col = mix(col, meadowCol * bottomGrounding, terrainMask);
  }

  // Integrate a shallow layer of drifting fog along the sight line.
  if (abs(dy) < .16 && uQuality > .25) {
    float reach = min(36., .49 / max(.01,-dy));
    float tau = 0.;
    for (int i=0;i<6;i++) {
      float d = reach * (float(i)+.5)/6.;
      float h = .49 + dy*d;
      float n = vnoise(vec2(p.x*d*.28+.28*sin(t),d*.16+.35*cos(t)));
      tau += exp(-max(0., h-.14)*2.7)*n*n;
    }
    float extinction = (1.-exp(-tau*reach*.017))*(1.-smoothstep(.04,.16,abs(dy)));
    col = mix(col,vec3(.22,.204,.35),extinction);
  }
  // Continuous atmospheric horizon volumetric glow tying sky, hills & grass seamlessly together
  col += vec3(0.056, 0.050, 0.128) * exp(-abs(dy) * 18.0) * 0.26;

  // Sparse, periodic motes drift in small orbits above the grass.
  if (p.y < .06 && p.y > -.31) for (int j=0; j<9; ++j) {
    float i=float(j);
    vec2 center = vec2(fract(i*.618+.12)*1.68-.84,-.22+.21*fract(i*.38));
    center += vec2(.027*sin(i*5.+2.*t),.039*cos(i+3.*t));
    vec2 dv = p-center;
    float d2 = dot(dv,dv);
    if (d2 > .0015) continue;
    float pulse = pow(.5+.5*sin(4.*t+i*2.),3.);
    col += vec3(1.,.74,.27)*pulse*(1.6*exp(-d2*330000.)+.12*exp(-d2*7900.));
  }
  // Calm readability cushion strictly when reading active multi-turn task threads
  vec2 cDelta = pIn * vec2(0.88, 1.15);
  float readQuiet = exp(-dot(cDelta, cDelta) * 2.4) * uReading;
  col = mix(col, vec3(0.018, 0.015, 0.054), readQuiet * 0.42);

  if (light > 0.001) {
    float luma = clamp(dot(col, vec3(0.299, 0.587, 0.114)), 0.0, 1.0);
    vec3 skyMist = mix(vec3(0.955, 0.945, 0.990), vec3(0.875, 0.855, 0.958), clamp(skyT, 0.0, 1.0));
    vec3 sageGround = mix(vec3(0.80, 0.88, 0.86), vec3(0.50, 0.66, 0.62), clamp(luma * 1.5, 0.0, 1.0));
    vec3 lCol = dy < 0.0 ? mix(skyMist, sageGround, smoothstep(0.0, 0.24, -dy) * 0.65) : skyMist;
    col = mix(col, clamp(lCol, 0.0, 1.0), light);
  }
  return col;
}

void main() {
  if (uBake.x > 0.) {
    vec2 ray = (vUv-vec2(.5,.10))*uBake;
    vec4 light = galaxy(ray,clamp((ray.y+.082)*1.62,0.,1.),0.,0.);
    gl_FragColor = vec4(sqrt(max(light.rgb,vec3(0.)))*.5,light.a);
    return;
  }
  vec2 uv01 = gl_FragCoord.xy / max(uRes, vec2(1.0));
  vec2 p = (gl_FragCoord.xy - vec2(0.5, uFocusY) * uRes) / max(min(uRes.x, uRes.y), 1.0);

  float wr = length(p);
  vec2 wp = p;
  if (uWarp > 0.001) {
    float pinch = uWarp * 0.14 * exp(-wr * 1.9);
    wp = rot2(uWarp * 0.12 * exp(-wr * 1.6)) * (p * (1.0 - pinch));
  }

  vec3 col = vec3(0.0);
  if (uMode < 0.001) {
    col = renderChatWorld(wp, uv01, uTime, uEnergy, uLight);
  } else if (uMode > 0.999) {
    col = renderTaskWorld(wp, uv01, uTime, uEnergy, uLight);
  } else {
    vec3 cChat = renderChatWorld(wp, uv01, uTime, uEnergy, uLight);
    vec3 cTask = renderTaskWorld(wp, uv01, uTime, uEnergy, uLight);
    col = mix(cChat, cTask, smoothstep(0.0, 1.0, uMode));
  }

  if (uWarp > 0.001) {
    float ringPos = (1.0 - uWarp) * 0.92;
    float wave = exp(-abs(wr - ringPos) * 16.0) * uWarp;
    vec3 prism = mix(vec3(0.22, 0.72, 1.15), vec3(0.18, 1.05, 0.88), uMode);
    col += prism * wave * (uLight > 0.5 ? 0.22 : 0.76);
  }

  // Single-Pass Direct Mode (Tier 0 ACES tone map directly to screen!)
  if (uDirect > 0.5) {
    vec2 delta = uv01 - vec2(0.5, uFocusY);
    float r2 = dot(delta, delta);
    float dxC = delta.x * 2.45;
    float readCorridor = exp(-(dxC * dxC)) * (1.0 - smoothstep(0.38, 0.54, abs(delta.y)));
    if (uLight < 0.99) {
      float expScale = mix(1.08, 0.90, uReading) * mix(1.0, 1.0 - 0.34 * readCorridor, uReading);
      vec3 x = col * expScale;
      vec3 mapped = clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
      float vig = 1.0 - smoothstep(0.34, 0.98, r2) * 0.16;
      if (uExtended > 0.5) {
        vec3 signal = mapped * mapped + 1.8 * max(col - 0.65, vec3(0.));
        mapped = 0.5 * sqrt(max(signal, vec3(0.)));
      }
      col = mix(mapped * vig, col, uLight);
    }
    if (uLight > 0.01) {
      vec3 calmPearl = vec3(0.968, 0.984, 0.996);
      col = mix(col, mix(col, calmPearl, uReading * readCorridor * 0.48), uLight);
    }
    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    return;
  }

  // Encode wide-range HDR color into RGBA8 + dedicated alpha emissive bloom mask
  float peak = max(col.r, max(col.g, col.b));
  float hdrMask = clamp((peak - 0.42) * 0.96, 0.0, 1.0) * mix(1.0, 0.20, uLight);
  vec3 encoded = col / (1.0 + col * 0.34);
  gl_FragColor = vec4(mix(clamp(encoded,0.0,1.0),encoded,uMode),hdrMask);
}
`;
      const BLOOM_H_FRAG = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uTexel;
vec3 sampleBright(vec2 uv) {
  vec4 s = texture2D(uTex, clamp(uv, vec2(0.001), vec2(0.999)));
  return s.rgb * smoothstep(0.04, 0.92, s.a);
}
void main() {
  // Wide Gaussian + signature Anamorphic Horizontal Cinema Lens Flare wings
  vec3 acc = sampleBright(vUv) * 0.20;
  acc += (sampleBright(vUv + vec2(uTexel.x * 1.5, 0.0)) + sampleBright(vUv - vec2(uTexel.x * 1.5, 0.0))) * 0.16;
  acc += (sampleBright(vUv + vec2(uTexel.x * 3.5, 0.0)) + sampleBright(vUv - vec2(uTexel.x * 3.5, 0.0))) * 0.12;
  acc += (sampleBright(vUv + vec2(uTexel.x * 6.5, 0.0)) + sampleBright(vUv - vec2(uTexel.x * 6.5, 0.0))) * 0.075;
  acc += (sampleBright(vUv + vec2(uTexel.x * 11.0, 0.0)) + sampleBright(vUv - vec2(uTexel.x * 11.0, 0.0))) * 0.045;
  gl_FragColor = vec4(acc, 1.0);
}
`;
      const BLOOM_V_FRAG = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uTexel;
void main() {
  vec2 lo = vec2(0.001);
  vec2 hi = vec2(0.999);
  vec3 acc = texture2D(uTex, vUv).rgb * 0.24;
  acc += (texture2D(uTex, clamp(vUv + vec2(0.0, uTexel.y * 1.5), lo, hi)).rgb + texture2D(uTex, clamp(vUv - vec2(0.0, uTexel.y * 1.5), lo, hi)).rgb) * 0.18;
  acc += (texture2D(uTex, clamp(vUv + vec2(0.0, uTexel.y * 3.5), lo, hi)).rgb + texture2D(uTex, clamp(vUv - vec2(0.0, uTexel.y * 3.5), lo, hi)).rgb) * 0.12;
  acc += (texture2D(uTex, clamp(vUv + vec2(0.0, uTexel.y * 6.0), lo, hi)).rgb + texture2D(uTex, clamp(vUv - vec2(0.0, uTexel.y * 6.0), lo, hi)).rgb) * 0.08;
  gl_FragColor = vec4(acc, 1.0);
}
`;
      const COMPOSITE_FRAG = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uScene;
uniform sampler2D uBloom;
uniform sampler2D uFlare;
uniform vec2 uTexel;
uniform float uMode;
uniform float uExtended;
uniform float uTime;
uniform float uWarp;
uniform float uLight;
uniform float uReading;
uniform float uFocusY;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec3 acesTone(vec3 x) {
  const float a = 2.51;
  const float b = 0.03;
  const float c = 2.43;
  const float d = 0.59;
  const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

vec3 unpackHdr(vec3 c) {
  float m = max(c.r, max(c.g, c.b));
  return c / max(vec3(0.12), 1.0 - mix(vec3(m),c,uMode) * 0.34);
}

void main() {
  vec2 delta = vUv - vec2(0.5, uFocusY);
  float r2 = dot(delta, delta);
  vec3 rawScene;
  if (uWarp < 0.001 && r2 < 0.08) {
    rawScene = texture2D(uScene, vUv).rgb;
  } else {
    float ca = (0.0014 + uWarp * 0.015) * r2;
    vec2 dir = delta * ca;
    float sr = texture2D(uScene, clamp(vUv + dir, vec2(0.001), vec2(0.999))).r;
    float sg = texture2D(uScene, vUv).g;
    float sb = texture2D(uScene, clamp(vUv - dir, vec2(0.001), vec2(0.999))).b;
    rawScene = vec3(sr, sg, sb);
  }
  vec3 scene = unpackHdr(rawScene);

  // Subtle Cinema Lens Peripheral Depth-of-Field (DoF) in Task Mode:
  // Keeps the central forward-extending focal corridor razor-sharp 4K while gently
  // softening close peripheral grass edges & outer corners like a 35mm f/1.8 prime lens.
  if (uMode > 0.02) {
    vec2 focalDelta = (vUv - vec2(0.5, 0.43)) * vec2(1.18, 0.96);
    float outerPeriphery = smoothstep(0.32, 0.86, length(focalDelta));
    float closeForegroundEdge = (1.0 - smoothstep(0.02, 0.28, vUv.y)) * smoothstep(0.16, 0.62, abs(vUv.x - 0.5));
    float coc = clamp(outerPeriphery * 0.68 + closeForegroundEdge * 0.62, 0.0, 1.0) * uMode;
    if (coc > 0.06 && vUv.y < .53) {
      vec2 blurRad = uTexel * (1.5 + coc * 4.2);
      vec3 dofAcc = scene * 1.15;
      float wSum = 1.15;
      for (int k = 0; k < 4; k++) {
        float fk = float(k);
        float ang = fk * 2.39996323;
        float rTap = sqrt((fk + 0.5) / 4.0);
        vec2 tapUv = clamp(vUv + vec2(cos(ang), sin(ang)) * rTap * blurRad, vec2(0.001), vec2(0.999));
        vec3 sTap = unpackHdr(texture2D(uScene, tapUv).rgb);
        // Subtle bokeh highlight emphasis
        float w = 1.0 + max(sTap.r, max(sTap.g, sTap.b)) * 0.35;
        dofAcc += sTap * w;
        wSum += w;
      }
      scene = mix(scene, dofAcc / wSum, coc * 0.82);
    }
  }

  vec3 bloom = texture2D(uBloom, vUv).rgb;
  vec3 flare = texture2D(uFlare, vUv).rgb;

  float bloomGain = mix(0.72, 0.14, uLight) * (1.0 - uReading * 0.38);
  vec3 col = scene + bloom * (0.78 * bloomGain) + flare * (0.18 * bloomGain);

  float dxC = delta.x * 2.45;
  float readCorridor = exp(-(dxC * dxC)) * (1.0 - smoothstep(0.38, 0.54, abs(delta.y)));
  if (uLight < 0.99) {
    float expScale = mix(1.06, 0.88, uReading) * mix(1.0, 1.0 - 0.36 * readCorridor, uReading);
    vec3 mapped = acesTone(col * expScale);
    float vig = 1.0 - smoothstep(0.30, 0.98, r2) * mix(0.16, 0.22, uMode);
    if (uExtended > 0.5) {
        vec3 signal = mapped * mapped + 1.8 * max(col - 0.65, vec3(0.));
        mapped = 0.5 * sqrt(max(signal, vec3(0.)));
      }
      col = mix(mapped * vig, col, uLight);
  }
  if (uLight > 0.01) {
    vec3 calmPearl = vec3(0.968, 0.984, 0.996);
    col = mix(col, mix(col, calmPearl, uReading * readCorridor * 0.48), uLight);
  }

  float dither = (hash21(gl_FragCoord.xy + fract(mod(uTime,32.0) * 14.0) * (1.0-uMode)) - 0.5) / 255.0;
  gl_FragColor = vec4(clamp(col + dither, 0.0, 1.0), 1.0);
}
`;
      // A 24 m strip slides under a stationary camera every 32 seconds.
      // Integer cell IDs, not screen positions, determine the species and shape.
      const PLANT_VERT = `#version 300 es
precision highp float;
precision highp int;
uniform vec4 camera; // phase, focus, width / short edge, height / short edge
uniform int columns, rows, part;
out vec3 radiance;
out vec2 surface;
out float haze;
const float TAU = 6.28318530718;
float randomCell(uint n) {
  n ^= n >> 16u; n *= 0x7feb352du;
  n ^= n >> 15u; n *= 0x846ca68bu;
  return float(n ^ (n >> 16u)) / 4294967296.0;
}
void main() {
  float a = camera.x;
  int id = gl_InstanceID;
  // Additional draws trace five curved petals or eight oat spikelets per stem.
  int lobe = 0;
  if (part > 0) {
    int count = part == 1 ? 5 : 8;
    lobe = id % count;
    int perRow = part == 1 ? 2 : 6;
    int stem = id / count;
    int band = stem / perRow;
    int wrapped = (band + int(floor(camera.x * float(2*rows)/TAU))) % (rows*2);
    int offset = int(randomCell(uint(wrapped+91))*float(columns));
    id = band*columns + (offset + (stem%perRow)*columns/perRow + (part==2 ? 9 : 0)) % columns;
  }
  int stride = rows * 2;
  float travel = a * float(stride) / TAU;
  int row = id / columns;
  int cell = (row + int(floor(travel))) % stride;
  uint seed = uint(cell * columns + id % columns) * 7u;
  float r = randomCell(seed+1u), s = randomCell(seed+2u), k = randomCell(seed+3u);
  float z = (float(row) + randomCell(seed+4u) - fract(travel)) * 12.0 / float(rows);
  float x = (float(id % columns) + randomCell(seed+5u)) * 16.0 / float(columns) - 8.0;
  gl_Position = vec4(2.,2.,2.,1.);
  if (z < 0.22 || abs(x) > z*camera.z*0.53+0.55) return;
  float w = TAU * (float(cell) + randomCell(seed+4u)) / float(stride);
  float path = smoothstep(0.08,0.87,abs(x - 0.32*sin(2.*w) - 0.19*cos(3.*w)));
  float clump = 0.5 + 0.28*sin(x*5.+w*9.) + 0.22*cos(x*8.-w*14.);
  float gust = 0.65*sin(x*1.83+w*5.-a*7.) + 0.35*cos(x*3.1-w*9.+a*5.);
  float h = (0.135 + 0.21*r + 0.09*clump) * mix(0.37,1.,path);
  // Anchor rare species to the wrapped cell, including the petal draw.
  int start = int(randomCell(uint(cell+91))*float(columns));
  int lane = (id%columns - start + columns)%columns;
  bool flower = lane == 0 || lane == columns/2;
  int oatLane = (lane+columns-9)%columns;
  int spikeIndex = (oatLane*6+5)/columns;
  bool oat = spikeIndex*columns/6 == oatLane;
  if (part == 2 && !oat) return;
  if (flower || oat) h *= flower ? 1.38 : 1.47;
  float edge = float(gl_VertexID%2)*2.-1.;
  float v = float(gl_VertexID/2)/4.;
  float u = part == 0 ? v : (part == 1 ? 1. : 0.76+0.03*float(lobe));
  float flex = u*u*(0.27*gust+0.13+0.05*sin(21.*a+k*TAU)+0.34*(s-0.5));
  float width = (flower||oat ? 0.002 : (0.004+0.005*k))*(1.-0.95*u*u);
  float y = -0.49 + 0.044*path*sin(2.3*x+3.*w) + h*u*(1.-0.48*flex*flex);
  vec3 p = vec3(x+h*flex,y,z+h*(k-0.5)*u*u*0.55);
  float angle = k*TAU+u*1.24;
  p.xz += vec2(cos(angle),sin(angle))*edge*width;
  vec3 leaf = mix(vec3(0.029,0.114,0.122),vec3(0.117,0.20,0.129),s);
  vec3 coldRim = vec3(0.22,0.37,0.62)*pow(max(0.,cos(angle+flex)),6.);
  radiance = (leaf*(0.55+0.48*clump+0.26*gust)+coldRim*0.66)*(.24+.76*u);
  if (part == 1) {
    float theta = float(lobe)*TAU/5.+s*TAU;
    vec2 d = vec2(cos(theta),sin(theta));
    vec2 petal = d*(v*0.032)+vec2(-d.y,d.x)*edge*0.011*sin(3.14159*v);
    p += vec3(petal.x,petal.y*0.65+v*v*0.009,-petal.y*0.72);
    radiance = mix(vec3(1.,0.60,0.13),mix(vec3(.41,.24,.75),vec3(.86,.83,1.),r),smoothstep(0.,.45,v));
  } else if (part == 2) {
    p.xy += vec2((float(lobe%2)-.5)*.029*v+edge*.003*sin(3.14159*v),.036*v);
    radiance = vec3(.36,.32,.39)*(.66+.54*v);
  }
  surface = vec2(edge,v);
  haze = 1.-exp(-0.10*z)*(1.-smoothstep(8.,11.9,z));
  p.x -= 0.014*sin(3.*a)+0.006*cos(4.*a);
  vec2 screen = p.xy/p.z;
  screen.y += -0.082+0.0034*sin(6.*a)+0.0017*sin(3.*a+0.85);
  float roll = sin(2.*a+0.4)*0.0042;
  screen = mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*screen;
  vec2 ndc = 2.*screen/camera.zw+vec2(0.,2.*camera.y-1.);
  gl_Position = vec4(ndc*p.z,p.z-0.2,p.z);
}`;
      const PLANT_FRAG = `#version 300 es
precision highp float;
in vec3 radiance;
in vec2 surface;
in float haze;
uniform vec4 finish; // task blend, direct output, theme, reading
out vec4 pixel;
void main() {
  float edge = smoothstep(0.62,1.,abs(surface.x));
  vec3 c = radiance*(.89+.11*cos(surface.x*6.28)) + vec3(.10,.18,.29)*edge*surface.y;
  c = mix(c,vec3(.109,.119,.223),haze);
  c *= 1.-.26*finish.w;
  c = mix(c,vec3(.56,.72,.73)+c*.32,finish.z);
  if (finish.y > .5 && finish.z < .5)
    c = c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);
  else if (finish.y < .5) c /= 1.+.34*c;
  if (finish.y > 1.5) c *= .5;
  pixel = vec4(c,finish.x);
}`;

      let plants, plantUniforms;
      function drawPlants(phase, focus, mode, direct, light, reading, extended) {
        if (!plants || mode < 0.001) return;
        const columns = [160, 280, 416][shaderTier];
        const rows = [112, 208, 320][shaderTier];
        gl.useProgram(plants);
        gl.uniform4f(plantUniforms.camera, phase, focus, sceneW / Math.min(sceneW,sceneH), sceneH / Math.min(sceneW,sceneH));
        gl.uniform4f(plantUniforms.finish, mode*mode*(3-2*mode), direct ? (extended ? 2 : 1) : 0, light, reading);
        gl.uniform1i(plantUniforms.columns, columns);
        gl.uniform1i(plantUniforms.rows, rows);
        gl.enable(gl.DEPTH_TEST);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        if (mode < 0.999) gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.colorMask(true,true,true,false);
        for (let part=0; part<3; part++) {
          gl.uniform1i(plantUniforms.part, part);
          const count = columns*rows;
          const instances = part === 0 ? count : part === 1 ? rows*10 : rows*48;
          gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 10, instances);
        }
        gl.colorMask(true,true,true,true);
        gl.disable(gl.BLEND);
        gl.disable(gl.DEPTH_TEST);
      }

      let gl = null;
      let progScene = null;
      let progBloomH = null;
      let progBloomV = null;
      let progComp = null;
      let buf = null;
      let uScene = null;
      let uBloomH = null;
      let uBloomV = null;
      let uComp = null;
      let atlas = null;
      function bindGalaxy(mode) {
        gl.activeTexture(gl.TEXTURE3);
        if (mode > .001 && !atlas) {
          const short = Math.min(glW,glH);
          const sx = glW/short + .18, sy = glH/short * .84 + .28;
          atlas = createFbo(Math.min(4096,Math.ceil(short*sx)),Math.min(3072,Math.ceil(short*sy)));
          if (atlas) {
            atlas.sx = sx;
            atlas.sy = sy;
            gl.bindFramebuffer(gl.FRAMEBUFFER,atlas.fb);
            gl.viewport(0,0,atlas.w,atlas.h);
            gl.uniform2f(uScene.uBake,sx,sy);
            gl.uniform1f(uScene.uQuality,1);
            gl.drawArrays(gl.TRIANGLES,0,3);
            gl.uniform2f(uScene.uBake,0,0);
          }
        }
        gl.bindTexture(gl.TEXTURE_2D,atlas?.tex || null);
        gl.uniform2f(uScene.uAtlasSize,atlas?.sx || 0,atlas?.sy || 0);
        gl.activeTexture(gl.TEXTURE0);
      }
      let fboScene = null;
      let fboBloomA = null;
      let fboBloomB = null;
      let active = false;
      let glW = 0;
      let glH = 0;
      let sceneW = 0;
      let sceneH = 0;
      let bloomW = 0;
      let bloomH = 0;
      let lastCssW = 0;
      let lastCssH = 0;
      let renderScale = 1.0;
      let shaderTier = 2; // 2 = RTX Ultra 4-Pass + Raytraced Refl, 1 = 120fps Analytical Refl + 4-Pass, 0 = Turbo Single-Pass Direct
      let directCanvasScaled = false;
      // AAA Dynamic Resolution & LOD Scaling (DRS 3.0) — strictly targets >= 60 FPS (ideally native 120 FPS)
      const intervals = new Float32Array(24);
      const rates = [60, 90, 120, 144, 165];
      let samples = 0, windowMs = 0, stableMs = 0, slowWindows = 0, warmupFrames = 16;

      function syncCanvasBackingForTier() {
        if (!gl || !glW || !glH) return;
        if (shaderTier === 0 && sceneW && sceneH) {
          if (glCanvas.width !== sceneW || glCanvas.height !== sceneH) {
            glCanvas.width = sceneW;
            glCanvas.height = sceneH;
          }
          directCanvasScaled = true;
        } else if (directCanvasScaled || glCanvas.width !== glW || glCanvas.height !== glH) {
          glCanvas.width = glW;
          glCanvas.height = glH;
          directCanvasScaled = false;
        }
      }

      function adaptResolution(ms) {
        if (warmupFrames > 0) {
          warmupFrames -= 1;
          return true;
        }
        // Bound the impact of isolated stalls while still reacting to sustained overload.
        if (ms < 3) return true;
        ms = Math.min(ms,56);
        intervals[samples++] = ms;
        windowMs += ms;
        if (samples < intervals.length) return true;

        const fast = intervals.sort()[5];
        let nativeBudget = 1000 / 60;
        for (const hz of rates) {
          const candidate = 1000 / hz;
          if (Math.abs(candidate - fast) < Math.abs(nativeBudget - fast)) nativeBudget = candidate;
        }
        // Frame target: budget is NEVER looser than 16.67ms (60 FPS minimum), while targeting native 120Hz when available!
        const budget = Math.min(1000 / 60, nativeBudget);
        const avgMs = windowMs / samples;
        const ratio = avgMs / budget;
        const below60 = avgMs > 17.2;
        // Under VSync lock, a perfect 60/120fps window has ratio ~ 1.00 (allow small timer jitter up to 1.08)
        stableMs = ratio <= 1.08 && !below60 ? stableMs + windowMs : 0;
        slowWindows = ratio > 1.18 || below60 ? slowWindows + 1 : 0;
        samples = windowMs = 0;

        const maxTier = quality() === "balanced" ? 1 : 2;
        const cap = quality() === "balanced" ? 0.85 : 1.0;
        const floor = 0.50;
        if (shaderTier > maxTier) shaderTier = maxTier;
        const current = Math.min(cap, renderScale);

        if (below60 || slowWindows >= 2) {
          slowWindows = stableMs = 0;
          if (shaderTier === 2 && current <= 0.80) {
            // Switch to Tier 1 (analytical reflections — 2.5x faster!) and lift resolution for sharpness
            shaderTier = 1;
            renderScale = Math.min(cap, Math.max(0.84, current + 0.10));
          } else if (shaderTier === 1 && (below60 || (current <= 0.62 && avgMs > 15.2))) {
            // Engage Tier 0 (Single-Pass Direct)
            shaderTier = 0;
            renderScale = Math.min(cap, Math.max(0.62, current));
          } else if (current > floor) {
            const drop = below60 || ratio > 1.45 ? 0.12 : 0.08;
            renderScale = Math.max(floor, current - drop);
          } else {
            return true;
          }
          warmupFrames = 10;
          return rebuildFbos();
        }
        if (stableMs >= 2200) {
          slowWindows = stableMs = 0;
          if (current < cap) {
            renderScale = Math.min(cap, current + 0.08);
            warmupFrames = 10;
            return rebuildFbos();
          }
          if (shaderTier < maxTier) {
            shaderTier += 1;
            warmupFrames = 10;
            return rebuildFbos();
          }
        }
        return true;
      }

      let lastGlErr = "";
      function compile(type, src, label) {
        const sh = gl.createShader(type);
        if (!sh) {
          lastGlErr = `${label}:createShader`;
          return null;
        }
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
          lastGlErr = `${label}:${String(gl.getShaderInfoLog(sh) || "compile").slice(0, 140)}`;
          gl.deleteShader(sh);
          return null;
        }
        return sh;
      }

      function link(vsSrc, fsSrc, label) {
        const vs = compile(gl.VERTEX_SHADER, vsSrc, `${label}-vs`);
        const fs = compile(gl.FRAGMENT_SHADER, fsSrc, `${label}-fs`);
        if (!vs || !fs) return null;
        const p = gl.createProgram();
        gl.attachShader(p, vs);
        gl.attachShader(p, fs);
        gl.bindAttribLocation(p, 0, "aPos");
        gl.linkProgram(p);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
          lastGlErr = `${label}-link:${String(gl.getProgramInfoLog(p) || "link").slice(0, 140)}`;
          gl.deleteProgram(p);
          return null;
        }
        return p;
      }

      function destroyFbo(f) {
        if (!gl || !f) return;
        try {
          if (f.depth) gl.deleteRenderbuffer(f.depth);
          if (f.fb) gl.deleteFramebuffer(f.fb);
          if (f.tex) gl.deleteTexture(f.tex);
        } catch {}
      }

      function createFbo(w, h, scene = false) {
        const tex = gl.createTexture();
        const fb = gl.createFramebuffer();
        if (!tex || !fb) return null;
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        const half = scene && plants && gl.getExtension("EXT_color_buffer_float");
        gl.texImage2D(gl.TEXTURE_2D, 0, half ? gl.RGBA16F : gl.RGBA, w, h, 0, gl.RGBA, half ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
        const depth = scene && plants ? gl.createRenderbuffer() : null;
        if (depth) {
          gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
          gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);
          gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
          gl.bindRenderbuffer(gl.RENDERBUFFER,null);
        }
        const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.bindTexture(gl.TEXTURE_2D, null);
        if (!ok) {
          if (depth) gl.deleteRenderbuffer(depth);
          gl.deleteFramebuffer(fb);
          gl.deleteTexture(tex);
          return null;
        }
        return { fb, tex, depth, w, h };
      }

      function rebuildFbos() {
        if (!gl || !glW || !glH) return false;
        const isBalanced = quality() === "balanced";
        if (isBalanced && shaderTier > 1) shaderTier = 1;
        const capLong = isBalanced ? 1080 : shaderTier === 2 ? 3840 : 1920;
        const effectiveScale = isBalanced ? Math.min(renderScale, 0.85) : renderScale;
        const longEdge = Math.max(glW, glH);
        const baseScale = longEdge > capLong ? capLong / longEdge : 1.0;
        const nextSW = Math.max(160, Math.round(glW * baseScale * effectiveScale));
        const nextSH = Math.max(120, Math.round(glH * baseScale * effectiveScale));
        const nextBW = Math.max(80, Math.round(nextSW * 0.5));
        const nextBH = Math.max(60, Math.round(nextSH * 0.5));
        if (fboScene && nextSW === sceneW && nextSH === sceneH && nextBW === bloomW && nextBH === bloomH) {
          syncCanvasBackingForTier();
          return true;
        }
        destroyFbo(fboScene);
        destroyFbo(fboBloomA);
        destroyFbo(fboBloomB);
        fboScene = createFbo(nextSW, nextSH, true);
        fboBloomA = createFbo(nextBW, nextBH);
        fboBloomB = createFbo(nextBW, nextBH);
        if (!fboScene || !fboBloomA || !fboBloomB) {
          destroyFbo(fboScene);
          destroyFbo(fboBloomA);
          destroyFbo(fboBloomB);
          fboScene = fboBloomA = fboBloomB = null;
          active = false;
          bgRoot.classList.remove("has-webgl");
          return false;
        }
        sceneW = nextSW;
        sceneH = nextSH;
        bloomW = nextBW;
        bloomH = nextBH;
        syncCanvasBackingForTier();
        // Size and sampler bindings stay constant between framebuffer rebuilds.
        gl.useProgram(progScene);
        gl.uniform2f(uScene.uRes, sceneW, sceneH);
        gl.uniform1i(uScene.uGalaxy,3);
        gl.useProgram(progBloomH);
        gl.uniform1i(uBloomH.uTex, 0);
        gl.uniform2f(uBloomH.uTexel, 1 / bloomW, 1 / bloomH);
        gl.useProgram(progBloomV);
        gl.uniform1i(uBloomV.uTex, 0);
        gl.uniform2f(uBloomV.uTexel, 1 / bloomW, 1 / bloomH);
        gl.useProgram(progComp);
        gl.uniform1i(uComp.uScene, 0);
        gl.uniform1i(uComp.uBloom, 1);
        gl.uniform1i(uComp.uFlare, 2);
        gl.uniform2f(uComp.uTexel, 1 / sceneW, 1 / sceneH);
        return true;
      }

      function initContext() {
        try {
          const opts = {
            alpha: false,
            antialias: false,
            depth: true,
            stencil: false,
            desynchronized: true,
            powerPreference: "high-performance",
            preserveDrawingBuffer: false
          };
          gl = glCanvas.getContext("webgl2", opts) || glCanvas.getContext("webgl", opts) || glCanvas.getContext("experimental-webgl", opts);
          if (!gl) {
            bgRoot.dataset.glDiag = "no-context";
            return false;
          }
          plants = gl.drawArraysInstanced ? link(PLANT_VERT, PLANT_FRAG, "foliage") : null;
          bgRoot.dataset.foliage = plants ? "mesh" : "layers";
          if (plants) {
            plantUniforms = {};
            for (const key of ["camera","finish","columns","rows","part"]) plantUniforms[key] = gl.getUniformLocation(plants,key);
          }
          progScene = link(VERT_SRC, SCENE_FRAG, "scene");
          progBloomH = link(VERT_SRC, BLOOM_H_FRAG, "bloomH");
          progBloomV = link(VERT_SRC, BLOOM_V_FRAG, "bloomV");
          progComp = link(VERT_SRC, COMPOSITE_FRAG, "comp");
          if (!progScene || !progBloomH || !progBloomV || !progComp) {
            bgRoot.dataset.glDiag = lastGlErr || "link-failed";
            return false;
          }

          buf = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, buf);
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
          gl.enableVertexAttribArray(0);
          gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

          uScene = {
            uGalaxy: gl.getUniformLocation(progScene,"uGalaxy"),
            uAtlasSize: gl.getUniformLocation(progScene,"uAtlasSize"),
            uBake: gl.getUniformLocation(progScene,"uBake"),
            uRes: gl.getUniformLocation(progScene, "uRes"),
            uTime: gl.getUniformLocation(progScene, "uTime"),
            uExtended: gl.getUniformLocation(progScene, "uExtended"),
            uMode: gl.getUniformLocation(progScene, "uMode"),
            uEnergy: gl.getUniformLocation(progScene, "uEnergy"),
            uWarp: gl.getUniformLocation(progScene, "uWarp"),
            uLight: gl.getUniformLocation(progScene, "uLight"),
            uPointer: gl.getUniformLocation(progScene, "uPointer"),
            uFocusY: gl.getUniformLocation(progScene, "uFocusY"),
            uQuality: gl.getUniformLocation(progScene, "uQuality"),
            uDirect: gl.getUniformLocation(progScene, "uDirect"),
            uReading: gl.getUniformLocation(progScene, "uReading"),
            uAuroraPhase: gl.getUniformLocation(progScene, "uAuroraPhase"),
            uAuroraDrift: gl.getUniformLocation(progScene, "uAuroraDrift"),
            uScanPos: gl.getUniformLocation(progScene, "uScanPos"),
            uScanGlow: gl.getUniformLocation(progScene, "uScanGlow"),
            uMesh: gl.getUniformLocation(progScene, "uMesh"),
            uTerrainOffset: gl.getUniformLocation(progScene, "uTerrainOffset")
          };
          uBloomH = {
            uTex: gl.getUniformLocation(progBloomH, "uTex"),
            uTexel: gl.getUniformLocation(progBloomH, "uTexel")
          };
          uBloomV = {
            uTex: gl.getUniformLocation(progBloomV, "uTex"),
            uTexel: gl.getUniformLocation(progBloomV, "uTexel")
          };
          uComp = {
            uScene: gl.getUniformLocation(progComp, "uScene"),
            uBloom: gl.getUniformLocation(progComp, "uBloom"),
            uFlare: gl.getUniformLocation(progComp, "uFlare"),
            uTexel: gl.getUniformLocation(progComp, "uTexel"),
            uExtended: gl.getUniformLocation(progComp, "uExtended"),
            uMode: gl.getUniformLocation(progComp, "uMode"),
            uTime: gl.getUniformLocation(progComp, "uTime"),
            uWarp: gl.getUniformLocation(progComp, "uWarp"),
            uLight: gl.getUniformLocation(progComp, "uLight"),
            uReading: gl.getUniformLocation(progComp, "uReading"),
            uFocusY: gl.getUniformLocation(progComp, "uFocusY")
          };

          active = true;
          bgRoot.dataset.glDiag = "aurora-4pass";
          bgRoot.classList.add("has-webgl");
          return true;
        } catch (err) {
          active = false;
          bgRoot.dataset.glDiag = `ex:${String(err?.message || err).slice(0, 100)}`;
          bgRoot.classList.remove("has-webgl");
          return false;
        }
      }

      // Lazy-init WebGL2: never compile shaders or allocate GPU VRAM on the signed-out landing page!
      let initAttempted = false;
      function ensureInit() {
        if (active) return true;
        if (initAttempted) return false;
        initAttempted = true;
        return initContext();
      }

      glCanvas.addEventListener("webglcontextlost", event => {
        event.preventDefault();
        atlas = null;
        active = false;
        fboScene = fboBloomA = fboBloomB = null;
        bgRoot.classList.remove("has-webgl");
      });
      glCanvas.addEventListener("webglcontextrestored", () => {
        if (initContext() && lastCssW && lastCssH) {
          glW = 0;
          glH = 0;
          resize(lastCssW, lastCssH);
        }
      });

      let glResizeTimer = 0;
      function applyGlResize(cssW, cssH, capture = false) {
        if (!active || !gl) return;
        const maxDpr = quality() === "balanced" ? 1.25 : 2.0;
        const scale = Math.min(window.devicePixelRatio || 1, maxDpr, 3840 / cssW, 2160 / cssH);
        const nextW = capture ? 3840 : Math.max(1, Math.min(3840, Math.round(cssW * scale)));
        const nextH = capture ? 2160 : Math.max(1, Math.min(2160, Math.round(cssH * scale)));
        if (nextW === glW && nextH === glH && fboScene) return;
        destroyFbo(atlas);
        atlas=null;
        glW = nextW;
        glH = nextH;
        directCanvasScaled = false;
        glCanvas.width = glW;
        glCanvas.height = glH;
        rebuildFbos();
      }

      function resize(cssW, cssH, { immediate = false, capture = false } = {}) {
        lastCssW = cssW;
        lastCssH = cssH;
        if (!active || !gl) return;
        if (immediate || !fboScene || !glW || !glH) {
          if (glResizeTimer) {
            clearTimeout(glResizeTimer);
            glResizeTimer = 0;
          }
          applyGlResize(cssW, cssH, capture);
          return;
        }
        if (glResizeTimer) clearTimeout(glResizeTimer);
        glResizeTimer = setTimeout(() => {
          glResizeTimer = 0;
          applyGlResize(lastCssW, lastCssH);
        }, 120);
      }

      function render(t, modeVal, energyVal, warpVal, lightVal, ptrX, ptrY, dtSec, readingVal, focusYGl, extended = false) {
        if (!active || !gl || !fboScene || !fboBloomA || !fboBloomB) return;

        if (dtSec > 0 && !adaptResolution(dtSec * 1000)) return;

        // Pass 1: 3D Raytraced / Raymarched HDR Scene -> fboScene (or Direct Screen in Tier 0!)
        const isDirect = shaderTier === 0;
        gl.useProgram(progScene);
        bindGalaxy(modeVal);
        gl.bindFramebuffer(gl.FRAMEBUFFER, isDirect ? null : fboScene.fb);
        gl.viewport(0, 0, sceneW, sceneH);
        gl.useProgram(progScene);
        gl.uniform1f(uScene.uTime, t);
        gl.uniform1f(uScene.uExtended, extended ? 1 : 0);
        gl.uniform1f(uScene.uMode, modeVal);
        gl.uniform1f(uScene.uEnergy, energyVal);
        gl.uniform1f(uScene.uWarp, warpVal);
        gl.uniform1f(uScene.uLight, lightVal);
        gl.uniform2f(uScene.uPointer, ptrX, ptrY);
        gl.uniform1f(uScene.uFocusY, focusYGl);
        gl.uniform1f(uScene.uQuality, shaderTier === 2 ? 1.0 : shaderTier === 1 ? 0.5 : 0.0);
        gl.uniform1f(uScene.uDirect, isDirect ? 1.0 : 0.0);
        gl.uniform1f(uScene.uReading, readingVal);

        // Precompute Aurora Silk ribbon phases & Polar Crystal Meridian scan kinematics ONCE per frame on CPU
        const cycle = (t % 32) / 32;
        const angle = cycle * Math.PI * 2;
        gl.uniform4f(uScene.uAuroraPhase,
          .6 + 1.2*Math.sin(angle), 2.1 + Math.sin(angle+1.4),
          4 + .9*Math.cos(2*angle), 1.2 + Math.sin(2*angle+.4));
        gl.uniform2f(uScene.uAuroraDrift, cycle, Math.cos(angle));
        // Steady low-angle first-person forward glide through the 3D meadow
        const phase = (t % 32) * (Math.PI / 16);
        const terrainGlide = (t % 32) * 0.75;
        gl.uniform1f(uScene.uMesh, plants ? 1 : 0);
        const scanSpeed = 4.2 + energyVal * 3.8;
        gl.uniform1f(uScene.uScanPos, (t * scanSpeed) % 26.0);
        gl.uniform1f(uScene.uScanGlow, 0.72 + energyVal * 0.55);
        gl.uniform2f(uScene.uTerrainOffset, ptrX * 0.9, terrainGlide);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        drawPlants(phase, focusYGl, modeVal, isDirect, lightVal, readingVal, extended);
        if (isDirect) return;

        // Pass 2: HDR Bright Extract + Wide Anamorphic Horizontal Lens Streak -> fboBloomA
        gl.bindFramebuffer(gl.FRAMEBUFFER, fboBloomA.fb);
        gl.viewport(0, 0, bloomW, bloomH);
        gl.useProgram(progBloomH);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, fboScene.tex);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        // Pass 3: Vertical Volumetric Gaussian Bloom -> fboBloomB
        gl.bindFramebuffer(gl.FRAMEBUFFER, fboBloomB.fb);
        gl.viewport(0, 0, bloomW, bloomH);
        gl.useProgram(progBloomV);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, fboBloomA.tex);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        // Pass 4: Final Full-Res Composite (Chromatic Aberration + Bloom + Anamorphic Flare + ACES)
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, glW, glH);
        gl.useProgram(progComp);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, fboScene.tex);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, fboBloomB.tex);
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, fboBloomA.tex);
        gl.uniform1f(uComp.uExtended, extended ? 1 : 0);
        gl.uniform1f(uComp.uMode, modeVal);
        gl.uniform1f(uComp.uTime, t);
        gl.uniform1f(uComp.uWarp, warpVal);
        gl.uniform1f(uComp.uLight, lightVal);
        gl.uniform1f(uComp.uReading, readingVal);
        gl.uniform1f(uComp.uFocusY, focusYGl);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }

      return {
        get active() {
          return active;
        },
        get scale() {
          return renderScale;
        },
        get tier() {
          return shaderTier;
        },
        ensureInit,
        resize,
        rebuildFbos,
        render
      };
  }

  // =========================================================================
  // 11b. Ultimate Dual-Mode Polar Aurora Canvas & WebGL2 Engine
  //      Chat ("chat"): Volumetric Aurora Silk (layered borealis curtains, polar stardust, calm center)
  //      Task ("task"): Astral Violet Meadow
  // =========================================================================
  const sciFiEngine = (() => {
    const mainEl = q(".account-main", workspace);
    if (!mainEl) return { sync() {} };

    let bgRoot = q("#account-scifi-bg", mainEl);
    if (!bgRoot) {
      bgRoot = document.createElement("div");
      bgRoot.className = "account-scifi-bg";
      bgRoot.id = "account-scifi-bg";
      bgRoot.setAttribute("aria-hidden", "true");

      const chatLayer = document.createElement("div");
      chatLayer.className = "scifi-layer scifi-chat-layer";
      ["scifi-nebula scifi-nebula--a", "scifi-nebula scifi-nebula--b", "scifi-nebula scifi-nebula--c", "scifi-orbital scifi-orbital--outer", "scifi-orbital scifi-orbital--inner", "scifi-horizon-glow scifi-horizon-glow--chat"].forEach(cls => {
        const d = document.createElement("div");
        d.className = cls;
        chatLayer.append(d);
      });

      const taskLayer = document.createElement("div");
      taskLayer.className = "scifi-layer scifi-task-layer";
      const aurora = document.createElement("div");
      aurora.className = "scifi-task-aurora";
      const grid = document.createElement("div");
      grid.className = "scifi-holo-grid";
      const brackets = document.createElement("div");
      brackets.className = "scifi-hud-brackets";
      brackets.append(document.createElement("i"), document.createElement("i"), document.createElement("i"), document.createElement("i"));
      const beam = document.createElement("div");
      beam.className = "scifi-scan-beam";
      const glow = document.createElement("div");
      glow.className = "scifi-horizon-glow scifi-horizon-glow--task";
      taskLayer.append(aurora, grid, brackets, beam, glow);

      const glCv = document.createElement("canvas");
      glCv.className = "scifi-gl-canvas";
      glCv.id = "account-scifi-gl-canvas";
      const cv = document.createElement("canvas");
      cv.className = "scifi-canvas";
      cv.id = "account-scifi-canvas";
      const sw = document.createElement("div");
      sw.className = "scifi-transition-sweep";
      sw.id = "account-scifi-sweep";
      const vig = document.createElement("div");
      vig.className = "scifi-readability-vignette";

      bgRoot.append(glCv, chatLayer, taskLayer, cv, sw, vig);
      mainEl.prepend(bgRoot);
    }

    let glCanvas = q("#account-scifi-gl-canvas", bgRoot);
    if (!glCanvas) {
      glCanvas = document.createElement("canvas");
      glCanvas.className = "scifi-gl-canvas";
      glCanvas.id = "account-scifi-gl-canvas";
      bgRoot.prepend(glCanvas);
    }
    const canvas = q("#account-scifi-canvas", bgRoot);
    const sweepEl = q("#account-scifi-sweep", bgRoot);
    let hudEl = q("#account-scifi-hud", mainEl);
    if (!hudEl) {
      hudEl = document.createElement("div");
      hudEl.className = "scifi-mode-hud";
      hudEl.id = "account-scifi-hud";
      hudEl.setAttribute("aria-hidden", "true");
      const bl = document.createElement("span");
      bl.className = "scifi-hud-bracket scifi-hud-bracket--l";
      const br = document.createElement("span");
      br.className = "scifi-hud-bracket scifi-hud-bracket--r";
      const core = document.createElement("div");
      core.className = "scifi-hud-core";
      const kicker = document.createElement("div");
      kicker.className = "scifi-hud-kicker";
      kicker.id = "account-scifi-hud-kicker";
      const title = document.createElement("div");
      title.className = "scifi-hud-title";
      title.id = "account-scifi-hud-title";
      const bar = document.createElement("div");
      bar.className = "scifi-hud-bar";
      bar.append(document.createElement("i"));
      core.append(kicker, title, bar);
      hudEl.append(bl, core, br);
      bgRoot.after(hudEl);
    }
    const hudKickerEl = q("#account-scifi-hud-kicker", hudEl);
    const hudTitleEl = q("#account-scifi-hud-title", hudEl);
    const ctx = canvas?.getContext?.("2d", { alpha: true });
    if (!canvas || !ctx) return { sync() {} };

    // 4-Pass Real-Time GPU WebGL2/WebGL1 Polar Atmosphere & Multi-Pass HDR Bloom Engine
    // Pass 1 (Scene HDR):
    //   - World 0 (Chat): Volumetric Aurora Silk — 4 layered borealis curtains with vertical magnetic
    //     striations, atmospheric scattering, deep polar starfield & serene center reading sanctuary
    //   - World 1 (Task): instanced meadow beneath a procedural galactic sky
    // Pass 2 (Half-Res): HDR Emissive Extraction + Soft Anamorphic Horizontal Glow
    // Pass 3 (Half-Res): Vertical Volumetric Gaussian Bloom
    // Pass 4 (Full-Res): Subtle Optical Aberration + Bloom Composite + ACES Filmic Grading
    const glEngine = createLandscape(glCanvas, bgRoot, () => bgQualityPreference);

    const lightMq = matchMedia("(prefers-color-scheme: light)");
    const reduceMq = matchMedia("(prefers-reduced-motion: reduce)");

    let width = 0;
    let height = 0;
    let dpr = 1;
    let mainRectLeft = 0;
    let mainRectTop = 0;
    let mainRectWidth = 1;
    let mainRectHeight = 1;
    let rafId = 0;
    let lastTs = 0;
    let elapsed = 0;
    let modeMix = chatMode === "task" ? 1 : 0; // 0 = Chat (Volumetric Aurora Silk), 1 = Task (Astral Violet Meadow)
    let energyBoost = 0;
    let readingFocus = 0;
    let focusY = 0.44;
    let targetFocusY = 0.44;
    let lastHomeVisible = null;
    let targetPx = 0;
    let targetPy = 0;
    let px = 0;
    let py = 0;
    let pointerActive = false;
    let pointerDirty = false;
    let pointerX = 0, pointerY = 0;
    let cursorScreenX = 0;
    let cursorScreenY = 0;
    let hudClearTimer = null;

    // AAA Cinematic Mode-Transition VFX state
    const transitionFx = {
      active: false,
      dir: "task", // "task" | "chat"
      t: 0,
      duration: 1.08,
      rays: [],
      embers: []
    };

    // Deterministic-seed pseudo-random for rich, balanced composition
    let seed = 20261207;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    // Scene 1 (Chat: Neural Cosmos) entities
    const STAR_COUNT = 92;
    const NODE_COUNT = 38;
    const PULSE_COUNT = 14;
    const stars = Array.from({ length: STAR_COUNT }, () => ({
      x: rand(),
      y: rand(),
      z: 0.25 + rand() * 0.95,
      size: 0.65 + rand() * 1.55,
      twinkleSpeed: 0.7 + rand() * 2.1,
      phase: rand() * Math.PI * 2,
      hue: rand() < 0.52 ? "white" : rand() < 0.78 ? "cyan" : rand() < 0.94 ? "violet" : "lime"
    }));
    const nodes = Array.from({ length: NODE_COUNT }, () => ({
      x: 0.04 + rand() * 0.92,
      y: 0.05 + rand() * 0.88,
      vx: (rand() - 0.5) * 0.014,
      vy: (rand() - 0.5) * 0.014,
      r: 1.5 + rand() * 2.1,
      phase: rand() * Math.PI * 2,
      tone: rand() < 0.45 ? "cyan" : rand() < 0.82 ? "indigo" : "violet"
    }));
    const pulses = Array.from({ length: PULSE_COUNT }, () => ({
      a: Math.floor(rand() * NODE_COUNT),
      b: Math.floor(rand() * NODE_COUNT),
      t: rand(),
      speed: 0.22 + rand() * 0.36
    }));
    let comet = null;
    let nextCometAt = 2.2;

    // Scene 2 (Task: Cyber Command) entities
    const SPARK_COUNT = 54;
    const sparks = Array.from({ length: SPARK_COUNT }, () => ({
      x: rand(),
      y: rand(),
      vy: 0.018 + rand() * 0.042,
      size: 1.2 + rand() * 2.0,
      phase: rand() * Math.PI * 2,
      isGold: rand() > 0.84
    }));
    const circuits = Array.from({ length: 12 }, (_, idx) => {
      const leftSide = idx % 2 === 0;
      const baseX = leftSide ? 0.04 + rand() * 0.19 : 0.77 + rand() * 0.19;
      const baseY = 0.1 + (Math.floor(idx / 2) / 5.5) * 0.72 + (rand() - 0.5) * 0.05;
      const dir = leftSide ? 1 : -1;
      const dx1 = dir * (0.045 + rand() * 0.06);
      const dy1 = (rand() > 0.5 ? 1 : -1) * (0.035 + rand() * 0.055);
      const dx2 = dir * (0.035 + rand() * 0.055);
      return {
        pts: [
          { x: baseX, y: baseY },
          { x: baseX + dx1, y: baseY },
          { x: baseX + dx1 + dx2 * 0.55, y: baseY + dy1 },
          { x: baseX + dx1 + dx2 * 1.25, y: baseY + dy1 }
        ],
        progress: rand(),
        speed: 0.14 + rand() * 0.22,
        tone: idx % 3 === 0 ? "cyan" : idx % 3 === 1 ? "emerald" : "lime"
      };
    });

    function measureFocusY(mainRect = mainEl.getBoundingClientRect()) {
      if (mainRect.height > 120 && homeSection && !homeSection.hidden) {
        const homeRect = homeSection.getBoundingClientRect();
        if (homeRect.height > 20) {
          const ratio = (homeRect.top + homeRect.height * 0.5 - mainRect.top) / mainRect.height;
          return Math.max(0.37, Math.min(0.52, ratio));
        }
      }
      return 0.44;
    }

    // Cached offscreen radial-glow sprites (eliminates ~52 createRadialGradient allocations per frame)
    const glowSpriteCache = new Map();
    function getGlowSprite(key, innerColor, midColor, outerColor) {
      let sprite = glowSpriteCache.get(key);
      if (sprite) return sprite;
      const size = 48;
      const half = size / 2;
      const off = document.createElement("canvas");
      off.width = size;
      off.height = size;
      const octx = off.getContext("2d");
      if (octx) {
        const g = octx.createRadialGradient(half, half, 0, half, half, half);
        g.addColorStop(0, innerColor);
        g.addColorStop(0.48, midColor);
        g.addColorStop(1, outerColor);
        octx.fillStyle = g;
        octx.fillRect(0, 0, size, size);
      }
      glowSpriteCache.set(key, off);
      return off;
    }

    // Preallocated zero-GC scratch buffers & precomputed trig LUTs for 2D overlay
    const nodeScreenX = new Float32Array(NODE_COUNT);
    const nodeScreenY = new Float32Array(NODE_COUNT);
    const linkBuckets = [[], [], []];
    const cursorSegments = [];
    const sparkBuckets = [[], [], [], [], [], [], [], []];
    const compassCos = new Float32Array(72);
    const compassSin = new Float32Array(72);
    for (let i = 0; i < 72; i += 1) {
      const a = (i / 72) * Math.PI * 2;
      compassCos[i] = Math.cos(a);
      compassSin[i] = Math.sin(a);
    }
    const hexCos = new Float32Array(6);
    const hexSin = new Float32Array(6);
    for (let i = 0; i < 6; i += 1) {
      const a = (i * Math.PI) / 3 + Math.PI / 6;
      hexCos[i] = Math.cos(a);
      hexSin[i] = Math.sin(a);
    }

    // Live FPS & DRS telemetry state (updated at 2Hz only when HUD enabled; always readable via window.__chatdogPerf)
    let liveFps = 0;
    let liveFrameMs = 0;
    let perfFrames = 0;
    let perfWindowStart = 0;
    let perfFrameSum = 0;
    function updatePerfHud(nowTs, frameDtMs) {
      perfFrames += 1;
      perfFrameSum += frameDtMs;
      if (!perfWindowStart) perfWindowStart = nowTs;
      const elapsedMs = nowTs - perfWindowStart;
      if (elapsedMs < 500) return;
      liveFps = Math.round((perfFrames * 1000) / Math.max(1, elapsedMs));
      liveFrameMs = perfFrameSum / Math.max(1, perfFrames);
      perfFrames = 0;
      perfFrameSum = 0;
      perfWindowStart = nowTs;
      if (typeof renderFpsHudBadge === "function") {
        renderFpsHudBadge(liveFps, liveFrameMs, glEngine.active ? glEngine.scale : 1, glEngine.active, glEngine.tier);
      }
    }
    try {
      Object.defineProperty(window, "__chatdogPerf", {
        configurable: true,
        get() {
          return {
            fps: liveFps,
            frameMs: Number(liveFrameMs.toFixed(2)),
            drsScale: glEngine.active ? Number(glEngine.scale.toFixed(2)) : 1,
            tier: glEngine.active ? glEngine.tier : -1,
            webglActive: glEngine.active,
            quality: bgQualityPreference
          };
        }
      });
    } catch {}

    function resize({ immediateGl = false } = {}) {
      const rect = mainEl.getBoundingClientRect();
      mainRectLeft = rect.left;
      mainRectTop = rect.top;
      mainRectWidth = Math.max(1, rect.width);
      mainRectHeight = Math.max(1, rect.height);
      const nextW = Math.max(1, Math.round(rect.width));
      const nextH = Math.max(1, Math.round(rect.height));
      // 2D overlay draws soft translucent particles/HUD over WebGL2: 1x DPR cuts 2D clear+composite fill by 56%!
      const nextDpr = glEngine.active ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      targetFocusY = measureFocusY(rect);
      if (nextW === width && nextH === height && nextDpr === dpr) {
        if (immediateGl && glEngine.active) glEngine.resize(width, height, { immediate: true });
        return;
      }
      width = nextW;
      height = nextH;
      dpr = nextDpr;
      focusY = targetFocusY;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      glEngine.resize(width, height, { immediate: immediateGl });
      if (reduceMq.matches && !workspace.hidden) {
        drawFrame(0);
      }
    }

    function drawChatCosmos(alpha, isLight, dt) {
      if (alpha <= 0.01) return;
      ctx.save();
      const parX = px * 22;
      const parY = py * 14;

      // Meteors and their reflections now share one clock in the shader.
      if (glEngine.active) {
        ctx.restore();
        return;
      }
      // 2D Canvas Fallback: layered polar aurora ribbons + delicate starfield
      ctx.globalAlpha = alpha;
      for (let rIdx = 0; rIdx < 3; rIdx += 1) {
        const yBase = height * (0.20 + rIdx * 0.11);
        const amp = height * (0.045 + rIdx * 0.015);
        const grad = ctx.createLinearGradient(0, yBase - amp * 2.2, 0, yBase + amp * 2.6);
        if (isLight) {
          grad.addColorStop(0, "rgba(56,189,248,0)");
          grad.addColorStop(0.45, rIdx === 1 ? "rgba(45,212,191,0.16)" : "rgba(99,102,241,0.14)");
          grad.addColorStop(1, "rgba(56,189,248,0)");
        } else {
          grad.addColorStop(0, "rgba(99,102,241,0)");
          grad.addColorStop(0.45, rIdx === 0 ? "rgba(99,102,241,0.20)" : rIdx === 1 ? "rgba(34,211,238,0.22)" : "rgba(45,212,191,0.16)");
          grad.addColorStop(1, "rgba(14,165,233,0)");
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, yBase - amp * 2.4);
        for (let x = 0; x <= width; x += 28) {
          const nx = x / Math.max(1, width);
          const wave = Math.sin(nx * 4.2 + elapsed * (0.24 + rIdx * 0.08) + rIdx * 1.9 + px * 0.4) * amp;
          ctx.lineTo(x, yBase + wave);
        }
        ctx.lineTo(width, yBase + amp * 2.4);
        ctx.closePath();
        ctx.fill();
      }
      // 1. Multi-depth twinkling starfield (full in 2D fallback)
      if (!glEngine.active) {
      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        const sx = ((s.x * width + parX * s.z) % width + width) % width;
        const sy = ((s.y * height + parY * s.z) % height + height) % height;
        const tw = 0.48 + 0.52 * Math.sin(elapsed * s.twinkleSpeed + s.phase);
        const a = (isLight ? 0.42 : 0.78) * tw * (0.45 + 0.55 * s.z);
        if (s.hue === "white") ctx.fillStyle = isLight ? `rgba(67,56,202,${a * 0.72})` : `rgba(241,245,255,${a})`;
        else if (s.hue === "cyan") ctx.fillStyle = isLight ? `rgba(2,132,199,${a * 0.85})` : `rgba(125,211,252,${a})`;
        else if (s.hue === "violet") ctx.fillStyle = isLight ? `rgba(124,58,237,${a * 0.82})` : `rgba(216,180,254,${a})`;
        else ctx.fillStyle = isLight ? `rgba(101,163,13,${a * 0.75})` : `rgba(217,241,108,${a})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.size * (0.75 + 0.25 * tw), 0, Math.PI * 2);
        ctx.fill();

        if (!isLight && s.size > 1.75 && tw > 0.82) {
          ctx.strokeStyle = `rgba(191,219,254,${a * 0.45})`;
          ctx.lineWidth = 0.7;
          const arm = s.size * 3.1;
          ctx.beginPath();
          ctx.moveTo(sx - arm, sy);
          ctx.lineTo(sx + arm, sy);
          ctx.moveTo(sx, sy - arm);
          ctx.lineTo(sx, sy + arm);
          ctx.stroke();
        }
      }
      }

      // 2. Quantum Neural Constellation nodes + glowing filaments (zero-GC flat typed arrays!)
      const speedScale = 1 + energyBoost * 1.15;
      const linkDist = Math.min(185, Math.max(115, width * 0.145));
      const linkDistSq = linkDist * linkDist;
      const b2Sq = (linkDist * 0.34) * (linkDist * 0.34);
      const b1Sq = (linkDist * 0.67) * (linkDist * 0.67);

      for (let i = 0; i < NODE_COUNT; i += 1) {
        const n = nodes[i];
        if (dt > 0) {
          n.x += n.vx * dt * speedScale;
          n.y += n.vy * dt * speedScale;
          if (n.x < 0.02 || n.x > 0.98) n.vx *= -1;
          if (n.y < 0.03 || n.y > 0.96) n.vy *= -1;
          n.x = Math.max(0.02, Math.min(0.98, n.x));
          n.y = Math.max(0.03, Math.min(0.96, n.y));
        }
        nodeScreenX[i] = n.x * width + parX * 0.65;
        nodeScreenY[i] = n.y * height + parY * 0.65;
      }

      // Quantized 3-bucket filament batching (zero Math.sqrt, zero heap allocation!)
      ctx.lineWidth = 0.85;
      linkBuckets[0].length = 0;
      linkBuckets[1].length = 0;
      linkBuckets[2].length = 0;
      cursorSegments.length = 0;
      const cRadSq = 165 * 165;
      for (let i = 0; i < NODE_COUNT; i += 1) {
        const ax = nodeScreenX[i];
        const ay = nodeScreenY[i];
        for (let j = i + 1; j < NODE_COUNT; j += 1) {
          const bx = nodeScreenX[j];
          const by = nodeScreenY[j];
          const dx = ax - bx;
          const dy = ay - by;
          const d2 = dx * dx + dy * dy;
          if (d2 > linkDistSq) continue;
          const bucketIdx = d2 < b2Sq ? 2 : d2 < b1Sq ? 1 : 0;
          linkBuckets[bucketIdx].push(ax, ay, bx, by);
        }
        if (pointerActive) {
          const cdx = ax - cursorScreenX;
          const cdy = ay - cursorScreenY;
          if (cdx * cdx + cdy * cdy < cRadSq) {
            cursorSegments.push(ax, ay);
          }
        }
      }
      const baseAlpha = isLight ? 0.28 : 0.44 + energyBoost * 0.16;
      const bucketMultipliers = [0.18, 0.48, 0.88];
      for (let bi = 0; bi < 3; bi += 1) {
        const segs = linkBuckets[bi];
        if (!segs.length) continue;
        const lineAlpha = baseAlpha * bucketMultipliers[bi];
        ctx.strokeStyle = isLight ? `rgba(79,70,229,${lineAlpha})` : `rgba(129,140,248,${lineAlpha})`;
        ctx.beginPath();
        for (let k = 0; k < segs.length; k += 4) {
          ctx.moveTo(segs[k], segs[k + 1]);
          ctx.lineTo(segs[k + 2], segs[k + 3]);
        }
        ctx.stroke();
      }
      if (cursorSegments.length) {
        ctx.strokeStyle = isLight ? "rgba(14,165,233,0.28)" : "rgba(56,189,248,0.36)";
        ctx.beginPath();
        for (let k = 0; k < cursorSegments.length; k += 2) {
          ctx.moveTo(cursorSegments[k], cursorSegments[k + 1]);
          ctx.lineTo(cursorScreenX, cursorScreenY);
        }
        ctx.stroke();
      }

      // Traveling photon pulses along active nearby links (sprite-blitted, zero gradient or Math.hypot)
      const pulseSprite = isLight
        ? getGlowSprite("pulse-l", "rgba(14,165,233,0.9)", "rgba(99,102,241,0.38)", "rgba(56,189,248,0)")
        : getGlowSprite("pulse-d", "rgba(186,230,253,0.95)", "rgba(129,140,248,0.45)", "rgba(56,189,248,0)");
      const maxPulseD2 = (linkDist * 1.45) * (linkDist * 1.45);
      const glowR = 5.5 + energyBoost * 2.5;
      const glowD = glowR * 2;
      for (let i = 0; i < pulses.length; i += 1) {
        const p = pulses[i];
        if (dt > 0) p.t += p.speed * dt * speedScale;
        const ax = nodeScreenX[p.a], ay = nodeScreenY[p.a];
        const bx = nodeScreenX[p.b], by = nodeScreenY[p.b];
        const dx = bx - ax;
        const dy = by - ay;
        const d2 = dx * dx + dy * dy;
        if (p.t >= 1 || d2 > maxPulseD2 || d2 < 144) {
          p.a = Math.floor(rand() * NODE_COUNT);
          const pax = nodeScreenX[p.a], pay = nodeScreenY[p.a];
          let bestIdx = (p.a + 1) % NODE_COUNT;
          let bestD2 = Infinity;
          for (let k = 0; k < NODE_COUNT; k += 1) {
            if (k === p.a) continue;
            const ddx = nodeScreenX[k] - pax;
            const ddy = nodeScreenY[k] - pay;
            const kd2 = ddx * ddx + ddy * ddy;
            if (kd2 < bestD2 && kd2 > 784) {
              bestD2 = kd2;
              bestIdx = k;
            }
          }
          p.b = bestIdx;
          p.t = 0;
          continue;
        }
        const pxPos = ax + dx * p.t;
        const pyPos = ay + dy * p.t;
        ctx.drawImage(pulseSprite, pxPos - glowR, pyPos - glowR, glowD, glowD);
      }

      // Draw crisp jewel-like star-nodes (cached glow sprites + single batched core pass)
      const sprCyan = isLight
        ? getGlowSprite("cyan-l", "rgba(2,132,199,0.72)", "rgba(14,165,233,0.2)", "rgba(56,189,248,0)")
        : getGlowSprite("cyan-d", "rgba(125,211,252,0.85)", "rgba(56,189,248,0.28)", "rgba(56,189,248,0)");
      const sprViolet = isLight
        ? getGlowSprite("violet-l", "rgba(124,58,237,0.7)", "rgba(147,51,234,0.18)", "rgba(168,85,247,0)")
        : getGlowSprite("violet-d", "rgba(216,180,254,0.82)", "rgba(168,85,247,0.26)", "rgba(168,85,247,0)");
      const sprIndigo = isLight
        ? getGlowSprite("indigo-l", "rgba(67,56,202,0.72)", "rgba(79,70,229,0.18)", "rgba(99,102,241,0)")
        : getGlowSprite("indigo-d", "rgba(165,180,252,0.85)", "rgba(99,102,241,0.26)", "rgba(99,102,241,0)");
      const haloScale = 2.8 + energyBoost * 1.1;
      for (let i = 0; i < NODE_COUNT; i += 1) {
        const n = nodes[i];
        const x = nodeScreenX[i];
        const y = nodeScreenY[i];
        const pulse = 0.78 + 0.22 * Math.sin(elapsed * 1.8 + n.phase);
        const haloR = n.r * haloScale * pulse;
        const sprite = n.tone === "cyan" ? sprCyan : n.tone === "violet" ? sprViolet : sprIndigo;
        ctx.drawImage(sprite, x - haloR, y - haloR, haloR * 2, haloR * 2);
      }
      ctx.fillStyle = isLight ? "rgba(30,41,82,0.85)" : "rgba(241,245,255,0.95)";
      ctx.beginPath();
      for (let i = 0; i < NODE_COUNT; i += 1) {
        const x = nodeScreenX[i];
        const y = nodeScreenY[i];
        const coreR = Math.max(0.9, nodes[i].r * 0.55);
        ctx.moveTo(x + coreR, y);
        ctx.arc(x, y, coreR, 0, Math.PI * 2);
      }
      ctx.fill();

      // 3. Soft distant orbital halo (2D fallback only)
      if (!glEngine.active) {
      const cx = width * 0.5;
      const cy = height * focusY;
      const astroR = Math.min(width, height) * 0.36;
      const orbitTilt = 0.46;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.18 + px * 0.14);

      // Outer calibrated celestial astrolabe ellipse with 60 fine azimuth ticks
      ctx.strokeStyle = isLight ? "rgba(79,70,229,0.16)" : `rgba(129,140,248,${0.18 + energyBoost * 0.1})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, astroR, astroR * orbitTilt, 0, 0, Math.PI * 2);
      ctx.stroke();

      const tickSpin = elapsed * (0.045 + energyBoost * 0.06);
      for (let i = 0; i < 60; i += 1) {
        const a = (i / 60) * Math.PI * 2 + tickSpin;
        const major = i % 5 === 0;
        const rIn = astroR * (major ? 0.955 : 0.978);
        const rOut = astroR * 1.01;
        ctx.strokeStyle = major
          ? isLight
            ? "rgba(2,132,199,0.28)"
            : "rgba(125,211,252,0.34)"
          : isLight
            ? "rgba(79,70,229,0.11)"
            : "rgba(165,180,252,0.14)";
        ctx.lineWidth = major ? 1.15 : 0.7;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn * orbitTilt);
        ctx.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut * orbitTilt);
        ctx.stroke();
      }

      // Inner counter-rotating dashed orbital ring + 3 glowing orbital satellites
      ctx.save();
      ctx.setLineDash([4, 9]);
      ctx.strokeStyle = isLight ? "rgba(124,58,237,0.15)" : `rgba(192,132,252,${0.2 + energyBoost * 0.1})`;
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.ellipse(0, 0, astroR * 0.72, astroR * 0.72 * orbitTilt, 0.28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const satSpeed = 0.34 + energyBoost * 0.42;
      for (let sIdx = 0; sIdx < 3; sIdx += 1) {
        const isInner = sIdx === 1;
        const radX = astroR * (isInner ? 0.72 : 1.0);
        const radY = radX * orbitTilt;
        const satAng = elapsed * satSpeed * (isInner ? -1.35 : 0.85) + sIdx * 2.15;
        const sx = Math.cos(satAng) * radX;
        const sy = Math.sin(satAng) * radY;

        // Delicate luminous trailing arc behind each satellite
        const trailSpan = isInner ? 0.32 : -0.26;
        ctx.strokeStyle = isInner
          ? isLight
            ? "rgba(124,58,237,0.34)"
            : "rgba(216,180,254,0.48)"
          : isLight
            ? "rgba(2,132,199,0.34)"
            : "rgba(103,232,249,0.52)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(0, 0, radX, radY, 0, Math.min(satAng, satAng + trailSpan), Math.max(satAng, satAng + trailSpan));
        ctx.stroke();

        const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, 8.5 + energyBoost * 3);
        sg.addColorStop(0, isLight ? "rgba(14,165,233,0.92)" : "rgba(224,242,254,0.98)");
        sg.addColorStop(0.45, isInner ? "rgba(168,85,247,0.42)" : "rgba(56,189,248,0.45)");
        sg.addColorStop(1, "rgba(56,189,248,0)");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(sx, sy, 8.5 + energyBoost * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Subtle harmonic pulse rings radiating softly from horizon core
      const ringBase = Math.min(width, height) * 0.26;
      for (let rIdx = 0; rIdx < 2; rIdx += 1) {
        const phase = (elapsed * (0.14 + energyBoost * 0.16) + rIdx * 0.5) % 1;
        const rad = ringBase * (0.48 + phase * 1.15);
        const ringAlpha = Math.sin(phase * Math.PI) * (isLight ? 0.11 : 0.14 + energyBoost * 0.1);
        ctx.strokeStyle = isLight
          ? `rgba(79,70,229,${ringAlpha})`
          : `rgba(129,140,248,${ringAlpha})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      }

      // 4. Periodic interstellar shooting comet
      if (dt > 0 && !comet && elapsed >= nextCometAt) {
        const fromLeft = rand() > 0.45;
        comet = {
          x: fromLeft ? width * (0.05 + rand() * 0.35) : width * (0.6 + rand() * 0.35),
          y: height * (0.06 + rand() * 0.28),
          vx: (fromLeft ? 1 : -1) * (320 + rand() * 240),
          vy: 110 + rand() * 110,
          life: 0,
          maxLife: 0.95 + rand() * 0.55
        };
      }
      if (comet) {
        if (dt > 0) {
          comet.x += comet.vx * dt;
          comet.y += comet.vy * dt;
          comet.life += dt;
        }
        const p = comet.life / comet.maxLife;
        if (p >= 1) {
          comet = null;
          nextCometAt = elapsed + 2.8 + rand() * 3.4;
        } else {
          const fade = Math.sin(p * Math.PI);
          const tailX = comet.x - comet.vx * 0.24;
          const tailY = comet.y - comet.vy * 0.24;
          const cg = ctx.createLinearGradient(comet.x, comet.y, tailX, tailY);
          cg.addColorStop(0, isLight ? `rgba(14,165,233,${0.75 * fade})` : `rgba(224,242,254,${0.95 * fade})`);
          cg.addColorStop(0.35, isLight ? `rgba(99,102,241,${0.36 * fade})` : `rgba(129,140,248,${0.55 * fade})`);
          cg.addColorStop(1, "rgba(168,85,247,0)");
          ctx.strokeStyle = cg;
          ctx.lineWidth = 2;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(comet.x, comet.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    function drawTaskCommand(alpha, isLight, dt) {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      const parX = px * 16;
      const parY = py * 12;

      if (glEngine.active) {
        ctx.restore();
        return;
      }

      const cx = width * 0.5;
      const cy = height * focusY;
      const coreR = Math.min(width, height) * 0.31;
      const rotBoost = 1 + energyBoost * 1.45;

      // 1. Tactical holographic meridian reticle core (2D fallback only)
      ctx.save();
      if (glEngine.active) ctx.globalAlpha = alpha * 0.36;
      ctx.translate(cx, cy);

      // Sweeping lidar wedge (6 smooth bands instead of 14 separate path fills)
      const sweepAngle = elapsed * 0.55 * rotBoost;
      const wedgeSpan = 0.62;
      const steps = 6;
      const wedgeR = coreR * 0.94;
      for (let i = 0; i < steps; i += 1) {
        const f0 = i / steps;
        const f1 = (i + 1) / steps;
        const a0 = sweepAngle - wedgeSpan * (1 - f0);
        const a1 = sweepAngle - wedgeSpan * (1 - f1);
        const wAlpha = f1 * f1 * (isLight ? 0.08 : 0.115 + energyBoost * 0.06);
        ctx.fillStyle = isLight ? `rgba(13,148,136,${wAlpha})` : `rgba(34,211,238,${wAlpha})`;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, wedgeR, a0, a1);
        ctx.closePath();
        ctx.fill();
      }
      // Leading laser needle
      ctx.strokeStyle = isLight ? "rgba(13,148,136,0.34)" : `rgba(52,211,153,${0.48 + energyBoost * 0.2})`;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(sweepAngle) * coreR * 0.96, Math.sin(sweepAngle) * coreR * 0.96);
      ctx.stroke();

      // 72 precision compass degree ticks batched into 2 single stroke() calls using precomputed trig LUT!
      ctx.save();
      ctx.rotate(elapsed * 0.05 * rotBoost);
      const rMaj0 = coreR * 0.91;
      const rMin0 = coreR * 0.945;
      const rOut = coreR * 0.985;
      ctx.strokeStyle = isLight ? "rgba(8,145,178,0.38)" : "rgba(34,211,238,0.48)";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (let i = 0; i < 72; i += 6) {
        const ca = compassCos[i], sa = compassSin[i];
        ctx.moveTo(ca * rMaj0, sa * rMaj0);
        ctx.lineTo(ca * rOut, sa * rOut);
      }
      ctx.stroke();
      ctx.strokeStyle = isLight ? "rgba(13,148,136,0.16)" : "rgba(52,211,153,0.2)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      for (let i = 0; i < 72; i += 1) {
        if (i % 6 === 0) continue;
        const ca = compassCos[i], sa = compassSin[i];
        ctx.moveTo(ca * rMin0, sa * rMin0);
        ctx.lineTo(ca * rOut, sa * rOut);
      }
      ctx.stroke();
      ctx.restore();

      // Segmented glowing tactical arcs (batched into 1 stroke!)
      ctx.save();
      ctx.rotate(-elapsed * 0.16 * rotBoost);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = isLight ? "rgba(13,148,136,0.3)" : "rgba(52,211,153,0.42)";
      const arcR = coreR * 0.74;
      ctx.beginPath();
      for (let k = 0; k < 3; k += 1) {
        const start = (k * Math.PI * 2) / 3;
        ctx.moveTo(Math.cos(start) * arcR, Math.sin(start) * arcR);
        ctx.arc(0, 0, arcR, start, start + 0.78);
      }
      ctx.stroke();
      ctx.restore();

      // Counter-rotating inner holographic hexagon (batched dots!)
      ctx.save();
      ctx.rotate(elapsed * 0.11 * rotBoost);
      const hexR = coreR * 0.56;
      ctx.strokeStyle = isLight ? "rgba(8,145,178,0.2)" : "rgba(34,211,238,0.24)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let v = 0; v < 6; v += 1) {
        const idx = v * 12;
        const hx = compassCos[idx] * hexR;
        const hy = compassSin[idx] * hexR;
        if (v === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = isLight ? "rgba(13,148,136,0.48)" : "rgba(110,231,183,0.72)";
      ctx.beginPath();
      for (let v = 0; v < 6; v += 1) {
        const idx = v * 12;
        const hx = compassCos[idx] * hexR;
        const hy = compassSin[idx] * hexR;
        ctx.moveTo(hx + 2.2, hy);
        ctx.arc(hx, hy, 2.2, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.restore();

      ctx.restore();

      // 2. Flank Circuit Bus Data Streams & Sprite-Blitted Photon Packets (ZERO per-frame gradient or array allocations!)
      const pktLime = isLight
        ? getGlowSprite("pkt-lime-l", "rgba(101,163,13,0.9)", "rgba(132,204,22,0.35)", "rgba(163,230,53,0)")
        : getGlowSprite("pkt-lime-d", "rgba(217,241,108,0.95)", "rgba(163,230,53,0.42)", "rgba(163,230,53,0)");
      const pktCyan = isLight
        ? getGlowSprite("pkt-cyan-l", "rgba(8,145,178,0.9)", "rgba(6,182,212,0.35)", "rgba(34,211,238,0)")
        : getGlowSprite("pkt-cyan-d", "rgba(103,232,249,0.95)", "rgba(34,211,238,0.42)", "rgba(34,211,238,0)");
      const pktEmer = isLight
        ? getGlowSprite("pkt-emer-l", "rgba(13,148,136,0.9)", "rgba(20,184,166,0.35)", "rgba(16,185,129,0)")
        : getGlowSprite("pkt-emer-d", "rgba(110,231,183,0.95)", "rgba(52,211,153,0.42)", "rgba(16,185,129,0)");
      const cOffX = parX * 0.45;
      const cOffY = parY * 0.45;
      const pRad = 6 + energyBoost * 2.5;
      const pDiam = pRad * 2;
      const cSpeedMul = 1 + energyBoost * 1.1;

      // Batch all 12 circuit bus lines into ONE stroke() and all 24 terminal nodes into ONE fill()!
      ctx.strokeStyle = isLight ? "rgba(13,148,136,0.16)" : "rgba(34,211,238,0.18)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < circuits.length; i += 1) {
        const pts = circuits[i].pts;
        ctx.moveTo(pts[0].x * width + cOffX, pts[0].y * height + cOffY);
        for (let k = 1; k < pts.length; k += 1) {
          ctx.lineTo(pts[k].x * width + cOffX, pts[k].y * height + cOffY);
        }
      }
      ctx.stroke();

      ctx.fillStyle = isLight ? "rgba(13,148,136,0.34)" : "rgba(52,211,153,0.45)";
      ctx.beginPath();
      for (let i = 0; i < circuits.length; i += 1) {
        const pts = circuits[i].pts;
        const x0 = pts[0].x * width + cOffX, y0 = pts[0].y * height + cOffY;
        const last = pts[pts.length - 1];
        const x1 = last.x * width + cOffX, y1 = last.y * height + cOffY;
        ctx.moveTo(x0 + 2, y0);
        ctx.arc(x0, y0, 2, 0, Math.PI * 2);
        ctx.moveTo(x1 + 2.2, y1);
        ctx.arc(x1, y1, 2.2, 0, Math.PI * 2);
      }
      ctx.fill();

      for (let i = 0; i < circuits.length; i += 1) {
        const c = circuits[i];
        if (dt > 0) c.progress = (c.progress + c.speed * dt * cSpeedMul) % 1;
        const pts = c.pts;
        const x0 = pts[0].x * width + cOffX, y0 = pts[0].y * height + cOffY;
        const x1 = pts[1].x * width + cOffX, y1 = pts[1].y * height + cOffY;
        const x2 = pts[2].x * width + cOffX, y2 = pts[2].y * height + cOffY;
        const x3 = pts[3].x * width + cOffX, y3 = pts[3].y * height + cOffY;
        const l0 = Math.hypot(x1 - x0, y1 - y0);
        const l1 = Math.hypot(x2 - x1, y2 - y1);
        const l2 = Math.hypot(x3 - x2, y3 - y2);
        let distLeft = c.progress * (l0 + l1 + l2);
        let pkX, pkY;
        if (distLeft <= l0) {
          const f = l0 > 0 ? distLeft / l0 : 0;
          pkX = x0 + (x1 - x0) * f;
          pkY = y0 + (y1 - y0) * f;
        } else if (distLeft <= l0 + l1) {
          const f = l1 > 0 ? (distLeft - l0) / l1 : 0;
          pkX = x1 + (x2 - x1) * f;
          pkY = y1 + (y2 - y1) * f;
        } else {
          const f = l2 > 0 ? Math.min(1, (distLeft - l0 - l1) / l2) : 0;
          pkX = x2 + (x3 - x2) * f;
          pkY = y2 + (y3 - y2) * f;
        }
        const spr = c.tone === "lime" ? pktLime : c.tone === "cyan" ? pktCyan : pktEmer;
        ctx.drawImage(spr, pkX - pRad, pkY - pRad, pDiam, pDiam);
      }

      // 3. Rising Holographic Telemetry Sparks (4 quantized opacity buckets = zero per-spark string allocations!)
      for (let b = 0; b < 8; b += 1) sparkBuckets[b].length = 0;
      const spSpeed = 1 + energyBoost * 0.9;
      for (let i = 0; i < SPARK_COUNT; i += 1) {
        const sp = sparks[i];
        if (dt > 0) {
          sp.y -= sp.vy * dt * spSpeed;
          if (sp.y < -0.04) {
            sp.y = 1.04;
            sp.x = rand();
          }
        }
        const flicker = 0.45 + 0.55 * Math.sin(elapsed * 2.6 + sp.phase);
        const edgeFade = Math.min(1, sp.y * 4, (1 - sp.y) * 4);
        const normA = edgeFade * flicker;
        if (normA <= 0.05) continue;
        const bin = normA > 0.75 ? 3 : normA > 0.5 ? 2 : normA > 0.25 ? 1 : 0;
        const bucket = sparkBuckets[(sp.isGold ? 4 : 0) + bin];
        const sz = sp.size;
        bucket.push(sp.x * width + parX * 0.55 - sz * 0.5, sp.y * height + parY * 0.55 - sz * 0.5, sz);
      }
      const spAlphas = isLight ? [0.10, 0.20, 0.31, 0.42] : [0.16, 0.34, 0.54, 0.72];
      for (let b = 0; b < 8; b += 1) {
        const arr = sparkBuckets[b];
        if (!arr.length) continue;
        const isGold = b >= 4;
        const a = spAlphas[b & 3];
        ctx.fillStyle = isGold
          ? isLight
            ? `rgba(101,163,13,${a})`
            : `rgba(217,241,108,${a})`
          : isLight
            ? `rgba(13,148,136,${a})`
            : `rgba(52,211,153,${a})`;
        for (let k = 0; k < arr.length; k += 3) {
          ctx.fillRect(arr[k], arr[k + 1], arr[k + 2], arr[k + 2]);
        }
      }

      // 4. Peripheral Tactical Harmonic Telemetry Micro-Spectrum (batched into 3 fillStyle sets total!)
      if (width >= 540) {
        const barCount = 12;
        const barW = 3;
        const barGap = 4;
        const specW = barCount * (barW + barGap);
        const baseY = height - 26;
        const accentFill = isLight ? "rgba(101,163,13,0.42)" : `rgba(217,241,108,${0.46 + energyBoost * 0.28})`;
        const mainFill = isLight ? "rgba(13,148,136,0.34)" : `rgba(52,211,153,${0.36 + energyBoost * 0.26})`;
        const freq = 2.1 + energyBoost * 2.8;
        const maxH = 14 + energyBoost * 10;
        for (let pass = 0; pass < 2; pass += 1) {
          ctx.fillStyle = pass === 0 ? accentFill : mainFill;
          for (let sIdx = 0; sIdx < 2; sIdx += 1) {
            const side = sIdx === 0 ? -1 : 1;
            const startX = side < 0 ? 24 : width - 24 - specW;
            const sidePhase = side > 0 ? 1.7 : 0;
            for (let b = 0; b < barCount; b += 1) {
              if ((b % 4 === 0) !== (pass === 0)) continue;
              const wave = 0.24 + 0.76 * Math.abs(Math.sin(elapsed * freq + b * 0.58 + sidePhase) * Math.cos(elapsed * 0.85 + b * 0.31));
              const h = 4 + wave * maxH;
              ctx.fillRect(startX + b * (barW + barGap), baseY - h, barW, h);
            }
          }
        }
        ctx.fillStyle = isLight ? "rgba(8,145,178,0.22)" : "rgba(34,211,238,0.24)";
        ctx.fillRect(24, baseY + 3, specW - barGap, 1);
        ctx.fillRect(width - 24 - specW, baseY + 3, specW - barGap, 1);
      }

      ctx.restore();
    }

    function appendHexSubpath(cx, cy, r) {
      ctx.moveTo(cx + hexCos[0] * r, cy + hexSin[0] * r);
      for (let i = 1; i < 6; i += 1) {
        ctx.lineTo(cx + hexCos[i] * r, cy + hexSin[i] * r);
      }
      ctx.closePath();
    }

    function drawHexCell(cx, cy, r) {
      ctx.beginPath();
      appendHexSubpath(cx, cy, r);
    }

    function drawTransitionFx(isLight, dt) {
      if (!transitionFx.active) return;
      if (dt > 0) transitionFx.t += dt;
      const p = transitionFx.t / transitionFx.duration;
      if (p >= 1) {
        transitionFx.active = false;
        return;
      }

      const isToTask = transitionFx.dir === "task";
      const cx = width * 0.5;
      const cy = height * focusY;
      const maxR = Math.hypot(width, height) * 0.64;
      const easeOut3 = v => 1 - Math.pow(1 - Math.max(0, Math.min(1, v)), 3);
      const easeOut4 = v => 1 - Math.pow(1 - Math.max(0, Math.min(1, v)), 4);

      ctx.save();
      if (!isLight) ctx.globalCompositeOperation = "lighter";

      if (isToTask) {
        // ===================================================================
        // TASK ENTRY: "Astral Violet Meadow" — Cinematic Camera Iris & Volumetric Moonlight Reveal
        // Pure atmospheric lens bloom + soft mist drift (zero geometric radar/HUD overlays!)
        // ===================================================================
        const horizY = cy + height * 0.082;

        // 1. Wide Anamorphic Volumetric Moonlight Horizon Mist Bloom
        if (p < 0.90) {
          const hp = easeOut3(Math.min(1, p / 0.64));
          const fade = Math.sin(Math.min(1, p / 0.90) * Math.PI);
          const liftR = Math.max(width * 0.62 * hp, height * 0.34);

          ctx.save();
          ctx.translate(cx, horizY);
          ctx.scale(1.55, 0.38 + hp * 0.14);
          const violetLift = ctx.createRadialGradient(0, 0, 0, 0, 0, Math.max(1, liftR));
          violetLift.addColorStop(0, isLight ? `rgba(99,102,241,${0.18 * fade})` : `rgba(148,163,255,${0.26 * fade})`);
          violetLift.addColorStop(0.45, isLight ? `rgba(139,92,246,${0.09 * fade})` : `rgba(109,68,212,${0.16 * fade})`);
          violetLift.addColorStop(1, "rgba(30,27,75,0)");
          ctx.fillStyle = violetLift;
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(1, liftR), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // 2. Cinema Prime Lens Optical Breathing Glow & Soft Bokeh Veil
        if (p < 0.72) {
          const flare = Math.sin((p / 0.72) * Math.PI);
          const bloomR = Math.min(width, height) * (0.30 + easeOut3(p / 0.72) * 0.42);
          const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, bloomR);
          bg.addColorStop(0, isLight ? `rgba(139,92,246,${0.14 * flare})` : `rgba(196,210,255,${0.22 * flare})`);
          bg.addColorStop(0.46, isLight ? `rgba(167,139,250,${0.08 * flare})` : `rgba(124,92,232,${0.14 * flare})`);
          bg.addColorStop(1, "rgba(46,16,101,0)");
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.arc(cx, cy, bloomR, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // ===================================================================
        // CHAT ENTRY: "Aurora Silk Drift" (Glacier Sky · Periwinkle · Mint)
        // Serene sweeping northern-lights silk ribbons — cohesive with Chat A!
        // ===================================================================
        // 1. Triple Velvety Zero-Edge Aurora Silk Washes + Feathered Luminous Crest Curves
        if (p < 0.90) {
          const rp = easeOut3(Math.min(1, p / 0.84));
          const fade = Math.sin(Math.min(1, p / 0.90) * Math.PI);
          const ribbons = [
            { yFrac: 0.28, amp: 26, freq: 3.8, phase: 0.4, shift: -1, col: isLight ? "rgba(99,102,241," : "rgba(129,140,248,", sprKey: "ar-ind" },
            { yFrac: 0.44, amp: 32, freq: 3.1, phase: 2.1, shift: 1, col: isLight ? "rgba(14,165,233," : "rgba(56,189,248,", sprKey: "ar-cyn" },
            { yFrac: 0.60, amp: 22, freq: 4.3, phase: 3.7, shift: -1, col: isLight ? "rgba(13,148,136," : "rgba(94,234,212,", sprKey: "ar-mnt" }
          ];
          for (let rIdx = 0; rIdx < ribbons.length; rIdx += 1) {
            const rb = ribbons[rIdx];
            const baseY = height * rb.yFrac + (rp - 0.5) * rb.shift * -34;
            const sprite = getGlowSprite(
              `${rb.sprKey}-${isLight ? "l" : "d"}`,
              `${rb.col}${isLight ? 0.34 : 0.46})`,
              `${rb.col}${isLight ? 0.14 : 0.20})`,
              `${rb.col}0)`
            );
            // Smooth overlapping elliptical aurora clouds (ZERO hard polygon or edge-cap seams!)
            ctx.save();
            ctx.globalAlpha = fade * (isLight ? 0.72 : 0.86);
            const stamps = 6;
            const stampW = width * 0.44;
            const stampH = height * (0.24 + rIdx * 0.03);
            for (let s = 0; s < stamps; s += 1) {
              const nx = (s + 0.5) / stamps;
              const wx = nx * width;
              const wave =
                Math.sin(nx * rb.freq + rp * 2.2 * rb.shift + rb.phase) * rb.amp +
                Math.cos(nx * rb.freq * 1.7 - rp * 1.5) * (rb.amp * 0.32);
              const wy = baseY + wave;
              ctx.drawImage(sprite, wx - stampW * 0.5, wy - stampH * 0.5, stampW, stampH);
            }
            ctx.restore();

            // Delicate feathered crest shimmer tracing the silky wave center
            const cg = ctx.createLinearGradient(0, 0, width, 0);
            cg.addColorStop(0, `${rb.col}0)`);
            cg.addColorStop(0.24, `${rb.col}${(isLight ? 0.22 : 0.38) * fade})`);
            cg.addColorStop(0.5, isLight ? `rgba(186,230,253,${0.24 * fade})` : `rgba(224,242,254,${0.42 * fade})`);
            cg.addColorStop(0.76, `${rb.col}${(isLight ? 0.22 : 0.38) * fade})`);
            cg.addColorStop(1, `${rb.col}0)`);
            ctx.strokeStyle = cg;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            for (let x = 0; x <= width; x += 32) {
              const nx = x / Math.max(1, width);
              const wave =
                Math.sin(nx * rb.freq + rp * 2.2 * rb.shift + rb.phase) * rb.amp +
                Math.cos(nx * rb.freq * 1.7 - rp * 1.5) * (rb.amp * 0.32);
              if (x === 0) ctx.moveTo(x, baseY + wave);
              else ctx.lineTo(x, baseY + wave);
            }
            ctx.stroke();
          }
        }

        // 2. Soft Dual Skylight Halo Ripples
        if (p < 0.76) {
          const sp = easeOut4(p / 0.76);
          const a = (1 - sp) * (isLight ? 0.38 : 0.62);
          ctx.strokeStyle = isLight ? `rgba(14,165,233,${a})` : `rgba(125,211,252,${a})`;
          ctx.lineWidth = 0.9 + (1 - sp) * 2.6;
          ctx.beginPath();
          ctx.arc(cx, cy, 18 + sp * maxR * 1.02, 0, Math.PI * 2);
          ctx.stroke();

          if (p > 0.06) {
            const sp2 = easeOut4((p - 0.06) / 0.70);
            const a2 = (1 - sp2) * (isLight ? 0.30 : 0.48);
            ctx.strokeStyle = isLight ? `rgba(79,70,229,${a2})` : `rgba(165,180,252,${a2})`;
            ctx.lineWidth = 0.75 + (1 - sp2) * 2.0;
            ctx.beginPath();
            ctx.arc(cx, cy, 10 + sp2 * maxR * 0.86, 0, Math.PI * 2);
            ctx.stroke();
          }
          if (p < 0.40) {
            const flare = Math.sin((p / 0.40) * Math.PI);
            const bloomR = Math.min(width, height) * (0.26 + easeOut3(p / 0.40) * 0.30);
            const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, bloomR);
            bg.addColorStop(0, isLight ? `rgba(56,189,248,${0.18 * flare})` : `rgba(224,242,254,${0.32 * flare})`);
            bg.addColorStop(0.42, isLight ? `rgba(99,102,241,${0.12 * flare})` : `rgba(129,140,248,${0.22 * flare})`);
            bg.addColorStop(1, "rgba(45,212,191,0)");
            ctx.fillStyle = bg;
            ctx.beginPath();
            ctx.arc(cx, cy, bloomR, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // 3. Soft Polar Starlight Drift Streaks
        if (p < 0.64) {
          const wp = p / 0.64;
          const wFade = Math.sin(wp * Math.PI);
          ctx.lineCap = "round";
          for (let pass = 0; pass < 3; pass += 1) {
            ctx.lineWidth = pass === 2 ? 1.0 : 1.45;
            ctx.strokeStyle =
              pass === 0
                ? isLight ? `rgba(14,165,233,${0.34 * wFade})` : `rgba(56,189,248,${0.52 * wFade})`
                : pass === 1
                  ? isLight ? `rgba(79,70,229,${0.30 * wFade})` : `rgba(165,180,252,${0.50 * wFade})`
                  : isLight ? `rgba(14,165,233,${0.50 * wFade})` : `rgba(224,242,254,${0.82 * wFade})`;
            ctx.beginPath();
            for (let i = 0; i < transitionFx.rays.length; i += 1) {
              const ray = transitionFx.rays[i];
              if (pass === 0 && ray.accent) continue;
              if (pass === 1 && !ray.accent) continue;
              const prog = easeOut3(Math.min(1, wp * ray.speed));
              const rHead = 24 + prog * maxR * ray.reach;
              const rTail = pass === 2
                ? Math.max(16, rHead - ray.len * 0.28 * (1 - prog * 0.4))
                : Math.max(10, rHead - ray.len * 0.72 * (1 - prog * 0.4));
              ctx.moveTo(cx + ray.cos * rTail, cy + ray.sin * rTail);
              ctx.lineTo(cx + ray.cos * rHead, cy + ray.sin * rHead);
            }
            ctx.stroke();
          }
        }
      }

      // 5. Frost Prism & Polar Stardust Motes (batched diamonds — ZERO Matrix lime!)
      const drag = dt > 0 ? Math.exp(-2.8 * dt) : 1;
      const ea = Math.max(0, (1 - p) * 0.85);
      if (ea > 0.02) {
        const sizeScale = (0.45 + 0.55 * (1 - p)) * 1.38;
        for (let pass = 0; pass < 2; pass += 1) {
          const wantAccent = pass === 1;
          ctx.fillStyle = isToTask
            ? wantAccent
              ? isLight ? `rgba(217,119,6,${ea * 0.28})` : `rgba(253,230,138,${ea * 0.36})`
              : isLight ? `rgba(99,102,241,${ea * 0.28})` : `rgba(199,210,254,${ea * 0.38})`
            : wantAccent
              ? isLight ? `rgba(79,70,229,${ea * 0.76})` : `rgba(165,180,252,${ea * 0.92})`
              : isLight ? `rgba(14,165,233,${ea * 0.76})` : `rgba(186,230,253,${ea * 0.92})`;
          ctx.beginPath();
          for (let i = 0; i < transitionFx.embers.length; i += 1) {
            const em = transitionFx.embers[i];
            if (pass === 0 && dt > 0) {
              em.x += em.vx * dt;
              em.y += em.vy * dt;
              em.vx *= drag;
              em.vy *= drag;
            }
            if (Boolean(em.accent) !== wantAccent) continue;
            const d = em.size * sizeScale;
            if (isToTask) {
              const rMote = Math.max(0.8, d * 0.44);
              ctx.moveTo(em.x + rMote, em.y);
              ctx.arc(em.x, em.y, rMote, 0, Math.PI * 2);
            } else {
              ctx.moveTo(em.x, em.y - d);
              ctx.lineTo(em.x + d, em.y);
              ctx.lineTo(em.x, em.y + d);
              ctx.lineTo(em.x - d, em.y);
              ctx.closePath();
            }
          }
          ctx.fill();
        }
      }

      ctx.restore();
    }

    function drawFrame(dt) {
      if (!width || !height) resize();
      if (!width || !height) return;
      const targetMix = chatMode === "task" ? 1 : 0;
      const targetEnergy = isSending ? 1 : 0;
      const targetReading = threadSection && !threadSection.hidden ? 1 : 0;
      const homeVisible = Boolean(homeSection && !homeSection.hidden);
      if (homeVisible !== lastHomeVisible) {
        lastHomeVisible = homeVisible;
        targetFocusY = measureFocusY();
      }
      if (dt > 0) {
        elapsed += dt;
        // The scene shader already applies smoothstep. Bound dual-scene rendering
        // and reverse from the current position if the user switches back.
        const step = dt / 0.32;
        modeMix += Math.max(-step, Math.min(step, targetMix - modeMix));
        energyBoost += (targetEnergy - energyBoost) * Math.min(1, dt * 3.5);
        readingFocus += (targetReading - readingFocus) * Math.min(1, dt * 4.2);
        if (Math.abs(targetReading - readingFocus) < 0.002) readingFocus = targetReading;
        focusY += (targetFocusY - focusY) * Math.min(1, dt * 6.0);
        if (Math.abs(targetFocusY - focusY) < 0.0005) focusY = targetFocusY;
        px += (targetPx - px) * Math.min(1, dt * 3.8);
        py += (targetPy - py) * Math.min(1, dt * 3.8);
      } else {
        modeMix = targetMix;
        energyBoost = targetEnergy;
        readingFocus = targetReading;
        focusY = targetFocusY;
      }

      const isLight =
        themePreference === "light" ? true : themePreference === "dark" ? false : lightMq.matches;
      let warpIntensity = 0;
      if (transitionFx.active && transitionFx.duration > 0) {
        const tp = Math.max(0, Math.min(1, transitionFx.t / transitionFx.duration));
        warpIntensity = Math.sin(Math.min(1, tp / 0.72) * Math.PI) * (tp < 0.72 ? 1 : 0);
      }
      if (glEngine.active) {
        glEngine.render(elapsed, modeMix, energyBoost, warpIntensity, isLight ? 1 : 0, px, py, dt, readingFocus, 1 - focusY);
      }

      // Smart 2D overlay cadence: full 60-120Hz during transitions/pointer/2D fallback;
      // 30Hz ambient updates over active WebGL2 (paused in Tier 0 so low-power GPUs lock >= 60 FPS!)
      overlayAccumDt += dt;
      const need2dNow =
        !glEngine.active ||
        transitionFx.active ||
        dt === 0 ||
        (glEngine.tier > 0 && (pointerActive || overlayAccumDt >= 0.032));
      if (glEngine.active && glEngine.tier === 0 && !transitionFx.active) {
        if (!overlayClearedForTier0) {
          ctx.clearRect(0, 0, width, height);
          overlayClearedForTier0 = true;
        }
      } else if (need2dNow) {
        const dt2d = overlayAccumDt;
        overlayAccumDt = 0;
        overlayClearedForTier0 = false;
        ctx.clearRect(0, 0, width, height);
        drawChatCosmos(1 - modeMix, isLight, dt2d);
        drawTaskCommand(modeMix, isLight, dt2d);
        drawTransitionFx(isLight, dt2d);
      }
    }

    let overlayAccumDt = 0;
    let overlayClearedForTier0 = false;

    function loop(ts) {
      rafId = 0;
      if (
        workspace.hidden ||
        document.hidden ||
        reduceMq.matches ||
        bgQualityPreference === "minimal" ||
        document.documentElement.classList.contains("chatdog-admin-open")
      ) {
        return;
      }
      if (document.documentElement.dataset.chatdogRouteTransition === "admin-leaving") {
        lastTs = 0;
        return;
      }
      if (pointerDirty) {
        pointerDirty = false;
        cursorScreenX = pointerX - mainRectLeft;
        cursorScreenY = pointerY - mainRectTop;
        targetPx = Math.max(-0.5, Math.min(0.5, cursorScreenX / mainRectWidth - 0.5));
        targetPy = Math.max(-0.5, Math.min(0.5, cursorScreenY / mainRectHeight - 0.5));
      }
      const rawDtMs = lastTs ? Math.max(1, ts - lastTs) : 16.67;
      const dt = Math.min(0.05, Math.max(0.001, rawDtMs / 1000));
      lastTs = ts;
      drawFrame(dt);
      updatePerfHud(ts, rawDtMs);
      rafId = requestAnimationFrame(loop);
    }

    function stop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTs = 0;
      transitionFx.active = false;
      sweepEl?.classList.remove("is-sweeping");
      if (hudClearTimer) {
        clearTimeout(hudClearTimer);
        hudClearTimer = null;
      }
      hudEl?.classList.remove("is-playing");
      mainEl.classList.remove("is-entering-task", "is-entering-chat");
      effortTrigger?.classList.remove("is-lock-sheen");
    }

    function triggerModeTransition(nextDir) {
      if (reduceMq.matches) return;
      const isToTask = nextDir === "task";
      if (!width || !height) resize();
      focusY = targetFocusY;
      const cx = (width || 800) * 0.5;
      const cy = (height || 640) * focusY;

      // 1. Seed AAA Canvas hyperspace burst, iris, hex-wave & embers
      const rayCount = isToTask ? 64 : 52;
      transitionFx.active = true;
      transitionFx.dir = nextDir;
      transitionFx.t = 0;
      transitionFx.duration = isToTask ? 0.72 : 0.64;
      transitionFx.rays = Array.from({ length: rayCount }, (_, i) => {
        const ang = (i / rayCount) * Math.PI * 2 + (rand() - 0.5) * 0.07;
        return {
          ang,
          cos: Math.cos(ang),
          sin: Math.sin(ang),
          speed: 0.92 + rand() * 0.65,
          reach: 0.72 + rand() * 0.48,
          len: 44 + rand() * 96,
          width: 0.9 + rand() * 1.65,
          accent: rand() > 0.72
        };
      });
      transitionFx.embers = Array.from({ length: isToTask ? 42 : 34 }, () => {
        const ang = rand() * Math.PI * 2;
        const spd = 180 + rand() * 520;
        return {
          x: cx + Math.cos(ang) * (16 + rand() * 40),
          y: cy + Math.sin(ang) * (16 + rand() * 40),
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          size: 1.5 + rand() * 2.5,
          phase: rand() * Math.PI * 2,
          accent: rand() > 0.68
        };
      });

      // Only restart in-flight CSS animations on a rapid reversal.
      const restarting = Boolean(hudClearTimer);
      if (hudClearTimer) {
        clearTimeout(hudClearTimer);
        hudClearTimer = null;
      }
      if (sweepEl) sweepEl.classList.remove("is-sweeping");
      if (hudEl) {
        hudEl.dataset.dir = nextDir;
        if (hudKickerEl) hudKickerEl.textContent = isToTask ? t("hudTaskKicker") : t("hudChatKicker");
        if (hudTitleEl) hudTitleEl.textContent = isToTask ? t("hudTaskTitle") : t("hudChatTitle");
        hudEl.classList.remove("is-playing");
      }
      mainEl.classList.remove("is-entering-task", "is-entering-chat");
      if (effortTrigger) effortTrigger.classList.remove("is-lock-sheen");

      if (restarting) void mainEl.offsetWidth;

      if (sweepEl) sweepEl.classList.add("is-sweeping");
      if (hudEl) hudEl.classList.add("is-playing");
      mainEl.classList.add(isToTask ? "is-entering-task" : "is-entering-chat");
      if (effortTrigger && isToTask) effortTrigger.classList.add("is-lock-sheen");

      hudClearTimer = setTimeout(() => {
        hudClearTimer = null;
        sweepEl?.classList.remove("is-sweeping");
        hudEl?.classList.remove("is-playing");
        mainEl.classList.remove("is-entering-task", "is-entering-chat");
        effortTrigger?.classList.remove("is-lock-sheen");
      }, 850);
    }

    function sync({ sweep = false } = {}) {
      if (
        workspace.hidden ||
        document.hidden ||
        document.documentElement.classList.contains("chatdog-admin-open") ||
        bgQualityPreference === "minimal"
      ) {
        stop();
        if (bgQualityPreference === "minimal" && width && height) {
          ctx.clearRect(0, 0, width, height);
        }
        return;
      }
      // Lazy-init WebGL2 only once the workspace is actually visible & not minimal!
      glEngine.ensureInit();
      resize({ immediateGl: true });
      if (glEngine.active) glEngine.rebuildFbos();
      if (sweep) triggerModeTransition(chatMode);
      if (reduceMq.matches) {
        stop();
        drawFrame(0);
        return;
      }
      // Let the active frame loop own the switch. A zero-delta draw snaps modeMix.
      if (!rafId) {
        drawFrame(0);
        lastTs = 0;
        rafId = requestAnimationFrame(loop);
      }
    }

    mainEl.addEventListener(
      "pointermove",
      event => {
        if (!width || !height) return;
        pointerX = event.clientX;
        pointerY = event.clientY;
        pointerDirty = true;
        pointerActive = true;
      },
      { passive: true }
    );
    mainEl.addEventListener(
      "pointerleave",
      () => {
        pointerActive = false;
        pointerDirty = false;
        targetPx = 0;
        targetPy = 0;
      },
      { passive: true }
    );

    let resizeFrame = 0;
    function queueResize() {
      if (resizeFrame || workspace.hidden || document.hidden || document.documentElement.classList.contains("chatdog-admin-open")) return;
      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = 0;
        if (
          !workspace.hidden &&
          !document.hidden &&
          !document.documentElement.classList.contains("chatdog-admin-open") &&
          bgQualityPreference !== "minimal"
        ) {
          resize();
        }
      });
    }
    if (typeof ResizeObserver === "function") {
      const ro = new ResizeObserver(queueResize);
      ro.observe(mainEl);
    }
    window.addEventListener("resize", queueResize);
    window.addEventListener("pageshow", event => {
      if (event.persisted) sync();
    });
    document.addEventListener("visibilitychange", () => sync());
    lightMq.addEventListener?.("change", () => {
      if (!workspace.hidden) drawFrame(0);
    });
    reduceMq.addEventListener?.("change", () => sync());

    return { sync };
  })();

  function syncSciFiBackdrop(opts) {
    sciFiEngine.sync(opts);
  }
  // =========================================================================
  // 12. Chat Request Packing & Sending
  // =========================================================================
  function buildChatPayloadMessages(promptText, mode, baseMessages = null, latestAttachments = [], effort = "low") {
    const latestTurn = { role: "user", content: promptText };
    if (Array.isArray(latestAttachments) && latestAttachments.length > 0) {
      latestTurn.attachments = toApiAttachmentPayload(latestAttachments);
    }
    const packed = [latestTurn];
    const encoder = new TextEncoder();
    const history = Array.isArray(baseMessages) ? baseMessages.slice() : (activeConversation?.messages || []).slice();
    const maxContextMessages = Math.min(36, effort === "high" ? MAX_CONTEXT_MESSAGES : effort === "medium" ? 16 : 12);
    const maxPayloadBytes = effort === "high" ? 48 * 1024 : effort === "medium" ? 36 * 1024 : 28 * 1024;
    const OLD_ASSISTANT_TRIM_CHARS = 2000;
    let pairsAdded = 0;

    // Walk backward in complete valid user+assistant pairs so history ALWAYS starts on a "user" turn.
    // Keep the most recent 2 turns verbatim and compact older verbose replies to speed up model prefill.
    for (let i = history.length - 1; i >= 1; i -= 1) {
      if (packed.length + 2 > maxContextMessages) break;
      const assistantMsg = history[i];
      const userMsg = history[i - 1];
      if (assistantMsg?.role === "assistant" && userMsg?.role === "user") {
        let userText = typeof userMsg.content === "string" ? userMsg.content.trim() : "";
        if (!userText && Array.isArray(userMsg.attachments) && userMsg.attachments.length > 0) {
          userText = userMsg.attachments.map(a => `[${a?.name || "attachment"}]`).join(" ");
        }
        let assistantText = typeof assistantMsg.content === "string" ? assistantMsg.content.trim() : "";
        if (!userText || !assistantText || [...userText].length > MAX_USER_CHARS || [...assistantText].length > 32000) {
          break;
        }
        if (pairsAdded >= 2 && assistantText.length > OLD_ASSISTANT_TRIM_CHARS) {
          assistantText = `${[...assistantText].slice(0, OLD_ASSISTANT_TRIM_CHARS).join("")}…`;
        }
        const candidateTextOnly = [
          { role: "user", content: userText },
          { role: "assistant", content: assistantText },
          ...packed.map((m, idx) => (idx === packed.length - 1 ? { role: m.role, content: m.content } : m))
        ];
        const size = encoder.encode(JSON.stringify({ mode, messages: candidateTextOnly })).byteLength;
        if (size > maxPayloadBytes) break;
        packed.unshift({ role: "user", content: userText }, { role: "assistant", content: assistantText });
        pairsAdded += 1;
        i -= 1;
      }
    }
    return packed;
  }

  function resizePrompt() {
    if (!promptInput) return;
    promptInput.style.height = "auto";
    promptInput.style.height = Math.min(promptInput.scrollHeight, 150) + "px";
    if (typeof syncPromptCharCounter === "function") syncPromptCharCounter();
  }

  function splitSettledMarkdownBlocks(rawText) {
    const lines = String(rawText || "").replace(/\r\n/g, "\n").split("\n");
    const settled = [];
    let cur = [];
    let inCodeFence = false;
    let inMathBlock = false;
    const isListLine = s => /^(\s*)([-*+] |\d+[.)] )/.test(s);

    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!inCodeFence && trimmed === "$$") {
        inMathBlock = !inMathBlock;
        cur.push(line);
        continue;
      }
      if (!inMathBlock && /^```/.test(trimmed)) {
        if (!inCodeFence && /^```[^`]+```$/.test(trimmed)) {
          cur.push(line);
          continue;
        }
        inCodeFence = !inCodeFence;
        cur.push(line);
        continue;
      }

      if (!inCodeFence && !inMathBlock && !trimmed) {
        let nextIdx = i + 1;
        while (nextIdx < lines.length && !lines[nextIdx].trim()) nextIdx += 1;
        if (nextIdx < lines.length && cur.length > 0) {
          const nextLine = lines[nextIdx];
          const curHasList = cur.some(isListLine);
          if (curHasList && isListLine(nextLine)) {
            cur.push(line);
            continue;
          }
          settled.push(cur.join("\n"));
          cur = [];
          i = nextIdx - 1;
          continue;
        }
      }
      cur.push(line);
    }
    return { settled, tail: cur.join("\n") };
  }

  function reconcileStreamingReply(bodyWrap, fullText, streamState) {
    if (!streamState.replyRoot || !bodyWrap.contains(streamState.replyRoot)) {
      const root = document.createElement("div");
      root.className = "account-reply";
      root.dataset.streamIncremental = "1";
      const anchor = document.createComment("stream-tail");
      root.append(anchor);
      bodyWrap.replaceChildren(root);
      streamState.replyRoot = root;
      streamState.tailAnchor = anchor;
      streamState.settledTexts = [];
    }

    const { settled, tail } = splitSettledMarkdownBlocks(fullText);
    const root = streamState.replyRoot;
    const anchor = streamState.tailAnchor;

    let matchCount = 0;
    while (
      matchCount < streamState.settledTexts.length &&
      matchCount < settled.length &&
      streamState.settledTexts[matchCount] === settled[matchCount]
    ) {
      matchCount += 1;
    }

    if (matchCount < streamState.settledTexts.length) {
      root.replaceChildren(anchor);
      streamState.settledTexts = [];
      matchCount = 0;
    }

    for (let i = matchCount; i < settled.length; i += 1) {
      const blockNode = renderMarkdownReply(settled[i], { isStreaming: false });
      const frag = document.createDocumentFragment();
      while (blockNode.firstChild) frag.append(blockNode.firstChild);
      root.insertBefore(frag, anchor);
      streamState.settledTexts.push(settled[i]);
    }

    while (anchor.nextSibling) {
      anchor.nextSibling.remove();
    }

    if (tail.trim()) {
      const tailNode = renderStreamingReplyNode(tail);
      const frag = document.createDocumentFragment();
      while (tailNode.firstChild) frag.append(tailNode.firstChild);
      root.append(frag);
    } else {
      const cursor = document.createElement("span");
      cursor.className = "account-stream-cursor";
      cursor.setAttribute("aria-hidden", "true");
      root.append(cursor);
    }
    streamState.lastTail = tail;
    streamState.renderedText = fullText;
    return root;
  }

  function renderStreamingReplyNode(text) {
    const body = renderMarkdownReply(text, { isStreaming: true });
    const cursor = document.createElement("span");
    cursor.className = "account-stream-cursor";
    cursor.setAttribute("aria-hidden", "true");
    const lastEl = body.lastElementChild;
    if (lastEl && ["P", "H3", "BLOCKQUOTE"].includes(lastEl.tagName)) {
      lastEl.append(cursor);
    } else if (lastEl && lastEl.classList?.contains("account-code-block")) {
      const codeTarget = q("code", lastEl);
      if (codeTarget) codeTarget.append(cursor);
      else body.append(cursor);
    } else if (lastEl && lastEl.tagName === "PRE" && lastEl.firstElementChild) {
      lastEl.firstElementChild.append(cursor);
    } else if (lastEl && ["UL", "OL"].includes(lastEl.tagName) && lastEl.lastElementChild) {
      lastEl.lastElementChild.append(cursor);
    } else {
      body.append(cursor);
    }
    return body;
  }

  async function sendChatStream(payload, signal, onDelta, onStatus = null) {
    const response = await fetch("/api/chat", {
      method: "POST",
      credentials: "same-origin",
      signal,
      headers: {
        "Content-Type": "application/json",
        Accept: "text/event-stream, application/json"
      },
      body: JSON.stringify({ ...payload, stream: true })
    });

    const contentType = (response.headers.get("content-type") || "").toLowerCase();
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      const code = data?.error?.code || "request_failed";
      const reason = data?.error?.reason || "";
      const err = new Error(mapServerError(code, data?.error?.message, reason));
      err.code = code;
      err.reason = reason;
      err.status = response.status;
      if ((response.status === 401 || code === "not_signed_in") && currentUser) {
        handleSessionExpired();
      }
      throw err;
    }

    if (contentType.includes("application/json") || !response.body) {
      const data = await response.json().catch(() => ({}));
      return {
        reply: data?.reply || "",
        model: data?.model || null,
        truncated: Boolean(data?.truncated),
        sources: Array.isArray(data?.sources) ? data.sources : []
      };
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let fullReply = "";
    let model = null;
    let receivedDone = false;
    let truncated = false;
    let sources = [];

    const processFrames = flush => {
      const blocks = buffer.split(/\r?\n\r?\n/);
      buffer = flush ? "" : blocks.pop() || "";
      for (const block of blocks) {
        const dataLines = [];
        for (const line of block.split(/\r?\n/)) {
          if (line.startsWith("data:")) dataLines.push(line.slice(5).trimStart());
        }
        if (!dataLines.length) continue;
        let ev;
        try {
          ev = JSON.parse(dataLines.join("\n"));
        } catch {
          continue;
        }
        if (ev?.type === "delta" && typeof ev.text === "string" && ev.text) {
          fullReply += ev.text;
          onDelta(fullReply);
        } else if (ev?.type === "status" && typeof ev.stage === "string") {
          onStatus?.(ev.stage);
        } else if (ev?.type === "sources" && Array.isArray(ev.sources)) {
          sources = ev.sources;
        } else if (ev?.type === "done") {
          receivedDone = true;
          if (ev.model) model = ev.model;
          if (ev.truncated) truncated = true;
          if (Array.isArray(ev.sources) && ev.sources.length) sources = ev.sources;
        } else if (ev?.type === "error") {
          if (!fullReply.trim()) {
            const code = ev.code || "upstream_error";
            const reason = ev.reason || "";
            const err = new Error(mapServerError(code, ev.message, reason));
            err.code = code;
            err.reason = reason;
            throw err;
          }
          truncated = true;
        }
      }
    };

    try {
      while (true) {
        const { value, done } = await reader.read().catch(error => {
          if (signal?.aborted || !fullReply.trim()) throw error;
          truncated = true;
          return { done: true };
        });
        if (done) break;
        if (value) {
          buffer += decoder.decode(value, { stream: true });
          processFrames(false);
        }
      }
      buffer += decoder.decode();
      processFrames(true);
    } finally {
      reader.cancel().catch(() => {});
    }

    return { reply: fullReply, model, truncated: truncated || !receivedDone, sources };
  }

  function hasImageWebSearchIntent(rawText) {
    const text = String(rawText || "").trim();
    if (!text) return false;
    return (
      /(?:上網|網上|在網上|網站|網站上|網路|網絡|上网|网上|在网站|网络).{0,10}(?:搜|查|搵|找)/i.test(text) ||
      /(?:搜尋|搜索|搜一?下|查一?下|google|グーグル).{0,14}(?:真實|真实|外觀|外观|圖片|图片|相片|照片|樣|样|造型|資料|资料|特徵|特征|實物|实物)/i.test(
        text
      ) ||
      /(?:真實|真实|實物|实物).{0,6}(?:圖片|图片|相片|照片|外觀|外观|樣|样|造型|參考|参考)/i.test(text) ||
      /(?:先|首先).{0,6}(?:搜|查|搵|找)/i.test(text) ||
      /\b(?:search|look\s*up|google|find)\b.{0,28}\b(?:web|online|internet|real(?:-world)?|photo|image|picture|reference|appearance)\b/i.test(
        text
      ) ||
      /\b(?:from|based\s+on|reference)\s+(?:a\s+)?(?:real(?:-world)?|actual|online)\s+(?:photo|image|picture|appearance|landmark|design|reference)\b/i.test(
        text
      ) ||
      /\bweb\s*search\b/i.test(text) ||
      /(?:ネット|ウェブ|オンライン|グーグル|google).{0,8}(?:検索|調べ|探)/i.test(text) ||
      /(?:実物|本物|実際).{0,6}(?:写真|画像|見た目|姿|参考)/i.test(text) ||
      /検索して.{0,12}(?:描|書|作|生成)/i.test(text)
    );
  }

  function extractAutoImagePrompt(rawText, attachments = [], isContinueAppend = false, opts = {}) {
    const text = String(rawText || "").trim();
    if (!text) return null;
    if (opts?.forceImageGen) return text;
    if (isContinueAppend) return null;
    const slashMatch = /^\/(?:imagine|image|draw|畫圖|畫|画图|画)\s+([\s\S]+)$/i.exec(text);
    if (slashMatch?.[1]?.trim()) {
      return slashMatch[1].trim();
    }
    if (imageGenMode) {
      return text;
    }
    if (Array.isArray(attachments) && attachments.length > 0) return null;
    if (
      /\b(python|javascript|typescript|html|css|svg|canvas|react|mermaid|code|script|tutorial|explain)\b/i.test(text) ||
      /(點樣|如何|怎麼|為什麼|程式|代碼|語法|步驟|教學|原理)/.test(text)
    ) {
      return null;
    }
    if (
      /(?:幫我|帮我|請|请|可唔可以|麻煩|麻烦)?(?:畫|画|繪製|绘制|製作|制作|生成|整|做)(?:出|返)?(?:一張|一幅|一隻|一個|一张|一幅|一只|一个|張|幅|张)?.*?(?:圖片|图片|畫作|画作|插畫|插画|海報|海报|桌布|壁紙|壁纸|頭像|头像|風景圖|风景图|logo|画像|イラスト)/i.test(
        text
      ) ||
      /(?:再|然後|然后|並|并).{0,6}(?:畫|画|繪製|绘制|整|生成).{0,10}(?:卡通|漫畫|漫画|插畫|插画|動漫|动漫|水彩|油畫|油画|像素|海報|海报|頭像|头像|版|風格|风格)/i.test(
        text
      ) ||
      /^(?:幫我|帮我|請|请)?(?:畫|画|繪製|绘制|生成一張|生成一张|製作一張|制作一张|整張|整张)(?:一?(?:張|幅|隻|個|张|只|个))?.{2,}/i.test(
        text
      ) ||
      /^(?:please\s+)?(?:draw|paint|sketch|generate|create|make)\s+(?:me\s+)?(?:an?\s+)?(?:image|picture|photo|illustration|artwork|wallpaper|poster|logo|icon)\b/i.test(
        text
      ) ||
      /\b(?:and|then)\s+(?:draw|paint|sketch|illustrate|generate|create|turn\s+it\s+into)\b.{0,28}\b(?:cartoon|anime|chibi|comic|watercolor|illustration|image|picture|art|style)\b/i.test(
        text
      )
    ) {
      return text;
    }
    return null;
  }

  async function requestGeneratedImage(promptText, signal, { webSearch = false } = {}) {
    return apiRequest("/api/images", {
      method: "POST",
      signal,
      body: JSON.stringify({
        prompt: promptText,
        replyLang: currentLanguage,
        ...(webSearch ? { webSearch: true } : {})
      })
    });
  }

  async function sendChatMessage(rawText, isRetry = false, retryAttachments = null, opts = {}) {
    if (isSending || isTranscribing || isRequestingMic || isSettlingRecorder || !currentUser || !promptInput) return;
    if (isLiveDictating || isAiRecording) {
      const wasAiRecording = isAiRecording;
      stopAllVoice({ cancel: false });
      if (wasAiRecording) return;
    }
    stopActiveTts();
    editingUserMsgIndex = null;
    const text = String(rawText || "").trim();
    const hasOverrideMessages = Array.isArray(opts?.baseMessagesOverride);
    const appendIdx = Number.isInteger(opts?.appendToAssistantIndex) ? opts.appendToAssistantIndex : -1;
    const isContinueAppend =
      appendIdx >= 0 &&
      activeConversation &&
      Array.isArray(activeConversation.messages) &&
      activeConversation.messages[appendIdx]?.role === "assistant";
    const turnAttachments = isRetry
      ? Array.isArray(retryAttachments)
        ? retryAttachments.slice()
        : []
      : hasOverrideMessages || isContinueAppend
        ? []
        : pendingAttachments.slice();
    if (!text && turnAttachments.length === 0) return;
    if ([...text].length > MAX_USER_CHARS) {
      if (chatStatus) chatStatus.textContent = t("errPromptTooLong");
      return;
    }

    const storedAttachments = toStoredAttachmentMeta(turnAttachments);
    const detectedImagePrompt = extractAutoImagePrompt(text, turnAttachments, isContinueAppend, opts);
    const isImageRequest = Boolean(detectedImagePrompt);
    const wantsImageWebSearch = isImageRequest && (webSearchEnabled || hasImageWebSearchIntent(detectedImagePrompt));
    const requestMode = chatMode;
    const requestEffort = isImageRequest ? "image" : getEffectiveEffort(requestMode);
    const isNewConv = !activeConversation;
    const baseConversation = activeConversation
      ? {
          ...activeConversation,
          messages: hasOverrideMessages
            ? opts.baseMessagesOverride.slice()
            : Array.isArray(activeConversation.messages)
              ? activeConversation.messages.slice()
              : []
        }
      : null;
    if (baseConversation && hasOverrideMessages && activeConversation) {
      activeConversation = {
        ...activeConversation,
        messages: baseConversation.messages.slice()
      };
    }
    if (baseConversation && deletingIds.has(String(baseConversation.id))) return;
    const targetConvId = baseConversation?.id || crypto.randomUUID();
    const pendingKey = getPendingKey(requestMode, targetConvId, isNewConv);

    const controller = new AbortController();
    const sendJob = {
      controller,
      saving: false,
      userStopped: false,
      mode: requestMode,
      effort: requestEffort,
      imageWebSearch: wantsImageWebSearch,
      startedAt: Date.now(),
      convId: targetConvId,
      isNew: isNewConv,
      prompt: text,
      rawAttachments: turnAttachments,
      storedAttachments,
      streamText: "",
      streamState: { replyRoot: null, tailAnchor: null, settledTexts: [], lastTail: "", renderedText: "" },
      historyRendered: false
    };
    activeSend = sendJob;
    const timer = setTimeout(() => controller.abort(), CHAT_TIMEOUT_MS);
    let streamRenderRaf = 0;
    let streamRenderTimer = 0;
    let lastStreamPaintAt = 0;

    const cancelPendingStreamRender = () => {
      if (streamRenderRaf) {
        cancelAnimationFrame(streamRenderRaf);
        streamRenderRaf = 0;
      }
      if (streamRenderTimer) {
        clearTimeout(streamRenderTimer);
        streamRenderTimer = 0;
      }
    };

    const flushStreamingBubble = () => {
      streamRenderRaf = 0;
      streamRenderTimer = 0;
      lastStreamPaintAt = performance.now();
      if (activeSend !== sendJob || !currentUser || !isViewingActiveSend() || !threadSection) return;
      const bubble = q('[data-streaming-bubble="true"]', threadSection);
      const nearBottom = threadSection.scrollHeight - threadSection.scrollTop - threadSection.clientHeight < 120;
      if (bubble) {
        stopWaitingTimer();
        bubble.classList.remove("is-waiting");
        delete bubble.dataset.effort;
        const avatar = q(".account-assistant-avatar", bubble);
        let bodyWrap = q(".account-assistant-body", bubble);
        if (!bodyWrap) {
          bodyWrap = document.createElement("div");
          bodyWrap.className = "account-assistant-body";
          if (avatar) bubble.replaceChildren(avatar, bodyWrap);
          else bubble.replaceChildren(bodyWrap);
        }
        reconcileStreamingReply(bodyWrap, sendJob.streamText, sendJob.streamState);
        if (nearBottom) {
          threadSection.scrollTop = threadSection.scrollHeight;
        }
        if (typeof syncScrollToBottomButton === "function") {
          syncScrollToBottomButton({ hasNewDelta: !nearBottom, isNearBottom: nearBottom });
        }
      } else {
        renderThread({ loading: true, animate: false });
      }
    };

    const scheduleStreamPaint = isFirstDelta => {
      if (isFirstDelta) {
        cancelPendingStreamRender();
        flushStreamingBubble();
        return;
      }
      if (streamRenderRaf || streamRenderTimer) return;
      const minIntervalMs = sendJob.streamText.length > 800 ? 32 : 0;
      const elapsed = performance.now() - lastStreamPaintAt;
      if (minIntervalMs > 0 && elapsed < minIntervalMs) {
        streamRenderTimer = setTimeout(() => {
          streamRenderTimer = 0;
          if (!streamRenderRaf) {
            streamRenderRaf = requestAnimationFrame(flushStreamingBubble);
          }
        }, minIntervalMs - elapsed);
      } else {
        streamRenderRaf = requestAnimationFrame(flushStreamingBubble);
      }
    };

    const persistTurn = (
      replyText,
      { stopped = false, streamedVisibly = false, sources = [], images = [], truncated = false } = {}
    ) => {
      const cleanReply = replyText.trim();
      const hasImages = Array.isArray(images) && images.length > 0;
      const now = Date.now();
      const existingMessages = baseConversation?.messages ? baseConversation.messages.slice() : [];
      let updatedMessages;
      if (isContinueAppend && existingMessages[appendIdx]?.role === "assistant") {
        const prev = existingMessages[appendIdx];
        const prevText = String(prev.content || "").trimEnd();
        const needsJoinSpace =
          prevText &&
          cleanReply &&
          /[A-Za-z0-9]$/.test(prevText) &&
          /^[A-Za-z0-9]/.test(cleanReply);
        const mergedContent = prevText + (needsJoinSpace ? " " : "") + cleanReply;
        const mergedSources = [];
        const seenUrls = new Set();
        for (const s of [...(Array.isArray(prev.sources) ? prev.sources : []), ...(Array.isArray(sources) ? sources : [])]) {
          if (s?.url && !seenUrls.has(s.url)) {
            seenUrls.add(s.url);
            mergedSources.push(s);
          }
        }
        const nextAssistant = {
          role: "assistant",
          content: mergedContent,
          at: Date.now(),
          ...(mergedSources.length > 0 ? { sources: mergedSources } : {}),
          ...(stopped || truncated ? { truncated: true } : {})
        };
        updatedMessages = existingMessages.slice();
        updatedMessages[appendIdx] = nextAssistant;
      } else {
        const userEntry = { role: "user", content: text, at: now };
        if (storedAttachments.length > 0) userEntry.attachments = storedAttachments;
        const assistantEntry = {
          role: "assistant",
          content: cleanReply,
          at: Date.now(),
          ...(hasImages ? { images } : {}),
          ...(Array.isArray(sources) && sources.length > 0 ? { sources } : {}),
          ...(stopped || truncated ? { truncated: true } : {})
        };
        updatedMessages = existingMessages.concat([userEntry, assistantEntry]);
      }

      const defaultTitle =
        text || (storedAttachments[0]?.name ? `📎 ${storedAttachments[0].name}` : t("historyFallback"));
      const savedConversation = baseConversation
        ? {
            ...baseConversation,
            messages: updatedMessages,
            updatedAt: Date.now()
          }
        : {
            id: targetConvId,
            mode: requestMode,
            title: defaultTitle.slice(0, 120),
            messages: updatedMessages,
            createdAt: now,
            updatedAt: Date.now()
          };

      const wasViewing = isViewingActiveSend();
      sendJob.saving = true;

      if (requestMode === chatMode) {
        cachedConversations = [
          savedConversation,
          ...cachedConversations.filter(c => String(c.id) !== String(savedConversation.id))
        ];
      }

      if (wasViewing) {
        const nearBottom = threadSection
          ? threadSection.scrollHeight - threadSection.scrollTop - threadSection.clientHeight < 140
          : true;
        activeConversation = {
          ...savedConversation,
          messages: savedConversation.messages.slice()
        };
        pendingTurn = null;

        // Fast-path in-place finalization: preserves committed DOM, user selection & <pre> scroll!
        const liveBubble =
          streamedVisibly && !isContinueAppend && threadSection
            ? q('[data-streaming-bubble="true"]', threadSection)
            : null;
        const bodyWrap = liveBubble ? q(".account-assistant-body", liveBubble) : null;
        const liveRoot = sendJob.streamState?.replyRoot;
        const liveAnchor = sendJob.streamState?.tailAnchor;
        const canFinalizeInPlace = Boolean(
          liveBubble &&
            bodyWrap &&
            liveRoot &&
            liveAnchor &&
            liveBubble.contains(liveRoot) &&
            liveRoot.contains(liveAnchor) &&
            sendJob.streamText.trim() === cleanReply
        );

        if (canFinalizeInPlace) {
          if (sendJob.streamState.renderedText !== cleanReply) {
            reconcileStreamingReply(bodyWrap, cleanReply, sendJob.streamState);
          }
          if (shareBtn) shareBtn.hidden = false;
          if (autoTtsEnabled && cleanReply) {
            const ttsBtn = q(".account-act-tts", liveBubble);
            if (ttsBtn) toggleMessageSpeech(cleanReply, ttsBtn);
          }
          qa(".account-stream-cursor", liveRoot).forEach(el => el.remove());
          while (liveAnchor.nextSibling) {
            liveAnchor.nextSibling.remove();
          }
          const finalTail = String(sendJob.streamState.lastTail || "");
          if (finalTail.trim()) {
            const finalTailNode = renderMarkdownReply(finalTail, { isStreaming: false });
            const frag = document.createDocumentFragment();
            while (finalTailNode.firstChild) frag.append(finalTailNode.firstChild);
            liveRoot.append(frag);
          }
          liveAnchor.remove();
          delete liveRoot.dataset.streamIncremental;

          const assistantIdx = savedConversation.messages.length - 1;
          const userIdx = assistantIdx - 1;
          if (requestMode === "task") {
            enhanceTaskChecklistBoard(liveRoot, {
              interactiveChecklist: true,
              convId: String(savedConversation.id),
              msgIndex: assistantIdx
            });
          }

          delete liveBubble.dataset.streamingBubble;
          liveBubble.classList.remove("is-waiting");
          delete liveBubble.dataset.effort;

          // Only the newest assistant message keeps the Regenerate button
          qa(".account-act-regen", threadSection).forEach(btn => btn.remove());

          // Attach Edit button to the finalized user bubble immediately preceding this reply
          const prevUserBubble = liveBubble.previousElementSibling;
          if (
            prevUserBubble?.classList?.contains("account-user-message") &&
            userIdx >= 0 &&
            text &&
            !q(".account-user-edit-btn", prevUserBubble)
          ) {
            prevUserBubble.append(createUserEditButton(userIdx));
          }

          if (bodyWrap) {
            if (stopped || truncated) {
              bodyWrap.append(createTruncatedNoticeBar(assistantIdx, true));
            }
            const sourcesBar = renderSourcesBar(sources);
            if (sourcesBar) bodyWrap.append(sourcesBar);
            const regenPrefix = savedConversation.messages.slice(0, Math.max(0, userIdx));
            bodyWrap.append(
              buildAssistantActionBar(cleanReply, {
                canRegenerate: Boolean(text),
                onRegenerate: text
                  ? () => {
                      if (isSending) return;
                      stopActiveTts();
                      sendChatMessage(text, false, null, { baseMessagesOverride: regenPrefix });
                    }
                  : null
              })
            );
          }
        } else {
          renderThread({ animate: !streamedVisibly });
        }

        if (nearBottom && threadSection) threadSection.scrollTop = threadSection.scrollHeight;
        if (typeof syncScrollToBottomButton === "function") syncScrollToBottomButton();
      }
      if (requestMode === chatMode) {
        sendJob.historyRendered = true;
        renderHistoryList();
      }
      if (chatStatus) chatStatus.textContent = stopped ? t("stoppedStatus") : t("idleStatus");

      // Optimistic non-blocking background save serialized per conversation ID so composer unlocks in 0ms
      const convKey = String(savedConversation.id);
      const saveUser = currentUser;
      const bodyStr = JSON.stringify(savedConversation);
      const useKeepalive = bodyStr.length <= 60 * 1024;
      const prevSave = saveQueueByConvId.get(convKey) || Promise.resolve();
      const nextSave = prevSave
        .catch(() => {})
        .then(async () => {
          if (!currentUser || currentUser !== saveUser || deletedConvIds.has(convKey)) return;
          const saveCtrl = new AbortController();
          const saveTimer = setTimeout(() => saveCtrl.abort(), 15000);
          try {
            await apiRequest("/api/conversations", {
              method: "POST",
              body: bodyStr,
              signal: saveCtrl.signal,
              ...(useKeepalive ? { keepalive: true } : {})
            });
          } catch (saveErr) {
            if (currentUser === saveUser && !deletedConvIds.has(convKey) && chatStatus && !isSending) {
              chatStatus.textContent = t("errSaveWarning");
            }
            void saveErr;
          } finally {
            clearTimeout(saveTimer);
          }
        })
        .finally(() => {
          if (saveQueueByConvId.get(convKey) === nextSave) {
            saveQueueByConvId.delete(convKey);
          }
        });
      saveQueueByConvId.set(convKey, nextSave);
    };

    if (!isRetry) {
      promptInput.value = "";
      promptInput.style.height = "auto";
      if (typeof syncPromptCharCounter === "function") syncPromptCharCounter();
      modeDrafts[requestMode] = "";
      pendingAttachments = [];
      modeAttachments[requestMode] = [];
      renderPendingAttachments();
    }

    pendingTurn = null;
    failedTurns.delete(pendingKey);
    setSendingState(true);
    if (chatStatus) {
      chatStatus.textContent = isImageRequest
        ? wantsImageWebSearch
          ? t("waitingImageSearchGen")
          : t("waitingImageGen")
        : requestMode === "task"
          ? t("waitingTask")
          : t("waitingChat");
    }
    renderThread({ loading: true, animate: true });

    try {
      if (isImageRequest) {
        const imgResult = await requestGeneratedImage(detectedImagePrompt, controller.signal, {
          webSearch: wantsImageWebSearch
        });
        clearTimeout(timer);
        if (activeSend !== sendJob || !currentUser) return;
        const createdImg = imgResult?.image;
        if (!createdImg?.url) {
          throw new Error(t("errImageFailed"));
        }
        const imgSources = Array.isArray(imgResult?.sources) ? imgResult.sources : [];
        persistTurn(imgResult.reply || "", {
          stopped: false,
          streamedVisibly: false,
          images: [createdImg],
          sources: imgSources
        });
        if (chatStatus) {
          if (imgResult?.searchFallback) chatStatus.textContent = t("statusImageSearchFallback");
          else if (imgResult?.webSearchUsed) chatStatus.textContent = t("statusImageSearchDone");
        }
        return;
      }
      const payloadMessages = buildChatPayloadMessages(
        text,
        requestMode,
        baseConversation?.messages || [],
        turnAttachments,
        requestEffort
      );
      const chatRequestBody = {
        mode: requestMode,
        thinkingEffort: requestEffort,
        messages: payloadMessages,
        ...(webSearchEnabled ? { webSearch: true } : {}),
        ...(customInstructionsText.trim() ? { customInstructions: customInstructionsText.trim() } : {}),
        replyLang: currentLanguage
      };
      const answer = await sendChatStream(
        chatRequestBody,
        controller.signal,
        partialText => {
          if (activeSend !== sendJob || !currentUser) return;
          const isFirstDelta = !sendJob.streamText;
          sendJob.streamText = partialText;
          if (navigator.onLine === false) {
        if (!promptInput.value.trim() && text) {
          promptInput.value = text;
          resizePrompt();
        }
        if (!pendingAttachments.length && turnAttachments.length) {
          pendingAttachments = turnAttachments.slice();
          renderPendingAttachments();
        }
        notifyOfflinePreserved();
      }
      if (isViewingActiveSend()) {
            scheduleStreamPaint(isFirstDelta);
          }
        },
        stage => {
          if (activeSend !== sendJob || !currentUser) return;
          const statusMsg =
            stage === "continuing"
              ? t("statusContinuing")
              : stage === "search_fallback"
                ? t("statusSearchFallback")
                : stage === "failover"
                  ? t("statusFailover")
                  : "";
          if (statusMsg && chatStatus) chatStatus.textContent = statusMsg;
          if (statusMsg && isViewingActiveSend() && threadSection) {
            const subEl = q('[data-streaming-bubble="true"] .account-wait-label', threadSection);
            if (subEl) subEl.textContent = statusMsg;
          }
        }
      );

      cancelPendingStreamRender();
      clearTimeout(timer);
      if (activeSend !== sendJob || !currentUser) return;
      if (typeof answer.reply !== "string" || !answer.reply.trim()) {
        throw new Error(t("errGeneric"));
      }

      persistTurn(answer.reply, {
        stopped: false,
        streamedVisibly: Boolean(sendJob.streamText),
        sources: Array.isArray(answer.sources) ? answer.sources : [],
        truncated: Boolean(answer.truncated)
      });
    } catch (error) {
      cancelPendingStreamRender();
      clearTimeout(timer);
      if (activeSend !== sendJob || !currentUser) return;

      if (sendJob.userStopped) {
        const partial = String(sendJob.streamText || "").trim();
        if (partial) {
          persistTurn(partial, { stopped: true, streamedVisibly: true });
        } else {
          if (!modeDrafts[requestMode] && text) modeDrafts[requestMode] = text;
          if (!modeAttachments[requestMode]?.length && turnAttachments.length) {
            modeAttachments[requestMode] = turnAttachments.slice();
          }
          if (chatMode === requestMode) {
            if (!promptInput.value.trim() && text) {
              promptInput.value = text;
              resizePrompt();
            }
            if (!pendingAttachments.length && turnAttachments.length) {
              pendingAttachments = turnAttachments.slice();
              renderPendingAttachments();
            }
          }
          if (navigator.onLine === false) {
        if (!promptInput.value.trim() && text) {
          promptInput.value = text;
          resizePrompt();
        }
        if (!pendingAttachments.length && turnAttachments.length) {
          pendingAttachments = turnAttachments.slice();
          renderPendingAttachments();
        }
        notifyOfflinePreserved();
      }
      if (isViewingActiveSend()) {
            pendingTurn = null;
            activeSend = null;
            renderThread({ animate: false });
          }
          if (chatStatus) chatStatus.textContent = t("stoppedStatus");
        }
        return;
      }

      const errorText =
        navigator.onLine === false
          ? t("errOffline")
          : error?.name === "AbortError"
            ? t("errUpstreamTimeout")
            : error?.message || t("errGeneric");
      const failedEntry = {
        prompt: text,
        attachments: storedAttachments,
        rawAttachments: turnAttachments,
        failed: true,
        errorText
      };
      failedTurns.set(pendingKey, failedEntry);
      if (navigator.onLine === false) {
        if (!promptInput.value.trim() && text) {
          promptInput.value = text;
          resizePrompt();
        }
        if (!pendingAttachments.length && turnAttachments.length) {
          pendingAttachments = turnAttachments.slice();
          renderPendingAttachments();
        }
        notifyOfflinePreserved();
      }
      if (isViewingActiveSend()) {
        pendingTurn = failedEntry;
        activeSend = null;
        renderThread({ animate: false });
        if (chatStatus) chatStatus.textContent = t("retryStatus");
      } else if (chatStatus) {
        chatStatus.textContent = t("idleStatus");
      }
    } finally {
      cancelPendingStreamRender();
      stopWaitingTimer();
      clearTimeout(timer);
      const finishedCurrent = activeSend === sendJob;
      if (finishedCurrent) {
        activeSend = null;
      }
      if (!activeSend) {
        setSendingState(false);
        if (finishedCurrent && currentUser && sendJob.mode === chatMode && !sendJob.historyRendered) {
          renderHistoryList();
        }
        const activeEl = document.activeElement;
        const focusInSidebarOrDialog =
          sidebar?.contains(activeEl) || securityDialog.open || resetDialog.open || deleteDialog.open || settingsDialog.open || cmdDialog.open;
        if (
          currentUser &&
          !workspace.hidden &&
          !focusInSidebarOrDialog &&
          !matchMedia("(pointer: coarse)").matches &&
          !promptInput.disabled
        ) {
          promptInput.focus({ preventScroll: true });
        }
      }
    }
  }

  // =========================================================================
  // 13. Event Listeners
  // =========================================================================
  qa("[data-account-mode]").forEach(link => {
    link.addEventListener("click", event => {
      event.preventDefault();
      openAuthOverlay(link.dataset.accountMode === "create" ? "create" : "login");
    });
  });

  q(".account-side a[href='#top']", overlay)?.addEventListener("click", () => {
    closeAuthOverlay();
  });

  loginTab?.addEventListener("click", () => setAuthMode("login"));
  createTab?.addEventListener("click", () => setAuthMode("create"));
  closeAuthBtn?.addEventListener("click", closeAuthOverlay);
  overlay.addEventListener("click", event => {
    if (event.target === overlay) closeAuthOverlay();
  });

  document.addEventListener("keydown", event => {
    if (document.documentElement.classList.contains("chatdog-admin-open")) return;
    if (event.key === "Escape" && !event.defaultPrevented) {
      if (securityDialog.open || resetDialog.open || deleteDialog.open || settingsDialog.open || cmdDialog.open) return;
      if ((attachMenu && !attachMenu.hidden) || (effortBar && !effortBar.hidden)) {
        const focusWhich = attachMenu && !attachMenu.hidden ? "attach" : "effort";
        closeComposerPopovers({ focusTrigger: focusWhich });
        return;
      }
      if (!overlay.hidden) closeAuthOverlay();
      else if (workspace.classList.contains("sidebar-open")) closeDrawer(true);
    }
  });

  document.addEventListener("click", event => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (attachMenu && !attachMenu.hidden && !target.closest("#account-attach-menu") && !target.closest("#account-attach-btn")) {
      attachMenu.hidden = true;
      attachBtn?.setAttribute("aria-expanded", "false");
    }
    if (effortBar && !effortBar.hidden && !target.closest("#account-effort-bar") && !target.closest("#account-effort-trigger")) {
      effortBar.hidden = true;
      effortTrigger?.setAttribute("aria-expanded", "false");
    }
  });

  document.addEventListener("focusin", event => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (attachMenu && !attachMenu.hidden && !attachMenu.contains(target) && !attachBtn?.contains(target)) {
      attachMenu.hidden = true;
      attachBtn?.setAttribute("aria-expanded", "false");
    }
    if (effortBar && !effortBar.hidden && !effortBar.contains(target) && !effortTrigger?.contains(target)) {
      effortBar.hidden = true;
      effortTrigger?.setAttribute("aria-expanded", "false");
    }
  });

  [addPhotoBtn, addFileBtn].filter(Boolean).forEach((btn, idx, items) => {
    btn.addEventListener("keydown", event => {
      if (event.key === "ArrowDown" || event.key === "ArrowRight") {
        event.preventDefault();
        items[(idx + 1) % items.length]?.focus({ preventScroll: true });
      } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
        event.preventDefault();
        items[(idx - 1 + items.length) % items.length]?.focus({ preventScroll: true });
      }
    });
  });

  securityDialog.addEventListener("cancel", event => {
    event.stopPropagation();
    if (isSecSubmitting) event.preventDefault();
  });
  resetDialog.addEventListener("cancel", event => {
    event.stopPropagation();
    if (isResetSubmitting) event.preventDefault();
  });
  resetDialog.addEventListener("close", () => {
    unmountTurnstileSlot("reset");
  });
  deleteCancelBtn.addEventListener("click", () => closeDeleteDialog());
  deleteCloseBtn.addEventListener("click", () => closeDeleteDialog());
  deleteConfirmBtn.addEventListener("click", () => confirmDeleteConversation());
  deleteDialog.addEventListener("click", event => {
    if (event.target === deleteDialog && !isDeleteSubmitting) closeDeleteDialog();
  });
  deleteDialog.addEventListener("cancel", event => {
    event.preventDefault();
    event.stopPropagation();
    if (!isDeleteSubmitting) closeDeleteDialog();
  });

  qa(".account-show", overlay).forEach(btn => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.show || "");
      if (!target) return;
      const show = target.type === "password";
      target.type = show ? "text" : "password";
      btn.textContent = show ? t("hide") : t("show");
      btn.setAttribute("aria-pressed", String(show));
    });
  });

  usernameInput?.addEventListener("input", updateAdminFieldVisibility);

  forgotBtn?.addEventListener("click", () => {
    if (isAuthSubmitting) return;
    resetReqForm.reset();
    resetRedeemForm.reset();
    const typedUsername = (usernameInput?.value || "").trim();
    if (typedUsername) {
      resetReqUserInput.value = typedUsername;
      resetRedeemUserInput.value = typedUsername;
    }
    setResetTab("request");
    resetDialog.showModal();
    mountTurnstile("reset", "reset_request");
    resetReqUserInput.focus();
  });

  resetTabReq.addEventListener("click", () => {
    if (!isResetSubmitting) setResetTab("request");
  });
  resetTabRedeem.addEventListener("click", () => {
    if (!isResetSubmitting) setResetTab("redeem");
  });
  resetReqClose.addEventListener("click", () => {
    if (!isResetSubmitting) resetDialog.close();
  });
  resetRedeemClose.addEventListener("click", () => {
    if (!isResetSubmitting) resetDialog.close();
  });

  resetReqForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (isResetSubmitting) return;
    resetStatus.textContent = "";
    const uname = resetReqUserInput.value.trim();
    if (!/^[A-Za-z0-9_-]{3,24}$/.test(uname)) {
      resetStatus.textContent = t("errInvalidUsername");
      return;
    }
    const turnstileToken = getTurnstileToken("reset");
    if (isTurnstileEnabled() && !turnstileToken) {
      resetStatus.textContent = t("botCheckRequired");
      highlightTurnstileRequired("reset");
      return;
    }
    isResetSubmitting = true;
    resetReqSubmit.disabled = true;
    resetReqClose.disabled = true;
    resetTabRedeem.disabled = true;
    resetReqSubmit.textContent = t("resetSending");
    try {
      await apiRequest("/api/auth/reset-requests", {
        method: "POST",
        suppressSessionRedirect: true,
        body: JSON.stringify({
          username: uname,
          note: resetNoteInput.value.trim(),
          ...(turnstileToken ? { "cf-turnstile-response": turnstileToken } : {})
        })
      });
      resetNoteInput.value = "";
      resetRedeemUserInput.value = uname;
      resetStatus.textContent = t("resetReqSent");
    } catch (error) {
      resetStatus.textContent = error?.message || t("errGeneric");
    } finally {
      isResetSubmitting = false;
      resetReqSubmit.disabled = false;
      resetReqClose.disabled = false;
      resetTabRedeem.disabled = false;
      resetReqSubmit.textContent = t("resetSubmitReq");
      resetTurnstileSlot("reset");
    }
  });

  resetRedeemForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (isResetSubmitting) return;
    resetStatus.textContent = "";
    const uname = resetRedeemUserInput.value.trim();
    const code = resetCodeInput.value.trim();
    const nextPw = resetNewPw.input.value;
    const confirmPw = resetConfirmPw.input.value;
    if (!uname || uname.length > 64) {
      resetStatus.textContent = t("errInvalidUsername");
      return;
    }
    if (!code) {
      resetStatus.textContent = t("resetInvalidCode");
      return;
    }
    if ([...nextPw].length < 8 || nextPw.length > 1024 || !nextPw.trim()) {
      resetStatus.textContent = t("errInvalidPassword");
      return;
    }
    if (nextPw !== confirmPw) {
      resetStatus.textContent = t("errPasswordMismatch");
      return;
    }
    isResetSubmitting = true;
    resetRedeemSubmit.disabled = true;
    resetRedeemClose.disabled = true;
    resetTabReq.disabled = true;
    resetRedeemSubmit.textContent = t("resetSending");
    try {
      const result = await apiRequest("/api/auth/reset-password", {
        method: "POST",
        suppressSessionRedirect: true,
        body: JSON.stringify({
          username: uname,
          resetCode: code,
          newPassword: nextPw,
          confirmPassword: confirmPw
        })
      });
      resetRedeemForm.reset();
      if (resetDialog.open) resetDialog.close();
      await migrateLegacyHistoryIfAny(result.user);
      activateWorkspace(result.user);
    } catch (error) {
      resetStatus.textContent = error?.message || t("resetInvalidCode");
    } finally {
      isResetSubmitting = false;
      resetRedeemSubmit.disabled = false;
      resetRedeemClose.disabled = false;
      resetTabReq.disabled = false;
      resetRedeemSubmit.textContent = t("resetApplyBtn");
    }
  });

  authForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (isAuthSubmitting) return;
    setAuthMessage("");
    const username = (usernameInput?.value || "").trim();
    const password = passwordInput?.value || "";
    const confirmPassword = confirmInput?.value || "";
    const adminCode = adminCodeInput?.value || "";

    if (!username || !password) {
      setAuthMessage(t("errMissingFields"));
      return;
    }
    const isCreate = authMode === "create";
    if (isCreate) {
      if (!/^[A-Za-z0-9_-]{3,24}$/.test(username)) {
        setAuthMessage(t("errInvalidUsername"));
        return;
      }
      if ([...password].length < 8 || password.length > 1024 || !password.trim()) {
        setAuthMessage(t("errInvalidPassword"));
        return;
      }
      if (password !== confirmPassword) {
        setAuthMessage(t("errPasswordMismatch"));
        return;
      }
    } else {
      if (username.length > 64 || password.length > 1024) {
        setAuthMessage(t("errInvalidCredentials"));
        return;
      }
    }

    const turnstileToken = getTurnstileToken("auth");
    if (isTurnstileEnabled() && !turnstileToken) {
      setAuthMessage(t("botCheckRequired"));
      highlightTurnstileRequired("auth");
      return;
    }

    isAuthSubmitting = true;
    if (loginTab) loginTab.disabled = true;
    if (createTab) createTab.disabled = true;
    if (closeAuthBtn) closeAuthBtn.disabled = true;
    if (forgotBtn) forgotBtn.disabled = true;
    if (authSubmit) {
      authSubmit.disabled = true;
      authSubmit.textContent = isCreate ? t("creating") : t("signingIn");
    }

    let authSucceeded = false;
    try {
      const result = await apiRequest(isCreate ? "/api/auth/register" : "/api/auth/login", {
        method: "POST",
        suppressSessionRedirect: true,
        body: JSON.stringify({
          username,
          password,
          adminCode,
          ...(turnstileToken ? { "cf-turnstile-response": turnstileToken } : {})
        })
      });
      authSucceeded = true;
      await migrateLegacyHistoryIfAny(result.user);
      activateWorkspace(result.user);
    } catch (error) {
      if (error?.code === "admin_verification_failed" || error?.code === "admin_setup_required") {
        forceShowAdminField = true;
        updateAdminFieldVisibility();
        if (adminCodeInput) adminCodeInput.value = "";
      }
      setAuthMessage(error?.message || t("errGeneric"), error?.code || "");
    } finally {
      isAuthSubmitting = false;
      if (loginTab) loginTab.disabled = false;
      if (createTab) createTab.disabled = false;
      if (closeAuthBtn) closeAuthBtn.disabled = false;
      if (forgotBtn) forgotBtn.disabled = false;
      if (authSubmit) {
        authSubmit.disabled = false;
        authSubmit.textContent = authMode === "create" ? t("createAccount") : t("signIn");
      }
      if (authSucceeded) {
        if (passwordInput) passwordInput.value = "";
        if (confirmInput) confirmInput.value = "";
        if (adminCodeInput) adminCodeInput.value = "";
        resetPasswordInputVisibility();
        unmountTurnstileSlot("auth");
      } else {
        resetTurnstileSlot("auth");
      }
    }
  });

  // Security / Change password modal
  securityBtn?.addEventListener("click", () => {
    secStatus.textContent = "";
    secForm.reset();
    securityDialog.showModal();
    secCurrent.input.focus();
  });

  secCancel.addEventListener("click", () => {
    if (!isSecSubmitting) securityDialog.close();
  });

  secForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (isSecSubmitting) return;
    secStatus.textContent = "";
    const oldPw = secCurrent.input.value;
    const newPw = secNew.input.value;
    const confirmPw = secConfirm.input.value;

    if ([...newPw].length < 8 || newPw.length > 1024 || !newPw.trim()) {
      secStatus.textContent = t("errInvalidPassword");
      return;
    }
    if (newPw !== confirmPw) {
      secStatus.textContent = t("errPasswordMismatch");
      return;
    }

    isSecSubmitting = true;
    secSave.disabled = true;
    secCancel.disabled = true;
    try {
      await apiRequest("/api/auth/change-password", {
        method: "POST",
        body: JSON.stringify({
          currentPassword: oldPw,
          newPassword: newPw,
          confirmPassword: confirmPw
        })
      });
      secForm.reset();
      secStatus.textContent = t("pwSuccess");
    } catch (error) {
      const codeMap = {
        invalid_current_password: t("pwInvalidOld"),
        invalid_password: t("errInvalidPassword"),
        password_mismatch: t("errPasswordMismatch"),
        not_signed_in: t("pwSignedOut"),
        rate_limited: t("errRateLimited"),
        account_disabled: t("errAccountDisabled"),
        password_conflict: t("errAuthConflict")
      };
      secStatus.textContent = codeMap[error?.code] || error?.message || t("pwError");
    } finally {
      isSecSubmitting = false;
      secSave.disabled = false;
      secCancel.disabled = false;
    }
  });

  // Workspace controls
  qa("[data-chat-mode]", workspace).forEach(btn => {
    btn.addEventListener("click", () => switchChatMode(btn.dataset.chatMode));
  });

  attachBtn?.addEventListener("click", event => {
    event.stopPropagation();
    toggleAttachMenu();
  });

  addPhotoBtn?.addEventListener("click", () => {
    closeComposerPopovers();
    if (!isSending && photoInput) {
      photoInput.value = "";
      photoInput.click();
    }
  });

  addFileBtn?.addEventListener("click", () => {
    closeComposerPopovers();
    if (!isSending && fileInput) {
      fileInput.value = "";
      fileInput.click();
    }
  });

  photoInput?.addEventListener("change", () => {
    if (photoInput.files?.length) addAttachmentsFromFiles(photoInput.files);
    photoInput.value = "";
  });

  fileInput?.addEventListener("change", () => {
    if (fileInput.files?.length) addAttachmentsFromFiles(fileInput.files);
    fileInput.value = "";
  });

  // Paste images / files directly into composer
  promptInput?.addEventListener("paste", event => {
    const items = event.clipboardData?.items;
    if (!items || isSending) return;
    const files = [];
    for (const item of items) {
      if (item.kind === "file") {
        const f = item.getAsFile();
        if (f) files.push(f);
      }
    }
    if (files.length > 0) {
      event.preventDefault();
      addAttachmentsFromFiles(files);
    }
  });

  // Drag-and-drop photos & files onto composer shell
  if (composerShell) {
    composerShell.addEventListener("dragenter", event => {
      if (isSending || !event.dataTransfer?.types?.includes("Files")) return;
      event.preventDefault();
      dragDepth += 1;
      composerShell.classList.add("is-dragover");
      if (dropHint) dropHint.hidden = false;
    });
    composerShell.addEventListener("dragover", event => {
      if (isSending || !event.dataTransfer?.types?.includes("Files")) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "copy";
    });
    composerShell.addEventListener("dragleave", event => {
      if (!composerShell.classList.contains("is-dragover")) return;
      event.preventDefault();
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) {
        composerShell.classList.remove("is-dragover");
        if (dropHint) dropHint.hidden = true;
      }
    });
    composerShell.addEventListener("drop", event => {
      event.preventDefault();
      dragDepth = 0;
      composerShell.classList.remove("is-dragover");
      if (dropHint) dropHint.hidden = true;
      if (!isSending && event.dataTransfer?.files?.length) {
        addAttachmentsFromFiles(event.dataTransfer.files);
      }
    });
  }

  effortTrigger?.addEventListener("click", event => {
    event.stopPropagation();
    toggleEffortMenu();
  });

  effortButtons.forEach((btn, idx) => {
    btn.addEventListener("click", () => setThinkingEffort(btn.dataset.effort, { closeMenu: true }));
    btn.addEventListener("keydown", event => {
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        event.preventDefault();
        const nextBtn = effortButtons[(idx + 1) % effortButtons.length];
        if (nextBtn) setThinkingEffort(nextBtn.dataset.effort, { focusButton: true });
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        event.preventDefault();
        const prevBtn = effortButtons[(idx - 1 + effortButtons.length) % effortButtons.length];
        if (prevBtn) setThinkingEffort(prevBtn.dataset.effort, { focusButton: true });
      } else if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        setThinkingEffort(btn.dataset.effort, { closeMenu: true });
      }
    });
  });

  voiceBtn?.addEventListener("click", toggleLiveDictation);
  aiVoiceBtn?.addEventListener("click", toggleAiVoiceRecording);
  voiceCancelBtn?.addEventListener("click", () => stopAllVoice({ cancel: true }));

  webSearchBtn?.addEventListener("click", () => {
    if (isSending) return;
    setWebSearchEnabled(!webSearchEnabled, { persist: true });
  });

  imageGenBtn?.addEventListener("click", () => {
    if (isSending) return;
    setImageGenMode(!imageGenMode, { persist: true });
  });

  shareBtn?.addEventListener("click", shareActiveConversation);

  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", () => {
      if (!workspace.hidden && document.activeElement === promptInput && threadSection && !threadSection.hidden) {
        requestAnimationFrame(() => {
          threadSection.scrollTop = threadSection.scrollHeight;
        });
      }
    });
  }
  cmdTriggerBtn?.addEventListener("click", openCommandPalette);

  function openSettingsDialog() {
    settingsCustomInput.value = customInstructionsText;
    updateSettingsCustomCount();
    syncSettingsDialogState();
    settingsStatus.textContent = "";
    if (!settingsDialog.open) settingsDialog.showModal();
  }

  settingsBtn?.addEventListener("click", openSettingsDialog);
  settingsCloseX.addEventListener("click", () => {
    if (settingsDialog.open) settingsDialog.close();
  });
  settingsDoneBtn.addEventListener("click", () => {
    if (settingsDialog.open) settingsDialog.close();
  });
  settingsDialog.addEventListener("click", event => {
    if (event.target === settingsDialog) settingsDialog.close();
  });
  settingsCustomInput.addEventListener("input", () => {
    saveCustomInstructions(settingsCustomInput.value);
    updateSettingsCustomCount();
    pulseSettingsSaved();
  });
  document.addEventListener("keydown", event => {
    if (document.documentElement.classList.contains("chatdog-admin-open")) return;
    if (!currentUser || workspace.hidden) return;
    const mod = event.metaKey || event.ctrlKey;
    if (!mod || event.altKey) return;
    const keyLower = String(event.key || "").toLowerCase();

    if (keyLower === "k" && !event.shiftKey) {
      if (securityDialog.open || resetDialog.open || deleteDialog.open || settingsDialog.open) return;
      event.preventDefault();
      if (cmdDialog.open) closeCommandPalette();
      else openCommandPalette();
      return;
    }
    if (event.key === "," && !event.shiftKey) {
      if (cmdDialog.open) closeCommandPalette({ restoreFocus: false });
      event.preventDefault();
      if (settingsDialog.open) settingsDialog.close();
      else openSettingsDialog();
      return;
    }
    if (keyLower === "o" && event.shiftKey) {
      if (securityDialog.open || resetDialog.open || deleteDialog.open || settingsDialog.open || cmdDialog.open) return;
      event.preventDefault();
      startNewConversation();
      return;
    }
    if (keyLower === "b" && !event.shiftKey) {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || document.activeElement?.isContentEditable) return;
      if (securityDialog.open || resetDialog.open || deleteDialog.open || settingsDialog.open || cmdDialog.open) return;
      event.preventDefault();
      toggleWorkspaceSidebar();
    }
  });

  sendBtn?.addEventListener("click", event => {
    if (isSending && activeSend && !activeSend.saving) {
      event.preventDefault();
      stopActiveGeneration();
    }
  });

  newChatBtn?.addEventListener("click", startNewConversation);

  // Instant client-side search (90ms debounce on typing, immediate on clear, zero network requests!)
  let historySearchDebounce = 0;
  searchInput?.addEventListener("input", () => {
    if (historySearchDebounce) clearTimeout(historySearchDebounce);
    if (!(searchInput.value || "").trim()) {
      historySearchDebounce = 0;
      renderHistoryList();
      return;
    }
    historySearchDebounce = setTimeout(() => {
      historySearchDebounce = 0;
      renderHistoryList();
    }, 90);
  });

  // Sign out (keeps background inert while login overlay stays open!)
  signoutBtn?.addEventListener("click", async () => {
    if (signoutBtn.disabled) return;
    signoutBtn.disabled = true;
    try {
      const result = await apiRequest("/api/auth/logout", { method: "POST", body: "{}", suppressSessionRedirect: true }).catch(() => null);
      if (result?.ok !== true) {
        showToast(t("signoutFailed"));
        return;
      }
      currentUser = null;
      destroyAdminOverlay();
      stopAllVoice({ cancel: true });
      closeComposerPopovers();
      if (activeSend) {
        activeSend.controller.abort();
        activeSend = null;
        isSending = false;
      }
      if (securityDialog.open) securityDialog.close();
      if (resetDialog.open) resetDialog.close();
      if (settingsDialog.open) settingsDialog.close();
      forceCloseDeleteDialog();
      hideToast();
      resetSessionWorkspaceState();
      closeDrawer(false);
      openAuthOverlay("login", t("signedOutNotice"), { restoreFocus: false });
    } finally {
      signoutBtn.disabled = false;
    }
  });

  function notifyOfflinePreserved() {
    if (chatStatus) chatStatus.textContent = t("errOffline");
    const triggerRetry = () => {
      if (navigator.onLine !== false && promptInput?.value.trim()) {
        chatForm?.requestSubmit();
      }
    };
    showToast(t("errOffline"), { actionLabel: t("retryBtn"), onAction: triggerRetry, durationMs: 6500 });
    window.addEventListener(
      "online",
      () => {
        if (chatStatus) chatStatus.textContent = t("onlineRestoredToast");
        showToast(t("onlineRestoredToast"), { actionLabel: t("retryBtn"), onAction: triggerRetry, durationMs: 6500 });
      },
      { once: true }
    );
  }

  // Composer submit & Safari/CJK IME-safe Enter handling
  chatForm?.addEventListener("submit", event => {
    event.preventDefault();
    if (isSending && activeSend && !activeSend.saving) {
      stopActiveGeneration();
      return;
    }
    if (navigator.onLine === false && promptInput?.value.trim()) {
      notifyOfflinePreserved();
      return;
    }
    sendChatMessage(promptInput ? promptInput.value : "");
  });

  let isImeComposing = false;
  promptInput?.addEventListener("compositionstart", () => {
    isImeComposing = true;
  });
  promptInput?.addEventListener("compositionend", () => {
    isImeComposing = false;
    lastCompositionEndAt = Date.now();
  });
  promptInput?.addEventListener("compositioncancel", () => {
    isImeComposing = false;
  });
  promptInput?.addEventListener("blur", () => {
    isImeComposing = false;
  });
  promptInput?.addEventListener("input", () => {
    resizePrompt();
    updateSendButtonState();
  });
  promptInput?.addEventListener("keydown", event => {
    if (
      event.key !== "Enter" ||
      event.shiftKey ||
      isImeComposing ||
      event.isComposing ||
      event.keyCode === 229 ||
      Date.now() - lastCompositionEndAt < 80
    ) {
      return;
    }
    event.preventDefault();
    if (!event.repeat) {
      if (chatForm?.requestSubmit) chatForm.requestSubmit();
      else sendChatMessage(promptInput.value);
    }
  });

  // =========================================================================
  // 14. Boot
  // =========================================================================
  mountLanguagePicker();
  applyThemePreference(themePreference, { persist: false });
  applyBgQualityPreference(bgQualityPreference, { persist: false });
  applyAllTranslations();

  // Register lightweight PWA Service Worker (safe network-first for HTML/JS, never touches /api/*)
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "127.0.0.1" || location.hostname === "localhost")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    });
  }

  async function boot() {
    if (initialBootUser && !currentUser && overlay.hidden) {
      activateWorkspace(initialBootUser);
      document.documentElement.classList.remove("chatdog-boot-workspace");
      const migrated = await migrateLegacyHistoryIfAny(initialBootUser);
      if (migrated && currentUser && currentUser.id === initialBootUser.id) {
        refreshHistory();
      }
      return;
    }
    document.documentElement.classList.remove("chatdog-boot-workspace");
    try {
      const data = await apiRequest("/api/auth/me", { suppressSessionRedirect: true });
      if (data?.user && !currentUser && overlay.hidden) {
        await migrateLegacyHistoryIfAny(data.user);
        if (!currentUser && overlay.hidden) {
          activateWorkspace(data.user);
        }
        return;
      }
    } catch {
      // Signed out — landing page remains scrollable and interactive!
    }
    if (location.hash === "#account" && !currentUser && overlay.hidden) {
      openAuthOverlay("login");
    }
  }

  window.addEventListener("pageshow", async event => {
    if (!event.persisted) return;
    try {
      const data = await apiRequest("/api/auth/me", { suppressSessionRedirect: true });
      if (data?.user) {
        if (!currentUser && overlay.hidden) {
          activateWorkspace(data.user);
        } else if (currentUser && currentUser.id === data.user.id) {
          refreshHistory();
        }
      } else if (currentUser) {
        currentUser = null;
        stopAllVoice({ cancel: true });
        resetSessionWorkspaceState();
        workspace.hidden = true;
        syncSciFiBackdrop();
        setBackgroundLock(false);
      }
    } catch {}
  });

  boot();
})();
