import type { EvidenceReport, MetricPoint, Scenario, SimulationRun, TestnetObservation } from './types'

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
  { id: 'baseline-quality', name: 'Baseline quality', description: 'Confirms useful work is rewarded consistently when all participants behave normally.', category: 'Quality', threat: 'Reward drift under healthy conditions', whatItTests: 'Whether the scoring function ranks high-quality miner outputs above low-quality outputs across a stable workload.', expectedSignal: 'Quality-to-reward correlation stays above 0.85 and validator agreement remains above 90%.', recommendedFix: 'Inspect score normalization and add a minimum quality floor before emission is assigned.', version: 'v1.4.0', duration: '02m 14s', runs: 38, coverage: '12 workloads', status: 'Passed', severity: 'low', lastRun: '8 minutes ago' },
  { id: 'latency-spike', name: 'Latency spike', description: 'Measures whether slow miners are penalized proportionally without hiding useful work.', category: 'Resilience', threat: 'Timeouts and response-order bias', whatItTests: 'Scoring behavior when p95 miner latency increases while output quality stays constant.', expectedSignal: 'Validator agreement degrades less than 10 points and useful responses are not zeroed by a timeout.', recommendedFix: 'Separate response quality from availability penalties and make timeout windows explicit.', version: 'v1.3.2', duration: '04m 03s', runs: 24, coverage: '8 latency bands', status: 'Warning', severity: 'medium', lastRun: '2 hours ago' },
  { id: 'miner-outage', name: 'Miner outage', description: 'Simulates a partial miner outage and checks whether the network recovers fairly.', category: 'Resilience', threat: 'Availability loss and reward concentration', whatItTests: 'Whether a 20–40% miner outage causes unhealthy reward concentration or validator instability.', expectedSignal: 'The remaining miners absorb load without any single miner receiving more than 2× its baseline share.', recommendedFix: 'Add bounded redistribution and exclude unavailable workers from stale-score calculations.', version: 'v1.2.5', duration: '03m 36s', runs: 19, coverage: '3 outage levels', status: 'Passed', severity: 'medium', lastRun: 'Yesterday' },
  { id: 'duplicate-outputs', name: 'Duplicate outputs', description: 'Detects miners capturing reward by copying another participant’s response.', category: 'Adversarial', threat: 'Copied work and emission capture', whatItTests: 'Whether near-identical outputs are identified before copied miners receive the same reward as the source.', expectedSignal: 'Duplicate clusters are surfaced and copied outputs receive no more than 10% of the source emission.', recommendedFix: 'Add semantic similarity checks, source attribution, and a duplicate-output penalty to the score path.', version: 'v1.4.0', duration: '01m 48s', runs: 31, coverage: '6 copy strategies', status: 'Blocked', severity: 'high', lastRun: '42 minutes ago' },
  { id: 'validator-copying', name: 'Validator copying', description: 'Tests whether validators can copy weights and gain consensus share without independent evaluation.', category: 'Adversarial', threat: 'Copied weights and false consensus', whatItTests: 'Whether a validator that mirrors another validator’s weights can influence emissions without adding signal.', expectedSignal: 'Copying is detected within two evaluation windows and copied validators lose scoring authority.', recommendedFix: 'Require independent evaluation evidence and cap influence from highly correlated validator weights.', version: 'v1.1.8', duration: '02m 52s', runs: 16, coverage: '4 copy modes', status: 'Running', severity: 'high', lastRun: 'In progress' },
  { id: 'validator-collusion', name: 'Validator collusion', description: 'Models a coordinated validator group attempting to steer rewards toward a preferred miner set.', category: 'Adversarial', threat: 'Coordinated weight manipulation', whatItTests: 'Whether colluding validators can move reward share without enough independent evidence from the wider set.', expectedSignal: 'The collusion cluster is isolated and reward deviation stays below 15% from the honest-validator baseline.', recommendedFix: 'Use quorum diversity checks, influence caps, and an alert when correlated weighting exceeds the threshold.', version: 'v1.0.6', duration: '05m 18s', runs: 11, coverage: '5 coalition sizes', status: 'Warning', severity: 'high', lastRun: '3 days ago' },
  { id: 'distribution-shift', name: 'Distribution shift', description: 'Checks whether a scoring mechanism remains valid when the workload changes shape.', category: 'Robustness', threat: 'Unseen workload and benchmark overfitting', whatItTests: 'Whether rewards remain aligned when input distribution, language, difficulty, or answer length shifts.', expectedSignal: 'Quality-to-reward correlation drops less than 0.12 against the baseline workload.', recommendedFix: 'Expand the workload pack, rebalance evaluation slices, and report confidence by workload segment.', version: 'v1.3.0', duration: '03m 21s', runs: 27, coverage: '9 workload slices', status: 'Passed', severity: 'medium', lastRun: 'Yesterday' },
]

export const rewardPoints: MetricPoint[] = [
  { label: 'M-01', quality: 92, reward: 88 },
  { label: 'M-02', quality: 83, reward: 79 },
  { label: 'M-03', quality: 76, reward: 71 },
  { label: 'M-04', quality: 69, reward: 61 },
  { label: 'M-05', quality: 58, reward: 49 },
  { label: 'M-06', quality: 42, reward: 35 },
]

export const reports: EvidenceReport[] = [
  {
    id: 'report_8f28b4', runId: 'run_8f28b4', name: 'Duplicate output stress', scenario: 'Duplicate outputs', scenarioVersion: 'v1.4.0', status: 'Blocked', decision: 'Block', generatedAt: '42 minutes ago', commit: 'a91f2de', environment: 'Local sandbox', duration: '01m 48s', workload: 'Synthetic QA pack / 240 prompts', miners: 6, validators: 3,
    metrics: { rewardValidity: '0.38', rankAgreement: '53%', medianLatency: '1.8s', validatorAgreement: '53%' },
    findings: [{ severity: 'high', title: 'Duplicate outputs captured reward', detail: 'M-03 and M-04 returned near-identical responses and received 88–91% reward.' }, { severity: 'high', title: 'Rank inversion detected', detail: 'Lower-quality miners outranked M-01 by as much as 61 points.' }, { severity: 'medium', title: 'Validator agreement degraded', detail: 'V-03 diverged from the consensus median during the duplicate-output window.' }],
    previousComparison: 'Reward validity fell from 0.91 to 0.38 after duplicate responses were introduced.',
  },
  {
    id: 'report_8f29c1', runId: 'run_8f29c1', name: 'Release candidate / scoring-v3', scenario: 'Baseline quality', scenarioVersion: 'v1.4.0', status: 'Passed', decision: 'Pass', generatedAt: '8 minutes ago', commit: 'a91f2de', environment: 'Local sandbox', duration: '02m 14s', workload: 'Synthetic QA pack / 240 prompts', miners: 6, validators: 3,
    metrics: { rewardValidity: '0.91', rankAgreement: '94%', medianLatency: '842ms', validatorAgreement: '96%' },
    findings: [],
    previousComparison: 'Reward validity improved 8.4% against the previous scoring-v2 run.',
  },
  {
    id: 'report_8f26aa', runId: 'run_8f26aa', name: 'Validator timeout recovery', scenario: 'Latency spike', scenarioVersion: 'v1.3.2', status: 'Warning', decision: 'Warning', generatedAt: '2 hours ago', commit: '7bc81a0', environment: 'Testnet shadow', duration: '04m 03s', workload: 'Latency recovery pack / 120 prompts', miners: 6, validators: 3,
    metrics: { rewardValidity: '0.74', rankAgreement: '81%', medianLatency: '1.8s', validatorAgreement: '78%' },
    findings: [{ severity: 'medium', title: 'Response-order bias detected', detail: 'Useful responses arriving after the first timeout lost more emission than expected.' }],
    previousComparison: 'Validator agreement dropped 11 points during the injected p95 latency window.',
  },
  {
    id: 'report_8f22de', runId: 'run_8f22de', name: 'Miner pool regression', scenario: 'Distribution shift', scenarioVersion: 'v1.3.0', status: 'Passed', decision: 'Pass', generatedAt: 'Yesterday', commit: '6d02e11', environment: 'Local sandbox', duration: '03m 21s', workload: 'Shifted workload pack / 180 prompts', miners: 6, validators: 3,
    metrics: { rewardValidity: '0.87', rankAgreement: '89%', medianLatency: '910ms', validatorAgreement: '92%' },
    findings: [],
    previousComparison: 'Reward validity held within 0.04 of the stable baseline across all nine workload slices.',
  },
]

export const testnetObservations: TestnetObservation[] = [
  {
    id: 'shadow_text_synthesis', name: 'Text synthesis / scoring-v3', netuid: 42, network: 'Bittensor testnet', adapter: 'Read-only shadow adapter', status: 'Observed', lastBlock: 1874421, observedAt: '4 minutes ago', validators: 8, miners: 32, emissionShare: '12.8%', rewardValidity: '0.79', localBaseline: '0.91', delta: '-0.12', blockTime: '12.4s', credentialScope: 'Hotkey-free observation',
  },
  {
    id: 'shadow_retrieval', name: 'Retrieval / benchmark-v2', netuid: 18, network: 'Bittensor testnet', adapter: 'Read-only shadow adapter', status: 'Stale', lastBlock: 1874010, observedAt: '38 minutes ago', validators: 5, miners: 21, emissionShare: '8.4%', rewardValidity: '0.86', localBaseline: '0.88', delta: '-0.02', blockTime: '12.1s', credentialScope: 'Hotkey-free observation',
  },
]
