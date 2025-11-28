/**
 * BitoPro OHLC API 測試
 * 測試 public/get_ohlc_data API 的資料正確性
 */

const OhlcApiClient = require('../utils/OhlcApiClient');
const config = require('../config');

describe('BitoPro OHLC API Tests', () => {
  let apiClient;

  beforeAll(() => {
    apiClient = new OhlcApiClient();
  });

  /**
   * 測試案例 1: API 回應結構驗證
   *
   * 測試步驟:
   * 1. 呼叫 OHLC API (btc_twd, 1h)
   * 2. 驗證 HTTP status code
   * 3. 驗證回應包含 data 欄位
   * 4. 驗證 data 是陣列且不為空
   * 5. 驗證每筆資料包含所有必要欄位
   *
   * 預期結果:
   * - HTTP status code = 200
   * - response.data.data 是陣列
   * - 陣列長度 > 0
   * - 每筆資料包含: timestamp, open, high, low, close, volume
   */
  describe('Test Case 1: API Response Structure Validation', () => {
    // ✅ Fixture: 測試數據放在 beforeEach
    let testParams;

    beforeEach(() => {
      testParams = {
        resolution: '1h',
        from: 1730419200,
        to: 1731628800,
      };
    });

    test('should return 200 status code and valid response structure', async () => {
      // Arrange
      const pair = config.apis.ohlc.tradingPairs.default;

      // Act
      const response = await apiClient.getOHLC(pair, testParams);

      // Assert
      expect(response.status).toBe(200);
      expect(response.data).toHaveProperty('data');
      expect(Array.isArray(response.data.data)).toBe(true);
      expect(response.data.data.length).toBeGreaterThan(0);
    });

    // ✅ 參數化測試：驗證所有必要欄位
    const requiredFields = config.apis.ohlc.responseSchema.requiredFields;
    test.each(requiredFields)(
      'response data should contain required field: %s',
      async (field) => {
        // Arrange
        const pair = config.apis.ohlc.tradingPairs.default;

        // Act
        const response = await apiClient.getOHLC(pair, testParams);
        const firstItem = response.data.data[0];

        // Assert
        expect(firstItem).toHaveProperty(field);
      }
    );
  });

  /**
   * 測試案例 2: OHLC 基本數學邏輯（Golden Rule）驗證
   *
   * 測試步驟:
   * 1. 呼叫 OHLC API 取得數據
   * 2. 對每筆 K 線數據進行驗證
   * 3. 檢查 high >= low
   * 4. 檢查 high >= open 且 high >= close
   * 5. 檢查 low <= open 且 low <= close
   * 6. 檢查所有價格 > 0
   * 7. 檢查 volume >= 0
   *
   * 預期結果:
   * - 所有數據點的 validation.isValid = true
   * - validation.errors 為空陣列
   * - high >= low
   * - high >= open 且 high >= close
   * - low <= open 且 low <= close
   * - open, high, low, close 皆 > 0
   * - volume >= 0
   */
  describe('Test Case 2: OHLC Golden Rule Validation', () => {
    test('should validate all OHLC data points follow the golden rule (high >= low, high >= open, etc.)', async () => {
      // Arrange
      const response = await apiClient.getDefaultOHLC();
      const ohlcData = response.data.data;

      // Act & Assert
      ohlcData.forEach((item, index) => {
        const validation = apiClient.validateOHLCLogic(item);

        expect(validation.isValid).toBe(true);
        if (!validation.isValid) {
          console.error(`Validation failed at index ${index}:`, validation.errors);
        }
        expect(validation.errors).toEqual([]);

        // 詳細驗證
        const { open, high, low, close, volume } = validation.data;
        expect(high).toBeGreaterThanOrEqual(low);
        expect(high).toBeGreaterThanOrEqual(open);
        expect(high).toBeGreaterThanOrEqual(close);
        expect(low).toBeLessThanOrEqual(open);
        expect(low).toBeLessThanOrEqual(close);
        expect(open).toBeGreaterThan(0);
        expect(high).toBeGreaterThan(0);
        expect(low).toBeGreaterThan(0);
        expect(close).toBeGreaterThan(0);
        expect(volume).toBeGreaterThanOrEqual(0);
      });
    });
  });

  /**
   * 測試案例 3: 時間序列完整性驗證
   *
   * 測試步驟:
   * 1. 呼叫 OHLC API 取得數據
   * 2. 驗證時間序列完整性
   * 3. 檢查 timestamps 無重複
   * 4. 檢查 timestamps 嚴格遞增
   * 5. 檢查時間間隔符合 resolution
   *
   * 預期結果:
   * - validation.isValid = true
   * - validation.errors 為空陣列
   * - timestamps 無重複（Set size = 陣列 length）
   * - 每個 timestamp > 前一個 timestamp
   * - 時間間隔符合指定的 resolution
   */
  describe('Test Case 3: Time Series Integrity Validation', () => {
    test('should have strictly increasing timestamps and reasonable intervals', async () => {
      // Arrange
      const response = await apiClient.getDefaultOHLC();
      const ohlcData = response.data.data;
      const resolution = '1h';

      // Act
      const validation = apiClient.validateTimeSeriesIntegrity(ohlcData, resolution);

      // Assert
      expect(validation.isValid).toBe(true);
      if (!validation.isValid) {
        console.error('Time series validation errors:', validation.errors);
      }
      expect(validation.errors).toEqual([]);

      // 額外驗證：檢查沒有重複的 timestamp
      const timestamps = ohlcData.map((item) => item.timestamp);
      const uniqueTimestamps = new Set(timestamps);
      expect(uniqueTimestamps.size).toBe(timestamps.length);

      // 驗證 timestamps 是遞增的
      for (let i = 1; i < timestamps.length; i++) {
        expect(timestamps[i]).toBeGreaterThan(timestamps[i - 1]);
      }
    });
  });

  /**
   * 測試案例 4: 必填參數驗證（參數化測試）
   *
   * 測試步驟:
   * 1. 使用 test.each 測試缺少不同參數的情況
   * 2. 驗證回應狀態碼 >= 400
   * 3. 驗證錯誤訊息包含缺少的參數名稱
   *
   * 預期結果:
   * - 缺少任何必填參數: status >= 400, error 包含參數名稱
   */
  describe('Test Case 4: Required Parameters Validation', () => {
    // ✅ 參數化測試：測試缺少不同必填參數
    test.each([
      {
        missingParam: 'from',
        params: { resolution: '1h', to: 1731628800 },
        shouldContainError: 'from',
      },
      {
        missingParam: 'to',
        params: { resolution: '1h', from: 1730419200 },
        shouldContainError: 'to',
      },
      {
        missingParam: 'resolution',
        params: { from: 1730419200, to: 1731628800 },
        shouldContainError: null, // resolution 錯誤訊息可能不同
      },
    ])(
      'should return error when missing "$missingParam"',
      async ({ params, shouldContainError }) => {
        // Arrange
        const pair = config.apis.ohlc.tradingPairs.default;

        // Act
        const response = await apiClient.getOHLC(pair, params);

        // Assert
        expect(response.status).toBeGreaterThanOrEqual(400);
        expect(response.data).toHaveProperty('error');

        if (shouldContainError) {
          expect(response.data.error).toContain(shouldContainError);
        }
      }
    );
  });

  /**
   * 測試案例 5: 數據類型符合規範驗證（參數化測試）
   *
   * 測試步驟:
   * 1. 呼叫 OHLC API 取得數據
   * 2. 使用參數化測試驗證每個欄位的數據類型
   * 3. 使用參數化測試驗證價格欄位可轉為有效數字
   *
   * 預期結果:
   * - 每個欄位的類型符合 responseSchema 定義
   * - 價格欄位可轉為有效數字且 > 0
   */
  describe('Test Case 5: Data Type Validation', () => {
    let sampleData;

    beforeAll(async () => {
      const response = await apiClient.getDefaultOHLC();
      sampleData = response.data.data[0];
    });

    // ✅ 參數化測試：驗證每個欄位的數據類型
    const schema = config.apis.ohlc.responseSchema;
    test.each(
      Object.entries(schema.dataTypes).map(([field, expectedType]) => ({
        field,
        expectedType,
      }))
    )('field "$field" should be type $expectedType', ({ field, expectedType }) => {
      expect(typeof sampleData[field]).toBe(expectedType);

      // 額外驗證 timestamp
      if (field === 'timestamp') {
        expect(Number.isInteger(sampleData[field])).toBe(true);
        expect(sampleData[field]).toBeGreaterThan(0);
      }
    });

    // ✅ 參數化測試：驗證價格欄位可轉為有效數字
    test.each(schema.priceFields)(
      '%s should be convertible to valid number',
      (field) => {
        const value = parseFloat(sampleData[field]);
        expect(value).not.toBeNaN();
        // volume 可以是 0，但 open/high/low/close 必須 > 0
        if (field === 'volume') {
          expect(value).toBeGreaterThanOrEqual(0);
        } else {
          expect(value).toBeGreaterThan(0);
        }
      }
    );
  });

  /**
   * 測試案例 6: 不同 resolution 的數據一致性驗證
   *
   * 測試步驟:
   * 1. 呼叫 API 取得 1h 的 OHLC 數據
   * 2. 呼叫 API 取得 1d 的 OHLC 數據（同時間範圍）
   * 3. 驗證 1d 的 open 約等於第一個 1h 的 open（允許 1% 誤差）
   * 4. 驗證 1d 的 high >= 所有 1h 的 high
   * 5. 驗證 1d 的 low <= 所有 1h 的 low
   *
   * 預期結果:
   * - 兩個 API 呼叫皆返回 200
   * - 1h 和 1d 數據長度 > 0
   * - |1d.open - 1h[0].open| < 1d.open * 0.01
   * - 1d.high >= 所有 1h.high * 0.99
   * - 1d.low <= 所有 1h.low * 1.01
   */
  describe('Test Case 6: Cross-Resolution Data Consistency', () => {
    test('should maintain consistency between different resolutions (1h vs 1d)', async () => {
      // Arrange
      const pair = config.apis.ohlc.tradingPairs.default;
      // ✅ 測試特定數據直接寫在測試中，更清楚
      const timeRange = {
        from: 1730419200, // 2024-11-01 00:00:00
        to: 1730505600, // 2024-11-02 00:00:00 (24小時)
      };
      const params1h = {
        resolution: '1h',
        ...timeRange,
      };
      const params1d = {
        resolution: '1d',
        ...timeRange,
      };

      // Act
      const response1h = await apiClient.getOHLC(pair, params1h);
      const response1d = await apiClient.getOHLC(pair, params1d);

      // Assert
      expect(response1h.status).toBe(200);
      expect(response1d.status).toBe(200);

      const data1h = response1h.data.data;
      const data1d = response1d.data.data;

      // 1 天應該包含約 24 個 1 小時的 K 線
      expect(data1h.length).toBeGreaterThan(0);
      expect(data1d.length).toBeGreaterThan(0);

      if (data1d.length > 0 && data1h.length > 0) {
        // 驗證 1d 的 open 應該等於第一個 1h 的 open
        const firstHourOpen = parseFloat(data1h[0].open);
        const dayOpen = parseFloat(data1d[0].open);

        // 允許一些誤差（可能因為數據對齊問題）
        const tolerance = dayOpen * 0.01; // 1% 容差
        expect(Math.abs(dayOpen - firstHourOpen)).toBeLessThan(tolerance);

        // 驗證 1d 的 high 應該 >= 所有 1h 的 high
        const dayHigh = parseFloat(data1d[0].high);
        data1h.forEach((hour) => {
          expect(dayHigh).toBeGreaterThanOrEqual(parseFloat(hour.high) * 0.99);
        });

        // 驗證 1d 的 low 應該 <= 所有 1h 的 low
        const dayLow = parseFloat(data1d[0].low);
        data1h.forEach((hour) => {
          expect(dayLow).toBeLessThanOrEqual(parseFloat(hour.low) * 1.01);
        });
      }
    });
  });

  /**
   * 測試案例 7: 無效輸入錯誤處理驗證（參數化測試）
   *
   * 測試步驟:
   * 1. 使用 test.each 測試所有無效的交易對和 resolution
   * 2. 驗證回應狀態碼 >= 400
   * 3. 驗證錯誤訊息包含相關錯誤資訊
   *
   * 預期結果:
   * - status >= 400
   * - 回應包含 error 欄位
   * - error 訊息匹配 /unsupported|invalid|not found/i
   */
  describe('Test Case 7: Invalid Input Error Handling', () => {
    const validParams = {
      resolution: '1h',
      from: 1730419200,
      to: 1731628800,
    };

    // ✅ 參數化測試：測試所有無效的交易對
    test.each(config.apis.ohlc.invalidData.pairs)(
      'should return error for invalid trading pair: %s',
      async (invalidPair) => {
        // Act
        const response = await apiClient.getOHLC(invalidPair, validParams);

        // Assert
        expect(response.status).toBeGreaterThanOrEqual(400);
        // API 可能回傳 error 或 message 欄位
        const errorMessage = response.data.error || response.data.message || '';
        expect(errorMessage).toMatch(/unsupported|invalid|not found/i);
      }
    );

    // ✅ 參數化測試：測試所有無效的 resolution
    test.each(config.apis.ohlc.invalidData.resolutions)(
      'should return error for invalid resolution: %s',
      async (invalidResolution) => {
        // Arrange
        const pair = config.apis.ohlc.tradingPairs.default;
        const params = {
          resolution: invalidResolution,
          from: 1730419200,
          to: 1731628800,
        };

        // Act
        const response = await apiClient.getOHLC(pair, params);

        // Assert
        expect(response.status).toBeGreaterThanOrEqual(400);
        expect(response.data).toHaveProperty('error');
      }
    );
  });

});
