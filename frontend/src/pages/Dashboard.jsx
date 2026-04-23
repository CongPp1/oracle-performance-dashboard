import MetricCard from "../components/MetricCard";
import MiniChart from "../components/MiniChart";
import WaitEventTable from "../components/WaitEventTable";
import TopSQLTable from "../components/TopSQLtable";
import SQLDetailModal from "../components/SQLDetailModal";
import LongActiveSessionChart from "../components/LongActiveSessionChart";

import BlockingTree from "../components/BlockingTree";           // 🔥 NEW
import useBlockingSession from "../hooks/useBlockingSession";     // 🔥 NEW

import useWebSocketMetric from "../hooks/useWebSocketMetric";
import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function Dashboard() {
  const { metrics, history } = useWebSocketMetric();

  const [selectedSqlId, setSelectedSqlId] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [longActiveData, setLongActiveData] = useState([]);

  const blockingData = useBlockingSession(); // 

  // =========================
  // Timestamp chuẩn
  // =========================
  const sharedTimestamps = useMemo(
    () =>
      history.map((h) => {
        try {
          const d = new Date(h.timestamp);
          if (isNaN(d.getTime())) return "N/A";
          return d.toLocaleTimeString("en-US", {
            hour12: false,
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          });
        } catch {
          return "N/A";
        }
      }),
    [history]
  );

  // =========================
  // Alerts
  // =========================
  useEffect(() => {
    if (!metrics) return;

    const newAlerts = [];

    if (metrics.cpu_db > 85) {
      newAlerts.push({
        type: "danger",
        msg: `DB CPU quá cao (${metrics.cpu_db.toFixed(1)}%)`,
      });
    }

    if (metrics.cpu_host > 90) {
      newAlerts.push({
        type: "warning",
        msg: `Host CPU cao (${metrics.cpu_host.toFixed(1)}%)`,
      });
    }

    if (metrics.active_sessions > 50) {
      newAlerts.push({
        type: "info",
        msg: `Active Sessions cao (${metrics.active_sessions})`,
      });
    }

    setAlerts(newAlerts);
  }, [metrics]);

  // =========================
  // Highlight card
  // =========================
  const getAlertColor = (label) => {
    if (label === "DB CPU (%)" && metrics.cpu_db > 85)
      return "border-red-500 animate-pulse";
    if (label === "Host CPU (%)" && metrics.cpu_host > 90)
      return "border-orange-500 animate-pulse";
    if (label === "Active Sessions" && metrics.active_sessions > 50)
      return "border-yellow-400 animate-pulse";
    return "border-transparent";
  };

  // =========================
  // Long Active API
  // =========================
  useEffect(() => {
    async function fetchLongActive() {
      try {
        const res = await fetch("http://127.0.0.1:8000/api/v1/sessions/long-active");
        const json = await res.json();
        setLongActiveData(json.rows || []);
      } catch (err) {
        console.error("❌ fetch long-active error:", err);
      }
    }

    fetchLongActive();
    const t = setInterval(fetchLongActive, 5000);
    return () => clearInterval(t);
  }, []);

  // =========================
  // UI
  // =========================
  return (
    <div className="p-6 bg-gray-100 min-h-screen relative">
      <h1 className="text-2xl font-bold text-blue-700 mb-6">
        Oracle Performance Dashboard
      </h1>

      {/* ===== Summary ===== */}
      <div className="grid grid-cols-6 gap-4 mb-6">
        <MetricCard label="DB CPU (%)" value={metrics.cpu_db} extraClass={getAlertColor("DB CPU (%)")} />
        <MetricCard label="Host CPU (%)" value={metrics.cpu_host} extraClass={getAlertColor("Host CPU (%)")} />
        <MetricCard label="Active Sessions" value={metrics.active_sessions} extraClass={getAlertColor("Active Sessions")} />
        <MetricCard label="Logical Reads/s" value={metrics.logical_reads || 0} />
        <MetricCard label="Physical Reads/s" value={metrics.physical_reads || 0} />
        <MetricCard label="Wait Events" value={metrics.wait_events ? metrics.wait_events.length : 0} />
      </div>

      {/* ===== Trends ===== */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <MiniChart title="DB CPU (%)" field="cpu_db" data={history} sharedTimestamps={sharedTimestamps} />
        <MiniChart title="Host CPU (%)" field="cpu_host" data={history} sharedTimestamps={sharedTimestamps} />
        <MiniChart title="Active Sessions" field="active_sessions" data={history} sharedTimestamps={sharedTimestamps} />
        <MiniChart title="Logical Reads/s" field="logical_reads" data={history} sharedTimestamps={sharedTimestamps} />
        <MiniChart title="Physical Reads/s" field="physical_reads" data={history} sharedTimestamps={sharedTimestamps} />
        <MiniChart
          title="Wait Events"
          field="wait_events_count"
          data={history.map((h) => ({
            ...h,
            wait_events_count: h.wait_events ? h.wait_events.length : 0,
          }))}
          sharedTimestamps={sharedTimestamps}
        />
      </div>

      {/* ===== Charts Section ===== */}
      <div className="grid grid-cols-2 gap-6 mb-8">
        <LongActiveSessionChart data={longActiveData} />

        <BlockingTree
          data={blockingData}
          onSelectSql={(id) => setSelectedSqlId(id)}
        />
      </div>

      {/* ===== Tables ===== */}
      <div className="grid grid-cols-2 gap-6">
        <WaitEventTable events={metrics.wait_events || []} />

        <TopSQLTable
          sqlList={metrics.top_sql || []}
          onSelectSql={(id) => setSelectedSqlId(id)}
        />
      </div>

      {/* ===== SQL Modal ===== */}
      {selectedSqlId && (
        <SQLDetailModal
          sqlId={selectedSqlId}
          onClose={() => setSelectedSqlId(null)}
        />
      )}

      {/* ===== Alerts ===== */}
      <div className="fixed bottom-4 right-4 z-50 space-y-2">
        <AnimatePresence>
          {alerts.map((a, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3 }}
              className={`px-4 py-2 rounded-lg shadow text-white font-medium ${
                a.type === "danger"
                  ? "bg-red-600"
                  : a.type === "warning"
                  ? "bg-orange-500"
                  : "bg-yellow-500"
              }`}
            >
              ⚠️ {a.msg}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}