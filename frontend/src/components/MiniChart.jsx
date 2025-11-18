import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
} from "recharts";

export default function MiniChart({ title, field, data = [], sharedTimestamps = [] }) {
    // Dữ liệu biểu đồ
    const chartData = data.map((item) => {
        let dateObj;

        if (!item.timestamp) {
            dateObj = new Date(); // fallback
        } else {
            // ✅ thêm bước chuẩn hóa format nếu timestamp không có ký tự 'T'
            const ts = item.timestamp.includes("T")
                ? item.timestamp
                : item.timestamp.replace(" ", "T");
            dateObj = new Date(ts);
        }

        const formattedTime = !isNaN(dateObj.getTime())
            ? dateObj.toLocaleTimeString("en-US", {
                hour12: false,
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
            })
            : "N/A";

        return {
            time: formattedTime,
            value: item[field] || 0,
        };
    });


    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-3">
            <h2 className="text-sm font-semibold text-gray-600 mb-2">{title}</h2>
            <ResponsiveContainer width="100%" height={130}>
                <LineChart data={chartData} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
                    <XAxis
                        dataKey="time"
                        tick={{ fontSize: 10, fill: "#555" }}
                        tickLine={false}
                        interval="preserveEnd"
                    />
                    <YAxis
                        tick={{ fontSize: 10, fill: "#555" }}
                        width={35}
                        domain={[0, "auto"]}
                    />
                    <Tooltip
                        formatter={(v) => [v.toFixed(2), title]}
                        labelStyle={{ color: "#2563eb" }}
                    />
                    <Line
                        type="monotone"
                        dataKey="value"
                        stroke="#2563eb"
                        dot={false}
                        strokeWidth={2}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}
