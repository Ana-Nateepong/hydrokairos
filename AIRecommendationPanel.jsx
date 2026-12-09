import React from "react";
import { Check, ChevronRight, Cpu } from "lucide-react";
import { useApp } from "../../context/AppContext";

export function AIRecommendationPanel({ forecast }) {
  const { L, navigate, allowedPages, pumps, gates, rlDecisions, applyRlStrategy } = useApp();

  const recommendedName = forecast?.recommended || "—";
  const currentStrat = forecast?.scenarios?.find(s => s.name === "Current strategy");
  const recStrat = forecast?.scenarios?.find(s => s.name === recommendedName);
  const depthReduction =
    currentStrat && recStrat ? Math.max(0, currentStrat.peak - recStrat.peak) : 0;
  const isApplied = Boolean(rlDecisions[recommendedName]);

  return (
    <section className="card recommendations">
      <div className="panel-heading">
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <Cpu size={16} color="var(--cy)" />
          <h2>{L("AI Recommendation (RL)", "คำแนะนำเชิงรุก (RL Agent)")}</h2>
        </div>
        {allowedPages.includes("Control") && (
          <button className="text-button" onClick={() => navigate("Control")}>
            {L("Compare", "เปรียบเทียบ")} <ChevronRight size={15} />
          </button>
        )}
      </div>

      <div className="rec-box">
        <div className="rec-title">{recommendedName}</div>
        <div className="rec-badge-row">
          <span className="tag inf">{L("Simulated Prediction", "ผลจำลองเท่านั้น")}</span>
          {depthReduction > 0 && (
            <span className="tag ok">
              -{depthReduction} cm {L("est. peak reduction", "ลดความลึกสูงสุดได้")}
            </span>
          )}
        </div>
        {recStrat && (
          <div style={{ marginTop: 10 }}>
            <button
              type="button"
              className="b p"
              style={{ width: "100%" }}
              disabled={isApplied}
              onClick={() => applyRlStrategy(recStrat)}
            >
              <Check size={14} />
              {isApplied
                ? rlDecisions[recommendedName]
                : L("Apply Strategy to Live Sim", "ใช้กลยุทธ์นี้ในการจำลองสด")}
            </button>
          </div>
        )}
      </div>

      <dl className="rec-details">
        <div>
          <dt>{L("Pump Operation", "แผนเดินเครื่องสูบน้ำ")}</dt>
          <dd>{pumps[0] ? `${pumps[0].id}: ${L(pumps[0].rec, pumps[0].recTh)}` : "—"}</dd>
        </div>
        <div>
          <dt>{L("Floodgate Adjustment", "การปรับประตูระบายน้ำ")}</dt>
          <dd>{gates[0] ? `${gates[0].id}: ${L(gates[0].rec, gates[0].recTh)}` : "—"}</dd>
        </div>
        {forecast?.drivers && (
          <div>
            <dt>{L("Flood Driver Attribution", "สัดส่วนสาเหตุจำลอง")}</dt>
            <dd>
              <strong>{forecast.drivers.canal}%</strong> {L("canal", "คลอง")} /{" "}
              <strong>{forecast.drivers.pump}%</strong> {L("pump", "สถานีสูบ")}
            </dd>
          </div>
        )}
      </dl>
    </section>
  );
}
