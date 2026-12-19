export function createChatdogAdminConsole(opts) {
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
        "企業安全護盾：" +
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
        setStatus("企業安全防禦等級已切換為：" + nextLevel, "ok");
        showToast("已更新企業安全防禦模式", "ok");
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
