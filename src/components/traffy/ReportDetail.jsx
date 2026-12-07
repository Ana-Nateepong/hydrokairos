import React from "react";
import { CheckCircle2, Clock, Cpu, MapPin, ShieldAlert, XCircle } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { useFloodData } from "../../hooks/useFloodData";
import { StatusBadge } from "../common/StatusBadge";

export function ReportDetail({ report, onStatusAction }) {
  const { L } = useApp();
  const { liveSensors, getHotspotSeries, forecastStep } = useFloodData();

  if (!report) {
    return (
      <section className="card">
        <p className="mut">{L("Select a Traffy Fondue report from the map or table to inspect details.", "เลือกรายงานจากแผนที่หรือตารางเพื่อดูรายละเอียด")}</p>
      </section>
    );
  }

  const relatedSensorData = liveSensors.filter(s => report.relatedSensors?.includes(s.id));
  const hotspotSeries = getHotspotSeries(report.hotspotId);
  const predictedAtStep = hotspotSeries ? Math.round(hotspotSeries[forecastStep]) : report.aiFusion?.predictedDepthCm;

  return (
    <section className="card traffy-detail-card">
      <div className="panel-heading">
        <div>
          <span className="tag inf" style={{ marginBottom: 6 }}>
            {L("Traffy Fondue Integration", "ข้อมูลจาก Traffy Fondue")}
          </span>
          <h2>{report.id} · {L(report.title, report.titleTh)}</h2>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <StatusBadge status={report.severity} label={report.severity} />
          <StatusBadge status={report.status} label={report.status} />
        </div>
      </div>

      <div className="traffy-detail-layout">
        {/* Left: Citizen Report Info & Photo */}
        <div className="traffy-detail-col">
          <div className="traffy-photo-box">
            <img src={report.imageUrl} alt={L(report.title, report.titleTh)} />
          </div>

          <dl className="detail-meta-list" style={{ marginTop: 12 }}>
            <div>
              <dt><MapPin size={13} /> {L("Location & Coordinates", "สถานที่และพิกัด")}</dt>
              <dd>{L(report.location, report.locationTh)} ({report.lat.toFixed(4)}°N, {report.lng.toFixed(4)}°E)</dd>
            </div>
            <div>
              <dt><Clock size={13} /> {L("Submission Time", "เวลาที่แจ้ง")}</dt>
              <dd>{report.submittedAt} ({L("Updated", "อัปเดต")}: {report.lastUpdated})</dd>
            </div>
            <div>
              <dt>{L("Category & Source", "ประเภทและแหล่งข้อมูล")}</dt>
              <dd>{L(report.category, report.categoryTh)} · {report.source}</dd>
            </div>
          </dl>

          <div className="traffy-desc-box">
            <strong>{L("Citizen Description", "รายละเอียดจากประชาชน")}</strong>
            <p>{L(report.description, report.descriptionTh)}</p>
          </div>
        </div>

        {/* Right: Sensors, AI Data Fusion Assessment & Workflow Actions */}
        <div className="traffy-detail-col">
          <div className="fusion-panel">
            <div className="fusion-header">
              <Cpu size={16} color="var(--cy)" />
              <strong>{L("HydroKairos AI Data Fusion Assessment (Illustrative)", "การผสานข้อมูล AI หลายแหล่ง (ค่าประมาณจำลอง)")}</strong>
            </div>
            <p className="mut" style={{ fontSize: 12.5, marginTop: 4 }}>
              {L(report.aiFusion.summaryEn, report.aiFusion.summaryTh)}
            </p>

            <div className="fusion-kpis">
              <div>
                <span>{L("Nearby Sensor Est.", "ค่าเซนเซอร์ใกล้เคียง")}</span>
                <strong>{report.aiFusion.nearbySensorDepthCm} cm</strong>
              </div>
              <div>
                <span>{L("AI Predicted Depth", "ความลึก AI คาดการณ์")}</span>
                <strong>{predictedAtStep} cm</strong>
              </div>
              <div>
                <span>{L("Fusion Consistency (Sim)", "ความสอดคล้องจำลอง")}</span>
                <strong>{report.aiFusion.confidencePct}%</strong>
              </div>
            </div>

            <div className="fusion-checks">
              <span className={`tag ${report.aiFusion.consistentWithSensors ? "ok" : "wn"}`}>
                {report.aiFusion.consistentWithSensors
                  ? L("Consistent with nearby sensor readings", "สอดคล้องกับข้อมูลเซนเซอร์ใกล้เคียง")
                  : L("Diverges from sensor — localized pooling possible", "แตกต่างจากเซนเซอร์ — อาจเป็นน้ำขังเฉพาะจุด")}
              </span>
              {report.aiFusion.needsAdditionalVerification && (
                <span className="tag dg">
                  <ShieldAlert size={11} /> {L("Additional verification recommended", "แนะนำตรวจสอบเพิ่มเติม")}
                </span>
              )}
            </div>
            <small className="mut" style={{ display: "block", marginTop: 8 }}>
              {L(
                "AI data fusion cross-references citizen reports against nearby telemetry and 2D FNO predictions to assist operator triage.",
                "ระบบผสานข้อมูล AI เทียบเคียงรายงานประชาชนกับค่าตรวจวัดจากเซนเซอร์และการพยากรณ์ 2D FNO เพื่อช่วยคัดกรอง"
              )}
            </small>
          </div>

          <div className="related-sensors-box">
            <strong>{L("Related Telemetry Sensors", "เซนเซอร์ที่เกี่ยวข้องในรัศมี")}</strong>
            <div className="sensor-chips">
              {relatedSensorData.map(s => (
                <div key={s.id} className="sensor-mini-card">
                  <b>{s.id}</b>
                  <StatusBadge status={s.st} label={s.st} />
                  <span>WL {s.wl} m · {s.rf} mm/h</span>
                </div>
              ))}
            </div>
          </div>

          <div className="traffy-actions-box">
            <strong>{L("Verification & Triage Actions", "การจัดการและยืนยันสถานะ")}</strong>
            <div className="row" style={{ marginTop: 8 }}>
              <button
                type="button"
                className="b"
                disabled={report.status === "Under Verification"}
                onClick={() => onStatusAction(report, "Under Verification")}
              >
                {L("Mark as Under Verification", "กำลังตรวจสอบ")}
              </button>
              <button
                type="button"
                className="b p"
                disabled={report.status === "Verified"}
                onClick={() => onStatusAction(report, "Verified")}
              >
                <CheckCircle2 size={14} />
                {L("Confirm Report", "ยืนยันรายงาน")}
              </button>
              <button
                type="button"
                className="b"
                disabled={report.status === "Resolved"}
                onClick={() => onStatusAction(report, "Resolved")}
              >
                {L("Mark as Resolved", "แก้ไขแล้ว")}
              </button>
              <button
                type="button"
                className="b danger-outline-btn"
                disabled={report.status === "Rejected"}
                onClick={() => onStatusAction(report, "Rejected")}
              >
                <XCircle size={14} />
                {L("Reject Report", "ปฏิเสธรายงาน")}
              </button>
            </div>
          </div>

          <div className="traffy-history-box">
            <strong>{L("Activity History", "ประวัติการดำเนินการ")}</strong>
            <ul>
              {(report.history || []).map((item, idx) => (
                <li key={idx}>
                  <time>{item.time}</time>
                  <b>{item.actor}</b>
                  <span>{item.note}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
