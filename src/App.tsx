import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { AuthProvider } from './auth'
import { DemoPage } from './pages/DemoPage'
import { DocsPage } from './pages/DocsPage'
import { LandingPage } from './pages/LandingPage'
import { LegalPage } from './pages/LegalPage'
import { OverviewPage } from './pages/OverviewPage'
import { RunsPage } from './pages/RunsPage'
import { RunDetailPage } from './pages/RunDetailPage'
import { ReportDetailPage } from './pages/ReportDetailPage'
import { ReportsPage } from './pages/ReportsPage'
import { IntegrationsPage } from './pages/IntegrationsPage'
import { ScenarioDetailPage } from './pages/ScenarioDetailPage'
import { ScenariosPage } from './pages/ScenariosPage'
import { SimulationPage } from './pages/SimulationPage'
import { SubnetsPage } from './pages/SubnetsPage'
import { SettingsPage } from './pages/SettingsPage'
import { WalletOperationsPage } from './pages/WalletOperationsPage'

export default function App() {
  return (
    <AuthProvider><BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/demo" element={<DemoPage />} />
        <Route path="/docs" element={<DocsPage />} />
        <Route path="/privacy" element={<LegalPage kind="privacy" />} />
        <Route path="/terms" element={<LegalPage kind="terms" />} />
        <Route path="/app" element={<AppShell />}>
          <Route index element={<OverviewPage />} />
          <Route path="runs" element={<RunsPage />} />
          <Route path="runs/new" element={<SimulationPage />} />
          <Route path="runs/:runId" element={<RunDetailPage />} />
          <Route path="scenarios" element={<ScenariosPage />} />
          <Route path="scenarios/:scenarioId" element={<ScenarioDetailPage />} />
          <Route path="subnets" element={<SubnetsPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="reports/:reportId" element={<ReportDetailPage />} />
          <Route path="integrations" element={<IntegrationsPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="wallet" element={<WalletOperationsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter></AuthProvider>
  )
}
