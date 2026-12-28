import type { MetagraphSnapshot, SimulationResult } from '../shared/simulator.mjs'

const RUNS_KEY = 'neuronguard_sim_runs_v1'
const LIVE_METAGRAPH_KEY = 'neuronguard_live_metagraph_v1'

export function loadSavedRuns(): SimulationResult[] {
  try {
    const raw = window.localStorage.getItem(RUNS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveRun(run: SimulationResult): void {
  const existing = loadSavedRuns().filter((item) => item.id !== run.id)
  const next = [run, ...existing].slice(0, 25)
  try {
    window.localStorage.setItem(RUNS_KEY, JSON.stringify(next))
  } catch {
    // Ignore storage quota errors in restricted browsers
  }
}

export function findSavedRun(runId: string | undefined): SimulationResult | null {
  if (!runId) return null
  return loadSavedRuns().find((item) => item.id === runId) ?? null
}

export function stashLiveMetagraph(snapshot: { netuid: number; blockNumber: number | null; metagraph: MetagraphSnapshot }): void {
  try {
    window.localStorage.setItem(LIVE_METAGRAPH_KEY, JSON.stringify(snapshot))
  } catch {
    // Ignore storage quota errors
  }
}

export function loadStashedMetagraph(): { netuid: number; blockNumber: number | null; metagraph: MetagraphSnapshot } | null {
  try {
    const raw = window.localStorage.getItem(LIVE_METAGRAPH_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function clearStashedMetagraph(): void {
  try {
    window.localStorage.removeItem(LIVE_METAGRAPH_KEY)
  } catch {
    // Ignore
  }
}
