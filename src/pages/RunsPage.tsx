import { useMemo, useState } from 'react'
import { ArrowUpRight, Beaker, GitCommit, Play, Search, ShieldAlert, ShieldCheck, Clock3, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { runs as fixtureRuns } from '../data'
import { loadSavedRuns } from '../runStore'
import { StatusBadge } from '../components/StatusBadge'

type StatusFilter = 'All' | 'Passed' | 'Warning' | 'Blocked'

const RUNS_KEY = 'neuronguard_sim_runs_v1'

export function RunsPage() {
  const navigate = useNavigate()
  const [filter, setFilter] = useState<StatusFilter>('All')
  const [query, setQuery] = useState('')
  const [version, setVersion] = useState(0)

  const allRuns = useMemo(() => {
    void version
    const saved = loadSavedRuns().map((r) => ({
      id: r.id,
      name: r.name,
      commit: r.commit,
      scenario: r.scenario,
      environment: r.environment,
      status: r.status,
      score: r.score,
      duration: r.duration,
      createdAt: r.source === 'live-metagraph' ? `live netuid ${r.netuid}` : `seed ${r.seed}`,
      source: r.source === 'live-metagraph' ? 'Live metagraph' : 'Local run',
      isSaved: true,
    }))
    const fixtures = fixtureRuns.map((f) => ({ ...f, source: 'Sample fixture', isSaved: false }))
    return [...saved, ...fixtures]
  }, [version])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return allRuns.filter((run) => {
      if (filter !== 'All' && run.status !== filter) return false
      if (!q) return true
      return (
        run.name.toLowerCase().includes(q) ||
        run.scenario.toLowerCase().includes(q) ||
        run.id.toLowerCase().includes(q) ||
        run.environment.toLowerCase().includes(q)
      )
    })
  }, [allRuns, filter, query])

  const savedCount = allRuns.filter((r) => r.isSaved).length

  const clearSaved = () => {
    try {
      window.localStorage.removeItem(RUNS_KEY)
    } catch {
      // ignore
    }
    setVersion((v) => v + 1)
  }

  return (
    <div className="dashboard-page">
      <div className="page-heading-row">
        <div>
          <span className="eyebrow">Experiment archive / {allRuns.length} runs ({savedCount} executed locally)</span>
          <h2>Simulation runs</h2>
          <p className="page-subtitle">Inspect deterministic evidence from your executed runs alongside seeded sample baselines.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {savedCount > 0 && (
            <button className="button button-secondary" onClick={clearSaved}>
              <Trash2 size={15} /> Clear local runs
            </button>
          )}
          <button className="button button-primary" onClick={() => navigate('/app/runs/new')}>
            <Play size={15} fill="currentColor" /> New simulation
          </button>
        </div>
      </div>

      <section className="panel panel-table">
        <div className="panel-header" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }} role="tablist" aria-label="Filter runs by status">
            {(['All', 'Passed', 'Warning', 'Blocked'] as StatusFilter[]).map((status) => (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={filter === status}
                className={`button button-small ${filter === status ? 'button-primary' : 'button-secondary'}`}
                onClick={() => setFilter(status)}
              >
                {status === 'Passed' && <ShieldCheck size={13} />}
                {status === 'Blocked' && <ShieldAlert size={13} />}
                {status === 'Warning' && <Clock3 size={13} />}
                {status}
              </button>
            ))}
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', border: '1px solid #DDE4E1', borderRadius: '8px', padding: '0.35rem 0.65rem', background: '#F6F8F7' }}>
            <Search size={14} aria-hidden="true" />
            <input
              data-global-search
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search runs, scenarios, IDs..."
              aria-label="Search simulation runs"
              style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: '0.875rem', minWidth: '180px' }}
            />
          </label>
        </div>

        {filtered.length === 0 ? (
          <div className="no-findings" style={{ padding: '3rem 1rem' }}>
            <span><Beaker size={22} /></span>
            <strong>No matching runs found.</strong>
            <p>Adjust your search or status filter, or execute a fresh deterministic simulation.</p>
            <button className="button button-primary" onClick={() => { setFilter('All'); setQuery(''); navigate('/app/runs/new') }}>
              Run a simulation <ArrowUpRight size={15} />
            </button>
          </div>
        ) : (
          <div className="runs-table">
            <div className="table-row table-head">
              <span>Run</span>
              <span>Scenario</span>
              <span>Result</span>
              <span>Score</span>
              <span>Source</span>
            </div>
            {filtered.map((run) => (
              <button
                className="table-row table-body"
                key={run.id}
                onClick={() => navigate(`/app/runs/${run.id}`)}
              >
                <span className="run-name">
                  <span className={`run-status-dot run-status-${run.status.toLowerCase()}`} />
                  <span>
                    <strong>{run.name}</strong>
                    <small><GitCommit size={12} /> {run.commit} · {run.createdAt}</small>
                  </span>
                </span>
                <span className="table-muted">{run.scenario}</span>
                <span><StatusBadge status={run.status} /></span>
                <span className="score-cell">{run.score}<small>/100</small></span>
                <span className="table-muted">{run.source}</span>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
