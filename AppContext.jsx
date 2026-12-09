import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { ROLES, translate } from "../i18n/translations";
import { DEFAULT_MAP_LAYERS, FORECAST_STEPS, HOTSPOTS } from "../data/mockFloodMap";
import { INITIAL_SENSORS, SENSOR_24H_TREND } from "../data/mockSensors";
import { DRAINAGE_CANALS, INITIAL_GATES, INITIAL_PUMPS } from "../data/mockInfrastructure";
import { INITIAL_TRAFFY_REPORTS, TRAFFY_INTEGRATION_STATUS } from "../data/mockTraffyReports";
import { buildAlertsFromForecast } from "../data/mockDashboard";
import { runFloodForecast } from "../services/forecastService";
import { fetchTraffyReports, updateTraffyReportStatus } from "../services/traffyService";

const AppContext = createContext(null);

const DEFAULT_SIM_PARAMS = {
  rain: 60,
  dur: 3,
  canal: 2.4,
  drain: 70,
  pump: 80,
  sens: 90
};

const DEFAULT_SETTINGS = {
  tileProvider: "esriSatellite",
  customTileUrl: "",
  customApiKey: "",
  apiBaseUrl: "",
  showSimulatedBadges: true
};

function formatBangkokTime(date = new Date()) {
  return date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    timeZone: "Asia/Bangkok"
  });
}

export function AppProvider({ children }) {
  const [page, setPage] = useState("Overview");
  const [lang, setLang] = useState("en");
  const [theme, setTheme] = useState("light");
  const [role, setRoleState] = useState("admin");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Live Streaming Telemetry State
  const [liveStream, setLiveStream] = useState(true);
  const [lastTickTime, setLastTickTime] = useState(() => formatBangkokTime());

  // Map & Forecast Timeline
  const [mapMode, setMapMode] = useState("satellite");
  const [mapLayers, setMapLayers] = useState(DEFAULT_MAP_LAYERS);
  const [selectedHotspotId, setSelectedHotspotId] = useState(null);
  const [forecastStep, setForecastStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // Simulation & Forecast Data
  const [simParams, setSimParams] = useState(DEFAULT_SIM_PARAMS);
  const [appliedSim, setAppliedSim] = useState(DEFAULT_SIM_PARAMS);
  const [sensorDropout, setSensorDropout] = useState(false);
  const [forecast, setForecast] = useState(null);
  const [forecastBusy, setForecastBusy] = useState(true);
  const [forecastError, setForecastError] = useState("");
  const [rlDecisions, setRlDecisions] = useState({});

  // Live Operational Entities
  const [sensors, setSensors] = useState(INITIAL_SENSORS);
  const [sensorTrend, setSensorTrend] = useState(SENSOR_24H_TREND);
  const [pumps, setPumps] = useState(INITIAL_PUMPS);
  const [gates, setGates] = useState(INITIAL_GATES);
  const [canals, setCanals] = useState(DRAINAGE_CANALS);
  const [alerts, setAlerts] = useState([]);

  // Traffy Fondue Reports
  const [traffyReports, setTraffyReports] = useState(INITIAL_TRAFFY_REPORTS);
  const [selectedReportId, setSelectedReportId] = useState(INITIAL_TRAFFY_REPORTS[0]?.id || null);
  const [reportFilter, setReportFilter] = useState("All");
  const [reportCategoryFilter, setReportCategoryFilter] = useState("All");
  const [reportSearch, setReportSearch] = useState("");
  const [traffyIntegration, setTraffyIntegration] = useState(TRAFFY_INTEGRATION_STATUS);

  // Settings & Feedback
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [toast, setToast] = useState("");
  const [confirmState, setConfirmState] = useState(null);

  const forecastAbortRef = useRef(null);
  const toastTimerRef = useRef(null);
  const gateTimerRef = useRef(null);

  const L = useCallback((en, th) => translate(lang, en, th), [lang]);

  const notify = useCallback(message => {
    clearTimeout(toastTimerRef.current);
    setToast(message);
    toastTimerRef.current = setTimeout(() => setToast(""), 3200);
  }, []);

  const loadForecast = useCallback(
    async (nextSim = simParams, nextDropout = sensorDropout, { keepDecisions = false } = {}) => {
      forecastAbortRef.current?.abort();
      const controller = new AbortController();
      forecastAbortRef.current = controller;
      setForecastBusy(true);
      setForecastError("");

      try {
        const result = await runFloodForecast(nextSim, {
          sensorDropout: nextDropout,
          apiBaseUrl: settings.apiBaseUrl,
          signal: controller.signal
        });
        if (!controller.signal.aborted) {
          setForecast(result);
          setAppliedSim(nextSim);
          setAlerts(prev => {
            const nextAlerts = buildAlertsFromForecast(result);
            const ackMap = new Map(prev.map(a => [a.hotspotId, a.ack]));
            return nextAlerts.map(a => ({ ...a, ack: keepDecisions ? Boolean(ackMap.get(a.hotspotId)) : false }));
          });
          if (!keepDecisions) setRlDecisions({});
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setForecastError(err?.message || "Simulation failed");
        }
      } finally {
        if (!controller.signal.aborted) {
          setForecastBusy(false);
        }
      }
    },
    [simParams, sensorDropout, settings.apiBaseUrl]
  );

  // Initial load
  useEffect(() => {
    loadForecast(DEFAULT_SIM_PARAMS, false);
    fetchTraffyReports({ apiBaseUrl: settings.apiBaseUrl })
      .then(res => {
        if (Array.isArray(res.reports) && res.reports.length) {
          setTraffyReports(res.reports);
        }
      })
      .catch(() => {});
    return () => {
      forecastAbortRef.current?.abort();
      clearTimeout(toastTimerRef.current);
      clearTimeout(gateTimerRef.current);
    };
  }, []);

  // Live Telemetry Stream tick every 3.5 seconds when enabled
  useEffect(() => {
    if (!liveStream) return undefined;

    const interval = setInterval(() => {
      const now = new Date();
      const timeStr = formatBangkokTime(now);
      setLastTickTime(timeStr);

      setSensors(prev =>
        prev.map((s, idx) => {
          if (s.st === "offline" || s.st === "maintenance") {
            return { ...s, age: Math.min(59, s.age + 3) };
          }
          const deltaWl = Math.sin(now.getSeconds() * 0.4 + idx) * 0.03;
          const nextWl = Math.max(0.4, Math.min(3.5, +(s.wl + deltaWl).toFixed(2)));
          const baseRain = Math.round(appliedSim.rain * (0.55 + (idx % 4) * 0.08));
          const jitterRain = Math.round(Math.cos(now.getSeconds() * 0.5 + idx) * 2);
          const nextRf = Math.max(0, baseRain + jitterRain);
          const nextSig = Math.max(-95, Math.min(-48, s.sig + ((now.getSeconds() + idx) % 3) - 1));
          return {
            ...s,
            wl: nextWl,
            rf: nextRf,
            sig: nextSig,
            age: 1 + ((idx + now.getSeconds()) % 4)
          };
        })
      );

      setSensorTrend(prev => {
        const last = prev[prev.length - 1];
        const nextCanal = Math.max(0.8, Math.min(3.4, +(last.canal + Math.sin(now.getSeconds() * 0.35) * 0.04).toFixed(2)));
        const nextRain = Math.max(0, Math.round(appliedSim.rain * 0.65 + Math.cos(now.getSeconds() * 0.3) * 3));
        const label = timeStr.slice(0, 5);
        return [...prev.slice(-6), { time: label, canal: nextCanal, rain: nextRain }];
      });

      setPumps(prev =>
        prev.map((p, idx) => {
          if (p.st !== "Running") return p;
          const nextCap = Math.max(1.0, Math.min(p.max, +(p.cap + Math.sin(now.getSeconds() * 0.3 + idx) * 0.15).toFixed(1)));
          return {
            ...p,
            cap: nextCap,
            kw: Math.round(nextCap * 50),
            lv: Math.max(1.2, Math.min(3.3, +(p.lv + Math.cos(now.getSeconds() * 0.25 + idx) * 0.02).toFixed(2)))
          };
        })
      );

      setCanals(prev =>
        prev.map((c, idx) => {
          const nextLvl = Math.max(1.0, Math.min(3.3, +(c.levelM + Math.sin(now.getSeconds() * 0.2 + idx) * 0.02).toFixed(2)));
          const nextPct = Math.max(25, Math.min(98, Math.round((nextLvl / 3.1) * 100)));
          return {
            ...c,
            levelM: nextLvl,
            capacityPct: nextPct,
            status: nextPct >= 85 ? "High" : nextPct >= 70 ? "Rising" : "Normal",
            statusTh: nextPct >= 85 ? "ระดับน้ำสูง" : nextPct >= 70 ? "กำลังเพิ่มสูง" : "ปกติ",
            tone: nextPct >= 85 ? "cr" : nextPct >= 70 ? "wn" : "ok"
          };
        })
      );

      setTraffyIntegration(prev => ({
        ...prev,
        connectionStatus: "Live Stream Active",
        connectionStatusTh: "สตรีมข้อมูลสดทำงานอยู่",
        lastSync: `2026-12-03 ${timeStr} ICT`
      }));
    }, 3500);

    return () => clearInterval(interval);
  }, [liveStream, appliedSim.rain]);

  // Sync lang and theme attributes on <html>
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dataset.theme = theme;
  }, [lang, theme]);

  // Forecast timeline playback
  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = setInterval(() => {
      setForecastStep(prev => (prev + 1) % FORECAST_STEPS.length);
    }, 1200);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const allowedPages = ROLES[role] || ROLES.admin;

  const navigate = useCallback(
    targetPage => {
      if (!allowedPages.includes(targetPage)) return;
      setPage(targetPage);
      setIsPlaying(false);
      setMobileNavOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [allowedPages]
  );

  const changeRole = useCallback(nextRole => {
    const allowed = ROLES[nextRole] || ROLES.admin;
    setRoleState(nextRole);
    setPage(allowed[0]);
    setIsPlaying(false);
    setSelectedHotspotId(null);
    setMobileNavOpen(false);
  }, []);

  const toggleMapLayer = useCallback(layerId => {
    setMapLayers(prev => ({ ...prev, [layerId]: !prev[layerId] }));
  }, []);

  const setAllMapLayers = useCallback(enabled => {
    setMapLayers(prev => {
      const next = {};
      for (const k of Object.keys(prev)) next[k] = enabled;
      return next;
    });
  }, []);

  const acknowledgeAlert = useCallback(
    alertId => {
      setAlerts(prev => prev.map(a => (a.id === alertId ? { ...a, ack: true } : a)));
      notify(L("Alert acknowledged", "รับทราบคำเตือนแล้ว"));
    },
    [L, notify]
  );

  const acknowledgeAllAlerts = useCallback(() => {
    setAlerts(prev => prev.map(a => ({ ...a, ack: true })));
    notify(L("All active alerts acknowledged", "รับทราบคำเตือนทั้งหมดแล้ว"));
  }, [L, notify]);

  const recalcFromInfrastructure = useCallback(
    (nextPumps, nextGates) => {
      const totalMax = nextPumps.reduce((s, p) => s + (p.st === "Maintenance" ? 0 : p.max), 0);
      const totalRunningCap = nextPumps.reduce((s, p) => s + (p.st === "Running" ? p.cap : 0), 0);
      const avgGateOpen = nextGates.reduce((s, g) => s + g.op, 0) / Math.max(1, nextGates.length);
      const pumpPct = Math.max(0, Math.min(100, Math.round((totalRunningCap / Math.max(1, totalMax)) * 100)));
      const drainPct = Math.max(30, Math.min(100, Math.round(45 + avgGateOpen * 0.55)));
      const nextSim = { ...simParams, pump: pumpPct, drain: drainPct };
      setSimParams(nextSim);
      loadForecast(nextSim, sensorDropout, { keepDecisions: true });
    },
    [simParams, sensorDropout, loadForecast]
  );

  const dispatchSimulatedPump = useCallback(
    (pumpId, action = "boost") => {
      setPumps(prev => {
        const nextPumps = prev.map(p => {
          if (p.id !== pumpId || p.st === "Maintenance") return p;
          if (action === "stop") {
            return { ...p, st: "Standby", cap: 0, kw: 0 };
          }
          const factor = action === "max" ? 0.95 : 0.85;
          const nextCap = +(p.max * factor).toFixed(1);
          return {
            ...p,
            st: "Running",
            cap: nextCap,
            kw: Math.round(nextCap * 50)
          };
        });
        recalcFromInfrastructure(nextPumps, gates);
        return nextPumps;
      });
      notify(
        action === "stop"
          ? `${pumpId} · ${L("Moved to standby (Sim)", "ปรับเป็นโหมดพร้อมทำงาน (จำลอง)")}`
          : `${pumpId} · ${L("Pump dispatch applied — forecast updated", "สั่งเดินเครื่องสูบน้ำแล้ว — อัปเดตผลพยากรณ์")}`
      );
    },
    [L, gates, notify, recalcFromInfrastructure]
  );

  const setSimulatedGateOpening = useCallback(
    (gateId, openingPct) => {
      setGates(prev => {
        const nextGates = prev.map(g => (g.id === gateId ? { ...g, op: Number(openingPct) } : g));
        clearTimeout(gateTimerRef.current);
        gateTimerRef.current = setTimeout(() => {
          recalcFromInfrastructure(pumps, nextGates);
        }, 250);
        return nextGates;
      });
    },
    [pumps, recalcFromInfrastructure]
  );

  const applyRlStrategy = useCallback(
    scenario => {
      if (!scenario) return;
      const targetPumpRatio = Math.max(0.2, scenario.pump);
      const targetGatePct = Math.round(scenario.gate * 100);

      const nextPumps = pumps.map(p => {
        if (p.st === "Maintenance") return p;
        if (scenario.pump === 0) return { ...p, st: "Standby", cap: 0, kw: 0 };
        const nextCap = +(p.max * targetPumpRatio).toFixed(1);
        return { ...p, st: "Running", cap: nextCap, kw: Math.round(nextCap * 50) };
      });
      const nextGates = gates.map(g => ({ ...g, op: targetGatePct }));
      setPumps(nextPumps);
      setGates(nextGates);

      const nextSim = {
        ...simParams,
        pump: Math.round(scenario.pump * 100),
        drain: Math.max(35, Math.min(100, Math.round(45 + targetGatePct * 0.55)))
      };
      setSimParams(nextSim);
      setRlDecisions(prev => ({
        ...prev,
        [scenario.name]: L("Applied & Active (Sim)", "ใช้งานแผนนี้แล้ว (จำลอง)")
      }));
      loadForecast(nextSim, sensorDropout, { keepDecisions: true });
      notify(`${scenario.name} · ${L("RL strategy applied to live simulation", "นำแผน RL ไปใช้ในการจำลองสดแล้ว")}`);
    },
    [L, gates, loadForecast, notify, pumps, sensorDropout, simParams]
  );

  const toggleSensorDropout = useCallback(
    checked => {
      setSensorDropout(checked);
      loadForecast(appliedSim, checked);
    },
    [appliedSim, loadForecast]
  );

  const applyTraffyStatus = useCallback(
    async (reportId, nextStatus, note) => {
      const update = await updateTraffyReportStatus({
        reportId,
        nextStatus,
        actor: ROLE_LABELS_FOR_ACTOR(role),
        note,
        apiBaseUrl: settings.apiBaseUrl
      });

      setTraffyReports(prev =>
        prev.map(rep =>
          rep.id === reportId
            ? {
                ...rep,
                status: update.status,
                lastUpdated: update.lastUpdated,
                history: [...(rep.history || []), update.historyEntry]
              }
            : rep
        )
      );
      notify(`${reportId} → ${nextStatus}`);
    },
    [notify, role, settings.apiBaseUrl]
  );

  const addLiveTraffyReport = useCallback(
    ({ hotspotId, title, category, severity, description }) => {
      const hotspot = HOTSPOTS.find(h => h.id === hotspotId) || HOTSPOTS[1];
      const now = new Date();
      const timeStr = formatBangkokTime(now);
      const id = `TF-DM-2026-${String(Math.floor(430 + Math.random() * 550))}`;
      const jitterLat = (Math.random() - 0.5) * 0.0025;
      const jitterLng = (Math.random() - 0.5) * 0.0025;
      const spotSeries = forecast?.hotspots?.find(h => h.id === hotspot.id)?.depths;
      const predictedDepth = spotSeries ? Math.round(spotSeries[forecastStep] ?? hotspot.peakRef) : hotspot.peakRef;
      const nearbySensor = sensors.find(s => hotspot.nearbySensorIds.includes(s.id));
      const sensorDepthCm = nearbySensor ? Math.round(nearbySensor.wl * 18) : 25;

      const newReport = {
        id,
        title: title || `Flash floodwater reported at ${hotspot.name}`,
        titleTh: title || `รายงานน้ำท่วมขังบริเวณ${hotspot.th}`,
        location: hotspot.name,
        locationTh: hotspot.th,
        lat: +(hotspot.lat + jitterLat).toFixed(5),
        lng: +(hotspot.lng + jitterLng).toFixed(5),
        x: Math.max(40, Math.min(600, hotspot.x + Math.round((Math.random() - 0.5) * 26))),
        y: Math.max(40, Math.min(320, hotspot.y + Math.round((Math.random() - 0.5) * 26))),
        category: category || "Road Flooding",
        categoryTh: category === "Canal Overflow" ? "น้ำคลองเอ่อล้นตลิ่ง" : category === "Drainage Blockage" ? "ท่อระบายน้ำอุดตัน" : "น้ำท่วมผิวจราจร",
        description: description || `Live citizen submission reporting ${severity.toLowerCase()} surface water accumulation near ${hotspot.name}.`,
        descriptionTh: description || `รายงานใหม่จากประชาชนในพื้นที่${hotspot.th}`,
        severity: severity || "High",
        submittedAt: `2026-12-03 ${timeStr.slice(0, 5)}`,
        lastUpdated: `2026-12-03 ${timeStr.slice(0, 5)}`,
        source: "Traffy Fondue",
        status: "New",
        imageUrl: traffyReports[0]?.imageUrl,
        relatedSensors: hotspot.nearbySensorIds.slice(0, 2),
        hotspotId: hotspot.id,
        aiFusion: {
          nearbySensorDepthCm: sensorDepthCm,
          predictedDepthCm: predictedDepth,
          confidencePct: 86,
          consistentWithSensors: Math.abs(sensorDepthCm - predictedDepth) < 25,
          needsAdditionalVerification: true,
          summaryEn: `Correlated with ${hotspot.nearbySensorIds[0]} telemetry and 2D FNO forecast cell for ${hotspot.name}.`,
          summaryTh: `เชื่อมโยงกับเซนเซอร์ ${hotspot.nearbySensorIds[0]} และผลการพยากรณ์ 2D FNO สำหรับ${hotspot.th}`
        },
        history: [
          { time: timeStr.slice(0, 5), actor: "Live Citizen Feed", note: "New report ingested into triage queue" }
        ]
      };

      setTraffyReports(prev => [newReport, ...prev]);
      setSelectedReportId(id);
      notify(`${L("New Traffy report received", "ได้รับรายงานใหม่")}: ${id}`);
      return newReport;
    },
    [L, forecast?.hotspots, forecastStep, notify, sensors, traffyReports]
  );

  const requestConfirmation = useCallback(config => {
    setConfirmState(config);
  }, []);

  const closeConfirmation = useCallback(() => {
    setConfirmState(null);
  }, []);

  const resetAllSimulations = useCallback(() => {
    setSimParams(DEFAULT_SIM_PARAMS);
    setSensorDropout(false);
    setSensors(INITIAL_SENSORS);
    setSensorTrend(SENSOR_24H_TREND);
    setPumps(INITIAL_PUMPS);
    setGates(INITIAL_GATES);
    setCanals(DRAINAGE_CANALS);
    setTraffyReports(INITIAL_TRAFFY_REPORTS);
    setForecastStep(0);
    setIsPlaying(false);
    setSettings(DEFAULT_SETTINGS);
    loadForecast(DEFAULT_SIM_PARAMS, false);
    notify(L("All simulation parameters reset to baseline", "รีเซ็ตค่าจำลองทั้งหมดกลับสู่ค่าเริ่มต้นแล้ว"));
  }, [L, loadForecast, notify]);

  const value = useMemo(
    () => ({
      page,
      navigate,
      lang,
      setLang,
      L,
      theme,
      setTheme,
      role,
      changeRole,
      allowedPages,
      sidebarCollapsed,
      setSidebarCollapsed,
      mobileNavOpen,
      setMobileNavOpen,
      liveStream,
      setLiveStream,
      lastTickTime,
      mapMode,
      setMapMode,
      mapLayers,
      toggleMapLayer,
      setAllMapLayers,
      selectedHotspotId,
      setSelectedHotspotId,
      forecastStep,
      setForecastStep,
      isPlaying,
      setIsPlaying,
      simParams,
      setSimParams,
      appliedSim,
      sensorDropout,
      toggleSensorDropout,
      forecast,
      forecastBusy,
      forecastError,
      loadForecast,
      rlDecisions,
      setRlDecisions,
      applyRlStrategy,
      sensors,
      sensorTrend,
      pumps,
      dispatchSimulatedPump,
      gates,
      setSimulatedGateOpening,
      canals,
      alerts,
      acknowledgeAlert,
      acknowledgeAllAlerts,
      traffyReports,
      selectedReportId,
      setSelectedReportId,
      reportFilter,
      setReportFilter,
      reportCategoryFilter,
      setReportCategoryFilter,
      reportSearch,
      setReportSearch,
      traffyIntegration,
      applyTraffyStatus,
      addLiveTraffyReport,
      settings,
      setSettings,
      toast,
      notify,
      confirmState,
      requestConfirmation,
      closeConfirmation,
      resetAllSimulations
    }),
    [
      page,
      navigate,
      lang,
      L,
      theme,
      role,
      changeRole,
      allowedPages,
      sidebarCollapsed,
      mobileNavOpen,
      liveStream,
      lastTickTime,
      mapMode,
      mapLayers,
      toggleMapLayer,
      setAllMapLayers,
      selectedHotspotId,
      forecastStep,
      isPlaying,
      simParams,
      appliedSim,
      sensorDropout,
      toggleSensorDropout,
      forecast,
      forecastBusy,
      forecastError,
      loadForecast,
      rlDecisions,
      applyRlStrategy,
      sensors,
      sensorTrend,
      pumps,
      dispatchSimulatedPump,
      gates,
      setSimulatedGateOpening,
      canals,
      alerts,
      acknowledgeAlert,
      acknowledgeAllAlerts,
      traffyReports,
      selectedReportId,
      reportFilter,
      reportCategoryFilter,
      reportSearch,
      traffyIntegration,
      applyTraffyStatus,
      addLiveTraffyReport,
      settings,
      toast,
      notify,
      confirmState,
      requestConfirmation,
      closeConfirmation,
      resetAllSimulations
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

function ROLE_LABELS_FOR_ACTOR(role) {
  if (role === "resp") return "Emergency Responder";
  if (role === "res") return "Public Viewer";
  return "BMA Ops Admin";
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
