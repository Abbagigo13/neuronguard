#!/usr/bin/env node
import fs from 'node:fs'
import process from 'node:process'

function argument(name, fallback) {
  const index = process.argv.indexOf(name)
  return index >= 0 ? process.argv[index + 1] : fallback
}

const reportPath = argument('--report', './artifacts/report.json')
const configPath = argument('--config', './neuronguard.config.json')

try {
  const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'))
  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'))
  const thresholds = config.thresholds ?? {}
  const parseNumber = (value) => Number.parseFloat(String(value).replace('%', ''))
  const rewardValidity = parseNumber(report.metrics?.rewardValidity)
  const rankAgreement = parseNumber(report.metrics?.rankAgreement) / (String(report.metrics?.rankAgreement).includes('%') ? 100 : 1)
  const validatorAgreement = parseNumber(report.metrics?.validatorAgreement) / (String(report.metrics?.validatorAgreement).includes('%') ? 100 : 1)
  const latencyRaw = String(report.metrics?.medianLatency ?? '')
  const medianLatencyMs = latencyRaw.endsWith('ms') ? parseNumber(latencyRaw) : latencyRaw.endsWith('s') ? parseNumber(latencyRaw) * 1000 : parseNumber(latencyRaw)
  const checks = [
    ['rewardValidity', rewardValidity, Number(thresholds.rewardValidity ?? 0.8), 'minimum'],
    ['rankAgreement', rankAgreement, Number(thresholds.rankAgreement ?? 0.85), 'minimum'],
    ['validatorAgreement', validatorAgreement, Number(thresholds.validatorAgreement ?? 0.85), 'minimum'],
    ['medianLatencyMs', medianLatencyMs, Number(thresholds.maxMedianLatencyMs ?? 1500), 'maximum'],
  ]
  const failures = checks.filter(([, value, threshold, direction]) => direction === 'maximum' ? value > threshold : value < threshold)
  const decisionBlocked = report.decision === 'Block' || failures.length > 0
  const status = decisionBlocked ? 'BLOCKED' : report.decision === 'Warning' ? 'WARNING' : 'PASSED'
  const lines = [`## NeuronGuard release gate: ${status}`, '', `Report: \`${report.id}\` · Scenario: ${report.scenario} · Commit: \`${report.commit}\``, '', '| Check | Observed | Threshold | Result |', '| --- | ---: | ---: | --- |', ...checks.map(([name, value, threshold, direction]) => `| ${name} | ${value} | ${direction === 'maximum' ? '≤' : '≥'} ${threshold} | ${failures.some(([failedName]) => failedName === name) ? '❌ failed' : '✅ passed'} |`)]
  if (report.findings?.length) lines.push('', '### Findings', ...report.findings.map((finding) => `- **${finding.title}** — ${finding.detail}`))
  const summary = lines.join('\n') + '\n'
  process.stdout.write(summary)
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary)
  process.exitCode = decisionBlocked ? 1 : 0
} catch (error) {
  console.error(`NeuronGuard check error: ${error.message}`)
  process.exitCode = 2
}
