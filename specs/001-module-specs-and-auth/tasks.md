---

description: "功能模組開發與自動校對規範 功能實作任務列表"
---

# 任務列表: 功能模組開發與自動校對規範

**輸入**: 設計文件來自 `/specs/001-module-specs-and-auth/`
**先決條件**: plan.md (必填), spec.md (使用者故事必填), research.md, data-model.md, contracts/

**測試**: 規格明確要求使用者故事的獨立測試，以及 PWA 功能的 Lighthouse 審核。Playwright 被指定為測試工具。

**組織**: 任務按使用者故事分組，以便獨立實作和測試每個故事。

## 格式: `[ID] [P?] [Story?] 描述及檔案路徑`

- **[P]**: 可並行執行 (不同檔案，無未完成任務的依賴)
- **[Story]**: 該任務所屬的使用者故事 (例如，US1, US2, US3)
- 描述中包含確切的檔案路徑

## 路徑慣例

- **單一專案**: 儲存庫根目錄下的 `src/`, `tests/`
- **Web 應用程式**: `backend/src/`, `frontend/src/`
- **行動應用程式**: `api/src/`, `ios/src/` 或 `android/src/`
- 以下路徑將依據 plan.md 的結構進行調整

## Phase 1: Setup (初始化設定)

**目的**: 專案初始化與基本結構建立。

- [x] T001 確保依據 `research.md` 安裝並設定 Node.js 24.x (LTS) 版本。
- [x] T002 依據 `plan.md` 驗證 Monorepo 結構是否包含 `backend/`、`frontend/`、`mobile/` 目錄。

---

## Phase 2: Foundational (基礎建設)

**目的**: 核心基礎設施必須在此階段完成，才能開始任何使用者故事的實作。

**⚠️ 關鍵**: 在此階段完成前，無法開始任何使用者故事的工作。

- [x] T003 依據 `data-model.md` 設定 MSSQL 資料庫環境，包含建立資料庫、配置 Docker `docker-compose.yml` (如果使用 Docker)，並確保 `backend` 服務能夠連線。
- [x] T004 創建資料庫遷移工具配置 (例如 `knexfile.js` 或自定義腳本)，位於 `backend/database/migrations`。
- [x] T005 創建初始資料庫遷移檔案以建立 `AccountRoles` 表，位於 `backend/database/migrations/YYYYMMDDHHMMSS_create_account_roles_table.js`。
- [x] T006 創建初始資料庫遷移檔案以建立 `Account` 表，位於 `backend/database/migrations/YYYYMMDDHHMMSS_create_account_table.js`。
- [ ] T007 執行資料庫遷移以創建 `AccountRoles` 和 `Account` 表。
- [x] T008 創建資料庫種子工具配置 (例如自定義腳本)，位於 `backend/database/seeds`。
- [x] T009 創建初始資料庫種子檔案以填充預設 `AccountRoles` (例如 'ADMIN', 'TECHNICIAN', 'APP_CLIENT')，位於 `backend/database/seeds/initial_account_roles.js`。
- [x] T010 創建資料庫種子檔案以填充測試 `Account` (例如一個 ADMIN 使用者)，位於 `backend/database/seeds/initial_admin_account.js`。
- [ ] T011 執行資料庫種子以填充初始數據。
- [x] T012 實作日誌工具程式，位於 `backend/src/utils/logger.js`。
- [x] T013 實作資料庫連線工具程式 (使用 `mssql`)，位於 `backend/src/utils/database.js`。

**檢查點**: 基礎建設就緒 - 使用者故事實作現在可以並行開始。

---

## Phase 3: User Story 1 - 基礎身份驗證服務 (優先級: P0) 🎯 最小可行產品

**目標**: 實作核心身份驗證和授權服務，包括 JWT 生成、安全憑證儲存和基本帳戶檢索 API。

**獨立測試**: 可以建立自動化測試腳本 (Playwright) 模擬有效/無效憑證的登入請求，驗證 JWTs，並檢查帳戶檢索 API。

### 實作 User Story 1

- [x] T014 [P] [US1] 完善 `AccountRoles` 模型定義 (如果需要 ORM 模型) 並更新 `backend/src/models/accountRoles.js`。
- [x] T015 [P] [US1] 完善 `Account` 模型定義 (如果需要 ORM 模型) 並更新 `backend/src/models/account.js`。
- [x] T016 [US1] 實作 `AccountRolesRepository` 進行 CRUD 操作，位於 `backend/src/repositories/accountRoleRepository.js`。
- [x] T017 [US1] 實作 `AccountRepository` 進行 CRUD 操作，包含 `scrypt` 密碼雜湊與加鹽，位於 `backend/src/repositories/accountRepository.js`。
- [x] T018 [US1] 實作 JWT 工具程式 (生成、驗證)，位於 `backend/src/utils/jwt.js`。
- [x] T019 [US1] 實作 `AuthService` 處理登入、令牌生成 (存取與刷新) 和刷新令牌輪替，位於 `backend/src/services/authService.js`。
- [x] T020 [US1] 實作 `AccountService` 處理基本帳戶檢索，位於 `backend/src/services/accountService.js`。
- [x] T021 [US1] 實作身份驗證中間件 (`auth.js`) 用於保護路由，位於 `backend/src/middleware/auth.js`。
- [x] T022 [US1] 實作 `/api/v1/auth/login` POST 端點 (依據 `auth.v1.yaml`)，位於 `backend/src/routes/authRoutes.js`。
- [x] T023 [US1] 實作 `/api/v1/auth/refresh` POST 端點 (依據 `auth.v1.yaml`)，位於 `backend/src/routes/authRoutes.js`。
- [x] T024 [US1] 實作 `/api/v1/account` GET 端點 (受保護，依據 `auth.v1.yaml`)，位於 `backend/src/routes/accountRoutes.js`。

### User Story 1 的測試 ⚠️

- [x] T025 [US1] 為 `AuthService` 撰寫整合測試 (登入、刷新令牌)，位於 `backend/tests/integration/auth.test.js`。
- [x] T026 [US1] 為 `AccountService` 撰寫整合測試 (帳戶檢索)，位於 `backend/tests/integration/account.test.js`。

**檢查點**: 至此，User Story 1 應該完全功能化並可獨立測試。

---

## Phase 4: User Story 2 - 使用者登入與 PWA 體驗 (優先級: P1)

**目標**: 提供安全且角色適用的登入體驗，以及技術員沉浸式的 PWA 體驗。

**獨立測試**: 對技術員 PWA 執行 Lighthouse 審核；針對管理員/技術員登入重定向進行端到端測試。

### 實作 User Story 2

- [x] T027 [P] [US2] 實作 `AuthContext` 管理身份驗證狀態，位於 `frontend/src/core/AuthContext.js`。
- [x] T028 [P] [US2] 實作身份驗證端點的 API 客戶端，位於 `frontend/src/core/api.js`。
- [x] T029 [US2] 創建 `LoginForm` 元件，位於 `frontend/src/shared/components/LoginForm.jsx`。
- [x] T030 [US2] 將 `LoginForm` 整合到主應用程式 (例如 `frontend/src/App.jsx`)。
- [x] T031 [US2] 配置 `manifest.json` 以實現 PWA 可安裝性 (`display: standalone/fullscreen`)，位於 `frontend/public/manifest.json`。
- [x] T032 [US2] 實作 Service Worker 進行離線快取與推播通知，位於 `frontend/public/service-worker.js`。
- [x] T033 [US2] 實作基於角色的路由與重定向邏輯 (管理員儀表板、技術員 PWA)，位於 `frontend/src/App.jsx`。

### User Story 2 的測試 ⚠️

- [x] T034 [US2] 執行技術員 PWA 的 Lighthouse 審核並記錄結果。
- [x] T035 [US2] 撰寫 Playwright 端到端測試，用於 `ADMIN` 登入重定向，位於 `frontend/tests-examples/login-redirect.spec.js`。
- [x] T036 [US2] 撰寫 Playwright 端到端測試，用於 `TECHNICIAN` 登入重定向，位於 `frontend/tests-examples/login-redirect.spec.js`。

**檢查點**: 至此，User Story 1 和 2 應該都能獨立運作。

---

## Final Phase: Polish & Cross-Cutting Concerns (優化與跨領域考量)

**目的**: 功能的通用改進與清理。

- [x] T037 [P] 更新 `GEMINI.md` 中的活躍技術和專案結構。
- [x] T038 清理 `backend/` 和 `frontend/` 中的程式碼並進行重構。
- [x] T039 審查並更新 `backend/.env.example` 以提高清晰度。

---

## 依賴關係與執行順序

### 階段依賴

- **Setup (階段 1)**: 無依賴 - 可立即開始
- **Foundational (階段 2)**: 依賴於 Setup 完成 - 阻擋所有使用者故事
- **User Stories (階段 3+)**: 皆依賴於 Foundational 階段完成
  - 使用者故事隨後可並行進行 (如果有人手)
  - 或按優先級順序進行 (P0 → P1 → P2...)
- **Polish (最終階段)**: 依賴於所有所需使用者故事的完成

### 使用者故事依賴

- **User Story 1 (P0)**: 可在 Foundational (階段 2) 後開始 - 不依賴其他故事
- **User Story 2 (P1)**: 可在 Foundational (階段 2) 後開始 - 可能與 US1 整合，但應可獨立測試

### 每個使用者故事內

- 測試 (如果包含) 必須先撰寫並失敗，然後才進行實作。
- 模型在儲存庫/服務之前。
- 儲存庫/服務在控制器/路由之前。
- 核心實作在整合之前。
- 故事完成後才進入下一個優先級。

### 並行機會

- 所有標記為 [P] 的 Setup 任務 (T001, T002) 可同時進行驗證。
- Foundational 任務 (T003-T013) 可依序進行，但 T003 的某些內部步驟 (例如 Docker 設定與手動資料庫設定) 可並行。
- 一旦 Foundational 階段完成，User Story 1 和 User Story 2 可理想地由不同團隊成員並行處理，儘管 US2 在身份驗證功能上對 US1 存在邏輯依賴。
- 故事中標記為 [P] 的任務通常可以並行處理。

---

## 並行範例: User Story 1

```bash
# 資料模型可並行創建:
Task: "T014 [P] [US1] 完善 AccountRoles 模型定義 (如果需要 ORM 模型) 並更新 backend/src/models/accountRoles.js"
Task: "T015 [P] [US1] 完善 Account 模型定義 (如果需要 ORM 模型) 並更新 backend/src/models/account.js"

# 儲存庫可在模型之後進行:
Task: "T016 [US1] 實作 AccountRolesRepository 進行 CRUD 操作，位於 backend/src/repositories/accountRoleRepository.js"
Task: "T017 [US1] 實作 AccountRepository 進行 CRUD 操作，包含 scrypt 密碼雜湊與加鹽，位於 backend/src/repositories/accountRepository.js"

# 服務可在儲存庫之後進行:
Task: "T018 [US1] 實作 JWT 工具程式 (生成、驗證)，位於 backend/src/utils/jwt.js"
Task: "T019 [US1] 實作 AuthService 處理登入、令牌生成 (存取與刷新) 和刷新令牌輪替，位於 backend/src/services/authService.js"
Task: "T020 [US1] 實作 AccountService 處理基本帳戶檢索，位於 backend/src/services/accountService.js"

# 控制器/路由可在服務和 JWT 之後進行:
Task: "T021 [US1] 實作身份驗證中間件 (auth.js) 用於保護路由，位於 backend/src/middleware/auth.js"
Task: "T022 [US1] 實作 /api/v1/auth/login POST 端點 (依據 auth.v1.yaml)，位於 backend/src/routes/authRoutes.js"
Task: "T023 [US1] 實作 /api/v1/auth/refresh POST 端點 (依據 auth.v1.yaml)，位於 backend/src/routes/authRoutes.js"
Task: "T024 [US1] 實作 /api/v1/account GET 端點 (受保護，依據 auth.v1.yaml)，位於 backend/src/routes/accountRoutes.js"

# 測試可針對不同的服務/控制器元件並行撰寫:
Task: "T025 [US1] 為 AuthService 撰寫整合測試 (登入、刷新令牌)，位於 backend/tests/integration/auth.test.js"
Task: "T026 [US1] 為 AccountService 撰寫整合測試 (帳戶檢索)，位於 backend/tests/integration/account.test.js"
```

---

## 實作策略

### 最小可行產品優先 (僅 User Story 1)

1. 完成階段 1: 初始化設定
2. 完成階段 2: 基礎建設 (關鍵 - 阻擋所有故事)
3. 完成階段 3: User Story 1
4. **停止並驗證**: 獨立測試 User Story 1
5. 如就緒，進行部署/演示

### 增量交付

1. 完成初始化設定 + 基礎建設 → 基礎就緒
2. 新增 User Story 1 → 獨立測試 → 部署/演示 (MVP!)
3. 新增 User Story 2 → 獨立測試 → 部署/演示
4. 每個故事在不破壞前一個故事的情況下增加價值。

### 並行團隊策略

多個開發人員協作時:

1. 團隊共同完成初始化設定 + 基礎建設
2. 基礎建設完成後:
   - 開發人員 A: User Story 1
   - 開發人員 B: User Story 2
3. 故事獨立完成並整合。

---

## 備註

- [P] 任務 = 不同檔案，無依賴
- [Story] 標籤將任務映射到特定的使用者故事，以便追溯
- 每個使用者故事都應可獨立完成和測試
- 驗證測試在實作前失敗
- 每個任務或邏輯組後提交
- 在任何檢查點停止以獨立驗證故事
- 避免: 模糊的任務、相同檔案衝突、破壞獨立性的跨故事依賴