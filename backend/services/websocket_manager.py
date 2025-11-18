from fastapi import WebSocket
import json
from typing import List

class WebSocketManager:
    """
    Quản lý danh sách client WebSocket đang kết nối
    - Dùng broadcast_json(data) để gửi dữ liệu realtime tới tất cả client.
    """
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    # --------------------------------------------
    # Kết nối / Ngắt kết nối
    # --------------------------------------------
    async def connect(self, websocket: WebSocket):
        """Khi frontend mở websocket, thêm vào danh sách"""
        await websocket.accept()
        self.active_connections.append(websocket)
        print(f"✅ Client connected ({len(self.active_connections)} active)")

    async def disconnect(self, websocket: WebSocket):
        """Khi frontend ngắt kết nối, xoá khỏi danh sách"""
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
            print(f"❌ Client disconnected ({len(self.active_connections)} active)")

    # --------------------------------------------
    # Gửi dữ liệu tới client
    # --------------------------------------------
    async def send_json(self, websocket: WebSocket, data: dict):
        """Gửi dữ liệu tới một client"""
        try:
            await websocket.send_text(json.dumps(data))
        except Exception as e:
            print(f"⚠️ Error sending data to client: {e}")

    async def broadcast_json(self, data: dict):
        """Gửi dữ liệu tới tất cả client đang online"""
        disconnected = []
        for ws in self.active_connections:
            try:
                await ws.send_text(json.dumps(data))
            except Exception:
                disconnected.append(ws)
        for ws in disconnected:
            await self.disconnect(ws)

        print(f"📡 Broadcasted metrics to {len(self.active_connections)} client(s)")

# ✅ Singleton instance dùng chung cho toàn app
manager = WebSocketManager()
