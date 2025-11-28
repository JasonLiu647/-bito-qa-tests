"""
LimitationsAndFeesAPI Library for Robot Framework
提供 BitoPro Limitations and Fees API 調用功能
"""
import requests
import json
import yaml
import os


class LimitationsAndFeesAPI:
    """BitoPro Limitations and Fees API 封裝類別"""

    ROBOT_LIBRARY_SCOPE = 'GLOBAL'

    def __init__(self):
        # 從 config.yaml 讀取配置
        config_path = os.path.join(os.path.dirname(__file__), '..', 'config', 'config.yaml')
        with open(config_path, 'r', encoding='utf-8') as f:
            config = yaml.safe_load(f)

        self.base_url = config['api']['base_url']  # 從 config 讀取
        self.timeout = config['api']['timeout']    # 從 config 讀取
        self.limitations_fees_data = None

    def fetch_limitations_and_fees(self):
        """
        調用 BitoPro API 取得限制與費用資料
        回傳: API response data
        """
        url = f"{self.base_url}/provisioning/limitations-and-fees"
        try:
            response = requests.get(url, timeout=self.timeout)  # 使用 config 的 timeout
            response.raise_for_status()
            self.limitations_fees_data = response.json()
            return self.limitations_fees_data
        except requests.exceptions.RequestException as e:
            raise Exception(f"API 調用失敗: {str(e)}")

    def _format_number_with_comma(self, number_str):
        """
        將數字字串格式化為千分位格式
        例如: "3000000" -> "3,000,000"
        """
        try:
            number = int(number_str)
            return f"{number:,}"
        except (ValueError, TypeError):
            return number_str

    def _convert_symbol_to_unicode(self, symbol):
        """
        將 API 符號轉換為網頁顯示的 Unicode 符號
        例如: ">=" -> "≥", "<=" -> "≤"
        """
        symbol_map = {
            '>=': '≥',
            '<=': '≤',
            '<': '<',
            '>': '>'
        }
        return symbol_map.get(symbol, symbol)

    def _get_rate_info(self, rank):
        """
        內部方法：取得指定 VIP 等級的完整費率資料
        避免在每個公開方法中重複遍歷邏輯

        參數:
            rank: VIP 等級 (0-6)
        回傳:
            該等級的完整 rate_info 字典
        """
        if self.limitations_fees_data is None:
            self.fetch_limitations_and_fees()

        rank = int(rank)
        trading_fee_rates = self.limitations_fees_data.get('tradingFeeRate', [])

        for rate_info in trading_fee_rates:
            if rate_info.get('rank') == rank:
                return rate_info

        raise Exception(f"找不到 VIP{rank} 的資料")

    def get_vip_trading_volume(self, rank):
        """
        取得指定 VIP 等級的前 30 天交易量，格式化為網頁顯示格式
        例如: "< 3,000,000 TWD"

        參數:
            rank: VIP 等級 (0-6)
        回傳:
            格式化的前 30 天交易量字串
        """
        rate_info = self._get_rate_info(rank)
        symbol = rate_info.get('twdVolumeSymbol', '')
        unicode_symbol = self._convert_symbol_to_unicode(symbol)
        volume = rate_info.get('twdVolume', '')
        formatted_volume = self._format_number_with_comma(volume)
        return f"{unicode_symbol} {formatted_volume} TWD"

    def get_vip_bito_amount(self, rank):
        """
        取得指定 VIP 等級的前 1 天 BITO 持倉量，格式化為網頁顯示格式
        例如: "< 3,000 BITO"

        參數:
            rank: VIP 等級 (0-6)
        回傳:
            格式化的前 1 天 BITO 持倉量字串
        """
        rate_info = self._get_rate_info(rank)
        symbol = rate_info.get('bitoAmountSymbol', '')
        unicode_symbol = self._convert_symbol_to_unicode(symbol)
        amount = rate_info.get('bitoAmount', '')
        formatted_amount = self._format_number_with_comma(amount)
        return f"{unicode_symbol} {formatted_amount} BITO"

    def get_all_vip_levels_count(self):
        """
        取得所有 VIP 等級數量

        回傳:
            VIP 等級總數
        """
        if self.limitations_fees_data is None:
            self.fetch_limitations_and_fees()

        return len(self.limitations_fees_data.get('tradingFeeRate', []))

    def _decimal_to_percentage(self, decimal_str):
        """
        將小數轉換為百分比字串
        例如: "0.001" -> "0.1%"

        參數:
            decimal_str: 小數字串
        回傳:
            百分比字串
        """
        try:
            decimal_value = float(decimal_str)
            percentage = decimal_value * 100
            # 使用 :g 格式自動移除尾隨的 0
            return f"{percentage:g}%"
        except (ValueError, TypeError):
            return decimal_str

    def get_vip_maker_taker_fee(self, rank):
        """
        取得指定 VIP 等級的 Maker/Taker 手續費，格式化為網頁顯示格式
        例如: "0.1% / 0.2%"

        參數:
            rank: VIP 等級 (0-6)
        回傳:
            格式化的 Maker/Taker 手續費字串
        """
        rate_info = self._get_rate_info(rank)
        maker_fee = rate_info.get('makerFee', '')
        taker_fee = rate_info.get('takerFee', '')
        maker_pct = self._decimal_to_percentage(maker_fee)
        taker_pct = self._decimal_to_percentage(taker_fee)
        return f"{maker_pct} / {taker_pct}"

    def get_vip_maker_taker_bito_fee(self, rank):
        """
        取得指定 VIP 等級的 Maker/Taker 手續費（BITO 折抵 20%），格式化為網頁顯示格式
        例如: "0.08% / 0.16%"

        參數:
            rank: VIP 等級 (0-6)
        回傳:
            格式化的 Maker/Taker BITO 手續費字串
        """
        rate_info = self._get_rate_info(rank)
        maker_bito_fee = rate_info.get('makerBitoFee', '')
        taker_bito_fee = rate_info.get('takerBitoFee', '')
        maker_pct = self._decimal_to_percentage(maker_bito_fee)
        taker_pct = self._decimal_to_percentage(taker_bito_fee)
        return f"{maker_pct} / {taker_pct}"

    def get_vip_grid_bot_fee(self, rank):
        """
        取得指定 VIP 等級的網格 Maker/Taker 手續費，格式化為網頁顯示格式
        例如: "0.05% / 0.05%"

        參數:
            rank: VIP 等級 (0-6)
        回傳:
            格式化的網格 Maker/Taker 手續費字串
        """
        rate_info = self._get_rate_info(rank)
        grid_maker_fee = rate_info.get('gridBotMakerFee', '')
        grid_taker_fee = rate_info.get('gridBotTakerFee', '')
        maker_pct = self._decimal_to_percentage(grid_maker_fee)
        taker_pct = self._decimal_to_percentage(grid_taker_fee)
        return f"{maker_pct} / {taker_pct}"

    def get_vip_rank_label(self, rank):
        """
        取得指定 VIP 等級的標籤，格式化為網頁顯示格式
        例如: "VIP 0", "VIP 1"...

        參數:
            rank: VIP 等級 (0-6)
        回傳:
            格式化的 VIP 等級標籤字串
        """
        rate_info = self._get_rate_info(rank)
        return f"VIP {int(rank)}"

    def get_vip_rank_condition(self, rank):
        """
        取得指定 VIP 等級的條件關係（rankCondition），格式化為網頁顯示格式
        例如: "或", "及"

        參數:
            rank: VIP 等級 (0-6)
        回傳:
            格式化的條件關係字串（中文）
        """
        rate_info = self._get_rate_info(rank)
        condition = rate_info.get('rankCondition', '')
        # 將英文轉換為中文
        condition_map = {
            'or': '或',
            'and': '及'
        }
        return condition_map.get(condition, condition)
