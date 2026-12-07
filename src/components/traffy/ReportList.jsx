import React from "react";
import { Image as ImageIcon, Search } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { StatusBadge } from "../common/StatusBadge";

const FILTER_OPTIONS = [
  { key: "All", en: "All Reports", th: "ทั้งหมด" },
  { key: "New", en: "New", th: "ใหม่" },
  { key: "Under Verification", en: "Under Verification", th: "กำลังตรวจสอบ" },
  { key: "Verified", en: "Verified", th: "ยืนยันแล้ว" },
  { key: "Resolved", en: "Resolved", th: "แก้ไขแล้ว" },
  { key: "Critical", en: "Critical", th: "วิกฤต" },
  { key: "High", en: "High", th: "สูง" },
  { key: "Moderate", en: "Moderate", th: "ปานกลาง" }
];

export function ReportList({
  reports,
  selectedReportId,
  onSelectReport,
  reportFilter,
  onFilterChange,
  search,
  onSearchChange
}) {
  const { L } = useApp();

  return (
    <section className="card">
      <div className="panel-heading" style={{ flexWrap: "wrap", gap: 10 }}>
        <div>
          <h2>{L("Citizen Report Queue", "รายการแจ้งเหตุภาคประชาชน")}</h2>
          <small className="mut">
            {reports.length} {L("matching reports · click a row to inspect AI data fusion", "รายการที่ตรงกับตัวกรอง · คลิกเพื่อดูรายละเอียด")}
          </small>
        </div>

        <div className="search-input-wrap">
          <Search size={15} />
          <input
            type="text"
            value={search}
            onChange={e => onSearchChange(e.target.value)}
            placeholder={L("Search ID, location, keyword...", "ค้นหารหัส, สถานที่, คำสำคัญ...")}
            aria-label={L("Search Traffy reports", "ค้นหารายงาน Traffy Fondue")}
          />
        </div>
      </div>

      <div className="filter-pills" role="group" aria-label={L("Report filters", "ตัวกรองรายงาน")}>
        {FILTER_OPTIONS.map(opt => (
          <button
            key={opt.key}
            type="button"
            className="b"
            aria-pressed={reportFilter === opt.key}
            onClick={() => onFilterChange(opt.key)}
          >
            {L(opt.en, opt.th)}
          </button>
        ))}
      </div>

      <div className="tw" style={{ marginTop: 12 }}>
        <table>
          <thead>
            <tr>
              <th>{L("Report ID", "รหัส")}</th>
              <th>{L("Report Title & Location", "หัวข้อและสถานที่")}</th>
              <th>{L("Category", "ประเภท")}</th>
              <th>{L("Severity", "ความรุนแรง")}</th>
              <th>{L("Status", "สถานะ")}</th>
              <th>{L("Submitted / Updated", "เวลาแจ้ง / อัปเดต")}</th>
              <th>{L("Source", "แหล่งที่มา")}</th>
              <th>{L("Action", "จัดการ")}</th>
            </tr>
          </thead>
          <tbody>
            {reports.length ? (
              reports.map(r => {
                const isSelected = r.id === selectedReportId;
                return (
                  <tr
                    key={r.id}
                    className={isSelected ? "selected-row" : ""}
                    style={{ cursor: "pointer" }}
                    onClick={() => onSelectReport(r.id)}
                  >
                    <td>
                      <strong>{r.id}</strong>
                      <div className="mut" style={{ fontSize: 11 }}>
                        {r.lat.toFixed(4)}, {r.lng.toFixed(4)}
                      </div>
                    </td>
                    <td style={{ minWidth: 230 }}>
                      <div style={{ fontWeight: 600 }}>{L(r.title, r.titleTh)}</div>
                      <div className="mut" style={{ fontSize: 11.5 }}>{L(r.location, r.locationTh)}</div>
                      <div className="mut" style={{ fontSize: 11, marginTop: 2 }}>
                        {L(r.description, r.descriptionTh).slice(0, 72)}...
                      </div>
                    </td>
                    <td>{L(r.category, r.categoryTh)}</td>
                    <td><StatusBadge status={r.severity} label={r.severity} /></td>
                    <td><StatusBadge status={r.status} label={r.status} /></td>
                    <td style={{ whiteSpace: "nowrap", fontSize: 11.5 }}>
                      <div>{r.submittedAt}</div>
                      <div className="mut">{r.lastUpdated}</div>
                    </td>
                    <td style={{ fontSize: 11.5 }}>
                      <div>{r.source}</div>
                      <span className="tag" style={{ marginTop: 3 }}>
                        <ImageIcon size={11} /> {L("Photo", "ภาพ")}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="b"
                        onClick={e => {
                          e.stopPropagation();
                          onSelectReport(r.id);
                        }}
                      >
                        {L("View Details", "ดูรายละเอียด")}
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={8} className="mut" style={{ textAlign: "center", padding: 24 }}>
                  {L("No citizen reports match your current filter criteria.", "ไม่พบรายงานที่ตรงกับเงื่อนไขการค้นหา")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
