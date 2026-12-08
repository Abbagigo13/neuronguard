# Bittensor integration research

NeuronGuard uses a split integration model: public chain reads are server-side and non-custodial; state-changing operations are represented as explicit signed intents and remain testnet-scoped.

The official Bittensor client documentation identifies `Subtensor` as the entry point for reads, transactions, and chain metadata. It supports the public `test` network and direct `ws://` or `wss://` endpoints. The typed client exposes block reads and metagraph snapshots, including per-neuron activity, validator permits, emissions, incentives, consensus, trust, rank, stake, and axon metadata. [1]

The official SDK documentation separates `Subtensor`, `Wallet`, and mutation intents. A mutation can be planned before execution, and the SDK policy can bound spend and allowed netuids. The Wallet holds coldkey and hotkey material, so NeuronGuard must not receive or persist those keys. [2]

The official network documentation lists the public testnet endpoint as `wss://test.finney.opentensor.ai:443`, describes Subtensor as a Substrate-based chain, and explains that coldkeys sign fund operations while hotkeys sign subnet operations such as weights and serving. [3]

The official testnet guide recommends known-quality miners, adversarial miners, inspection of weight vectors, and sustained operation before mainnet. NeuronGuard therefore treats testnet writes as a later guarded operation, not as an implicit side effect of observation. [4]

## Implementation consequence

- Read-only observation may use the public testnet endpoint and records chain, netuid, current block, observation timestamp, adapter status, and freshness.
- Metagraph reads should be pinned to one block when multiple signals are compared.
- Wallet connection stores only a public SS58 address and network scope.
- A transaction intent is previewed and audited before a user-held signer produces a signature.
- Mainnet writes, custodial signing, seed phrases, and hotkey/coldkey uploads remain out of scope until a separate security review.

## References

[1]: https://www.bittensor.com/docs/concepts/client "The Bittensor client"
[2]: https://www.bittensor.com/docs/sdk "The Bittensor SDK"
[3]: https://www.bittensor.com/docs/concepts/network "The Bittensor network"
[4]: https://bittensor.ai/learn/subnet-development/testnet "Testing a Bittensor subnet on testnet"
