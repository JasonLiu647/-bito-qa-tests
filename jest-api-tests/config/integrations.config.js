/**
 * 第三方服務整合配置
 * 包含 Google Sheets 和 Slack 的設定
 */

module.exports = {
  // Google Sheets 設定
  googleSheets: {
    enabled: true, // 是否啟用 Google Sheets 記錄
    serviceAccountFile: 'config/service_account.json',
    spreadsheetId: '12hmLuYxCRhs2tspv3BP85c7blkMAI0WvEXlpYCOPhlc', // 與 Robot Framework 共用
    sheetName: 'Jest 第二題', // Jest 專用的 sheet tab
  },

  // Slack 通知設定
  slack: {
    enabled: true, // 是否啟用 Slack 通知
    webhookUrl: '', // ⚠️ 請替換為您的 Slack Webhook URL
    // 範例: 'https://hooks.slack.com/services/YOUR/WEBHOOK/URL'
  },
};
