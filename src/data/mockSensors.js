import { HOTSPOTS } from "./mockFloodMap";

const STATUS_PATTERN = ["online", "online", "online", "degraded", "online", "offline", "maintenance", "online"];
const SENSOR_TYPES = ["Water level", "Rainfall", "Water level", "Combined"];

// Deterministic geographic offsets around Don Mueang pilot hotspots
export const INITIAL_SENSORS = Array.from({ length: 18 }, (_, i) => {
  const anchor = HOTSPOTS[i % HOTSPOTS.length];
  const angle = (i * 1.35) % (Math.PI * 2);
  const distLat = 0.0022 + ((i * 7) % 5) * 0.0011;
  const distLng = 0.0025 + ((i * 5) % 5) * 0.0012;

  return {
    id: "DM-S" + String(i + 1).padStart(2, "0"),
    loc: anchor.name,
    locTh: anchor.th,
    hotspotId: anchor.id,
    type: SENSOR_TYPES[i % 4],
    wl: +(0.8 + ((i * 37) % 19) / 10).toFixed(2),
    rf: (i * 7) % 34,
    bat: 95 - ((i * 13) % 60),
    sig: -52 - ((i * 11) % 38),
    age: 1 + ((i * 3) % 9),
    st: STATUS_PATTERN[i % 8],
    x: 60 + ((i * 97) % 520),
    y: 50 + ((i * 61) % 260),
    lat: +(anchor.lat + Math.sin(angle) * distLat).toFixed(5),
    lng: +(anchor.lng + Math.cos(angle) * distLng).toFixed(5)
  };
});

export const SENSOR_24H_TREND = [
  { time: "-12h", canal: 1.15, rain: 4 },
  { time: "-10h", canal: 1.22, rain: 8 },
  { time: "-8h", canal: 1.38, rain: 14 },
  { time: "-6h", canal: 1.54, rain: 18 },
  { time: "-4h", canal: 1.82, rain: 32 },
  { time: "-2h", canal: 2.15, rain: 46 },
  { time: "Now", canal: 2.42, rain: 60 }
];
