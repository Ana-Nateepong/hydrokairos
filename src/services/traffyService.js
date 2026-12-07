import { INITIAL_TRAFFY_REPORTS, TRAFFY_INTEGRATION_STATUS } from "../data/mockTraffyReports";
import { requestWithFallback } from "./apiClient";

export async function fetchTraffyReports({ apiBaseUrl = "" } = {}) {
  const result = await requestWithFallback({
    baseUrl: apiBaseUrl,
    path: "/api/traffy/reports",
    method: "GET",
    fallback: () => INITIAL_TRAFFY_REPORTS
  });
  return {
    reports: result.data,
    integration: TRAFFY_INTEGRATION_STATUS,
    source: result.source
  };
}

export async function updateTraffyReportStatus({
  reportId,
  nextStatus,
  actor = "Ops Reviewer",
  note,
  apiBaseUrl = ""
}) {
  const nowStr = new Date().toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Bangkok"
  });
  const fullStamp = `2026-12-03 ${nowStr}`;

  const result = await requestWithFallback({
    baseUrl: apiBaseUrl,
    path: `/api/traffy/reports/${encodeURIComponent(reportId)}/status`,
    method: "PATCH",
    body: { status: nextStatus, note },
    fallback: () => ({
      id: reportId,
      status: nextStatus,
      lastUpdated: fullStamp,
      historyEntry: {
        time: nowStr,
        actor,
        note: note || `Status updated to ${nextStatus}`
      }
    })
  });

  return result.data;
}
