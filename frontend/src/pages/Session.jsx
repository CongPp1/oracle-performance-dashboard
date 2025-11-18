import { useEffect, useState } from "react";
import LongActiveSessionChart from "../components/LongActiveSessionChart";

export default function Session() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch("http://127.0.0.1:8000/api/v1/sessions/long-active");
        const json = await res.json();
        setData(json.rows || []);
      } catch (err) {
        console.error("❌ Error fetching long active sessions:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
    const timer = setInterval(fetchData, 5000); // refresh mỗi 5s
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold text-blue-700 mb-4">
        Long Active Sessions Monitor
      </h1>

      {loading ? (
        <p className="text-gray-500">Loading data...</p>
      ) : (
        <LongActiveSessionChart data={data} />
      )}
    </div>
  );
}
