/**
 * 配置統一導出
 * 集中管理所有配置，方便測試文件引用
 */

const base = require('./base.config');
const ohlc = require('./apis/ohlc.config');

module.exports = {
  // 基礎配置
  base,

  // 各 API 的專屬配置
  apis: {
    ohlc,
    // 未來添加更多 API 配置：
    // trading: require('./apis/trading.config'),
    // orderbook: require('./apis/orderbook.config'),
    // ...
  },
};
