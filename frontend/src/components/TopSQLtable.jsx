import { motion } from "framer-motion";

export default function TopSQLTable({ sqlList = [], onSelectSql }) {
  return (
    <div className="bg-gray-50 rounded-2xl p-4 shadow-sm border border-gray-200">
      <h2 className="text-lg font-semibold text-blue-700 mb-3">
        Top SQL by Elapsed Time
      </h2>
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="bg-blue-50 text-gray-700">
            <th className="text-left p-2">SQL ID</th>
            <th className="text-right p-2">Elapsed (s)</th>
            <th className="text-right p-2">Executions</th>
          </tr>
        </thead>
        <tbody>
          {sqlList.length === 0 ? (
            <tr>
              <td
                colSpan="3"
                className="text-center text-gray-400 py-3 bg-white rounded-b-2xl"
              >
                No data
              </td>
            </tr>
          ) : (
            sqlList.map((s, i) => (
              <motion.tr
                key={s.sql_id}
                initial={{ backgroundColor: "#fff3cd" }}
                animate={{ backgroundColor: i % 2 === 0 ? "#ffffff" : "#f3f4f6" }}
                transition={{ duration: 1 }}
                className="hover:bg-blue-50 transition-colors cursor-pointer" // 🟢 thêm pointer
                onClick={() => onSelectSql && onSelectSql(s.sql_id)} // 🟢 thêm
              >
                <td className="p-2 font-mono text-blue-700">{s.sql_id}</td>
                <td className="p-2 text-right text-gray-800 font-medium">
                  {s.elapsed_s.toFixed(2)}
                </td>
                <td className="p-2 text-right text-gray-800">{s.executions}</td>
              </motion.tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
