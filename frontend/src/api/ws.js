export function connectWebSocket(onMessage) {
  const ws = new WebSocket("ws://localhost:8000/api/v1/monitoring/ws");

  ws.onopen = () => console.log("✅ Connected to backend WebSocket");

  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      onMessage(data);
    } catch (err) {
      console.error("⚠️ WS parse error:", err);
    }
  };

  ws.onclose = () => console.warn("❌ WebSocket closed");
  ws.onerror = (e) => console.error("⚠️ WS error:", e);

  return ws;
}
