// Mock Citizen Reports for Traffy Fondue Integration Preview
// Note: These are illustrative demonstration records awaiting future backend connection.

function makeSceneThumbnail(title, depthLabel, accentColor) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#334155"/>
        <stop offset="100%" stop-color="#64748B"/>
      </linearGradient>
      <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${accentColor}" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="#123B5D" stop-opacity="0.85"/>
      </linearGradient>
    </defs>
    <rect width="320" height="105" fill="url(#sky)"/>
    <rect x="20" y="46" width="52" height="59" fill="#1E293B" rx="2"/>
    <rect x="86" y="34" width="68" height="71" fill="#0F172A" rx="2"/>
    <rect x="170" y="52" width="54" height="53" fill="#1E293B" rx="2"/>
    <rect x="238" y="42" width="60" height="63" fill="#334155" rx="2"/>
    <rect y="105" width="320" height="75" fill="url(#water)"/>
    <path d="M0 124 Q 40 118 80 124 T 160 124 T 240 124 T 320 124" fill="none" stroke="#E2E8F0" stroke-width="1.5" opacity="0.7"/>
    <path d="M0 144 Q 45 138 90 144 T 180 144 T 270 144 T 320 144" fill="none" stroke="#BAE6FD" stroke-width="1.2" opacity="0.6"/>
    <rect x="10" y="10" width="160" height="22" rx="4" fill="rgba(15,23,42,0.75)"/>
    <text x="18" y="25" fill="#F8FAFC" font-family="sans-serif" font-size="10" font-weight="bold">SIMULATED CITIZEN PHOTO</text>
    <rect x="10" y="146" width="300" height="24" rx="4" fill="rgba(15,23,42,0.78)"/>
    <text x="18" y="162" fill="#FFFFFF" font-family="sans-serif" font-size="10.5">${title} · ${depthLabel}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const INITIAL_TRAFFY_REPORTS = [
  {
    id: "TF-DM-2026-0412",
    title: "Standing floodwater blocking 2 lanes on Songprapha Rd",
    titleTh: "น้ำท่วมขังสูงผิวจราจร 2 ช่องทาง ถนนสรงประภา",
    location: "Songprapha Rd (near Soi Songprapha 14)",
    locationTh: "ถนนสรงประภา (ใกล้ซอยสรงประภา 14)",
    lat: 13.9238,
    lng: 100.5831,
    x: 416,
    y: 112,
    category: "Road Flooding",
    categoryTh: "น้ำท่วมผิวจราจร",
    description:
      "Heavy storm runoff accumulated rapidly across both inbound lanes in front of commercial shophouses. Small sedans experiencing difficulty passing.",
    descriptionTh:
      "น้ำฝนสะสมบนผิวจราจรอย่างรวดเร็วทั้ง 2 ช่องทางขาเข้า หน้าอาคารพาณิชย์ รถเล็กสัญจรผ่านลำบาก",
    severity: "Critical",
    submittedAt: "2026-12-03 10:18",
    lastUpdated: "2026-12-03 10:42",
    source: "Traffy Fondue",
    status: "Verified",
    imageUrl: makeSceneThumbnail("Songprapha Rd Soi 14", "~48 cm est.", "#EF4444"),
    relatedSensors: ["DM-S02", "DM-S07"],
    hotspotId: "H2",
    aiFusion: {
      nearbySensorDepthCm: 44,
      predictedDepthCm: 54,
      confidencePct: 91,
      consistentWithSensors: true,
      needsAdditionalVerification: false,
      summaryEn:
        "Consistent with DM-S02 rising trend and 2D FNO high-depth cell (+12% runoff gradient). Useful as Tier-2 ground truth anchor.",
      summaryTh:
        "สอดคล้องกับระดับน้ำที่เพิ่มขึ้นจากเซนเซอร์ DM-S02 และแบบจำลอง 2D FNO (ความเชื่อมั่นจำลอง 91%)"
    },
    history: [
      { time: "10:18", actor: "Citizen Submission", note: "Report created via Traffy Fondue" },
      { time: "10:25", actor: "HydroKairos Fusion", note: "Matched with DM-S02 & H2 forecast cell" },
      { time: "10:42", actor: "Ops Reviewer", note: "Confirmed & linked to Songprapha response" }
    ]
  },
  {
    id: "TF-DM-2026-0415",
    title: "Canal overflow along Khlong Prem Prachakon bend",
    titleTh: "น้ำเอ่อล้นตลิ่งบริเวณโค้งคลองเปรมประชากร",
    location: "Khlong Prem Prachakon Bend (Soi Chang Akat Uthit)",
    locationTh: "โค้งคลองเปรมประชากร (ซอยช่างอากาศอุทิศ)",
    lat: 13.9056,
    lng: 100.5871,
    x: 516,
    y: 214,
    category: "Canal Overflow",
    categoryTh: "น้ำคลองเอ่อล้นตลิ่ง",
    description:
      "Canal water overtopping low concrete embankment into adjacent residential walkway. Residents requesting sandbag support and pump boost.",
    descriptionTh:
      "ระดับน้ำในคลองเอ่อล้นแนวเขื่อนเตี้ยเข้าสู่ทางเดินชุมชน ประชาชนขอรับการสนับสนุนกระสอบทรายและเร่งสูบน้ำ",
    severity: "Critical",
    submittedAt: "2026-12-03 10:24",
    lastUpdated: "2026-12-03 10:45",
    source: "Traffy Fondue",
    status: "Under Verification",
    imageUrl: makeSceneThumbnail("Khlong Prem Bend", "~55 cm est.", "#DC2626"),
    relatedSensors: ["DM-S04", "DM-S09"],
    hotspotId: "H4",
    aiFusion: {
      nearbySensorDepthCm: 51,
      predictedDepthCm: 61,
      confidencePct: 87,
      consistentWithSensors: true,
      needsAdditionalVerification: true,
      summaryEn:
        "1D GNN indicates backwater pressure at Prem Prachakon bend. Field team photo verification recommended before pump override.",
      summaryTh:
        "1D GNN ตรวจพบแรงดันน้ำย้อนกลับบริเวณโค้งคลอง ควรยืนยันภาพหน้างานเพิ่มเติม"
    },
    history: [
      { time: "10:24", actor: "Citizen Submission", note: "Report submitted with location pin" },
      { time: "10:35", actor: "Dispatch Desk", note: "Marked Under Verification" }
    ]
  },
  {
    id: "TF-DM-2026-0418",
    title: "Clogged storm grate causing curb flooding on Chert Wudthakat",
    titleTh: "ท่อระบายน้ำอุดตัน ทำให้น้ำท่วมขังริมถนนเชิดวุฒากาศ",
    location: "Chert Wudthakat Rd (near Don Mueang Rail Station)",
    locationTh: "ถนนเชิดวุฒากาศ (ใกล้สถานีรถไฟดอนเมือง)",
    lat: 13.9162,
    lng: 100.5931,
    x: 214,
    y: 154,
    category: "Drainage Blockage",
    categoryTh: "ท่อระบายน้ำอุดตัน",
    description:
      "Debris and leaves blocking roadside catch basins. Water depth approx. 25–30 cm along pedestrian sidewalk and motorcycle lane.",
    descriptionTh:
      "เศษขยะและใบไม้อุดตันฝาท่อระบายน้ำ มีน้ำขังประมาณ 25–30 ซม. บริเวณทางเท้าและเลนจักรยานยนต์",
    severity: "High",
    submittedAt: "2026-12-03 10:31",
    lastUpdated: "2026-12-03 10:31",
    source: "Traffy Fondue",
    status: "New",
    imageUrl: makeSceneThumbnail("Chert Wudthakat Rd", "~28 cm est.", "#F97316"),
    relatedSensors: ["DM-S01", "DM-S06"],
    hotspotId: "H1",
    aiFusion: {
      nearbySensorDepthCm: 26,
      predictedDepthCm: 38,
      confidencePct: 79,
      consistentWithSensors: true,
      needsAdditionalVerification: true,
      summaryEn:
        "Localized inlet blockage lowers effective drainage capacity below model assumption; GNN node impedance adjusted in simulation.",
      summaryTh:
        "การอุดตันเฉพาะจุดทำให้ความจุท่อลดลงต่ำกว่าค่ามาตรฐาน แนะนำให้เจ้าหน้าที่เข้าเคลียร์ปากท่อ"
    },
    history: [
      { time: "10:31", actor: "Citizen Submission", note: "New report received in queue" }
    ]
  },
  {
    id: "TF-DM-2026-0419",
    title: "Puddle accumulation near Wat Don Mueang School gate",
    titleTh: "น้ำขังรอระบายหน้าประตูโรงเรียนวัดดอนเมือง",
    location: "Wat Don Mueang School Entrance",
    locationTh: "หน้าโรงเรียนวัดดอนเมือง",
    lat: 13.9144,
    lng: 100.5906,
    x: 124,
    y: 268,
    category: "Community Area",
    categoryTh: "พื้นที่ชุมชน / โรงเรียน",
    description:
      "Water depth around 15 cm at school drop-off lane. Pedestrian access still possible with caution.",
    descriptionTh:
      "ระดับน้ำประมาณ 15 ซม. บริเวณจุดรับ-ส่งนักเรียน ยังสามารถเดินเท้าผ่านได้แต่ต้องระมัดระวัง",
    severity: "Moderate",
    submittedAt: "2026-12-03 09:50",
    lastUpdated: "2026-12-03 10:12",
    source: "Traffy Fondue",
    status: "Verified",
    imageUrl: makeSceneThumbnail("Wat Don Mueang School", "~15 cm est.", "#EAB308"),
    relatedSensors: ["DM-S05", "DM-S10"],
    hotspotId: "H5",
    aiFusion: {
      nearbySensorDepthCm: 14,
      predictedDepthCm: 22,
      confidencePct: 84,
      consistentWithSensors: true,
      needsAdditionalVerification: false,
      summaryEn:
        "Aligned with DM-S05 telemetry and FNO moderate-depth band. School alert advisory active.",
      summaryTh:
        "ตรงกับค่าตรวจวัด DM-S05 และช่วงความลึกปานกลางของ FNO"
    },
    history: [
      { time: "09:50", actor: "Citizen Submission", note: "Submitted by school parent" },
      { time: "10:12", actor: "Ops Reviewer", note: "Verified with nearby sensor DM-S05" }
    ]
  },
  {
    id: "TF-DM-2026-0421",
    title: "Slow drainage on Airport Rd frontage lane (Gate 6)",
    titleTh: "การระบายน้ำช้าบริเวณทางคู่ขนานถนนวิภาวดี (ประตู 6 ท่าอากาศยาน)",
    location: "Don Mueang Airport Rd (Vibhavadi Frontage)",
    locationTh: "ถนนท่าอากาศยานดอนเมือง (คู่ขนานวิภาวดี)",
    lat: 13.9128,
    lng: 100.5994,
    x: 322,
    y: 248,
    category: "Road Flooding",
    categoryTh: "น้ำท่วมผิวจราจร",
    description:
      "Surface runoff pooling near outer shoulder of airport access lane. No runway or terminal disruption reported.",
    descriptionTh:
      "น้ำท่วมขังขอบทางด้านนอกช่องทางเข้าสนามบิน ยังไม่กระทบอาคารผู้โดยสารหรือทางวิ่ง",
    severity: "High",
    submittedAt: "2026-12-03 10:36",
    lastUpdated: "2026-12-03 10:36",
    source: "Traffy Fondue",
    status: "New",
    imageUrl: makeSceneThumbnail("Airport Rd Frontage", "~31 cm est.", "#F97316"),
    relatedSensors: ["DM-S03", "DM-S08"],
    hotspotId: "H3",
    aiFusion: {
      nearbySensorDepthCm: 18,
      predictedDepthCm: 32,
      confidencePct: 68,
      consistentWithSensors: false,
      needsAdditionalVerification: true,
      summaryEn:
        "Sensor DM-S03 currently shows 18 cm (lower than report estimate). Possible localized curb pooling — needs verification.",
      summaryTh:
        "ค่าจากเซนเซอร์ DM-S03 ต่ำกว่าที่ประชาชนแจ้ง อาจเกิดจากน้ำขังเฉพาะขอบทาง แนะนำตรวจสอบเพิ่มเติม"
    },
    history: [
      { time: "10:36", actor: "Citizen Submission", note: "Report logged into triage queue" }
    ]
  },
  {
    id: "TF-DM-2026-0404",
    title: "Cleared waterlogging at Soi Kosum Ruam Chai 20",
    titleTh: "ระดับน้ำลดลงกลับสู่ปกติ ซอยโกสุมรวมใจ 20",
    location: "Kosum Ruam Chai Rd",
    locationTh: "ถนนโกสุมรวมใจ",
    lat: 13.9195,
    lng: 100.5795,
    x: 270,
    y: 86,
    category: "Drainage Blockage",
    categoryTh: "ท่อระบายน้ำอุดตัน",
    description:
      "Earlier morning puddle cleared after BMA mobile pump team cleared intake screen.",
    descriptionTh:
      "น้ำขังช่วงเช้าลดลงสู่ปกติแล้วหลังเจ้าหน้าที่นำเศษขยะออกจากตะแกรงระบายน้ำ",
    severity: "Moderate",
    submittedAt: "2026-12-03 08:15",
    lastUpdated: "2026-12-03 09:40",
    source: "Traffy Fondue",
    status: "Resolved",
    imageUrl: makeSceneThumbnail("Kosum Ruam Chai 20", "Cleared (2 cm)", "#22C55E"),
    relatedSensors: ["DM-S12"],
    hotspotId: "H2",
    aiFusion: {
      nearbySensorDepthCm: 4,
      predictedDepthCm: 6,
      confidencePct: 94,
      consistentWithSensors: true,
      needsAdditionalVerification: false,
      summaryEn:
        "Post-clearance telemetry confirms drainage recovery in sub-catchment.",
      summaryTh:
        "ข้อมูลเซนเซอร์ยืนยันการระบายน้ำกลับสู่ภาวะปกติ"
    },
    history: [
      { time: "08:15", actor: "Citizen Submission", note: "Initial flood report" },
      { time: "08:40", actor: "Ops Reviewer", note: "Verified and dispatched crew" },
      { time: "09:40", actor: "Field Crew", note: "Marked Resolved after drain clearance" }
    ]
  }
];

export const TRAFFY_INTEGRATION_STATUS = {
  platform: "Traffy Fondue (NECTEC / BMA)",
  connectionStatus: "Standby",
  connectionStatusTh: "รอการเชื่อมต่อ",
  integrationMode: "Frontend Data Layer",
  integrationModeTh: "โหมดแสดงผลหน้าจอ",
  lastSync: "2026-12-03 10:45 ICT",
  apiStatus: "Awaiting Backend",
  apiStatusTh: "รอการพัฒนา Backend",
  dataSource: "Citizen Reports",
  dataSourceTh: "รายงานจากประชาชน",
  plannedEndpoint: "GET /api/traffy/reports"
};
