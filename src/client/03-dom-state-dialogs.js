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
  let exportBtn = q("#account-export-btn", workspace);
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
  if (topRightEl && !exportBtn) {
    exportBtn = document.createElement("button");
    exportBtn.type = "button";
    exportBtn.id = "account-export-btn";
    exportBtn.className = "account-top-action";
    exportBtn.hidden = true;
    exportBtn.textContent = "↓";
    topRightEl.prepend(exportBtn);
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
