import { ArrowUpRight, Beaker, Clock3, GitCommit, Network, ShieldAlert, ShieldCheck, Sparkles } from 'lucide-react'
import { runs, scenarios } from '../data'
import { MetricCard } from '../components/MetricCard'
import { RewardChart } from '../components/RewardChart'
import { StatusBadge } from '../components/StatusBadge'
import { useNavigate } from 'react-router-dom'

export function OverviewPage() {
  const navigate = useNavigate()
  return (
    <div className="dashboard-page">
      <div className="page-heading-row"><div><span className="eyebrow">Tuesday, December 6, 2026</span><h2>Good afternoon, Umar.</h2><p className="page-subtitle">Here is the latest evidence from your subnet release workflow.</p></div><button className="button button-primary" onClick={() => navigate('/app/runs/new')}><Beaker size={16} /> Run simulation</button></div>

      <div className="metric-grid"><MetricCard label="Release safety" value="Passed" detail="Last run 8 minutes ago" icon={ShieldCheck} tone="mint" /><MetricCard label="Reward validity" value="91 / 100" detail="+8.4% from previous run" icon={Sparkles} tone="blue" /><MetricCard label="Active runs" value="04" detail="1 currently running" icon={Clock3} tone="violet" /><MetricCard label="Testnet shadow" value="Warning" detail="Validator timeout recovery" icon={ShieldAlert} tone="amber" /></div>

      <div className="dashboard-grid dashboard-grid-primary">
        <section className="panel panel-chart"><div className="panel-header"><div><span className="eyebrow">Evidence / reward validity</span><h3>Useful work is still winning.</h3></div><button className="quiet-link" onClick={() => navigate('/app/reports')}>View report <ArrowUpRight size={15} /></button></div><div className="chart-summary"><strong>0.91</strong><span>quality-to-reward correlation</span><span className="trend-positive">↑ 8.4%</span></div><RewardChart /></section>
        <section className="panel panel-action"><div className="panel-header"><div><span className="eyebrow">Next action</span><h3>One scenario needs review.</h3></div><span className="action-dot" /></div><div className="action-callout"><div className="action-icon action-icon-coral"><ShieldAlert size={19} /></div><div><strong>Duplicate outputs</strong><p>Two simulated miners captured reward with copied responses.</p></div></div><div className="action-meta"><span><span className="mini-status mini-status-coral" /> Release blocked</span><span className="mono-label">0.38 correlation</span></div><button className="button button-secondary button-full" onClick={() => navigate('/app/scenarios')}>Inspect scenario <ArrowUpRight size={15} /></button></section>
      </div>

      <div className="dashboard-grid dashboard-grid-secondary"><section className="panel panel-table"><div className="panel-header"><div><span className="eyebrow">Experiment history</span><h3>Recent runs</h3></div><button className="quiet-link" onClick={() => navigate('/app/runs')}>All runs <ArrowUpRight size={15} /></button></div><div className="runs-table"><div className="table-row table-head"><span>Run</span><span>Scenario</span><span>Result</span><span>Score</span><span>Age</span></div>{runs.slice(0, 4).map((run) => <button className="table-row table-body" key={run.id} onClick={() => navigate(`/app/runs/${run.id}`)}><span className="run-name"><span className={`run-status-dot run-status-${run.status.toLowerCase()}`} /><span><strong>{run.name}</strong><small><GitCommit size={12} /> {run.commit}</small></span></span><span className="table-muted">{run.scenario}</span><span><StatusBadge status={run.status} /></span><span className="score-cell">{run.score}<small>/100</small></span><span className="table-muted">{run.createdAt}</span></button>)}</div></section><section className="panel panel-scenarios"><div className="panel-header"><div><span className="eyebrow">Scenario pack</span><h3>Coverage</h3></div><button className="quiet-link" onClick={() => navigate('/app/scenarios')}>Manage <ArrowUpRight size={15} /></button></div><div className="scenario-list">{scenarios.map((scenario) => <button className="scenario-row" key={scenario.name} onClick={() => navigate('/app/scenarios')}><span className={`scenario-icon scenario-${scenario.status.toLowerCase()}`}>{scenario.status === 'Passed' ? <ShieldCheck size={15} /> : scenario.status === 'Blocked' ? <ShieldAlert size={15} /> : scenario.status === 'Running' ? <Beaker size={15} /> : <Clock3 size={15} />}</span><span className="scenario-copy"><strong>{scenario.name}</strong><small>{scenario.lastRun}</small></span><StatusBadge status={scenario.status} /></button>)}</div></section></div>

      <section className="insight-banner"><div className="insight-icon"><Network size={19} /></div><div><strong>Why this matters</strong><p>A healthy subnet is not enough. NeuronGuard checks whether the mechanism pays for useful work under the conditions that matter.</p></div><button className="quiet-link" onClick={() => navigate('/app/runs')}>Open run history <ArrowUpRight size={15} /></button></section>
    </div>
  )
}
