import React from "react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { useApp } from "../../context/AppContext";

export function RainfallChart({ data, height = 200 }) {
  const { L } = useApp();
  if (!data?.length) return null;

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 10, right: 14, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--bd)" />
          <XAxis dataKey="step" tick={{ fill: "var(--muted)", fontSize: 11 }} />
          <YAxis tick={{ fill: "var(--muted)", fontSize: 11 }} unit=" mm/h" />
          <Tooltip
            contentStyle={{
              background: "var(--sf)",
              border: "1px solid var(--bd-strong)",
              borderRadius: 8,
              fontSize: 12
            }}
          />
          <ReferenceLine
            y={80}
            stroke="#EF4444"
            strokeDasharray="4 3"
            label={{
              value: L("BMA Pipe Cap (80 mm)", "ความจุท่อ กทม. 80 มม."),
              position: "insideTopRight",
              fill: "#EF4444",
              fontSize: 10
            }}
          />
          <Bar
            dataKey="forecastMmH"
            name={L("Forecast Rainfall (Sim)", "ฝนคาดการณ์ (จำลอง)")}
            fill="#1677B8"
            radius={[4, 4, 0, 0]}
            barSize={26}
          />
          <Line
            type="monotone"
            dataKey="currentMmH"
            name={L("Current Gauge (Sim)", "ปริมาณฝนปัจจุบัน (จำลอง)")}
            stroke="#00A6C7"
            strokeWidth={2.2}
            dot={{ r: 4 }}
            connectNulls={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
