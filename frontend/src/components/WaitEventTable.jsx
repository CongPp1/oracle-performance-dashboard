import React from "react";
import { motion } from "framer-motion";

export default function WaitEventTable({ events = [] }) {
  return (
    <div className="bg-gray-50 rounded-2xl p-4 shadow-sm border border-gray-200">
      <h2 className="text-lg font-semibold text-blue-700 mb-3">
        Wait Events (Top 3)
      </h2>
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="bg-blue-50 text-gray-700">
            <th className="text-left p-2">Event</th>
            <th className="text-right p-2">Time Waited (s)</th>
          </tr>
        </thead>
        <tbody>
          {events.length === 0 ? (
            <tr>
              <td
                colSpan="2"
                className="text-center text-gray-400 py-3 bg-white rounded-b-2xl"
              >
                No data
              </td>
            </tr>
          ) : (
            events.map((e, i) => (
              <motion.tr
                key={e.event}
                initial={{ backgroundColor: "#fff3cd" }} // vàng nhạt khi mới cập nhật
                animate={{ backgroundColor: i % 2 === 0 ? "#ffffff" : "#f3f4f6" }}
                transition={{ duration: 1 }}
                className="hover:bg-blue-50 transition-colors"
              >
                <td className="p-2 text-gray-700">{e.event}</td>
                <td className="p-2 text-right text-gray-800 font-medium">
                  {e.time_waited.toFixed(2)}
                </td>
              </motion.tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
