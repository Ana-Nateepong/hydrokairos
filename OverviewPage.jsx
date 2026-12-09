import React, { useMemo } from "react";
import { CloudRain, Droplets, Gauge, MapPin, Radio, ShieldAlert } from "lucide-react";
import { useApp } from "../context/AppContext";
import { useFloodData } from "../hooks/useFloodData";
import { HOTSPOTS } from "../data/mockFloodMap";
import { buildRainfallSeries, buildWaterLevelSeries } from "../data/mockDashboard";
import { PageContainer } from "../components/layout/PageContainer";
import { MetricCard } from "../components/dashboard/MetricCard";
import { FloodMap } from "../components/map/FloodMap";
import { WarningPanel } from "../components/dashboard/WarningPanel";
import { AIRecommendationPanel } from "../components/dashboard/AIRecommendationPanel";
import { FloodDepthChart } from "../components/charts/FloodDepthChart";
import { RainfallChart } from "../components/charts/RainfallChart";
import { WaterLevelChart } from "../components/charts/WaterLevelChart";
import { RiskDistributionChart } from "../components/charts/RiskDistributionChart";

export function OverviewPage() {
  const { L, navigate, allowedPages } = useApp();
  const {
    forecast,
    appliedSim,
    maxDepthCurve,
    peakDepth,
    peakLeadMin,
    currentRisk,
    criticalHotspots,
    sensorStats,
    pumpStats,
    alerts
  } = useFloodData();

  const rainfallSeries = useMemo(
    () => buildRainfallSeries(appliedSim.rain, appliedSim.dur),
    [appliedSim.rain, appliedSim.dur]
  );

  const waterLevelSeries = useMemo(
    () => buildWaterLevelSeries(appliedSim.canal, forecast),
    [appliedSim.canal, forecast]
  );

  const currentRain = rainfallSeries[0]?.currentMmH ?? Math.round(appliedSim.rain * 0.65);

  return (
    <PageContainer
      title={L("Don Mueang Flood Operations Overview", "ศูนย์ปฏิบัติการพยากรณ์น้ำท่วมเขตดอนเมือง")}
      subtitle={L(
        "AI-powered hyper-local flash-flood forecasting (2D FNO + 1D GNN) and prescriptive drainage control before peak runoff arrives",
        "ระบบพยากรณ์น้ำท่วมฉับพลันระดับถนน (2D FNO + 1D GNN) และแนะนำการควบคุมระบบระบายน้ำเชิงรุกล่วงหน้า"
      )}
      actions={allowedPages.includes("Walkthrough") && (
        <button type="button" className="b pri" onClick={() => navigate("Walkthrough")}>
          {L("Open AI Simulation", "เปิดหน้าจำลอง AI")}
        </button>
      )}
      badge={
        <div className="lead-pill">
          {L("Forecast Horizon", "ระยะพยากรณ์ล่วงหน้า")}: <strong>30 min – 3 hrs</strong>
        </div>
      }
    >
      {/* A. 6 Situation Summary Cards */}
      <section className="stats" aria-label={L("Situation summary metrics", "ตัวชี้วัดสถานการณ์")}>
        <MetricCard
          label={L("Overall Flood Risk", "ความเสี่ยงน้ำท่วมรวม")}
          value={currentRisk ? L(currentRisk.en, currentRisk.th) : "—"}
          subtext={L("Simulated basin outlook", "ผลคาดการณ์ลุ่มน้ำจำลอง")}
          tone="risk"
          icon={ShieldAlert}
        />
        <MetricCard
          label={L("Max Predicted Depth", "ความลึกสูงสุดคาดการณ์")}
          value={peakDepth === null ? "—" : `${peakDepth} cm`}
          subtext={peakLeadMin ? `${L("Expected peak at", "คาดการณ์สูงสุดที่")} +${peakLeadMin} min` : L("At current step", "ณ ปัจจุบัน")}
          tone="teal"
          icon={Droplets}
        />
        <MetricCard
          label={L("Rainfall Intensity", "ความเข้มฝน")}
          value={`${currentRain} mm/h`}
          subtext={`${L("Forecast peak", "ฝนคาดการณ์")}: ${appliedSim.rain} mm/h`}
          icon={CloudRain}
        />
        <MetricCard
          label={L("Monitored Hotspots", "จุดเสี่ยงเฝ้าระวัง")}
          value={`${HOTSPOTS.length} ${L("sites", "จุด")}`}
          subtext={`${criticalHotspots} ${L("critical (≥50 cm)", "วิกฤต (≥50 ซม.)")}`}
          icon={MapPin}
        />
        <MetricCard
          label={L("Sensor Network", "เครือข่ายเซนเซอร์")}
          value={`${sensorStats.online} / ${sensorStats.total} ${L("Online", "ปกติ")}`}
          subtext={`${sensorStats.offline} ${L("off", "ดับ")} · ${sensorStats.degraded} ${L("deg", "เสื่อม")} · ${sensorStats.imputed} ${L("GNN est.", "ประมาณค่า")}`}
          icon={Radio}
        />
        <MetricCard
          label={L("Pumping Stations", "สถานีสูบน้ำ")}
          value={`${pumpStats.running} ${L("Running", "เดินเครื่อง")}`}
          subtext={`${pumpStats.standby} ${L("standby", "พร้อม")} · ${pumpStats.maintenance} ${L("maint.", "ซ่อมบำรุง")}`}
          tone="ok"
          icon={Gauge}
        />
      </section>

      {/* B. Main Flood Monitoring Map + C. Flood Warning Panel + E. AI Recommendation Panel */}
      <div className="operations">
        <FloodMap
          compact
          onOpenFullMap={allowedPages.includes("FloodMap") ? () => navigate("FloodMap") : undefined}
        />
        <div className="side-stack">
          <WarningPanel alerts={alerts} />
          <AIRecommendationPanel forecast={forecast} />
        </div>
      </div>

      {/* D. Prediction Analytics (4 interactive charts) */}
      <div className="grid g2 bottom-grid">
        <section className="card">
          <div className="panel-heading">
            <div>
              <h2>{L("Flood Depth Prediction Curve (cm)", "กราฟพยากรณ์ความลึกน้ำท่วมสูงสุด (ซม.)")}</h2>
              <small className="mut">{L("Basin peak depth with model uncertainty band (Simulated)", "ความลึกสูงสุดพร้อมช่วงความไม่แน่นอน (จำลอง)")}</small>
            </div>
          </div>
          <FloodDepthChart values={maxDepthCurve} uncertainty={forecast?.uncertainty ?? 0} height={210} />
        </section>

        <section className="card">
          <div className="panel-heading">
            <div>
              <h2>{L("Rainfall Intensity & Forecast (mm/h)", "แนวโน้มปริมาณน้ำฝนปัจจุบันและคาดการณ์ (มม./ชม.)")}</h2>
              <small className="mut">{L("Compared with BMA 80 mm drainage design limit", "เทียบกับขีดจำกัดท่อระบายน้ำ กทม. 80 มม.")}</small>
            </div>
          </div>
          <RainfallChart data={rainfallSeries} height={210} />
        </section>

        <section className="card">
          <div className="panel-heading">
            <div>
              <h2>{L("Canal Water-Level Trend (m)", "แนวโน้มระดับน้ำในคลองหลัก (เมตร)")}</h2>
              <small className="mut">{L("Khlong Prem Prachakon & Songprapha lateral (Simulated)", "คลองเปรมประชากร และคลองระบายน้ำสรงประภา (จำลอง)")}</small>
            </div>
          </div>
          <WaterLevelChart data={waterLevelSeries} height={210} />
        </section>

        <section className="card">
          <div className="panel-heading">
            <div>
              <h2>{L("Hotspot Flood Risk Distribution", "การกระจายตัวระดับความเสี่ยงตามจุดเฝ้าระวัง")}</h2>
              <small className="mut">{L("Count of pilot nodes by peak simulated risk tier", "จำนวนจุดเฝ้าระวังจำแนกตามระดับความรุนแรงสูงสุด")}</small>
            </div>
          </div>
          <RiskDistributionChart hotspots={forecast?.hotspots || []} height={210} />
        </section>
      </div>
    </PageContainer>
  );
}

