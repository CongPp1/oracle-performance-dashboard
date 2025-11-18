import {
  LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer,
} from "recharts";

export default function LineChartCPU({ data }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="time" />
        <YAxis domain={[0, 100]} /> {/* Giới hạn cố định từ 0–100% */}
        <Tooltip />
        <Legend />
        <Line type="monotone" dataKey="cpu_db" stroke="#2563eb" name="Database CPU (%)" dot={false} />
        <Line type="monotone" dataKey="cpu_host" stroke="#16a34a" name="Host CPU (%)" dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
