# 資料模型: 001-module-specs-and-auth

此文件定義了基於 `spec.md` 中功能需求的資料庫實體。

## 概覽

系統的核心是 `Account` 實體，它代表任何與系統互動的使用者。每個帳號都必須有一個 `AccountRole`，以確定其權限。

## 實體

### Account (帳號)

代表系統中的一個使用者，可以是客戶、技術員或管理員。

| 欄位名 | 資料類型 | 描述 | 約束 |
| --- | --- | --- | --- |
| `id` | INT | 主鍵 | PRIMARY KEY, AUTO_INCREMENT |
| `username` | VARCHAR(255) | 使用者登入名稱 | UNIQUE, NOT NULL |
| `passwordHash` | VARCHAR(255) | 使用 scrypt 雜湊後的密碼 | NOT NULL |
| `salt` | VARCHAR(255) | 用於密碼雜湊的鹽值 | NOT NULL |
| `roleId` | INT | 指向 `AccountRoles` 的外鍵 | FOREIGN KEY, NOT NULL |
| `region` | VARCHAR(255) | 使用者關聯的地理區域（適用於技術員） | NULLABLE |
| `status` | VARCHAR(50) | 帳號狀態 (例如 'ACTIVE', 'DISABLED') | NOT NULL, DEFAULT 'ACTIVE' |
| `createdAt` | DATETIME | 記錄建立時間 | NOT NULL, DEFAULT CURRENT_TIMESTAMP |
| `updatedAt` | DATETIME | 記錄最後更新時間 | NOT NULL, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP |

### AccountRoles (帳號角色)

定義了使用者的角色和權限。

| 欄位名 | 資料類型 | 描述 | 約束 |
| --- | --- | --- | --- |
| `id` | INT | 主鍵 | PRIMARY KEY, AUTO_INCREMENT |
| `roleName` | VARCHAR(50) | 角色名稱 (例如 'ADMIN', 'TECHNICIAN', 'APP_CLIENT') | UNIQUE, NOT NULL |

## 關係

- 一個 `Account` 只能有一個 `AccountRole` (一對一)。
- 一個 `AccountRole` 可以被多個 `Account` 使用 (一對多)。

```mermaid
erDiagram
    Account ||--|{ AccountRoles : "has"
    Account {
        int id PK
        varchar username
        varchar passwordHash
        varchar salt
        int roleId FK
        varchar region
        varchar status
        datetime createdAt
        datetime updatedAt
    }
    AccountRoles {
        int id PK
        varchar roleName
    }
```
