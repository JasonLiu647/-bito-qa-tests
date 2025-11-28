/**
 * 通用 API Client 基類
 * 所有 API Client 都繼承這個基類，共享基本的 HTTP 請求功能
 */

const axios = require('axios');
const config = require('../config');

class BaseApiClient {
  constructor() {
    this.client = axios.create({
      baseURL: config.base.api.baseURL,
      timeout: config.base.api.timeout,
      validateStatus: () => true, // 不自動拋錯，讓測試自行驗證狀態碼
    });

    // 添加請求攔截器（Request Interceptor）
    this.client.interceptors.request.use(
      (requestConfig) => {
        // 構建完整的 URL
        const fullUrl = `${requestConfig.baseURL}${requestConfig.url}`;
        const params = requestConfig.params;
        const queryString = params
          ? '?' + new URLSearchParams(params).toString()
          : '';

        // 輸出完整的 API 請求資訊
        console.log('\n=== API Request ===');
        console.log(`Method: ${requestConfig.method.toUpperCase()}`);
        console.log(`Full URL: ${fullUrl}${queryString}`);
        if (params && Object.keys(params).length > 0) {
          console.log('Params:', JSON.stringify(params, null, 2));
        }
        console.log('==================\n');

        return requestConfig;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // 添加回應攔截器（Response Interceptor）
    this.client.interceptors.response.use(
      (response) => {
        // 輸出回應資訊
        console.log('=== API Response ===');
        console.log(`Status: ${response.status}`);
        console.log(`Data Length: ${JSON.stringify(response.data).length} characters`);
        console.log('====================\n');

        return response;
      },
      (error) => {
        return Promise.reject(error);
      }
    );
  }

  /**
   * 通用 GET 請求
   * @param {string} endpoint - API 端點
   * @param {Object} params - 查詢參數
   * @returns {Promise<Object>} - 回應物件 { status, data }
   */
  async get(endpoint, params = {}) {
    try {
      const response = await this.client.get(endpoint, { params });
      return {
        status: response.status,
        data: response.data,
      };
    } catch (error) {
      // 處理網路錯誤或其他異常
      return {
        status: error.response?.status || 500,
        data: { error: error.message },
      };
    }
  }

  /**
   * 通用 POST 請求
   * @param {string} endpoint - API 端點
   * @param {Object} data - 請求 body
   * @returns {Promise<Object>} - 回應物件 { status, data }
   */
  async post(endpoint, data = {}) {
    try {
      const response = await this.client.post(endpoint, data);
      return {
        status: response.status,
        data: response.data,
      };
    } catch (error) {
      return {
        status: error.response?.status || 500,
        data: { error: error.message },
      };
    }
  }

  /**
   * 通用 PUT 請求
   * @param {string} endpoint - API 端點
   * @param {Object} data - 請求 body
   * @returns {Promise<Object>} - 回應物件 { status, data }
   */
  async put(endpoint, data = {}) {
    try {
      const response = await this.client.put(endpoint, data);
      return {
        status: response.status,
        data: response.data,
      };
    } catch (error) {
      return {
        status: error.response?.status || 500,
        data: { error: error.message },
      };
    }
  }

  /**
   * 通用 DELETE 請求
   * @param {string} endpoint - API 端點
   * @returns {Promise<Object>} - 回應物件 { status, data }
   */
  async delete(endpoint) {
    try {
      const response = await this.client.delete(endpoint);
      return {
        status: response.status,
        data: response.data,
      };
    } catch (error) {
      return {
        status: error.response?.status || 500,
        data: { error: error.message },
      };
    }
  }
}

module.exports = BaseApiClient;
