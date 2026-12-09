import React from "react";
import { Check, X } from "lucide-react";
import { useApp } from "../context/AppContext";
import { useFloodData } from "../hooks/useFloodData";
import { PageContainer } from "../components/layout/PageContainer";

export function RLStrategiesPage() {
  const { L, rlDecisions, setRlDecisions, applyRlStrategy, notify } = useApp();
  const { forecast } = useFloodData();

  const handleReject = strategyName => {
    const decision = L("Rejected (Sim)", "ปฏิเสธ (จำลอง)");
    setRlDecisions(prev => ({ ...prev, [strategyName]: decision }));
    notify(`${strategyName}: ${decision}`);
  };

  return (
    <PageContainer
      title={L("Prescriptive RL Strategies", "กลยุทธ์สั่งการเชิงรุกด้วย Reinforcement Learning")}
      subtitle={L(
        "Evaluate candidate pump and floodgate schedules inside the 2D FNO + 1D GNN simulator before storm arrival",
        "เปรียบเทียบแผนเดินเครื่องสูบน้ำและประตูระบายน้ำที่ RL เสนอในแบบจำลองก่อนฝนตกหนัก"
      )}
    >
      <section className="card">
        <div className="panel-heading">
          <div>
            <h2>{L("Pre-Flood Strategy Comparison (Simulated)", "ตารางเปรียบเทียบกลยุทธ์รับมือ (โหมดจำลอง)")}</h2>
            <small className="mut">
              {L(
                "Balances inundation burden (cm·hours) against pumping energy consumption",
                "เปรียบเทียบดัชนีน้ำท่วมสะสม (cm·ชม.) กับพลังงานไฟฟ้าที่ใช้ในการสูบน้ำ"
              )}
            </small>
          </div>
          <span className="tag inf">{L("Simulation Only", "จำลองเท่านั้น")}</span>
        </div>

        {forecast?.scenarios && (
          <div className="tw" style={{ marginTop: 12 }}>
            <table>
              <thead>
                <tr>
                  <th>{L("Strategy", "กลยุทธ์")}</th>
                  <th>{L("Pump / Gate", "สูบ / ประตู")}</th>
                  <th>{L("Predicted Peak Depth", "ความลึกสูงสุดคาดการณ์")}</th>
                  <th>{L("Inundation Index", "ดัชนีน้ำท่วมสะสม")}</th>
                  <th>{L("Energy Est.", "พลังงานคาดการณ์")}</th>
                  <th>{L("Operator Action (Sim)", "การตัดสินใจ (จำลอง)")}</th>
                </tr>
              </thead>
              <tbody>
                {forecast.scenarios.map(s => {
                  const isRec = forecast.recommended === s.name;
                  const decision = rlDecisions[s.name];
                  return (
                    <tr key={s.name} className={isRec ? "selected-row" : ""}>
                      <td>
                        <strong>{s.name}</strong>
                        {isRec && (
                          <div style={{ marginTop: 4 }}>
                            <span className="tag ok">{L("RL Recommended", "RL แนะนำ")}</span>
                          </div>
                        )}
                      </td>
                      <td>{Math.round(s.pump * 100)}% / {Math.round(s.gate * 100)}%</td>
                      <td><strong>{s.peak} cm</strong></td>
                      <td>{s.burden.toLocaleString("en-GB")}</td>
                      <td>{s.energy} kWh</td>
                      <td>
                        {decision ? (
                          <span className={`tag ${decision.includes("Applied") || decision.includes("ใช้งาน") ? "ok" : "cr"}`}>
                            {decision}
                          </span>
                        ) : (
                          <div className="row">
                            <button
                              type="button"
                              className={`b ${isRec ? "p" : ""}`}
                              onClick={() => applyRlStrategy(s)}
                            >
                              <Check size={14} /> {L("Approve & Apply", "อนุมัติและใช้งาน")}
                            </button>
                            <button
                              type="button"
                              className="b"
                              onClick={() => handleReject(s.name)}
                            >
                              <X size={14} /> {L("Reject", "ปฏิเสธ")}
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="warn" style={{ marginTop: 14 }}>
          <strong>{L("Human-in-the-Loop Safety Guardrail", "มาตรการความปลอดภัยควบคุมโดยเจ้าหน้าที่")}</strong>:{" "}
          {L(
            "Approvals apply strictly to this simulation workspace. Physical SCADA pumps and sluice gates remain disconnected.",
            "การอนุมัติมีผลเฉพาะในแบบจำลองหน้าจอ ไม่มีการส่งคำสั่งไปยังอุปกรณ์ SCADA จริง"
          )}
        </div>
      </section>
    </PageContainer>
  );
}
