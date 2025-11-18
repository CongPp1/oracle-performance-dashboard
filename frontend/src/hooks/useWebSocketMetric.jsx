import { useEffect, useState } from "react";
import { connectWebSocket } from "../api/ws";

export default function useWebSocketMetric() {
  const [metrics, setMetrics] = useState({});
  const [history, setHistory] = useState([]); // mỗi item có { timestamp, cpu_db, ... }

  useEffect(() => {
    const ws = connectWebSocket((msgText) => {
      let data;
      try {
        data = typeof msgText === 'string' ? JSON.parse(msgText) : msgText;
      } catch {
        return;
      }

      // nếu server gửi alert/other messages:
      if (data.type && data.type === 'ALERT') { /* xử lý alert */ return; }

      // 1) cập nhật metrics hiện tại
      setMetrics(data);

      // 2) dùng timestamp từ server (ưu tiên) — bình thường data.timestamp là ISO string
      const ts = data.timestamp ? data.timestamp : new Date().toISOString();

      // 3) push vào history, giữ tối đa 60 points
      setHistory(prev => {
        const next = [...prev, { ...data, timestamp: ts }];
        // giữ 60 phần tử cuối
        return next.slice(-60);
      });
    });

    return () => { ws.close(); };
  }, []);

  return { metrics, history };
}
