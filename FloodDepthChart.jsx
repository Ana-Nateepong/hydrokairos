import React from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { FORECAST_STEPS } from "../../data/mockFloodMap";
import { useApp } from "../../context/AppContext";

export function FloodDepthChart({ values, uncertainty = 0, height = 200 }) {
  const { L } = useApp();
  if (!values?.length) return null;

  const data = values.map((v, i) => {
    const spread = uncertainty * (0.3 + i / values.length);
    const depth = Math.round(v);
    return {
      step: i === 0 ? L("Now", "ตอนนี้") : `+${FORECAST_STEPS[i]}m`,
      depth,
      upper: Math.round(v + spread),
      lower: Math.max(0, Math.round(v - spread)),
      range: [Math.max(0, Math.round(v - spread)), Math.round(v + spread)]
    };
  });

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 10, right: 14, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="hkDepthGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#00A6C7" stopOpacity={0.32} />
              <stop offset="95%" stopColor="#00A6C7" stopOpacity={0.03} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--bd)" />
          <XAxis dataKey="step" tick={{ fill: "var(--muted)", fontSize: 11 }} />
          <YAxis
            tick={{ fill: "var(--muted)", fontSize: 11 }}
            unit=" cm"
            domain={[0, dataMax => Math.max(40, Math.ceil((dataMax + 10) / 10) * 10)]}
          />
          <Tooltip
            contentStyle={{
              background: "var(--sf)",
              border: "1px solid var(--bd-strong)",
              borderRadius: 8,
              fontSize: 12
            }}
            formatter={(val, name) => {
              if (name === "depth") return [`${val} cm`, L("Predicted Depth (Sim)", "ความลึกคาดการณ์ (จำลอง)")];
              if (name === "upper") return [`${val} cm`, L("Upper Uncertainty", "ขอบเขตบน")];
              return [val, name];
            }}
          />
          <ReferenceLine
            y={30}
            stroke="#F97316"
            strokeDasharray="4 4"
            label={{
              value: L("30 cm High Risk", "เกณฑ์เสี่ยงสูง 30 ซม."),
              position: "insideTopRight",
              fill: "#F97316",
              fontSize: 10
            }}
          />
          <ReferenceLine y={50} stroke="#EF4444" strokeDasharray="3 3" />
          <Area
            type="monotone"
            dataKey="depth"
            stroke="#00A6C7"
            strokeWidth={2.5}
            fill="url(#hkDepthGrad)"
            dot={{ r: 4, fill: "var(--sf)", stroke: "#00A6C7", strokeWidth: 2 }}
            activeDot={{ r: 6 }}
          />
          {uncertainty > 0 && (
            <Line
              type="monotone"
              dataKey="upper"
              stroke="#1677B8"
              strokeDasharray="3 3"
              strokeWidth={1.3}
              dot={false}
            />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
