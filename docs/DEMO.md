# Hackathon Demo Path

The public demo is available at `/demo`.

## Three-minute script

1. Open the landing page and click **Run a sample simulation**.
2. On the seeded demo workspace, point out that the mechanism is online but the release is blocked.
3. Explain the evidence: duplicate miners capture 64% of reward, quality-to-reward correlation is 0.38, and validator agreement degrades.
4. Click **Apply corrective change**. The demo keeps the workload and scenario pack constant while switching to the corrected scoring path.
5. Show the passing result: reward validity 0.91, rank agreement 94%, and zero copied emission.
6. Open the passing evidence report to show run ID, commit, scenario version, environment, metrics, and decision.
7. Open the release gate to show how the same decision becomes a CI check with exit codes.

## What the judge should understand

NeuronGuard is not another AI dashboard. It is developer infrastructure for Bittensor subnet teams. The product tests whether useful work receives the reward before a scoring change reaches testnet or mainnet.

The demo deliberately uses one reproducible failure, one corrective change, and one passing rerun. The fixture is stored in [`/demo-seed.json`](../public/demo-seed.json) so the story remains deterministic.

## Routes used

- `/` — product explanation and architecture.
- `/demo` — seeded flawed-to-corrected release path.
- `/app/reports/report_8f28b4` — blocked evidence report.
- `/app/reports/report_8f29c1` — passing evidence report.
- `/app/integrations` — CI release gate.
- `/app/scenarios/duplicate-outputs` — scenario threat model.
