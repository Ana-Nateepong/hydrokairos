// Mock Historical Data & AI Performance Validation Data
// References the Nov 2025 Songprapha Road 131.5 mm extreme rainfall case study from HydroKairos_Project_Overview.pdf

export const HISTORICAL_RAINFALL_EVENTS = [
  {
    id: "EV-2025-11",
    date: "Nov 2025 (Case Study)",
    dateTh: "พ.ย. 2025 (กรณีศึกษา)",
    location: "Songprapha Road",
    locationTh: "ถนนสรงประภา",
    rainfallMm: 131.5,
    bmaPipeCapMm: 80,
    excessPct: 64,
    peakDepthCm: 68,
    durationHrs: 4.2,
    noteEn: "Exceeded BMA 60–80 mm design capacity by +51.5 mm (+64%), causing acute flash flooding along Songprapha corridor.",
    noteTh: "ฝนตกหนัก 131.5 มม. เกินความจุท่อระบายน้ำเดิม 60–80 มม. ถึง +51.5 มม. (+64%) ทำให้เกิดน้ำท่วมฉับพลัน"
  },
  {
    id: "EV-2025-09",
    date: "Sep 2025",
    dateTh: "ก.ย. 2025",
    location: "Khlong Prem Prachakon Bend",
    locationTh: "โค้งคลองเปรมประชากร",
    rainfallMm: 94.0,
    bmaPipeCapMm: 80,
    excessPct: 18,
    peakDepthCm: 52,
    durationHrs: 3.1,
    noteEn: "High upstream canal inflow combined with urban runoff.",
    noteTh: "น้ำเหนือไหลสมทบในคลองเปรมประชากรร่วมกับฝนตกในพื้นที่"
  },
  {
    id: "EV-2025-08",
    date: "Aug 2025",
    dateTh: "ส.ค. 2025",
    location: "Chert Wudthakat Road",
    locationTh: "ถนนเชิดวุฒากาศ",
    rainfallMm: 78.5,
    bmaPipeCapMm: 80,
    excessPct: 0,
    peakDepthCm: 36,
    durationHrs: 2.5,
    noteEn: "Localized rail-corridor ponding during evening peak traffic.",
    noteTh: "น้ำขังริมทางรถไฟช่วงชั่วโมงเร่งด่วนตอนเย็น"
  },
  {
    id: "EV-2024-10",
    date: "Oct 2024",
    dateTh: "ต.ค. 2024",
    location: "Don Mueang Airport Rd",
    locationTh: "ถนนท่าอากาศยานดอนเมือง",
    rainfallMm: 108.0,
    bmaPipeCapMm: 80,
    excessPct: 35,
    peakDepthCm: 41,
    durationHrs: 3.5,
    noteEn: "Frontage lanes impacted; main airfield remained operational.",
    noteTh: "น้ำท่วมทางคู่ขนานหน้าท่าอากาศยาน รันเวย์หลักใช้งานได้ปกติ"
  }
];

export const HISTORICAL_MONTHLY_SERIES = [
  { month: "Jun", rainMm: 165, canalM: 1.65, maxDepthCm: 22 },
  { month: "Jul", rainMm: 192, canalM: 1.82, maxDepthCm: 28 },
  { month: "Aug", rainMm: 245, canalM: 2.08, maxDepthCm: 36 },
  { month: "Sep", rainMm: 318, canalM: 2.46, maxDepthCm: 52 },
  { month: "Oct", rainMm: 290, canalM: 2.34, maxDepthCm: 44 },
  { month: "Nov", rainMm: 215, canalM: 2.58, maxDepthCm: 68 }
];

export const HISTORICAL_HOTSPOT_COMPARISON = [
  { name: "Songprapha Rd", nov2025Cm: 68, sep2025Cm: 46, aug2025Cm: 31 },
  { name: "Khlong Prem Bend", nov2025Cm: 64, sep2025Cm: 52, aug2025Cm: 34 },
  { name: "Chert Wudthakat", nov2025Cm: 49, sep2025Cm: 38, aug2025Cm: 36 },
  { name: "Airport Rd", nov2025Cm: 37, sep2025Cm: 29, aug2025Cm: 21 },
  { name: "Wat Don Mueang", nov2025Cm: 29, sep2025Cm: 24, aug2025Cm: 17 }
];

export const AI_PERFORMANCE_METRICS = {
  isSimulated: true,
  inferenceLatencyMs: 420,
  endToEndPipelineSec: 18,
  speedupVsLegacy: "~1,000x",
  legacyRuntimeHours: "3–6 hrs (HEC-RAS / SWMM)",
  imputationRatePct: 94.2,
  dataCompletenessPct: 96.8,
  meanUncertaintyCm: 5.4,
  forecastHorizon: "30 min – 3 hrs",
  models: [
    {
      name: "2D Fourier Neural Operator (2D FNO)",
      roleEn: "Overland surface flow & street-level depth PDEs in Fourier domain",
      roleTh: "จำลองการไหลของน้ำบนผิวดินระดับถนนในโดเมนความถี่",
      simulatedMaeCm: 3.8,
      simulatedR2: 0.94,
      inferenceTime: "0.42 s (Sim)"
    },
    {
      name: "1D Graph Neural Network (1D GNN)",
      roleEn: "Underground drainage pipes, canals, backwater effect & sensor imputation",
      roleTh: "จำลองโครงข่ายท่อระบายน้ำ คลอง แรงดันย้อนกลับ และประมาณค่าเซนเซอร์ขาดหาย",
      simulatedMaeCm: 4.5,
      simulatedR2: 0.91,
      inferenceTime: "0.28 s (Sim)"
    },
    {
      name: "Prescriptive RL Agent",
      roleEn: "Pump scheduling & sluice gate pre-drainage optimization",
      roleTh: "คำนวณแผนเดินเครื่องสูบน้ำและปรับบานประตูระบายน้ำล่วงหน้า",
      simulatedMaeCm: null,
      simulatedR2: null,
      inferenceTime: "0.19 s (Sim)"
    }
  ],
  twoTierValidation: [
    {
      tier: "Tier 1 — Physics-Informed Benchmark",
      tierTh: "ระดับที่ 1 — เทียบเคียงความถูกต้องเชิงฟิสิกส์",
      sources: "LiDAR DEM + BMA Pipe CAD + HEC-RAS / SWMM",
      status: "Simulated Reference",
      agreementPct: 93.6,
      descriptionEn: "Evaluates FNO + GNN rollout fidelity against synthetic engineering hydraulic solver targets.",
      descriptionTh: "เทียบเคียงพฤติกรรมการไหลของน้ำกับแบบจำลองมาตรฐานวิศวกรรม HEC-RAS และ SWMM"
    },
    {
      tier: "Tier 2 — Real-World Ground Truth Cross-Check",
      tierTh: "ระดับที่ 2 — สอบทานข้อมูลเหตุการณ์น้ำท่วมจริง",
      sources: "GISTDA Satellite + Water-Level Sensors + Traffy Fondue Pins",
      status: "Awaiting Live Feeds",
      agreementPct: 88.4,
      descriptionEn: "Cross-checks flood extent and depth against SAR imagery, street gauges, and verified citizen reports.",
      descriptionTh: "สอบทานขอบเขตน้ำท่วมกับภาพถ่ายดาวเทียม GISTDA เซนเซอร์ และพิกัดแจ้งเหตุ Traffy Fondue"
    }
  ]
};
