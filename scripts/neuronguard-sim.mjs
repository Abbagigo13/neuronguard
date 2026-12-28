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
const duplicatePenalty = Number(arg('--duplicate-penalty', hasFlag('--hardened') ? '0.65' : '0'))
const latencyPenalty = Number(arg('--latency-penalty', hasFlag('--hardened') ? '0.05' : '0.2'))
const speedBonus = Number(arg('--speed-bonus', hasFlag('--hardened') ? '0.05' : '0.45'))
const kappa = Number(arg('--kappa', '0.5'))
const commitReveal = hasFlag('--commit-reveal') || hasFlag('--hardened')
const outPath = arg('--out', './artifacts/neuronguard/report.json')
const metagraphPath = arg('--metagraph', '')

let metagraph = null
if (metagraphPath) {
  const parsed = JSON.parse(fs.readFileSync(metagraphPath, 'utf8'))
  metagraph = parsed.metagraph || parsed.observation?.metagraph || parsed
}

const report = runSimulation({
  name: arg('--name', `${scenarios[0]} / seed-${seed}${hasFlag('--hardened') ? ' (hardened)' : ''}`),
  commit: currentCommit(),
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
