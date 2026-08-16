# 🥩 Charles POS - 智能核賬與銷售統計系統

基於 **React 19 + TypeScript + Vite + Express + Google Gemini AI** 開發的檔口肉干麵包智能核賬與 POS 營運管理系統。支援多張手寫賬本相片多模態辨識、正字劃線記號累加、自訂產品目錄與利潤/損益平衡報表計算。

---

## 🚀 技術棧 (Tech Stack)

- **前端 (Frontend)**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React, Motion
- **後端 (Backend)**: Express, tsx, esbuild
- **AI 引擎 (AI Engine)**: Google Gemini API (`@google/genai` - `gemini-3.7-flash`)
- **CI/CD & 容器化 (DevOps)**: GitHub Actions, Docker (Multi-stage build), GitHub Container Registry (GHCR)

---

## 📋 環境需求 (Prerequisites)

- **Node.js**: `>= 20.0.0` (建議 LTS 版本)
- **npm**: `>= 10.0.0`
- **Google Gemini API Key**: [前往 Google AI Studio 取得](https://aistudio.google.com/)

---

## 🛠️ 快速開始 (Quick Start)

### 1. 安裝專案依賴

```bash
npm install
```

### 2. 設定環境變數

複製環境變數範本並填入您的 Gemini API 金鑰：

```bash
# Windows (PowerShell)
Copy-Item .env.example .env

# macOS / Linux
cp .env.example .env
```

編輯 `.env` 檔案：
```env
GEMINI_API_KEY="您的_GEMINI_API_KEY"
APP_URL="http://localhost:3000"
```

### 3. 啟動本機開發伺服器

```bash
npm run dev
```
啟動後於瀏覽器開啟：`http://localhost:3000`

---

## 📦 NPM 腳本指令一覽 (Scripts)

| 指令 | 說明 |
| :--- | :--- |
| `npm run dev` | 啟動開發伺服器 (包含 Vite 前端與 Express 後端即時熱重載) |
| `npm run build` | 同步建置前端靜態資源與後端伺服器 (產物輸出至 `dist/`) |
| `npm run start` | 運行打包後的生產環境伺服器 (`dist/server.cjs`) |
| `npm run lint` | 執行 TypeScript 型別檢查 (`tsc --noEmit`) |
| `npm run preview` | 預覽 Vite 前端建置產物 |
| `npm run clean` | 清除 `dist` 等建置暫存檔案 |

---

## 🐳 Docker 容器化運行 (可選)

本專案提供多階段構建的 `Dockerfile`，可輕量化部署至任何容器平台：

```bash
# 建置 Docker 映像檔
docker build -t charles-pos:latest .

# 運行容器 (需帶入 GEMINI_API_KEY)
docker run -d -p 3000:3000 -e GEMINI_API_KEY="您的_API_KEY" --name charles-pos-app charles-pos:latest
```

---

## 🔄 GitHub Actions 自動化 CI/CD 部署

專案內建 `.github/workflows/deploy.yml`，每次推送到 `main` 分支時會自動觸發：

1. **Lint & Build**: 自動安裝依賴、進行 TypeScript 型別檢查並打包產物。
2. **Docker Publish**: 自動建置 Docker 映像檔並推送至 GitHub Container Registry (`ghcr.io/用戶名/專案名:latest`)。
3. **雲端自動部署 (選填)**:
   - 若要串接 Render / Railway / 雲端伺服器自動部署，請至 GitHub 儲存庫：
   - `Settings` -> `Secrets and variables` -> `Actions`
   - 新增 Secret：`DEPLOY_WEBHOOK_URL` (填入平台提供的 Deploy Hook URL)
   - 工作流完成建置後會自動發送 Webhook 觸發上線。

---

## 📁 專案目錄結構

```text
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Actions 自動化部署流程
├── src/
│   ├── components/             # React 介面元件 (相片辨識、計數器、報表、記錄等)
│   ├── data/                   # 初始產品與成本結構資料
│   ├── utils/                  # 利潤損益計算機與報表轉換工具
│   ├── types.ts                # TypeScript 型別定義
│   ├── App.tsx                 # 主應用程式
│   ├── main.tsx                # React 進入點
│   └── index.css               # 樣式表 (Tailwind CSS)
├── server.ts                   # Express 後端與 Gemini AI API 路由
├── Dockerfile                  # 生產環境 Docker 映像檔設定
├── .dockerignore               # Docker 建置排除清單
├── .gitignore                  # Git 版本控制排除清單
├── package.json                # 專案依賴與腳本設定
├── tsconfig.json               # TypeScript 編譯設定
└── vite.config.ts              # Vite 前端建置設定
```
