import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { DemoPage } from './pages/DemoPage'
import { LandingPage } from './pages/LandingPage'
import { OverviewPage } from './pages/OverviewPage'
import { PlaceholderPage } from './pages/PlaceholderPage'
import { RunDetailPage } from './pages/RunDetailPage'
import { ReportDetailPage } from './pages/ReportDetailPage'
import { ReportsPage } from './pages/ReportsPage'
import { IntegrationsPage } from './pages/IntegrationsPage'
import { ScenarioDetailPage } from './pages/ScenarioDetailPage'
import { ScenariosPage } from './pages/ScenariosPage'
import { SimulationPage } from './pages/SimulationPage'
import { SubnetsPage } from './pages/SubnetsPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/demo" element={<DemoPage />} />
        <Route path="/app" element={<AppShell />}>
          <Route index element={<OverviewPage />} />
          <Route path="runs" element={<PlaceholderPage />} />
          <Route path="runs/new" element={<SimulationPage />} />
          <Route path="runs/:runId" element={<RunDetailPage />} />
          <Route path="scenarios" element={<ScenariosPage />} />
          <Route path="scenarios/:scenarioId" element={<ScenarioDetailPage />} />
          <Route path="subnets" element={<SubnetsPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="reports/:reportId" element={<ReportDetailPage />} />
          <Route path="integrations" element={<IntegrationsPage />} />
          <Route path="settings" element={<PlaceholderPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
