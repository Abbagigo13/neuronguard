# NeuronGuard Implementation TODO

## Phase 0 — Product foundation

### Establish the approved design system

- [x] Use the approved NeuronGuard identity: Ink `#101820`, Canvas `#F6F8F7`, Panel `#FFFFFF`, Signal blue `#2563EB`, Mint `#16A394`, Amber `#D99118`, Coral `#D94F4F`, Violet `#7357C9`, and Grid gray `#DDE4E1`.
- [x] Use a clean sans-serif paired with a technical monospace font.
- [x] Keep the experience precise, evidence-driven, calm, technical, and distinct from a crypto dashboard or generic AI application.
- [x] Ensure status colors are paired with text or icons and are never the only way to communicate state.

### Create the application and public-site shells

- [x] Create a public landing-page shell for explaining the product, target users, problem, solution, workflow, architecture, features, security boundaries, and documentation links.
- [x] Create an authenticated application shell with Overview, Runs, Scenarios, Subnets, Reports, Integrations, and Settings navigation.
- [x] Include workspace and environment selectors in the application shell.
- [x] Make `Run a simulation` the primary product action.
- [x] Define stable route metadata and serve a route manifest at `/manus-routes.json`.

### Build the reusable component foundation

- [x] Create reusable buttons, forms, status badges, metric cards, tables, charts, timelines, modals, drawers, loading states, empty states, error states, and success feedback components.
- [x] Define default, hover, focus, active, disabled, loading, and error states for interactive components.
- [x] Keep domain components composable from shared foundation components.

### Define the initial data contracts

- [x] Define frontend types and mock data shapes for runs, scenarios, metrics, reports, miners, validators, environments, and release decisions.
- [x] Keep the contracts ready for the later simulation workflow and API implementation.

## Phase 1 — Landing page

- [x] Build a public landing page with hero, problem, workflow, features, architecture preview, security/trust, documentation, and CTA sections.
- [x] Use direct product language such as “Test the incentives before the network does.”
- [x] Make the landing page responsive and usable on mobile.

## Phase 2 — Overview dashboard

- [x] Build Overview metrics for release safety, reward validity, active runs, and latest testnet shadow result.
- [x] Show recent simulation runs, quality-versus-emission summary, scenario failures, and recommended next action.
- [x] Add responsive mobile navigation.

## Phase 3 — Simulation workflow

- [x] Allow users to choose a subnet or protocol, select scenarios, configure parameters, choose an environment, and start a reproducible run.
- [x] Show staged progress, retry, cancellation, loading, error, and success states.

## Phase 4 — Run evidence

- [x] Show release safety, reward-validity metrics, quality-versus-emission rankings, latency, validator agreement, event timelines, failures, and recommended fixes.

## Phase 5 — Scenario library

- [x] Support baseline quality, latency spikes, miner outages, duplicate outputs, validator copying, validator collusion, and distribution shifts.

## Phase 6 — Reports

- [x] Provide shareable HTML and JSON evidence reports containing run IDs, code commits, scenario versions, environment metadata, metrics, and pass-or-block decisions.

## Phase 7 — Developer release workflow

- [x] Provide CLI-oriented actions and GitHub Actions integration that blocks unsafe changes when configured quality thresholds fail.

## Phase 8 — Testnet shadow mode

- [x] Add controlled Bittensor testnet integration with explicit wallet and credential boundaries.

## Phase 9 — Responsive accessibility hardening

- [x] Provide responsive mobile layouts, keyboard navigation, screen-reader labels, reduced-motion support, contrast checks, focus states, and mobile-friendly touch targets.

## Phase 10 — Hackathon demo readiness

- [x] Prepare a seeded demo workspace with a deliberately flawed incentive mechanism, a corrected version, sample reports, documentation links, and a complete demo path.

## Phase 11 — Hosted product foundation

- [x] Enable the server and managed MySQL capabilities, add a production health endpoint, add additive migrations, and preserve a deterministic offline fallback when hosted services are unavailable.
- [x] Implement GitHub OAuth-backed application sessions, Railway-owned signed cookies, workspace membership authorization, protected API routes, and a session-aware application shell without inventing a development user or bypassing authentication.
- [ ] Persist workspaces, runs, reports, scenarios, and testnet observations with workspace ownership and audit timestamps; keep the seeded demo reproducible.
- [x] Add a server-side Bittensor adapter that reads public network/metagraph data, records network/netuid/block/freshness metadata, handles timeouts and stale observations, and never signs or submits writes.
- [ ] Enable Stripe sandbox billing, create server-side Checkout Sessions, persist customer/subscription/entitlement identifiers, verify webhook signatures on exact request bytes, and make event fulfillment idempotent.
- [ ] Add a non-custodial wallet boundary that accepts only public addresses and user-held signatures, previews testnet transaction intents, requires explicit confirmation immediately before broadcast, and records an audit trail; do not implement custodial signing, seed-phrase storage, or mainnet writes.
- [ ] Add production deployment configuration, documentation, environment contracts, and end-to-end verification for hosted auth, persistence, billing, live read-only observation, and guarded testnet operations.
