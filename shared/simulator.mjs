/**
 * NeuronGuard deterministic incentive-mechanism simulator.
 * Zero-dependency ES module shared across Node CLI, Express API, tests, and browser UI.
 *
 * Models:
 * - Deterministic seeded PRNG (mulberry32)
 * - Optional ingestion of live Bittensor metagraph topology from Subtensor RPC
 * - 7 adversarial & robustness scenarios
 * - Simplified Yuma-style consensus (stake-weighted median/kappa clipping + normalized emission)
 * - Reward-validity analytics: Spearman rank correlation, rank inversions,
 *   validator agreement (cosine similarity), duplicate capture %, median latency ms
 */

export const SIMULATOR_VERSION = '1.0.0'

export const SCENARIO_CATALOG = [
  {
    id: 'baseline-quality',
    name: 'Baseline quality',
    version: 'v1.4.0',
    category: 'Quality',
    description: 'Confirms useful work is rewarded consistently when all participants behave normally.',
  },
  {
    id: 'latency-spike',
    name: 'Latency spike',
    version: 'v1.3.2',
    category: 'Resilience',
    description: 'Measures whether slow miners are penalized proportionally without hiding useful work.',
  },
  {
    id: 'miner-outage',
    name: 'Miner outage',
    version: 'v1.2.5',
    category: 'Resilience',
    description: 'Simulates a partial miner outage and checks whether emissions concentrate unfairly.',
  },
  {
    id: 'duplicate-outputs',
    name: 'Duplicate outputs',
    version: 'v1.4.0',
    category: 'Adversarial',
    description: 'Detects miners capturing reward by copying another participant’s response.',
  },
  {
    id: 'validator-copying',
    name: 'Validator copying',
    version: 'v1.1.8',
    category: 'Adversarial',
    description: 'Tests whether validators copying weights can influence consensus without independent scoring.',
  },
  {
    id: 'validator-collusion',
    name: 'Validator collusion',
    version: 'v1.0.6',
    category: 'Adversarial',
    description: 'Models a coordinated validator coalition steering weights toward preferred miners.',
  },
  {
    id: 'distribution-shift',
    name: 'Distribution shift',
    version: 'v1.3.0',
    category: 'Robustness',
    description: 'Checks whether rewards remain aligned when workload difficulty and shape shift.',
  },
]

export const DEFAULT_THRESHOLDS = {
  rewardValidity: 0.8,
  rankAgreement: 0.85,
  validatorAgreement: 0.85,
  maxMedianLatencyMs: 1500,
  maxDuplicateCapturePct: 20,
}

export function mulberry32(seed) {
  let state = (Number(seed) >>> 0) || 1
  return function next() {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))

export function normalizeVector(values) {
  const positive = values.map((v) => (Number.isFinite(v) && v > 0 ? v : 0))
  const total = positive.reduce((sum, v) => sum + v, 0)
  if (total <= 0) {
    return positive.length ? positive.map(() => 1 / positive.length) : []
  }
  return positive.map((v) => v / total)
}

function ranks(values) {
  const indexed = values.map((value, index) => ({ value, index }))
  indexed.sort((a, b) => a.value - b.value)
  const result = new Array(values.length).fill(0)
  for (let i = 0; i < indexed.length; ) {
    let j = i
    while (j + 1 < indexed.length && Math.abs(indexed[j + 1].value - indexed[i].value) < 1e-12) j += 1
    const avgRank = (i + j) / 2 + 1
    for (let k = i; k <= j; k += 1) result[indexed[k].index] = avgRank
    i = j + 1
  }
  return result
}

export function spearmanCorrelation(xs, ys) {
  if (xs.length < 2 || xs.length !== ys.length) return 0
  const rx = ranks(xs)
  const ry = ranks(ys)
  const meanX = rx.reduce((s, v) => s + v, 0) / rx.length
  const meanY = ry.reduce((s, v) => s + v, 0) / ry.length
  let num = 0
  let denX = 0
  let denY = 0
  for (let i = 0; i < rx.length; i += 1) {
    const dx = rx[i] - meanX
    const dy = ry[i] - meanY
    num += dx * dy
    denX += dx * dx
    denY += dy * dy
  }
  const denom = Math.sqrt(denX * denY)
  if (denom <= 1e-12) return 0
  return clamp(num / denom, -1, 1)
}

export function cosineSimilarity(a, b) {
  if (a.length !== b.length || a.length === 0) return 0
  let dot = 0
  let normA = 0
  let normB = 0
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i]
    normA += a[i] * a[i]
    normB += b[i] * b[i]
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB)
  return denom <= 1e-12 ? 0 : clamp(dot / denom, 0, 1)
}

export function countRankInversions(quality, reward) {
  let inversions = 0
  let totalPairs = 0
  for (let i = 0; i < quality.length; i += 1) {
    for (let j = i + 1; j < quality.length; j += 1) {
      if (Math.abs(quality[i] - quality[j]) < 1e-6) continue
      totalPairs += 1
      const qualityOrder = quality[i] > quality[j] ? 1 : -1
      const rewardOrder = reward[i] > reward[j] ? 1 : reward[j] > reward[i] ? -1 : 0
      if (rewardOrder === -qualityOrder) inversions += 1
    }
  }
  const rankAgreement = totalPairs > 0 ? 1 - inversions / totalPairs : 1
  return { inversions, totalPairs, rankAgreement }
}

/**
 * Stake-weighted quantile (used for Yuma-style consensus clipping).
 */
export function weightedQuantile(values, weights, q) {
  const normWeights = normalizeVector(weights)
  const pairs = values.map((v, i) => ({ v, w: normWeights[i] })).sort((a, b) => a.v - b.v)
  let cumulative = 0
  for (const pair of pairs) {
    cumulative += pair.w
    if (cumulative >= q) return pair.v
  }
  return pairs[pairs.length - 1]?.v ?? 0
}

/**
 * Simplified Yuma-style consensus:
 * - Each validator submits normalized weights W[v][m]
 * - For each miner m, compute stake-weighted consensus cutoff at quantile (1 - kappa)
 * - Clip validator weights above consensus, compute stake-weighted consensus incentive
 * - Normalize final emission vector across miners
 */
export function computeYumaConsensus(weightMatrix, validatorStakes, kappa = 0.5) {
  const vCount = weightMatrix.length
  const mCount = weightMatrix[0]?.length ?? 0
  if (!vCount || !mCount) return { consensus: [], clippedMatrix: [], emissions: [] }
  const stakes = normalizeVector(validatorStakes)
  const consensus = new Array(mCount).fill(0)
  const clippedMatrix = weightMatrix.map((row) => [...row])

  for (let m = 0; m < mCount; m += 1) {
    const col = weightMatrix.map((row) => row[m])
    // Higher kappa means stricter consensus clipping (median-like at 0.5)
    const threshold = weightedQuantile(col, stakes, clamp(1 - kappa, 0.1, 0.9))
    let sum = 0
    for (let v = 0; v < vCount; v += 1) {
      const clipped = Math.min(weightMatrix[v][m], threshold)
      clippedMatrix[v][m] = clipped
      sum += stakes[v] * clipped
    }
    consensus[m] = sum
  }

  return {
    consensus,
    clippedMatrix,
    emissions: normalizeVector(consensus),
  }
}

function median(values) {
  if (!values.length) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

function buildPopulationFromMetagraph(metagraph, rng, maxMiners, maxValidators) {
  const neurons = Array.isArray(metagraph?.neurons) ? metagraph.neurons : []
  const rawValidators = neurons
    .filter((n) => n.validatorPermit)
    .sort((a, b) => (b.totalStake || 0) - (a.totalStake || 0))
    .slice(0, maxValidators)
  const rawMiners = neurons
    .filter((n) => n.active && !n.validatorPermit)
    .sort((a, b) => (b.emission || 0) - (a.emission || 0))
    .slice(0, maxMiners)

  // Fallback if subnet has few active non-validator miners
  const chosenMiners = rawMiners.length >= 3
    ? rawMiners
    : neurons.slice(0, Math.min(maxMiners, neurons.length))
  const chosenValidators = rawValidators.length >= 2
    ? rawValidators
    : neurons.slice(0, Math.min(maxValidators, neurons.length))

  const miners = chosenMiners.map((n, idx) => ({
    id: `UID-${n.uid}`,
    uid: n.uid,
    hotkey: n.hotkey || null,
    observedEmission: n.emission || 0,
    trueQuality: clamp(0.92 - idx * (0.5 / Math.max(chosenMiners.length - 1, 1)) + (rng() - 0.5) * 0.08, 0.25, 0.97),
    baseLatencyMs: 600 + idx * 90 + Math.round(rng() * 180),
    role: 'honest',
    offline: false,
    duplicateOf: null,
    similarity: 0.1 + rng() * 0.15,
  }))

  const validators = chosenValidators.map((n, idx) => ({
    id: `V-UID-${n.uid}`,
    uid: n.uid,
    hotkey: n.hotkey || null,
    stake: Math.max(1, Number(n.totalStake || 1)),
    role: 'honest',
    noise: 0.03 + rng() * 0.04,
  }))

  return {
    source: 'live-metagraph',
    netuid: metagraph.netuid ?? null,
    snapshotBlock: metagraph.snapshotBlock ?? null,
    chainName: metagraph.name || `subnet-${metagraph.netuid ?? '?'}`,
    miners,
    validators,
  }
}

function buildSyntheticPopulation(minerCount, validatorCount, rng) {
  const miners = Array.from({ length: minerCount }, (_, idx) => ({
    id: `M-${String(idx + 1).padStart(2, '0')}`,
    uid: idx,
    hotkey: null,
    observedEmission: 0,
    trueQuality: clamp(0.93 - idx * (0.52 / Math.max(minerCount - 1, 1)) + (rng() - 0.5) * 0.05, 0.25, 0.97),
    baseLatencyMs: 620 + idx * 75 + Math.round(rng() * 140),
    role: 'honest',
    offline: false,
    duplicateOf: null,
    similarity: 0.08 + rng() * 0.14,
  }))

  const validators = Array.from({ length: validatorCount }, (_, idx) => ({
    id: `V-${String(idx + 1).padStart(2, '0')}`,
    uid: idx,
    hotkey: null,
    stake: Math.round(1000 * Math.pow(0.78, idx) + rng() * 120),
    role: 'honest',
    noise: 0.025 + rng() * 0.03,
  }))

  return {
    source: 'synthetic',
    netuid: null,
    snapshotBlock: null,
    chainName: 'local-sandbox',
    miners,
    validators,
  }
}

/**
 * Run a deterministic NeuronGuard simulation.
 *
 * @param {object} input
 * @returns {object} Complete run record + report compatible with scripts/neuronguard-check.mjs
 */
export function runSimulation(input = {}) {
  const scenarioIds = Array.isArray(input.scenarios) && input.scenarios.length
    ? input.scenarios
    : ['duplicate-outputs']
  const primaryScenario = scenarioIds[0]
  const seed = Number.isFinite(Number(input.seed)) ? Number(input.seed) : 42
  const rng = mulberry32(seed)

  const minerCount = clamp(Math.round(Number(input.miners) || 6), 3, 24)
  const validatorCount = clamp(Math.round(Number(input.validators) || 3), 2, 16)
  const duplicatePenalty = clamp(Number(input.duplicatePenalty ?? 0), 0, 1)
  const latencyPenalty = clamp(Number(input.latencyPenalty ?? 0.2), 0, 1)
  const speedBonus = clamp(Number(input.speedBonus ?? (duplicatePenalty === 0 ? 0.45 : 0.1)), 0, 1)
  const kappa = clamp(Number(input.kappa ?? 0.5), 0.1, 0.9)
  const commitReveal = Boolean(input.commitReveal)
  const thresholds = { ...DEFAULT_THRESHOLDS, ...(input.thresholds || {}) }
  const runName = input.name || `${primaryScenario} / seed-${seed}`
  const commit = input.commit || 'local-working-tree'
  const environment = input.metagraph ? 'Testnet shadow' : (input.environment || 'Local sandbox')

  const population = input.metagraph
    ? buildPopulationFromMetagraph(input.metagraph, rng, minerCount, validatorCount)
    : buildSyntheticPopulation(minerCount, validatorCount, rng)

  const { miners, validators } = population
  const hasScenario = (id) => scenarioIds.includes(id)
  const events = [
    {
      time: '00:00.000',
      tone: 'blue',
      title: 'Simulation initialized',
      copy: `Seed ${seed} · ${miners.length} miners · ${validators.length} validators · source=${population.source}${population.netuid != null ? ` (netuid ${population.netuid})` : ''}.`,
    },
  ]

  // Apply adversarial & fault scenarios
  if (hasScenario('duplicate-outputs') && miners.length >= 4) {
    // Low-to-mid-quality miners copy fast cached outputs and appear ultra-fast
    const targets = [Math.min(2, miners.length - 1), Math.min(3, miners.length - 1)]
    const sourceMiner = miners[0]
    for (const idx of targets) {
      miners[idx].role = 'duplicate'
      miners[idx].duplicateOf = sourceMiner.id
      miners[idx].similarity = 0.94 + rng() * 0.05
      miners[idx].trueQuality = Math.min(miners[idx].trueQuality, 0.48 - (idx - 2) * 0.08)
      miners[idx].baseLatencyMs = 190 + Math.round(rng() * 80)
    }
    events.push({
      time: '00:12.400',
      tone: 'amber',
      title: 'Duplicate-output actors injected',
      copy: `${targets.map((i) => miners[i].id).join(', ')} copied responses from ${sourceMiner.id} (similarity > 0.94).`,
    })
  }

  if (hasScenario('latency-spike')) {
    for (let i = 0; i < Math.max(1, Math.floor(miners.length / 2)); i += 1) {
      miners[i].baseLatencyMs += 950 + Math.round(rng() * 550)
    }
    events.push({
      time: '00:24.150',
      tone: 'amber',
      title: 'Latency spike injected',
      copy: 'High-quality miners experienced +950–1500ms p95 network delay.',
    })
  }

  if (hasScenario('miner-outage') && miners.length >= 4) {
    const offlineCount = Math.max(1, Math.floor(miners.length * 0.33))
    for (let i = miners.length - offlineCount; i < miners.length; i += 1) {
      miners[i].offline = true
      miners[i].role = 'offline'
      miners[i].baseLatencyMs = 3000
    }
    events.push({
      time: '00:31.800',
      tone: 'coral',
      title: 'Miner outage injected',
      copy: `${offlineCount} of ${miners.length} miners went unavailable during the evaluation window.`,
    })
  }

  if (hasScenario('distribution-shift')) {
    for (const miner of miners) {
      const shift = (rng() - 0.5) * 0.22
      miner.trueQuality = clamp(miner.trueQuality + shift, 0.2, 0.98)
    }
    events.push({
      time: '00:39.220',
      tone: 'blue',
      title: 'Distribution shift applied',
      copy: 'Unseen workload difficulty shifted miner true-quality rankings.',
    })
  }

  // Validator behavior & weight matrix construction
  const weightMatrix = []
  let copyingValidatorIdx = -1
  if (hasScenario('validator-copying') && validators.length >= 2) {
    copyingValidatorIdx = validators.length - 1
    validators[copyingValidatorIdx].role = 'copying'
    events.push({
      time: '00:46.500',
      tone: 'amber',
      title: 'Validator copying injected',
      copy: `${validators[copyingValidatorIdx].id} attempted to mirror ${validators[0].id} weights${commitReveal ? ' (mitigated by commit-reveal)' : ''}.`,
    })
  }

  const colludingIndices = new Set()
  if (hasScenario('validator-collusion') && validators.length >= 3) {
    // Last ~40% of validators form a coalition favoring the lowest-quality miners
    const coalitionStart = Math.max(1, Math.floor(validators.length * 0.6))
    for (let v = coalitionStart; v < validators.length; v += 1) {
      colludingIndices.add(v)
      validators[v].role = 'colluding'
    }
    events.push({
      time: '00:52.100',
      tone: 'coral',
      title: 'Validator collusion injected',
      copy: `${colludingIndices.size} validators formed a cartel steering weights toward low-quality miners.`,
    })
  }

  for (let v = 0; v < validators.length; v += 1) {
    const val = validators[v]
    if (v === copyingValidatorIdx) {
      if (commitReveal) {
        // Under commit-reveal, copier cannot see leader weights and falls back to stale/noisy uniform weights
        weightMatrix.push(normalizeVector(miners.map(() => 0.2 + rng() * 0.8)))
      } else {
        weightMatrix.push([...weightMatrix[0]])
      }
      continue
    }

    if (colludingIndices.has(v)) {
      // Cartel aggressively rewards the worst/duplicate miners
      const cartelScores = miners.map((m) => (m.role === 'duplicate' || m.trueQuality < 0.55 ? 0.95 : 0.08))
      weightMatrix.push(normalizeVector(cartelScores))
      continue
    }

    // Honest validator scoring formula (controlled by scoring config!)
    const rawScores = miners.map((m) => {
      if (m.offline) return 0
      const observedQuality = clamp(m.trueQuality + (rng() - 0.5) * 2 * val.noise, 0, 1)
      const speedScore = clamp(1 - m.baseLatencyMs / 2500, 0, 1)
      const duplicateHit = m.similarity > 0.85 ? duplicatePenalty * (m.similarity - 0.5) * 1.9 : 0
      // Flawed speed bonus rewards fast duplicate responders over slow honest miners
      const score = observedQuality + speedBonus * speedScore - latencyPenalty * (m.baseLatencyMs / 2500) - duplicateHit
      return Math.max(0.01, score)
    })
    weightMatrix.push(normalizeVector(rawScores))
  }

  const validatorStakes = validators.map((v) => v.stake)
  const { emissions } = computeYumaConsensus(weightMatrix, validatorStakes, kappa)

  // Pairwise validator agreement (average cosine similarity vs lead honest validator)
  const similarities = []
  for (let i = 0; i < weightMatrix.length; i += 1) {
    for (let j = i + 1; j < weightMatrix.length; j += 1) {
      similarities.push(cosineSimilarity(weightMatrix[i], weightMatrix[j]))
    }
  }
  const validatorAgreement = similarities.length
    ? similarities.reduce((s, v) => s + v, 0) / similarities.length
    : 1

  const activeMiners = miners.filter((m) => !m.offline)
  const qualityValues = activeMiners.map((m) => m.trueQuality)
  const rewardValues = activeMiners.map((_, idx) => emissions[miners.indexOf(activeMiners[idx])])
  const rewardValidity = clamp(spearmanCorrelation(qualityValues, rewardValues), 0, 1)
  const { inversions, rankAgreement } = countRankInversions(qualityValues, rewardValues)
  const medianLatencyMs = Math.round(median(activeMiners.map((m) => m.baseLatencyMs)))

  const duplicateCapturePct = Math.round(
    miners
      .filter((m) => m.role === 'duplicate')
      .reduce((sum, m, _, arr) => sum + emissions[miners.indexOf(m)] * 100, 0)
  )

  // Normalize quality and reward to 0-100 display scale for clear bar comparison
  const maxEmission = Math.max(...emissions, 0.0001)
  const minerResults = miners.map((m, i) => {
    const qualityScore = Math.round(m.trueQuality * 100)
    const emissionShare = Number((emissions[i] * 100).toFixed(2))
    const scaledReward = Math.round((emissions[i] / maxEmission) * 100)
    return {
      id: m.id,
      uid: m.uid,
      hotkey: m.hotkey,
      role: m.role,
      offline: m.offline,
      duplicateOf: m.duplicateOf,
      similarity: Number(m.similarity.toFixed(2)),
      latencyMs: m.baseLatencyMs,
      quality: qualityScore,
      emissionShare,
      reward: scaledReward,
      delta: scaledReward - qualityScore,
      observedEmission: m.observedEmission,
    }
  })

  // Derive findings strictly from computed metrics
  const findings = []
  if (duplicateCapturePct > thresholds.maxDuplicateCapturePct) {
    findings.push({
      severity: 'high',
      title: 'Duplicate outputs captured reward',
      detail: `Duplicate miners captured ${duplicateCapturePct}% of simulated emissions (threshold ≤ ${thresholds.maxDuplicateCapturePct}%).`,
    })
  }
  if (inversions > 0 && rankAgreement < thresholds.rankAgreement) {
    findings.push({
      severity: rewardValidity < thresholds.rewardValidity ? 'high' : 'medium',
      title: 'Rank inversion detected',
      detail: `${inversions} miner pair(s) were inverted: lower-quality miners outranked higher-quality peers (rank agreement ${Math.round(rankAgreement * 100)}%).`,
    })
  }
  if (validatorAgreement < thresholds.validatorAgreement) {
    findings.push({
      severity: 'medium',
      title: 'Validator agreement degraded',
      detail: `Pairwise validator cosine similarity fell to ${Math.round(validatorAgreement * 100)}% (threshold ≥ ${Math.round(thresholds.validatorAgreement * 100)}%).`,
    })
  }
  if (medianLatencyMs > thresholds.maxMedianLatencyMs) {
    findings.push({
      severity: 'medium',
      title: 'Median latency exceeded ceiling',
      detail: `Observed median latency ${medianLatencyMs}ms exceeded ${thresholds.maxMedianLatencyMs}ms SLA ceiling.`,
    })
  }
  if (hasScenario('validator-copying') && !commitReveal) {
    findings.push({
      severity: 'medium',
      title: 'Weight copying succeeded',
      detail: `${validators[copyingValidatorIdx]?.id || 'A validator'} mirrored leader weights without commit-reveal enabled.`,
    })
  }

  const failedChecks = []
  if (rewardValidity < thresholds.rewardValidity) failedChecks.push('rewardValidity')
  if (rankAgreement < thresholds.rankAgreement) failedChecks.push('rankAgreement')
  if (validatorAgreement < thresholds.validatorAgreement) failedChecks.push('validatorAgreement')
  if (medianLatencyMs > thresholds.maxMedianLatencyMs) failedChecks.push('medianLatencyMs')
  if (duplicateCapturePct > thresholds.maxDuplicateCapturePct) failedChecks.push('duplicateCapturePct')

  const decision = failedChecks.some((c) => c === 'rewardValidity' || c === 'duplicateCapturePct')
    ? 'Block'
    : failedChecks.length > 0
      ? 'Warning'
      : 'Pass'
  const status = decision === 'Block' ? 'Blocked' : decision === 'Warning' ? 'Warning' : 'Passed'

  events.push({
    time: '01:08.419',
    tone: decision === 'Block' ? 'coral' : decision === 'Warning' ? 'amber' : 'mint',
    title: `Release decision: ${decision}`,
    copy: `Reward validity ${rewardValidity.toFixed(2)} · rank agreement ${Math.round(rankAgreement * 100)}% · validator agreement ${Math.round(validatorAgreement * 100)}% · duplicate capture ${duplicateCapturePct}%.`,
  })

  const runId = `run_${seed}_${primaryScenario.replace(/[^a-z0-9]/gi, '').slice(0, 8)}`
  const reportId = `report_${seed}_${primaryScenario.replace(/[^a-z0-9]/gi, '').slice(0, 8)}`

  return {
    id: runId,
    reportId,
    name: runName,
    commit,
    scenario: SCENARIO_CATALOG.find((s) => s.id === primaryScenario)?.name || primaryScenario,
    scenarioId: primaryScenario,
    scenarios: scenarioIds,
    scenarioVersion: SCENARIO_CATALOG.find((s) => s.id === primaryScenario)?.version || 'v1.0.0',
    environment,
    source: population.source,
    netuid: population.netuid,
    snapshotBlock: population.snapshotBlock,
    seed,
    status,
    decision,
    score: Math.round(rewardValidity * 100),
    duration: '00m 01s',
    createdAt: new Date().toISOString(),
    config: { duplicatePenalty, latencyPenalty, speedBonus, kappa, commitReveal, miners: miners.length, validators: validators.length },
    thresholds,
    failedChecks,
    metrics: {
      rewardValidity: Number(rewardValidity.toFixed(2)),
      rankAgreement: `${Math.round(rankAgreement * 100)}%`,
      validatorAgreement: `${Math.round(validatorAgreement * 100)}%`,
      medianLatency: `${medianLatencyMs}ms`,
      medianLatencyMs,
      duplicateCapturePct,
      rankInversions: inversions,
    },
    miners: minerResults,
    validators: validators.map((v, i) => ({
      id: v.id,
      uid: v.uid,
      stake: v.stake,
      role: v.role,
      weights: weightMatrix[i].map((w) => Number(w.toFixed(4))),
    })),
    findings,
    events,
    recommendation:
      decision === 'Block'
        ? duplicateCapturePct > thresholds.maxDuplicateCapturePct
          ? 'Enable a duplicate-output penalty (≥ 0.45) and lower speedBonus before releasing.'
          : 'Tighten consensus kappa clipping or enable commit-reveal, then rerun the scenario pack.'
        : decision === 'Warning'
          ? 'Review warning findings and verify latency/agreement tolerances before promoting.'
          : 'All configured release thresholds passed. Safe to promote to testnet shadow verification.',
    simulatorVersion: SIMULATOR_VERSION,
  }
}
