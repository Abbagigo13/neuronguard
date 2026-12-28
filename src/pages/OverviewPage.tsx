import { useMemo } from 'react'
import { ArrowUpRight, Beaker, Clock3, GitCommit, Network, ShieldAlert, ShieldCheck, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { runs as fixtureRuns, scenarios } from '../data'
import { loadSavedRuns } from '../runStore'
import { MetricCard } from '../components/MetricCard'
import { RewardChart } from '../components/RewardChart'
import { StatusBadge } from '../components/StatusBadge'

export function OverviewPage() {
  const navigate = useNavigate()
  const savedRuns = useMemo(() => loadSavedRuns(), [])
  const combinedRuns = useMemo(() => {
    const local = savedRuns.map((r) => ({
      id: r.id,
      name: r.name,
      commit: r.commit,
      scenario: r.scenario,
      environment: r.environment,
      status: r.status,
      score: r.score,
      createdAt: r.source === 'live-metagraph' ? `netuid ${r.netuid}` : `seed ${r.seed}`,
    }))
    return [...local, ...fixtureRuns]
  }, [savedRuns])

  const latest = combinedRuns[0]
  const latestSaved = savedRuns[0]
  const blockedRun = combinedRuns.find((r) => r.status === 'Blocked')
  const todayLabel = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date())

  const latestValidity = latestSaved ? latestSaved.metrics.rewardValidity.toFixed(2) : (latest.score / 100).toFixed(2)

  return (
    <div className="dashboard-page">
      <div className="page-heading-row">
        <div>
          <span className="eyebrow">{todayLabel}</span>
          <h2>Release control room</h2>
          <p className="page-subtitle">
            {savedRuns.length > 0
              ? `Showing ${savedRuns.length} locally executed run(s) alongside sample baselines.`
              : 'Live deterministic simulator ready — no login required. Run an experiment to generate fresh evidence.'}
          </p>
        </div>
        <button className="button button-primary" onClick={() => navigate('/app/runs/new')}>
          <Beaker size={16} /> Run simulation
        </button>
      </div>

      <div className="metric-grid">
        <MetricCard
          label="Latest release"
          value={latest.status}
          detail={latest.name}
          icon={latest.status === 'Blocked' ? ShieldAlert : ShieldCheck}
          tone={latest.status === 'Blocked' ? 'coral' : latest.status === 'Warning' ? 'amber' : 'mint'}
        />
        <MetricCard
          label="Reward validity"
          value={`${latest.score} / 100`}
          detail={`Spearman r = ${latestValidity}`}
          icon={Sparkles}
          tone="blue"
        />
        <MetricCard
          label="Recorded runs"
          value={String(combinedRuns.length).padStart(2, '0')}
          detail={`${savedRuns.length} executed this browser`}
          icon={Clock3}
          tone="violet"
        />
        <MetricCard
          label="Testnet shadow"
          value="Read-only"
          detail="Live getMetagraph adapter"
          icon={Network}
          tone="amber"
        />
      </div>

      <div className="dashboard-grid dashboard-grid-primary">
        <section className="panel panel-chart">
          <div className="panel-header">
            <div><span className="eyebrow">Evidence / reward validity</span><h3>Useful work vs. simulated reward.</h3></div>
            <button className="quiet-link" onClick={() => navigate(`/app/runs/${latest.id}`)}>Inspect run <ArrowUpRight size={15} /></button>
          </div>
          <div className="chart-summary">
            <strong>{latestValidity}</strong>
            <span>quality-to-reward correlation</span>
            <span className="trend-positive">{latest.status === 'Passed' ? '≥ 0.80 target' : 'review needed'}</span>
          </div>
          <RewardChart />
        </section>

        <section className="panel panel-action">
          <div className="panel-header">
            <div><span className="eyebrow">Next action</span><h3>{blockedRun ? 'One run is blocked.' : 'All recent runs healthy.'}</h3></div>
            <span className="action-dot" />
          </div>
          <div className="action-callout">
            <div className={`action-icon ${blockedRun ? 'action-icon-coral' : ''}`}>
              {blockedRun ? <ShieldAlert size={19} /> : <ShieldCheck size={19} />}
            </div>
            <div>
              <strong>{blockedRun ? blockedRun.scenario : 'Ready for testnet shadow'}</strong>
              <p>{blockedRun ? `${blockedRun.name} failed configured incentive thresholds.` : 'Pull a live Bittensor testnet metagraph and stress-test your settings.'}</p>
            </div>
          </div>
          <div className="action-meta">
            <span><span className={`mini-status ${blockedRun ? 'mini-status-coral' : ''}`} /> {blockedRun ? 'Release blocked' : 'Ready'}</span>
            <span className="mono-label">{blockedRun ? `${blockedRun.score}/100 score` : 'no wallet custody'}</span>
          </div>
          <button
            className="button button-secondary button-full"
            onClick={() => navigate(blockedRun ? `/app/runs/${blockedRun.id}` : '/app/subnets')}
          >
            {blockedRun ? 'Inspect blocked run' : 'Open testnet shadow'} <ArrowUpRight size={15} />
          </button>
        </section>
      </div>

      <div className="dashboard-grid dashboard-grid-secondary">
        <section className="panel panel-table">
          <div className="panel-header">
            <div><span className="eyebrow">Experiment history</span><h3>Recent runs</h3></div>
            <button className="quiet-link" onClick={() => navigate('/app/runs')}>All runs <ArrowUpRight size={15} /></button>
          </div>
          <div className="runs-table">
            <div className="table-row table-head"><span>Run</span><span>Scenario</span><span>Result</span><span>Score</span><span>Ref</span></div>
            {combinedRuns.slice(0, 5).map((run) => (
              <button className="table-row table-body" key={run.id} onClick={() => navigate(`/app/runs/${run.id}`)}>
                <span className="run-name">
                  <span className={`run-status-dot run-status-${run.status.toLowerCase()}`} />
                  <span><strong>{run.name}</strong><small><GitCommit size={12} /> {run.commit}</small></span>
                </span>
                <span className="table-muted">{run.scenario}</span>
                <span><StatusBadge status={run.status} /></span>
                <span className="score-cell">{run.score}<small>/100</small></span>
                <span className="table-muted">{run.createdAt}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="panel panel-scenarios">
          <div className="panel-header">
            <div><span className="eyebrow">Scenario pack</span><h3>Coverage</h3></div>
            <button className="quiet-link" onClick={() => navigate('/app/scenarios')}>Manage <ArrowUpRight size={15} /></button>
          </div>
          <div className="scenario-list">
            {scenarios.map((scenario) => (
              <button className="scenario-row" key={scenario.name} onClick={() => navigate(`/app/scenarios/${scenario.id}`)}>
                <span className={`scenario-icon scenario-${scenario.status.toLowerCase()}`}>
                  {scenario.status === 'Passed' ? <ShieldCheck size={15} /> : scenario.status === 'Blocked' ? <ShieldAlert size={15} /> : scenario.status === 'Running' ? <Beaker size={15} /> : <Clock3 size={15} />}
                </span>
                <span className="scenario-copy"><strong>{scenario.name}</strong><small>{scenario.version}</small></span>
                <StatusBadge status={scenario.status} />
              </button>
            ))}
          </div>
        </section>
      </div>

      <section className="insight-banner">
        <div className="insight-icon"><Network size={19} /></div>
        <div><strong>Why this matters</strong><p>A healthy subnet is not enough. NeuronGuard checks whether the mechanism pays for useful work under adversarial pressure.</p></div>
        <button className="quiet-link" onClick={() => navigate('/docs')}>Read docs <ArrowUpRight size={15} /></button>
      </section>
    </div>
  )
}
