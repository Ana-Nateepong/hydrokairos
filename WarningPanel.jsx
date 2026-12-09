import React from "react";
import { ChevronRight } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { StatusBadge } from "../common/StatusBadge";

export function WarningPanel({ alerts = [] }) {
  const { L, navigate, allowedPages } = useApp();

  return (
    <section className="card warnings">
      <div className="panel-heading">
        <div>
          <h2>{L("Flood Warning Panel", "คำเตือนน้ำท่วมล่วงหน้า")}</h2>
          <small className="mut">{L("Simulated threshold alerts", "แจ้งเตือนจำลองตามเกณฑ์ความลึก")}</small>
        </div>
        {allowedPages.includes("Alerts") && (
          <button className="text-button" onClick={() => navigate("Alerts")}>
            {L("View all alerts", "ดูการแจ้งเตือนทั้งหมด")} <ChevronRight size={15} />
          </button>
        )}
      </div>

      {alerts.length ? (
        <div className="warning-list">
          {alerts.slice(0, 4).map(alert => (
            <div className="warning-row" key={alert.id}>
              <div className="warning-row-top">
                <StatusBadge status={alert.sev} label={alert.sev} />
                <time>{alert.t}</time>
              </div>
              <strong>{L(alert.loc, alert.locTh)}</strong>
              <small>
                {L("Predicted", "คาดการณ์")}: <b>{alert.d} cm</b> · {L(alert.act, alert.actTh)}
              </small>
            </div>
          ))}
        </div>
      ) : (
        <p className="mut">{L("No flood thresholds exceeded in current simulation.", "ไม่พบจุดที่เกินเกณฑ์ในสถานการณ์จำลอง")}</p>
      )}
    </section>
  );
}
