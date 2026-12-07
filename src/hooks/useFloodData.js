import { useMemo } from "react";
import { useApp } from "../context/AppContext";
import { FORECAST_STEPS, HOTSPOTS, classifyDepthRisk } from "../data/mockFloodMap";

export function useFloodData() {
  const {
    forecast,
    forecastBusy,
    forecastError,
    forecastStep,
    appliedSim,
    sensors,
    sensorTrend,
    pumps,
    canals,
    alerts,
    lastTickTime
  } = useApp();

  return useMemo(() => {
    const imputedIds = new Set(forecast?.telemetry?.filter(t => t.observed === null).map(t => t.id) || []);
    const liveSensors = sensors.map(s => (imputedIds.has(s.id) ? { ...s, st: "offline", imputed: true } : s));

    const maxDepthCurve = forecast?.frames?.map(frame => Math.round(Math.max(...frame))) || [];
    const peakDepth = maxDepthCurve.length ? Math.max(...maxDepthCurve) : null;
    const peakStepIdx = peakDepth !== null ? maxDepthCurve.indexOf(peakDepth) : 0;
    const peakLeadMin = FORECAST_STEPS[peakStepIdx] ?? 0;

    const currentRisk = peakDepth !== null ? classifyDepthRisk(peakDepth) : null;
    const criticalHotspots = forecast?.hotspots?.filter(h => Math.max(...h.depths) >= 50).length ?? 0;

    const sensorStats = {
      total: liveSensors.length,
      online: liveSensors.filter(s => s.st === "online").length,
      offline: liveSensors.filter(s => s.st === "offline").length,
      degraded: liveSensors.filter(s => s.st === "degraded").length,
      maintenance: liveSensors.filter(s => s.st === "maintenance").length,
      imputed: forecast?.imputedSensors ?? 0
    };

    const pumpStats = {
      total: pumps.length,
      running: pumps.filter(p => p.st === "Running").length,
      standby: pumps.filter(p => p.st === "Standby").length,
      maintenance: pumps.filter(p => p.st === "Maintenance").length
    };

    const getHotspotSeries = hotspotId => forecast?.hotspots?.find(h => h.id === hotspotId)?.depths || null;

    const getHotspotCurrentDepth = hotspotId => {
      const hotspot = HOTSPOTS.find(h => h.id === hotspotId);
      const series = getHotspotSeries(hotspotId);
      if (series && series[forecastStep] !== undefined) return Math.round(series[forecastStep]);
      return hotspot?.currentEst ?? 0;
    };

    return {
      forecast,
      forecastBusy,
      forecastError,
      forecastStep,
      appliedSim,
      liveSensors,
      sensorTrend,
      canals,
      lastTickTime,
      maxDepthCurve,
      peakDepth,
      peakLeadMin,
      currentRisk,
      criticalHotspots,
      sensorStats,
      pumpStats,
      alerts,
      getHotspotSeries,
      getHotspotCurrentDepth
    };
  }, [forecast, forecastBusy, forecastError, forecastStep, appliedSim, sensors, sensorTrend, pumps, canals, alerts, lastTickTime]);
}
