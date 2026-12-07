import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Activity,
  Beaker,
  BookOpen,
  Boxes,
  ChevronDown,
  CircleHelp,
  GitBranch,
  LayoutDashboard,
  Menu,
  Network,
  Play,
  Plug,
  ScrollText,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react'
import { useState } from 'react'

const navigation = [
  { label: 'Overview', to: '/app', icon: LayoutDashboard },
  { label: 'Runs', to: '/app/runs', icon: Activity },
  { label: 'Scenarios', to: '/app/scenarios', icon: Beaker },
  { label: 'Subnets', to: '/app/subnets', icon: Network },
  { label: 'Reports', to: '/app/reports', icon: ScrollText },
]

const secondaryNavigation = [
  { label: 'Integrations', to: '/app/integrations', icon: Plug },
  { label: 'Settings', to: '/app/settings', icon: Settings },
]

export function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const pageLabel = navigation.concat(secondaryNavigation).find((item) => item.to === location.pathname)?.label ?? (location.pathname.startsWith('/app/runs') ? 'Runs' : location.pathname.startsWith('/app/scenarios') ? 'Scenarios' : location.pathname.startsWith('/app/reports') ? 'Reports' : 'Overview')

  return (
    <div className="app-frame">
      <aside className={`app-sidebar ${mobileOpen ? 'is-open' : ''}`}>
        <div className="sidebar-topline">
          <NavLink to="/" className="app-brand" onClick={() => setMobileOpen(false)}>
            <span className="brand-mark"><ShieldCheck size={17} /></span>
            <span>NeuronGuard</span>
          </NavLink>
          <button className="icon-button sidebar-close" aria-label="Close navigation" onClick={() => setMobileOpen(false)}><X size={18} /></button>
        </div>

        <div className="workspace-switcher">
          <span className="workspace-avatar">AL</span>
          <span className="workspace-copy"><strong>Acme Labs</strong><small>Developer workspace</small></span>
          <ChevronDown size={15} aria-hidden="true" />
        </div>

        <nav className="sidebar-nav" aria-label="Application navigation">
          <span className="nav-section-label">Workspace</span>
          {navigation.map(({ label, to, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/app'} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={() => setMobileOpen(false)}>
              <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
              <span>{label}</span>
              {label === 'Runs' && <span className="nav-count">4</span>}
            </NavLink>
          ))}
          <span className="nav-section-label nav-section-secondary">Manage</span>
          {secondaryNavigation.map(({ label, to, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={() => setMobileOpen(false)}>
              <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-status"><span className="online-dot" /> All systems operational</div>
          <div className="sidebar-help"><CircleHelp size={15} /><span>Documentation</span><BookOpen size={14} /></div>
          <div className="user-row"><span className="user-avatar">UI</span><span><strong>Umar Idris</strong><small>Owner</small></span><ChevronDown size={14} /></div>
        </div>
      </aside>

      {mobileOpen && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}

      <main className="app-main">
        <header className="app-header">
          <div className="header-left">
            <button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setMobileOpen(true)}><Menu size={20} /></button>
            <div><span className="header-kicker">Acme Labs / Testnet</span><h1>{pageLabel}</h1></div>
          </div>
          <div className="header-actions">
            <button className="environment-select"><span className="environment-dot" />Testnet shadow<ChevronDown size={14} /></button>
            <button className="header-docs"><BookOpen size={16} /><span>Docs</span></button>
            <button className="avatar-button" aria-label="Open profile menu">UI</button>
          </div>
        </header>
        <div className="app-content">
          <Outlet />
        </div>
      </main>

      <button className="floating-run-button" onClick={() => navigate('/app/runs/new')}><Play size={16} fill="currentColor" /> Run simulation</button>
    </div>
  )
}
