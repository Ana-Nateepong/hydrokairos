import React from "react";
import { useApp } from "../context/AppContext";
import { PageContainer } from "../components/layout/PageContainer";
import { FloodDepthChart } from "../components/charts/FloodDepthChart";
import { useFloodData } from "../hooks/useFloodData";

const INPUT_FIELDS = [
  ["rain", "Forecast rainfall intensity", "ความเข้มฝนคาดการณ์", 10, 120, 5, "mm/h"],
  ["dur", "Storm duration", "ระยะเวลาฝนตก", 1, 6, 0.5, "h"],
  ["canal", "Pre-storm canal level", "ระดับคลองก่อนฝนตก", 1, 4, 0.1, "m"],
  ["drain", "Drainage capacity", "ความจุท่อระบายน้ำ", 30, 100, 5, "%"],
  ["pump", "Pump availability", "ความพร้อมสถานีสูบ", 0, 100, 5, "%"],
  ["sens", "Sensor telemetry coverage", "ความครอบคลุมเซนเซอร์", 30, 100, 5, "%"]
];

export function ForecastPage() {
  const { L, simParams, setSimParams, loadForecast, forecastBusy, forecastError } = useApp();
  const { forecast, maxDepthCurve } = useFloodData();

  const currentPeak = forecast?.scenarios?.find(s => s.name === "Current strategy")?.peak ?? "—";

  return (
    <PageContainer
      title={L("Flood Forecast Simulation (2D FNO + 1D GNN)", "จำลองการพยากรณ์น้ำท่วมล่วงหน้า (2D FNO + 1D GNN)")}
      subtitle={L(
        "Configure incoming rainfall, canal level, drainage capacity, and pump/sensor availability to run a 30–180 minute rollout",
        "ปรับค่าความเข้มฝน ระดับคลอง ความจุท่อ และความพร้อมเครื่องสูบน้ำเพื่อจำลองผลล่วงหน้า 30–180 นาที"
      )}
    >
      <div className="grid g2">
        <form
          className="card grid"
          onSubmit={e => {
            e.preventDefault();
            loadForecast(simParams);
          }}
        >
          <h2>{L("Storm & Basin Simulation Inputs", "ตัวแปรนำเข้าพายุและระบบระบายน้ำ")}</h2>
          {INPUT_FIELDS.map(([id, en, th, min, max, step, unit]) => (
            <label className="forecast-field" key={id}>
              <span>
                {L(en, th)}
                <span className="field-value">{simParams[id]} {unit}</span>
              </span>
              <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={simParams[id]}
                onChange={e => setSimParams(prev => ({ ...prev, [id]: Number(e.target.value) }))}
              />
            </label>
          ))}

          <button className="b p" type="submit" disabled={forecastBusy}>
            {forecastBusy ? L("Running FNO + GNN Simulation...", "กำลังประมวลผล...") : L("Run Flood Forecast Simulation", "รันการจำลองพยากรณ์ล่วงหน้า")}
          </button>
          {forecastError && <p className="warn" role="alert">{forecastError}</p>}
        </form>

        <section className="card">
          <h2>{L("Simulation Output Summary", "สรุปผลการจำลองพยากรณ์")}</h2>
          <p className="mut">{L("Don Mueang 30–180 minute simulated outlook", "แนวโน้มน้ำท่วมเขตดอนเมืองล่วงหน้า 30–180 นาที (จำลอง)")}</p>

          {forecast && (
            <>
              <dl className="forecast-summary">
                <div>
                  <dt>{L("Peak Surface Depth", "ความลึกสูงสุด")}</dt>
                  <dd>{currentPeak} cm</dd>
                </div>
                <div>
                  <dt>{L("Uncertainty Band", "ช่วงความไม่แน่นอน")}</dt>
                  <dd>±{forecast.uncertainty} cm</dd>
                </div>
                <div>
                  <dt>{L("GNN Imputed Sensors", "เซนเซอร์ประมาณค่า GNN")}</dt>
                  <dd>{forecast.imputedSensors} / {forecast.telemetry.length}</dd>
                </div>
              </dl>

              <FloodDepthChart values={maxDepthCurve} uncertainty={forecast.uncertainty} height={185} />

              <details open style={{ marginTop: 12 }}>
                <summary>{L("Inspect Canal Telemetry & GNN Imputation", "ตรวจสอบระดับคลองและการประมาณค่า GNN")}</summary>
                <div className="tw" style={{ marginTop: 8 }}>
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>{L("Canal Level", "ระดับคลอง")}</th>
                        <th>{L("Source", "แหล่งข้อมูล")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {forecast.telemetry.slice(0, 8).map(s => (
                        <tr key={s.id}>
                          <td><strong>{s.id}</strong></td>
                          <td>{s.canal} m</td>
                          <td>
                            <span className={`tag ${s.observed === null ? "wn" : "ok"}`}>
                              {s.observed === null ? L("GNN Imputed", "ประมาณค่า GNN") : L("Simulated Telemetry", "ค่าตรวจวัดจำลอง")}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </>
          )}

          <p className="warn" style={{ marginTop: 14 }}>
            {L(
              "Simulation notice: Uses local spectral surface operator + 5-node drainage graph until live BMA/HII telemetry and backend inference connect.",
              "หมายเหตุ: ใช้แบบจำลองสเปกตรัมร่วมกับกราฟระบายน้ำ 5 โหนดในโหมดจำลอง จนกว่าจะเชื่อมต่อข้อมูลจริงจาก กทม./สสน."
            )}
          </p>
        </section>
      </div>
    </PageContainer>
  );
}
