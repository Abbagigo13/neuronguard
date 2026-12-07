export type RunStatus = 'Passed' | 'Warning' | 'Blocked' | 'Running'
export type Severity = 'high' | 'medium' | 'low'

export interface SimulationRun {
  id: string
  name: string
  commit: string
  scenario: string
  environment: string
  status: RunStatus
  score: number
  duration: string
  createdAt: string
}

export interface Scenario {
  id: string
  name: string
  description: string
  category: 'Quality' | 'Resilience' | 'Adversarial' | 'Robustness'
  threat: string
  whatItTests: string
  expectedSignal: string
  recommendedFix: string
  version: string
  duration: string
  runs: number
  coverage: string
  status: RunStatus
  severity: Severity
  lastRun: string
}

export interface MetricPoint {
  label: string
  quality: number
  reward: number
}

export interface ReportFinding {
  severity: Severity
  title: string
  detail: string
}

export interface EvidenceReport {
  id: string
  runId: string
  name: string
  scenario: string
  scenarioVersion: string
  status: RunStatus
  decision: 'Pass' | 'Warning' | 'Block'
  generatedAt: string
  commit: string
  environment: string
  duration: string
  workload: string
  miners: number
  validators: number
  metrics: {
    rewardValidity: string
    rankAgreement: string
    medianLatency: string
    validatorAgreement: string
  }
  findings: ReportFinding[]
  previousComparison: string
}

export interface TestnetObservation {
  id: string
  name: string
  netuid: number
  network: 'Bittensor testnet'
  adapter: 'Read-only shadow adapter'
  status: 'Observed' | 'Stale' | 'Needs credentials'
  lastBlock: number
  observedAt: string
  validators: number
  miners: number
  emissionShare: string
  rewardValidity: string
  localBaseline: string
  delta: string
  blockTime: string
  credentialScope: string
}
