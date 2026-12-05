# ChatDOG v2.0（乾淨重構版）

乾淨、模組化、即插即用嘅 **Cloudflare Workers + Static Assets + D1** 專案，完全相容線上現有 D1 資料表（`users`、`sessions`、`conversations`、`chatdog_local_archive`）及現有 Cloudflare Secrets（`GEMINI_API_KEY`、`CHATDOG_ADMIN_PASSWORD`）。

## 專案結構

```text
.
├── wrangler.jsonc              # Cloudflare Workers + Static Assets 設定
├── package.json                # 內建 npm run build / npm test / deploy 指令
├── migrations/
│   └── 0001_schema.sql         # 完整 D1 資料庫結構與索引
├── src/
│   ├── worker.js               # 主路由器、安全標頭（CSP/X-Frame-Options）與 Quick Edit 相容層
│   ├── api.js                  # 帳戶、對話 CRUD（含刪除）與管理後台 API
│   ├── chat.js                 # Gemini AI 對話端點（需登入驗證 + 速率限制 + 長上下文修復）
│   ├── db.js                   # D1 查詢、過期 Session 清理、舊對話匯入
│   ├── crypto.js               # PBKDF2 2x100k、SHA-256、HMAC 防枚舉挑戰、常數時間比對
│   ├── rate-limit.js           # 記憶體有界滑動視窗限流
│   ├── http.js                 # JSON/HTML 回應、Same-Origin 檢查與輸入驗證
│   └── pages.js                # 管理後台（/admin）與舊密碼升級頁（/api/auth/upgrade）
├── public/
│   ├── index.html              # 統一乾淨前端（已移除本機示範衝突與 CSS Bug）
│   ├── app.js                  # 完整雲端工作區、Markdown 渲染、4 語切換與 IME 支援
│   ├── avatar.jpg
│   ├── chatdog-mark.png
│   └── hero-vincent-photo.jpg
├── scripts/
│   └── build.mjs               # 零依賴腳本：打包單檔 dist/quick-edit-worker.js 並檢查語法
├── dist/
│   └── quick-edit-worker.js    # 可直接貼入 Cloudflare Quick Edit 嘅單檔版 Worker
└── tests/
    └── worker.test.mjs         # 全自動整合與安全測試套件（Node 內建 node:test）
```

## 兩種即插即用部署方式

### 方式 A：Cloudflare Dashboard Quick Edit（最快捷，唔洗裝 CLI）
如果你暫時想直接喺瀏覽器更新現有線上 Worker（保留線上既有的 `DB`、`ASSETS` 同 Secrets）：
1. 打開 `dist/quick-edit-worker.js`（每次改完 `src/` 或 `public/app.js` 只要行 `npm run build` 就會自動重新產生）。
2. 全選複製貼上到 Cloudflare Dashboard → Workers & Pages → `chatdog` → **Edit code** → 取代 `worker.js` 並按 **Deploy**。
3. 打開 `https://chatdog.6jvwnt4vjn.workers.dev/api/app/` 即可即時生效（Worker 會自動剝離舊靜態檔嘅衝突本機腳本，並注入全新無 Bug 嘅 `app.js`）。

### 方式 B：Wrangler CLI 完整部署（推薦，統一 `/`、`/api/app/` 及 `/admin`）
1. 喺 Cloudflare Dashboard → Workers & Pages → `chatdog` → Settings → Bindings 記下你嘅 D1 `database_id`。
2. 打開 `wrangler.jsonc`，取消 `d1_databases` 註解並填入 `database_id`。
3. 喺終端機執行：
   ```bash
   npm test
   npm run build
   npx wrangler login
   npx wrangler deploy
   ```
   > 若係全新 D1 資料庫，請先執行：`npx wrangler d1 execute chatdog --remote --file=migrations/0001_schema.sql`。
   > Cloudflare Secrets（`GEMINI_API_KEY`、`CHATDOG_ADMIN_PASSWORD`）唔需要寫入程式碼，部署時會保留原設定。

## 本機驗證指令

```bash
npm run build   # 打包 Quick Edit 單檔並檢查所有檔案語法
npm test        # 執行完整自動化測試（涵蓋認證、保安、管理員權限、長回覆對話等）
```

## 已修復嘅核心問題清單

- **P0 對話區隱藏 Bug**：`renderThread()` 正確切換 `#account-home` 同 `#account-thread`，登入後發訊息與檢視舊對話完全正常顯示。
- **P0 AI 回覆超過 800 字後對話死鎖**：`MAX_USER_MESSAGE_CHARS = 800` 只限制用戶提問，`assistant` 歷史回覆放寬至 32,000 字並配合 64KB payload 打包，長對話可一直延續。
- **P0 `/api/chat` 無驗證與無限流**：強制要求有效 `chatdog_session` 登入狀態及每分鐘 20 次限流，防止 API Key 額度被刷爆。
- **P1 管理員停用權限漏洞**：`PATCH /api/admin/users/:id` 補回 SQL 選取 `role` 欄位，確保唔會誤傷管理員帳戶。
- **P1 密碼升級保安加強**：`/api/auth/upgrade/challenge` 改用 HMAC 假鹽值防止枚舉舊帳戶；`/api/auth/upgrade` 驗證簽名 challengeToken、由伺服器生成全新 32-byte salt，並於全站補齊密碼 1024 字元上限。
- **P1 批次匯入修復**：修復所有 2 參數 `chatdogFail` 呼叫、補齊管理員 Session 驗證、改用 `DB.batch()` 原子寫入並保留停用狀態。
- **前端體驗全面修正**：移除鎖死未登入首頁捲動嘅 `chatdog-ui-open`、補回安全 DOM Markdown 渲染與錯誤「再試一次」按鈕、修復中文/日文輸入法 Enter 誤送、修復「任務」模式切換文案、改為本機即時全文搜尋（唔再每打一個字打 API）、新增刪除對話功能、移除會改壞聊天文字與錯誤訊息嘅 `MutationObserver`、修復淺色模式語言選單樣式及 CSS `--green`／`.account-account-note` 錯字。
