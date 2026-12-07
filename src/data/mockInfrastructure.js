export const INITIAL_PUMPS = [
  {
    id: "PS-01",
    name: "Prem Prachakon North",
    th: "สถานีสูบน้ำคลองเปรมประชากรเหนือ",
    st: "Running",
    cap: 6.2,
    max: 10,
    kw: 310,
    lv: 2.4,
    rec: "Raise to 8.5 m³/s",
    recTh: "เพิ่มกำลังสูบเป็น 8.5 ลบ.ม./วินาที",
    x: 72,
    y: 204,
    lat: 13.9245,
    lng: 100.5876
  },
  {
    id: "PS-02",
    name: "Songprapha Station",
    th: "สถานีสูบน้ำสรงประภา",
    st: "Running",
    cap: 4.1,
    max: 8,
    kw: 205,
    lv: 2.9,
    rec: "Raise to 7.0 m³/s",
    recTh: "เพิ่มกำลังสูบเป็น 7.0 ลบ.ม./วินาที",
    x: 210,
    y: 204,
    lat: 13.9228,
    lng: 100.5842
  },
  {
    id: "PS-03",
    name: "Airport Rd East",
    th: "สถานีสูบน้ำถนนท่าอากาศยาน",
    st: "Standby",
    cap: 0,
    max: 6,
    kw: 0,
    lv: 1.8,
    rec: "Start at +30 min",
    recTh: "เริ่มเดินเครื่องล่วงหน้า +30 นาที",
    x: 348,
    y: 204,
    lat: 13.9135,
    lng: 100.5988
  },
  {
    id: "PS-04",
    name: "Wat Don Mueang",
    th: "สถานีสูบน้ำวัดดอนเมือง",
    st: "Maintenance",
    cap: 0,
    max: 5,
    kw: 0,
    lv: 1.6,
    rec: "Unavailable (Maintenance)",
    recTh: "ไม่พร้อมใช้งาน (ซ่อมบำรุง)",
    x: 486,
    y: 204,
    lat: 13.9112,
    lng: 100.5895
  }
];

export const INITIAL_GATES = [
  {
    id: "FG-01",
    name: "Prem Prachakon Sluice Gate",
    th: "ประตูระบายน้ำคลองเปรมประชากร",
    op: 40,
    up: 2.8,
    dn: 1.9,
    rec: "Open to 65%",
    recTh: "เปิดบานประตูเพิ่มเป็น 65%",
    x: 155,
    y: 195,
    lat: 13.9195,
    lng: 100.5877
  },
  {
    id: "FG-02",
    name: "Songprapha Regulator Gate",
    th: "ประตูระบายน้ำสรงประภา",
    op: 70,
    up: 2.1,
    dn: 2.0,
    rec: "Hold 70%",
    recTh: "คงระดับเปิดไว้ที่ 70%",
    x: 315,
    y: 195,
    lat: 13.9229,
    lng: 100.5882
  },
  {
    id: "FG-03",
    name: "Lak Hok Relief Gate",
    th: "ประตูระบายน้ำหลักหก",
    op: 20,
    up: 2.6,
    dn: 1.4,
    rec: "Open to 50%",
    recTh: "เปิดบานประตูเป็น 50%",
    x: 475,
    y: 195,
    lat: 13.9295,
    lng: 100.5873
  }
];

export const DRAINAGE_CANALS = [
  {
    id: "CN-01",
    name: "Khlong Prem Prachakon",
    th: "คลองเปรมประชากร",
    capacityPct: 78,
    levelM: 2.42,
    status: "Rising",
    statusTh: "ระดับน้ำเพิ่มสูง",
    tone: "wn"
  },
  {
    id: "CN-02",
    name: "Songprapha Channel",
    th: "คลองระบายน้ำสรงประภา",
    capacityPct: 64,
    levelM: 1.95,
    status: "Normal",
    statusTh: "ปกติ",
    tone: "ok"
  },
  {
    id: "CN-03",
    name: "Don Mueang Airport Drain",
    th: "ท่อระบายน้ำรอบท่าอากาศยานดอนเมือง",
    capacityPct: 45,
    levelM: 1.48,
    status: "Normal",
    statusTh: "ปกติ",
    tone: "ok"
  }
];
