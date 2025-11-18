import asyncio
from services.websocket_manager import WebSocketManager

async def test():
    manager = WebSocketManager()
    # Gia lap ko co client, chi test broadcast log:
    await manager.broadcast_json({"msg": "From OracleConnector with love", "type": "log"})

asyncio.run(test())