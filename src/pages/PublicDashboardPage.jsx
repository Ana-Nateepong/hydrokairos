import React from "react";
import { PhoneCall, ShieldAlert } from "lucide-react";
import { useApp } from "../context/AppContext";
import { HOTSPOTS, classifyDepthRisk } from "../data/mockFloodMap";
import { useFloodData } from "../hooks/useFloodData";
import { PageContainer } from "../components/layout/PageContainer";
import { StatusBadge } from "../components/common/StatusBadge";
import { FloodDepthChart } from "../components/charts/FloodDepthChart";

export function PublicDashboardPage() {
  const { L, traffyReports } = useApp();
  const { forecast, getHotspotSeries } = useFloodData();

  const premSeries = getHotspotSeries("H4") || [18, 28, 41, 52, 59, 63];
  const songSeries = getHotspotSeries("H2") || [15, 24, 36, 48, 55, 58];
  const premPeak = Math.round(Math.max(...premSeries));
  const risk = classifyDepthRisk(premPeak);

  return (
    <PageContainer
      title={L("Don Mueang Public Flood Outlook", "แดชบอร์ดคาดการณ์น้ำท่วมสำหรับประชาชน (เขตดอนเมือง)")}
      subtitle={L(
        "3-hour hyper-local street-level outlook for residents, commuters, and Don Mueang Airport travelers",
        "คาดการณ์ความลึกน้ำท่วมล่วงหน้า 3 ชั่วโมงสำหรับผู้อยู่อาศัยและผู้สัญจรเขตดอนเมือง"
      )}
      badge={<span className="lead-pill">{L("Preview", "ตัวอย่าง")}: <strong>{L("Simulated Community Outlook", "คาดการณ์จำลองล่วงหน้า")}</strong></span>}
    >
      <div className="grid g2">
        <section className="card" style={{ borderTop: `4px solid ${risk.color}` }}>
          <div className="panel-heading">
            <StatusBadge status={risk.key} label={L("Simulated 3-Hour Outlook", "คาดการณ์ล่วงหน้า 3 ชม. (จำลอง)")} />
            <ShieldAlert size={18} color={risk.color} />
          </div>
          <h2 style={{ marginTop: 8 }}>{L("Khlong Prem Prachakon & Songprapha Area", "พื้นที่คลองเปรมประชากรและถนนสรงประภา")}</h2>
          <div style={{ fontSize: 32, fontWeight: 800, color: risk.color, margin: "8px 0" }}>
            {premPeak} cm <span style={{ fontSize: 14, fontWeight: 600, color: "var(--tx2)" }}>{L("est. peak depth", "ความลึกสูงสุดคาดการณ์")}</span>
          </div>
          <FloodDepthChart values={premSeries} uncertainty={forecast?.uncertainty ?? 0} height={185} />
        </section>

        <section className="card">
          <h2>{L("Corridors to Watch (Next 3 Hours)", "เส้นทางที่ควรเฝ้าระวังใน 3 ชั่วโมงข้างหน้า")}</h2>
          <div className="tw" style={{ marginTop: 10 }}>
            <table>
              <thead>
                <tr>
                  <th>{L("Location", "พื้นที่")}</th>
                  <th>{L("Est. Peak", "คาดการณ์สูงสุด")}</th>
                  <th>{L("Advisory", "คำแนะนำ")}</th>
                </tr>
              </thead>
              <tbody>
                {HOTSPOTS.map(h => {
                  const s = getHotspotSeries(h.id);
                  const pk = s ? Math.round(Math.max(...s)) : h.peakRef;
                  const r = classifyDepthRisk(pk);
                  return (
                    <tr key={h.id}>
                      <td><strong>{L(h.name, h.th)}</strong></td>
                      <td>{pk} cm</td>
                      <td><StatusBadge status={r.key} label={L(r.en, r.th)} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <div className="grid g2" style={{ marginTop: 16 }}>
        <section className="card">
          <h2>{L("Resident Preparedness Checklist", "คำแนะนำการเตรียมตัวก่อนฝนตกหนัก")}</h2>
          <ul style={{ margin: "10px 0 0", paddingLeft: 18, color: "var(--tx2)", lineHeight: 1.75 }}>
            <li>{L("Move vehicles from Songprapha Rd and Chert Wudthakat low-lying lanes to higher ground.", "เคลื่อนย้ายรถยนต์จากจุดลุ่มต่ำถนนสรงประภาและซอยเชิดวุฒากาศขึ้นที่สูง")}</li>
            <li>{L("Allow extra travel time to Don Mueang International Airport (DMK) via Vibhavadi-Rangsit Tollway.", "เผื่อเวลาเดินทางไปยังท่าอากาศยานดอนเมืองและเลือกใช้ทางยกระดับวิภาวดีรังสิต")}</li>
            <li>{L("Charge mobile phones, prepare drinking water, flashlights, and essential medication.", "ชาร์จแบตเตอรี่โทรศัพท์ เตรียมน้ำดื่ม ไฟฉาย และยาจำเป็น")}</li>
            <li style={{ fontWeight: 700, color: "var(--tx)" }}>
              <PhoneCall size={13} style={{ verticalAlign: "middle", marginRight: 5 }} />
              {L("Emergency Hotline: 1784 (DDPM) · 1555 (BMA Flood Center)", "สายด่วนฉุกเฉิน: 1784 (ปภ.) · 1555 (กทม.)")}
            </li>
          </ul>
        </section>

        <section className="card">
          <h2>{L("Recent Community Flood Reports (Traffy Fondue Preview)", "รายงานสถานการณ์ล่าสุดจากประชาชน (ตัวอย่าง)")}</h2>
          <div className="warning-list" style={{ marginTop: 8 }}>
            {traffyReports.slice(0, 3).map(r => (
              <div className="warning-row" key={r.id}>
                <div className="warning-row-top">
                  <StatusBadge status={r.severity} label={r.severity} />
                  <StatusBadge status={r.status} label={r.status} />
                </div>
                <strong>{L(r.title, r.titleTh)}</strong>
                <small>{L(r.location, r.locationTh)} · {r.submittedAt}</small>
              </div>
            ))}
          </div>
        </section>
      </div>
    </PageContainer>
  );
}
