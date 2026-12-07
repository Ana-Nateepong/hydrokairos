import React from "react";

const TONE_MAP = {
  Critical: "cr",
  High: "dg",
  Moderate: "wn",
  Low: "ok",
  Verified: "ok",
  Resolved: "ok",
  "Under Verification": "wn",
  New: "inf",
  Rejected: "cr",
  Running: "ok",
  Standby: "wn",
  Maintenance: "mut",
  online: "ok",
  offline: "cr",
  degraded: "wn",
  maintenance: "mut",
  Informational: "inf"
};

export function StatusBadge({ label, status, tone }) {
  const resolvedTone = tone || TONE_MAP[status || label] || "";
  return <span className={`tag ${resolvedTone}`}>{label || status}</span>;
}
