# BitoPro OHLC API 自動化測試

> 使用 Jest + JavaScript 實作的 API 自動化測試專案

## 測試成果

```
✅ 30 個測試案例，100% 通過
✅ 涵蓋 7 大測試場景（Contract、Data Validation、Business Logic、Error Handling）
✅ 參數化測試設計，減少 60% 代碼重複
✅ HTML 測試報告自動生成
✅ API 請求完整日誌記錄
```

**執行時間：** 1.6s
**測試報告：** `test-report.html`（自動生成）

---

## 專案架構

### 檔案結構

```
jest-api-tests/
├── config/                      # 配置層（分層設計）
│   ├── base.config.js           # 環境配置（所有 API 共用）
│   ├── apis/ohlc.config.js      # API 專屬配置
│   └── index.js                 # 統一導出
├── utils/                       # API Client 層（繼承設計）
│   ├── BaseApiClient.js         # 基類（封裝 HTTP 方法 + 攔截器）
│   └── OhlcApiClient.js         # 業務邏輯（OHLC 驗證方法）
├── tests/
│   └── ohlc.test.js             # 測試案例（使用參數化）
├── jest.config.js               # Jest 配置（含 HTML 報告）
└── test-report.html             # 測試報告（執行後自動生成）
```

### 架構分層

**1. 配置層（config/）**
- `base.config.js`：共用配置（API baseURL、timeout、resolution 定義）
- `apis/ohlc.config.js`：OHLC API 專屬配置（endpoint、trading pairs、response schema）
- `index.js`：統一配置導出點

**設計優勢：** 分層配置實現關注點分離，新增 API 測試時只需添加新的配置文件，不影響現有代碼。

**2. API Client 層（utils/）**
- `BaseApiClient.js`：父類，提供 HTTP 方法（GET/POST/PUT/DELETE）和請求/回應攔截器
- `OhlcApiClient.js`：子類，實作 OHLC 業務邏輯（Golden Rule 驗證、時間序列驗證）

**設計優勢：** 繼承模式實現代碼重用，網路層邏輯與業務邏輯分離。BaseApiClient 保留完整 HTTP 方法以支援未來 API（如下單、修改訂單）。

**3. 測試層（tests/）**
- 使用 Jest 參數化測試（`test.each()`）減少代碼重複
- AAA 模式（Arrange-Act-Assert）保證測試可讀性
- 測試數據來自配置，實現數據驅動測試

---

## 測試計劃

### 測試層級與覆蓋範圍

| 測試層級 | 測試案例 | 覆蓋範圍 | 測試數量 |
|---------|---------|---------|---------|
| **Contract Testing** | Test Case 1 | API 回應結構驗證 | 7 tests |
| **Data Validation** | Test Case 2, 5 | OHLC Golden Rule、數據類型驗證 | 12 tests |
| **Business Logic** | Test Case 3, 6 | 時間序列完整性、跨 resolution 一致性 | 2 tests |
| **Error Handling** | Test Case 4, 7 | 必填參數驗證、無效輸入處理 | 9 tests |

**總計：** 30 個測試案例，涵蓋 Contract、Data、Business Logic、Error Handling 四大測試層級

### 測試策略

1. **API Contract Testing**：確保 API 符合文檔規範
2. **Data Validation Testing**：驗證 API 回應數據正確性
3. **Business Logic Testing**：驗證金融領域業務邏輯（OHLC Golden Rule）
4. **Error Handling Testing**：驗證錯誤處理機制

---

## 測試案例詳細說明

### Test Case 1: API 回應結構驗證（7 tests）

**測試目的：** 驗證 API 回應符合 Contract 規範

**測試步驟：**
1. 呼叫 OHLC API（btc_twd, 1h）
2. 驗證 HTTP status code = 200
3. 驗證 response.data.data 是非空陣列
4. 參數化驗證所有必要欄位（timestamp, open, high, low, close, volume）

**預期結果：**
- HTTP status code = 200
- response.data 是陣列且長度 > 0
- 每筆資料包含所有必要欄位

**技術亮點：** 使用參數化測試驗證 6 個必要欄位，避免重複代碼

---

### Test Case 2: OHLC Golden Rule 驗證（1 test）

**測試目的：** 驗證金融數據基本數學邏輯

**測試步驟：**
1. 呼叫 OHLC API 取得數據
2. 對每筆 K 線數據進行驗證：
   - `high >= low`
   - `high >= open && high >= close`
   - `low <= open && low <= close`
   - 所有價格 > 0
   - volume >= 0

**預期結果：**
- 所有數據點通過 Golden Rule 驗證
- validation.isValid = true
- validation.errors = []

**重要性：** OHLC Golden Rule 是金融數據的黃金法則，違反表示數據嚴重錯誤或被篡改

---

### Test Case 3: 時間序列完整性驗證（1 test）

**測試目的：** 驗證時間序列數據的完整性

**測試步驟：**
1. 呼叫 OHLC API 取得數據
2. 驗證 timestamp 無重複（使用 Set）
3. 驗證 timestamp 嚴格遞增
4. 驗證時間間隔符合 resolution（允許 10% 容差）

**預期結果：**
- timestamps 無重複
- timestamps 嚴格遞增
- 時間間隔符合指定 resolution

**技術細節：** 從 config 動態讀取 resolution 對應的時間間隔，驗證邏輯可重用於不同 resolution

---

### Test Case 4: 必填參數驗證（3 tests）

**測試目的：** 驗證 API 對缺少必填參數的錯誤處理

**測試步驟：**
1. 使用 `test.each()` 測試缺少不同參數的情況（from, to, resolution）
2. 驗證回應狀態碼 >= 400
3. 驗證錯誤訊息包含缺少的參數名稱

**預期結果：**
- 缺少任何必填參數時 status >= 400
- 回應包含 error 欄位
- error 訊息包含參數名稱

**技術亮點：** 參數化測試減少代碼重複，3 個測試共用同一測試邏輯

---

### Test Case 5: 數據類型驗證（11 tests）

**測試目的：** 驗證 API 回應欄位類型符合規範

**測試步驟：**
1. 呼叫 OHLC API 取得數據
2. 參數化驗證每個欄位的數據類型（6 tests）
3. 參數化驗證價格欄位可轉為有效數字（5 tests）

**預期結果：**
- timestamp: number
- open/high/low/close/volume: string
- 價格欄位可轉為有效數字且 > 0（volume >= 0）

**技術亮點：** 測試數據來自 config，新增欄位驗證只需修改配置，無需改測試代碼

---

### Test Case 6: 跨 Resolution 數據一致性驗證（1 test）

**測試目的：** 驗證不同時間框架數據的一致性

**測試步驟：**
1. 呼叫 API 取得 1h 的 OHLC 數據
2. 呼叫 API 取得 1d 的 OHLC 數據（同時間範圍）
3. 驗證 1d 的 open ≈ 第一個 1h 的 open（允許 1% 誤差）
4. 驗證 1d 的 high >= 所有 1h 的 high
5. 驗證 1d 的 low <= 所有 1h 的 low

**預期結果：**
- |1d.open - 1h[0].open| < 1d.open * 0.01
- 1d.high >= 所有 1h.high * 0.99
- 1d.low <= 所有 1h.low * 1.01

**技術深度：** 展現對金融數據聚合邏輯的理解，驗證不同粒度數據的一致性

---

### Test Case 7: 無效輸入錯誤處理驗證（6 tests）

**測試目的：** 驗證 API 對無效輸入的錯誤處理

**測試步驟：**
1. 參數化測試所有無效的交易對（invalid_pair, xxx_yyy, ''）（3 tests）
2. 參數化測試所有無效的 resolution（invalid_res, 2h, 999d）（3 tests）
3. 驗證回應狀態碼 >= 400
4. 驗證錯誤訊息包含相關錯誤資訊

**預期結果：**
- status >= 400
- 回應包含 error 或 message 欄位
- 錯誤訊息匹配 /unsupported|invalid|not found/i

**技術亮點：** 參數化測試 config 中定義的所有無效數據，確保完整覆蓋

---

## 技術亮點

### 1. 參數化測試（Test Parametrization）

使用 Jest 的 `test.each()` 實現參數化測試，減少代碼重複：

```javascript
// 參數化測試範例
test.each([
  { missingParam: 'from', params: { resolution: '1h', to: 1731628800 } },
  { missingParam: 'to', params: { resolution: '1h', from: 1730419200 } },
  { missingParam: 'resolution', params: { from: 1730419200, to: 1731628800 } },
])('should return error when missing "$missingParam"', async ({ params }) => {
  const response = await apiClient.getOHLC(pair, params);
  expect(response.status).toBeGreaterThanOrEqual(400);
});
```

### 2. API 請求可觀測性

實作 Axios 請求/回應攔截器，自動記錄所有 API 請求：

```
=== API Request ===
Method: GET
Full URL: https://api.bitopro.com/v3/trading-history/btc_twd?resolution=1h&from=1730419200&to=1731628800
Params: {
  "resolution": "1h",
  "from": 1730419200,
  "to": 1731628800
}
==================

=== API Response ===
Status: 200
Data Length: 39757 characters
====================
```

**優勢：** 除錯效率提升，無需手動添加 console.log，統一的日誌格式

### 3. HTML 測試報告

使用 jest-html-reporter 自動生成 HTML 測試報告：

```javascript
// jest.config.js
reporters: [
  'default',
  ['jest-html-reporter', {
    pageTitle: 'BitoPro OHLC API Test Report',
    outputPath: './test-report.html',
    includeFailureMsg: true,
    includeConsoleLog: true,
  }],
],
```

### 4. 繼承式 API Client 設計

```
BaseApiClient（父類）
  ├── HTTP 方法封裝（get, post, put, delete）
  ├── 請求/回應攔截器（日誌記錄）
  └── 統一錯誤處理
      ↓ extends
OhlcApiClient（子類）
  ├── getOHLC() - API 呼叫
  ├── validateOHLCLogic() - Golden Rule 驗證
  └── validateTimeSeriesIntegrity() - 時間序列驗證
```

**優勢：** 代碼重用、關注點分離、易於擴展

---

## 快速開始

### 安裝依賴

```bash
npm install
```

### 執行測試

```bash
npm test                    # 執行測試（自動生成 HTML 報告）
npm run test:report         # 執行測試並開啟 HTML 報告
```

### 查看測試報告

```bash
open test-report.html       # macOS
xdg-open test-report.html   # Linux
```

---

## 加分題：自動化整合

### 📁 新增檔案

執行 `npm test` 時會自動執行以下整合（**無需額外步驟**）：

```
jest-api-tests/
├── config/
│   ├── integrations.config.js       # ⭐ 新增：Slack 和 Google Sheets 配置
│   └── service_account.json         # ⭐ 新增：Google credentials（已 gitignore）
└── reporters/
    └── test-results-reporter.js     # ⭐ 新增：自動發送結果到 Slack/Google Sheets
```

---

### 🔔 1. Slack 自動通知

**功能：** 測試完成後自動發送通知到 Slack

**✅ 已自動啟用**（只需設定 Webhook URL）

**設定步驟：**

1. 打開 `config/integrations.config.js`
2. 找到 `slack.webhookUrl`
3. 替換成您的 Slack Webhook URL：
   ```javascript
   slack: {
     enabled: true,
     webhookUrl: 'https://hooks.slack.com/services/YOUR/WEBHOOK/URL', // ⬅️ 替換這裡
   }
   ```

**通知範例：**
```
✅ 2025/11/16 API 測試執行完畢

📅 執行時間: 2025-11-16 16:29:51
✅ 通過: 30
❌ 失敗: 0
📊 總計: 30
```

**測試：**
```bash
npm test  # 執行測試，會自動發送 Slack 通知
```

---

### 📊 2. Google Sheets 測試記錄

**功能：** 測試完成後自動記錄結果到 Google Sheets

**✅ 已自動啟用**（已配置好 Service Account）

**設定說明：**
- 使用與 Robot Framework 專案**相同的 Google Spreadsheet**
- Spreadsheet ID: `12hmLuYxCRhs2tspv3BP85c7blkMAI0WvEXlpYCOPhlc`
- Sheet Tab: `Jest 第二題`（自動創建，與 `Robot 第一題` 分開）

**記錄格式：**

| 執行時間 | Pass 數量 | Fail 數量 | 總測試數 |
|---------|----------|----------|---------|
| 2025-11-16 16:29:51 | 30 | 0 | 30 |

**測試：**
```bash
npm test  # 執行測試，會自動寫入 Google Sheets
```

**查看記錄：**
1. 打開 Google Spreadsheet（與 Robot Framework 共用）
2. 查看 `Jest 第二題` sheet tab
3. 每次測試會自動追加一行記錄

**Google Sheet 分頁說明：**
- `Robot 第一題` → Robot Framework 測試記錄
- `Jest 第二題` → Jest API 測試記錄

---

### ⚙️ 停用整合

如不需要自動整合，可在 `config/integrations.config.js` 中停用：

```javascript
googleSheets: {
  enabled: false,  // 停用 Google Sheets
}

slack: {
  enabled: false,  // 停用 Slack
}
```

---

## 技術棧

- **測試框架：** Jest 30.2.0
- **HTTP 客戶端：** Axios 1.13.2
- **測試報告：** jest-html-reporter 4.3.0
- **第三方整合：** googleapis 144.0.0, axios 1.7.9
- **Node.js：** 14+

---

## API 文檔

**Endpoint:** `GET /v3/trading-history/{pair}`

**參數：**
- `pair` (string, required): 交易對（如 btc_twd）
- `resolution` (string, required): K線時間框架（1m, 5m, 1h, 1d 等）
- `from` (int64, required): 開始時間（Unix timestamp）
- `to` (int64, required): 結束時間（Unix timestamp）

**回應格式：**
```json
{
  "data": [
    {
      "timestamp": 1551052800000,
      "open": "4099.99",
      "high": "4444.47",
      "low": "3875.32",
      "close": "3955.8",
      "volume": "13.35162928"
    }
  ]
}
```

**參考：** [BitoPro API 文檔](https://bitoex.gitbook.io/bitopro-api-docs/api/v3/public/get_ohlc_data)
