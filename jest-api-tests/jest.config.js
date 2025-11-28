module.exports = {
  // 測試環境
  testEnvironment: 'node',

  // 測試檔案匹配模式
  testMatch: ['**/tests/**/*.test.js'],

  // 測試覆蓋率收集
  collectCoverageFrom: ['utils/**/*.js', 'config/**/*.js'],

  // 測試超時時間（毫秒）
  testTimeout: 30000,

  // 詳細輸出
  verbose: true,

  // 顯示個別測試結果
  displayName: {
    name: 'BITOPRO-API-TESTS',
    color: 'cyan',
  },

  // 測試報告配置
  reporters: [
    'default', // 保留終端輸出
    [
      'jest-html-reporter',
      {
        pageTitle: 'BitoPro OHLC API Test Report',
        outputPath: './test-report.html',
        includeFailureMsg: true,
        includeConsoleLog: true,
        theme: 'defaultTheme',
        sort: 'status',
        executionTimeWarningThreshold: 5,
      },
    ],
    // 自動發送測試結果到 Slack 和 Google Sheets
    './reporters/test-results-reporter.js',
  ],
};
