import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import {
  computeYumaConsensus,
  cosineSimilarity,
  countRankInversions,
  normalizeVector,
  runSimulation,
  spearmanCorrelation,
} from '../shared/simulator.mjs'

test('determinism: identical seed and config produce identical outputs', () => {
  const a = runSimulation({ seed: 1337, scenarios: ['duplicate-outputs'], duplicatePenalty: 0, speedBonus: 0.45 })
  const b = runSimulation({ seed: 1337, scenarios: ['duplicate-outputs'], duplicatePenalty: 0, speedBonus: 0.45 })
  assert.equal(a.metrics.rewardValidity, b.metrics.rewardValidity)
  assert.equal(a.metrics.duplicateCapturePct, b.metrics.duplicateCapturePct)
  assert.deepEqual(a.miners, b.miners)
  assert.equal(a.decision, b.decision)
})

test('math helpers: normalizeVector, spearmanCorrelation, cosineSimilarity, rank inversions', () => {
  const n = normalizeVector([2, 3, 5])
  assert.ok(Math.abs(n.reduce((s, v) => s + v, 0) - 1) < 1e-9)
  assert.ok(Math.abs(spearmanCorrelation([1, 2, 3, 4], [10, 20, 30, 40]) - 1) < 1e-9)
  assert.ok(Math.abs(spearmanCorrelation([1, 2, 3, 4], [40, 30, 20, 10]) + 1) < 1e-9)
  assert.ok(Math.abs(cosineSimilarity([1, 0], [1, 0]) - 1) < 1e-9)
  assert.equal(cosineSimilarity([1, 0], [0, 1]), 0)
  const inv = countRankInversions([0.9, 0.7, 0.3], [0.2, 0.5, 0.8])
  assert.equal(inv.inversions, 3)
  assert.equal(inv.rankAgreement, 0)
})

test('yuma consensus clips outlier validator weights', () => {
  const weights = [
    [0.6, 0.3, 0.1],
    [0.58, 0.32, 0.1],
    [0.05, 0.05, 0.9], // outlier cartel pushing miner 2
  ]
  const stakes = [500, 500, 200]
  const { emissions } = computeYumaConsensus(weights, stakes, 0.5)
  assert.ok(Math.abs(emissions.reduce((s, v) => s + v, 0) - 1) < 1e-9)
  assert.ok(emissions[0] > emissions[2], 'honest stake consensus should outweigh small outlier')
})

test('baseline healthy scenario passes release gates', () => {
  const result = runSimulation({
    seed: 42,
    scenarios: ['baseline-quality'],
    duplicatePenalty: 0.6,
    latencyPenalty: 0.05,
    speedBonus: 0.05,
    commitReveal: true,
  })
  assert.equal(result.decision, 'Pass')
  assert.ok(result.metrics.rewardValidity >= 0.8)
  assert.equal(result.metrics.duplicateCapturePct, 0)
})

test('vulnerable duplicate-output scenario is blocked and hardened fix recovers it', () => {
  const vulnerable = runSimulation({
    seed: 42,
    scenarios: ['duplicate-outputs'],
    duplicatePenalty: 0,
    speedBonus: 0.55,
    latencyPenalty: 0.2,
  })
  const hardened = runSimulation({
    seed: 42,
    scenarios: ['duplicate-outputs'],
    duplicatePenalty: 0.85,
    speedBonus: 0.05,
    latencyPenalty: 0.05,
    commitReveal: true,
  })
  assert.equal(vulnerable.decision, 'Block')
  assert.ok(vulnerable.metrics.duplicateCapturePct > 20)
  assert.ok(hardened.metrics.rewardValidity > vulnerable.metrics.rewardValidity)
  assert.ok(hardened.metrics.duplicateCapturePct < vulnerable.metrics.duplicateCapturePct)
})

test('validator copying is flagged without commit-reveal and mitigated with commit-reveal', () => {
  const unguarded = runSimulation({
    seed: 9,
    scenarios: ['validator-copying'],
    commitReveal: false,
    validators: 3,
  })
  const guarded = runSimulation({
    seed: 9,
    scenarios: ['validator-copying'],
    commitReveal: true,
    validators: 3,
  })
  assert.ok(unguarded.findings.some((f) => f.title.toLowerCase().includes('copying')))
  assert.ok(!guarded.findings.some((f) => f.title.toLowerCase().includes('copying')))
})

test('live metagraph topology ingestion maps real UIDs and stakes', () => {
  const metagraph = {
    netuid: 42,
    name: 'TestNet-42',
    snapshotBlock: 1999123,
    neurons: [
      { uid: 10, hotkey: '5A...', active: true, validatorPermit: true, totalStake: 12000, emission: 100 },
      { uid: 11, hotkey: '5B...', active: true, validatorPermit: true, totalStake: 8000, emission: 80 },
      { uid: 12, hotkey: '5C...', active: true, validatorPermit: true, totalStake: 4000, emission: 40 },
      { uid: 20, hotkey: '5D...', active: true, validatorPermit: false, totalStake: 0, emission: 500 },
      { uid: 21, hotkey: '5E...', active: true, validatorPermit: false, totalStake: 0, emission: 320 },
      { uid: 22, hotkey: '5F...', active: true, validatorPermit: false, totalStake: 0, emission: 210 },
      { uid: 23, hotkey: '5G...', active: true, validatorPermit: false, totalStake: 0, emission: 110 },
    ],
  }
  const result = runSimulation({ seed: 7, metagraph, scenarios: ['validator-collusion'] })
  assert.equal(result.source, 'live-metagraph')
  assert.equal(result.netuid, 42)
  assert.equal(result.snapshotBlock, 1999123)
  assert.equal(result.environment, 'Testnet shadow')
  assert.ok(result.miners.every((m) => m.id.startsWith('UID-')))
  assert.ok(result.validators.every((v) => v.id.startsWith('V-UID-')))
})

test('CLI runner generates a report that neuronguard-check accepts (exit 0 hardened, exit 1 vulnerable)', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ng-test-'))
  try {
    const passReport = path.join(tmpDir, 'pass.json')
    const failReport = path.join(tmpDir, 'fail.json')

    execFileSync(process.execPath, [
      'scripts/neuronguard-sim.mjs',
      '--scenario', 'baseline-quality',
      '--seed', '42',
      '--hardened',
      '--out', passReport,
    ])
    execFileSync(process.execPath, [
      'scripts/neuronguard-check.mjs',
      '--report', passReport,
      '--config', 'neuronguard.config.json',
    ])

    execFileSync(process.execPath, [
      'scripts/neuronguard-sim.mjs',
      '--scenario', 'duplicate-outputs',
      '--seed', '42',
      '--out', failReport,
    ])
    assert.throws(() => {
      execFileSync(process.execPath, [
        'scripts/neuronguard-check.mjs',
        '--report', failReport,
        '--config', 'neuronguard.config.json',
      ])
    })
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  }
})

test('real pinned Bittensor testnet netuid 1 snapshot runs vulnerable (Block) and hardened (Pass)', () => {
  const snapshotPath = path.resolve('fixtures/testnet-netuid-1.json')
  const parsed = JSON.parse(fs.readFileSync(snapshotPath, 'utf8'))
  const metagraph = parsed.metagraph

  const vuln = runSimulation({
    seed: 42,
    metagraph,
    scenarios: ['duplicate-outputs'],
    duplicatePenalty: 0,
    speedBonus: 0.45,
    latencyPenalty: 0.2,
  })
  const hardened = runSimulation({
    seed: 42,
    metagraph,
    scenarios: ['duplicate-outputs'],
    duplicatePenalty: 0.65,
    speedBonus: 0.05,
    latencyPenalty: 0.05,
    commitReveal: true,
  })

  assert.equal(vuln.source, 'live-metagraph')
  assert.equal(vuln.netuid, 1)
  assert.equal(vuln.snapshotBlock, 8762635)
  assert.equal(vuln.decision, 'Block')
  assert.ok(vuln.metrics.duplicateCapturePct > 20)

  assert.equal(hardened.decision, 'Pass')
  assert.ok(hardened.metrics.rewardValidity >= 0.8)
  assert.ok(hardened.metrics.duplicateCapturePct <= 20)
})

test('CLI --compare mode produces vulnerable vs hardened delta JSON on live netuid 1 snapshot', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ng-compare-'))
  try {
    const comparePath = path.join(tmpDir, 'compare.json')
    const stdout = execFileSync(process.execPath, [
      'scripts/neuronguard-sim.mjs',
      '--metagraph', 'fixtures/testnet-netuid-1.json',
      '--scenario', 'duplicate-outputs',
      '--seed', '42',
      '--compare',
      '--out', comparePath,
    ], { encoding: 'utf8' })

    const parsed = JSON.parse(fs.readFileSync(comparePath, 'utf8'))
    assert.equal(parsed.mode, 'compare')
    assert.equal(parsed.netuid, 1)
    assert.equal(parsed.vulnerable.decision, 'Block')
    assert.equal(parsed.hardened.decision, 'Pass')
    assert.ok(parsed.delta.rewardValidity > 0)
    assert.ok(parsed.delta.duplicateCapturePct < 0)
    assert.match(stdout, /\| Metric \| Vulnerable \| Hardened \| Delta \|/)
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  }
})
