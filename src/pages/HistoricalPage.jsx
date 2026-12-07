import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { useApp } from "../context/AppContext";
import {
  HISTORICAL_HOTSPOT_COMPARISON,
  HISTORICAL_MONTHLY_SERIES,
  HISTORICAL_RAINFALL_EVENTS
} from "../data/mockHistorical";
import { PageContainer } from "../components/layout/PageContainer";

export function HistoricalPage() {
  const { L } = useApp();

  return (
    <PageContainer
      title={L("Historical Flood & Rainfall Analysis", "วิเคราะห์เหตุการณ์น้ำท่วมและปริมาณฝนย้อนหลัง")}
      subtitle={L(
        "Don Mueang historical rainfall trends, canal levels, hotspot severity comparisons, and the Nov 2025 Songprapha 131.5 mm case study",
        "สถิติปริมาณฝนย้อนหลัง ระดับน้ำคลอง เปรียบเทียบจุดเสี่ยง และกรณีศึกษาเหตุการณ์น้ำท่วมถนนสรงประภา 131.5 มม. (พ.ย. 2025)"
      )}
      badge={<span className="lead-pill">{L("Archive", "คลังข้อมูล")}: <strong>{L("Don Mueang Basin", "ลุ่มน้ำดอนเมือง")}</strong></span>}
    >
      {/* Nov 2025 Case Study Highlight */}
      <div className="warn" style={{ marginTop: 0, marginBottom: 16 }}>
        <strong>{L("Don Mueang Design Bottleneck Case Study (Nov 2025)", "กรณีศึกษาข้อจำกัดระบบระบายน้ำดอนเมือง (พฤศจิกายน 2025)")}</strong>:{" "}
        {L(
          "BMA drainage pipes in Don Mueang are designed for 60–80 mm rainfall events. During the Nov 2025 Songprapha storm, 131.5 mm fell (+51.5 mm / +64% over capacity), causing rapid street-level flooding that legacy 3–6 hour CFD models could not warn against in time.",
          "โครงข่ายท่อระบายน้ำเดิมรองรับฝนได้ประมาณ 60–80 มม. ในเหตุการณ์พ.ย. 2025 ฝนตกหนักถึง 131.5 มม. (เกินขีดจำกัด +51.5 มม. หรือ +64%) ทำให้แบบจำลองดั้งเดิมที่ใช้เวลาคำนวณ 3–6 ชม. ไม่ทันต่อเหตุการณ์"
        )}
      </div>

      <div className="grid g2">
        <section className="card">
          <h2>{L("Monthly Rainfall & Canal Peak Trend", "ปริมาณฝนรายเดือนและระดับน้ำสูงสุด")}</h2>
          <div style={{ width: "100%", height: 230, marginTop: 10 }}>
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={HISTORICAL_MONTHLY_SERIES} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--bd)" />
                <XAxis dataKey="month" tick={{ fill: "var(--muted)", fontSize: 11 }} />
                <YAxis yAxisId="left" tick={{ fill: "var(--muted)", fontSize: 11 }} unit=" mm" />
                <YAxis yAxisId="right" orientation="right" tick={{ fill: "var(--muted)", fontSize: 11 }} unit=" cm" />
                <Tooltip contentStyle={{ background: "var(--sf)", border: "1px solid var(--bd-strong)", borderRadius: 8, fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar yAxisId="left" dataKey="rainMm" name={L("Monthly Rain (mm)", "ฝนสะสม (มม.)")} fill="#1677B8" radius={[4, 4, 0, 0]} />
                <Line yAxisId="right" type="monotone" dataKey="maxDepthCm" name={L("Max Flood Depth (cm)", "ความลึกสูงสุด (ซม.)")} stroke="#EF4444" strokeWidth={2.4} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card">
          <h2>{L("Hotspot Depth Comparison Across Events (cm)", "เปรียบเทียบความลึกน้ำท่วมรายจุดเสี่ยง (ซม.)")}</h2>
          <div style={{ width: "100%", height: 230, marginTop: 10 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={HISTORICAL_HOTSPOT_COMPARISON} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--bd)" />
                <XAxis dataKey="name" tick={{ fill: "var(--muted)", fontSize: 10.5 }} />
                <YAxis tick={{ fill: "var(--muted)", fontSize: 11 }} unit=" cm" />
                <Tooltip contentStyle={{ background: "var(--sf)", border: "1px solid var(--bd-strong)", borderRadius: 8, fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="nov2025Cm" name="Nov 2025 (131.5 mm)" fill="#EF4444" radius={[3, 3, 0, 0]} />
                <Bar dataKey="sep2025Cm" name="Sep 2025 (94.0 mm)" fill="#F97316" radius={[3, 3, 0, 0]} />
                <Bar dataKey="aug2025Cm" name="Aug 2025 (78.5 mm)" fill="#00A6C7" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section className="card tw" style={{ marginTop: 16 }}>
        <h2>{L("Notable Flood Event Timeline", "ลำดับเหตุการณ์น้ำท่วมสำคัญ")}</h2>
        <table>
          <thead>
            <tr>
              <th>{L("Event", "เหตุการณ์")}</th>
              <th>{L("Primary Corridor", "พื้นที่หลัก")}</th>
              <th>{L("Rainfall vs 80 mm Cap", "ปริมาณฝนเทียบ 80 มม.")}</th>
              <th>{L("Peak Depth", "ความลึกสูงสุด")}</th>
              <th>{L("Summary", "รายละเอียด")}</th>
            </tr>
          </thead>
          <tbody>
            {HISTORICAL_RAINFALL_EVENTS.map(ev => (
              <tr key={ev.id}>
                <td style={{ whiteSpace: "nowrap" }}><strong>{L(ev.date, ev.dateTh)}</strong></td>
                <td>{L(ev.location, ev.locationTh)}</td>
                <td>
                  <strong>{ev.rainfallMm} mm</strong>{" "}
                  {ev.excessPct > 0 && <span className="tag cr">+{ev.excessPct}%</span>}
                </td>
                <td><strong>{ev.peakDepthCm} cm</strong></td>
                <td>{L(ev.noteEn, ev.noteTh)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </PageContainer>
  );
}
