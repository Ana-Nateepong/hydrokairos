import React from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { useApp } from "../../context/AppContext";

export function WaterLevelChart({ data, height = 200 }) {
  const { L } = useApp();
  if (!data?.length) return null;

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 14, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--bd)" />
          <XAxis dataKey="step" tick={{ fill: "var(--muted)", fontSize: 11 }} />
          <YAxis tick={{ fill: "var(--muted)", fontSize: 11 }} unit=" m" domain={[0.5, 3.6]} />
          <Tooltip
            contentStyle={{
              background: "var(--sf)",
              border: "1px solid var(--bd-strong)",
              borderRadius: 8,
              fontSize: 12
            }}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <ReferenceLine
            y={3.1}
            stroke="#EF4444"
            strokeDasharray="4 4"
            label={{
              value: L("Embankment 3.1m", "ระดับตลิ่ง 3.1 ม."),
              position: "insideTopRight",
              fill: "#EF4444",
              fontSize: 10
            }}
          />
          <Line
            type="monotone"
            dataKey="premPrachakonM"
            name={L("Khlong Prem Prachakon", "คลองเปรมประชากร")}
            stroke="#1677B8"
            strokeWidth={2.4}
            dot={{ r: 3.5 }}
          />
          <Line
            type="monotone"
            dataKey="songpraphaM"
            name={L("Songprapha Lateral", "คลองระบายน้ำสรงประภา")}
            stroke="#00A6C7"
            strokeWidth={2}
            dot={{ r: 3 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
