import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Circle,
  CircleMarker,
  ImageOverlay,
  MapContainer,
  Marker,
  Polygon,
  Polyline,
  Popup,
  TileLayer,
  Tooltip as LeafletTooltip,
  useMapEvents
} from "react-leaflet";
import L_Leaflet from "leaflet";
import { Minus, Plus, Crosshair, AlertCircle } from "lucide-react";
import { useApp } from "../../context/AppContext";
import {
  CRITICAL_INFRASTRUCTURE,
  DON_MUEANG_BOUNDS,
  DON_MUEANG_CENTER,
  FORECAST_STEPS,
  GEO_CANALS,
  GEO_ROADS,
  HOTSPOTS,
  PREDICTED_FLOOD_ZONES,
  classifyDepthRisk
} from "../../data/mockFloodMap";
import { resolveTileConfig } from "../../services/mapService";
import { buildSmoothHeatmapUrl } from "./FloodHeatmap";
import { useFloodData } from "../../hooks/useFloodData";

function createDivIcon(html, className = "hk-div-icon", size = [28, 28]) {
  return L_Leaflet.divIcon({
    html,
    className,
    iconSize: size,
    iconAnchor: [size[0] / 2, size[1] / 2]
  });
}

function MapInteractionTracker({ onCoordsChange, onZoomChange, onMapReady }) {
  const map = useMapEvents({
    mousemove(e) {
      onCoordsChange([e.latlng.lat, e.latlng.lng]);
    },
    zoomend() {
      onZoomChange(map.getZoom());
    }
  });

  useEffect(() => {
    onMapReady(map);
  }, [map, onMapReady]);

  return null;
}

export function SatelliteMap({ showTraffyReports = false }) {
  const {
    L,
    mapLayers,
    forecastStep,
    selectedHotspotId,
    setSelectedHotspotId,
    pumps,
    gates,
    traffyReports,
    setSelectedReportId,
    settings,
    setSettings
  } = useApp();

  const { forecast, liveSensors, getHotspotSeries } = useFloodData();
  const [cursorCoords, setCursorCoords] = useState(DON_MUEANG_CENTER);
  const [zoomLevel, setZoomLevel] = useState(14);
  const [tileErrorCount, setTileErrorCount] = useState(0);
  const mapRef = useRef(null);

  const stepIndex = mapLayers.pred ? Math.min(forecastStep + 1, FORECAST_STEPS.length - 1) : forecastStep;
  const field = forecast?.frames?.[stepIndex];
  const gridSize = forecast?.size;

  const heatmapUrl = useMemo(
    () =>
      buildSmoothHeatmapUrl(
        field,
        gridSize,
        !!(mapLayers.depth || mapLayers.pred),
        !!mapLayers.unc,
        forecast?.uncertainty ?? 0
      ),
    [field, gridSize, mapLayers.depth, mapLayers.pred, mapLayers.unc, forecast?.uncertainty]
  );

  const tileConfig = useMemo(
    () =>
      resolveTileConfig({
        providerId: settings.tileProvider,
        customUrl: settings.customTileUrl,
        customApiKey: settings.customApiKey
      }),
    [settings.tileProvider, settings.customTileUrl, settings.customApiKey]
  );

  const showTileFallbackNotice = tileErrorCount > 3;

  return (
    <div className="map-frame leaflet-wrap">
      <div className="sat-provider-bar">
        <span className="sat-badge">
          {L("Satellite Base", "แผนที่ดาวเทียม")}: <b>{L(tileConfig.name, tileConfig.nameTh)}</b>
        </span>
        {showTileFallbackNotice && (
          <button
            type="button"
            className="b sat-fallback-btn"
            onClick={() => {
              setSettings(prev => ({ ...prev, tileProvider: "osmStandard" }));
              setTileErrorCount(0);
            }}
          >
            <AlertCircle size={13} />
            {L("Tile load issue — Switch to Street Fallback", "โหลดภาพดาวเทียมไม่สำเร็จ — สลับเป็นแผนที่สำรอง")}
          </button>
        )}
      </div>

      <MapContainer
        center={DON_MUEANG_CENTER}
        zoom={14}
        minZoom={12}
        maxZoom={18}
        zoomControl={false}
        className="hk-leaflet-map"
        scrollWheelZoom
      >
        <MapInteractionTracker
          onCoordsChange={setCursorCoords}
          onZoomChange={setZoomLevel}
          onMapReady={m => {
            mapRef.current = m;
          }}
        />

        {tileConfig.url && (
          <TileLayer
            key={tileConfig.id + tileConfig.url}
            url={tileConfig.url}
            attribution={tileConfig.attribution}
            maxZoom={tileConfig.maxZoom}
            eventHandlers={{
              tileerror: () => setTileErrorCount(c => c + 1),
              tileload: () => setTileErrorCount(0)
            }}
          />
        )}

        {/* Synchronized Smooth Flood Depth Heatmap Overlay */}
        {heatmapUrl && (
          <ImageOverlay
            url={heatmapUrl}
            bounds={DON_MUEANG_BOUNDS}
            opacity={0.78}
            zIndex={250}
          />
        )}

        {/* Predicted Flood Extent Zones */}
        {mapLayers.pred &&
          PREDICTED_FLOOD_ZONES.map(zone => {
            const spotSeries = getHotspotSeries(zone.hotspotId);
            const depth = spotSeries ? Math.round(spotSeries[stepIndex]) : 25;
            const risk = classifyDepthRisk(depth);
            return (
              <Polygon
                key={zone.id}
                positions={zone.coords}
                pathOptions={{
                  color: risk.color,
                  weight: 2,
                  dashArray: "6 4",
                  fillColor: risk.color,
                  fillOpacity: 0.22
                }}
              >
                <LeafletTooltip sticky>
                  {zone.name} · {depth} cm ({L("Predicted", "คาดการณ์")})
                </LeafletTooltip>
              </Polygon>
            );
          })}

        {/* Drainage Canals */}
        {mapLayers.canal &&
          GEO_CANALS.map(c => (
            <Polyline
              key={c.id}
              positions={c.coords}
              pathOptions={{ color: "#00A6C7", weight: 5, opacity: 0.9 }}
            >
              <LeafletTooltip sticky>{L(c.name, c.th)}</LeafletTooltip>
            </Polyline>
          ))}

        {/* Roads & Traffic Corridors */}
        {mapLayers.road &&
          GEO_ROADS.map(r => (
            <Polyline
              key={r.id}
              positions={r.coords}
              pathOptions={{ color: "#FDE047", weight: 3.5, opacity: 0.85, dashArray: "8 4" }}
            >
              <LeafletTooltip sticky>{L(r.name, r.th)}</LeafletTooltip>
            </Polyline>
          ))}

        {/* Water-Level & Rainfall Sensors */}
        {liveSensors
          .filter(s => {
            const isWl = s.type === "Water level" || s.type === "Combined";
            const isRf = s.type === "Rainfall" || s.type === "Combined";
            return (mapLayers.wlSensor && isWl) || (mapLayers.rfSensor && isRf);
          })
          .map(s => {
            const color = s.st === "online" ? "#22C55E" : s.st === "offline" ? "#EF4444" : "#EAB308";
            return (
              <CircleMarker
                key={s.id}
                center={[s.lat, s.lng]}
                radius={6}
                pathOptions={{ color: "#FFFFFF", weight: 1.8, fillColor: color, fillOpacity: 0.95 }}
              >
                <Popup>
                  <div className="hk-popup">
                    <strong>{s.id}</strong> ({s.type})
                    <div>{L(s.loc, s.locTh)}</div>
                    <div>
                      WL: <b>{s.wl} m</b> · Rain: <b>{s.rf} mm/h</b>
                    </div>
                    <div>
                      {L("Status", "สถานะ")}: <b>{s.st}</b> {s.imputed ? `(${L("GNN Imputed", "ประมาณค่า GNN")})` : ""}
                    </div>
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}

        {/* Pumping Stations */}
        {mapLayers.pump &&
          pumps.map(p => (
            <CircleMarker
              key={p.id}
              center={[p.lat, p.lng]}
              radius={8}
              pathOptions={{
                color: "#FFFFFF",
                weight: 2,
                fillColor: p.st === "Running" ? "#00A6C7" : p.st === "Standby" ? "#EAB308" : "#64748B",
                fillOpacity: 1
              }}
            >
              <Popup>
                <div className="hk-popup">
                  <strong>{p.id} · {L(p.name, p.th)}</strong>
                  <div>{L("Status", "สถานะ")}: <b>{p.st}</b></div>
                  <div>{L("Capacity", "กำลังสูบ")}: {p.cap} / {p.max} m³/s</div>
                  <div>{L("RL Rec", "คำแนะนำ RL")}: {L(p.rec, p.recTh)}</div>
                </div>
              </Popup>
            </CircleMarker>
          ))}

        {/* Floodgates */}
        {mapLayers.gate &&
          gates.map(g => (
            <CircleMarker
              key={g.id}
              center={[g.lat, g.lng]}
              radius={7}
              pathOptions={{ color: "#123B5D", weight: 2, fillColor: "#FACC15", fillOpacity: 0.95 }}
            >
              <Popup>
                <div className="hk-popup">
                  <strong>{g.id} · {L(g.name, g.th)}</strong>
                  <div>{L("Opening", "เปิด")}: <b>{g.op}%</b></div>
                  <div>Up/Down: {g.up} m / {g.dn} m</div>
                </div>
              </Popup>
            </CircleMarker>
          ))}

        {/* Schools & Critical Infrastructure */}
        {mapLayers.school &&
          CRITICAL_INFRASTRUCTURE.map(site => (
            <CircleMarker
              key={site.id}
              center={[site.lat, site.lng]}
              radius={7}
              pathOptions={{ color: "#123B5D", weight: 2, fillColor: "#FDE68A", fillOpacity: 0.95 }}
            >
              <Popup>
                <div className="hk-popup">
                  <strong>{L(site.name, site.th)}</strong>
                  <div>{site.kind}</div>
                </div>
              </Popup>
            </CircleMarker>
          ))}

        {/* Traffy Fondue Citizen Reports */}
        {(mapLayers.traffy || showTraffyReports) &&
          traffyReports.map(rep => {
            const sevColor =
              rep.severity === "Critical"
                ? "#EF4444"
                : rep.severity === "High"
                  ? "#F97316"
                  : "#EAB308";
            return (
              <CircleMarker
                key={rep.id}
                center={[rep.lat, rep.lng]}
                radius={7.5}
                pathOptions={{ color: "#FFFFFF", weight: 2, fillColor: sevColor, fillOpacity: 0.92 }}
                eventHandlers={{
                  click: () => setSelectedReportId(rep.id)
                }}
              >
                <Popup>
                  <div className="hk-popup">
                    <strong>{rep.id}</strong> ({rep.severity})
                    <div>{L(rep.title, rep.titleTh)}</div>
                    <div>{L("Status", "สถานะ")}: <b>{rep.status}</b></div>
                    <small>{L("Traffy Fondue Citizen Report", "รายงานจากประชาชน Traffy Fondue")}</small>
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}

        {/* Uncertainty Halo around Hotspots */}
        {mapLayers.unc &&
          HOTSPOTS.map(h => (
            <Circle
              key={`unc-${h.id}`}
              center={[h.lat, h.lng]}
              radius={260}
              pathOptions={{ color: "#00A6C7", weight: 1.5, dashArray: "4 4", fillOpacity: 0.08 }}
            />
          ))}

        {/* Interactive Flood Risk Hotspots */}
        {mapLayers.hotspots &&
          HOTSPOTS.map((h, i) => {
            const series = getHotspotSeries(h.id);
            const depth = series ? Math.round(series[forecastStep] ?? h.peakRef) : h.peakRef;
            const risk = classifyDepthRisk(depth);
            const isSelected = selectedHotspotId === h.id;
            const badgeHtml = `<div class="hk-hotspot-pin ${isSelected ? "selected" : ""}" style="border-color:${risk.color};background:${isSelected ? risk.color : "#FFFFFF"};color:${isSelected ? "#FFFFFF" : "#123B5D"}">${String(i + 1).padStart(2, "0")}</div>`;
            return (
              <React.Fragment key={h.id}>
                <L_MarkerWrapper
                  position={[h.lat, h.lng]}
                  icon={createDivIcon(badgeHtml, "hk-div-icon", [30, 30])}
                  onClick={() => setSelectedHotspotId(h.id)}
                  tooltip={`${L(h.name, h.th)} · ${depth} cm (${L(risk.en, risk.th)})`}
                />
              </React.Fragment>
            );
          })}
      </MapContainer>

      {/* Map Controls: Zoom, Recenter, North */}
      <div className="map-controls-overlay">
        <div className="north-badge" title={L("North", "ทิศเหนือ")}>
          <span>N</span>
          <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
            <path d="M8 1L12 14L8 11L4 14Z" fill="#00A6C7" />
          </svg>
        </div>
        <button
          type="button"
          className="b icon-button"
          aria-label={L("Zoom in", "ขยายแผนที่")}
          onClick={() => mapRef.current?.zoomIn()}
        >
          <Plus size={15} />
        </button>
        <button
          type="button"
          className="b icon-button"
          aria-label={L("Zoom out", "ย่อแผนที่")}
          onClick={() => mapRef.current?.zoomOut()}
        >
          <Minus size={15} />
        </button>
        <button
          type="button"
          className="b icon-button"
          aria-label={L("Reset Don Mueang view", "กลับสู่มุมมองดอนเมือง")}
          title={L("Center on Don Mueang", "จัดกึ่งกลางดอนเมือง")}
          onClick={() => mapRef.current?.setView(DON_MUEANG_CENTER, 14)}
        >
          <Crosshair size={15} />
        </button>
      </div>

      {/* Coordinates & Scale HUD */}
      <div className="map-coords">
        <span>
          {cursorCoords[0].toFixed(4)}°N {cursorCoords[1].toFixed(4)}°E · z{zoomLevel}
        </span>
        <span className="scale-bar">
          <i />~1 km
        </span>
        <span className="map-source-note">
          {L("Simulated overlay on satellite imagery", "ข้อมูลจำลองซ้อนทับบนภาพถ่ายดาวเทียม")}
        </span>
      </div>
    </div>
  );
}

function L_MarkerWrapper({ position, icon, onClick, tooltip }) {
  return (
    <Marker
      position={position}
      icon={icon}
      eventHandlers={{
        click: onClick
      }}
    >
      <LeafletTooltip direction="top" offset={[0, -14]}>
        {tooltip}
      </LeafletTooltip>
    </Marker>
  );
}
