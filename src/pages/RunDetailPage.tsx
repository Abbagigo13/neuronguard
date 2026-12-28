import { useMemo, useState } from 'react'
import { ArrowDownRight, ArrowUpRight, BarChart3, Check, CheckCircle2, ChevronDown, ChevronRight, Clock3, Copy, Download, GitCommit, Info, RotateCcw, ShieldAlert, ShieldCheck, Sparkles, Timer, TrendingUp, Users } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { runSimulation } from '../../shared/simulator.mjs'
import { runs } from '../data'
import { findSavedRun } from '../runStore'
import { StatusBadge } from '../components/StatusBadge'

export function RunDetailPage() {
  const { runId } = useParams()
  const navigate = useNavigate()
  const [showAllEvents, setShowAllEvents] = useState(false)

  // Prefer real saved simulation run; fall back to executing the deterministic engine for legacy fixture IDs
  const simRun = useMemo(() => {
    const saved = findSavedRun(runId)
    if (saved) return saved
    const fixture = runs.find((item) => item.id === runId) ?? runs[0]
    const blocked = fixture.status === 'Blocked'
    return runSimulation({
      name: fixture.name,
      commit: fixture.commit,
      seed: 42,
      scenarios: blocked ? ['duplicate-outputs'] : fixture.scenario === 'Latency spike' ? ['latency-spike'] : ['baseline-quality'],
      duplicatePenalty: blocked ? 0 : 0.75,
      speedBonus: blocked ? 0.5 : 0.05,
      latencyPenalty: blocked ? 0.2 : 0.05,
      commitReveal: !blocked,
    })
  }, [runId])

  const isBlocked = simRun.decision === 'Block'

  const downloadJson = () => {
    const blob = new Blob([JSON.stringify(simRun, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${simRun.reportId}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="run-detail-page">
      <div className="run-detail-topbar">
        <button className="back-link" onClick={() => navigate('/app/runs')}><ArrowDownRight size={15} /> All runs</button>
        <div className="run-detail-actions">
          <button className="button button-secondary button-small" onClick={() => void navigator.clipboard?.writeText(simRun.id)}><Copy size={14} /> Copy run ID</button>
          <button className="button button-secondary button-small" onClick={downloadJson}><Download size={14} /> Export JSON</button>
          <button className="button button-primary button-small" onClick={() => navigate('/app/runs/new')}><RotateCcw size={14} /> Rerun</button>
        </div>
      </div>

      <section className={`release-banner ${isBlocked ? 'release-banner-blocked' : 'release-banner-passed'}`}>
        <div className="release-banner-icon">{isBlocked ? <ShieldAlert size={21} /> : <ShieldCheck size={21} />}</div>
        <div className="release-banner-copy">
          <span className="eyebrow">Release decision / {simRun.id}</span>
          <h2>{isBlocked ? 'Release blocked.' : simRun.decision === 'Warning' ? 'Release warning.' : 'Release passed.'}</h2>
          <p>{simRun.recommendation}</p>
        </div>
        <StatusBadge status={simRun.status} />
      </section>

      <div className="run-detail-meta">
        <div className="run-title-block">
          <span className="eyebrow">{simRun.scenario} · {simRun.environment} · {simRun.source}</span>
          <h1>{simRun.name}</h1>
          <div className="run-meta-line">
            <span><GitCommit size={13} /> {simRun.commit}</span>
            <span><Clock3 size={13} /> seed {simRun.seed}</span>
            <span>dup={simRun.config.duplicatePenalty.toFixed(2)} · kappa={simRun.config.kappa.toFixed(2)} · commit-reveal={simRun.config.commitReveal ? 'on' : 'off'}</span>
          </div>
        </div>
        <div className="run-repro">
          <span className="repro-icon"><Check size={14} /></span>
          <span><strong>Deterministic run</strong><small>Simulator v{simRun.simulatorVersion}</small></span>
        </div>
      </div>

      <div className="evidence-metric-grid">
        <EvidenceMetric icon={Sparkles} label="Reward validity" value={simRun.metrics.rewardValidity.toFixed(2)} suffix="spearman r" tone={simRun.metrics.rewardValidity < 0.8 ? 'coral' : 'mint'} detail={`Threshold ≥ ${simRun.thresholds.rewardValidity.toFixed(2)}`} />
        <EvidenceMetric icon={BarChart3} label="Quality / reward" value={simRun.metrics.rankAgreement} suffix="rank agreement" tone={simRun.metrics.rankInversions > 0 ? 'coral' : 'blue'} detail={`${simRun.metrics.rankInversions} inversion(s)`} />
        <EvidenceMetric icon={Timer} label="Median latency" value={String(simRun.metrics.medianLatencyMs)} suffix="ms" tone={simRun.metrics.medianLatencyMs > simRun.thresholds.maxMedianLatencyMs ? 'amber' : 'mint'} detail={`Ceiling ≤ ${simRun.thresholds.maxMedianLatencyMs}ms`} />
        <EvidenceMetric icon={Users} label="Validator agreement" value={simRun.metrics.validatorAgreement} suffix="cosine" tone={isBlocked ? 'amber' : 'mint'} detail={`${simRun.validators.length} validators evaluated`} />
      </div>

      <div className="evidence-grid">
        <section className="evidence-panel ranking-panel">
          <div className="evidence-panel-header">
            <div><span className="eyebrow">Reward validity / rank alignment</span><h3>Useful work should move with reward.</h3></div>
            <span className={`correlation-chip ${isBlocked ? 'chip-coral' : 'chip-mint'}`}>{simRun.metrics.rewardValidity.toFixed(2)} correlation</span>
          </div>
          <div className="ranking-chart">
            <div className="ranking-scale"><span>100</span><span>50</span><span>0</span></div>
            <div className="ranking-rows">
              {simRun.miners.map((point) => (
                <div className="ranking-row" key={point.id}>
                  <span className="ranking-label">{point.id}{point.role === 'duplicate' ? '*' : ''}</span>
                  <div className="ranking-bars">
                    <span className="ranking-bar quality-bar" style={{ width: `${point.quality}%` }} />
                    <span className={`ranking-bar reward-bar ${point.role === 'duplicate' && point.delta > 0 ? 'reward-bar-risk' : ''}`} style={{ width: `${point.reward}%` }} />
                  </div>
                  <span className={`ranking-delta ${point.delta > 0 ? 'delta-up' : isBlocked ? 'delta-down' : 'delta-neutral'}`}>{point.delta > 0 ? '+' : ''}{point.delta}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="ranking-legend">
            <span><i className="legend-dot legend-quality" /> True work quality</span>
            <span><i className={`legend-dot ${isBlocked ? 'legend-risk' : 'legend-reward'}`} /> Simulated emission (normalized)</span>
            <span className="legend-note"><Info size={13} /> Duplicate capture: {simRun.metrics.duplicateCapturePct}%</span>
          </div>
        </section>

        <section className="evidence-panel decision-panel">
          <div className="evidence-panel-header">
            <div><span className="eyebrow">Decision evidence</span><h3>Computed findings</h3></div>
            <span className="decision-count">{String(simRun.findings.length).padStart(2, '0')} findings</span>
          </div>
          {simRun.findings.length > 0 ? (
            <div className="finding-list">
              {simRun.findings.map((finding) => (
                <Finding
                  key={finding.title}
                  icon={finding.severity === 'high' ? ShieldAlert : TrendingUp}
                  tone={finding.severity === 'high' ? 'coral' : 'amber'}
                  title={finding.title}
                  copy={finding.detail}
                />
              ))}
            </div>
          ) : (
            <div className="no-findings">
              <span><CheckCircle2 size={21} /></span>
              <strong>No critical findings.</strong>
              <p>All configured release thresholds passed for seed {simRun.seed}.</p>
            </div>
          )}
          <div className="decision-threshold">
            <span className="eyebrow">Release threshold</span>
            <div>
              <span className="threshold-track"><i style={{ width: `${Math.round(simRun.metrics.rewardValidity * 100)}%` }} /></span>
              <strong>{simRun.thresholds.rewardValidity.toFixed(2)} required</strong>
            </div>
          </div>
        </section>
      </div>

      <div className="evidence-grid evidence-grid-lower">
        <section className="evidence-panel timeline-panel">
          <div className="evidence-panel-header">
            <div><span className="eyebrow">Run timeline</span><h3>Evidence events</h3></div>
            <span className="mono-label">SEED {simRun.seed}</span>
          </div>
          <div className="event-timeline">
            {simRun.events.slice(0, showAllEvents ? simRun.events.length : 4).map((event) => (
              <div className="event-row" key={`${event.time}-${event.title}`}>
                <span className={`event-marker event-${event.tone}`}><span /></span>
                <span className="event-time">{event.time}</span>
                <span className="event-copy"><strong>{event.title}</strong><small>{event.copy}</small></span>
              </div>
            ))}
          </div>
          {simRun.events.length > 4 && (
            <button className="timeline-toggle" onClick={() => setShowAllEvents((current) => !current)}>
              {showAllEvents ? 'Show less' : 'Show all events'} <ChevronDown size={14} className={showAllEvents ? 'rotate-up' : ''} />
            </button>
          )}
        </section>

        <section className="evidence-panel recommendation-panel">
          <div className="evidence-panel-header">
            <div><span className="eyebrow">Reproduce in CI</span><h3>CLI equivalent</h3></div>
            <Sparkles size={17} className="recommendation-spark" />
          </div>
          <div className="recommendation-body">
            <p>{simRun.recommendation}</p>
            <div className="recommendation-code">
              <span className="mono-label">command</span>
              <code>npm run neuronguard:sim -- --scenario {simRun.scenarios.join(',')} --seed {simRun.seed} --duplicate-penalty {simRun.config.duplicatePenalty}</code>
            </div>
          </div>
          <button className="button button-secondary button-full" onClick={() => navigate('/app/runs/new')}>
            <span>Configure another run</span><ArrowUpRight size={15} />
          </button>
        </section>
      </div>
    </div>
  )
}

function EvidenceMetric({ icon: Icon, label, value, suffix, tone, detail }: { icon: typeof Sparkles; label: string; value: string; suffix: string; tone: 'mint' | 'blue' | 'amber' | 'coral'; detail: string }) {
  return <article className="evidence-metric"><span className={`evidence-metric-icon metric-icon-${tone}`}><Icon size={17} /></span><span className="eyebrow">{label}</span><strong>{value}<small>{suffix}</small></strong><span className="evidence-metric-detail">{detail}</span></article>
}

function Finding({ icon: Icon, tone, title, copy }: { icon: typeof ShieldAlert; tone: 'coral' | 'amber'; title: string; copy: string }) {
  return <div className="finding"><span className={`finding-icon finding-${tone}`}><Icon size={15} /></span><span><strong>{title}</strong><small>{copy}</small></span><ChevronRight size={14} /></div>
}
