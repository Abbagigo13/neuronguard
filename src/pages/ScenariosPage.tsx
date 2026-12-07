import { useMemo, useState } from 'react'
import { ArrowRight, Beaker, CheckCircle2, Clock3, Copy, Gauge, GitBranch, Search, ShieldAlert, ShieldCheck, Siren, Target, Users, WifiOff, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { StatusBadge } from '../components/StatusBadge'
import { scenarios } from '../data'
import type { Scenario } from '../types'

const categoryOptions = ['All', 'Quality', 'Resilience', 'Adversarial', 'Robustness'] as const
type Category = typeof categoryOptions[number]

const iconForScenario: Record<string, typeof Beaker> = {
  'baseline-quality': Target,
  'latency-spike': Gauge,
  'miner-outage': WifiOff,
  'duplicate-outputs': Copy,
  'validator-copying': GitBranch,
  'validator-collusion': Users,
  'distribution-shift': Siren,
}

const categoryTone: Record<Scenario['category'], string> = {
  Quality: 'scenario-tone-mint',
  Resilience: 'scenario-tone-blue',
  Adversarial: 'scenario-tone-coral',
  Robustness: 'scenario-tone-violet',
}

function ScenarioCard({ scenario }: { scenario: Scenario }) {
  const navigate = useNavigate()
  const Icon = iconForScenario[scenario.id] ?? Beaker
  return (
    <article className="scenario-library-card">
      <div className="scenario-card-topline">
        <span className={`scenario-library-icon ${categoryTone[scenario.category]}`}><Icon size={17} /></span>
        <span className="scenario-category">{scenario.category}</span>
        <StatusBadge status={scenario.status} />
      </div>
      <div className="scenario-card-heading"><div><h3>{scenario.name}</h3><span className={`severity severity-${scenario.severity}`}>{scenario.severity} severity</span></div><span className="scenario-version">{scenario.version}</span></div>
      <p className="scenario-card-description">{scenario.description}</p>
      <div className="scenario-signal"><span className="mono-label">EXPECTED SIGNAL</span><strong>{scenario.expectedSignal}</strong></div>
      <div className="scenario-card-meta"><span><Clock3 size={13} /> {scenario.duration}</span><span><CheckCircle2 size={13} /> {scenario.runs} runs</span><span>{scenario.lastRun}</span></div>
      <div className="scenario-card-actions"><button className="button button-secondary button-small" onClick={() => navigate(`/app/scenarios/${scenario.id}`)}>View detail <ArrowRight size={14} /></button><button className="button button-primary button-small" onClick={() => navigate('/app/runs/new')}>Run scenario <Beaker size={14} /></button></div>
    </article>
  )
}

export function ScenariosPage() {
  const navigate = useNavigate()
  const [category, setCategory] = useState<Category>('All')
  const [query, setQuery] = useState('')
  const filtered = useMemo(() => scenarios.filter((scenario) => (category === 'All' || scenario.category === category) && `${scenario.name} ${scenario.description} ${scenario.threat}`.toLowerCase().includes(query.toLowerCase())), [category, query])
  const blocked = scenarios.filter((scenario) => scenario.status === 'Blocked').length
  const highSeverity = scenarios.filter((scenario) => scenario.severity === 'high').length
  return <div className="scenario-library-page">
    <div className="page-heading-row scenario-library-heading"><div><span className="eyebrow">Controlled experiments / v1.4</span><h2>Scenario library</h2><p className="page-subtitle">Choose a failure mode, understand the expected signal, and run it against the current scoring mechanism.</p></div><button className="button button-primary" onClick={() => navigate('/app/runs/new')}><Beaker size={16} /> Run a simulation</button></div>
    <div className="scenario-coverage-strip"><div><span className="coverage-strip-icon coverage-icon-blue"><Target size={17} /></span><span><small>Scenario coverage</small><strong>{scenarios.length} threat models</strong></span></div><div><span className="coverage-strip-icon coverage-icon-coral"><ShieldAlert size={17} /></span><span><small>Needs attention</small><strong>{blocked} blocked result{blocked === 1 ? '' : 's'}</strong></span></div><div><span className="coverage-strip-icon coverage-icon-violet"><Siren size={17} /></span><span><small>Adversarial depth</small><strong>{highSeverity} high-severity checks</strong></span></div><div className="coverage-strip-note"><ShieldCheck size={15} /> Versioned packs are reproducible</div></div>
    <section className="scenario-library-toolbar"><div className="scenario-tabs" role="tablist" aria-label="Scenario categories">{categoryOptions.map((option) => <button key={option} className={category === option ? 'active' : ''} onClick={() => setCategory(option)} role="tab" aria-selected={category === option}>{option}</button>)}</div><label className="scenario-search"><Search size={15} aria-hidden="true" /><input data-global-search value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search scenarios" aria-label="Search scenarios" />{query && <button aria-label="Clear search" onClick={() => setQuery('')}><X size={14} aria-hidden="true" /></button>}</label></section>
    <div className="scenario-library-results"><span className="eyebrow">{filtered.length} available checks</span><span className="scenario-results-note">Each card explains the threat, signal, and next engineering move.</span></div>
    {filtered.length > 0 ? <div className="scenario-library-grid">{filtered.map((scenario) => <ScenarioCard key={scenario.id} scenario={scenario} />)}</div> : <div className="scenario-empty"><Search size={22} /><h3>No scenarios match this filter.</h3><p>Try another category or clear the search query.</p></div>}
  </div>
}
