import React from "react";
import { RotateCcw, Save } from "lucide-react";
import { useApp } from "../context/AppContext";
import { TILE_PROVIDERS } from "../services/mapService";
import { API_ENDPOINTS } from "../services/apiClient";
import { PageContainer } from "../components/layout/PageContainer";

export function SettingsPage() {
  const {
    L,
    lang,
    setLang,
    theme,
    setTheme,
    mapMode,
    setMapMode,
    settings,
    setSettings,
    resetAllSimulations,
    requestConfirmation,
    notify
  } = useApp();

  return (
    <PageContainer
      title={L("Platform Settings & Integration Config", "ตั้งค่าระบบและการเชื่อมต่อแผนที่ / Backend")}
      subtitle={L(
        "Configure satellite tile providers, future backend API base URL, display language, and simulation reset controls",
        "ตั้งค่าผู้ให้บริการแผนที่ดาวเทียม จุดเชื่อมต่อ Backend API ในอนาคต ภาษา และรีเซ็ตค่าจำลอง"
      )}
    >
      <div className="grid g2">
        <section className="card">
          <h2>{L("Map & Satellite Tile Provider", "ผู้ให้บริการแผนที่ดาวเทียมและแผนที่ฐาน")}</h2>
          <div className="grid" style={{ marginTop: 12 }}>
            <label className="settings-field">
              <span>{L("Default Map Mode", "โหมดแผนที่เริ่มต้น")}</span>
              <select value={mapMode} onChange={e => setMapMode(e.target.value)}>
                <option value="satellite">{L("Satellite View (Leaflet)", "แผนที่ดาวเทียม (Satellite)")}</option>
                <option value="graphic">{L("2D Graphic Map (Schematic SVG)", "แผนที่กราฟิก 2 มิติ (SVG)")}</option>
              </select>
            </label>

            <label className="settings-field">
              <span>{L("Satellite / Tile Provider", "ผู้ให้บริการ Tile แผนที่")}</span>
              <select
                value={settings.tileProvider}
                onChange={e => setSettings(prev => ({ ...prev, tileProvider: e.target.value }))}
              >
                {Object.values(TILE_PROVIDERS).map(p => (
                  <option key={p.id} value={p.id}>{L(p.name, p.nameTh)}</option>
                ))}
              </select>
            </label>

            {settings.tileProvider === "custom" && (
              <>
                <label className="settings-field">
                  <span>{L("Custom XYZ Tile URL", "URL แผนที่ XYZ กำหนดเอง")}</span>
                  <input
                    type="text"
                    placeholder="https://tiles.example.com/{z}/{x}/{y}.png?key={apiKey}"
                    value={settings.customTileUrl}
                    onChange={e => setSettings(prev => ({ ...prev, customTileUrl: e.target.value }))}
                  />
                </label>
                <label className="settings-field">
                  <span>{L("Provider API Key (Optional)", "API Key (ถ้ามี)")}</span>
                  <input
                    type="text"
                    placeholder="Enter tile API key..."
                    value={settings.customApiKey}
                    onChange={e => setSettings(prev => ({ ...prev, customApiKey: e.target.value }))}
                  />
                </label>
              </>
            )}

            <button
              type="button"
              className="b p"
              onClick={() => notify(L("Map tile configuration saved", "บันทึกการตั้งค่าแผนที่แล้ว"))}
            >
              <Save size={14} /> {L("Apply Map Settings", "บันทึกการตั้งค่าแผนที่")}
            </button>
          </div>
        </section>

        <section className="card">
          <h2>{L("Interface & Backend API Readiness", "ตั้งค่าหน้าจอและการเชื่อมต่อ Backend ในอนาคต")}</h2>
          <div className="grid" style={{ marginTop: 12 }}>
            <label className="settings-field">
              <span>{L("Interface Language", "ภาษาหน้าจอ")}</span>
              <select value={lang} onChange={e => setLang(e.target.value)}>
                <option value="en">English (Default)</option>
                <option value="th">ภาษาไทย (Thai)</option>
              </select>
            </label>

            <label className="settings-field">
              <span>{L("Color Theme", "ธีมสี")}</span>
              <select value={theme} onChange={e => setTheme(e.target.value)}>
                <option value="light">{L("Light Command Theme", "โหมดสว่าง (Light)")}</option>
                <option value="dark">{L("Dark Night-Ops Theme", "โหมดมืด (Dark)")}</option>
              </select>
            </label>

            <label className="settings-field">
              <span>{L("Backend Base URL (Optional)", "Backend API Base URL (ถ้ามี)")}</span>
              <input
                type="text"
                placeholder="e.g. https://api.hydrokairos.local"
                value={settings.apiBaseUrl}
                onChange={e => setSettings(prev => ({ ...prev, apiBaseUrl: e.target.value }))}
              />
            </label>

            <button
              type="button"
              className="b danger-outline-btn"
              onClick={() =>
                requestConfirmation({
                  title: L("Reset all simulation data?", "รีเซ็ตข้อมูลจำลองทั้งหมดหรือไม่?"),
                  message: L(
                    "This restores storm parameters, pumps, floodgates, and Traffy Fondue statuses back to default values.",
                    "การดำเนินการนี้จะคืนค่าตัวแปรพายุ ปั๊มน้ำ ประตูน้ำ และสถานะรายงาน Traffy Fondue กลับสู่ค่าเริ่มต้น"
                  ),
                  confirmLabel: L("Reset All", "รีเซ็ต"),
                  cancelLabel: L("Cancel", "ยกเลิก"),
                  tone: "dg",
                  onConfirm: resetAllSimulations
                })
              }
            >
              <RotateCcw size={14} /> {L("Reset All Simulations", "รีเซ็ตการจำลองทั้งหมด")}
            </button>
          </div>
        </section>
      </div>

      <section className="card tw" style={{ marginTop: 16 }}>
        <h2>{L("Proposed Backend Integration Contracts (Frontend Ready)", "รายการ API Contract สำหรับพัฒนา Backend ในระยะถัดไป")}</h2>
        <small className="mut">
          {L(
            "Automatically uses local frontend data services in src/services/ when no backend URL is configured.",
            "ระบบจะใช้บริการข้อมูลภายใน src/services/ โดยอัตโนมัติเมื่อยังไม่ได้ระบุ Backend URL"
          )}
        </small>
        <table style={{ marginTop: 10 }}>
          <thead>
            <tr>
              <th>{L("Service Key", "โมดูล")}</th>
              <th>{L("Proposed Endpoint", "Endpoint ที่เตรียมไว้")}</th>
              <th>{L("Current State", "สถานะปัจจุบัน")}</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(API_ENDPOINTS).map(([key, endpoint]) => (
              <tr key={key}>
                <td><strong>{key}</strong></td>
                <td><code>{endpoint}</code></td>
                <td><span className="tag ok">{L("Frontend Ready", "พร้อมใช้งาน")}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </PageContainer>
  );
}
