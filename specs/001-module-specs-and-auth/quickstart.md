# 快速入門: 功能模組開發與自動校對規範

本文件提供開發此功能模組的快速入門指南。

## 專案結構

本專案採用 Monorepo 架構，主要目錄結構如下：

-   `backend/`: 包含所有後端 Node.js/Express.js 服務的原始碼。
    -   `src/controllers/`: API 路由處理層。
    -   `src/services/`: 核心業務邏輯層。
    -   `src/repositories/`: 資料庫存取層。
    -   `src/models/`: 資料庫模型定義。
-   `frontend/`: 包含所有前端 React 應用程式的原始碼。
    -   `src/apps/admin/`: 管理後台應用。
    -   `src/apps/technician/`: 技術員 PWA 應用。
    -   `src/shared/`: 跨應用的共用組件。
-   `mobile/`: 包含 Flutter 行動應用程式的原始碼。
-   `specs/`: 包含所有功能規格、計畫和 API 合約。

## 開發入門

1.  **環境設定**:
    -   安裝 Node.js 24.x LTS 版本。
    -   安裝 Flutter SDK (如果需要開發行動應用)。
    -   設定 MSSQL 資料庫並建立連線。建議使用 Docker 進行本地開發環境設定。
    -   在 `backend` 目錄下執行 `npm install` 安裝後端依賴。
    -   在 `frontend` 目錄下執行 `npm install` 安裝前端依賴。

2.  **執行後端**:
    -   進入 `backend` 目錄。
    -   執行 `node src/app.js` (或配置 `package.json` 中的 `start` 命令) 啟動後端伺服器。

3.  **執行前端**:
    -   進入 `frontend` 目錄。
    -   執行 `npm run dev` (此為 Vite 預設開發命令) 啟動前端開發伺服器。若有特定應用，則依據其 `package.json` 中的命令執行 (例如 `npm run dev:admin` 或 `npm run dev:technician`，如果定義了)。

## API 合約

所有 API 的規格都定義在 `specs/001-module-specs-and-auth/contracts/` 目錄中。`auth.v1.yaml` 檔案包含了身份驗證服務的詳細端點資訊。