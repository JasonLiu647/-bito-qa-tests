# BitoPro 限制與費用頁面自動化測試

使用 Robot Framework + Python 實作的 Web Automation 測試專案，驗證 BitoPro 限制與費用頁面的資料與 API 是否一致。

## 專案簡介

本專案針對 [BitoPro 限制與費用頁面](https://www.bitopro.com/ns/fees) 進行自動化測試，透過比對 API 資料與網頁顯示內容，確保數據一致性。

### 測試範圍

- ✅ 7 個測試案例
- ✅ 覆蓋 VIP0~VIP6 所有等級
- ✅ 驗證交易量、持倉量、手續費等欄位
- ✅ 總計 49 個驗證點（7 案例 × 7 VIP 等級）

### 額外功能

- 📊 **Google Sheets 整合**：自動記錄每次執行的測試摘要（執行時間、Pass/Fail 數量）
- 💬 **Slack 通知**：測試完成後自動發送通知（格式：YYYY/MM/DD 測試執行完畢）

---

## 專案架構

採用 **Page Object Model (POM)** 設計模式：

- **Tests 層**：測試邏輯和驗證步驟
- **Resources 層**：頁面元素和操作封裝
- **Libraries 層**：Python 實作的功能模組

```
robot-tests/
├── tests/
│   └── limitations_fees_test.robot     # 7 個測試案例
├── resources/
│   └── pages/
│       └── limitations_fees_page.robot # 頁面元素封裝
├── libraries/
│   ├── LimitationsAndFeesAPI.py        # API 呼叫
│   ├── GoogleSheetsLogger.py           # Google Sheets 整合
│   └── SlackNotifier.py                # Slack 通知
├── config/
│   └── config.yaml                     # 統一配置檔案
├── requirements.txt                    # Python 依賴
└── README.md
```

---

## 快速開始

### 1. 安裝依賴

```bash
cd robot-tests
pip install -r requirements.txt
```

### 2. 執行測試

```bash
robot tests/limitations_fees_test.robot
```

### 3. 查看報告

執行完成後，開啟 `report.html` 查看測試結果。

---

## 測試案例

| 測試案例 | 驗證內容 | VIP 等級 |
|---------|---------|---------|
| 測試案例1 | 前 30 天交易量 | VIP0~6 |
| 測試案例2 | 前 1 天 BITO 持倉量 | VIP0~6 |
| 測試案例3 | Maker/Taker 手續費 | VIP0~6 |
| 測試案例4 | Maker/Taker 手續費（BITO 折抵 20%）| VIP0~6 |
| 測試案例5 | 網格 Maker/Taker 手續費 | VIP0~6 |
| 測試案例6 | VIP 等級標籤 | VIP0~6 |
| 測試案例7 | 條件關係（或/且）| VIP0~6 |

每個測試案例都會：
1. 呼叫 API 取得數據
2. 從網頁擷取對應數據
3. 比對兩者是否一致

---

## 配置說明

所有配置集中在 `config/config.yaml`：

```yaml
# API 設定
api:
  base_url: https://api.bitopro.com/v3
  timeout: 10

# 網頁設定
web:
  fees_page_url: https://www.bitopro.com/ns/fees
  browser: Chrome
  implicit_wait: 10
  page_load_wait: 2

# VIP 等級範圍
vip_levels:
  min: 0
  max: 6

# Google Sheets 設定（可選）
google_sheets:
  enabled: false  # 設為 true 啟用
  service_account_file: config/service_account.json
  spreadsheet_id: "YOUR_SPREADSHEET_ID"
  sheet_name: "測試結果"

# Slack 通知設定（可選）
slack:
  enabled: false  # 設為 true 啟用
  webhook_url: "YOUR_WEBHOOK_URL"
```

---

## Google Sheets 整合（可選）

啟用後，每次測試執行會自動記錄摘要到 Google Sheets：

| 執行時間 | Pass 數量 | Fail 數量 | 總測試數 |
|---------|----------|-----------|---------|
| 2025/11/15 00:07:37 | 49 | 0 | 49 |

### 設定步驟

1. 創建 Google Service Account 並取得 `service_account.json`
2. 將檔案放在 `config/service_account.json`
3. 創建 Google Sheets 並分享給 Service Account
4. 在 `config.yaml` 中設定 `spreadsheet_id` 和 `enabled: true`

---

## Slack 通知（可選）

啟用後，測試完成會自動發送訊息到 Slack：

```
2025/11/15 測試執行完畢
```

### 設定步驟

1. 在 Slack 中創建 Incoming Webhook
2. 複製 Webhook URL
3. 在 `config.yaml` 中設定 `webhook_url` 和 `enabled: true`

---

## 環境需求

- Python 3.8+
- Chrome 瀏覽器
- pip

---

