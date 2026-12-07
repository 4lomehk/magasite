# Daily Flow (DF17 / PREM27 & DF16V2) — 抗炎日報互動閱讀與付費解鎖平台

一套結合 **Daily Flow 第 17 日（BIOAVA 熱力生物可用性 × MAHA 倒轉金字塔）**、**預付錢包扣款系統**、**15 秒 Three.js 冷鏈配送微縮動畫** 及 **隱藏式管理員後台** 的全端 Web 應用（React 19 + Vite + Express + Three.js）。

---

## 核心功能架構

### 1. 客人前台（`/`）
前台專為香港及海外讀者設計，隱藏所有系統設定與技術字眼，僅保留閱讀、扣款、搜尋與探索功能：

- **Daily Flow 第 17 日雙語四版本閱讀器**
  - **`df17`（地道香港人廣東話版 · 20% 免費）**：以痛點結果作第一句開場，拆解「貨物喺度，司機被開除」熱力吸收真相及第四級 UPF 腸漏風險。
  - **`df17en`（US Conversational English · 20% Free）**：貼近美式口語語氣之 20% 重點精華版。
  - **`prem27` / `prem27en`（餘下 80% 足本實戰 · HK$7.90 解鎖）**：涵蓋 MAHA 倒轉金字塔三大層級、營養認知三層進化對照表、熱力分級表、選購 5 大鐵律、五行砂鍋「關火入鹽」5 步曲互動核對清單、24 小時健康清場藍圖及商業變現模型。
- **讀者預付錢包（Prepaid Reader Wallet）**
  - 開戶即時贈送 **HK$15.00** 免費迎新試閱額度。
  - 逐篇按需扣款（單篇專題 **HK$6.9** / 足本深度內容 **HK$7.9**），無需月費綁定。
  - 提供 **HK$15 / HK$30 / HK$50 / HK$100** 快速增值按鈕；伺服器設定 `STRIPE_SECRET_KEY` 後自動跳轉 Stripe Checkout 港幣結算並驗證入帳。
- **分類書架與隱藏 URL 保護**
  - 將「日報（Daily Flow）」與「PREM 深度版」獨立分類，並設有「真食物選品 (4)」、「實測指南」及「社群與支持 (5)」。
  - 免費項目統一標示 **FREE** 按鈕；付費項目（`PREM_24` HK$6.9、`PREM_26 + PREM_25` HK$7.9）之目標網址於伺服器端嚴格遮蔽，扣款解鎖前不會傳送至瀏覽器。
- **隨附筆記與成分風險檢查器**
  - 內建 Day 17 `BIOAVA 熱力影響吸收營養` 隨附文件閱覽，並支援本地上載文字／Markdown／CSV／HTML 清單即時掃描乳化劑、CMC 膠體、修飾澱粉及人工香料等風險成分。
- **15 秒 3D 冷鏈送貨導覽與門市搜尋**
  - 整合互動式 15 秒 Three.js 動畫（倉儲分揀 → 純電冷鏈專車 → 最後一哩 → 推門覺察）與第 16 日（`df16v2`）標籤陷阱拆局。
  - 支援以文字或目前定位查詢附近真食物選品店與社區冷鏈取貨路線（Google Maps Grounding）。

---

### 2. 隱藏管理員後台（`/admin`）
管理員控制台隱藏於 `/admin` 路徑（前台導覽與頁尾均不設任何入口鏈結），需透過伺服器密碼驗證方可存取：

- **雙層安全登入機制**
  - 若於伺服器環境設定 `ADMIN_PASSCODE`，登入時直接於後端進行 Timing-Safe 比對。
  - 若尚未設定 `ADMIN_PASSCODE`，首次進入 `/admin` 將顯示初始化密碼設定表單（透過 `scrypt` 加鹽雜湊儲存在伺服器記憶體），並設有錯誤嘗試頻率限制（Brute-force rate limiting）。
- **後台營運總覽與整合檢查**
  - 即時統計活躍錢包數量、總餘額、累計解鎖扣款與增值總額。
  - 完整商品定價與隱藏 PREM URL 稽核表。
  - 伺服器端連接測試面板（Stripe、GitHub、Cloudflare、Netlify），僅於後端驗證環境變數，不於瀏覽器暴露任何私鑰。
  - 內置 `@sloemo/diorama` 本地技術手冊與安裝指南。

---

## 環境變數設定（`.env.example`）

所有金鑰與管理員密碼均透過伺服器 `process.env`（或 AI Studio **Secrets** 面板）注入，**切勿將私鑰寫入前端程式碼**：

| 變數名稱 | 用途說明 | 必要性 |
| --- | --- | --- |
| `GEMINI_API_KEY` | 啟用 `/api/maps-grounding` Google Maps 地圖定位查詢 | 查詢門市時必要 |
| `APP_URL` | 應用部署網址（用於 Stripe Checkout 成功/取消回跳 URL） | Stripe 正式結帳必要 |
| `ADMIN_PASSCODE` | `/admin` 後台管理員固定登入密碼 | 建議於正式部署前設定 |
| `STRIPE_SECRET_KEY` | Stripe 港幣（HKD）線上增值結帳（未設時使用預覽額度） | 選填（正式收款用） |
| `STRIPE_WEBHOOK_SECRET` | Stripe Webhook 簽章預留欄位 | 選填 |
| `GITHUB_TOKEN` | 提高 GitHub API 同步存取額度（`4lomehk/magasite`） | 選填 |
| `CLOUDFLARE_API_TOKEN` | Cloudflare Pages / Workers Token 連線驗證 | 選填 |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare 帳戶識別碼 | 選填 |
| `NETLIFY_AUTH_TOKEN` | Netlify 部署連線驗證 | 選填 |

---

## 本機開發與部署指令

```bash
# 1. 安裝相依套件
npm install

# 2. 啟動開發伺服器（Express + Vite middleware，預設連接埠 3000）
npm run dev

# 3. TypeScript 型別檢查
npm run lint

# 4. 建置生產環境前端靜態資源（輸出至 dist/）
npm run build

# 5. 以生產模式啟動（Node.js 原生執行 server.ts，Express 提供 dist/ 與 API）
NODE_ENV=production npm start
```

> **Node.js 22+ 生產部署說明**：`server.ts` 使用顯式 `import type` 引入 Express 型別並採用 Express 4 萬用字元路由（`app.get('*', ...)`），可由 `node server.ts` 直接啟動，無需額外編譯後端檔案。

---

## 專案目錄結構

```text
.
├── server.ts                         # Express 伺服器：錢包扣款、Stripe、隱藏目錄、Admin 驗證、Maps API
├── index.html                        # HTML 入口與字型載入
├── metadata.json                     # 應用名稱與能力宣告
├── vite.config.ts                    # Vite 與資產複製設定
├── .env.example                      # 伺服器端環境變數範本
├── diorama/                          # 本地安裝之 @sloemo/diorama Playbook（v1.2.1）
├── public/
│   └── assets/aistudio/              # Day 17 隨附 BIOAVA 源文件
└── src/
    ├── App.tsx                       # 路由分流（CustomerPortal / AdminDashboard）與主狀態管理
    ├── components/
    │   ├── Day17ReaderHub.tsx        # df17 / df17en / prem27 / prem27en 閱讀器與成分風險檢查
    │   ├── CustomerWalletSection.tsx # 客人預付錢包、HK$15/30/50/100 增值與交易明細
    │   ├── AdminDashboard.tsx        # /admin 密碼驗證閘口、營收數據與雲端 API 測試面板
    │   ├── ExplainerStage.tsx        # 15 秒 Three.js 互動微縮舞台與播放控制器
    │   ├── MapsGroundingPanel.tsx    # 社區真食物選品門市與冷鏈配送點搜尋
    │   └── DioramaGuideSection.tsx   # @sloemo/diorama 技術使用指南（僅於 /admin 顯示）
    ├── data/
    │   ├── df17Data.ts               # Day 17 廣東話 / 美式英文 20% 與 80% 內容及 UPF 掃描關鍵字
    │   └── df16v2Data.ts             # Day 16 拆局數據與 4 幕動畫時間軸定義
    └── three/
        ├── ExplainerEngine.ts        # Three.js 場景、軌道鏡頭與 15 秒時間軸動畫引擎
        ├── proceduralAssets.ts       # 倉儲、電動配送車、家門與心智幾何模組
        └── audioFoley.ts             # 可切換式 Web Audio 程序化音效
```
