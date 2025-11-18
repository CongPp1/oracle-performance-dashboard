from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query
from services.websocket_manager import manager
from core.config import Config
from collectors.oracle_collector import OracleCollector
from fastapi.encoders import jsonable_encoder
from services.session_service import fetch_long_active_sessions

router = APIRouter()
config = Config.from_env()

# Tạo collector dùng chung
oracle_collector = OracleCollector(
    dsn=config.oracle_dns,
    user=config.oracle_user,
    password=config.oracle_password,
    mode=config.get_oracle_mode()
)


# ==========================
# 🔹 WebSocket
# ==========================
@router.websocket("/monitoring/ws")
async def websocket_endpoint(websocket: WebSocket):
    """Kênh WebSocket để gửi realtime metrics tới frontend"""
    await manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()  # chờ tin nhắn (nếu có)
    except WebSocketDisconnect:
        await manager.disconnect(websocket)


# ==========================
# 🔹 REST Polling (optional)
# ==========================
@router.get("/monitoring/metrics")
async def get_metrics():
    """REST API để frontend polling"""
    return {"status": "ok", "msg": "Metrics will be streamed via WebSocket"}


# ==========================
# 🔹 SQL Detail API
# ==========================
@router.get("/sql/{sql_id}")
def get_sql_detail(sql_id: str):
    """
    API: Trả về chi tiết SQL + Execution Plan
    """
    print(f"🔍 API called for SQL_ID={sql_id}")
    data = oracle_collector.get_sql_detail(sql_id)
    print(f"🟢 Collector returned keys: {list(data.keys()) if data else 'None'}")
    return jsonable_encoder(data)

# ==========================
# 🔹 Active sessions
# ==========================
@router.get("/sessions/long-active")
def get_long_active_sessions():
    """
    Biểu đồ Long Active Session Count (nhóm theo machine).
    """
    data = fetch_long_active_sessions()
    return {"count": len(data), "rows": data}