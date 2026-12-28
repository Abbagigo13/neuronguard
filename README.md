# NeuronGuard

**Live-metagraph incentive stress tester and CI release gate for Bittensor subnets.**

Built for the **2026 Bittensor Global Hackathon — Track 2: Developer Tools & Infrastructure**.

NeuronGuard helps subnet owners, validator operators, and protocol engineers stress-test incentive mechanisms under adversarial conditions—either deterministically in local/CI sandboxes or against pinned **live Bittensor testnet metagraph snapshots**—before deploying changes that could misallocate emissions.

> **Security boundary:** NeuronGuard is strictly read-only and non-custodial. It never requests, transmits, or stores seed phrases, coldkeys, hotkeys, or private keys, and never submits network writes automatically.

---

## What Works Today

- **Deterministic Simulation Engine ([`shared/simulator.mjs`](shared/simulator.mjs))** — Zero-dependency ES module shared across the CLI, Express API, tests, and React UI:
  - Seeded PRNG (`mulberry32`) for reproducible runs.
  - Simplified Yuma-style consensus (`computeYumaConsensus`) with stake-weighted quantile clipping (`kappa`) and normalized emissions.
  - 7 adversarial and resilience scenarios: `baseline-quality`, `latency-spike`, `miner-outage`, `duplicate-outputs`, `validator-copying`, `validator-collusion`, and `distribution-shift`.
  - Real computed metrics: **Spearman rank correlation** (reward validity), **rank inversions**, **pairwise validator cosine similarity**, **duplicate emission capture %**, and **median latency ms**.
  - Optional ingestion of real Bittensor metagraph snapshots (`neurons`, `validatorPermit`, `totalStake`, `emission`, `active`).
- **CLI Runner & CI Gate ([`scripts/neuronguard-sim.mjs`](scripts/neuronguard-sim.mjs), [`scripts/neuronguard-check.mjs`](scripts/neuronguard-check.mjs))**:
  - Generates deterministic JSON evidence reports from the command line.
  - Evaluates thresholds from `neuronguard.config.json`, writes Markdown tables to `GITHUB_STEP_SUMMARY`, and returns exit code `0` (Pass), `1` (Block), or `2` (Error).
  - Wired into [`.github/workflows/neuronguard.yml`](.github/workflows/neuronguard.yml) to verify both passing baseline runs and blocked adversarial regressions on every push/PR.
- **Read-Only Bittensor Testnet Adapter ([`server/bittensor.mjs`](server/bittensor.mjs))**:
  - Uses `@polkadot/api` against `wss://test.finney.opentensor.ai:443` (or `BITTENSOR_RPC_URL`) to call `subnetInfoRuntimeApi.getMetagraph(netuid)` at a pinned block hash.
  - Includes a 20s in-memory TTL cache and graceful `unavailable` fallback when RPC is unreachable.
- **Interactive Web Workbench (No Login Required)**:
  - `/demo` — Live interactive simulator running `shared/simulator.mjs` in the browser with real-time duplicate-penalty and commit-reveal sliders.
  - `/app/runs/new` — Configure scenarios, seed, population, scoring weights, Yuma `kappa`, commit-reveal, or load a pinned live metagraph snapshot.
  - `/app/runs/:runId` — Inspect computed miner quality vs. emission bars, findings, timeline events, CLI reproduction command, and export JSON.
  - `/app/subnets` — Poll live Bittensor testnet metagraph reads via `/api/network/observe-public` and hand snapshots directly to the stress tester.
- **Automated Tests ([`tests/simulator.test.mjs`](tests/simulator.test.mjs))** — Built-in `node:test` suite verifying determinism, math helpers, Yuma clipping, scenario pass/block behavior, live-metagraph ingestion, and CLI exit codes.

---

## Quick Start

Requires **Node.js 20+** (tested on Node 22).

```bash
npm ci
npm test
npm run build
```

### Run the deterministic simulator from CLI

```bash
# Vulnerable duplicate-output run (expect BLOCK / exit 1 from gate)
npm run neuronguard:sim -- --scenario duplicate-outputs --seed 42 --out ./artifacts/neuronguard/vuln.json
npm run neuronguard:check -- --report ./artifacts/neuronguard/vuln.json --config ./neuronguard.config.json

# Hardened profile with duplicate penalty + commit-reveal (expect PASS / exit 0)
npm run neuronguard:sim -- --scenario baseline-quality --seed 42 --hardened --out ./artifacts/neuronguard/pass.json
npm run neuronguard:check -- --report ./artifacts/neuronguard/pass.json --config ./neuronguard.config.json

# Stress-test the verified live Bittensor testnet netuid 1 (apex) snapshot
npm run neuronguard:sim -- --metagraph ./fixtures/testnet-netuid-1.json --scenario duplicate-outputs --seed 42 --out ./artifacts/neuronguard/shadow-vuln.json
npm run neuronguard:check -- --report ./artifacts/neuronguard/shadow-vuln.json --config ./neuronguard.config.json   # BLOCK (exit 1)

npm run neuronguard:sim -- --metagraph ./fixtures/testnet-netuid-1.json --scenario duplicate-outputs --seed 42 --hardened --out ./artifacts/neuronguard/shadow-pass.json
npm run neuronguard:check -- --report ./artifacts/neuronguard/shadow-pass.json --config ./neuronguard.config.json   # PASS (exit 0)
```

### Verified Live Testnet Evidence (`wss://test.finney.opentensor.ai:443`)

Captured via `server/bittensor.mjs` (`subnetInfoRuntimeApi.getMetagraph`) and stored in [`fixtures/testnet-netuid-1.json`](fixtures/testnet-netuid-1.json):

- **Subnet:** `netuid 1` (`apex`, `α`) · **Pinned block:** `8762635` · **UIDs:** `256` · **Validator permits:** `129`
- **Vulnerable (`duplicate-outputs`, `seed 42`):** `rewardValidity: 0.71`, `rankAgreement: 80%` (3 inversions), `duplicateCapture: 32%` → **`BLOCK` (exit 1)**
- **Hardened (`--hardened`, `seed 42`):** `rewardValidity: 0.90`, `rankAgreement: 93%` (1 inversion), `duplicateCapture: 1%` → **`PASS` (exit 0)**

### Start the web app & API server

```bash
npm run dev
# Opens Express + Vite dev server on http://localhost:3000
# Try http://localhost:3000/demo or http://localhost:3000/app/runs/new
```

No database, Stripe key, or GitHub OAuth credentials are required to run simulations, tests, CI gates, or public read-only testnet observations.

---

## Architecture

```text
shared/
  simulator.mjs         # Zero-dependency deterministic Yuma-style engine + metrics
  simulator.d.mts       # TypeScript declarations shared with src/
scripts/
  neuronguard-sim.mjs   # CLI runner generating JSON reports
  neuronguard-check.mjs # CI release gate returning exit 0 / 1 / 2 + PR summary
tests/
  simulator.test.mjs    # node:test verification suite
server/
  index.mjs             # Express 5 API + Vite dev middleware / static prod server
  bittensor.mjs         # Read-only @polkadot/api Subtensor metagraph adapter (TTL cached)
  auth.mjs              # Optional GitHub OAuth + workspace session helpers
  wallet.mjs            # Non-custodial SS58 validation (@polkadot/util-crypto) & intent log
  billing.mjs           # Optional Stripe scaffolding (frozen for hackathon scope)
  db.mjs                # Optional MySQL pooling with in-memory fallback
src/
  pages/DemoPage.tsx       # Live interactive simulator (real math, no mock toggle)
  pages/SimulationPage.tsx # Full experiment runner + live-metagraph handoff
  pages/RunDetailPage.tsx  # Evidence view, charts, findings, JSON export
  pages/SubnetsPage.tsx    # Read-only testnet shadow observer
```

---

## Environment Variables (All Optional for Local Mode)

| Variable | Purpose | Default |
|---|---|---|
| `PORT` | Express server port | `3000` |
| `BITTENSOR_RPC_URL` | Subtensor WebSocket RPC endpoint | `wss://test.finney.opentensor.ai:443` |
| `SESSION_SECRET` | Required in `NODE_ENV=production` if using OAuth | Ephemeral random secret in dev |
| `DATABASE_URL` | Optional MySQL connection string | In-memory mode |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | Optional GitHub OAuth for hosted workspaces | Disabled |

---

## Honest Limitations & Hackathon Scope

- **Hosted SaaS features are frozen:** Optional MySQL persistence for runs/reports, GitHub OAuth workspaces, Stripe billing, and wallet broadcast execution are intentionally out of scope for this hackathon release.
- **Simplified Yuma model:** `computeYumaConsensus` models stake-weighted quantile clipping and normalized emissions for rapid pre-deployment regression testing; it is not a full bit-exact replacement for Subtensor's Rust runtime pallet.
- **Synthetic workload scoring:** Miner outputs and latencies are generated deterministically from the seed and scenario rules rather than executing live Python miner axons over HTTP.
- **No Python package yet:** This repository ships as a Node.js/TypeScript CLI, CI gate, and web workbench. Earlier planning docs mentioned a `pip` package; that is post-hackathon roadmap.

---

## License

[MIT](LICENSE)
