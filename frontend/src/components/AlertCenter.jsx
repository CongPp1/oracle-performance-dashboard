import { AlertTriangle, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function AlertCenter({ alerts, onClose }) {
  return (
    <AnimatePresence>
      {alerts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          transition={{ duration: 0.3 }}
          className="fixed bottom-6 right-6 w-80 bg-white shadow-2xl rounded-xl border border-red-400 overflow-hidden z-50"
        >
          <div className="bg-red-500 text-white px-4 py-2 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 animate-pulse" />
              <span className="font-semibold">Active Alerts</span>
            </div>
            <button onClick={onClose}>
              <X className="w-5 h-5 text-white hover:text-gray-200" />
            </button>
          </div>

          <div className="p-3 max-h-64 overflow-y-auto space-y-2">
            {alerts.map((a, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-red-50 border border-red-300 rounded-lg p-2 text-sm"
              >
                <div className="font-semibold text-red-700">{a.title}</div>
                <div className="text-gray-600">{a.message}</div>
                <div className="text-xs text-gray-400 mt-1">
                  {new Date(a.time).toLocaleTimeString()}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
