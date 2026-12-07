import { useState } from 'react'
import { AlertTriangle, ArrowDownRight, ArrowUpRight, BarChart3, Check, CheckCircle2, ChevronDown, ChevronRight, Clock3, Copy, Download, GitCommit, Info, Network, RotateCcw, ShieldAlert, ShieldCheck, Sparkles, Timer, TrendingUp, Users, X } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { runs } from '../data'
import { StatusBadge } from '../components/StatusBadge'

const rankingData = [
  { miner: 'M-01', quality: 92, reward: 88, delta: -4 },
  { miner: 'M-02', quality: 83, reward: 79, delta: -4 },
  { miner: 'M-03', quality: 76, reward: 71, delta: -5 },
  { miner: 'M-04', quality: 69, reward: 61, delta: -8 },
  { miner: 'M-05', quality: 58, reward: 49, delta: -9 },
  { miner: 'M-06', quality: 42, reward: 35, delta: -7 },
]

const failureRankingData = [
  { miner: 'M-01', quality: 89, reward: 28, delta: -61 },
  { miner: 'M-02', quality: 86, reward: 64, delta: -22 },
  { miner: 'M-03', quality: 78, reward: 91, delta: 13 },
  { miner: 'M-04', quality: 68, reward: 88, delta: 20 },
  { miner: 'M-05', quality: 57, reward: 21, delta: -36 },
  { miner: 'M-06', quality: 43, reward: 8, delta: -35 },
]

const events = [
  { time: '00:00.000', tone: 'blue', title: 'Run initialized', copy: 'Loaded commit a91f2de and baseline scenario configuration.' },
  { time: '00:14.284', tone: 'mint', title: 'Miners registered', copy: '6 simulated miners accepted the workload protocol.' },
  { time: '00:42.900', tone: 'amber', title: 'Validator variance detected', copy: 'Validator V-03 diverged from the consensus median by 18%.' },
  { time: '01:08.419', tone: 'coral', title: 'Reward validity threshold crossed', copy: 'The observed reward ranking no longer tracks useful work.' },
  { time: '02:14.016', tone: 'blue', title: 'Evidence report generated', copy: 'Run completed and release decision was written to the report.' },
]

export function RunDetailPage() {
  const { runId } = useParams()
  const navigate = useNavigate()
  const [showAllEvents, setShowAllEvents] = useState(false)
  const run = runs.find((item) => item.id === runId) ?? runs[0]
  const isBlocked = run.status === 'Blocked'
  const chartData = isBlocked ? failureRankingData : rankingData
  const correlation = isBlocked ? '0.38' : run.score >= 90 ? '0.91' : '0.74'

  return <div className="run-detail-page">
    <div className="run-detail-topbar"><button className="back-link" onClick={() => navigate('/app/runs')}><ArrowDownRight size={15} /> All runs</button><div className="run-detail-actions"><button className="button button-secondary button-small"><Copy size={14} /> Copy run ID</button><button className="button button-secondary button-small" onClick={() => navigate(`/app/reports/report_${run.id.replace('run_', '')}`)}><Download size={14} /> Export report</button><button className="button button-primary button-small" onClick={() => navigate('/app/runs/new')}><RotateCcw size={14} /> Rerun</button></div></div>

    <section className={`release-banner ${isBlocked ? 'release-banner-blocked' : 'release-banner-passed'}`}><div className="release-banner-icon">{isBlocked ? <ShieldAlert size={21} /> : <ShieldCheck size={21} />}</div><div className="release-banner-copy"><span className="eyebrow">Release decision / {run.id}</span><h2>{isBlocked ? 'Release blocked.' : 'Release passed.'}</h2><p>{isBlocked ? 'The reward distribution no longer matches the usefulness of miner output. Fix the scoring mechanism before deploying.' : 'The current mechanism rewards useful work consistently across the selected scenarios.'}</p></div><StatusBadge status={run.status} /></section>

    <div className="run-detail-meta"><div className="run-title-block"><span className="eyebrow">{run.scenario} · {run.environment}</span><h1>{run.name}</h1><div className="run-meta-line"><span><GitCommit size={13} /> {run.commit}</span><span><Clock3 size={13} /> {run.duration}</span><span>Created {run.createdAt}</span></div></div><div className="run-repro"><span className="repro-icon"><Check size={14} /></span><span><strong>Reproducible run</strong><small>Configuration locked at creation</small></span></div></div>

    <div className="evidence-metric-grid"><EvidenceMetric icon={Sparkles} label="Reward validity" value={`${correlation}`} suffix="correlation" tone={isBlocked ? 'coral' : 'mint'} detail={isBlocked ? 'Below 0.80 release threshold' : '+8.4% from previous run'} /><EvidenceMetric icon={BarChart3} label="Quality / reward" value={isBlocked ? '53%' : '94%'} suffix="rank agreement" tone={isBlocked ? 'coral' : 'blue'} detail={isBlocked ? '2 miners over-rewarded' : 'No rank inversions detected'} /><EvidenceMetric icon={Timer} label="Median latency" value={isBlocked ? '1.8' : '842'} suffix={isBlocked ? 's' : 'ms'} tone={isBlocked ? 'amber' : 'mint'} detail={isBlocked ? '+64% during stress window' : 'Within configured SLA'} /><EvidenceMetric icon={Users} label="Validator agreement" value={isBlocked ? '53%' : '96%'} suffix="consensus" tone={isBlocked ? 'amber' : 'mint'} detail={isBlocked ? 'V-03 diverged from median' : '3 of 3 validators aligned'} /></div>

    <div className="evidence-grid"><section className="evidence-panel ranking-panel"><div className="evidence-panel-header"><div><span className="eyebrow">Reward validity / rank alignment</span><h3>Useful work should move with reward.</h3></div><span className={`correlation-chip ${isBlocked ? 'chip-coral' : 'chip-mint'}`}>{correlation} correlation</span></div><div className="ranking-chart"><div className="ranking-scale"><span>100</span><span>50</span><span>0</span></div><div className="ranking-rows">{chartData.map((point) => <div className="ranking-row" key={point.miner}><span className="ranking-label">{point.miner}</span><div className="ranking-bars"><span className="ranking-bar quality-bar" style={{ width: `${point.quality}%` }} /><span className={`ranking-bar reward-bar ${isBlocked && point.delta > 0 ? 'reward-bar-risk' : ''}`} style={{ width: `${point.reward}%` }} /></div><span className={`ranking-delta ${point.delta > 0 ? 'delta-up' : isBlocked ? 'delta-down' : 'delta-neutral'}`}>{point.delta > 0 ? '+' : ''}{point.delta}</span></div>)}</div></div><div className="ranking-legend"><span><i className="legend-dot legend-quality" /> Actual work quality</span><span><i className={`legend-dot ${isBlocked ? 'legend-risk' : 'legend-reward'}`} /> {isBlocked ? 'Simulated reward' : 'Simulated reward'}</span><span className="legend-note"><Info size={13} /> Lower delta is healthier</span></div></section><section className="evidence-panel decision-panel"><div className="evidence-panel-header"><div><span className="eyebrow">Decision evidence</span><h3>What changed?</h3></div><span className="decision-count">{isBlocked ? '03 findings' : '00 findings'}</span></div>{isBlocked ? <div className="finding-list"><Finding icon={ShieldAlert} tone="coral" title="Duplicate outputs captured reward" copy="M-03 and M-04 returned near-identical responses and received 88–91% reward." /><Finding icon={TrendingUp} tone="amber" title="Rank inversion detected" copy="Lower-quality miners outranked M-01 by as much as 61 points." /><Finding icon={Users} tone="amber" title="Validator agreement degraded" copy="V-03 diverged from the consensus median during the duplicate-output window." /></div> : <div className="no-findings"><span><CheckCircle2 size={21} /></span><strong>No critical findings.</strong><p>The reward ranking stays aligned with measured work quality across every selected scenario.</p></div>}<div className="decision-threshold"><span className="eyebrow">Release threshold</span><div><span className="threshold-track"><i style={{ width: `${isBlocked ? 38 : 91}%` }} /></span><strong>{isBlocked ? '0.80 required' : '0.80 required'}</strong></div></div></section></div>

    <div className="evidence-grid evidence-grid-lower"><section className="evidence-panel timeline-panel"><div className="evidence-panel-header"><div><span className="eyebrow">Run timeline</span><h3>Evidence events</h3></div><span className="mono-label">UTC · 02m 14s</span></div><div className="event-timeline">{events.slice(0, showAllEvents ? events.length : 4).map((event) => <div className="event-row" key={event.time}><span className={`event-marker event-${event.tone}`}><span /></span><span className="event-time">{event.time}</span><span className="event-copy"><strong>{event.title}</strong><small>{event.copy}</small></span></div>)}</div><button className="timeline-toggle" onClick={() => setShowAllEvents((current) => !current)}>{showAllEvents ? 'Show less' : 'Show all events'} <ChevronDown size={14} className={showAllEvents ? 'rotate-up' : ''} /></button></section><section className="evidence-panel recommendation-panel"><div className="evidence-panel-header"><div><span className="eyebrow">Recommended next action</span><h3>{isBlocked ? 'Fix the duplicate-output path.' : 'Keep this release candidate.'}</h3></div><Sparkles size={17} className="recommendation-spark" /></div><div className="recommendation-body">{isBlocked ? <><p>Add a duplicate-response penalty to the validator scoring function, then rerun the <strong>Duplicate outputs</strong> scenario before promoting this commit.</p><div className="recommendation-code"><span className="mono-label">suggested check</span><code>response_similarity &lt; 0.92</code></div></> : <><p>Keep the current scoring function and promote this commit to the next controlled testnet shadow run.</p><div className="recommendation-code"><span className="mono-label">next environment</span><code>testnet-shadow / read-only</code></div></>} </div><button className="button button-secondary button-full" onClick={() => navigate(isBlocked ? '/app/runs/new' : '/app/runs')}><span>{isBlocked ? 'Configure a new run' : 'Open run history'}</span><ArrowUpRight size={15} /></button></section></div>
  </div>
}

function EvidenceMetric({ icon: Icon, label, value, suffix, tone, detail }: { icon: typeof Sparkles; label: string; value: string; suffix: string; tone: 'mint' | 'blue' | 'amber' | 'coral'; detail: string }) {
  return <article className="evidence-metric"><span className={`evidence-metric-icon metric-icon-${tone}`}><Icon size={17} /></span><span className="eyebrow">{label}</span><strong>{value}<small>{suffix}</small></strong><span className="evidence-metric-detail">{detail}</span></article>
}

function Finding({ icon: Icon, tone, title, copy }: { icon: typeof ShieldAlert; tone: 'coral' | 'amber'; title: string; copy: string }) {
  return <div className="finding"><span className={`finding-icon finding-${tone}`}><Icon size={15} /></span><span><strong>{title}</strong><small>{copy}</small></span><ChevronRight size={14} /></div>
}
