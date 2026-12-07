import React from "react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { classifyDepthRisk } from "../../data/mockFloodMap";
import { useApp } from "../../context/AppContext";

export function RiskDistributionChart({ hotspots = [], height = 200 }) {
  const { L } = useApp();
  if (!hotspots.length) return null;

  const counts = { Critical: 0, High: 0, Moderate: 0, Low: 0 };
  hotspots.forEach(h => {
    const peak = Math.max(...h.depths);
    const risk = classifyDepthRisk(peak);
    counts[risk.key] += 1;
  });

  const data = [
    { level: L("Low (0–10cm)", "ต่ำ (0–10)"), count: counts.Low, color: "#22C55E" },
    { level: L("Moderate (10–30)", "ปานกลาง (10–30)"), count: counts.Moderate, color: "#EAB308" },
    { level: L("High (30–50)", "สูง (30–50)"), count: counts.High, color: "#F97316" },
    { level: L("Critical (>50)", "วิกฤต (>50)"), count: counts.Critical, color: "#EF4444" }
  ];

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 14, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--bd)" />
          <XAxis dataKey="level" tick={{ fill: "var(--muted)", fontSize: 10.5 }} />
          <YAxis allowDecimals={false} tick={{ fill: "var(--muted)", fontSize: 11 }} />
          <Tooltip
            contentStyle={{
              background: "var(--sf)",
              border: "1px solid var(--bd-strong)",
              borderRadius: 8,
              fontSize: 12
            }}
            formatter={val => [val, L("Hotspots", "จุดเสี่ยง")]}
          />
          <Bar dataKey="count" radius={[5, 5, 0, 0]} barSize={32}>
            {data.map(entry => (
              <Cell key={entry.level} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
