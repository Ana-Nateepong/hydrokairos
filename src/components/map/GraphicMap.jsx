import React, { useMemo, useState } from "react";
import { Crosshair, Minus, Plus } from "lucide-react";
import { useApp } from "../../context/AppContext";
import {
  CRITICAL_INFRASTRUCTURE,
  FORECAST_STEPS,
  HOTSPOTS,
  classifyDepthRisk
} from "../../data/mockFloodMap";
import { buildSmoothHeatmapUrl } from "./FloodHeatmap";
import { useFloodData } from "../../hooks/useFloodData";

const STREETS_PATH =
  "M-10 42L650 18M-10 82L355 68M-10 124L350 108M-10 176L342 156M-10 214L336 196M-10 268L332 250M-10 314L328 294M52 -10L68 370M108 -10L124 370M162 -10L178 370M222 -10L238 370M278 -10L296 370";
const ARTERIAL_ROADS_PATH =
  "M-15 158L210 150L420 110L655 96M336 -15L358 375M-15 296L120 270L320 250L520 215L655 204";
const CANAL_PATH =
  "M-15 245C95 215 170 268 255 210C330 160 435 190 520 215C575 232 615 225 655 215";

export function GraphicMap({ showTraffyReports = false }) {
  const {
    L,
    theme,
    mapLayers,
    forecastStep,
    selectedHotspotId,
    setSelectedHotspotId,
    pumps,
    gates,
    traffyReports,
    setSelectedReportId
  } = useApp();

  const { forecast, liveSensors, getHotspotSeries } = useFloodData();
  const [zoom, setZoom] = useState(1);
  const isDark = theme === "dark";

  const stepIndex = mapLayers.pred ? Math.min(forecastStep + 1, FORECAST_STEPS.length - 1) : forecastStep;
  const field = forecast?.frames?.[stepIndex];
  const size = forecast?.size;

  const heatmapUrl = useMemo(
    () =>
      buildSmoothHeatmapUrl(
        field,
        size,
        !!(mapLayers.depth || mapLayers.pred),
        !!mapLayers.unc,
        forecast?.uncertainty ?? 0
      ),
    [field, size, mapLayers.depth, mapLayers.pred, mapLayers.unc, forecast?.uncertainty]
  );

  return (
    <div className="map-frame graphic-wrap">
      <div className="sat-provider-bar">
        <span className="sat-badge">
          {L("2D GIS Schematic Map", "แผนที่กราฟิก 2 มิติ (Schematic)")} ·{" "}
          {L("Approximate layout — not survey-grade GIS", "แผนผังจำลองพื้นที่ดอนเมือง")}
        </span>
      </div>

      <div className="graphic-viewport">
        <svg
          viewBox="0 0 640 360"
          className="map-art"
          style={{ transform: `scale(${zoom})`, transformOrigin: "center center", transition: "transform 180ms ease" }}
          aria-label={L("Don Mueang 2D graphic flood map", "แผนที่น้ำท่วม 2 มิติ เขตดอนเมือง")}
        >
          <defs>
            <pattern id="hk-gis-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path
                d="M40 0H0V40"
                fill="none"
                stroke={isDark ? "#1E3A5F" : "#CBD5E1"}
                strokeWidth="0.6"
                opacity="0.55"
              />
            </pattern>
          </defs>

          {/* Base Land */}
          <rect width="640" height="360" fill={isDark ? "#0E1C2C" : "#E8EEF4"} />
          {/* Urban West Parcel */}
          <path d="M0 0H342L356 360H0Z" fill={isDark ? "#132438" : "#EDF2F7"} />
          {/* Wat Don Mueang Green Belt */}
          <path d="M0 242C95 214 155 262 215 290L170 360H0Z" fill={isDark ? "#122B29" : "#DCEBE2"} />
          {/* Don Mueang Airport (DMK) */}
          <path
            d="M366 18H624V346H384Z"
            fill={isDark ? "#162A42" : "#DDE5EE"}
            stroke={isDark ? "#2C486A" : "#CBD5E1"}
            strokeWidth="1"
          />
          <rect width="640" height="360" fill="url(#hk-gis-grid)" />

          {/* DMK Runways & Terminals */}
          <g opacity="0.92">
            <path d="M404 92H448L458 265H414Z" fill={isDark ? "#233C59" : "#CBD5E1"} />
            <rect x="386" y="132" width="22" height="92" rx="3" fill={isDark ? "#334E6E" : "#94A3B8"} />
            <path d="M472 32L512 32L534 328L494 328Z" fill={isDark ? "#1E293B" : "#475569"} />
            <line x1="492" y1="40" x2="514" y2="320" stroke="#F8FAFC" strokeWidth="1.2" strokeDasharray="8 6" />
            <path d="M538 36L574 36L596 324L560 324Z" fill={isDark ? "#1E293B" : "#475569"} />
            <line x1="556" y1="44" x2="578" y2="316" stroke="#F8FAFC" strokeWidth="1.2" strokeDasharray="8 6" />
          </g>

          {/* Road Network */}
          {mapLayers.road && (
            <>
              <path d={STREETS_PATH} stroke={isDark ? "#203752" : "#F8FAFC"} strokeWidth="2.2" fill="none" />
              <path d={ARTERIAL_ROADS_PATH} stroke={isDark ? "#0F1D2E" : "#94A3B8"} strokeWidth="7.5" fill="none" strokeLinecap="round" />
              <path d={ARTERIAL_ROADS_PATH} stroke={isDark ? "#2B4666" : "#FFFFFF"} strokeWidth="5" fill="none" strokeLinecap="round" />
              <line x1="348" y1="-10" x2="370" y2="370" stroke={isDark ? "#3B5E85" : "#FDE68A"} strokeWidth="3.2" />
            </>
          )}

          {/* Smooth Bilinear Flood Heatmap */}
          {heatmapUrl && (
            <image href={heatmapUrl} x="0" y="0" width="640" height="360" preserveAspectRatio="none" />
          )}

          {/* Predicted Flood Extent Contours */}
          {mapLayers.pred &&
            HOTSPOTS.map(h => {
              const s = getHotspotSeries(h.id);
              const d = s ? Math.round(s[stepIndex]) : h.peakRef;
              const risk = classifyDepthRisk(d);
              return (
                <circle
                  key={`pred-${h.id}`}
                  cx={h.x}
                  cy={h.y}
                  r={Math.max(22, Math.min(48, d * 0.72))}
                  fill={risk.color}
                  fillOpacity="0.16"
                  stroke={risk.color}
                  strokeWidth="1.6"
                  strokeDasharray="5 3"
                />
              );
            })}

          {/* Khlong Prem Prachakon Canal */}
          {mapLayers.canal && (
            <>
              <path d={CANAL_PATH} stroke={isDark ? "#0C2D48" : "#F1F5F9"} strokeWidth="11" fill="none" strokeLinecap="round" />
              <path d={CANAL_PATH} stroke="#0284C7" strokeWidth="5.5" fill="none" strokeLinecap="round" />
              <path d={CANAL_PATH} stroke="#38BDF8" strokeWidth="1.6" strokeDasharray="10 14" fill="none" />
              <text x="24" y="232" className="water-label">Khlong Prem Prachakon</text>
            </>
          )}

          {/* Road & Airport Labels */}
          {mapLayers.road && (
            <>
              <text x="58" y="144" className="road-label">Songprapha Rd</text>
              <text x="160" y="294" className="road-label">Chert Wudthakat Rd</text>
              <text x="356" y="72" className="road-label" transform="rotate(86 356 72)">Vibhavadi-Rangsit Rd</text>
              <text x="534" y="148" className="airport-label" textAnchor="middle">DMK AIRPORT</text>
            </>
          )}

          {/* Sensitive Sites & Schools */}
          {mapLayers.school &&
            CRITICAL_INFRASTRUCTURE.map(site => (
              <g key={site.id} transform={`translate(${site.x} ${site.y})`} stroke="#123B5D" strokeWidth="1.4">
                <title>{L(site.name, site.th)} ({site.kind})</title>
                <path d="M-6 -1L0 -6L6 -1M-4 -1V5H4V-1M0 1V5" fill="#FEF3C7" />
              </g>
            ))}

          {/* Pumping Stations */}
          {mapLayers.pump &&
            pumps.map(p => (
              <g key={p.id} transform={`translate(${p.x} ${p.y})`}>
                <title>{p.id} ({L(p.name, p.th)}) · {p.st}</title>
                <rect
                  x="-6.5"
                  y="-6.5"
                  width="13"
                  height="13"
                  rx="3"
                  fill={p.st === "Running" ? "#00A6C7" : p.st === "Standby" ? "#EAB308" : "#64748B"}
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
              </g>
            ))}

          {/* Floodgates */}
          {mapLayers.gate &&
            gates.map(g => (
              <g key={g.id} transform={`translate(${g.x} ${g.y})`}>
                <title>{g.id} ({L(g.name, g.th)}) · {g.op}% open</title>
                <polygon points="0,-7.5 7.5,6 -7.5,6" fill="#FDE047" stroke="#123B5D" strokeWidth="1.4" />
              </g>
            ))}

          {/* Water-Level & Rainfall Sensors */}
          {liveSensors
            .filter(s => {
              const isWl = s.type === "Water level" || s.type === "Combined";
              const isRf = s.type === "Rainfall" || s.type === "Combined";
              return (mapLayers.wlSensor && isWl) || (mapLayers.rfSensor && isRf);
            })
            .map(s => (
              <circle
                key={s.id}
                cx={s.x}
                cy={s.y}
                r="4"
                fill={s.st === "online" ? "#22C55E" : s.st === "offline" ? "#EF4444" : "#EAB308"}
                stroke="#FFFFFF"
                strokeWidth="1.3"
              >
                <title>{s.id} ({s.type}) · {s.st} · WL {s.wl}m</title>
              </circle>
            ))}

          {/* Traffy Fondue Report Pins */}
          {(mapLayers.traffy || showTraffyReports) &&
            traffyReports.map(rep => {
              const sevColor =
                rep.severity === "Critical"
                  ? "#EF4444"
                  : rep.severity === "High"
                    ? "#F97316"
                    : "#EAB308";
              return (
                <g
                  key={rep.id}
                  transform={`translate(${rep.x} ${rep.y})`}
                  style={{ cursor: "pointer" }}
                  onClick={() => setSelectedReportId(rep.id)}
                >
                  <title>{rep.id} · {L(rep.title, rep.titleTh)} ({rep.status})</title>
                  <path d="M0 7L-6 -3A6 6 0 1 1 6 -3Z" fill={sevColor} stroke="#FFFFFF" strokeWidth="1.4" />
                </g>
              );
            })}

          {/* Prediction Uncertainty Rings */}
          {mapLayers.unc &&
            HOTSPOTS.map(h => (
              <circle
                key={`unc-${h.id}`}
                cx={h.x}
                cy={h.y}
                r="26"
                fill="none"
                stroke="#00A6C7"
                strokeWidth="1.3"
                strokeDasharray="3 3"
              />
            ))}

          {/* Interactive Hotspots */}
          {mapLayers.hotspots &&
            HOTSPOTS.map((h, i) => {
              const s = getHotspotSeries(h.id);
              const depth = s ? Math.round(s[forecastStep] ?? h.peakRef) : h.peakRef;
              const risk = classifyDepthRisk(depth);
              const isSelected = selectedHotspotId === h.id;
              return (
                <g
                  key={h.id}
                  role="button"
                  tabIndex="0"
                  aria-label={L(h.name, h.th)}
                  aria-pressed={isSelected}
                  className={`hotspot ${isSelected ? "selected" : ""}`}
                  onClick={() => setSelectedHotspotId(h.id)}
                  onKeyDown={e => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedHotspotId(h.id);
                    }
                  }}
                >
                  <title>{L(h.name, h.th)} · {depth} cm</title>
                  <circle className="halo" cx={h.x} cy={h.y} r="17" style={{ stroke: risk.color }} />
                  <circle
                    className="pin"
                    cx={h.x}
                    cy={h.y}
                    r="11.5"
                    style={{
                      fill: isSelected ? risk.color : "#FFFFFF",
                      stroke: risk.color
                    }}
                  />
                  <text
                    x={h.x}
                    y={h.y + 3.5}
                    textAnchor="middle"
                    style={{ fill: isSelected ? "#FFFFFF" : "#123B5D" }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </text>
                </g>
              );
            })}

          {/* Compass Rose */}
          <g transform="translate(614 26)">
            <circle r="13" fill="rgba(18,59,93,0.85)" />
            <text y="-2" textAnchor="middle" style={{ fill: "#00A6C7", font: "700 8px monospace" }}>N</text>
            <path d="M0 1L-3.5 9L0 7L3.5 9Z" fill="#FFFFFF" />
          </g>
        </svg>
      </div>

      {/* Zoom Controls */}
      <div className="map-controls-overlay">
        <button
          type="button"
          className="b icon-button"
          aria-label={L("Zoom in", "ขยายแผนที่")}
          onClick={() => setZoom(z => Math.min(1.8, +(z + 0.2).toFixed(1)))}
        >
          <Plus size={15} />
        </button>
        <button
          type="button"
          className="b icon-button"
          aria-label={L("Zoom out", "ย่อแผนที่")}
          onClick={() => setZoom(z => Math.max(1, +(z - 0.2).toFixed(1)))}
        >
          <Minus size={15} />
        </button>
        <button
          type="button"
          className="b icon-button"
          aria-label={L("Reset zoom", "รีเซ็ตการซูม")}
          onClick={() => setZoom(1)}
        >
          <Crosshair size={15} />
        </button>
      </div>

      {/* Coordinates & Scale HUD */}
      <div className="map-coords">
        <span>13.9145°N 100.5945°E · {Math.round(zoom * 100)}%</span>
        <span className="scale-bar"><i />~1 km (Schematic)</span>
      </div>
    </div>
  );
}
