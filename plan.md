# NeuronGuard productionization plan

## Outcome

Turn the Phase 10 functional prototype into a hosted, multi-workspace developer-tooling product while preserving the local-first and non-custodial safety model.

## Required behavior

- Users can sign in with GitHub OAuth and see a Railway-owned authenticated session.
- Workspaces, memberships, scenarios, runs, reports, network observations, billing customers, entitlements, and webhook event IDs persist in managed MySQL.
- Every private API route authenticates the caller and authorizes the workspace membership.
- The app can read public Bittensor network/metagraph data through a server-side adapter and label observations as live, stale, or unavailable.
- Wallet connection is non-custodial: the browser provides a public address and, for a write, a signed payload or signature; the server never receives or stores coldkeys/hotkeys or seed phrases.
- Testnet writes are disabled by default, previewed before signing, and require an explicit user confirmation immediately before broadcast. The first release exposes a dry-run and transaction-intent audit path; it does not auto-submit weights or transfers.
- Stripe Checkout is created server-side, entitlements are granted only from verified, idempotently processed webhook events, and payment records never store card data.

## Architecture

- `server/index.mjs`: Express API, Vite middleware in development, static serving in production.
- `server/auth.mjs`: GitHub OAuth redirect/callback, Railway-signed session validation, session helpers, and workspace authorization.
- `server/db.mjs` and `server/migrations/001_initial.sql`: pooled MySQL access and additive schema initialization.
- `server/bittensor.mjs`: server-side read-only adapter with configurable public endpoint, timeout, stale-data handling, and normalized observation contract.
- `server/billing.mjs`: Stripe Checkout, entitlement lookup, and exact-byte webhook verification with processed-event idempotency.
- `server/wallet.mjs`: transaction intent creation and audit logging; no private key persistence or server-side signing.
- `src/api.ts` and `src/auth.tsx`: browser API client and authenticated-session state.
- Existing fixture data remains the deterministic offline/demo fallback when live services are unavailable.

## Product slices

1. **Foundation** — enable WebDev server/database, add deployment contract, migrations, health endpoint, and API client.
2. **Identity and workspace** — GitHub OAuth, Railway-owned session-aware shell, workspace membership model, and protected API boundary.
3. **Persistence** — replace fixture reads/writes for runs, reports, scenarios, and observations with database-backed routes while retaining seeded demo data.
4. **Live Bittensor observation** — server-side public RPC adapter, freshness metadata, polling endpoint, and audit trail.
5. **Billing** — Stripe sandbox, checkout, webhook fulfillment, plan entitlements, and billing history UI.
6. **Wallet and testnet operations** — wallet public-address connection, transaction preview, signed-payload handoff, explicit confirmation, and testnet-only broadcast adapter with audit log. Mainnet and custodial signing remain out of scope until a separate security review.

## Design decisions

The existing calm observability-lab visual system remains unchanged. New states use explicit labels such as `Authenticated`, `Live observation`, `Dry run`, `Awaiting signature`, `Broadcast`, and `Blocked`; color never carries meaning alone. Billing and wallet controls live in Settings and show security boundaries next to every action.

## Environment and deployment

- Managed `server` and `database` capabilities are enabled through WebDev config.
- Stripe is enabled through the managed integration; the app owns fulfillment state and event deduplication.
- `BITTENSOR_RPC_URL` is a protected server secret or a documented public endpoint fallback, never bundled into the client.
- `BACKEND_ORIGIN` and `FRONTEND_ORIGIN` are used for fixed OAuth callback and post-login redirect construction; no request Host is trusted for redirect destinations.
- Docker production serving uses `PORT`, a public unauthenticated `/healthz`, and API-before-static routing.

## Security boundary

No seed phrase, private key, coldkey, or hotkey enters NeuronGuard. Read-only network access can be automatic. Any network write requires an explicit intent, a human-readable preview, a user-held signer, testnet scope, and durable audit record. Payment fulfillment is webhook-driven and idempotent.

## Design Movement

- Observability console / calibrated probability 0.06 — crisp infrastructure surfaces with signal-first density.
- Terminal editorial / calibrated probability 0.04 — code-forward release tooling with sparse typography.
- Quiet control room / calibrated probability 0.08 — low-chrome panels, measured status color, and deliberate operational language.

### Chosen: Quiet control room

- **Core principles:** evidence before action; boundaries beside controls; compact density without noise; calm confidence rather than hype.
- **Color philosophy:** ink and canvas establish a neutral lab surface; blue means action, mint means verified, amber means review, and coral means blocked.
- **Layout paradigm:** a left-anchored workspace with evidence panels and a narrow decision rail instead of a centered marketing dashboard.
- **Signature elements:** monospace evidence labels, explicit credential-boundary cards, and comparison bars that pair local baseline with network observation.
- **Interaction philosophy:** every risky operation moves through preview → confirm → audit; reversible reads are immediate, writes are deliberate.
- **Animation:** restrained transitions only; reduced-motion support remains mandatory.
- **Typography system:** Manrope for interface hierarchy and DM Mono for IDs, endpoints, thresholds, and audit values.
- **Brand essence:** release confidence for Bittensor teams; precise, guarded, reproducible.
- **Brand voice:** “Read the network before you write to it.” “A wallet can sign the action without NeuronGuard owning the key.”
- **Signature brand color:** Signal blue `#2563EB` used for operator actions and evidence links.

## Project structure

```text
server/
  index.mjs
  auth.mjs
  db.mjs
  billing.mjs
  bittensor.mjs
  wallet.mjs
  migrations/001_initial.sql
src/
  api.ts
  auth.tsx
  pages/SettingsPage.tsx
  pages/BillingPage.tsx
  pages/WalletOperationsPage.tsx
docs/
  PRODUCTION.md
  AUTHENTICATION.md
  BILLING.md
  WALLET-OPERATIONS.md
```
