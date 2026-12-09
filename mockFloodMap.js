// Don Mueang District, Bangkok GIS & Schematic Mock Data
// Note: SVG coordinates (svgX, svgY) are schematic 640x360 coordinates for 2D Graphic Mode.
// Geographic coordinates (lat, lng) represent approximate Don Mueang pilot locations for Satellite Mode.

export const FORECAST_STEPS = [0, 30, 60, 90, 120, 180];

export const DON_MUEANG_CENTER = [13.9145, 100.5945];

// Geographic bounding box aligned to the 16x16 FNO surface grid over Don Mueang pilot area
export const DON_MUEANG_BOUNDS = [
  [13.8975, 100.5735], // South-West
  [13.9315, 100.6165]  // North-East
];

export const HOTSPOTS = [
  {
    id: "H1",
    name: "Chert Wudthakat Road",
    th: "ถนนเชิดวุฒากาศ",
    x: 210,
    y: 150,
    lat: 13.9158,
    lng: 100.5934,
    radius: 60,
    peakRef: 46,
    currentEst: 14,
    nearbySensorIds: ["DM-S01", "DM-S06", "DM-S11"],
    dataSource: "2D FNO + 1D GNN + Telemetry (Sim)",
    lastUpdated: "2 min ago"
  },
  {
    id: "H2",
    name: "Songprapha Road",
    th: "ถนนสรงประภา",
    x: 420,
    y: 110,
    lat: 13.9234,
    lng: 100.5838,
    radius: 55,
    peakRef: 58,
    currentEst: 19,
    nearbySensorIds: ["DM-S02", "DM-S07", "DM-S12"],
    dataSource: "2D FNO + Radar + Traffy Fusion (Sim)",
    lastUpdated: "1 min ago"
  },
  {
    id: "H3",
    name: "Don Mueang Airport Road",
    th: "ถนนท่าอากาศยานดอนเมือง (วิภาวดีฯ)",
    x: 320,
    y: 250,
    lat: 13.9124,
    lng: 100.5992,
    radius: 70,
    peakRef: 34,
    currentEst: 9,
    nearbySensorIds: ["DM-S03", "DM-S08", "DM-S13"],
    dataSource: "2D FNO + 1D GNN + AOT Drain (Sim)",
    lastUpdated: "2 min ago"
  },
  {
    id: "H4",
    name: "Khlong Prem Prachakon",
    th: "คลองเปรมประชากร (จุดโค้งเปรมประชากร)",
    x: 520,
    y: 215,
    lat: 13.9052,
    lng: 100.5874,
    radius: 50,
    peakRef: 63,
    currentEst: 24,
    nearbySensorIds: ["DM-S04", "DM-S09", "DM-S14"],
    dataSource: "1D GNN Canal Node + 2D FNO (Sim)",
    lastUpdated: "1 min ago"
  },
  {
    id: "H5",
    name: "Wat Don Mueang School",
    th: "โรงเรียนวัดดอนเมือง",
    x: 120,
    y: 270,
    lat: 13.9142,
    lng: 100.5902,
    radius: 45,
    peakRef: 27,
    currentEst: 7,
    nearbySensorIds: ["DM-S05", "DM-S10", "DM-S15"],
    dataSource: "2D FNO + GNN Imputation (Sim)",
    lastUpdated: "3 min ago"
  }
];

export const CRITICAL_INFRASTRUCTURE = [
  {
    id: "CI-01",
    name: "Wat Don Mueang School",
    th: "โรงเรียนวัดดอนเมือง",
    kind: "School",
    x: 150,
    y: 200,
    lat: 13.9142,
    lng: 100.5902
  },
  {
    id: "CI-02",
    name: "Wat Don Mueang Temple",
    th: "วัดดอนเมือง พระอารามหลวง",
    kind: "Community Shelter",
    x: 470,
    y: 160,
    lat: 13.9132,
    lng: 100.5918
  },
  {
    id: "CI-03",
    name: "Don Mueang District Office",
    th: "สำนักงานเขตดอนเมือง",
    kind: "Civic Hub",
    x: 300,
    y: 120,
    lat: 13.9225,
    lng: 100.5978
  },
  {
    id: "CI-04",
    name: "Don Mueang International Airport (Terminal 1–2)",
    th: "ท่าอากาศยานดอนเมือง (อาคาร 1–2)",
    kind: "Airport",
    x: 410,
    y: 178,
    lat: 13.9126,
    lng: 100.6042
  }
];

// Real-world approximate geo polylines for Satellite View
export const GEO_CANALS = [
  {
    id: "C-PREM",
    name: "Khlong Prem Prachakon",
    th: "คลองเปรมประชากร",
    coords: [
      [13.931, 100.5872],
      [13.923, 100.5875],
      [13.915, 100.5878],
      [13.908, 100.5874],
      [13.901, 100.5868]
    ]
  },
  {
    id: "C-SONG",
    name: "Songprapha Drainage Lateral",
    th: "คลองระบายน้ำสรงประภา",
    coords: [
      [13.9242, 100.5745],
      [13.9236, 100.5825],
      [13.9228, 100.5880]
    ]
  }
];

export const GEO_ROADS = [
  {
    id: "R-SONG",
    name: "Songprapha Road",
    th: "ถนนสรงประภา",
    coords: [
      [13.9255, 100.5740],
      [13.9235, 100.5838],
      [13.9222, 100.5935],
      [13.9218, 100.5995]
    ]
  },
  {
    id: "R-CHERT",
    name: "Chert Wudthakat Road",
    th: "ถนนเชิดวุฒากาศ",
    coords: [
      [13.9280, 100.5928],
      [13.9200, 100.5933],
      [13.9130, 100.5936],
      [13.9040, 100.5932]
    ]
  },
  {
    id: "R-VIBHA",
    name: "Vibhavadi-Rangsit / Airport Road",
    th: "ถนนวิภาวดีรังสิต / ท่าอากาศยานดอนเมือง",
    coords: [
      [13.9305, 100.6002],
      [13.9218, 100.5998],
      [13.9124, 100.5992],
      [13.9010, 100.5982]
    ]
  }
];

// Predicted flood extent zones (geo polygons for Satellite Mode)
export const PREDICTED_FLOOD_ZONES = [
  {
    id: "Z-SONG",
    hotspotId: "H2",
    name: "Songprapha Lowland Basin",
    coords: [
      [13.9252, 100.5805],
      [13.9254, 100.5868],
      [13.9214, 100.5870],
      [13.9212, 100.5808]
    ]
  },
  {
    id: "Z-PREM",
    hotspotId: "H4",
    name: "Khlong Prem Prachakon Overflow Zone",
    coords: [
      [13.9082, 100.5850],
      [13.9085, 100.5905],
      [13.9022, 100.5902],
      [13.9020, 100.5848]
    ]
  },
  {
    id: "Z-CHERT",
    hotspotId: "H1",
    name: "Chert Wudthakat Rail Corridor",
    coords: [
      [13.9178, 100.5912],
      [13.9179, 100.5958],
      [13.9135, 100.5956],
      [13.9134, 100.5910]
    ]
  }
];

export const MAP_LAYER_DEFINITIONS = [
  { id: "depth", en: "Flood Depth Heatmap", th: "แผนที่ความร้อนความลึกน้ำท่วม" },
  { id: "pred", en: "Predicted Flood Area", th: "พื้นที่คาดการณ์น้ำท่วม (+ถัดไป)" },
  { id: "wlSensor", en: "Water-Level Sensors", th: "เซนเซอร์วัดระดับน้ำ" },
  { id: "rfSensor", en: "Rainfall Sensors", th: "เซนเซอร์วัดปริมาณน้ำฝน" },
  { id: "canal", en: "Drainage Canals", th: "คลองและทางระบายน้ำ" },
  { id: "road", en: "Roads & Traffic Corridors", th: "ถนนและเส้นทางสัญจรหลัก" },
  { id: "pump", en: "Pumping Stations", th: "สถานีสูบน้ำ" },
  { id: "gate", en: "Floodgates", th: "ประตูระบายน้ำ" },
  { id: "school", en: "Schools & Critical Infrastructure", th: "โรงเรียนและโครงสร้างพื้นฐานสำคัญ" },
  { id: "traffy", en: "Traffy Fondue Reports", th: "รายงานจาก Traffy Fondue" },
  { id: "hotspots", en: "Flood Risk Hotspots", th: "จุดเสี่ยงน้ำท่วมเฝ้าระวัง" },
  { id: "unc", en: "Prediction Uncertainty", th: "ช่วงความไม่แน่นอนของการพยากรณ์" }
];

export const DEFAULT_MAP_LAYERS = {
  depth: true,
  pred: false,
  wlSensor: true,
  rfSensor: true,
  canal: true,
  road: true,
  pump: true,
  gate: true,
  school: true,
  traffy: true,
  hotspots: true,
  unc: false
};

export const DEPTH_LEGEND = [
  { range: "0–10 cm", en: "Low", th: "ต่ำ", color: "#22C55E" },
  { range: "10–30 cm", en: "Moderate", th: "ปานกลาง", color: "#EAB308" },
  { range: "30–50 cm", en: "High", th: "สูง", color: "#F97316" },
  { range: "> 50 cm", en: "Critical", th: "วิกฤต", color: "#EF4444" }
];

export function classifyDepthRisk(depth) {
  if (depth >= 50) return { key: "Critical", en: "Critical", th: "วิกฤต", tone: "cr", color: "#EF4444" };
  if (depth >= 30) return { key: "High", en: "High", th: "สูง", tone: "dg", color: "#F97316" };
  if (depth >= 10) return { key: "Moderate", en: "Moderate", th: "ปานกลาง", tone: "wn", color: "#EAB308" };
  return { key: "Low", en: "Low", th: "ต่ำ", tone: "ok", color: "#22C55E" };
}
