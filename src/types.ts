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
  name: string
  description: string
  status: RunStatus
  severity: Severity
  lastRun: string
}

export interface MetricPoint {
  label: string
  quality: number
  reward: number
}
