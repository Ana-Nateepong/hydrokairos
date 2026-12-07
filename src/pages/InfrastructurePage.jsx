import React from "react";
import { useApp } from "../context/AppContext";
import { PageContainer } from "../components/layout/PageContainer";
import { StatusBadge } from "../components/common/StatusBadge";

export function InfrastructurePage() {
  const { L, pumps, dispatchSimulatedPump, gates, setSimulatedGateOpening, canals } = useApp();

  return (
    <PageContainer
      title={L("Pumps & Floodgates Control", "สถานีสูบน้ำและประตูระบายน้ำ")}
      subtitle={L(
        "Monitor pumping capacity, power consumption, floodgate openings, and RL pre-drainage suggestions",
        "ติดตามสถานะเครื่องสูบน้ำ กำลังไฟฟ้า ระดับเปิดประตูระบายน้ำ และคำแนะนำจาก RL Agent"
      )}
    >
      <div className="warn" style={{ marginTop: 0, marginBottom: 16 }}>
        <strong>{L("Simulation Mode Only", "โหมดจำลองเท่านั้น")}</strong> —{" "}
        {L(
          "Pump dispatches and floodgate sliders test pre-drainage adjustments inside the frontend simulation. No real physical SCADA equipment is connected.",
          "การสั่งเดินเครื่องสูบและปรับระดับประตูน้ำเป็นการจำลองในหน้าจอเท่านั้น ไม่ได้เชื่อมต่ออุปกรณ์จริง"
        )}
      </div>

      <div className="grid g2">
        <section className="card tw">
          <h2>{L("Pumping Stations", "สถานีสูบน้ำ")}</h2>
          <table>
            <thead>
              <tr>
                <th>{L("Station", "สถานี")}</th>
                <th>{L("Status", "สถานะ")}</th>
                <th>{L("Cap / Max (m³/s)", "อัตราสูบ (ลบ.ม./วิ)")}</th>
                <th>{L("Power (kW)", "กำลังไฟ")}</th>
                <th>{L("RL Recommendation", "คำแนะนำ RL")}</th>
              </tr>
            </thead>
            <tbody>
              {pumps.map(p => (
                <tr key={p.id}>
                  <td>
                    <strong>{p.id}</strong>
                    <div className="mut" style={{ fontSize: 11.5 }}>{L(p.name, p.th)}</div>
                  </td>
                  <td><StatusBadge status={p.st} label={p.st} /></td>
                  <td>
                    <strong>{p.cap}</strong> / {p.max}
                    <div className="bar">
                      <i style={{ width: `${(p.cap / p.max) * 100}%`, background: "var(--cy)" }} />
                    </div>
                  </td>
                  <td>{p.kw} kW</td>
                  <td>
                    <div style={{ fontSize: 12 }}>{L(p.rec, p.recTh)}</div>
                    {p.st !== "Maintenance" && (
                      <div className="row" style={{ marginTop: 6 }}>
                        <button
                          type="button"
                          className="b"
                          onClick={() => dispatchSimulatedPump(p.id, "boost")}
                        >
                          {p.st === "Running"
                            ? L("Boost 85%", "เร่งสูบ 85%")
                            : L("Start Pump", "เปิดเครื่องสูบ")}
                        </button>
                        {p.st === "Running" && (
                          <button
                            type="button"
                            className="b"
                            onClick={() => dispatchSimulatedPump(p.id, "stop")}
                          >
                            {L("Standby", "พักเครื่อง")}
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="card tw">
          <h2>{L("Floodgates", "ประตูระบายน้ำ")}</h2>
          <table>
            <thead>
              <tr>
                <th>{L("Gate", "ประตูน้ำ")}</th>
                <th>{L("Opening %", "ระดับเปิด")}</th>
                <th>{L("Up / Down (m)", "เหนือ/ท้ายน้ำ")}</th>
                <th>{L("Sim Control", "ปรับระดับ (จำลอง)")}</th>
              </tr>
            </thead>
            <tbody>
              {gates.map(g => (
                <tr key={g.id}>
                  <td>
                    <strong>{g.id}</strong>
                    <div className="mut" style={{ fontSize: 11.5 }}>{L(g.name, g.th)}</div>
                  </td>
                  <td>
                    <strong>{g.op}%</strong>
                    <div className="bar">
                      <i style={{ width: `${g.op}%`, background: "var(--pr)" }} />
                    </div>
                  </td>
                  <td>{g.up} m / {g.dn} m</td>
                  <td style={{ minWidth: 150 }}>
                    <div className="mut" style={{ fontSize: 11.5, marginBottom: 4 }}>{L(g.rec, g.recTh)}</div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={g.op}
                      aria-label={`${g.id} opening percentage`}
                      onChange={e => setSimulatedGateOpening(g.id, e.target.value)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <section className="card tw" style={{ marginTop: 16 }}>
        <h2>{L("Primary Drainage Canals", "คลองและทางระบายน้ำหลัก")}</h2>
        <table>
          <thead>
            <tr>
              <th>{L("Waterway", "สายน้ำ / ท่อหลัก")}</th>
              <th>{L("Capacity Fill", "ปริมาณน้ำเทียบความจุ")}</th>
              <th>{L("Water Level", "ระดับน้ำ")}</th>
              <th>{L("Trend", "สถานะ")}</th>
            </tr>
          </thead>
          <tbody>
            {canals.map(c => (
              <tr key={c.id}>
                <td><strong>{L(c.name, c.th)}</strong></td>
                <td style={{ minWidth: 160 }}>
                  {c.capacityPct}%
                  <div className="bar">
                    <i style={{ width: `${c.capacityPct}%`, background: c.tone === "wn" ? "#F97316" : "var(--cy)" }} />
                  </div>
                </td>
                <td>{c.levelM} m</td>
                <td><StatusBadge tone={c.tone} label={L(c.status, c.statusTh)} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </PageContainer>
  );
}
