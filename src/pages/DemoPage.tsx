import { useMemo, useState } from 'react'
import { ArrowRight, Check, CheckCircle2, ChevronRight, Code2, FileCheck2, GitBranch, LockKeyhole, ShieldAlert, ShieldCheck, Sparkles, Wrench } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { runSimulation } from '../../shared/simulator.mjs'

export function DemoPage() {
  const navigate = useNavigate()
  const [duplicatePenalty, setDuplicatePenalty] = useState(0)
  const [commitReveal, setCommitReveal] = useState(false)

  const baseline = useMemo(
    () =>
      runSimulation({
        name: 'Vulnerable baseline',
        seed: 42,
        scenarios: ['duplicate-outputs'],
        duplicatePenalty: 0,
        speedBonus: 0.5,
        latencyPenalty: 0.2,
        commitReveal: false,
      }),
    []
  )

  const result = useMemo(
    () =>
      runSimulation({
        name: 'Interactive duplicate-output audit',
        seed: 42,
        scenarios: ['duplicate-outputs'],
        duplicatePenalty,
        speedBonus: duplicatePenalty < 0.2 ? 0.5 : 0.05,
        latencyPenalty: duplicatePenalty < 0.2 ? 0.2 : 0.05,
        commitReveal,
      }),
    [duplicatePenalty, commitReveal]
  )

  const validityDelta = Number((result.metrics.rewardValidity - baseline.metrics.rewardValidity).toFixed(2))
  const captureDelta = result.metrics.duplicateCapturePct - baseline.metrics.duplicateCapturePct
  const inversionsDelta = result.metrics.rankInversions - baseline.metrics.rankInversions

  const isPassed = result.decision === 'Pass'
  const metrics = [
    { label: 'Reward validity', value: result.metrics.rewardValidity.toFixed(2), detail: isPassed ? 'meets ≥ 0.80 threshold' : 'below 0.80 threshold', tone: result.metrics.rewardValidity >= 0.8 ? 'mint' : 'coral' },
    { label: 'Quality / reward', value: result.metrics.rankAgreement, detail: `${result.metrics.rankInversions} rank inversion(s)`, tone: result.metrics.rankInversions === 0 ? 'mint' : 'coral' },
    { label: 'Copied emission', value: `${result.metrics.duplicateCapturePct}%`, detail: 'captured by duplicate miners', tone: result.metrics.duplicateCapturePct <= 20 ? 'mint' : 'amber' },
  ]

  return (
    <div className="demo-page">
      <header className="demo-nav">
        <button className="demo-brand" onClick={() => navigate('/')}><span className="brand-mark"><ShieldCheck size={17} /></span><span>NeuronGuard</span></button>
        <div className="demo-nav-actions"><span className="demo-nav-label">Live in-browser deterministic engine</span><button className="button button-secondary button-small" onClick={() => navigate('/app')}><span>Open workbench</span><ArrowRight size={14} /></button></div>
      </header>
      <main className="demo-main">
        <div className="demo-intro">
          <div>
            <span className="section-kicker"><span className="pulse-dot" /> Real math · seed 42 · zero hardcoded metrics</span>
            <h1>Catch the incentive bug.<br /><em>Then prove the fix.</em></h1>
            <p>Drag the duplicate penalty slider below to execute NeuronGuard&apos;s Yuma-style consensus simulator in real time and watch the release gate flip from Block to Pass.</p>
          </div>
          <div className="demo-run-meta">
            <span className="eyebrow">SIMULATION ENGINE v{result.simulatorVersion}</span>
            <strong>{result.scenario}</strong>
            <small><GitBranch size={12} /> seed {result.seed} · {result.miners.length} miners · {result.validators.length} validators</small>
          </div>
        </div>

        <section className={isPassed ? 'demo-decision demo-decision-passed' : 'demo-decision demo-decision-blocked'}>
          <span className="demo-decision-icon">{isPassed ? <ShieldCheck size={23} /> : <ShieldAlert size={23} />}</span>
          <div>
            <span className="eyebrow">Release decision / {result.id}</span>
            <h2>{isPassed ? 'Release passed.' : result.decision === 'Warning' ? 'Release warning.' : 'Release blocked.'}</h2>
            <p>{result.recommendation}</p>
          </div>
          <span className={`status-badge status-${result.status.toLowerCase()}`}>
            {isPassed ? <Check size={13} /> : <ShieldAlert size={13} />} {result.status}
          </span>
        </section>

        <div className="demo-grid">
          <section className="demo-evidence-panel">
            <div className="demo-panel-heading">
              <div><span className="eyebrow">Live evidence snapshot</span><h3>Quality vs simulated emission share</h3></div>
              <span className="mono-label">DUPLICATE OUTPUTS</span>
            </div>
            <div className="demo-metrics">
              {metrics.map((metric) => (
                <div className={`demo-metric demo-metric-${metric.tone}`} key={metric.label}>
                  <span className="eyebrow">{metric.label}</span>
                  <strong>{metric.value}</strong>
                  <small>{metric.detail}</small>
                </div>
              ))}
            </div>
            <div className="demo-ranking">
              <div className="demo-ranking-header">
                <span className="mono-label">QUALITY VS REWARD RANK</span>
                <span><i className="demo-dot demo-dot-quality" /> quality <i className={`demo-dot ${isPassed ? 'demo-dot-reward' : 'demo-dot-risk'}`} /> reward</span>
              </div>
              {result.miners.map((miner) => (
                <div className="demo-ranking-row" key={miner.id}>
                  <span>{miner.id}{miner.role === 'duplicate' ? '*' : ''}</span>
                  <div>
                    <i className="demo-ranking-quality" style={{ width: `${miner.quality}%` }} />
                    <i className={`demo-ranking-reward ${miner.role === 'duplicate' && miner.delta > 0 ? 'demo-ranking-risk' : ''}`} style={{ width: `${miner.reward}%` }} />
                  </div>
                  <small>{miner.delta > 0 ? '+' : ''}{miner.delta}</small>
                </div>
              ))}
            </div>
            <div style={{ marginTop: '1rem', paddingTop: '0.9rem', borderTop: '1px solid #DDE4E1', fontSize: '0.82rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                <span className="mono-label">BASELINE (dup=0) vs CURRENT (seed 42)</span>
                <span className="mono-label">{baseline.decision.toUpperCase()} → {result.decision.toUpperCase()}</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                <div style={{ padding: '0.45rem 0.6rem', background: '#F6F8F7', borderRadius: '6px' }}>
                  <div style={{ color: '#66736F', fontSize: '0.72rem' }}>Validity Δ</div>
                  <strong style={{ color: validityDelta > 0 ? '#087B6E' : '#101820' }}>{validityDelta > 0 ? '+' : ''}{validityDelta.toFixed(2)}</strong>
                </div>
                <div style={{ padding: '0.45rem 0.6rem', background: '#F6F8F7', borderRadius: '6px' }}>
                  <div style={{ color: '#66736F', fontSize: '0.72rem' }}>Copied emission Δ</div>
                  <strong style={{ color: captureDelta < 0 ? '#087B6E' : '#101820' }}>{captureDelta > 0 ? '+' : ''}{captureDelta}%</strong>
                </div>
                <div style={{ padding: '0.45rem 0.6rem', background: '#F6F8F7', borderRadius: '6px' }}>
                  <div style={{ color: '#66736F', fontSize: '0.72rem' }}>Inversions Δ</div>
                  <strong style={{ color: inversionsDelta < 0 ? '#087B6E' : '#101820' }}>{inversionsDelta > 0 ? '+' : ''}{inversionsDelta}</strong>
                </div>
              </div>
            </div>
          </section>

          <aside className="demo-side-column">
            <section className="demo-code-card">
              <div className="demo-panel-heading">
                <div><span className="eyebrow">Interactive parameters</span><h3>Adjust defense</h3></div>
                <Code2 size={16} />
              </div>
              <label style={{ display: 'block', marginBottom: '0.75rem' }}>
                <span className="field-label">Duplicate penalty: <strong>{duplicatePenalty.toFixed(2)}</strong></span>
                <input type="range" min="0" max="1" step="0.05" value={duplicatePenalty} onChange={(e) => setDuplicatePenalty(Number(e.target.value))} style={{ width: '100%' }} />
              </label>
              <label style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.75rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={commitReveal} onChange={(e) => setCommitReveal(e.target.checked)} />
                <span>Commit-reveal weights</span>
              </label>
              <pre><code>{`score = quality + ${result.config.speedBonus.toFixed(2)} * speed\n      - ${result.config.latencyPenalty.toFixed(2)} * latency\n      - ${result.config.duplicatePenalty.toFixed(2)} * dupSimilarity\nemission = yumaConsensus(W, stakes, ${result.config.kappa.toFixed(2)})`}</code></pre>
            </section>

            <section className="demo-findings-card">
              <div className="demo-panel-heading">
                <div><span className="eyebrow">Computed findings</span><h3>{result.findings.length} finding(s)</h3></div>
                <Sparkles size={16} />
              </div>
              {result.findings.length === 0 ? (
                <div className="demo-success-note"><CheckCircle2 size={18} /><span><strong>All thresholds passed.</strong><small>Duplicate capture contained and rankings aligned.</small></span></div>
              ) : (
                <div className="demo-finding-list">
                  {result.findings.map((finding) => (
                    <div className="demo-finding" key={finding.title}>
                      <span className="demo-finding-mark"><ShieldAlert size={13} /></span>
                      <span><strong>{finding.title}</strong><small>{finding.detail}</small></span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </aside>
        </div>

        <section className="demo-action-panel">
          <div>
            <span className="eyebrow">{isPassed ? 'Hardened config verified' : 'Try the fix'}</span>
            <h3>{isPassed ? 'Open the full simulator or testnet shadow mode.' : 'Apply the hardened penalty profile and watch the math update.'}</h3>
            <p>Every bar and metric on this page is computed live by <code>shared/simulator.mjs</code> — the exact same module run in GitHub Actions CI.</p>
          </div>
          <div className="demo-action-buttons">
            {isPassed ? (
              <>
                <button className="button button-secondary" onClick={() => { setDuplicatePenalty(0); setCommitReveal(false) }}><FileCheck2 size={15} /> Reset to flawed</button>
                <button className="button button-primary" onClick={() => navigate('/app/runs/new')}><GitBranch size={15} /> Run full workbench</button>
              </>
            ) : (
              <button className="button button-primary" onClick={() => { setDuplicatePenalty(0.8); setCommitReveal(true) }}><Wrench size={15} /> Apply hardened penalty <ChevronRight size={15} /></button>
            )}
          </div>
        </section>

        <div className="demo-footer-links">
          <span><LockKeyhole size={14} /> Deterministic · zero wallet custody</span>
          <button onClick={() => navigate('/app/subnets')}>Inspect live testnet metagraph <ArrowRight size={14} /></button>
          <button onClick={() => navigate('/app/integrations')}>See CI gate <ArrowRight size={14} /></button>
        </div>
      </main>
    </div>
  )
}
