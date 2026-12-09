import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useApp } from "../context/AppContext";
import { useFloodData } from "../hooks/useFloodData";
import { PageContainer } from "../components/layout/PageContainer";
import { StatusBadge } from "../components/common/StatusBadge";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

export function SensorsPage() {
  const { L, theme, sensorDropout, toggleSensorDropout } = useApp();
  const { forecast, liveSensors, sensorStats, sensorTrend } = useFloodData();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const isDark = theme === "dark";

  const filteredSensors = useMemo(() => {
    const q = query.trim().toLowerCase();
    return liveSensors.filter(s => {
      const matchStatus = statusFilter === "all" || s.st === statusFilter;
      const matchQuery = !q || `${s.id} ${s.loc} ${s.locTh} ${s.type}`.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [liveSensors, query, statusFilter]);

  return (
    <PageContainer
      title={L("Sensor Network & GNN Imputation", "เครือข่ายเซนเซอร์และการประมาณค่า GNN")}
      subtitle={L(
        "Simulated Don Mueang water-level and rainfall telemetry with 1D Graph Neural Network spatial imputation for missing stations",
        "เครือข่ายเซนเซอร์วัดระดับน้ำและน้ำฝนเขตดอนเมือง (ข้อมูลจำลอง) พร้อมระบบ 1D GNN ชดเชยจุดวัดที่ขาดหาย"
      )}
    >
      <div className="row" style={{ marginBottom: 14, justifyContent: "space-between" }}>
        <div className="row">
          <div className="search-input-wrap">
            <Search size={15} />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder={L("Search sensor ID or location...", "ค้นหารหัสเซนเซอร์หรือที่ตั้ง...")}
              aria-label={L("Search sensors", "ค้นหาเซนเซอร์")}
            />
          </div>

          <select
            aria-label={L("Filter by sensor status", "กรองตามสถานะเซนเซอร์")}
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="all">{L("All statuses", "ทุกสถานะ")} ({sensorStats.total})</option>
            <option value="online">{L("Online", "ปกติ")} ({sensorStats.online})</option>
            <option value="offline">{L("Offline", "ขาดการเชื่อมต่อ")} ({sensorStats.offline})</option>
            <option value="degraded">{L("Degraded", "สัญญาณอ่อน")} ({sensorStats.degraded})</option>
            <option value="maintenance">{L("Maintenance", "ซ่อมบำรุง")} ({sensorStats.maintenance})</option>
          </select>
        </div>

        <label className="t">
          <input
            type="checkbox"
            checked={sensorDropout}
            onChange={e => toggleSensorDropout(e.target.checked)}
          />
          <span>{L("Simulate sensor dropout (GNN imputation)", "จำลองเซนเซอร์ขาดหาย (ชดเชยด้วย GNN)")}</span>
        </label>
      </div>

      {forecast && (
        <div className="warn" style={{ marginTop: 0, marginBottom: 16 }}>
          <strong>{forecast.imputedSensors} / {forecast.telemetry.length}</strong>{" "}
          {L(
            `missing sensor readings estimated via 1D GNN spatial graph neighbors · Model uncertainty ±${forecast.uncertainty} cm (Simulated)`,
            `จุดวัดที่ขาดหายถูกประมาณค่าจากโครงข่ายกราฟ 1D GNN · ความไม่แน่นอน ±${forecast.uncertainty} ซม. (จำลอง)`
          )}
        </div>
      )}

      <div className="grid g2">
        <section className="card tw">
          <h2>{L("Telemetry Stations", "รายการสถานีเซนเซอร์")}</h2>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>{L("Location", "ที่ตั้ง")}</th>
                <th>{L("Type", "ประเภท")}</th>
                <th>{L("WL (m)", "ระดับน้ำ (ม.)")}</th>
                <th>{L("Rain (mm/h)", "ฝน (มม./ชม.)")}</th>
                <th>{L("Battery", "แบตฯ")}</th>
                <th>{L("Signal", "สัญญาณ")}</th>
                <th>{L("Packet", "อัปเดต")}</th>
                <th>{L("Status", "สถานะ")}</th>
              </tr>
            </thead>
            <tbody>
              {filteredSensors.length ? (
                filteredSensors.map(s => (
                  <tr key={s.id}>
                    <td>
                      <strong>{s.id}</strong>
                      {s.imputed && (
                        <div>
                          <span className="tag inf" style={{ marginTop: 2 }}>GNN Est.</span>
                        </div>
                      )}
                    </td>
                    <td>{L(s.loc, s.locTh)}</td>
                    <td>{s.type}</td>
                    <td>{s.wl}</td>
                    <td>{s.rf}</td>
                    <td>{s.bat}%</td>
                    <td>{s.sig} dBm</td>
                    <td style={{ fontFamily: "ui-monospace, monospace", fontSize: 11.5 }}>{s.age}s</td>
                    <td><StatusBadge status={s.st} label={s.st} /></td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} className="mut" style={{ textAlign: "center", padding: 20 }}>
                    {L("No sensors match your filter.", "ไม่พบเซนเซอร์ที่ตรงกับเงื่อนไข")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>

        <div className="grid" style={{ alignContent: "start" }}>
          <section className="card">
            <h2>{L("Basin Sensor Graph Topology", "ผังเครือข่ายเซนเซอร์ในลุ่มน้ำ")}</h2>
            <small className="mut">{L("Schematic 1D GNN message-passing edges along Khlong Prem Prachakon", "โครงข่ายเชื่อมโยงการประมาณค่าระหว่างเซนเซอร์")}</small>
            <svg
              viewBox="0 0 640 280"
              width="100%"
              style={{
                background: isDark ? "#0C1A29" : "#F8FAFC",
                border: "1px solid var(--bd)",
                borderRadius: 8,
                marginTop: 10
              }}
            >
              <path
                d="M-15 190C95 162 170 212 255 160C330 115 435 142 520 166L655 168"
                fill="none"
                stroke="#0284C7"
                strokeWidth="5"
                opacity="0.45"
              />
              <path
                d="M-10 118L420 84L650 74"
                fill="none"
                stroke="var(--bd-strong)"
                strokeWidth="4"
                opacity="0.7"
              />
              {liveSensors.map((s, idx) => {
                const next = liveSensors[(idx + 1) % liveSensors.length];
                return (
                  <line
                    key={`edge-${s.id}`}
                    x1={s.x}
                    y1={Math.round(s.y * 0.78)}
                    x2={next.x}
                    y2={Math.round(next.y * 0.78)}
                    stroke="var(--cy)"
                    strokeWidth="0.9"
                    strokeDasharray="3 3"
                    opacity="0.35"
                  />
                );
              })}
              {liveSensors.map(s => (
                <g key={s.id}>
                  <title>{s.id} ({s.type}) · {s.st} {s.imputed ? "· GNN Imputed" : ""}</title>
                  <circle
                    cx={s.x}
                    cy={Math.round(s.y * 0.78)}
                    r={s.imputed ? 7 : 6}
                    fill={s.st === "online" ? "#22C55E" : s.st === "offline" ? "#EF4444" : "#EAB308"}
                    stroke={s.imputed ? "#00A6C7" : "#FFFFFF"}
                    strokeWidth={s.imputed ? 2.2 : 1.5}
                  />
                </g>
              ))}
            </svg>
          </section>

          <section className="card">
            <h2>{L("Canal Level Trend — DM-S01 (Live Stream)", "แนวโน้มระดับน้ำ DM-S01 (สตรีมสด)")}</h2>
            <div style={{ width: "100%", height: 185, marginTop: 8 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sensorTrend} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--bd)" />
                  <XAxis dataKey="time" tick={{ fill: "var(--muted)", fontSize: 11 }} />
                  <YAxis tick={{ fill: "var(--muted)", fontSize: 11 }} unit=" m" />
                  <Tooltip
                    contentStyle={{
                      background: "var(--sf)",
                      border: "1px solid var(--bd-strong)",
                      borderRadius: 8,
                      fontSize: 12
                    }}
                  />
                  <Line type="monotone" dataKey="canal" name={L("Canal Level (m)", "ระดับคลอง (ม.)")} stroke="#00A6C7" strokeWidth={2.5} dot={{ r: 3.5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      </div>
    </PageContainer>
  );
}
