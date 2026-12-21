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
    if (document.documentElement.dataset.chatdogSsrAuth !== "0") {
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
