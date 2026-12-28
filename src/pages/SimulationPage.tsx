import { useMemo, useState } from 'react'
import { AlertTriangle, Beaker, Check, ChevronRight, CircleHelp, FlaskConical, LockKeyhole, Network, Play, RotateCcw, ShieldAlert, ShieldCheck, SlidersHorizontal, Terminal, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { runSimulation, SCENARIO_CATALOG, type SimulationResult } from '../../shared/simulator.mjs'
import { clearStashedMetagraph, loadStashedMetagraph, saveRun } from '../runStore'

type RunState = 'configure' | 'success' | 'error'
type Environment = 'Local sandbox' | 'Testnet shadow'

const scenarioTone = (category: string) =>
  category === 'Quality' ? 'mint' : category === 'Resilience' ? 'amber' : category === 'Adversarial' ? 'coral' : 'violet'

export function SimulationPage() {
  const navigate = useNavigate()
  const stashed = useMemo(() => loadStashedMetagraph(), [])
  const [state, setState] = useState<RunState>('configure')
  const [result, setResult] = useState<SimulationResult | null>(null)
  const [environment, setEnvironment] = useState<Environment>(stashed ? 'Testnet shadow' : 'Local sandbox')
  const [useLiveSnapshot, setUseLiveSnapshot] = useState<boolean>(Boolean(stashed))
  const [selectedScenarios, setSelectedScenarios] = useState<string[]>(['duplicate-outputs'])
  const [runName, setRunName] = useState('Release candidate / scoring-v3')
  const [seed, setSeed] = useState('42')
  const [miners, setMiners] = useState('6')
  const [validators, setValidators] = useState('3')
  const [duplicatePenalty, setDuplicatePenalty] = useState(0)
  const [speedBonus, setSpeedBonus] = useState(0.45)
  const [latencyPenalty, setLatencyPenalty] = useState(0.2)
  const [kappa, setKappa] = useState(0.5)
  const [commitReveal, setCommitReveal] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const selectedLabels = useMemo(
    () => SCENARIO_CATALOG.filter((option) => selectedScenarios.includes(option.id)).map((option) => option.name),
    [selectedScenarios]
  )

  function toggleScenario(id: string) {
    setSelectedScenarios((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
  }

  function startRun() {
    if (!runName.trim() || selectedScenarios.length === 0) {
      setErrorMessage(selectedScenarios.length === 0 ? 'Select at least one scenario before starting the run.' : 'Give this run a name before starting.')
      setState('error')
      return
    }
    setErrorMessage('')
    const metagraph = useLiveSnapshot && stashed ? stashed.metagraph : null
    const computed = runSimulation({
      name: runName.trim(),
      environment: metagraph ? 'Testnet shadow' : environment,
      scenarios: selectedScenarios,
      seed: Number(seed) || 42,
      miners: Number(miners) || 6,
      validators: Number(validators) || 3,
      duplicatePenalty,
      speedBonus,
      latencyPenalty,
      kappa,
      commitReveal,
      metagraph,
    })
    saveRun(computed)
    setResult(computed)
    setState('success')
  }

  function resetRun() {
    setErrorMessage('')
    setState('configure')
  }

  if (state === 'success' && result) {
    const blocked = result.decision === 'Block'
    return (
      <div className="run-state-page">
        <div className="run-state-card success-card">
          <div className={blocked ? 'cancelled-mark' : 'success-mark'}>
            {blocked ? <ShieldAlert size={29} /> : <Check size={29} />}
          </div>
          <span className="eyebrow">Simulation complete · {result.id}</span>
          <h2>{blocked ? 'Release blocked.' : result.decision === 'Warning' ? 'Review recommended.' : 'Evidence passed.'}</h2>
          <p>
            <strong>{result.name}</strong> executed deterministically with seed <code>{result.seed}</code>
            {result.source === 'live-metagraph' ? ` on live metagraph netuid ${result.netuid}.` : ' in local sandbox.'}
          </p>
          <div className="success-metrics">
            <div>
              <span className="eyebrow">Reward validity</span>
              <strong>{result.metrics.rewardValidity.toFixed(2)}</strong>
            </div>
            <div>
              <span className="eyebrow">Duplicate capture</span>
              <strong>{result.metrics.duplicateCapturePct}<span>%</span></strong>
            </div>
            <div>
              <span className="eyebrow">Validator agree.</span>
              <strong>{result.metrics.validatorAgreement}</strong>
            </div>
          </div>
          <div className="success-note">
            {blocked ? <ShieldAlert size={16} /> : <ShieldCheck size={16} />}
            <span>{result.recommendation}</span>
          </div>
          <div className="form-actions">
            <button className="button button-secondary" onClick={resetRun}><RotateCcw size={14} /> Adjust &amp; rerun</button>
            <button className="button button-primary" onClick={() => navigate(`/app/runs/${result.id}`)}>Inspect real evidence <ChevronRight size={15} /></button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="simulation-page">
      <div className="simulation-heading">
        <div>
          <span className="eyebrow">New experiment / deterministic Yuma-style runner</span>
          <h2>Run a simulation</h2>
          <p>Execute a reproducible incentive stress test locally or against a pinned Bittensor testnet metagraph snapshot.</p>
        </div>
        <div className="simulation-safety"><LockKeyhole size={14} /><span>Zero wallet custody</span></div>
      </div>
      <div className="simulation-layout">
        <form className="simulation-form" onSubmit={(event) => { event.preventDefault(); startRun() }}>
          {stashed && (
            <section className="form-section">
              <div className="form-section-heading">
                <span className="step-number">00</span>
                <div>
                  <h3>Live metagraph snapshot loaded</h3>
                  <p>Subtensor netuid {stashed.netuid} · block {stashed.blockNumber ?? 'pinned'}</p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <label style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', cursor: 'pointer' }}>
                  <input type="checkbox" checked={useLiveSnapshot} onChange={(e) => setUseLiveSnapshot(e.target.checked)} />
                  <span>Use live testnet UIDs &amp; validator stakes</span>
                </label>
                <button type="button" className="button button-secondary button-small" onClick={() => { clearStashedMetagraph(); setUseLiveSnapshot(false) }}>Clear snapshot</button>
              </div>
            </section>
          )}

          <section className="form-section">
            <div className="form-section-heading">
              <span className="step-number">01</span>
              <div>
                <h3>Select adversarial scenarios</h3>
                <p>Choose the fault modes to inject into this deterministic run.</p>
              </div>
              <span className="selection-count">{selectedScenarios.length} selected</span>
            </div>
            <div className="scenario-picker">
              {SCENARIO_CATALOG.map((option) => (
                <label className={`scenario-option ${selectedScenarios.includes(option.id) ? 'selected' : ''}`} key={option.id}>
                  <input type="checkbox" checked={selectedScenarios.includes(option.id)} onChange={() => toggleScenario(option.id)} />
                  <span className={`scenario-option-icon option-${scenarioTone(option.category)}`}>
                    {selectedScenarios.includes(option.id) ? <Check size={15} /> : <Beaker size={15} />}
                  </span>
                  <span className="scenario-option-copy">
                    <strong>{option.name}</strong>
                    <small>{option.description}</small>
                  </span>
                  <span className="scenario-checkbox" aria-hidden="true">
                    {selectedScenarios.includes(option.id) && <Check size={12} />}
                  </span>
                </label>
              ))}
            </div>
          </section>

          <section className="form-section">
            <div className="form-section-heading">
              <span className="step-number">02</span>
              <div>
                <h3>Configure scoring &amp; consensus</h3>
                <p>Test how penalties, speed bonuses, kappa clipping, and commit-reveal change emissions.</p>
              </div>
            </div>
            <div className="field-grid">
              <label>
                <span className="field-label">Duplicate penalty ({duplicatePenalty.toFixed(2)})</span>
                <input type="range" min="0" max="1" step="0.05" value={duplicatePenalty} onChange={(e) => setDuplicatePenalty(Number(e.target.value))} />
              </label>
              <label>
                <span className="field-label">Speed bonus ({speedBonus.toFixed(2)})</span>
                <input type="range" min="0" max="1" step="0.05" value={speedBonus} onChange={(e) => setSpeedBonus(Number(e.target.value))} />
              </label>
              <label>
                <span className="field-label">Latency penalty ({latencyPenalty.toFixed(2)})</span>
                <input type="range" min="0" max="1" step="0.05" value={latencyPenalty} onChange={(e) => setLatencyPenalty(Number(e.target.value))} />
              </label>
              <label>
                <span className="field-label">Yuma kappa ({kappa.toFixed(2)})</span>
                <input type="range" min="0.1" max="0.9" step="0.05" value={kappa} onChange={(e) => setKappa(Number(e.target.value))} />
              </label>
            </div>
            <label style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.75rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={commitReveal} onChange={(e) => setCommitReveal(e.target.checked)} />
              <span>Enable commit-reveal weights (mitigates validator weight copying)</span>
            </label>
          </section>

          <section className="form-section">
            <div className="form-section-heading">
              <span className="step-number">03</span>
              <div>
                <h3>Configure population &amp; seed</h3>
                <p>Same seed + same config produces bit-for-bit identical metrics across UI and CLI.</p>
              </div>
            </div>
            <div className="field-grid">
              <label><span className="field-label">Run name</span><input value={runName} onChange={(event) => setRunName(event.target.value)} /></label>
              <label><span className="field-label">PRNG seed</span><input type="number" min="1" value={seed} onChange={(event) => setSeed(event.target.value)} /></label>
              <label><span className="field-label">Miners</span><div className="input-with-suffix"><input type="number" min="3" max="24" value={miners} onChange={(event) => setMiners(event.target.value)} /><span>nodes</span></div></label>
              <label><span className="field-label">Validators</span><div className="input-with-suffix"><input type="number" min="2" max="16" value={validators} onChange={(event) => setValidators(event.target.value)} /><span>nodes</span></div></label>
            </div>
          </section>

          <section className="form-section">
            <div className="form-section-heading">
              <span className="step-number">04</span>
              <div><h3>Execution context</h3><p>Run locally in-browser or label as testnet shadow comparison.</p></div>
            </div>
            <div className="environment-picker">
              {(['Local sandbox', 'Testnet shadow'] as Environment[]).map((option) => (
                <label className={`environment-option ${environment === option ? 'selected' : ''}`} key={option}>
                  <input type="radio" name="environment" checked={environment === option} onChange={() => setEnvironment(option)} />
                  <span className="environment-option-icon">{option === 'Local sandbox' ? <Terminal size={17} /> : <Network size={17} />}</span>
                  <span><strong>{option}</strong><small>{option === 'Local sandbox' ? 'Deterministic in-process engine' : 'Compares against pinned metagraph'}</small></span>
                  <span className="radio-dot" />
                </label>
              ))}
            </div>
          </section>

          {state === 'error' && <div className="form-error"><AlertTriangle size={16} /><span>{errorMessage}</span><button type="button" onClick={() => setState('configure')} aria-label="Dismiss error"><X size={15} /></button></div>}
          <div className="form-actions">
            <button type="button" className="button button-secondary" onClick={() => navigate('/app')}>Cancel</button>
            <button type="submit" className="button button-primary"><Play size={15} fill="currentColor" /> Execute deterministic run <ChevronRight size={15} /></button>
          </div>
        </form>

        <aside className="simulation-summary">
          <div className="summary-header"><span className="eyebrow">Run preview</span><SlidersHorizontal size={16} /></div>
          <div className="summary-name"><span className="summary-icon"><FlaskConical size={19} /></span><div><strong>{runName || 'Untitled experiment'}</strong><small>Seed {seed}</small></div></div>
          <div className="summary-divider" />
          <div className="summary-block"><span className="eyebrow">Topology</span><strong>{useLiveSnapshot && stashed ? `Live metagraph (netuid ${stashed.netuid})` : 'Synthetic sandbox'}</strong><small>{miners} miners · {validators} validators</small></div>
          <div className="summary-block"><span className="eyebrow">Scenario pack</span><strong>{selectedScenarios.length} scenarios</strong><small>{selectedLabels.length ? selectedLabels.join(' · ') : 'None selected'}</small></div>
          <div className="summary-block"><span className="eyebrow">Scoring controls</span><strong>dup={duplicatePenalty.toFixed(2)} · spd={speedBonus.toFixed(2)}</strong><small>kappa={kappa.toFixed(2)} · commit-reveal={commitReveal ? 'on' : 'off'}</small></div>
          <div className="summary-footer"><CircleHelp size={14} /><span>CLI parity: <code>npm run neuronguard:sim -- --seed {seed}</code></span></div>
        </aside>
      </div>
    </div>
  )
}
