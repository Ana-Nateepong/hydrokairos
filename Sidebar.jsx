import React, { useEffect, useRef } from "react";
import {
  Activity,
  Bell,
  ChartNoAxesCombined,
  Cpu,
  Gauge,
  Globe,
  History,
  Workflow,
  LayoutDashboard,
  Map,
  MessageSquareWarning,
  PanelLeftClose,
  PanelLeftOpen,
  Radio,
  Settings,
  SlidersHorizontal,
  X
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { NAV_SECTIONS, getPageTitle } from "../../i18n/translations";

const PAGE_ICONS = {
  Overview: LayoutDashboard,
  FloodMap: Map,
  Traffy: MessageSquareWarning,
  Sensors: Radio,
  Infra: Gauge,
  Forecast: ChartNoAxesCombined,
  Walkthrough: Workflow,
  Control: SlidersHorizontal,
  Alerts: Bell,
  History: History,
  Perf: Cpu,
  Settings: Settings,
  Public: Globe
};

export function Sidebar({ menuTriggerRef }) {
  const {
    page,
    navigate,
    lang,
    L,
    allowedPages,
    sidebarCollapsed,
    setSidebarCollapsed,
    mobileNavOpen,
    setMobileNavOpen,
    alerts,
    traffyReports
  } = useApp();

  const closeBtnRef = useRef(null);
  const unreadAlerts = alerts.filter(a => !a.ack).length;
  const newReports = traffyReports.filter(r => r.status === "New").length;

  useEffect(() => {
    if (!mobileNavOpen) return undefined;
    closeBtnRef.current?.focus();
    const mq = window.matchMedia("(min-width: 901px)");
    const onResize = () => {
      if (mq.matches) setMobileNavOpen(false);
    };
    const onEscape = e => {
      if (e.key === "Escape") setMobileNavOpen(false);
    };
    mq.addEventListener("change", onResize);
    document.addEventListener("keydown", onEscape);
    return () => {
      mq.removeEventListener("change", onResize);
      document.removeEventListener("keydown", onEscape);
      requestAnimationFrame(() => menuTriggerRef?.current?.focus());
    };
  }, [mobileNavOpen, setMobileNavOpen, menuTriggerRef]);

  return (
    <>
      {mobileNavOpen && (
        <div
          className="scrim"
          aria-hidden="true"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      <aside
        id="sidebar"
        className={`sidebar ${sidebarCollapsed ? "collapsed" : ""} ${mobileNavOpen ? "open" : ""}`}
        role={mobileNavOpen ? "dialog" : undefined}
        aria-modal={mobileNavOpen || undefined}
        aria-label={L("Main navigation", "เมนูหลัก")}
      >
        <div className="brand">
          <div className="brand-icon">
            <img src="/logo-mark.png" alt="HydroKairos" />
          </div>
          <div className="brand-text">
            <strong>
              <span className="brand-hydro">Hydro</span>
              <span className="brand-kairos">Kairos</span>
            </strong>
            <small>{L("Don Mueang Flood AI", "ระบบพยากรณ์น้ำท่วมดอนเมือง")}</small>
          </div>
        </div>

        <button
          ref={closeBtnRef}
          className="b icon-button mobile-close"
          aria-label={L("Close navigation", "ปิดเมนู")}
          onClick={() => setMobileNavOpen(false)}
        >
          <X size={16} />
        </button>

        <nav aria-label={L("Primary sidebar navigation", "เมนูหลักด้านข้าง")}>
          {NAV_SECTIONS.map(section => {
            const visiblePages = section.pages.filter(p => allowedPages.includes(p));
            if (!visiblePages.length) return null;
            return (
              <div className="nav-group" key={section.id}>
                <div className="nav-section">{L(section.en, section.th)}</div>
                {visiblePages.map(pageId => {
                  const Icon = PAGE_ICONS[pageId] || Activity;
                  const title = getPageTitle(lang, pageId);
                  const badgeCount =
                    pageId === "Alerts"
                      ? unreadAlerts
                      : pageId === "Traffy"
                        ? newReports
                        : 0;
                  return (
                    <button
                      key={pageId}
                      aria-current={page === pageId ? "page" : undefined}
                      aria-label={title}
                      title={title}
                      onClick={() => navigate(pageId)}
                    >
                      <Icon />
                      <span className="nav-label">{title}</span>
                      {badgeCount > 0 && (
                        <span className="nav-badge" aria-label={`${badgeCount}`}>
                          {badgeCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <button
          className="collapse"
          aria-label={sidebarCollapsed ? L("Expand sidebar", "ขยายเมนู") : L("Collapse sidebar", "ย่อเมนู")}
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
        >
          {sidebarCollapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
          <span>{L("Collapse sidebar", "ย่อเมนู")}</span>
        </button>
      </aside>
    </>
  );
}

