import React, { useMemo, useRef, useState } from "react";
import { CircleMarker, MapContainer, Popup, TileLayer, Tooltip as LeafletTooltip, useMapEvents } from "react-leaflet";
import { Crosshair, Globe, Layers, Minus, Plus } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { DON_MUEANG_CENTER } from "../../data/mockFloodMap";
import { resolveTileConfig } from "../../services/mapService";

function clusterReports(reports, enableCluster) {
  if (!enableCluster || reports.length <= 2) {
    return reports.map(r => ({ type: "single", report: r, lat: r.lat, lng: r.lng, x: r.x, y: r.y }));
  }
  const used = new Set();
  const clusters = [];
  for (let i = 0; i < reports.length; i++) {
    if (used.has(reports[i].id)) continue;
    const base = reports[i];
    const group = [base];
    used.add(base.id);
    for (let j = i + 1; j < reports.length; j++) {
      if (used.has(reports[j].id)) continue;
      const dLat = Math.abs(base.lat - reports[j].lat);
      const dLng = Math.abs(base.lng - reports[j].lng);
      if (dLat < 0.0045 && dLng < 0.005) {
        group.push(reports[j]);
        used.add(reports[j].id);
      }
    }
    if (group.length === 1) {
      clusters.push({ type: "single", report: base, lat: base.lat, lng: base.lng, x: base.x, y: base.y });
    } else {
      clusters.push({
        type: "cluster",
        id: group.map(g => g.id).join("-"),
        reports: group,
        lat: group.reduce((s, g) => s + g.lat, 0) / group.length,
        lng: group.reduce((s, g) => s + g.lng, 0) / group.length,
        x: Math.round(group.reduce((s, g) => s + g.x, 0) / group.length),
        y: Math.round(group.reduce((s, g) => s + g.y, 0) / group.length)
      });
    }
  }
  return clusters;
}

function severityColor(sev) {
  if (sev === "Critical") return "#EF4444";
  if (sev === "High") return "#F97316";
  if (sev === "Moderate") return "#EAB308";
  return "#22C55E";
}

function MapTracker({ onReady }) {
  const map = useMapEvents({});
  onReady(map);
  return null;
}

export function TraffyMap({ reports, selectedReportId, onSelectReport }) {
  const { L, theme, mapMode, setMapMode, settings, reportCategoryFilter, setReportCategoryFilter, reportFilter, setReportFilter } = useApp();
  const [clusterEnabled, setClusterEnabled] = useState(false);
  const [svgZoom, setSvgZoom] = useState(1);
  const leafletRef = useRef(null);
  const isDark = theme === "dark";

  const tileConfig = useMemo(
    () =>
      resolveTileConfig({
        providerId: settings.tileProvider,
        customUrl: settings.customTileUrl,
        customApiKey: settings.customApiKey
      }),
    [settings.tileProvider, settings.customTileUrl, settings.customApiKey]
  );

  const items = useMemo(() => clusterReports(reports, clusterEnabled), [reports, clusterEnabled]);

  return (
    <section className="card map-card">
      <div className="map-heading">
        <div>
          <h2>{L("Citizen Report Geospatial Distribution", "แผนที่การกระจายตัวรายงานภาคประชาชน")}</h2>
          <small className="mut">
            {L("Showing", "กำลังแสดง")} {reports.length} {L("reports in Don Mueang", "รายงานในเขตดอนเมือง")}
          </small>
        </div>

        <div className="map-toolbar">
          <div className="mode-switcher" role="group" aria-label={L("Map mode", "โหมดแผนที่")}>
            <button
              type="button"
              className={`mode-btn ${mapMode === "satellite" ? "active" : ""}`}
              onClick={() => setMapMode("satellite")}
            >
              <Globe size={14} />
              <span>{L("Satellite", "ดาวเทียม")}</span>
            </button>
            <button
              type="button"
              className={`mode-btn ${mapMode === "graphic" ? "active" : ""}`}
              onClick={() => setMapMode("graphic")}
            >
              <Layers size={14} />
              <span>{L("2D Graphic", "กราฟิก 2 มิติ")}</span>
            </button>
          </div>

          <select
            aria-label={L("Filter by category", "กรองตามประเภท")}
            value={reportCategoryFilter}
            onChange={e => setReportCategoryFilter(e.target.value)}
          >
            <option value="All">{L("All Categories", "ทุกประเภท")}</option>
            <option value="Road Flooding">{L("Road Flooding", "น้ำท่วมผิวจราจร")}</option>
            <option value="Canal Overflow">{L("Canal Overflow", "น้ำคลองเอ่อล้น")}</option>
            <option value="Drainage Blockage">{L("Drainage Blockage", "ท่อระบายน้ำอุดตัน")}</option>
            <option value="Community Area">{L("Community Area", "พื้นที่ชุมชน/โรงเรียน")}</option>
          </select>

          <select
            aria-label={L("Filter by status", "กรองตามสถานะ")}
            value={reportFilter}
            onChange={e => setReportFilter(e.target.value)}
          >
            <option value="All">{L("All Statuses", "ทุกสถานะ")}</option>
            <option value="New">{L("New", "ใหม่")}</option>
            <option value="Under Verification">{L("Under Verification", "กำลังตรวจสอบ")}</option>
            <option value="Verified">{L("Verified", "ยืนยันแล้ว")}</option>
            <option value="Resolved">{L("Resolved", "แก้ไขแล้ว")}</option>
          </select>

          <label className="t" style={{ fontSize: 12 }}>
            <input
              type="checkbox"
              checked={clusterEnabled}
              onChange={e => setClusterEnabled(e.target.checked)}
            />
            {L("Cluster nearby", "จัดกลุ่มจุดใกล้เคียง")}
          </label>
        </div>
      </div>

      {mapMode === "satellite" ? (
        <div className="map-frame leaflet-wrap">
          <MapContainer
            center={DON_MUEANG_CENTER}
            zoom={14}
            minZoom={12}
            maxZoom={18}
            zoomControl={false}
            className="hk-leaflet-map traffy-leaflet"
            scrollWheelZoom
          >
            <MapTracker onReady={m => { leafletRef.current = m; }} />
            {tileConfig.url && <TileLayer url={tileConfig.url} attribution={tileConfig.attribution} />}

            {items.map(item =>
              item.type === "cluster" ? (
                <CircleMarker
                  key={item.id}
                  center={[item.lat, item.lng]}
                  radius={14}
                  pathOptions={{ color: "#FFFFFF", weight: 2, fillColor: "#123B5D", fillOpacity: 0.9 }}
                  eventHandlers={{
                    click: () => onSelectReport(item.reports[0].id)
                  }}
                >
                  <LeafletTooltip permanent direction="center" className="hk-cluster-label">
                    {item.reports.length}
                  </LeafletTooltip>
                  <Popup>
                    <div className="hk-popup">
                      <strong>{item.reports.length} {L("Reports Clustered", "รายงานในกลุ่ม")}</strong>
                      {item.reports.map(r => (
                        <div key={r.id} style={{ marginTop: 4 }}>
                          <button type="button" className="text-button" onClick={() => onSelectReport(r.id)}>
                            {r.id} · {r.severity}
                          </button>
                        </div>
                      ))}
                    </div>
                  </Popup>
                </CircleMarker>
              ) : (
                <CircleMarker
                  key={item.report.id}
                  center={[item.lat, item.lng]}
                  radius={item.report.id === selectedReportId ? 10 : 7.5}
                  pathOptions={{
                    color: item.report.id === selectedReportId ? "#123B5D" : "#FFFFFF",
                    weight: item.report.id === selectedReportId ? 3 : 2,
                    fillColor: severityColor(item.report.severity),
                    fillOpacity: 0.95
                  }}
                  eventHandlers={{
                    click: () => onSelectReport(item.report.id)
                  }}
                >
                  <LeafletTooltip direction="top">
                    {item.report.id} · {L(item.report.title, item.report.titleTh)} ({item.report.status})
                  </LeafletTooltip>
                </CircleMarker>
              )
            )}
          </MapContainer>

          <div className="map-controls-overlay">
            <button type="button" className="b icon-button" aria-label="Zoom in" onClick={() => leafletRef.current?.zoomIn()}>
              <Plus size={15} />
            </button>
            <button type="button" className="b icon-button" aria-label="Zoom out" onClick={() => leafletRef.current?.zoomOut()}>
              <Minus size={15} />
            </button>
            <button type="button" className="b icon-button" aria-label="Center" onClick={() => leafletRef.current?.setView(DON_MUEANG_CENTER, 14)}>
              <Crosshair size={15} />
            </button>
          </div>
        </div>
      ) : (
        <div className="map-frame graphic-wrap">
          <div className="graphic-viewport">
            <svg
              viewBox="0 0 640 330"
              className="map-art"
              style={{ transform: `scale(${svgZoom})`, transformOrigin: "center center", transition: "transform 180ms ease" }}
            >
              <rect width="640" height="330" fill={isDark ? "#0E1C2C" : "#E8EEF4"} />
              <path d="M366 15H624V315H384Z" fill={isDark ? "#162A42" : "#DDE5EE"} stroke={isDark ? "#2C486A" : "#CBD5E1"} />
              <path
                d="M-15 230C95 200 170 250 255 198C330 150 435 178 520 202L655 205"
                fill="none"
                stroke="#0284C7"
                strokeWidth="5"
                opacity="0.7"
              />
              <path
                d="M-15 148L210 140L420 100L655 86M336 -10L358 340M-15 276L120 250L320 232L520 198L655 188"
                fill="none"
                stroke={isDark ? "#3B5E85" : "#FFFFFF"}
                strokeWidth="4.5"
              />
              <text x="58" y="132" className="road-label">Songprapha Rd</text>
              <text x="24" y="218" className="water-label">Khlong Prem Prachakon</text>
              <text x="515" y="140" className="airport-label">DMK AIRPORT</text>

              {items.map(item =>
                item.type === "cluster" ? (
                  <g
                    key={item.id}
                    transform={`translate(${item.x} ${item.y})`}
                    style={{ cursor: "pointer" }}
                    onClick={() => onSelectReport(item.reports[0].id)}
                  >
                    <circle r="13" fill="#123B5D" stroke="#FFFFFF" strokeWidth="2" />
                    <text y="4" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="700">
                      {item.reports.length}
                    </text>
                  </g>
                ) : (
                  <g
                    key={item.report.id}
                    transform={`translate(${item.x} ${item.y})`}
                    style={{ cursor: "pointer" }}
                    onClick={() => onSelectReport(item.report.id)}
                  >
                    <title>{item.report.id} · {L(item.report.title, item.report.titleTh)}</title>
                    <circle
                      r={item.report.id === selectedReportId ? 11 : 8}
                      fill={severityColor(item.report.severity)}
                      stroke={item.report.id === selectedReportId ? "#123B5D" : "#FFFFFF"}
                      strokeWidth={item.report.id === selectedReportId ? 3 : 1.8}
                    />
                  </g>
                )
              )}
            </svg>
          </div>
          <div className="map-controls-overlay">
            <button type="button" className="b icon-button" onClick={() => setSvgZoom(z => Math.min(1.8, +(z + 0.2).toFixed(1)))}>
              <Plus size={15} />
            </button>
            <button type="button" className="b icon-button" onClick={() => setSvgZoom(z => Math.max(1, +(z - 0.2).toFixed(1)))}>
              <Minus size={15} />
            </button>
            <button type="button" className="b icon-button" onClick={() => setSvgZoom(1)}>
              <Crosshair size={15} />
            </button>
          </div>
        </div>
      )}

      <div className="map-key" style={{ marginTop: 8 }}>
        <strong>{L("Report Severity", "ระดับความรุนแรงรายงาน")}:</strong>
        <span><i style={{ background: "#EF4444" }} />{L("Critical", "วิกฤต")}</span>
        <span><i style={{ background: "#F97316" }} />{L("High", "สูง")}</span>
        <span><i style={{ background: "#EAB308" }} />{L("Moderate", "ปานกลาง")}</span>
      </div>
    </section>
  );
}
