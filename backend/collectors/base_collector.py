"""Đây là lớp trừu tượng (abstract class) – nền tảng để mọi collector (Oracle, PostgreSQL, …) kế thừa.
Nó định nghĩa chuẩn giao tiếp và cơ chế thu thập định kỳ (loop, sleep, stop)."""

from abc import ABC, abstractmethod
import time

class BaseCollector(ABC):
    def __init__(self, interval=5):
        self.interval = interval
        self._running = False
    
    # -------------------------------------------
    # Hàm abstract – bắt buộc class con override
    # -------------------------------------------
    @abstractmethod
    def collect_once(self) -> dict:
        """
        Class con (như OracleCollector) phải implement hàm này.
        Trả về dict chứa metrics, ví dụ:
        {
            "cpu_usage": 30.2,
            "active_sessions": 15,
            "timestamp": "2025-11-07T15:30:00"
        }
        """
        pass
    
    # -------------------------------------------
    # Hàm chạy collector theo chu kỳ
    # -------------------------------------------
    def start_loop(self, publish_cb):
        """
        Chạy vòng lặp liên tục:
        - Gọi collect_once()
        - Gửi dữ liệu qua callback publish_cb()
        - Lặp lại mỗi interval giây
        """
        self._running = True
        print(f"📡 Collector started (interval={self.interval}s)")
        while self._running:
            try:
                data = self.collect_once()
                if data:
                    publish_cb(data) # callback gửi dữ liệu cho MetricService
            except Exception as e:
                print(f"⚠️ Collector error: {e}")
            time.sleep(self.interval)
    
    # -------------------------------------------
    # Dừng collector
    # -------------------------------------------
    def stop(self):
        self._running = False
        print("📡 Collector stopped")