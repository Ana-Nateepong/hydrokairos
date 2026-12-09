export const PAGE_TITLES = {
  Overview: { en: "Overview", th: "ภาพรวมสถานการณ์" },
  FloodMap: { en: "Flood Map", th: "แผนที่น้ำท่วม" },
  Traffy: { en: "Traffy Fondue Reports", th: "รายงาน Traffy Fondue" },
  Sensors: { en: "Sensor Network", th: "เครือข่ายเซนเซอร์" },
  Infra: { en: "Pumps & Gates", th: "สถานีสูบและประตูน้ำ" },
  Walkthrough: { en: "AI Simulation", th: "จำลองการทำงานของ AI" },
  Forecast: { en: "Flood Forecast", th: "พยากรณ์และจำลองน้ำท่วม" },
  Control: { en: "RL Strategies", th: "กลยุทธ์ RL" },
  Alerts: { en: "Alerts & Notifications", th: "การแจ้งเตือน" },
  History: { en: "Historical Analysis", th: "วิเคราะห์ย้อนหลัง" },
  Perf: { en: "AI Performance", th: "ประสิทธิภาพ AI" },
  Settings: { en: "Settings", th: "ตั้งค่าระบบ" },
  Public: { en: "Public Dashboard", th: "แดชบอร์ดประชาชน" }
};

export const NAV_SECTIONS = [
  {
    id: "monitoring",
    en: "Monitoring",
    th: "เฝ้าระวังพื้นที่",
    pages: ["Overview", "FloodMap", "Traffy", "Sensors", "Infra"]
  },
  {
    id: "ai",
    en: "AI & Prediction",
    th: "AI และการพยากรณ์",
    pages: ["Forecast", "Walkthrough", "Control", "Alerts"]
  },
  {
    id: "analytics",
    en: "Analytics",
    th: "การวิเคราะห์",
    pages: ["History", "Perf"]
  },
  {
    id: "system",
    en: "System",
    th: "ระบบ",
    pages: ["Settings", "Public"]
  }
];

export const ROLES = {
  admin: [
    "Overview",
    "FloodMap",
    "Traffy",
    "Sensors",
    "Infra",
    "Forecast",
    "Walkthrough",
    "Control",
    "Alerts",
    "History",
    "Perf",
    "Settings",
    "Public"
  ],
  resp: ["Overview", "FloodMap", "Traffy", "Alerts", "Sensors", "Infra", "Walkthrough"],
  res: ["Public", "Walkthrough"]
};

export const ROLE_LABELS = {
  admin: { en: "Administrator (BMA / Ops)", th: "ผู้ดูแลระบบ (กทม. / ปฏิบัติการ)" },
  resp: { en: "Emergency Responder", th: "เจ้าหน้าที่กู้ภัย / ฉุกเฉิน" },
  res: { en: "Resident / Public Viewer", th: "ประชาชน / ผู้ใช้งานทั่วไป" }
};

export function translate(lang, en, th) {
  return lang === "th" ? th : en;
}

export function getPageTitle(lang, page) {
  const entry = PAGE_TITLES[page];
  if (!entry) return page;
  return lang === "th" ? entry.th : entry.en;
}


