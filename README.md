# BitoPro 自動化測試作業

> 包含兩個獨立的測試專案：Robot Framework（第一題）和 Jest API 測試（第二題）

---

## 📂 專案結構

```
bito_QA_Jason/
├── robot-tests/          # 第一題：Robot Framework 測試
│   ├── tests/            # 測試案例
│   ├── libraries/        # 自定義 Library
│   ├── config/           # 配置文件
│   └── README.md         # 專案說明
│
└── jest-api-tests/       # 第二題：Jest API 測試
    ├── tests/            # 測試案例
    ├── utils/            # API Client
    ├── config/           # 配置文件
    ├── reporters/        # 自動化整合
    └── README.md         # 專案說明
```

---

## 🧪 第一題：Robot Framework 測試

**測試目標：** BitoPro Limitations & Fees API 與網頁數據一致性驗證

### 測試範圍
- ✅ API 與網頁數據比對（7 個 VIP 等級）
- ✅ 欄位完整性驗證
- ✅ 數據正確性驗證

### 執行方式
```bash
cd robot-tests
pip install -r requirements.txt
robot tests/limitations_fees_test.robot
```

### 測試報告
- `robot-tests/report.html` - 測試報告
- `robot-tests/log.html` - 詳細日誌

**詳細說明：** 請查看 `robot-tests/README.md`

---

## 🧪 第二題：Jest API 測試

**測試目標：** BitoPro OHLC API 自動化測試

### 測試範圍
- ✅ 30 個測試案例，100% 通過
- ✅ 涵蓋 Contract、Data Validation、Business Logic、Error Handling
- ✅ 參數化測試設計

### 執行方式
```bash
cd jest-api-tests
npm install
npm test
```

### 測試報告
- `jest-api-tests/test-report.html` - HTML 測試報告

**詳細說明：** 請查看 `jest-api-tests/README.md`

---

## 🎁 加分題：自動化整合

### 1. Slack 自動通知
- ✅ 測試完成後自動發送 Slack 通知
- 📍 配置文件：`config/integrations.config.js`（Jest）/ `config/config.yaml`（Robot）

### 2. Google Sheets 測試記錄
- ✅ 自動記錄測試結果到 Google Sheets
- 📊 **Spreadsheet 連結**：https://docs.google.com/spreadsheets/d/12hmLuYxCRhs2tspv3BP85c7blkMAI0WvEXlpYCOPhlc
- 📁 分頁：
  - `Robot 第一題` - Robot Framework 測試記錄
  - `Jest 第二題` - Jest API 測試記錄

---

## 📊 測試結果摘要

### Robot Framework（第一題）
- **測試案例：** 7 個測試案例（49 個驗證點）
- **通過率：** 100%
- **執行時間：** ~60 秒
- **測試報告：** `robot-tests/report.html`

### Jest API 測試（第二題）
- **測試案例：** 30 個測試
- **通過率：** 100%
- **執行時間：** ~3 秒
- **測試報告：** `jest-api-tests/test-report.html`

---

## 🚀 快速開始

### 環境需求
- **Python：** 3.11+
- **Node.js：** 14+
- **Chrome：** 最新版（用於 Robot Framework 網頁測試）

### 執行所有測試

**Robot Framework 測試：**
```bash
cd robot-tests
pip install -r requirements.txt
robot tests/limitations_fees_test.robot
```

**Jest API 測試：**
```bash
cd jest-api-tests
npm install
npm test
```

---

## 📝 技術亮點

### Robot Framework 專案
1. ✅ **關注點分離**：API Library 與測試邏輯分離
2. ✅ **參數化測試**：使用 FOR 迴圈減少重複代碼
3. ✅ **Page Object Pattern**：網頁測試使用 PO 模式
4. ✅ **自動化整合**：Slack 通知 + Google Sheets 記錄

### Jest 專案
1. ✅ **分層架構**：Config、API Client、Tests 三層分離
2. ✅ **繼承設計**：BaseApiClient + OhlcApiClient
3. ✅ **參數化測試**：使用 `test.each()` 減少 60% 代碼
4. ✅ **API 可觀測性**：Axios 攔截器自動記錄請求/回應
5. ✅ **自動化整合**：Custom Reporter 自動發送結果

---

## 📎 相關連結

- **Google Sheets 測試記錄**：https://docs.google.com/spreadsheets/d/12hmLuYxCRhs2tspv3BP85c7blkMAI0WvEXlpYCOPhlc
- **BitoPro API 文檔**：https://bitoex.gitbook.io/bitopro-api-docs

---

## 📧 聯絡資訊

如有任何問題，歡迎聯繫。
