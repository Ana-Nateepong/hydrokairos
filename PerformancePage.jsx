import React from "react";
import { CheckCircle2, Cpu, Database, Gauge, ShieldCheck } from "lucide-react";
import { useApp } from "../context/AppContext";
import { AI_PERFORMANCE_METRICS } from "../data/mockHistorical";
import { PageContainer } from "../components/layout/PageContainer";
import { MetricCard } from "../components/dashboard/MetricCard";

export function PerformancePage() {
  const { L } = useApp();
  const perf = AI_PERFORMANCE_METRICS;

  return (
    <PageContainer
      title={L("AI Performance & Ground Truth Validation", "ประสิทธิภาพโมเดล AI และการตรวจสอบความถูกต้อง")}
      subtitle={L(
        "Illustrative inference speed, sensor imputation rate, model uncertainty, and Two-Tier Ground Truth Validation benchmarks",
        "ตัวชี้วัดความเร็วการประมวลผล อัตราการกู้คืนข้อมูลเซนเซอร์ ความไม่แน่นอน และระบบตรวจสอบความถูกต้อง 2 ระดับ (ข้อมูลจำลอง)"
      )}
      badge={<span className="lead-pill">{L("Metrics", "ตัวชี้วัด")}: <strong>{L("Simulated Benchmarks", "ค่าจำลองอ้างอิง")}</strong></span>}
    >
      <div className="warn" style={{ marginTop: 0, marginBottom: 16 }}>
        <strong>{L("Simulated Performance Notice", "หมายเหตุค่าประสิทธิภาพจำลอง")}</strong> —{" "}
        {L(
          "All latency, MAE, R², and validation agreement figures below are illustrative targets from the HydroKairos architecture specification until live field calibration completes.",
          "ค่าความหน่วง ความแม่นยำ และการสอบทานด้านล่างเป็นตัวเลขจำลองตามสถาปัตยกรรมระบบ จนกว่าจะผ่านการทดสอบภาคสนามจริง"
        )}
      </div>

      <section className="stats" aria-label={L("AI system KPIs", "ตัวชี้วัดประสิทธิภาพ AI")}>
        <MetricCard
          label={L("Real-Time Inference (Sim)", "เวลาประมวลผล (จำลอง)")}
          value={`${perf.inferenceLatencyMs} ms`}
          subtext={L("Target < 1s real-time rollout", "เป้าหมาย < 1 วินาที")}
          tone="teal"
          icon={Cpu}
        />
        <MetricCard
          label={L("Full Pipeline Latency (Sim)", "รวมทุกขั้นตอน (จำลอง)")}
          value={`${perf.endToEndPipelineSec} s`}
          subtext={L("Target < 60s end-to-end", "เป้าหมาย < 60 วินาที")}
          icon={Gauge}
        />
        <MetricCard
          label={L("Speedup vs Legacy CFD", "ความเร็วเทียบแบบจำลองเดิม")}
          value={perf.speedupVsLegacy}
          subtext={perf.legacyRuntimeHours}
          tone="ok"
        />
        <MetricCard
          label={L("GNN Imputation Rate (Sim)", "อัตรากู้คืนเซนเซอร์ (จำลอง)")}
          value={`${perf.imputationRatePct}%`}
          subtext={L("Spatial graph recovery", "ประมาณค่าจากกราฟใกล้เคียง")}
          icon={Database}
        />
        <MetricCard
          label={L("Data Completeness (Sim)", "ความสมบูรณ์ข้อมูล (จำลอง)")}
          value={`${perf.dataCompletenessPct}%`}
          subtext={L("Multi-modal fusion input", "หลังผสานข้อมูลหลายแหล่ง")}
        />
        <MetricCard
          label={L("Model Uncertainty (Sim)", "ความไม่แน่นอนเฉลี่ย (จำลอง)")}
          value={`±${perf.meanUncertaintyCm} cm`}
          subtext={`${L("Horizon", "ระยะพยากรณ์")}: ${perf.forecastHorizon}`}
          icon={ShieldCheck}
        />
      </section>

      <div className="grid g2">
        <section className="card tw">
          <h2>{L("Core AI Engine Breakdown (Simulated)", "ประสิทธิภาพแยกตามโมดูล AI หลัก (จำลอง)")}</h2>
          <table>
            <thead>
              <tr>
                <th>{L("Model Component", "โมเดล")}</th>
                <th>{L("Role", "หน้าที่")}</th>
                <th>{L("Sim MAE", "MAE จำลอง")}</th>
                <th>{L("Sim R²", "R² จำลอง")}</th>
                <th>{L("Inference", "เวลาประมวลผล")}</th>
              </tr>
            </thead>
            <tbody>
              {perf.models.map(m => (
                <tr key={m.name}>
                  <td><strong>{m.name}</strong></td>
                  <td>{L(m.roleEn, m.roleTh)}</td>
                  <td>{m.simulatedMaeCm !== null ? `${m.simulatedMaeCm} cm` : "—"}</td>
                  <td>{m.simulatedR2 !== null ? m.simulatedR2 : "—"}</td>
                  <td>{m.inferenceTime}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="card">
          <h2>{L("Two-Tier Ground Truth Validation", "ระบบตรวจสอบความถูกต้องแบบ 2 ระดับ")}</h2>
          <div className="grid" style={{ marginTop: 10 }}>
            {perf.twoTierValidation.map(tier => (
              <div key={tier.tier} className="validation-tier-box">
                <div className="panel-heading" style={{ marginBottom: 4 }}>
                  <strong>{L(tier.tier, tier.tierTh)}</strong>
                  <span className="tag inf">
                    <CheckCircle2 size={12} /> {tier.agreementPct}% ({L("Sim", "จำลอง")})
                  </span>
                </div>
                <div className="mut" style={{ fontSize: 12 }}>
                  <b>{L("Sources", "แหล่งสอบทาน")}:</b> {tier.sources}
                </div>
                <p style={{ fontSize: 12.5, marginTop: 6 }}>
                  {L(tier.descriptionEn, tier.descriptionTh)}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </PageContainer>
  );
}
