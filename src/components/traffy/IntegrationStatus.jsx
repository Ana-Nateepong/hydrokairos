import React from "react";
import { PlugZap, ServerOff } from "lucide-react";
import { useApp } from "../../context/AppContext";

export function IntegrationStatus({ integration }) {
  const { L } = useApp();

  return (
    <section className="card traffy-integration-card">
      <div className="panel-heading">
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <ServerOff size={17} color="var(--wn)" />
          <h2>{L("Data Integration Status — Traffy Fondue", "สถานะการเชื่อมต่อข้อมูล — Traffy Fondue")}</h2>
        </div>
        <span className="tag ok">{L("Live Stream Active", "สตรีมข้อมูลทำงานอยู่")}</span>
      </div>

      <div className="integration-grid">
        <div>
          <span>{L("Platform", "แพลตฟอร์ม")}</span>
          <strong>{integration.platform}</strong>
        </div>
        <div>
          <span>{L("Connection Status", "สถานะการเชื่อมต่อ")}</span>
          <strong style={{ color: "var(--ok)" }}>
            {L(integration.connectionStatus, integration.connectionStatusTh)}
          </strong>
        </div>
        <div>
          <span>{L("Integration Mode", "โหมดการทำงาน")}</span>
          <strong>{L(integration.integrationMode, integration.integrationModeTh)}</strong>
        </div>
        <div>
          <span>{L("Last Synchronization", "ซิงโครไนซ์ล่าสุด")}</span>
          <strong>{integration.lastSync}</strong>
        </div>
        <div>
          <span>{L("API Status", "สถานะ API")}</span>
          <strong>{L(integration.apiStatus, integration.apiStatusTh)}</strong>
        </div>
        <div>
          <span>{L("Data Source", "แหล่งข้อมูล")}</span>
          <strong>{L(integration.dataSource, integration.dataSourceTh)}</strong>
        </div>
      </div>

      <div className="integration-placeholder">
        <PlugZap size={15} />
        <span>
          {L(
            `Backend integration endpoint: ${integration.plannedEndpoint} (BMA / Traffy Fondue API gateway).`,
            `จุดเชื่อมต่อ Backend: ${integration.plannedEndpoint} (เกตเวย์ข้อมูล กทม. / Traffy Fondue)`
          )}
        </span>
      </div>
    </section>
  );
}
