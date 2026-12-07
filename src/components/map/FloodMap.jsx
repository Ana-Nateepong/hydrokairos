import React from "react";
import { ChevronRight, Globe, Layers } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { DEPTH_LEGEND, FORECAST_STEPS, HOTSPOTS } from "../../data/mockFloodMap";
import { useFloodData } from "../../hooks/useFloodData";
import { MapLayerControl } from "./MapLayerControl";
import { MapTimeline } from "./MapTimeline";
import { HotspotDetailCard } from "./HotspotDetailCard";
import { SatelliteMap } from "./SatelliteMap";
import { GraphicMap } from "./GraphicMap";

export function FloodMap({ compact = false, onOpenFullMap }) {
  const {
    L,
    mapMode,
    setMapMode,
    mapLayers,
    forecastStep,
    selectedHotspotId,
    setSelectedHotspotId
  } = useApp();

  const { getHotspotSeries } = useFloodData();
  const activeStep = mapLayers.pred ? Math.min(forecastStep + 1, FORECAST_STEPS.length - 1) : forecastStep;
  const timeLabel = activeStep ? `+${FORECAST_STEPS[activeStep]} ${L("min", "นาที")}` : L("Now", "ตอนนี้");

  return (
    <section className="card map-card">
      <div className="map-heading">
        <div>
          <h2>{L("Don Mueang GIS Flood Monitoring", "แผนที่เฝ้าระวังและพยากรณ์น้ำท่วมเขตดอนเมือง")}</h2>
          <small className="mut">
            {L("2D FNO + 1D GNN Simulated Surface Depth", "ความลึกน้ำท่วมจำลอง 2D FNO + 1D GNN")} · {timeLabel}
          </small>
        </div>

        <div className="map-toolbar">
          {/* Mode Switcher: Satellite View vs 2D Graphic Map */}
          <div className="mode-switcher" role="group" aria-label={L("Map Mode Switcher", "สลับโหมดแผนที่")}>
            <button
              type="button"
              className={`mode-btn ${mapMode === "satellite" ? "active" : ""}`}
              aria-pressed={mapMode === "satellite"}
              onClick={() => setMapMode("satellite")}
            >
              <Globe size={14} />
              <span>{L("Satellite View", "แผนที่ดาวเทียม")}</span>
            </button>
            <button
              type="button"
              className={`mode-btn ${mapMode === "graphic" ? "active" : ""}`}
              aria-pressed={mapMode === "graphic"}
              onClick={() => setMapMode("graphic")}
            >
              <Layers size={14} />
              <span>{L("2D Graphic Map", "แผนที่กราฟิก 2 มิติ")}</span>
            </button>
          </div>

          <MapLayerControl />

          {compact && onOpenFullMap && (
            <button type="button" className="b p" onClick={onOpenFullMap}>
              <span>{L("Full Flood Map", "เปิดแผนที่เต็มจอ")}</span>
              <ChevronRight size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Active Map Viewport */}
      {mapMode === "satellite" ? <SatelliteMap /> : <GraphicMap />}

      {/* Interactive Prediction Timeline */}
      <MapTimeline />

      {/* Depth Color Scale Legend */}
      <div className="map-key">
        <strong>{L("Flood Depth Scale (Simulated)", "ระดับความลึกน้ำท่วม (จำลอง)")}</strong>
        {DEPTH_LEGEND.map(item => (
          <span key={item.range}>
            <i style={{ background: item.color }} />
            {item.range} ({L(item.en, item.th)})
          </span>
        ))}
      </div>

      {/* Monitored Hotspots Quick Selector */}
      <details className="hotspot-index" open>
        <summary>
          {L("Pilot Monitored Hotspots", "จุดเสี่ยงน้ำท่วมพื้นที่นำร่อง")} <span>({HOTSPOTS.length})</span>
        </summary>
        <ul>
          {HOTSPOTS.map((h, i) => {
            const series = getHotspotSeries(h.id);
            const depth = series ? Math.round(series[forecastStep]) : h.currentEst;
            return (
              <li key={h.id}>
                <button
                  type="button"
                  className="hotspot-option"
                  aria-pressed={selectedHotspotId === h.id}
                  onClick={() => setSelectedHotspotId(h.id)}
                >
                  <span className="hotspot-number">{String(i + 1).padStart(2, "0")}</span>
                  <span>{L(h.name, h.th)}</span>
                  <strong>{depth} cm</strong>
                </button>
              </li>
            );
          })}
        </ul>
      </details>

      {/* Selected Hotspot Detail Card */}
      <HotspotDetailCard />
    </section>
  );
}
