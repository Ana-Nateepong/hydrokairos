import React from "react";

export function MetricCard({ label, value, subtext, tone = "", icon: Icon }) {
  return (
    <div className={`metric ${tone}`}>
      <div className="metric-head">
        <span>{label}</span>
        {Icon && <Icon size={15} className="metric-icon" />}
      </div>
      <strong>{value}</strong>
      {subtext && <small>{subtext}</small>}
    </div>
  );
}
