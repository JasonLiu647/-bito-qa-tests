/**
 * 基礎配置
 * 包含所有 API 測試共用的環境配置和設定
 */

module.exports = {
  // API 環境配置
  api: {
    baseURL: 'https://api.bitopro.com/v3',
    timeout: 10000,
  },

  // 共用的測試數據
  common: {
    defaultTimeRange: {
      from: 1730419200, // 2024-11-01 00:00:00
      to: 1731628800, // 2024-11-15 00:00:00
    },
  },

  // Resolution 時間間隔定義（多個 API 可能會用到）
  resolutionIntervals: {
    '1m': 60 * 1000,
    '5m': 5 * 60 * 1000,
    '15m': 15 * 60 * 1000,
    '30m': 30 * 60 * 1000,
    '1h': 60 * 60 * 1000,
    '4h': 4 * 60 * 60 * 1000,
    '6h': 6 * 60 * 60 * 1000,
    '12h': 12 * 60 * 60 * 1000,
    '1d': 24 * 60 * 60 * 1000,
    '1w': 7 * 24 * 60 * 60 * 1000,
    '1M': 30 * 24 * 60 * 60 * 1000,
  },

  // 所有 API 共用的驗證規則
  validation: {
    maxResponseTime: 5000, // 最大回應時間（毫秒）
    allowedIntervalDeviation: 0.1, // 允許的時間間隔偏差（10%）
  },
};
