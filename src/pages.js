import { htmlResponse } from "./http.js";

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
