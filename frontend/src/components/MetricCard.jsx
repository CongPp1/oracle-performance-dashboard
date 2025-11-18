import React from "react";
import { motion } from "framer-motion";
import { AlertTriangle } from "lucide-react"; // ⚠️ icon cảnh báo

export default function MetricCard({ label, value }) {
  const threshold = label.includes("CPU") ? 85 : null;
  const isAlert = threshold && value > threshold;

  return (
    <motion.div
      animate={{
        backgroundColor: isAlert
          ? ["#fee2e2", "#fecaca", "#fee2e2"] // nhấp nháy đỏ nhạt
          : "#ffffff",
      }}
      transition={{
        duration: isAlert ? 1 : 0,
        repeat: isAlert ? Infinity : 0,
        ease: "easeInOut",
      }}
      className={`rounded-2xl p-4 shadow-sm border text-center transition-colors ${
        isAlert ? "border-red-400" : "border-gray-200"
      }`}
    >
      <div className="flex items-center justify-center gap-1 mb-1">
        <span className="text-gray-600 text-sm font-medium">{label}</span>
        {isAlert && (
          <AlertTriangle className="text-red-500 w-4 h-4 animate-pulse" />
        )}
      </div>

      <div
        className={`text-2xl font-bold ${
          isAlert ? "text-red-600" : "text-blue-700"
        }`}
      >
        {value !== undefined && value !== null ? value.toFixed(2) : "--"}
      </div>
    </motion.div>
  );
}
