import React from "react";
import { X } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { FORECAST_STEPS, HOTSPOTS, classifyDepthRisk } from "../../data/mockFloodMap";
import { useFloodData } from "../../hooks/useFloodData";
import { FloodDepthChart } from "../charts/FloodDepthChart";
import { StatusBadge } from "../common/StatusBadge";

export function HotspotDetailCard() {
  const { L, selectedHotspotId, setSelectedHotspotId, forecastStep } = useApp();
  const { forecast, liveSensors, getHotspotSeries, lastTickTime } = useFloodData();

  const hotspot = HOTSPOTS.find(h => h.id === selectedHotspotId);
  if (!hotspot) return null;

  const series = getHotspotSeries(hotspot.id);
  const currentEstDepth = series ? Math.round(series[0]) : hotspot.currentEst;
  const predictedDepth = series ? Math.round(series[forecastStep] ?? hotspot.peakRef) : hotspot.peakRef;
  const risk = classifyDepthRisk(predictedDepth);
  const timeLabel = forecastStep === 0 ? L("Now", "ตอนนี้") : `+${FORECAST_STEPS[forecastStep]} ${L("min", "นาที")}`;

  const nearbySensors = liveSensors.filter(s => hotspot.nearbySensorIds.includes(s.id));

  return (
    <div className="hotspot-detail" role="region" aria-label={L("Hotspot detail panel", "รายละเอียดจุดเสี่ยง")}>
      <div className="panel-heading">
        <div>
          <h3>{L(hotspot.name, hotspot.th)}</h3>
          <small className="mut">
            {hotspot.lat.toFixed(4)}°N, {hotspot.lng.toFixed(4)}°E · {timeLabel} · {L("Simulated forecast output", "ผลพยากรณ์จำลอง")}
          </small>
        </div>
        <button
          type="button"
          className="b icon-button"
          aria-label={L("Close hotspot detail", "ปิดรายละเอียดจุดเสี่ยง")}
          onClick={() => setSelectedHotspotId(null)}
        >
          <X size={16} />
        </button>
      </div>

      <div className="detail-grid">
        <div className="detail-metrics">
          <div className="detail-depth-row">
            <div>
              <span className="mut" style={{ fontSize: 11.5 }}>{L("Predicted Depth", "ความลึกคาดการณ์")}</span>
              <div className="detail-depth-val" style={{ color: risk.color }}>
                {predictedDepth} cm
              </div>
            </div>
            <StatusBadge status={risk.key} label={L(risk.en, risk.th)} />
          </div>

          <dl className="detail-meta-list">
            <div>
              <dt>{L("Current Est. Depth", "ระดับน้ำประเมินปัจจุบัน")}</dt>
              <dd>{currentEstDepth} cm</dd>
            </div>
            <div>
              <dt>{L("Expected Flood Time", "เวลาคาดการณ์")}</dt>
              <dd>{timeLabel}</dd>
            </div>
            <div>
              <dt>{L("Nearby Sensors", "สถานะเซนเซอร์ใกล้เคียง")}</dt>
              <dd>
                {nearbySensors.map(s => (
                  <span key={s.id} className={`tag ${s.st === "online" ? "ok" : s.st === "offline" ? "cr" : "wn"}`} style={{ marginRight: 4, marginBottom: 2 }}>
                    {s.id}: {s.st}
                  </span>
                ))}
              </dd>
            </div>
            <div>
              <dt>{L("Data Source", "แหล่งข้อมูล")}</dt>
              <dd>{hotspot.dataSource}</dd>
            </div>
            <div>
              <dt>{L("Last Updated", "อัปเดตล่าสุด")}</dt>
              <dd>{lastTickTime} ICT</dd>
            </div>
            <div>
              <dt>{L("Model Uncertainty", "ความไม่แน่นอน")}</dt>
              <dd>±{forecast?.uncertainty ?? 5.4} cm</dd>
            </div>
          </dl>
        </div>

        <div className="detail-chart-box">
          <div className="mut" style={{ fontSize: 11.5, marginBottom: 4 }}>
            {L("30–180 Min Predicted Depth Curve (cm)", "กราฟความลึกคาดการณ์ 30–180 นาที (ซม.)")}
          </div>
          {series && <FloodDepthChart values={series} uncertainty={forecast?.uncertainty ?? 0} height={190} />}
        </div>
      </div>
    </div>
  );
}
