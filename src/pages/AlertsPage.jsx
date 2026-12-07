import React, { useMemo, useState } from "react";
import { CheckCircle2, Search, Send } from "lucide-react";
import { useApp } from "../context/AppContext";
import { PageContainer } from "../components/layout/PageContainer";
import { StatusBadge } from "../components/common/StatusBadge";

const SEVERITY_FILTERS = ["All", "Critical", "High", "Moderate"];

export function AlertsPage() {
  const { L, alerts, acknowledgeAlert, acknowledgeAllAlerts, notify } = useApp();
  const [sevFilter, setSevFilter] = useState("All");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return alerts.filter(a => {
      const matchSev = sevFilter === "All" || a.sev === sevFilter;
      const matchQ = !q || `${a.loc} ${a.locTh} ${a.ev} ${a.act}`.toLowerCase().includes(q);
      return matchSev && matchQ;
    });
  }, [alerts, sevFilter, search]);

  const topAlert = alerts[0];

  return (
    <PageContainer
      title={L("Alerts & Notifications", "การแจ้งเตือนและประกาศล่วงหน้า")}
      subtitle={L(
        "Simulated threshold warnings generated from 2D FNO + 1D GNN forecast depth and lead times",
        "คำเตือนระดับความลึกน้ำท่วมล่วงหน้าจากผลจำลอง 2D FNO + 1D GNN"
      )}
    >
      <div className="row" style={{ marginBottom: 14, justifyContent: "space-between" }}>
        <div className="filter-pills">
          {SEVERITY_FILTERS.map(f => (
            <button
              key={f}
              type="button"
              className="b"
              aria-pressed={sevFilter === f}
              onClick={() => setSevFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="row">
          <div className="search-input-wrap">
            <Search size={15} />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={L("Search location or action...", "ค้นหาสถานที่หรือคำแนะนำ...")}
            />
          </div>
          {alerts.some(a => !a.ack) && (
            <button type="button" className="b p" onClick={acknowledgeAllAlerts}>
              <CheckCircle2 size={14} /> {L("Acknowledge All", "รับทราบทั้งหมด")}
            </button>
          )}
        </div>
      </div>

      <div className="grid g2">
        <section className="card tw">
          <h2>{L("Active Forecast Alerts (Simulated)", "รายการแจ้งเตือนล่วงหน้า (จำลอง)")}</h2>
          <table>
            <thead>
              <tr>
                <th>{L("Severity", "ระดับ")}</th>
                <th>{L("Location", "สถานที่")}</th>
                <th>{L("Lead Time", "ล่วงหน้า")}</th>
                <th>{L("Peak Depth", "ความลึกสูงสุด")}</th>
                <th>{L("Recommended Action", "การรับมือ")}</th>
                <th>{L("Status", "สถานะ")}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length ? (
                filtered.map(a => (
                  <tr key={a.id}>
                    <td><StatusBadge status={a.sev} label={a.sev} /></td>
                    <td>
                      <strong>{L(a.loc, a.locTh)}</strong>
                      <div className="mut" style={{ fontSize: 11.5 }}>{L(a.ev, a.evTh)}</div>
                    </td>
                    <td>{a.t}</td>
                    <td><strong>{a.d} cm</strong></td>
                    <td>{L(a.act, a.actTh)}</td>
                    <td>
                      {a.ack ? (
                        <span className="tag ok">
                          <CheckCircle2 size={12} /> {L("Acknowledged", "รับทราบแล้ว")}
                        </span>
                      ) : (
                        <button type="button" className="b" onClick={() => acknowledgeAlert(a.id)}>
                          {L("Acknowledge", "รับทราบ")}
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="mut" style={{ textAlign: "center", padding: 20 }}>
                    {L("No alerts match your current filters.", "ไม่พบการแจ้งเตือนตามเงื่อนไขที่เลือก")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>

        <section className="card">
          <h2>{L("Bilingual Citizen Dispatch Preview", "ตัวอย่างข้อความแจ้งเตือนประชาชน (TH + EN)")}</h2>
          <small className="mut">{L("Preview only — no external SMS/Line broadcast connected", "โหมดตัวอย่าง — ยังไม่เชื่อมต่อระบบส่งข้อความจริง")}</small>

          {topAlert ? (
            <div style={{ marginTop: 12 }}>
              <div className="warn">
                <strong>EN</strong> — HydroKairos Pre-Flood Advisory ({topAlert.loc}): Modeled peak depth{" "}
                <b>{topAlert.d} cm</b> reaching {topAlert.sev.toLowerCase()} level in {topAlert.t}. {topAlert.act}.
              </div>
              <div className="warn">
                <strong>TH</strong> — แจ้งเตือนน้ำท่วมล่วงหน้า ({topAlert.locTh}): คาดการณ์ระดับน้ำสูงสุด{" "}
                <b>{topAlert.d} ซม.</b> ภายใน {topAlert.t} ({topAlert.actTh})
              </div>
              <button
                type="button"
                className="b p"
                style={{ marginTop: 8 }}
                onClick={() =>
                  notify(L("Simulated bilingual warning preview dispatched", "ส่งตัวอย่างข้อความแจ้งเตือนจำลองแล้ว (TH + EN)"))
                }
              >
                <Send size={14} /> {L("Dispatch Simulated Alert Preview", "ส่งตัวอย่างคำเตือนจำลอง")}
              </button>
            </div>
          ) : (
            <p className="mut" style={{ marginTop: 12 }}>
              {L("No modeled flood thresholds exceeded.", "ยังไม่พบระดับน้ำที่เกินเกณฑ์แจ้งเตือน")}
            </p>
          )}
        </section>
      </div>
    </PageContainer>
  );
}
