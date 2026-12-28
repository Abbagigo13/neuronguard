export const SIMULATOR_VERSION: string

export interface ScenarioDescriptor {
  id: string
  name: string
  version: string
  category: string
  description: string
}

export interface SimulationThresholds {
  rewardValidity: number
  rankAgreement: number
  validatorAgreement: number
  maxMedianLatencyMs: number
  maxDuplicateCapturePct: number
}

export interface MetagraphNeuron {
  uid: number
  hotkey?: string | null
  active?: boolean
  validatorPermit?: boolean
  emission?: number
  dividends?: number
  incentive?: number
  consensus?: number
  alphaStake?: number
  taoStake?: number
  totalStake?: number
}

export interface MetagraphSnapshot {
  netuid?: number
  name?: string
  symbol?: string
  snapshotBlock?: number
  tempo?: number
  numUids?: number
  activeMiners?: number
  validators?: number
  subnetEmission?: number
  totalStake?: number
  neurons?: MetagraphNeuron[]
}

export interface SimulationInput {
  name?: string
  commit?: string
  environment?: 'Local sandbox' | 'Testnet shadow'
  scenarios?: string[]
  seed?: number
  miners?: number
  validators?: number
  duplicatePenalty?: number
  latencyPenalty?: number
  speedBonus?: number
  kappa?: number
  commitReveal?: boolean
  thresholds?: Partial<SimulationThresholds>
  metagraph?: MetagraphSnapshot | null
}

export interface SimulatedMinerResult {
  id: string
  uid: number
  hotkey: string | null
  role: string
  offline: boolean
  duplicateOf: string | null
  similarity: number
  latencyMs: number
  quality: number
  emissionShare: number
  reward: number
  delta: number
  observedEmission: number
}

export interface SimulatedValidatorResult {
  id: string
  uid: number
  stake: number
  role: string
  weights: number[]
}

export interface SimulationFinding {
  severity: 'high' | 'medium' | 'low'
  title: string
  detail: string
}

export interface SimulationEvent {
  time: string
  tone: 'blue' | 'mint' | 'amber' | 'coral'
  title: string
  copy: string
}

export interface SimulationResult {
  id: string
  reportId: string
  name: string
  commit: string
  scenario: string
  scenarioId: string
  scenarios: string[]
  scenarioVersion: string
  environment: string
  source: 'synthetic' | 'live-metagraph'
  netuid: number | null
  snapshotBlock: number | null
  seed: number
  status: 'Passed' | 'Warning' | 'Blocked'
  decision: 'Pass' | 'Warning' | 'Block'
  score: number
  duration: string
  createdAt: string
  config: {
    duplicatePenalty: number
    latencyPenalty: number
    speedBonus: number
    kappa: number
    commitReveal: boolean
    miners: number
    validators: number
  }
  thresholds: SimulationThresholds
  failedChecks: string[]
  metrics: {
    rewardValidity: number
    rankAgreement: string
    validatorAgreement: string
    medianLatency: string
    medianLatencyMs: number
    duplicateCapturePct: number
    rankInversions: number
  }
  miners: SimulatedMinerResult[]
  validators: SimulatedValidatorResult[]
  findings: SimulationFinding[]
  events: SimulationEvent[]
  recommendation: string
  simulatorVersion: string
}

export const SCENARIO_CATALOG: ScenarioDescriptor[]
export const DEFAULT_THRESHOLDS: SimulationThresholds

export function mulberry32(seed: number): () => number
export function normalizeVector(values: number[]): number[]
export function spearmanCorrelation(xs: number[], ys: number[]): number
export function cosineSimilarity(a: number[], b: number[]): number
export function countRankInversions(
  quality: number[],
  reward: number[]
): { inversions: number; totalPairs: number; rankAgreement: number }
export function weightedQuantile(values: number[], weights: number[], q: number): number
export function computeYumaConsensus(
  weightMatrix: number[][],
  validatorStakes: number[],
  kappa?: number
): { consensus: number[]; clippedMatrix: number[][]; emissions: number[] }
export function runSimulation(input?: SimulationInput): SimulationResult
