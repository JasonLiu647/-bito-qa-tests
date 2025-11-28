/**
 * OHLC API 專屬配置
 * API 端點: GET /trading-history/{pair}
 */

module.exports = {
  // API 端點資訊
  endpoint: '/trading-history/{pair}',

  // 測試用交易對
  tradingPairs: {
    default: 'btc_twd',
    // 用於參數化測試的交易對列表
    supported: ['btc_twd', 'eth_twd', 'usdt_twd'],
  },

  // 無效數據（用於錯誤測試的參數化）
  invalidData: {
    pairs: ['invalid_pair', 'xxx_yyy', ''],
    resolutions: ['invalid_res', '2h', '999d'],
  },

  // 回應欄位定義
  responseSchema: {
    requiredFields: ['timestamp', 'open', 'high', 'low', 'close', 'volume'],
    dataTypes: {
      timestamp: 'number',
      open: 'string',
      high: 'string',
      low: 'string',
      close: 'string',
      volume: 'string',
    },
    // 價格欄位（用於參數化測試）
    priceFields: ['open', 'high', 'low', 'close', 'volume'],
  },
};
