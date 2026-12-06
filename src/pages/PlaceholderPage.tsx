import { ArrowRight, Beaker, FileCheck2, GitBranch, Network, Settings2 } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'

const content: Record<string, { eyebrow: string; title: string; copy: string; icon: typeof Beaker }> = {
  '/app/runs': { eyebrow: 'Experiment history', title: 'Runs', copy: 'Every simulation, failure, and release decision will live here.', icon: FileCheck2 },
  '/app/runs/new': { eyebrow: 'New experiment', title: 'Run a simulation', copy: 'Choose a scenario pack and establish a reproducible release check.', icon: Beaker },
  '/app/scenarios': { eyebrow: 'Scenario library', title: 'Scenarios', copy: 'Stress the mechanism with controlled failures and adversarial behavior.', icon: Beaker },
  '/app/subnets': { eyebrow: 'Network surface', title: 'Subnets', copy: 'Connect protocols and environments without handing over wallet custody.', icon: Network },
  '/app/reports': { eyebrow: 'Evidence archive', title: 'Reports', copy: 'Shareable HTML and JSON evidence reports are coming next.', icon: FileCheck2 },
  '/app/integrations': { eyebrow: 'Developer workflow', title: 'Integrations', copy: 'Connect GitHub Actions, testnet shadow runs, and your team workflow.', icon: GitBranch },
  '/app/settings': { eyebrow: 'Workspace controls', title: 'Settings', copy: 'Manage environments, release thresholds, and workspace preferences.', icon: Settings2 },
}

export function PlaceholderPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const item = content[location.pathname] ?? content['/app/runs']
  const Icon = item.icon
  return <div className="placeholder-page"><div className="placeholder-icon"><Icon size={25} /></div><span className="eyebrow">{item.eyebrow}</span><h2>{item.title}</h2><p>{item.copy}</p><button className="button button-primary" onClick={() => navigate('/app')}><span>Back to Overview</span><ArrowRight size={15} /></button><div className="placeholder-note"><span className="online-dot" /> Phase 0 foundation is ready for the next build phase.</div></div>
}
