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
