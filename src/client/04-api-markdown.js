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
      invalid_quota_limit: t("errBadRequest")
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

  function exportActiveConversation() {
    if (!activeConversation || !Array.isArray(activeConversation.messages) || !activeConversation.messages.length) {
      showToast(t("exportEmpty"));
      return;
    }
    const conv = activeConversation;
    const title = conv.title || t("historyFallback");
    const modeLabel = conv.mode === "task" ? t("taskModeName") : t("chatModeName");
    const dateStr = new Date(conv.updatedAt || Date.now()).toLocaleString(currentLanguage);
    const lines = [
      `# ${title}`,
      "",
      `- **Mode**: ${modeLabel}`,
      `- **Updated**: ${dateStr}`,
      "",
      "---",
      ""
    ];
    for (const msg of conv.messages) {
      const roleHeading = msg?.role === "user" ? "## User" : "## ChatDOG";
      lines.push(roleHeading, "");
      if (Array.isArray(msg?.attachments) && msg.attachments.length > 0) {
        lines.push(`> Attachments: ${msg.attachments.map(a => a?.name || "file").join(", ")}`, "");
      }
      lines.push(String(msg?.content || "").trim(), "");
      if (Array.isArray(msg?.images) && msg.images.length > 0) {
        for (const img of msg.images) {
          lines.push(`> [AI Generated Image: ${img?.prompt || "image"}] (${img?.url || ""})`, "");
        }
      }
      if (Array.isArray(msg?.sources) && msg.sources.length > 0) {
        lines.push("**Sources:**");
        for (const src of msg.sources) {
          if (src?.url) lines.push(`- [${src.title || src.url}](${src.url})`);
        }
        lines.push("");
      }
    }
    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const slug = title
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "conversation";
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `chatdog-${slug}.md`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast(t("exportedToast"));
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
      exportActiveConversation();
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
