import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, Beaker, Check, ChevronRight, CircleHelp, Clock3, Cpu, FlaskConical, GitBranch, Layers3, LoaderCircle, LockKeyhole, Network, Play, RotateCcw, ShieldCheck, SlidersHorizontal, Square, Terminal, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

type RunState = 'configure' | 'running' | 'success' | 'cancelled' | 'error'
type Environment = 'Local sandbox' | 'Testnet shadow'

const scenarioOptions = [
  { id: 'baseline', name: 'Baseline quality', description: 'Confirms useful work is rewarded consistently.', tone: 'mint' },
  { id: 'latency', name: 'Latency spike', description: 'Measures scoring behavior when miners slow down.', tone: 'amber' },
  { id: 'duplicate', name: 'Duplicate outputs', description: 'Detects miners capturing reward with copied responses.', tone: 'coral' },
  { id: 'validator', name: 'Validator copying', description: 'Tests whether copied weights can gain consensus share.', tone: 'violet' },
]

const stages = ['Preparing workload', 'Starting miners', 'Evaluating validators', 'Computing reward validity', 'Generating report']

export function SimulationPage() {
  const navigate = useNavigate()
  const [state, setState] = useState<RunState>('configure')
  const [progress, setProgress] = useState(0)
  const [stage, setStage] = useState(0)
  const [protocol, setProtocol] = useState('Text prompting / subnet 1')
  const [environment, setEnvironment] = useState<Environment>('Local sandbox')
  const [selectedScenarios, setSelectedScenarios] = useState(['baseline', 'latency', 'duplicate'])
  const [runName, setRunName] = useState('Release candidate / scoring-v3')
  const [miners, setMiners] = useState('6')
  const [validators, setValidators] = useState('3')
  const [workload, setWorkload] = useState('42')
  const [errorMessage, setErrorMessage] = useState('')

  const selectedLabels = useMemo(() => scenarioOptions.filter((option) => selectedScenarios.includes(option.id)).map((option) => option.name), [selectedScenarios])

  useEffect(() => {
    if (state !== 'running') return
    const timer = window.setInterval(() => {
      setProgress((current) => {
        const next = Math.min(current + 5, 100)
        setStage(Math.min(Math.floor(next / 21), stages.length - 1))
        if (next === 100) {
          window.clearInterval(timer)
          window.setTimeout(() => setState('success'), 350)
        }
        return next
      })
    }, 180)
    return () => window.clearInterval(timer)
  }, [state])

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
    setProgress(0)
    setStage(0)
    setState('running')
  }

  function resetRun() {
    setProgress(0)
    setStage(0)
    setErrorMessage('')
    setState('configure')
  }

  if (state === 'running') {
    return <RunningState progress={progress} stage={stage} environment={environment} protocol={protocol} selectedLabels={selectedLabels} onCancel={() => setState('cancelled')} />
  }

  if (state === 'success') {
    return <SuccessState runName={runName} environment={environment} protocol={protocol} selectedLabels={selectedLabels} onRetry={resetRun} onViewRuns={() => navigate('/app/runs')} />
  }

  if (state === 'cancelled') {
    return <ResultState tone="cancelled" title="Run cancelled safely." copy="No release decision was created. Your configuration is preserved so you can resume this experiment when ready." onPrimary={resetRun} primaryLabel="Resume configuration" onSecondary={() => navigate('/app')} secondaryLabel="Back to Overview" />
  }

  return <div className="simulation-page">
    <div className="simulation-heading"><div><span className="eyebrow">New experiment / reproducible run</span><h2>Run a simulation</h2><p>Configure a controlled test against your subnet before it reaches testnet.</p></div><div className="simulation-safety"><LockKeyhole size={14} /><span>No wallet custody</span></div></div>
    <div className="simulation-layout">
      <form className="simulation-form" onSubmit={(event) => { event.preventDefault(); startRun() }}>
        <section className="form-section"><div className="form-section-heading"><span className="step-number">01</span><div><h3>Choose a protocol</h3><p>Select the subnet or adapter that should receive the simulated workload.</p></div></div><label className="field-label" htmlFor="protocol">Protocol adapter</label><div className="select-wrap"><Network size={16} /><select id="protocol" value={protocol} onChange={(event) => setProtocol(event.target.value)}><option>Text prompting / subnet 1</option><option>Image inference / subnet 3</option><option>Custom adapter / local</option></select><ChevronRight size={15} /></div><div className="connected-protocol"><span className="online-dot" /><span><strong>Adapter ready</strong><small>Signed request protocol · v0.4.2</small></span><span className="mono-label">LOCAL</span></div></section>
        <section className="form-section"><div className="form-section-heading"><span className="step-number">02</span><div><h3>Select scenarios</h3><p>Choose the failure modes and adversarial behaviors to inject into this run.</p></div><span className="selection-count">{selectedScenarios.length} selected</span></div><div className="scenario-picker">{scenarioOptions.map((option) => <label className={`scenario-option ${selectedScenarios.includes(option.id) ? 'selected' : ''}`} key={option.id}><input type="checkbox" checked={selectedScenarios.includes(option.id)} onChange={() => toggleScenario(option.id)} /><span className={`scenario-option-icon option-${option.tone}`}>{selectedScenarios.includes(option.id) ? <Check size={15} /> : <Beaker size={15} />}</span><span className="scenario-option-copy"><strong>{option.name}</strong><small>{option.description}</small></span><span className="scenario-checkbox" aria-hidden="true">{selectedScenarios.includes(option.id) && <Check size={12} />}</span></label>)}</div></section>
        <section className="form-section"><div className="form-section-heading"><span className="step-number">03</span><div><h3>Configure workload</h3><p>Set the population and workload size for this reproducible experiment.</p></div></div><div className="field-grid"><label><span className="field-label">Run name</span><input value={runName} onChange={(event) => setRunName(event.target.value)} placeholder="e.g. Release candidate / scoring-v3" /></label><label><span className="field-label">Workload samples</span><div className="input-with-suffix"><input type="number" min="1" value={workload} onChange={(event) => setWorkload(event.target.value)} /><span>prompts</span></div></label><label><span className="field-label">Simulated miners</span><div className="input-with-suffix"><input type="number" min="1" value={miners} onChange={(event) => setMiners(event.target.value)} /><span>nodes</span></div></label><label><span className="field-label">Validators</span><div className="input-with-suffix"><input type="number" min="1" value={validators} onChange={(event) => setValidators(event.target.value)} /><span>nodes</span></div></label></div></section>
        <section className="form-section"><div className="form-section-heading"><span className="step-number">04</span><div><h3>Choose environment</h3><p>Start locally for fast feedback or compare against a controlled testnet shadow.</p></div></div><div className="environment-picker">{(['Local sandbox', 'Testnet shadow'] as Environment[]).map((option) => <label className={`environment-option ${environment === option ? 'selected' : ''}`} key={option}><input type="radio" name="environment" checked={environment === option} onChange={() => setEnvironment(option)} /><span className="environment-option-icon">{option === 'Local sandbox' ? <Terminal size={17} /> : <Network size={17} />}</span><span><strong>{option}</strong><small>{option === 'Local sandbox' ? 'Fast, private, reproducible' : 'Read-only comparison environment'}</small></span><span className="radio-dot" /></label>)}</div></section>
        {state === 'error' && <div className="form-error"><AlertTriangle size={16} /><span>{errorMessage}</span><button type="button" onClick={() => setState('configure')} aria-label="Dismiss error"><X size={15} /></button></div>}
        <div className="form-actions"><button type="button" className="button button-secondary" onClick={() => navigate('/app')}>Cancel</button><button type="submit" className="button button-primary"><Play size={15} fill="currentColor" /> Start reproducible run <ChevronRight size={15} /></button></div>
      </form>
      <aside className="simulation-summary"><div className="summary-header"><span className="eyebrow">Run preview</span><SlidersHorizontal size={16} /></div><div className="summary-name"><span className="summary-icon"><FlaskConical size={19} /></span><div><strong>{runName || 'Untitled experiment'}</strong><small>Configuration preview</small></div></div><div className="summary-divider" /><div className="summary-block"><span className="eyebrow">Protocol</span><strong>{protocol}</strong><small>Adapter is ready to receive requests</small></div><div className="summary-block"><span className="eyebrow">Scenario pack</span><strong>{selectedScenarios.length} scenarios</strong><small>{selectedLabels.length ? selectedLabels.join(' · ') : 'No scenarios selected'}</small></div><div className="summary-block"><span className="eyebrow">Population</span><strong>{miners} miners · {validators} validators</strong><small>{workload} workload samples</small></div><div className="summary-environment"><span className="environment-dot" /><span><strong>{environment}</strong><small>{environment === 'Local sandbox' ? 'No external requests' : 'Read-only network access'}</small></span></div><div className="summary-footer"><CircleHelp size={14} /><span>Runs are versioned by configuration and code commit.</span></div></aside>
    </div>
  </div>
}

function RunningState({ progress, stage, environment, protocol, selectedLabels, onCancel }: { progress: number; stage: number; environment: Environment; protocol: string; selectedLabels: string[]; onCancel: () => void }) {
  return <div className="run-state-page"><div className="run-state-card" role="status" aria-live="polite"><div className="running-mark"><LoaderCircle size={29} aria-hidden="true" /></div><span className="eyebrow">Experiment in progress</span><h2>Running your simulation.</h2><p>NeuronGuard is executing a controlled run against <strong>{protocol}</strong>.</p><div className="progress-meta"><span><span className="online-dot" /> {environment}</span><span className="mono-label">{progress}% complete</span></div><div className="progress-track" role="progressbar" aria-label="Simulation progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><span style={{ width: `${progress}%` }} /></div><div className="stage-list">{stages.map((label, index) => <div className={`stage-item ${index < stage ? 'complete' : ''} ${index === stage ? 'current' : ''}`} key={label} aria-current={index === stage ? 'step' : undefined}><span className="stage-icon">{index < stage ? <Check size={13} aria-hidden="true" /> : index === stage ? <LoaderCircle size={13} aria-hidden="true" /> : <span />}</span><span>{label}</span>{index === stage && <span className="stage-detail">{selectedLabels.length} scenarios active</span>}</div>)}</div><button className="button button-secondary button-full" onClick={onCancel}><Square size={14} fill="currentColor" aria-hidden="true" /> Cancel run</button><span className="run-id">RUN ID WILL BE ASSIGNED ON COMPLETION</span></div></div>
}

function SuccessState({ runName, environment, protocol, selectedLabels, onRetry, onViewRuns }: { runName: string; environment: Environment; protocol: string; selectedLabels: string[]; onRetry: () => void; onViewRuns: () => void }) {
  return <div className="run-state-page"><div className="run-state-card success-card"><div className="success-mark"><Check size={29} /></div><span className="eyebrow">Simulation complete</span><h2>Evidence is ready.</h2><p><strong>{runName}</strong> completed successfully in {environment.toLowerCase()}.</p><div className="success-metrics"><div><span className="eyebrow">Reward validity</span><strong>91<span>/100</span></strong></div><div><span className="eyebrow">Scenarios</span><strong>{selectedLabels.length}</strong></div><div><span className="eyebrow">Protocol</span><strong className="success-protocol">{protocol.split(' / ')[0]}</strong></div></div><div className="success-note"><ShieldCheck size={16} /><span>All configured stages completed. The evidence report is ready for the next phase.</span></div><div className="form-actions"><button className="button button-secondary" onClick={onRetry}><RotateCcw size={14} /> Run again</button><button className="button button-primary" onClick={onViewRuns}>View run history <ChevronRight size={15} /></button></div></div></div>
}

function ResultState({ tone, title, copy, onPrimary, primaryLabel, onSecondary, secondaryLabel }: { tone: 'cancelled'; title: string; copy: string; onPrimary: () => void; primaryLabel: string; onSecondary: () => void; secondaryLabel: string }) {
  return <div className="run-state-page"><div className="run-state-card"><div className="cancelled-mark"><Square size={23} fill="currentColor" /></div><span className="eyebrow">Run stopped</span><h2>{title}</h2><p>{copy}</p><div className="form-actions"><button className="button button-secondary" onClick={onSecondary}>{secondaryLabel}</button><button className="button button-primary" onClick={onPrimary}>{primaryLabel} <ChevronRight size={15} /></button></div></div></div>
}
