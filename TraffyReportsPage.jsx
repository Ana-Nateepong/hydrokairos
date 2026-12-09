import React from "react";
import { useApp } from "../context/AppContext";
import { PageContainer } from "../components/layout/PageContainer";
import { TraffyDashboard } from "../components/traffy/TraffyDashboard";

export function TraffyReportsPage() {
  const { L } = useApp();

  return (
    <PageContainer
      title={L("Traffy Fondue Reports", "รายงานสถานการณ์จาก Traffy Fondue")}
      subtitle={L(
        "Citizen flood report ingestion, triage workflow, and multi-modal AI data fusion preview for Don Mueang District",
        "ระบบรวบรวม ตรวจสอบ และผสานข้อมูลแจ้งเหตุน้ำท่วมจากประชาชนร่วมกับแบบจำลองพยากรณ์ AI เขตดอนเมือง"
      )}
      badge={
        <div className="lead-pill">
          {L("District", "พื้นที่")}: <strong>{L("Don Mueang Pilot", "เขตดอนเมือง")}</strong>
        </div>
      }
    >
      <TraffyDashboard />
    </PageContainer>
  );
}
