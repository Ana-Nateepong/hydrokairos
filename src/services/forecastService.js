import { forecast as runLocalForecast } from "../../forecast-engine.mjs";
import { requestWithFallback } from "./apiClient";

export async function runFloodForecast(simParams, { sensorDropout = false, apiBaseUrl = "", signal } = {}) {
  const payload = {
    ...simParams,
    sens: sensorDropout ? Math.min(72, simParams.sens) : simParams.sens
  };

  // Try Vite middleware /api/forecast (or configured backend /api/flood/simulate), fall back seamlessly to local engine.
  const targetPath = apiBaseUrl ? "/api/flood/simulate" : "/api/forecast";
  const result = await requestWithFallback({
    baseUrl: apiBaseUrl,
    path: targetPath,
    method: "POST",
    body: payload,
    signal,
    fallback: () => runLocalForecast(payload)
  });

  return result.data;
}
