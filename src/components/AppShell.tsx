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
import { useEffect, useState } from 'react'
import { useAuth } from '../auth'
import { loadSavedRuns } from '../runStore'
import { runs as fixtureRuns } from '../data'

const navigation = [
  { label: 'Overview', to: '/app', icon: LayoutDashboard },
  { label: 'Runs', to: '/app/runs', icon: Activity },
  { label: 'Scenarios', to: '/app/scenarios', icon: Beaker },
  { label: 'Subnets', to: '/app/subnets', icon: Network },
  { label: 'Reports', to: '/app/reports', icon: ScrollText },
]

const secondaryNavigation = [
  { label: 'Integrations', to: '/app/integrations', icon: Plug },
  { label: 'Wallet operations', to: '/app/wallet', icon: ShieldCheck },
  { label: 'Settings', to: '/app/settings', icon: Settings },
]

export function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  const runCount = loadSavedRuns().length + fixtureRuns.length
  const pageLabel = navigation.concat(secondaryNavigation).find((item) => item.to === location.pathname)?.label ?? (location.pathname.startsWith('/app/runs') ? 'Runs' : location.pathname.startsWith('/app/scenarios') ? 'Scenarios' : location.pathname.startsWith('/app/reports') ? 'Reports' : location.pathname.startsWith('/app/wallet') ? 'Wallet operations' : 'Overview')

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const isTyping = target?.matches('input, textarea, select, [contenteditable="true"]')
      if (event.key === 'Escape') setMobileOpen(false)
      if (isTyping || event.metaKey || event.ctrlKey || event.altKey) return
      if (event.key === '/') {
        const search = document.querySelector<HTMLInputElement>('[data-global-search]')
        if (search) { event.preventDefault(); search.focus() }
      }
      if (event.key.toLowerCase() === 'r') navigate('/app/runs/new')
      if (event.key.toLowerCase() === 'e') navigate('/app/reports')
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [navigate])

  return (
    <div className="app-frame">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <aside id="app-navigation" className={`app-sidebar ${mobileOpen ? 'is-open' : ''}`} aria-label="Application sidebar">
        <div className="sidebar-topline">
          <NavLink to="/" className="app-brand" onClick={() => setMobileOpen(false)}>
            <span className="brand-mark"><ShieldCheck size={17} /></span>
            <span>NeuronGuard</span>
          </NavLink>
            <button className="icon-button sidebar-close" aria-label="Close navigation" onClick={() => setMobileOpen(false)}><X size={18} aria-hidden="true" /></button>
        </div>

        <div className="workspace-switcher">
          <span className="workspace-avatar">NG</span>
          <span className="workspace-copy"><strong>NeuronGuard Lab</strong><small>{user ? 'Hosted workspace' : 'Local sandbox'}</small></span>
          <ChevronDown size={15} aria-hidden="true" />
        </div>

        <nav className="sidebar-nav" aria-label="Application navigation">
          <span className="nav-section-label">Workspace</span>
          {navigation.map(({ label, to, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/app'} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={() => setMobileOpen(false)}>
              <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
              <span>{label}</span>
              {label === 'Runs' && <span className="nav-count">{runCount}</span>}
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
          <div className="sidebar-status" role="status"><span className="online-dot" /> Engine ready · read-only RPC</div>
          <button type="button" className="sidebar-help" onClick={() => { setMobileOpen(false); navigate('/docs') }} style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}><CircleHelp size={15} /><span>Documentation</span><BookOpen size={14} /></button>
          <div className="user-row"><span className="user-avatar">{(user?.name || 'L').slice(0, 1).toUpperCase()}</span><span><strong>{user?.name || 'Local operator'}</strong><small>{user ? 'Signed in' : 'No login required'}</small></span><ChevronDown size={14} /></div>
        </div>
      </aside>

      {mobileOpen && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}

      <main id="main-content" className="app-main" tabIndex={-1}>
        <header className="app-header">
          <div className="header-left">
            <button className="icon-button mobile-menu" aria-label="Open navigation" aria-controls="app-navigation" aria-expanded={mobileOpen} onClick={() => setMobileOpen(true)}><Menu size={20} aria-hidden="true" /></button>
            <div><span className="header-kicker">NeuronGuard / Testnet shadow</span><h1>{pageLabel}</h1></div>
          </div>
          <div className="header-actions">
            <button className="environment-select" onClick={() => navigate('/app/subnets')} aria-label="Open testnet shadow mode"><span className="environment-dot" />Testnet shadow<ChevronDown size={14} aria-hidden="true" /></button>
            <button className="header-docs" onClick={() => navigate('/docs')} aria-label="Open documentation"><BookOpen size={16} aria-hidden="true" /><span>Docs</span></button>
            <button className="avatar-button" onClick={() => navigate('/app/settings')} aria-label="Open settings">{(user?.name || 'NG').slice(0, 2).toUpperCase()}</button>
          </div>
        </header>
        <div className="app-content" aria-live="polite">
          <Outlet />
        </div>
      </main>

      <button className="floating-run-button" onClick={() => navigate('/app/runs/new')}><Play size={16} fill="currentColor" /> Run simulation</button>
    </div>
  )
}
