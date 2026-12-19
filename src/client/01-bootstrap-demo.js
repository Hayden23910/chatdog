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
  const CHATDOG_V2_UI_CSS = __CHATDOG_V2_UI_CSS__;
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

