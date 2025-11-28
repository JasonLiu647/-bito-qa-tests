/**
 * Jest Custom Reporter
 * 自動發送測試結果到 Slack 和 Google Sheets
 */

const axios = require('axios');
const { google } = require('googleapis');
const path = require('path');
const fs = require('fs');

class TestResultsReporter {
  constructor(globalConfig, options) {
    this._globalConfig = globalConfig;
    this._options = options;
  }

  /**
   * Jest 測試完成後的 hook
   */
  async onRunComplete(contexts, results) {
    const { numPassedTests, numFailedTests, numTotalTests, startTime } = results;

    // 載入配置
    const config = this._loadConfig();

    // 準備測試結果數據（使用本地時間，非 UTC）
    const localDate = new Date(startTime);
    const executionTime = this._formatLocalDateTime(localDate);
    const dateString = this._formatLocalDate(localDate);

    const testResults = {
      executionTime,
      passCount: numPassedTests,
      failCount: numFailedTests,
      totalTests: numTotalTests,
      date: dateString,
    };

    // 發送 Slack 通知
    if (config.slack?.enabled) {
      await this._sendSlackNotification(testResults, config.slack);
    }

    // 寫入 Google Sheets
    if (config.googleSheets?.enabled) {
      await this._writeToGoogleSheets(testResults, config.googleSheets);
    }
  }

  /**
   * 載入配置文件
   */
  _loadConfig() {
    try {
      const configPath = path.join(process.cwd(), 'config', 'integrations.config.js');
      return require(configPath);
    } catch (error) {
      console.warn('⚠️  警告：無法載入 integrations.config.js，跳過第三方服務整合');
      return {};
    }
  }

  /**
   * 格式化本地日期時間為 YYYY-MM-DD HH:mm:ss
   */
  _formatLocalDateTime(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }

  /**
   * 格式化本地日期為 YYYY/MM/DD
   */
  _formatLocalDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}/${month}/${day}`;
  }

  /**
   * 發送 Slack 通知
   */
  async _sendSlackNotification(testResults, slackConfig) {
    const { webhookUrl } = slackConfig;

    if (!webhookUrl) {
      console.log('\nℹ️  Slack Webhook URL 未設定，跳過 Slack 通知');
      console.log('   請在 config/integrations.config.js 中設定 slack.webhookUrl');
      return;
    }

    try {
      const message = {
        text: `✅ ${testResults.date} API 測試執行完畢`,
        blocks: [
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `*🧪 BitoPro OHLC API 測試報告*\n\n📅 執行時間: ${testResults.executionTime}\n✅ 通過: ${testResults.passCount}\n❌ 失敗: ${testResults.failCount}\n📊 總計: ${testResults.totalTests}`,
            },
          },
        ],
      };

      const response = await axios.post(webhookUrl, message, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 10000,
      });

      if (response.status === 200) {
        console.log(`\n✅ 成功發送測試通知到 Slack: ${testResults.date} API 測試執行完畢`);
      } else {
        console.log(`\n⚠️  Slack 通知發送失敗: HTTP ${response.status}`);
      }
    } catch (error) {
      if (error.code === 'ENOTFOUND' || error.message.includes('getaddrinfo')) {
        console.log('\nℹ️  無法連接到 Slack（網路問題或 Webhook URL 無效）');
      } else {
        console.log(`\n❌ 發送 Slack 通知失敗: ${error.message}`);
      }
    }
  }

  /**
   * 寫入 Google Sheets
   */
  async _writeToGoogleSheets(testResults, sheetsConfig) {
    const { serviceAccountFile, spreadsheetId, sheetName } = sheetsConfig;

    if (!spreadsheetId) {
      console.log('\nℹ️  Google Sheets Spreadsheet ID 未設定，跳過 Google Sheets 記錄');
      return;
    }

    try {
      // 檢查 service account 文件是否存在
      const serviceAccountPath = path.join(process.cwd(), serviceAccountFile);
      if (!fs.existsSync(serviceAccountPath)) {
        console.log('\n⚠️  Service Account 文件不存在，跳過 Google Sheets 記錄');
        console.log(`   預期路徑: ${serviceAccountPath}`);
        return;
      }

      // 建立 Google Sheets API 連接
      const auth = new google.auth.GoogleAuth({
        keyFile: serviceAccountPath,
        scopes: ['https://www.googleapis.com/auth/spreadsheets'],
      });

      const sheets = google.sheets({ version: 'v4', auth });

      // 準備寫入的資料
      const row = [
        testResults.executionTime,
        testResults.passCount,
        testResults.failCount,
        testResults.totalTests,
      ];

      // 檢查 sheet tab 是否存在，不存在則創建
      await this._ensureSheetExists(sheets, spreadsheetId, sheetName);

      // 檢查是否需要加標題列
      let rows = [row];
      try {
        const result = await sheets.spreadsheets.values.get({
          spreadsheetId,
          range: `${sheetName}!A1:D1`,
        });

        const values = result.data.values || [];
        const expectedHeader = ['執行時間', 'Pass 數量', 'Fail 數量', '總測試數'];

        // 如果工作表為空或標題不正確，加上標題
        if (values.length === 0 || JSON.stringify(values[0]) !== JSON.stringify(expectedHeader)) {
          rows = [expectedHeader, row];
        }
      } catch (error) {
        // 如果讀取失敗（可能工作表為空），加上標題
        rows = [['執行時間', 'Pass 數量', 'Fail 數量', '總測試數'], row];
      }

      // 寫入 Google Sheets（追加模式）
      await sheets.spreadsheets.values.append({
        spreadsheetId,
        range: `${sheetName}!A1`,
        valueInputOption: 'RAW',
        insertDataOption: 'INSERT_ROWS',
        requestBody: {
          values: rows,
        },
      });

      console.log('\n✅ 成功寫入測試摘要到 Google Sheets');
      console.log(`   執行時間: ${testResults.executionTime}`);
      console.log(
        `   Pass: ${testResults.passCount}, Fail: ${testResults.failCount}, 總計: ${testResults.totalTests}`
      );
      console.log(`   Sheet: ${sheetName}`);
    } catch (error) {
      if (error.code === 403) {
        console.log('\n⚠️  Google Sheets API 權限不足');
        console.log('   請確認 Service Account 有權限存取此 Spreadsheet');
      } else if (error.code === 404) {
        console.log('\n⚠️  找不到 Google Spreadsheet');
        console.log(`   Spreadsheet ID: ${spreadsheetId}`);
      } else {
        console.log(`\n❌ 寫入 Google Sheets 失敗: ${error.message}`);
      }
    }
  }

  /**
   * 確保 sheet tab 存在，不存在則創建
   */
  async _ensureSheetExists(sheets, spreadsheetId, sheetName) {
    try {
      // 取得所有 sheet
      const spreadsheet = await sheets.spreadsheets.get({
        spreadsheetId,
      });

      const sheetExists = spreadsheet.data.sheets.some(
        (sheet) => sheet.properties.title === sheetName
      );

      // 如果 sheet 不存在，創建它
      if (!sheetExists) {
        await sheets.spreadsheets.batchUpdate({
          spreadsheetId,
          requestBody: {
            requests: [
              {
                addSheet: {
                  properties: {
                    title: sheetName,
                  },
                },
              },
            ],
          },
        });
        console.log(`\n✅ 成功創建新的 sheet tab: ${sheetName}`);
      }
    } catch (error) {
      console.log(`\n⚠️  檢查/創建 sheet 時發生錯誤: ${error.message}`);
    }
  }
}

module.exports = TestResultsReporter;
