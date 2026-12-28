# NeuronGuard — Pitch & Go-To-Market Summary

**Track:** 2026 Bittensor Global Hackathon — Track 2: Developer Tools & Infrastructure  
**Tagline:** *Stress-test your subnet's incentives on live metagraph topology before the network pays the wrong miners.*

## The Problem
A Bittensor subnet can have healthy uptime, fast APIs, and active nodes while still paying the wrong miners. Duplicate-output farms, speed-over-quality gaming, validator weight copying, and coordinated cartels silently drain emissions. Today, most teams discover these failures *after* deploying to testnet or mainnet.

## The Solution
NeuronGuard turns incentive testing into a reproducible, pre-deployment CI gate:
1. **Observe** a pinned read-only snapshot of a real Bittensor testnet metagraph via `@polkadot/api` (`SubnetInfoRuntimeApi.getMetagraph`).
2. **Stress-test** your scoring parameters and consensus settings (`duplicatePenalty`, `speedBonus`, `latencyPenalty`, `kappa`, `commitReveal`) deterministically against 7 adversarial scenarios.
3. **Gate** pull requests in GitHub Actions with `neuronguard:sim` and `neuronguard:check`, returning exit code `1` and a Markdown PR summary when reward validity collapses.
4. **Inspect** the evidence in a calm, no-login control-room UI with JSON export and live interactive sliders.

## Why It Stands Out
- **Zero wallet custody:** Never touches coldkeys, hotkeys, seed phrases, or signing.
- **Live-metagraph ready:** Pulls real UIDs, validator permits, and stake distributions instead of relying purely on toy synthetic arrays.
- **CLI + CI + Web UI parity:** One zero-dependency engine (`shared/simulator.mjs`) powers automated tests, GitHub Actions gates, and the interactive browser workbench.

## Target Users & Go-To-Market
- **Early adopters:** New subnet teams preparing for testnet registration and existing subnet maintainers tuning commit-reveal / clipping parameters.
- **Distribution:** Open-source MIT CLI + drop-in GitHub Actions workflow (`neuronguard.yml`) shared directly with subnet repos and validator operator communities.
- **Sustainability:** Free open-source CLI and local workbench forever; optional hosted team features (run history, scheduled testnet shadow diffs, Slack/PR alerts) only after strong OSS adoption.
