import React, { useEffect, useState } from "react";
import { Bell, Menu, Moon, Radio, Sun } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { ROLE_LABELS, getPageTitle } from "../../i18n/translations";

export function Header({ menuTriggerRef }) {
  const {
    page,
    navigate,
    allowedPages,
    lang,
    setLang,
    L,
    theme,
    setTheme,
    role,
    changeRole,
    mobileNavOpen,
    setMobileNavOpen,
    alerts,
    notify,
    forecastBusy,
    liveStream,
    setLiveStream
  } = useApp();

  const [now, setNow] = useState(() => new Date());
  const unread = alerts.filter(a => !a.ack);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const currentPageTitle = getPageTitle(lang, page);

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          ref={menuTriggerRef}
          className="b icon-button burger"
          aria-label={L("Open navigation", "เปิดเมนู")}
          aria-expanded={mobileNavOpen}
          aria-controls="sidebar"
          onClick={() => setMobileNavOpen(true)}
        >
          <Menu size={18} />
        </button>

        <div className="topbar-title-block">
          <div className="topbar-page-title">{currentPageTitle}</div>
          <div className="system-status">
            <span className="basin-label">
              {L("Don Mueang Pilot · Bangkok", "พื้นที่นำร่องเขตดอนเมือง · กทม.")}
            </span>
            {page === "Walkthrough" ? (
              <span className="status-chip simulation">{L("Synthetic scenario", "สถานการณ์สังเคราะห์")}</span>
            ) : <>
            <button
              type="button"
              className={`status-chip live-toggle ${liveStream ? "live-on" : "simulation"}`}
              aria-pressed={liveStream}
              title={L("Toggle live telemetry stream", "เปิด/หยุดการอัปเดตข้อมูลสด")}
              onClick={() => {
                const next = !liveStream;
                setLiveStream(next);
                notify(next ? L("Live telemetry stream resumed", "เปิดการสตรีมข้อมูลสดแล้ว") : L("Live telemetry stream paused", "หยุดการสตรีมข้อมูลสดชั่วคราว"));
              }}
            >
              <i />
              {liveStream ? L("LIVE Stream", "สด LIVE") : L("Stream Paused", "หยุดชั่วคราว")}
            </button>
            <span className="status-chip">
              <i />
              {forecastBusy
                ? L("Running FNO+GNN...", "กำลังคำนวณ FNO+GNN...")
                : L("2D FNO + 1D GNN Active", "2D FNO + 1D GNN พร้อมใช้งาน")}
            </span>
            </>}
          </div>
        </div>
      </div>

      <div className="top-actions">
        <time dateTime={now.toISOString()}>
          {now.toLocaleString(lang === "th" ? "th-TH" : "en-GB", {
            dateStyle: "medium",
            timeStyle: "medium",
            timeZone: "Asia/Bangkok"
          })}{" "}
          ICT
        </time>

        <button
          className="b notification"
          aria-label={`${L("Unread alerts", "การแจ้งเตือนที่ยังไม่รับทราบ")}: ${unread.length}`}
          title={L("View Alerts & Notifications", "ไปยังหน้าการแจ้งเตือน")}
          onClick={() => {
            if (allowedPages.includes("Alerts")) {
              navigate("Alerts");
            } else {
              notify(
                unread.length
                  ? `${unread.length} ${L("active threshold warnings", "คำเตือนที่ยังไม่รับทราบ")}`
                  : L("No active warnings", "ไม่มีคำเตือนที่ยังไม่รับทราบ")
              );
            }
          }}
        >
          <Bell size={15} />
          <span>{unread.length}</span>
        </button>

        <button
          className="b language"
          aria-label={L("Switch language to Thai", "เปลี่ยนภาษาเป็นอังกฤษ")}
          onClick={() => setLang(lang === "en" ? "th" : "en")}
        >
          <Radio size={14} style={{ opacity: 0.7 }} />
          {lang === "en" ? "TH / ไทย" : "EN"}
        </button>

        <button
          className="b icon-button"
          aria-label={L("Toggle color theme", "สลับธีมสว่าง/มืด")}
          title={L("Toggle Light/Dark theme", "สลับธีม")}
          onClick={() => setTheme(theme === "light" ? "dark" : "light")}
        >
          {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
        </button>

        <select
          className="role-select"
          aria-label={L("User role", "บทบาทผู้ใช้งาน")}
          value={role}
          onChange={e => changeRole(e.target.value)}
        >
          {Object.entries(ROLE_LABELS).map(([key, labels]) => (
            <option key={key} value={key}>
              {lang === "th" ? labels.th : labels.en}
            </option>
          ))}
        </select>
      </div>
    </header>
  );
}

