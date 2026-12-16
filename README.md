# ChatDOG

一個運行於 **Cloudflare Workers + Static Assets + D1 + Workers AI** 嘅全端 AI 工作區專案，嚴格維持 **\$0 Free-Tier** 成本設計（Google AI Studio Free-Tier 對話與任務拆解 + Cloudflare Workers AI `FLUX.1` 生圖）。

## 核心功能

- **多層次 AI 對話與任務模式**：支援 **DOG Lite / DOG Pro / DOG Ultra** 切換，涵蓋即時串流對話、任務清單拆解、程式碼語法高亮、LaTeX 數學公式、語音輸入與朗讀（TTS）、圖片／PDF／純文字附件及四語介面（繁體中文、簡體中文、English、日本語）。
- **DOG Bark AI 繪圖**：整合 Gemini 提示詞優化與 Cloudflare Workers AI `@cf/black-forest-labs/flux-1-schnell`，配備專屬全息擴散等待動畫、雲端圖庫存取與每日免費額度保護。
- **智能動態配額系統（Smart Dynamic Quota）**：根據全站今日總用量及近期上游 `429` 限流壓力自動於 **充裕（80/240） / 平衡（40/120） / 保護（20/60）** 三檔切換；失敗或 0 輸出自動退回額度，並尊重管理員為個別帳戶設定的自訂限額。
- **管理後台（`/admin`）**：單頁無刷新 Shadow DOM 控制台，支援會員總覽、剩餘用量監察與重設、自訂個別帳戶每日上限、全站智能配額手動接管、DOG Bark 與模型池健康狀態、密碼重設批核、批次管理與稽核日誌。
- **多層安全防護**：PBKDF2 2x100k 密碼雜湊、HttpOnly Session、Cloudflare Turnstile 防機械人驗證、Google AI API Key 防洩漏與並發護盾、CSP / Same-Origin / Rate Limiting 防護。

## 專案結構

```text
.
├── wrangler.jsonc              # Cloudflare Workers、D1、Workers AI 與 Static Assets 設定
├── package.json                # npm run build / npm test / deploy 指令
├── migrations/                 # D1 資料庫結構遷移（0001 至 0007_smart_quota_engine.sql）
├── src/
│   ├── worker.js               # 主路由器、安全標頭（CSP/X-Frame-Options）與 Quick Edit 相容層
│   ├── api.js                  # 帳戶、對話 CRUD、配額與管理後台 API
│   ├── chat.js                 # Gemini AI 對話端點（串流、重試容錯、壓力追蹤與配額回滾）
│   ├── image.js                # DOG Bark（Workers AI FLUX.1）生圖與每日配額控制
│   ├── db.js                   # D1 查詢、智能動態配額引擎、會員統計與稽核日誌
│   ├── admin-page.js           # 管理後台（/admin）HTML 與樣式
│   ├── admin-runtime.js        # 管理後台前端控制器
│   ├── crypto.js               # PBKDF2、SHA-256、HMAC 挑戰與常數時間比對
│   ├── rate-limit.js           # 滑動視窗限流
│   ├── http.js                 # JSON/HTML 回應、Same-Origin 檢查與輸入驗證
│   └── client/                 # 模組化前端（i18n、DOM/對話框、Markdown/公式、WebGL 背景等）
├── public/
│   ├── index.html              # 主應用程式入口 HTML
│   ├── app.js                  # 由 scripts/build.mjs 編譯產生嘅前端 bundle
│   └── sw.js                   # Service Worker
├── scripts/
│   ├── build.mjs               # 編譯 public/app.js 及 dist/quick-edit-worker.js 並進行語法／安全檢查
│   └── dev.mjs                 # 本機 SQLite 預覽伺服器（http://127.0.0.1:8787/）
├── dist/
│   └── quick-edit-worker.js    # Cloudflare Quick Edit 單檔版 Worker
└── tests/
    └── worker.test.mjs         # Node 內建 node:test 自動化整合與安全測試套件（47 項測試）
```

## 本機開發與驗證

```bash
node scripts/dev.mjs            # 啟動本機預覽伺服器 http://127.0.0.1:8787/
npm run build                   # 編譯前端與單檔 Worker 並檢查語法／安全規則
npm test                        # 執行完整自動化測試（47 項）
npx wrangler deploy --dry-run   # 驗證 Cloudflare Workers 打包與綁定設定
```

## 部署流程

1. 所有更新經由 Feature Branch 建立 Pull Request 至 `main`，並通過 GitHub Actions（`.github/workflows/ci-verify.yml`）自動建置與測試檢查後合併。
2. 合併至 `main` 後建立對應版本 GitHub Release（`vX.Y.Z`），Cloudflare Workers Builds 會自動部署至正式環境，並觸發 GitHub Actions 發佈後線上冒煙檢查。
3. 如有新增 D1 資料表遷移，部署前需先對遠端 `chatdog-users` 套用對應 `migrations/*.sql`。

## License

MIT © Hayden Chow
