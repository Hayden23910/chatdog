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
    if (exportBtn) {
      exportBtn.setAttribute("aria-label", t("exportConv"));
      exportBtn.title = t("exportConv");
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
        ? t("waitingImageGen")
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
    if (exportBtn) exportBtn.hidden = !hasSavedMsgs;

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

    if (activeConversation && Array.isArray(activeConversation.messages) && activeConversation.messages.length > 0) {
      actions.push({
        id: "act:export",
        section: "actions",
        icon: "↓",
        title: t("exportConv"),
        badge: ".md",
        keywords: "export markdown download 匯出 导出 下載 下载",
        run: () => exportActiveConversation()
      });
    }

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

  async function refreshHistory() {
    if (!currentUser) return;
    const reqSeq = ++historyRequestSeq;
    const requestedMode = chatMode;
    try {
      const data = await apiRequest("/api/conversations?mode=" + encodeURIComponent(requestedMode));
      if (!currentUser) return;
      const fetched = Array.isArray(data.conversations) ? data.conversations : [];
      const fetchedIds = new Set(fetched.map(c => String(c.id)));
      const prevModeList = Array.isArray(historyCacheByMode[requestedMode]) ? historyCacheByMode[requestedMode] : cachedConversations;
      const localNewer = prevModeList.filter(
        c => !fetchedIds.has(String(c.id)) && ((activeSend && String(activeSend.convId) === String(c.id)) || (activeConversation && String(activeConversation.id) === String(c.id)))
      );
      const merged = [...localNewer, ...fetched];
      historyCacheByMode[requestedMode] = merged;
      if (reqSeq !== historyRequestSeq || requestedMode !== chatMode) return;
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
    renderHistoryList();
    if (searchInput) searchInput.value = "";
    if (promptInput) {
      promptInput.value = modeDrafts[chatMode] || "";
      resizePrompt();
    }
    updateWorkspaceCopy();
    syncSciFiBackdrop({ sweep: true });
    renderThread({ loading: isViewingActiveSend() });
    closeDrawer(false);
    refreshHistory();
  }

  function resetSessionWorkspaceState() {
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

