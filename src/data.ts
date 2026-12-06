import type { MetricPoint, Scenario, SimulationRun } from './types'

export const runs: SimulationRun[] = [
  {
    id: 'run_8f29c1',
    name: 'Release candidate / scoring-v3',
    commit: 'a91f2de',
    scenario: 'Baseline quality',
    environment: 'Local sandbox',
    status: 'Passed',
    score: 91,
    duration: '02m 14s',
    createdAt: '8 minutes ago',
  },
  {
    id: 'run_8f28b4',
    name: 'Duplicate output stress',
    commit: 'a91f2de',
    scenario: 'Duplicate outputs',
    environment: 'Local sandbox',
    status: 'Blocked',
    score: 38,
    duration: '01m 48s',
    createdAt: '42 minutes ago',
  },
  {
    id: 'run_8f26aa',
    name: 'Validator timeout recovery',
    commit: '7bc81a0',
    scenario: 'Latency spike',
    environment: 'Testnet shadow',
    status: 'Warning',
    score: 74,
    duration: '04m 03s',
    createdAt: '2 hours ago',
  },
  {
    id: 'run_8f22de',
    name: 'Miner pool regression',
    commit: '6d02e11',
    scenario: 'Distribution shift',
    environment: 'Local sandbox',
    status: 'Passed',
    score: 87,
    duration: '03m 21s',
    createdAt: 'Yesterday',
  },
]

export const scenarios: Scenario[] = [
  { name: 'Baseline quality', description: 'Confirms useful work is rewarded consistently.', status: 'Passed', severity: 'low', lastRun: '8 minutes ago' },
  { name: 'Duplicate outputs', description: 'Detects miners capturing reward with copied responses.', status: 'Blocked', severity: 'high', lastRun: '42 minutes ago' },
  { name: 'Latency spike', description: 'Measures scoring behavior when miners slow down.', status: 'Warning', severity: 'medium', lastRun: '2 hours ago' },
  { name: 'Validator copying', description: 'Tests whether copied weights can gain consensus share.', status: 'Running', severity: 'high', lastRun: 'In progress' },
]

export const rewardPoints: MetricPoint[] = [
  { label: 'M-01', quality: 92, reward: 88 },
  { label: 'M-02', quality: 83, reward: 79 },
  { label: 'M-03', quality: 76, reward: 71 },
  { label: 'M-04', quality: 69, reward: 61 },
  { label: 'M-05', quality: 58, reward: 49 },
  { label: 'M-06', quality: 42, reward: 35 },
]
