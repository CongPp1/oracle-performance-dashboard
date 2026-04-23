import { motion } from "framer-motion";

export default function ConfirmModal({ open, onClose, onConfirm, title }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-xl p-6 w-[320px] shadow-lg"
      >
        <h2 className="text-lg font-semibold mb-4">{title}</h2>

        <div className="flex justify-end gap-3">
          <button
            className="px-3 py-1 rounded bg-gray-200 hover:bg-gray-300"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            className="px-3 py-1 rounded bg-red-500 text-white hover:bg-red-600"
            onClick={onConfirm}
          >
            Kill
          </button>
        </div>
      </motion.div>
    </div>
  );
}