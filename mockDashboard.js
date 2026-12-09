import { FORECAST_STEPS, HOTSPOTS } from "./mockFloodMap";

export function buildAlertsFromForecast(forecast) {
  if (!forecast?.hotspots) return [];
  return forecast.hotspots
    .flatMap((spot, i) => {
      const peak = Math.max(...spot.depths);
      if (peak < 10) return [];
      const sev = peak >= 50 ? "Critical" : peak >= 30 ? "High" : "Moderate";
      const threshold = peak >= 50 ? 50 : peak >= 30 ? 30 : 10;
      const idx = spot.depths.findIndex(d => d >= threshold);
      const leadMin = FORECAST_STEPS[idx >= 0 ? idx : 0];
      const spotMeta = HOTSPOTS.find(h => h.id === spot.id);
      return [
        {
          id: i + 1,
          hotspotId: spot.id,
          sev,
          loc: spot.name,
          locTh: spotMeta?.th || spot.name,
          ev: "Pre-flood depth threshold exceeded",
          evTh: "คาดการณ์ระดับน้ำเกินเกณฑ์เฝ้าระวัง",
          t: leadMin ? `+${leadMin} min` : "Now",
          time: leadMin,
          d: Math.round(peak),
          ack: false,
          act: peak >= 30 ? "Pre-drain canal & boost pumps (sim)" : "Monitor telemetry & inlet drains",
          actTh: peak >= 30 ? "พร่องน้ำในคลองและเร่งสถานีสูบน้ำ (จำลอง)" : "เฝ้าระวังระดับน้ำและตรวจท่อระบาย"
        }
      ];
    })
    .sort((a, b) => b.d - a.d);
}

export function buildRainfallSeries(simRain = 60, dur = 3) {
  return FORECAST_STEPS.map((min, idx) => {
    const rainFactor = idx === 0 ? 0.65 : Math.max(0.15, 1 - Math.abs(idx - Math.min(3, dur)) / (dur + 1));
    const current = idx === 0 ? Math.round(simRain * 0.65) : null;
    const forecast = Math.round(simRain * rainFactor);
    return {
      step: min === 0 ? "Now" : `+${min}m`,
      currentMmH: current,
      forecastMmH: forecast,
      pipeCapRef: 80
    };
  });
}

export function buildWaterLevelSeries(baseCanal = 2.4, forecast) {
  const avgCurve = FORECAST_STEPS.map((min, idx) => {
    const avgDepth = forecast?.hotspots
      ? forecast.hotspots.reduce((acc, h) => acc + (h.depths[idx] || 0), 0) / forecast.hotspots.length
      : idx * 6;
    return {
      step: min === 0 ? "Now" : `+${min}m`,
      premPrachakonM: +(baseCanal + avgDepth * 0.018).toFixed(2),
      songpraphaM: +(baseCanal * 0.84 + avgDepth * 0.014).toFixed(2),
      criticalLevelM: 3.1
    };
  });
  return avgCurve;
}
