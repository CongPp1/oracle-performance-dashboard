import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export default function LongActiveSessionChart({ data = [] }) {
  const colors = {
    lt3: "#60a5fa",   // xanh dương
    lt10: "#22c55e",  // xanh lá
    lt15: "#f59e0b",  // cam
    gte15: "#ef4444", // đỏ
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm p-4 border border-gray-200">
      <h2 className="text-lg font-semibold text-gray-700 mb-2">
        Long Active Session Count (by Machine)
      </h2>

      {data.length === 0 ? (
        <p className="text-gray-400 text-center py-6">No data available</p>
      ) : (
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 5 }}>
            <XAxis dataKey="machine" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Legend />
            <Bar dataKey="lt3" stackId="a" fill={colors.lt3} name="< 3s" />
            <Bar dataKey="lt10" stackId="a" fill={colors.lt10} name="< 10s" />
            <Bar dataKey="lt15" stackId="a" fill={colors.lt15} name="< 15s" />
            <Bar dataKey="gte15" stackId="a" fill={colors.gte15} name=">= 15s" />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
