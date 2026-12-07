# Testnet Shadow Mode

NeuronGuard's testnet shadow mode is an observation layer for comparing local simulation evidence with public Bittensor testnet behavior.

## Safety boundary

The Phase 8 adapter is read-only. It may inspect public subnet and metagraph signals, capture block metadata, and compare emission observations with a local baseline. It must not submit weights, transfer assets, register wallets, or sign transactions.

Wallet keys and hotkeys stay outside the application. A future production adapter should use a narrowly scoped read-only RPC credential or public endpoint. Signing credentials must never be required for shadow observation.

## Evidence contract

A shadow observation should record:

- Network name and netuid.
- Last observed block and observation timestamp.
- Miner and validator counts.
- Emission share and reward-validity signal.
- Local baseline used for comparison.
- Adapter mode and credential scope.
- Whether the observation is fresh, stale, or missing credentials.

A testnet observation should not silently replace a local simulation result. Reports must label both sources and show the comparison window explicitly.

## Planned adapter boundary

The UI currently uses deterministic fixtures so the product workflow can be tested without network credentials. A future adapter can replace the fixture source behind the same contract without changing report semantics or granting wallet custody.
