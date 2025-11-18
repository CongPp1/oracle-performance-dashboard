import asyncio
import websockets

async def test():
    uri = "ws://127.0.0.1:8000/api/v1/monitoring/ws"
    headers = [("Origin", "http://localhost:5173")]  # 👈 sử dụng list tuple

    async with websockets.connect(uri, additional_headers=headers) as websocket:
        print("✅ Connected to WebSocket server!")
        while True:
            msg = await websocket.recv()
            print("📥 Received:", msg)

asyncio.run(test())
