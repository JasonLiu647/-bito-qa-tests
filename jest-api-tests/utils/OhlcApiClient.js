/**
 * OHLC API Client
 * 專門處理 OHLC（K線）API 的客戶端，繼承自 BaseApiClient
 */

const BaseApiClient = require('./BaseApiClient');
const config = require('../config');

class OhlcApiClient extends BaseApiClient {
  constructor() {
    super();
    // 引用 OHLC 專屬配置
    this.config = config.apis.ohlc;
    this.baseConfig = config.base;
  }

  /**
   * 取得 OHLC 數據
   * @param {string} pair - 交易對（例如：btc_twd）
   * @param {object} params - 查詢參數
   * @param {string} params.resolution - K線時間框架（1m, 5m, 1h, 1d 等）
   * @param {number} params.from - 開始時間（Unix timestamp in seconds）
   * @param {number} params.to - 結束時間（Unix timestamp in seconds）
   * @returns {Promise<object>} API 回應
   */
  async getOHLC(pair, params) {
    const endpoint = this.config.endpoint.replace('{pair}', pair);
    return await this.get(endpoint, params);
  }

  /**
   * 取得 OHLC 數據（使用預設配置）
   * @returns {Promise<object>} API 回應
   */
  async getDefaultOHLC() {
    const defaultParams = {
      resolution: '1h',
      from: 1730419200,
      to: 1731628800,
    };
    return await this.getOHLC(this.config.tradingPairs.default, defaultParams);
  }

  /**
   * 驗證 OHLC 數據的基本邏輯（Golden Rule）
   * @param {object} ohlcData - 單筆 OHLC 數據
   * @returns {object} 驗證結果 { isValid, errors, data }
   */
  validateOHLCLogic(ohlcData) {
    const { open, high, low, close, volume, timestamp } = ohlcData;

    // 轉換字串為數字
    const o = parseFloat(open);
    const h = parseFloat(high);
    const l = parseFloat(low);
    const c = parseFloat(close);
    const v = parseFloat(volume);

    const errors = [];

    // 基本數學邏輯驗證（OHLC Golden Rule）
    if (h < l) {
      errors.push(`High (${h}) must be >= Low (${l})`);
    }
    if (h < o) {
      errors.push(`High (${h}) must be >= Open (${o})`);
    }
    if (h < c) {
      errors.push(`High (${h}) must be >= Close (${c})`);
    }
    if (l > o) {
      errors.push(`Low (${l}) must be <= Open (${o})`);
    }
    if (l > c) {
      errors.push(`Low (${l}) must be <= Close (${c})`);
    }

    // 價格必須為正數
    if (o <= 0 || h <= 0 || l <= 0 || c <= 0) {
      errors.push('All prices must be positive');
    }

    // 成交量不能為負數
    if (v < 0) {
      errors.push('Volume cannot be negative');
    }

    // timestamp 必須為正整數
    if (!Number.isInteger(timestamp) || timestamp <= 0) {
      errors.push('Timestamp must be a positive integer');
    }

    return {
      isValid: errors.length === 0,
      errors,
      data: { open: o, high: h, low: l, close: c, volume: v, timestamp },
    };
  }

  /**
   * 驗證時間序列的完整性
   * @param {Array} ohlcArray - OHLC 數據陣列
   * @param {string} resolution - K線時間框架
   * @returns {object} 驗證結果 { isValid, errors, totalDataPoints }
   */
  validateTimeSeriesIntegrity(ohlcArray, resolution) {
    const errors = [];
    const expectedInterval = this.baseConfig.resolutionIntervals[resolution];

    for (let i = 1; i < ohlcArray.length; i++) {
      const prevTimestamp = ohlcArray[i - 1].timestamp;
      const currTimestamp = ohlcArray[i].timestamp;

      // 檢查時間戳記是否遞增
      if (currTimestamp <= prevTimestamp) {
        errors.push(
          `Timestamp not strictly increasing at index ${i}: ${prevTimestamp} -> ${currTimestamp}`
        );
      }

      // 檢查時間間隔是否符合 resolution（允許一些誤差）
      if (expectedInterval) {
        const actualInterval = currTimestamp - prevTimestamp;
        // 使用配置中的允許偏差值
        const tolerance = expectedInterval * this.baseConfig.validation.allowedIntervalDeviation;

        if (
          Math.abs(actualInterval - expectedInterval) > tolerance &&
          actualInterval < expectedInterval
        ) {
          errors.push(
            `Unexpected time interval at index ${i}: expected ~${expectedInterval}ms, got ${actualInterval}ms`
          );
        }
      }

      // 檢查是否有重複的時間戳記
      if (currTimestamp === prevTimestamp) {
        errors.push(`Duplicate timestamp at index ${i}: ${currTimestamp}`);
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      totalDataPoints: ohlcArray.length,
    };
  }
}

module.exports = OhlcApiClient;
