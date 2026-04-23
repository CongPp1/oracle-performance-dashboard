import asyncio
import threading
from core.config import Config
from collectors.oracle_collector import OracleCollector
from db.repository import save_metrics   # 🟣 thêm dòng này

class MetricService:
    """
    MetricService quản lý collector (OracleCollector) và
    gửi dữ liệu realtime qua WebSocketManager.
    Đồng thời đóng vai trò OMS (lưu dữ liệu vào Repository).
    """

    def __init__(self, ws_manager):
        self.config = Config.from_env()
        self.ws_manager = ws_manager

        self.collector = OracleCollector(
            dsn=self.config.oracle_dns,
            user=self.config.oracle_user,
            password=self.config.oracle_password,
            mode=self.config.get_oracle_mode(),
            interval=self.config.collect_interval
        )

        self._stop_event = threading.Event()
        self.thread = None
        self.latest_data = None

    # -------------------------------------------------------------
    # Start background collector thread
    # -------------------------------------------------------------
    def start(self):
        if self.thread and self.thread.is_alive():
            print("MetricService is already running")
            return

        self._stop_event.clear()
        self.thread = threading.Thread(
            target=self._run_loop,
            name="MetricServiceThread",
            daemon=True
        )
        self.thread.start()

        print(" MetricService started (background thread)")

    # -------------------------------------------------------------
    # Stop collector
    # -------------------------------------------------------------
    def stop(self):
        if self.thread and self.thread.is_alive():
            self._stop_event.set()
            self.thread.join(timeout=3)
            print("MetricService stopped")

    # -------------------------------------------------------------
    # Internal loop
    # -------------------------------------------------------------
    def _run_loop(self):
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)

        async def loop_body():
            while not self._stop_event.is_set():
                try:
                    data = self.collector.collect_once()

                    if data:
                        # cache latest
                        self.latest_data = data

                        # SAVE vào Repository (DB)
                        save_metrics(data)

                        # gửi realtime
                        await self.ws_manager.broadcast_json(data)

                except Exception as e:
                    print(f"Collector error: {e}")

                await asyncio.sleep(self.collector.interval)

        loop.run_until_complete(loop_body())

    # -------------------------------------------------------------
    # Snapshot cho REST API
    # -------------------------------------------------------------
    def get_latest_metrics(self):
        return self.latest_data or {"status": "no data"}