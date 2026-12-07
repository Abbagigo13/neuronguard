import { ArrowLeft, ArrowRight, Beaker, CheckCircle2, Clock3, Copy, Gauge, GitBranch, Info, Siren, Target, Users, WifiOff } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { StatusBadge } from '../components/StatusBadge'
import { scenarios } from '../data'
import type { Scenario } from '../types'

const iconForScenario: Record<string, typeof Beaker> = {
  'baseline-quality': Target,
  'latency-spike': Gauge,
  'miner-outage': WifiOff,
  'duplicate-outputs': Copy,
  'validator-copying': GitBranch,
  'validator-collusion': Users,
  'distribution-shift': Siren,
}

export function ScenarioDetailPage() {
  const navigate = useNavigate()
  const { scenarioId } = useParams()
  const scenario = scenarios.find((item) => item.id === scenarioId) ?? scenarios[0]
  const Icon = iconForScenario[scenario.id] ?? Beaker
  return <div className="scenario-detail-page">
    <button className="back-link" onClick={() => navigate('/app/scenarios')}><ArrowLeft size={15} /> Scenario library</button>
    <div className="scenario-detail-header"><div className="scenario-detail-title"><span className="scenario-detail-icon"><Icon size={22} /></span><div><span className="eyebrow">{scenario.category} scenario / {scenario.version}</span><h2>{scenario.name}</h2><p>{scenario.description}</p></div></div><div className="scenario-detail-actions"><StatusBadge status={scenario.status} /><button className="button button-primary" onClick={() => navigate('/app/runs/new')}><Beaker size={16} /> Run this scenario</button></div></div>
    <div className="scenario-detail-grid"><main>
      <section className="panel scenario-explanation"><div className="panel-header"><div><span className="eyebrow">Test definition</span><h3>What this scenario proves</h3></div><span className={`severity severity-${scenario.severity}`}>{scenario.severity} severity</span></div><div className="scenario-definition-grid"><div><span className="mono-label">THREAT MODEL</span><strong>{scenario.threat}</strong></div><div><span className="mono-label">WHAT IT TESTS</span><p>{scenario.whatItTests}</p></div></div><div className="expected-signal-callout"><span className="callout-icon"><Info size={16} /></span><div><span className="mono-label">EXPECTED SIGNAL</span><strong>{scenario.expectedSignal}</strong></div></div></section>
      <section className="panel scenario-runbook"><div className="panel-header"><div><span className="eyebrow">Reproducible runbook</span><h3>How NeuronGuard exercises it</h3></div><span className="scenario-version">{scenario.version}</span></div><ol><li><span>01</span><div><strong>Prepare the workload</strong><p>Load the versioned fixture pack and record the code commit under test.</p></div></li><li><span>02</span><div><strong>Inject the condition</strong><p>Introduce the {scenario.name.toLowerCase()} behavior across a controlled participant set.</p></div></li><li><span>03</span><div><strong>Compare reward outcomes</strong><p>Measure quality, validator agreement, latency, and emission movement against the baseline.</p></div></li><li><span>04</span><div><strong>Return a release decision</strong><p>Block, warn, or pass with evidence attached to the run ID.</p></div></li></ol></section>
    </main><aside>
      <section className="panel scenario-result-panel"><div className="panel-header"><div><span className="eyebrow">Latest result</span><h3>Coverage snapshot</h3></div><StatusBadge status={scenario.status} /></div><div className="scenario-result-stat"><strong>{scenario.runs}</strong><span>completed runs</span></div><div className="scenario-result-rows"><div><span>Fixture coverage</span><strong>{scenario.coverage}</strong></div><div><span>Median duration</span><strong>{scenario.duration}</strong></div><div><span>Last run</span><strong>{scenario.lastRun}</strong></div></div><button className="quiet-link scenario-result-link" onClick={() => navigate('/app/runs')}><span>View related runs</span><ArrowRight size={15} /></button></section>
      <section className="panel scenario-fix-panel"><div className="panel-header"><div><span className="eyebrow">If this fails</span><h3>Recommended next move</h3></div></div><div className="recommendation-mini"><span className="recommendation-mini-icon"><CheckCircle2 size={17} /></span><p>{scenario.recommendedFix}</p></div><button className="button button-secondary button-full" onClick={() => navigate('/app/runs/new')}>Configure a run <ArrowRight size={14} /></button></section>
      <section className="scenario-integrity-note"><ShieldCheckMark /><span>Scenario definition is versioned and included in the evidence report.</span></section>
    </aside></div>
  </div>
}

function ShieldCheckMark() { return <span className="scenario-integrity-mark"><CheckCircle2 size={14} /></span> }
