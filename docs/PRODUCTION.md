# Production foundation

NeuronGuard now has a server-capable architecture. The browser remains a presentation layer; authentication, persistence, billing, network observation, and transaction intent records belong on the server.

## Hosted services

The WebDev project uses Manus OAuth for application accounts and managed MySQL for durable data. The schema lives in `server/migrations/001_initial.sql` and is applied additively at startup. Development and published environments share the managed database, so migrations and seed writes must be treated as production data changes.

Stripe Checkout and the exact-byte `/api/stripe/webhook` route remain scaffolded for a later launch. Billing is currently **Coming soon** and the UI has no active checkout affordance; no subscription is represented as active. Entitlements may only be granted after a verified `checkout.session.completed` event when billing is intentionally enabled.

## Environment contract

Platform-managed values include `MANUS_PROJECT_ID`, `MANUS_OAUTH_PORTAL_URL`, `MANUS_OAUTH_API_URL`, `MANUS_JWT_SECRET`, and `DATABASE_URL`. Optional server values are:

- `APP_ORIGIN` — fixed browser-visible origin for OAuth callbacks and checkout redirects.
- `BITTENSOR_RPC_URL` — optional `wss://` Subtensor endpoint. The adapter defaults to the official public testnet endpoint.
- `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` — only when Stripe is enabled and available for the deployment.

Never expose server values through `VITE_` variables. Never accept a request Host as a redirect destination.

## Typed metagraph reads

The read-only testnet adapter uses the official Polkadot.js runtime call `api.call.subnetInfoRuntimeApi.getMetagraph(netuid)`. It pins the call to the current chain header with `api.at(header.hash)`, then records both the header number/hash and the metagraph's snapshot block. The normalized response includes `tempo`, `numUids`, active miner count, validator-permit count, subnet emission, total stake, and per-UID `hotkey`, `active`, `validatorPermit`, `emission`, `dividends`, `incentive`, `consensus`, `alphaStake`, `taoStake`, and `totalStake` values. A small top-emission set is exposed for the evidence UI; the complete decoded neuron array remains available to the authenticated observation route.

This adapter is read-only. It does not accept keys, create signatures, submit extrinsics, or infer that an emission value proves reward quality. Reward validity remains a NeuronGuard comparison metric computed from the product's own simulation and evidence pipeline.

## Wallet and transaction boundary

NeuronGuard stores only a public SS58 address and network scope. It never accepts seed phrases, coldkeys, hotkeys, private keys, or wallet passwords. The current server creates testnet-only intents for weight operations and moves them to `awaiting_signature`; it does not broadcast automatically. A future broadcast path must display the exact payload, netuid, network, fee estimate, and signer scope, receive a user-held signature, verify the signature, and require a fresh confirmation immediately before submission.

Mainnet writes and custodial signing are intentionally not implemented.
