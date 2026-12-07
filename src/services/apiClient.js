// Centralized API Client for future HydroKairos backend integration.
// Currently runs in Mock / Simulation mode when no backend server is connected.

export const API_ENDPOINTS = {
  dashboardOverview: "GET /api/dashboard/overview",
  floodMap: "GET /api/flood/map",
  floodForecast: "GET /api/flood/forecast",
  floodSimulate: "POST /api/flood/simulate",
  sensors: "GET /api/sensors",
  infrastructure: "GET /api/infrastructure",
  alerts: "GET /api/alerts",
  traffyReports: "GET /api/traffy/reports",
  traffyReportDetail: "GET /api/traffy/reports/:id",
  traffyReportStatus: "PATCH /api/traffy/reports/:id/status",
  analyticsHistory: "GET /api/analytics/history",
  aiPerformance: "GET /api/ai/performance"
};

export async function requestWithFallback({
  baseUrl = "",
  path,
  method = "GET",
  body,
  signal,
  timeoutMs = 3500,
  fallback
}) {
  // If no explicit backend base URL is configured and path isn't the local Vite forecast middleware,
  // immediately return the local mock fallback without throwing network errors in the console.
  if (!baseUrl && path !== "/api/forecast") {
    return { source: "mock", data: await fallback() };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  if (signal) {
    signal.addEventListener("abort", () => controller.abort(), { once: true });
  }

  try {
    const url = `${baseUrl.replace(/\/$/, "")}${path}`;
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    return { source: "api", data };
  } catch (err) {
    if (signal?.aborted) throw err;
    return { source: "mock", data: await fallback() };
  } finally {
    clearTimeout(timer);
  }
}
