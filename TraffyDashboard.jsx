import React, { useState } from "react";
import { AlertCircle, CheckCircle2, Clock, FileCheck, MessageSquareWarning, PlusCircle, Radio, ShieldAlert } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { useTraffyReports } from "../../hooks/useTraffyReports";
import { HOTSPOTS } from "../../data/mockFloodMap";
import { MetricCard } from "../dashboard/MetricCard";
import { TraffyMap } from "./TraffyMap";
import { ReportList } from "./ReportList";
import { ReportDetail } from "./ReportDetail";
import { IntegrationStatus } from "./IntegrationStatus";

export function TraffyDashboard() {
  const { L, addLiveTraffyReport } = useApp();
  const {
    filteredReports,
    selectedReport,
    setSelectedReportId,
    reportFilter,
    setReportFilter,
    reportSearch,
    setReportSearch,
    counts,
    traffyIntegration,
    triggerStatusChange
  } = useTraffyReports();

  const [showForm, setShowForm] = useState(false);
  const [formState, setFormState] = useState({
    hotspotId: "H2",
    category: "Road Flooding",
    severity: "High",
    title: "",
    description: ""
  });

  const handleSubmit = e => {
    e.preventDefault();
    addLiveTraffyReport(formState);
    setFormState(prev => ({ ...prev, title: "", description: "" }));
    setShowForm(false);
  };

  return (
    <div className="traffy-dashboard">
      {/* Live Report Ingestion Bar */}
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div className="row">
          <button
            type="button"
            className="b p"
            onClick={() => setShowForm(s => !s)}
          >
            <PlusCircle size={15} />
            {showForm ? L("Close Report Form", "ปิดแบบฟอร์มแจ้งเหตุ") : L("Submit Citizen Report", "แจ้งเหตุน้ำท่วมใหม่")}
          </button>
          <button
            type="button"
            className="b"
            onClick={() => {
              const spot = HOTSPOTS[Math.floor(Math.random() * HOTSPOTS.length)];
              const sevs = ["Critical", "High", "Moderate"];
              const cats = ["Road Flooding", "Canal Overflow", "Drainage Blockage"];
              addLiveTraffyReport({
                hotspotId: spot.id,
                category: cats[Math.floor(Math.random() * cats.length)],
                severity: sevs[Math.floor(Math.random() * sevs.length)]
              });
            }}
          >
            <Radio size={15} />
            {L("Simulate Live Incoming Report", "จำลองรับรายงานเข้าใหม่สด")}
          </button>
        </div>
        <span className="tag ok">{L("Live Queue Active", "ระบบรับรายงานทำงานสด")}</span>
      </div>

      {showForm && (
        <form className="card grid" onSubmit={handleSubmit}>
          <h2>{L("New Citizen Flood Report (Traffy Fondue Feed)", "ส่งรายงานน้ำท่วมใหม่เข้าสู่ระบบ")}</h2>
          <div className="grid g3">
            <label className="settings-field">
              <span>{L("Location / Corridor", "พื้นที่ / ถนน")}</span>
              <select
                value={formState.hotspotId}
                onChange={e => setFormState(p => ({ ...p, hotspotId: e.target.value }))}
              >
                {HOTSPOTS.map(h => (
                  <option key={h.id} value={h.id}>{L(h.name, h.th)}</option>
                ))}
              </select>
            </label>

            <label className="settings-field">
              <span>{L("Category", "ประเภทปัญหา")}</span>
              <select
                value={formState.category}
                onChange={e => setFormState(p => ({ ...p, category: e.target.value }))}
              >
                <option value="Road Flooding">{L("Road Flooding", "น้ำท่วมผิวจราจร")}</option>
                <option value="Canal Overflow">{L("Canal Overflow", "น้ำคลองเอ่อล้นตลิ่ง")}</option>
                <option value="Drainage Blockage">{L("Drainage Blockage", "ท่อระบายน้ำอุดตัน")}</option>
                <option value="Community Area">{L("Community Area", "พื้นที่ชุมชน / โรงเรียน")}</option>
              </select>
            </label>

            <label className="settings-field">
              <span>{L("Severity", "ระดับความรุนแรง")}</span>
              <select
                value={formState.severity}
                onChange={e => setFormState(p => ({ ...p, severity: e.target.value }))}
              >
                <option value="Critical">{L("Critical", "วิกฤต")}</option>
                <option value="High">{L("High", "สูง")}</option>
                <option value="Moderate">{L("Moderate", "ปานกลาง")}</option>
              </select>
            </label>
          </div>

          <div className="grid g2">
            <label className="settings-field">
              <span>{L("Report Title", "หัวข้อรายงาน")}</span>
              <input
                type="text"
                required
                placeholder={L("e.g. Water rising over curb near Soi 14", "เช่น น้ำท่วมขังสูงบริเวณซอย 14")}
                value={formState.title}
                onChange={e => setFormState(p => ({ ...p, title: e.target.value }))}
              />
            </label>
            <label className="settings-field">
              <span>{L("Description", "รายละเอียดเพิ่มเติม")}</span>
              <input
                type="text"
                placeholder={L("Estimated depth, traffic impact...", "ความลึกโดยประมาณ ผลกระทบการจราจร...")}
                value={formState.description}
                onChange={e => setFormState(p => ({ ...p, description: e.target.value }))}
              />
            </label>
          </div>

          <div className="row">
            <button type="submit" className="b p">{L("Submit Report to Live Queue", "ส่งรายงานเข้าสู่คิวสด")}</button>
            <button type="button" className="b" onClick={() => setShowForm(false)}>{L("Cancel", "ยกเลิก")}</button>
          </div>
        </form>
      )}

      {/* 6 Report Overview Cards */}
      <section className="stats" aria-label={L("Traffy report summary", "สรุปสถิติรายงาน")}>
        <MetricCard
          label={L("Total Reports", "รายงานทั้งหมด")}
          value={counts.total}
          subtext={L("Don Mueang district queue", "คิวรายงานเขตดอนเมือง")}
          icon={MessageSquareWarning}
        />
        <MetricCard
          label={L("New Reports", "รายงานใหม่")}
          value={counts.newCount}
          subtext={L("Awaiting initial triage", "รอการคัดกรองเบื้องต้น")}
          tone="teal"
          icon={AlertCircle}
        />
        <MetricCard
          label={L("Under Verification", "กำลังตรวจสอบ")}
          value={counts.verifying}
          subtext={L("Cross-checking sensors", "กำลังเทียบเคียงเซนเซอร์")}
          icon={Clock}
        />
        <MetricCard
          label={L("Verified Reports", "ยืนยันแล้ว")}
          value={counts.verified}
          subtext={L("Tier-2 fusion eligible", "ใช้สอบทานข้อมูลจริง")}
          tone="ok"
          icon={FileCheck}
        />
        <MetricCard
          label={L("Critical Flood Reports", "รายงานระดับวิกฤต")}
          value={counts.critical}
          subtext={L("High-impact corridors", "จุดเสี่ยงกระทบสูง")}
          tone="risk"
          icon={ShieldAlert}
        />
        <MetricCard
          label={L("Resolved Reports", "แก้ไขแล้ว")}
          value={counts.resolved}
          subtext={L("Drainage cleared", "ระบายน้ำเรียบร้อย")}
          icon={CheckCircle2}
        />
      </section>

      {/* Report Map + Selected Report Detail */}
      <div className="traffy-main-grid">
        <TraffyMap
          reports={filteredReports}
          selectedReportId={selectedReport?.id}
          onSelectReport={setSelectedReportId}
        />
        <ReportDetail report={selectedReport} onStatusAction={triggerStatusChange} />
      </div>

      {/* Searchable Report List */}
      <ReportList
        reports={filteredReports}
        selectedReportId={selectedReport?.id}
        onSelectReport={setSelectedReportId}
        reportFilter={reportFilter}
        onFilterChange={setReportFilter}
        search={reportSearch}
        onSearchChange={setReportSearch}
      />

      {/* Integration Status Card */}
      <IntegrationStatus integration={traffyIntegration} />
    </div>
  );
}
