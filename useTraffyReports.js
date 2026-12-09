import { useMemo } from "react";
import { useApp } from "../context/AppContext";

export function useTraffyReports() {
  const {
    traffyReports,
    selectedReportId,
    setSelectedReportId,
    reportFilter,
    setReportFilter,
    reportCategoryFilter,
    setReportCategoryFilter,
    reportSearch,
    setReportSearch,
    traffyIntegration,
    applyTraffyStatus,
    requestConfirmation,
    L
  } = useApp();

  const counts = useMemo(
    () => ({
      total: traffyReports.length,
      newCount: traffyReports.filter(r => r.status === "New").length,
      verifying: traffyReports.filter(r => r.status === "Under Verification").length,
      verified: traffyReports.filter(r => r.status === "Verified").length,
      critical: traffyReports.filter(r => r.severity === "Critical").length,
      resolved: traffyReports.filter(r => r.status === "Resolved").length
    }),
    [traffyReports]
  );

  const filteredReports = useMemo(() => {
    const q = reportSearch.trim().toLowerCase();
    return traffyReports.filter(r => {
      if (reportFilter !== "All") {
        if (["New", "Under Verification", "Verified", "Resolved", "Rejected"].includes(reportFilter)) {
          if (r.status !== reportFilter) return false;
        } else if (["Critical", "High", "Moderate"].includes(reportFilter)) {
          if (r.severity !== reportFilter) return false;
        }
      }
      if (reportCategoryFilter !== "All" && r.category !== reportCategoryFilter) {
        return false;
      }
      if (!q) return true;
      const haystack = `${r.id} ${r.title} ${r.titleTh} ${r.location} ${r.locationTh} ${r.description} ${r.category}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [traffyReports, reportFilter, reportCategoryFilter, reportSearch]);

  const selectedReport = useMemo(
    () => traffyReports.find(r => r.id === selectedReportId) || filteredReports[0] || null,
    [traffyReports, selectedReportId, filteredReports]
  );

  const triggerStatusChange = (report, nextStatus) => {
    const requireConfirm = ["Verified", "Resolved", "Rejected"].includes(nextStatus);
    if (!requireConfirm) {
      applyTraffyStatus(report.id, nextStatus);
      return;
    }
    requestConfirmation({
      title: L(`Confirm status update: ${nextStatus}`, `ยืนยันการเปลี่ยนสถานะ: ${nextStatus}`),
      message: L(
        `Update report ${report.id} (${report.location}) to "${nextStatus}"?`,
        `ต้องการอัปเดตสถานะรายงาน ${report.id} เป็น "${nextStatus}" ใช่หรือไม่?`
      ),
      confirmLabel: L("Confirm Update", "ยืนยัน"),
      cancelLabel: L("Cancel", "ยกเลิก"),
      tone: nextStatus === "Rejected" ? "dg" : "p",
      onConfirm: () => applyTraffyStatus(report.id, nextStatus)
    });
  };

  return {
    traffyReports,
    filteredReports,
    selectedReport,
    selectedReportId,
    setSelectedReportId,
    reportFilter,
    setReportFilter,
    reportCategoryFilter,
    setReportCategoryFilter,
    reportSearch,
    setReportSearch,
    counts,
    traffyIntegration,
    triggerStatusChange
  };
}
