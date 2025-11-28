"""
GoogleSheetsLogger Library for Robot Framework
將測試結果記錄到 Google Sheets
"""
import os
import yaml
from datetime import datetime
from google.oauth2 import service_account
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError


class GoogleSheetsLogger:
    """Google Sheets 測試結果記錄器"""

    ROBOT_LIBRARY_SCOPE = 'GLOBAL'

    def __init__(self):
        # 從 config.yaml 讀取配置
        config_path = os.path.join(os.path.dirname(__file__), '..', 'config', 'config.yaml')
        with open(config_path, 'r', encoding='utf-8') as f:
            config = yaml.safe_load(f)

        self.config = config.get('google_sheets', {})
        self.enabled = self.config.get('enabled', False)
        self.spreadsheet_id = self.config.get('spreadsheet_id', '')
        self.sheet_name = self.config.get('sheet_name', '測試結果')

        # Service account 檔案路徑
        service_account_file = self.config.get('service_account_file', '')
        self.service_account_path = os.path.join(
            os.path.dirname(__file__), '..', service_account_file
        )

        self.service = None
        self.pass_count = 0  # Pass 數量
        self.fail_count = 0  # Fail 數量
        self.start_time = datetime.now()  # 執行開始時間

    def _get_sheets_service(self):
        """取得 Google Sheets API service"""
        if self.service:
            return self.service

        try:
            credentials = service_account.Credentials.from_service_account_file(
                self.service_account_path,
                scopes=['https://www.googleapis.com/auth/spreadsheets']
            )
            self.service = build('sheets', 'v4', credentials=credentials)
            return self.service
        except Exception as e:
            print(f"⚠️  警告：無法連接 Google Sheets API: {str(e)}")
            return None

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

    def write_results_to_sheets(self):
        """
        將測試執行摘要寫入 Google Sheets
        """
        if not self.enabled:
            print("ℹ️  Google Sheets 記錄已停用")
            return

        if not self.spreadsheet_id:
            print("⚠️  警告：未設定 Google Sheets ID，跳過記錄")
            return

        service = self._get_sheets_service()
        if not service:
            print("❌ 無法連接到 Google Sheets，跳過記錄")
            return

        try:
            # 計算總測試數
            total_tests = self.pass_count + self.fail_count

            if total_tests == 0:
                print("ℹ️  沒有測試結果需要記錄")
                return

            # 準備資料（摘要格式）
            execution_time = self.start_time.strftime('%Y-%m-%d %H:%M:%S')
            row = [execution_time, self.pass_count, self.fail_count, total_tests]

            # 檢查是否需要加標題列
            # 讀取工作表，檢查是否為空
            try:
                result = service.spreadsheets().values().get(
                    spreadsheetId=self.spreadsheet_id,
                    range=f"{self.sheet_name}!A1:D1"
                ).execute()
                values = result.get('values', [])

                # 如果工作表為空或標題不正確，加上標題
                if not values or values[0] != ['執行時間', 'Pass 數量', 'Fail 數量', '總測試數']:
                    rows = [['執行時間', 'Pass 數量', 'Fail 數量', '總測試數'], row]
                else:
                    rows = [row]
            except:
                # 如果讀取失敗（可能工作表為空），加上標題
                rows = [['執行時間', 'Pass 數量', 'Fail 數量', '總測試數'], row]

            # 寫入 Google Sheets（追加模式）
            body = {'values': rows}

            result = service.spreadsheets().values().append(
                spreadsheetId=self.spreadsheet_id,
                range=f"{self.sheet_name}!A1",
                valueInputOption='RAW',
                insertDataOption='INSERT_ROWS',
                body=body
            ).execute()

            rows_updated = result.get('updates', {}).get('updatedRows', 0)
            print(f"✅ 成功寫入測試摘要到 Google Sheets")
            print(f"   執行時間: {execution_time}")
            print(f"   Pass: {self.pass_count}, Fail: {self.fail_count}, 總計: {total_tests}")

            # 重置計數器
            self.pass_count = 0
            self.fail_count = 0

        except HttpError as error:
            print(f"❌ Google Sheets API 錯誤: {error}")
        except Exception as e:
            print(f"❌ 寫入 Google Sheets 失敗: {str(e)}")

    def get_test_results_count(self):
        """取得當前記錄的測試結果數量"""
        return self.pass_count + self.fail_count
