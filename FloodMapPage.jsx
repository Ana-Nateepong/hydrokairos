import React from "react";
import { useApp } from "../context/AppContext";
import { FORECAST_STEPS, classifyDepthRisk } from "../data/mockFloodMap";
import { useFloodData } from "../hooks/useFloodData";
import { PageContainer } from "../components/layout/PageContainer";
import { FloodMap } from "../components/map/FloodMap";
import { StatusBadge } from "../components/common/StatusBadge";

export function FloodMapPage() {
  const { L, forecastStep } = useApp();
  const { forecast } = useFloodData();

  const timeLabel = forecastStep ? `+${FORECAST_STEPS[forecastStep]} min` : L("Now", "ตอนนี้");
  const sortedRoutes = forecast?.routes
    ? [...forecast.routes].sort((a, b) => b.depths[forecastStep] - a.depths[forecastStep])
    : [];

  const checkpointDepths = [...(forecast?.hotspots ?? [])]
    .sort((a, b) => b.depths[forecastStep] - a.depths[forecastStep]);

  return (
    <PageContainer
      title={L("Interactive Flood Map (GIS)", "แผนที่น้ำท่วมเชิงโต้ตอบ (GIS)")}
      subtitle={L(
        "Switch seamlessly between Satellite Imagery and 2D Graphic GIS modes with synchronized layers and 30–180 min forecast timeline",
        "สลับมุมมองระหว่างแผนที่ดาวเทียมและแผนที่กราฟิก 2 มิติ พร้อมชั้นข้อมูลและไทม์ไลน์พยากรณ์ล่วงหน้า 30–180 นาที"
      )}
    >
      <FloodMap />

      {checkpointDepths.length > 0 && (
        <section className="card impact-card" style={{ marginTop: 16 }}>
          <div className="panel-heading">
            <div>
              <h2>{L("Forecast by checkpoint", "พยากรณ์รายจุดตรวจ")}</h2>
              <small className="mut">{timeLabel} · {L("Modeled surface depth", "ความลึกผิวน้ำจากแบบจำลอง")}</small>
            </div>
          </div>
          <div className="tw">
            <table>
              <thead><tr>
                <th scope="col">{L("Checkpoint", "จุดตรวจ")}</th>
                <th scope="col">{L("Selected time", "เวลาที่เลือก")}</th>
                <th scope="col">{L("Risk", "ความเสี่ยง")}</th>
                <th scope="col">{L("3-hour peak", "สูงสุดใน 3 ชั่วโมง")}</th>
              </tr></thead>
              <tbody>{checkpointDepths.map(spot => {
                const depth = spot.depths[forecastStep];
                const risk = classifyDepthRisk(depth);
                return <tr key={spot.id}>
                  <th scope="row">{spot.name}</th>
                  <td>{depth.toFixed(1)} cm</td>
                  <td><StatusBadge status={risk.key} label={L(risk.en, risk.th)} /></td>
                  <td>{Math.max(...spot.depths).toFixed(1)} cm</td>
                </tr>;
              })}</tbody>
            </table>
          </div>
        </section>
      )}

      {forecast && (
        <section className="card impact-card" style={{ marginTop: 16 }}>
          <div className="panel-heading">
            <div>
              <h2>{L("Corridor & Economic Exposure Summary", "สรุปความเสี่ยงเส้นทางหลักและผลกระทบทางเศรษฐกิจ (จำลอง)")}</h2>
              <small className="mut">
                {timeLabel} · {L("Don Mueang arterial transportation corridors", "เส้นทางคมนาคมหลักเขตดอนเมือง")}
              </small>
            </div>
          </div>

          <div className="grid g2" style={{ marginTop: 8 }}>
            <div className="tw">
              <table>
                <thead>
                  <tr>
                    <th>{L("Corridor", "เส้นทาง")}</th>
                    <th>{L("Est. Depth", "ความลึกคาดการณ์")}</th>
                    <th>{L("Exposure", "ระดับความเสี่ยง")}</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedRoutes.map(route => {
                    const depth = Math.round(route.depths[forecastStep] || 0);
                    const risk = classifyDepthRisk(depth);
                    return (
                      <tr key={route.name}>
                        <td><strong>{route.name}</strong></td>
                        <td>{depth} cm</td>
                        <td><StatusBadge status={risk.key} label={L(risk.en, risk.th)} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <dl className="forecast-summary" style={{ margin: 0 }}>
              <div>
                <dt>{L("Modeled Loss Index", "ดัชนีผลกระทบจำลอง")}</dt>
                <dd>฿{forecast.hotspots.reduce((sum, h) => sum + h.loss, 0).toLocaleString("en-GB")}</dd>
                <small>{L("Illustrative ฿250/cm above 10 cm", "ค่าประมาณจำลอง 250 บาท/ซม. เกิน 10 ซม.")}</small>
              </div>
              <div>
                <dt>{L("Driver Attribution", "สัดส่วนสาเหตุน้ำท่วม")}</dt>
                <dd>{forecast.drivers ? `${forecast.drivers.canal}% / ${forecast.drivers.pump}%` : "—"}</dd>
                <small>{L("Canal level vs. pump availability", "ระดับคลอง / ความพร้อมสถานีสูบ")}</small>
              </div>
            </dl>
          </div>
        </section>
      )}
    </PageContainer>
  );
}

