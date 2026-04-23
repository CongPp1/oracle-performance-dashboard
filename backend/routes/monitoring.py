from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from services.websocket_manager import manager
from core.config import Config
from collectors.oracle_collector import OracleCollector
from fastapi.encoders import jsonable_encoder

from services.session_service import fetch_long_active_sessions, get_blocking_sessions
from db.repository import get_metrics  # 🟣 thêm

router = APIRouter()
config = Config.from_env()

# ==========================
# Collector
# ==========================
oracle_collector = OracleCollector(
    dsn=config.oracle_dns,
    user=config.oracle_user,
    password=config.oracle_password,
    mode=config.get_oracle_mode()
)

# ==========================
# WebSocket
# ==========================
@router.websocket("/monitoring/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        await manager.disconnect(websocket)


# ==========================
# REST (optional)
# ==========================
@router.get("/monitoring/metrics")
async def get_metrics():
    return {"status": "ok", "msg": "Metrics via WebSocket"}


# ==========================
# SQL Detail
# ==========================
@router.get("/sql/{sql_id}")
def get_sql_detail(sql_id: str):
    print(f"🔍 API called for SQL_ID={sql_id}")
    data = oracle_collector.get_sql_detail(sql_id)
    return jsonable_encoder(data)


# ==========================
# Long Active Sessions
# ==========================
@router.get("/sessions/long-active")
def get_long_active_sessions_api():
    data = fetch_long_active_sessions()
    return {"count": len(data), "rows": data}


# ==========================
# Blocking Session Tree
# ==========================
@router.get("/sessions/blocking")
def get_blocking_sessions_api():
    data = get_blocking_sessions()
    return {"rows": data}


# ==========================
# Metrics History (Repository)
# ==========================
@router.get("/metrics/history")
def get_metrics_history(limit: int = 50):
    data = get_metrics(limit)
    return {"rows": data}