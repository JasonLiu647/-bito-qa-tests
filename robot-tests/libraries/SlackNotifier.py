"""
SlackNotifier Library for Robot Framework
發送測試結果通知到 Slack
"""
import os
import yaml
import requests
from datetime import datetime


class SlackNotifier:
    """Slack 測試結果通知器"""

    ROBOT_LIBRARY_SCOPE = 'GLOBAL'

    def __init__(self):
        # 從 config.yaml 讀取配置
        config_path = os.path.join(os.path.dirname(__file__), '..', 'config', 'config.yaml')
        with open(config_path, 'r', encoding='utf-8') as f:
            config = yaml.safe_load(f)

        self.config = config.get('slack', {})
        self.enabled = self.config.get('enabled', False)
        self.webhook_url = self.config.get('webhook_url', '')

        self.pass_count = 0  # Pass 數量
        self.fail_count = 0  # Fail 數量
        self.start_time = datetime.now()  # 執行開始時間

    def add_test_result(self, test_case, vip_level, field_name, api_value, web_value, status):
        """
        記錄單筆測試結果（統計 Pass/Fail 數量）

        參數:
            test_case: 測試案例名稱
            vip_level: VIP 等級
            field_name: 欄位名稱（如：前 30 天交易量）
            api_value: API 值
            web_value: 網頁值
            status: 測試狀態（PASS/FAIL）
        """
        if status == 'PASS':
            self.pass_count += 1
        else:
            self.fail_count += 1

    def send_slack_notification(self):
        """
        發送測試執行完畢通知到 Slack
        """
        if not self.enabled:
            print("ℹ️  Slack 通知已停用")
            return

        if not self.webhook_url:
            print("⚠️  警告：未設定 Slack Webhook URL，跳過通知")
            return

        try:
            # 準備訊息（格式：YYYY/MM/DD 測試執行完畢）
            execution_date = self.start_time.strftime('%Y/%m/%d')
            message_text = f"{execution_date} 測試執行完畢"

            # 建立 Slack 訊息
            message = {
                "text": message_text
            }

            # 發送到 Slack
            response = requests.post(
                self.webhook_url,
                json=message,
                headers={'Content-Type': 'application/json'},
                timeout=10
            )

            if response.status_code == 200:
                print(f"✅ 成功發送測試通知到 Slack: {message_text}")
            else:
                print(f"⚠️  Slack 通知發送失敗: HTTP {response.status_code}")

            # 重置計數器
            self.pass_count = 0
            self.fail_count = 0

        except requests.exceptions.RequestException as e:
            print(f"❌ 發送 Slack 通知失敗: {str(e)}")
        except Exception as e:
            print(f"❌ Slack 通知錯誤: {str(e)}")

    def get_test_results_count(self):
        """取得當前記錄的測試結果數量"""
        return self.pass_count + self.fail_count
