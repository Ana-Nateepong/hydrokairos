import React, { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Bell, Check, CloudRain, Network, Play, Radio, SlidersHorizontal } from "lucide-react";
import { defaults, forecastStages } from "../../forecast-engine.mjs";
import { useApp } from "../context/AppContext";
import { PageContainer } from "../components/layout/PageContainer";
import { buildAlertsFromForecast } from "../data/mockDashboard";
import "../styles/walkthrough.css";

const stages = [
  ["Inputs", "ข้อมูลนำเข้า"],
  ["Fill gaps", "เติมข้อมูลที่ขาด"],
  ["Model water flow", "จำลองการไหล"],
  ["Evaluate control policy", "ประเมินนโยบายควบคุม"],
  ["Preview alerts", "ดูตัวอย่างการแจ้งเตือน"]
];

const stageIcons = [CloudRain, Radio, Network, SlidersHorizontal, Bell];

const controls = [
  ["rain", "Rainfall intensity", "ความเข้มฝน", 10, 120, 1, "mm/h"],
  ["canal", "Starting canal level", "ระดับน้ำคลองเริ่มต้น", 1, 4, 0.1, "m"],
  ["sens", "Sensors available", "เซนเซอร์ที่พร้อมใช้งาน", 30, 100, 1, "%"],
  ["pump", "Available pump capacity", "กำลังสูบน้ำที่พร้อมใช้งาน", 0, 100, 1, "%"]
];

const depthColors = ["#eaf3fb", "#99d8eb", "#399ec8", "#205a9d", "#183260"];
const depthBands = ["<10", "10–29", "30–49", "50–79", "80+"];
const depthColor = depth => depthColors[[10, 30, 50, 80].filter(limit => depth >= limit).length];

export function AIWalkthroughPage() {
  const { L } = useApp();
  const [inputs, setInputs] = useState({ ...defaults, rain: 95, sens: 60 });
  const [result, setResult] = useState(null);
  const [stage, setStage] = useState(0);
  const [frame, setFrame] = useState(0);
  const [selectedId, selectSpot] = useState("H4");

    const [runInputs, setRunInputs] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [runningStage, setRunningStage] = useState(null);
  const [error, setError] = useState("");
  const running = runningStage !== null;

  useEffect(() => {
    if (!runInputs) return;
    const iterator = forecastStages(runInputs);
    let timer;
    let index = 1;

    function advance() {
      try {
        const start = performance.now();
        const step = iterator.next();
        const elapsed = performance.now() - start;
        setResult(previous => ({ ...previous, ...step.value }));
        setJobs(previous => [...previous, elapsed]);
        setStage(index);
        if (step.done) {
          setRunningStage(null);
          return;
        }
        index += 1;
        setRunningStage(index);
        timer = window.setTimeout(advance, 260);
      } catch {
        setError(L("Simulation failed. Run the scenario again.", "การจำลองล้มเหลว กรุณาเริ่มใหม่"));
        setStage(0);
        setRunningStage(null);
      }
    }

    timer = window.setTimeout(advance, 260);
    return () => window.clearTimeout(timer);
  }, [runInputs]);

  function run() {
    setResult(null);
    setError("");
    setJobs([]);
    setFrame(0);
    setStage(0);
    setRunningStage(1);
    setRunInputs({ ...inputs });
  }

  const alerts = !running && result?.routes ? buildAlertsFromForecast(result) : [];
  const firstWarning = result?.hotspots?.map(spot => ({
    name: spot.name, index: spot.depths.findIndex(depth => depth >= 30)
  })).filter(spot => spot.index >= 0).sort((a, b) => a.index - b.index)[0];
const baseline = result?.scenarios?.find(s => s.name === "Current strategy");
  const recommendation = result?.scenarios?.find(s => s.name === result.recommended);
  const selected = result?.hotspots?.find(spot => spot.id === selectedId);
  const selectedDrainage = selected && result.graphFrames[frame][result.hotspots.indexOf(selected)];

  return (
    <PageContainer title={L("AI Simulation", "จำลองการทำงานของ AI")}
      subtitle={L("Don Mueang · Interactive simulation with synthetic data", "ดอนเมือง · การจำลองแบบโต้ตอบด้วยข้อมูลสังเคราะห์")}>
      <div className="ai-walkthrough">
                <section className="walk-console" aria-label={L("Simulation pipeline", "ขั้นตอนการจำลอง")}>
          <div className="walk-console-header">
            <div>
              <p className="walk-scenario">{L("Don Mueang storm scenario", "สถานการณ์ฝนดอนเมือง")}</p>
              <h2>{L("From sensor readings to a flood warning", "จากข้อมูลเซนเซอร์สู่การเตือนภัยน้ำท่วม")}</h2>
            </div>
            <span className="walk-status" role="status" data-running={running}>
              {running ? L("Running", "กำลังประมวลผล") : result?.routes ? L("Run complete", "จำลองเสร็จแล้ว") : L("Ready to run", "พร้อมจำลอง")}
            </span>
          </div>
          <nav className="walk-stages" aria-label={L("Simulation stages", "ขั้นตอนการจำลอง")}>
            {stages.map(([en, th], index) => {
              const Icon = stageIcons[index];
              const complete = index === 0 ? Boolean(runInputs && (running || jobs.length)) : jobs[index - 1] !== undefined;
              const active = runningStage === index;
              return (
                <button key={en} type="button" aria-current={stage === index ? "step" : undefined}
                  data-running={active} disabled={running || (index > 0 && !complete)} onClick={() => setStage(index)}>
                  <span className="walk-stage-icon"><Icon size={17} aria-hidden="true" /></span>
                  <strong>{L(en, th)}</strong>
                  <small>
                    {active ? L("Processing", "กำลังประมวลผล")
                      : complete ? <><Check size={13} aria-hidden="true" />{index ? `${Math.max(1, Math.round(jobs[index - 1]))} ms` : L("Ready", "พร้อม")}</>
                      : index === 0 ? L("Configure storm", "ตั้งค่าฝน") : L("Waiting", "รอประมวลผล")}
                  </small>
                </button>
              );
            })}
          </nav>
        </section>
        {error && <p role="alert">{error}</p>}
        {result?.routes && (
          <section className="walk-summary" aria-label={L("Simulation results", "ผลการจำลอง")}>
            <div><span>{L("First 30 cm threshold", "ถึงเกณฑ์ 30 ซม. ครั้งแรก")}</span>
              <strong>{firstWarning ? `+${result.times[firstWarning.index]} min` : L("None", "ไม่มี")}</strong>
              <small>{firstWarning ? firstWarning.name : L("No checkpoint reaches 30 cm", "ไม่มีจุดตรวจที่ถึง 30 ซม.")}</small></div>
            <div><span>{L("Peak depth across the grid", "ความลึกสูงสุดทั้งกริด")}</span>
              <strong>{baseline.peak} → {recommendation.peak} cm</strong>
              <small>{L("Current strategy → recommended strategy", "กลยุทธ์ปัจจุบัน → กลยุทธ์แนะนำ")}</small></div>
            <div><span>{L("Recommended action", "วิธีรับมือที่แนะนำ")}</span>
              <strong>{recommendation.name}</strong>
              <small>{L("Pump setting", "เครื่องสูบ")} {Math.round(recommendation.pump * 100)}% · {L("Gate opening", "การเปิดประตูน้ำ")} {Math.round(recommendation.gate * 100)}%</small></div>
          </section>
        )}
<section className="walk-card" aria-labelledby="walk-stage-heading">
          <h2 id="walk-stage-heading">{L(...stages[stage])}</h2>

          {stage === 0 && <>
            <p>{L("Set up a storm in Don Mueang. Try lowering sensor availability to see how the model handles missing readings.",
              "กำหนดสถานการณ์ฝนในดอนเมือง แล้วลองลดจำนวนเซนเซอร์เพื่อดูวิธีจัดการข้อมูลที่ขาดหาย")}</p>
            <div className="walk-controls">
              {controls.map(([id, en, th, min, max, step, unit]) => (
                <label key={id}>
                  <span>{L(en, th)} <strong>{inputs[id]} {unit}</strong></span>
                  <input type="range" disabled={running} min={min} max={max} step={step} value={inputs[id]}
                    onChange={event => {
                      setInputs({ ...inputs, [id]: event.target.valueAsNumber });
                      setResult(null);
                      setJobs([]);
                      setRunInputs(null);
                    }} />
                </label>
              ))}
            </div>
          </>}

          {stage === 1 && <>
            <p>{L("The prototype estimates each missing canal reading from its three nearest reporting sensors, giving closer sensors more weight.",
              "ต้นแบบประมาณค่าระดับน้ำที่ขาดหายจากเซนเซอร์ใกล้เคียงสามตัว โดยให้น้ำหนักกับตัวที่อยู่ใกล้กว่า")}</p>
            <p><strong>{18 - result.imputedSensors}/18</strong> {L("reporting", "ส่งข้อมูล")} · <strong>{result.imputedSensors}</strong> {L("estimated", "ประมาณค่า")}</p>
            <ul className="walk-sensors">
              {result.telemetry.map(sensor => (
                <li key={sensor.id} data-estimated={sensor.observed === null}>
                  <strong>{sensor.id}</strong>
                  <span>{sensor.canal.toFixed(2)} m · {sensor.observed === null ? L("Estimated", "ประมาณค่า") : L("Reported", "ค่าที่วัดได้")}</span>
                </li>
              ))}
            </ul>
          </>}

          {stage === 2 && <>
            <div className="walk-models">
              <div><h3>{L("Surface · FNO prototype", "พื้นผิว · ต้นแบบ FNO")}</h3><p>{L("A learned spectral filter spreads water across the surface grid.", "ตัวกรองเชิงสเปกตรัมที่เรียนรู้ช่วยจำลองการกระจายของน้ำบนกริดพื้นผิว")}</p></div>
              <div><h3>{L("Drainage · learned graph model", "ระบบระบายน้ำ · แบบจำลองกราฟ")}</h3><p>{L("Each connection uses weights fitted to synthetic flow examples. The graph exchanges water with the surface grid.", "แต่ละเส้นเชื่อมใช้ค่าน้ำหนักที่เรียนรู้จากตัวอย่างการไหลสังเคราะห์ กราฟแลกเปลี่ยนน้ำกับกริดพื้นผิว")}</p></div>
            </div>
            <div className="walk-times" role="group" aria-label={L("Forecast time", "เวลาพยากรณ์")}>
              {result.times.map((minutes, index) => (
                <button type="button" key={minutes} className="b" aria-pressed={frame === index}
                  onClick={() => setFrame(index)}>{minutes ? `+${minutes} min` : L("Now", "ตอนนี้")}</button>
              ))}
            </div>
            <div className="walk-forecast">
              <div>
                <div className="walk-map-wrap">
                <div className="walk-grid" role="img"
                  aria-label={L("Synthetic surface water depth grid. Accessible checkpoint depths follow.", "กริดจำลองความลึกของน้ำบนพื้นผิว มีค่าความลึกตามจุดตรวจด้านถัดไป")}
                  style={{ gridTemplateColumns: `repeat(${result.size}, 1fr)` }}>
                  {result.frames[frame].map((depth, index) => (
                    <span key={index} style={{ background: depthColor(depth) }} />
                  ))}
                </div>
                  {result.hotspots.map((spot, index) => (
                    <button type="button" className="walk-map-pin" key={spot.id} aria-pressed={selectedId === spot.id}
                      aria-label={`${spot.name}, ${spot.depths[frame]} cm`} title={spot.name}
                      style={{ left: `${(spot.cell % result.size + 0.5) / result.size * 100}%`,
                        top: `${(Math.floor(spot.cell / result.size) + 0.5) / result.size * 100}%` }}
                      onClick={() => selectSpot(spot.id)}>
                      <span aria-hidden="true">{index + 1}</span>
                    </button>
                  ))}
                </div>
                <p className="walk-map-stat">{L("Maximum surface depth at this time", "ความลึกบนพื้นผิวสูงสุด ณ เวลานี้")} <strong>{Math.max(...result.frames[frame]).toFixed(1)} cm</strong></p>
                <div className="walk-legend" aria-label={L("Depth in centimeters", "ความลึกเป็นเซนติเมตร")}>
                  {depthBands.map((band, index) => <span key={band}><i style={{ background: depthColors[index] }} />{band} cm</span>)}
                </div>
              </div>
              <div className="walk-map-detail">
                <h3>{L("Forecast checkpoints", "จุดตรวจพยากรณ์")}</h3>
                <div className="walk-checkpoints">
                  {result.hotspots.map((spot, index) => (
                    <button type="button" key={spot.id} aria-pressed={selectedId === spot.id} onClick={() => selectSpot(spot.id)}>
                      <span>{index + 1}. {spot.name}</span><strong>{spot.depths[frame]} cm</strong>
                    </button>
                  ))}
                </div>
                {selected && <dl className="walk-readings" aria-live="polite" aria-label={selected.name}>
                  <div><dt>{L("Surface depth", "ความลึกบนพื้นผิว")}</dt><dd>{selected.depths[frame]} cm</dd></div>
                  <div><dt>{L("Drainage node estimate", "ค่าประมาณที่โหนดระบายน้ำ")}</dt><dd>{selectedDrainage} cm</dd></div>
                  <div><dt>{L("Peak surface depth over 3 hours", "ความลึกบนพื้นผิวสูงสุดใน 3 ชั่วโมง")}</dt><dd>{Math.max(...selected.depths)} cm</dd></div>
                </dl>}
              </div>
            </div>
          </>}

          {stage === 3 && <>
            <p>{L("The trained policy proposes pump and gate settings using similar storms from its training set. This run then simulates all five settings and keeps the current strategy if the proposal has a higher flood-and-energy cost.",
              "นโยบายที่ฝึกแล้วเสนอการตั้งค่าเครื่องสูบและประตูน้ำโดยอ้างอิงสถานการณ์ฝนคล้ายกันจากชุดฝึก จากนั้นระบบจำลองการตั้งค่าทั้งห้าแบบและคงกลยุทธ์ปัจจุบันหากข้อเสนอมีต้นทุนสูงกว่า")}</p>
            <p className="walk-note"><strong>{L("Policy proposal", "ข้อเสนอจากนโยบาย")}</strong> · {result.policy.proposal} <br />
              <strong>{L("Lowest simulated cost", "ต้นทุนจำลองต่ำสุด")}</strong> · {result.policy.bestSimulated}
              {result.policy.heldCurrent && <><br />{L("The simulation retained the current strategy.", "การจำลองเลือกคงกลยุทธ์ปัจจุบัน")}</>}
            </p>
            <ul className="walk-responses">
              {result.scenarios.map(option => (
                <li key={option.name} data-recommended={option === recommendation}>
                  <div><strong>{option.name}</strong>{option === recommendation && <small>{L("Recommended", "แนะนำ")}</small>}</div>
                  <span>{L("Pump", "เครื่องสูบ")} {Math.round(option.pump * 100)}% · {L("Gate", "ประตูน้ำ")} {Math.round(option.gate * 100)}%</span>
                  <span>{L("Peak", "ความลึกสูงสุด")} <strong>{option.peak} cm</strong> · {L("Cost score", "คะแนนต้นทุน")} <strong>{(option.burden + option.energy * 2).toLocaleString()}</strong></span>
                </li>
              ))}
            </ul>
          </>}

          {stage === 4 && <>
            <p>{L("This is the warning an operator could see before the current-strategy flood threshold is reached. These previews stay inside the walkthrough.",
              "ตัวอย่างการแจ้งเตือนที่ผู้ปฏิบัติงานอาจเห็นก่อนระดับน้ำตามกลยุทธ์ปัจจุบันถึงเกณฑ์ ข้อความนี้แสดงในหน้าสาธิตเท่านั้น")}</p>
            {alerts.length ? <ul className="walk-responses">
              {alerts.map(alert => (
                <li key={alert.id}>
                  <strong>{alert.loc}</strong>
                  <span>{alert.sev} · {alert.d >= 50 ? 50 : alert.d >= 30 ? 30 : 10} cm {L("threshold", "เกณฑ์")} {alert.t}</span>
                  <span>{L("Forecast peak", "ความลึกสูงสุดที่คาดการณ์")} <strong>{alert.d} cm</strong></span>
                </li>
              ))}
            </ul> : <p>{L("No modeled checkpoint reaches the alert threshold in this run.", "ไม่มีจุดตรวจที่ถึงเกณฑ์แจ้งเตือนในการจำลองครั้งนี้")}</p>}
            <p className="walk-note"><strong>{L("Simulated response", "วิธีรับมือจำลอง")}</strong> · {recommendation.name} · {L("Peak depth", "ความลึกสูงสุด")} {baseline.peak} cm → {recommendation.peak} cm</p>
          </>}

          <div className="walk-actions">
            {!running && stage > 0 && <button type="button" className="b" onClick={() => setStage(stage - 1)}><ArrowLeft size={16} />{L("Back", "ย้อนกลับ")}</button>}
            {!running && (stage === 0 ? <button type="button" className="b pri" onClick={run}><Play size={16} />{L("Run simulation", "เริ่มการจำลอง")}</button>
              : stage < 4 ? <button type="button" className="b pri" onClick={() => setStage(stage + 1)}>{L(...stages[stage + 1])}<ArrowRight size={16} /></button>
              : <button type="button" className="b pri" onClick={() => setStage(0)}>{L("Try another storm", "ลองสถานการณ์ฝนอื่น")}</button>)}
          </div>
        </section>
      </div>
    </PageContainer>
  );
}









