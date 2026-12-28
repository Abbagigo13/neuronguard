#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { execSync } from 'node:child_process'
import { runSimulation } from '../shared/simulator.mjs'

function arg(name, fallback) {
  const index = process.argv.indexOf(name)
  return index >= 0 && process.argv[index + 1] !== undefined ? process.argv[index + 1] : fallback
}

function hasFlag(name) {
  return process.argv.includes(name)
}

function currentCommit() {
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()
  } catch {
    return 'local'
  }
}

const configPath = arg('--config', './neuronguard.config.json')
let config = {}
try {
  config = JSON.parse(fs.readFileSync(configPath, 'utf8'))
} catch {
  // Optional config file
}

const scenariosArg = arg('--scenario', '')
const scenarios = scenariosArg
  ? scenariosArg.split(',').map((s) => s.trim()).filter(Boolean)
  : (config.scenarios?.length ? config.scenarios : ['duplicate-outputs'])

const seed = Number(arg('--seed', '42'))
const miners = Number(arg('--miners', '6'))
const validators = Number(arg('--validators', '3'))
const kappa = Number(arg('--kappa', '0.5'))
const outPath = arg('--out', './artifacts/neuronguard/report.json')
const metagraphPath = arg('--metagraph', '')

let metagraph = null
if (metagraphPath) {
  const parsed = JSON.parse(fs.readFileSync(metagraphPath, 'utf8'))
  metagraph = parsed.metagraph || parsed.observation?.metagraph || parsed
}

const commit = currentCommit()

if (hasFlag('--compare')) {
  const baseInput = {
    name: arg('--name', `${scenarios[0]} / seed-${seed}`),
    commit,
    scenarios,
    seed,
    miners,
    validators,
    kappa,
    thresholds: config.thresholds,
    metagraph,
  }
  const vulnerable = runSimulation({
    ...baseInput,
    name: `${baseInput.name} (vulnerable)`,
    duplicatePenalty: Number(arg('--duplicate-penalty', '0')),
    latencyPenalty: Number(arg('--latency-penalty', '0.2')),
    speedBonus: Number(arg('--speed-bonus', '0.45')),
    commitReveal: false,
  })
  const hardened = runSimulation({
    ...baseInput,
    name: `${baseInput.name} (hardened)`,
    duplicatePenalty: 0.65,
    latencyPenalty: 0.05,
    speedBonus: 0.05,
    commitReveal: true,
  })

  const parsePct = (value) => Number.parseFloat(String(value).replace('%', '')) || 0
  const delta = {
    rewardValidity: Number((hardened.metrics.rewardValidity - vulnerable.metrics.rewardValidity).toFixed(2)),
    rankAgreementPct: Number((parsePct(hardened.metrics.rankAgreement) - parsePct(vulnerable.metrics.rankAgreement)).toFixed(1)),
    rankInversions: hardened.metrics.rankInversions - vulnerable.metrics.rankInversions,
    validatorAgreementPct: Number((parsePct(hardened.metrics.validatorAgreement) - parsePct(vulnerable.metrics.validatorAgreement)).toFixed(1)),
    duplicateCapturePct: hardened.metrics.duplicateCapturePct - vulnerable.metrics.duplicateCapturePct,
    medianLatencyMs: hardened.metrics.medianLatencyMs - vulnerable.metrics.medianLatencyMs,
    findings: hardened.findings.length - vulnerable.findings.length,
  }

  const comparison = {
    mode: 'compare',
    seed,
    commit,
    source: vulnerable.source,
    netuid: vulnerable.netuid,
    snapshotBlock: vulnerable.snapshotBlock,
    scenarios,
    vulnerable,
    hardened,
    delta,
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true })
  fs.writeFileSync(outPath, JSON.stringify(comparison, null, 2) + '\n', 'utf8')

  const fmt = (n, suffix = '') => `${n > 0 ? '+' : ''}${n}${suffix}`
  const lines = [
    `## NeuronGuard Comparison: ${vulnerable.source}${vulnerable.netuid != null ? ` (netuid ${vulnerable.netuid})` : ''} · seed ${seed}`,
    `Scenarios: ${scenarios.join(', ')} · Commit: \`${commit}\` · Output: \`${outPath}\``,
    '',
    '| Metric | Vulnerable | Hardened | Delta |',
    '| --- | ---: | ---: | ---: |',
    `| Decision | **${vulnerable.decision.toUpperCase()}** | **${hardened.decision.toUpperCase()}** | ${vulnerable.decision} → ${hardened.decision} |`,
    `| Reward validity | ${vulnerable.metrics.rewardValidity} | ${hardened.metrics.rewardValidity} | ${fmt(delta.rewardValidity)} |`,
    `| Rank agreement | ${vulnerable.metrics.rankAgreement} | ${hardened.metrics.rankAgreement} | ${fmt(delta.rankAgreementPct, '%')} |`,
    `| Rank inversions | ${vulnerable.metrics.rankInversions} | ${hardened.metrics.rankInversions} | ${fmt(delta.rankInversions)} |`,
    `| Validator agreement | ${vulnerable.metrics.validatorAgreement} | ${hardened.metrics.validatorAgreement} | ${fmt(delta.validatorAgreementPct, '%')} |`,
    `| Duplicate capture | ${vulnerable.metrics.duplicateCapturePct}% | ${hardened.metrics.duplicateCapturePct}% | ${fmt(delta.duplicateCapturePct, '%')} |`,
    `| Median latency | ${vulnerable.metrics.medianLatency} | ${hardened.metrics.medianLatency} | ${fmt(delta.medianLatencyMs, 'ms')} |`,
    `| Findings | ${vulnerable.findings.length} | ${hardened.findings.length} | ${fmt(delta.findings)} |`,
  ]
  process.stdout.write(lines.join('\n') + '\n')

  if (hasFlag('--strict') && hardened.decision === 'Block') {
    process.exitCode = 1
  }
  process.exit(process.exitCode || 0)
}

const duplicatePenalty = Number(arg('--duplicate-penalty', hasFlag('--hardened') ? '0.65' : '0'))
const latencyPenalty = Number(arg('--latency-penalty', hasFlag('--hardened') ? '0.05' : '0.2'))
const speedBonus = Number(arg('--speed-bonus', hasFlag('--hardened') ? '0.05' : '0.45'))
const commitReveal = hasFlag('--commit-reveal') || hasFlag('--hardened')

const report = runSimulation({
  name: arg('--name', `${scenarios[0]} / seed-${seed}${hasFlag('--hardened') ? ' (hardened)' : ''}`),
  commit,
  scenarios,
  seed,
  miners,
  validators,
  duplicatePenalty,
  latencyPenalty,
  speedBonus,
  kappa,
  commitReveal,
  thresholds: config.thresholds,
  metagraph,
})

fs.mkdirSync(path.dirname(outPath), { recursive: true })
fs.writeFileSync(outPath, JSON.stringify(report, null, 2) + '\n', 'utf8')

const summary = [
  `NeuronGuard simulation complete: ${report.decision.toUpperCase()}`,
  `  Report: ${outPath}`,
  `  Source: ${report.source}${report.netuid != null ? ` (netuid ${report.netuid})` : ''}`,
  `  Scenarios: ${report.scenarios.join(', ')}`,
  `  Reward validity: ${report.metrics.rewardValidity}`,
  `  Rank agreement: ${report.metrics.rankAgreement} (${report.metrics.rankInversions} inversions)`,
  `  Validator agreement: ${report.metrics.validatorAgreement}`,
  `  Duplicate capture: ${report.metrics.duplicateCapturePct}%`,
  `  Median latency: ${report.metrics.medianLatency}`,
  `  Findings: ${report.findings.length}`,
].join('\n')
process.stdout.write(summary + '\n')

if (hasFlag('--strict') && report.decision === 'Block') {
  process.exitCode = 1
}
