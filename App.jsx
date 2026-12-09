import React, { useRef } from "react";
import { AppProvider, useApp } from "./context/AppContext";
import { Sidebar } from "./components/layout/Sidebar";
import { Header } from "./components/layout/Header";
import { ConfirmDialog } from "./components/common/ConfirmDialog";
import { OverviewPage } from "./pages/OverviewPage";
import { FloodMapPage } from "./pages/FloodMapPage";
import { TraffyReportsPage } from "./pages/TraffyReportsPage";
import { SensorsPage } from "./pages/SensorsPage";
import { InfrastructurePage } from "./pages/InfrastructurePage";
import { ForecastPage } from "./pages/ForecastPage";
import { RLStrategiesPage } from "./pages/RLStrategiesPage";
import { AlertsPage } from "./pages/AlertsPage";
import { HistoricalPage } from "./pages/HistoricalPage";
import { PerformancePage } from "./pages/PerformancePage";
import { SettingsPage } from "./pages/SettingsPage";
import { PublicDashboardPage } from "./pages/PublicDashboardPage";

import { AIWalkthroughPage } from "./pages/AIWalkthroughPage";

const PAGE_COMPONENTS = {
  Walkthrough: AIWalkthroughPage,
  Overview: OverviewPage,
  FloodMap: FloodMapPage,
  Traffy: TraffyReportsPage,
  Sensors: SensorsPage,
  Infra: InfrastructurePage,
  Forecast: ForecastPage,
  Control: RLStrategiesPage,
  Alerts: AlertsPage,
  History: HistoricalPage,
  Perf: PerformancePage,
  Settings: SettingsPage,
  Public: PublicDashboardPage
};

function AppShell() {
  const { page, mobileNavOpen, toast } = useApp();
  const menuTriggerRef = useRef(null);
  const ActivePage = PAGE_COMPONENTS[page] || OverviewPage;

  return (
    <div className="shell">
      <Sidebar menuTriggerRef={menuTriggerRef} />

      <div className="workspace" inert={mobileNavOpen || undefined}>
        <Header menuTriggerRef={menuTriggerRef} />
        <main key={page}>
          <ActivePage />
        </main>
      </div>

      <ConfirmDialog />
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}

export function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

export default App;

