# NeuronGuard

**The release-testing and chaos-engineering platform for Bittensor subnets.**

NeuronGuard helps subnet owners, validator operators, and protocol engineers verify that their incentive mechanisms reward useful work before they deploy changes to testnet or mainnet.

It is designed for teams building serious Bittensor infrastructure—not for generating another generic AI demo.

## What We Are Building

NeuronGuard is a developer tool that simulates a Bittensor subnet under normal and adversarial conditions. It runs controlled experiments against miners, validators, protocols, and reward logic, then produces an evidence-based release decision.

A team should be able to use NeuronGuard to answer questions such as:

- Do high-quality miners receive more reward than low-quality miners?
- What happens when a miner becomes slow or unavailable?
- Can duplicate-output miners capture emissions?
- Can validators copy each other’s weights without doing useful evaluation?
- Does validator disagreement become dangerous under realistic conditions?
- Does a new incentive-mechanism change improve or reduce reward quality?
- Is this release safe enough to deploy to testnet?

The primary product workflow is:

```text
Configure experiment
        ↓
Run miners, validators, and adversarial actors
        ↓
Measure quality, latency, scoring, and rewards
        ↓
Explain failures with evidence
        ↓
Pass or block the release
```

NeuronGuard is not a replacement for Bittensor validators. It is a testing and release layer that helps subnet teams build, evaluate, and operate better validators and incentive mechanisms.

## Who We Are Building For

### Subnet owners

Subnet owners define the incentive mechanism that determines what miners produce and how validators score that work. They need confidence that their mechanism rewards the intended digital commodity rather than an easy-to-game proxy.

NeuronGuard gives subnet owners a repeatable pre-deployment test suite. They can compare code versions, inject adversarial behavior, and block releases that fail their quality or robustness thresholds.

### Validator operators

Validators are responsible for evaluating miners and submitting weights. Their scoring code must remain reliable under outages, latency spikes, changing workloads, and miner manipulation.

NeuronGuard lets validator teams test scoring behavior locally and in CI before the validator software is exposed to a live subnet.

### Bittensor protocol engineers

Protocol engineers need tools for reproducing failures and understanding how changes affect reward distribution. A production issue should become a deterministic test case rather than an unexplained incident.

NeuronGuard turns subnet behavior into versioned, replayable experiments with structured reports.

### Infrastructure and operations teams

Teams operating miners and validators need to test capacity, failure recovery, latency, and deployment changes. They also need a clear signal that can be shared with teammates or attached to a release.

NeuronGuard provides test reports, release gates, and operational evidence without requiring teams to give the platform custody of wallets or TAO.

## The Problem

Bittensor subnets are incentive markets. Miners produce work, validators evaluate that work, and the network uses those evaluations to distribute emissions.

That model creates a difficult engineering problem: a subnet can be online and appear healthy while rewarding the wrong behavior.

A miner may optimize for speed instead of quality. A group of miners may submit duplicate outputs. A validator may copy another validator’s weights. A scoring change may work on a small local sample but collapse under latency, outages, or distribution changes.

These problems are especially dangerous because the reward mechanism is not merely an internal application detail. It controls which participants receive emissions and therefore influences the behavior of the entire subnet.

Today, teams commonly rely on a mixture of unit tests, manual experiments, logs, dashboards, and production observation. Those tools are useful, but they do not provide a consistent release test that asks whether the reward mechanism is still aligned with useful work.

The missing capability is a **pre-deployment safety check for subnet incentives**.

## The Solution

NeuronGuard provides a reproducible test environment for subnet code and operations.

It creates controlled miners, validators, workloads, failures, and adversarial actors. It then measures whether the subnet’s reward distribution matches the quality of the work being produced.

The central metric is **reward validity**:

> How strongly does the reward ranking agree with the actual usefulness of miner output?

Reward validity is supported by additional evidence, including latency, availability, validator agreement, duplicate-output detection, reward concentration, and recovery time.

A run should produce a result that is understandable to both engineers and decision-makers:

```text
RELEASE BLOCKED

Reason: duplicate miners captured 64% of simulated reward.
Quality-to-reward correlation: 0.38
Validator disagreement: 47%
Recommended action: enable duplicate-output penalty and rerun scenario pack.
```

Or:

```text
RELEASE PASSED

Quality-to-reward correlation: 0.91
No duplicate-output exploit detected.
Outage recovery: 1 epoch
All configured release thresholds satisfied.
```

## Initial Feature Set

### Deterministic local simulations

Run a subnet protocol against controlled miners and validators with repeatable inputs and versioned scenarios.

### Adversarial actors

Inject realistic failure and gaming behavior, including slow miners, unavailable miners, duplicate outputs, copied responses, validator copying, and collusion.

### Reward-validity analysis

Compare actual work quality with scores, weights, rankings, and simulated reward distribution.

### Scenario packs

Start with baseline quality, latency spike, miner outage, duplicate outputs, validator copying, validator collusion, and distribution shift.

### Release gates

Fail a local or CI run when reward validity, latency, availability, or other configured thresholds fall below acceptable levels.

### GitHub Actions integration

Run NeuronGuard automatically when a subnet or validator pull request changes the protocol, scoring logic, miner behavior, or validator behavior.

### Evidence reports

Generate human-readable HTML reports and machine-readable JSON reports containing the commit, scenario versions, metrics, failures, and release decision.

### Testnet shadow runs

Compare simulated expectations with behavior observed on a controlled Bittensor testnet deployment without requiring NeuronGuard to hold wallet keys.

## Why This Matters

NeuronGuard gives Bittensor teams a practical way to move from “the code runs” to “the mechanism rewards the right thing.”

That distinction is important for a decentralized network because poor incentive design can create problems that ordinary application monitoring will not catch. A subnet may have healthy servers, successful requests, and active participants while still paying the wrong miners.

By making incentive behavior testable, NeuronGuard can help teams:

- Ship subnet changes with more confidence.
- Detect economic exploits before deployment.
- Reduce manual debugging time.
- Explain reward behavior to contributors and stakeholders.
- Build a history of reproducible performance evidence.
- Make Bittensor subnet development more accessible to new teams.

## What NeuronGuard Is Not

NeuronGuard is not:

- A generic AI chatbot.
- An emissions or TAO price dashboard.
- A replacement for Bittensor consensus.
- A custodial wallet or staking product.
- A claim that a subnet is universally safe.
- A black-box score with no supporting evidence.

The product should always show how a conclusion was reached and which experiment produced it.

## Product Principles

### Evidence over hype

Every health or release decision must be connected to measurable behavior and inspectable evidence.

### Reproducibility by default

A run should be repeatable from its scenario version, code commit, configuration, and environment metadata.

### Local-first development

The core testing workflow should work locally and in CI. Hosted functionality can make collaboration easier, but it should not be required for the first successful run.

### Safe operational boundaries

NeuronGuard should not require custody of coldkeys, hotkeys, TAO, or subnet ownership. Credentials should be scoped, explicit, and optional wherever possible.

### Explainable failure

A failed run should identify the behavior that caused the failure, show the supporting metrics, and suggest the next engineering action.

### Compatible with the ecosystem

NeuronGuard should integrate with existing Bittensor protocols, repositories, CI systems, testnet workflows, and observability tools rather than forcing teams into a proprietary runtime.

## Quick Start Direction

The intended first-success experience is:

```bash
pip install neuronguard
neuronguard init
neuronguard sample
neuronguard report --open
```

A new user should see a complete sample experiment in under ten minutes. The sample should include a deliberately flawed incentive mechanism so the user can see NeuronGuard detect and explain a failure.

The intended CI integration is:

```yaml
- uses: neuronguard/subnet-test@v1
  with:
    scenario: all
    fail-under-quality-correlation: 0.80
```

## Documentation Map

This folder contains the product, engineering, and delivery documentation for NeuronGuard.

### [PRD.md](./PRD.md)

Defines the product requirements, target users, jobs to be done, MVP scope, user stories, success metrics, and future roadmap.

### [DESIGN.md](./DESIGN.md)

Defines the visual identity, information architecture, UI patterns, responsive behavior, component system, accessibility requirements, and key user flows.

### [ARCHITECTURE.md](./ARCHITECTURE.md)

Explains the system architecture, core modules, data flow, simulation engine, protocol adapters, report generation, deployment boundaries, and scaling approach.

### [API.md](./API.md)

Documents the CLI and HTTP API contracts, authentication, request and response formats, error handling, versioning, and example integrations.

### [AGENTS.md](./AGENTS.md)

Provides instructions for AI coding agents and contributors working in the repository. It defines project conventions, safety boundaries, testing expectations, and the correct workflow for making changes.

### Project Implementation

Documents how the product is broken into milestones and vertical slices, from the first local simulation to CI integration and testnet shadow mode.

### Setup

Explains local development setup, dependencies, environment variables, supported Python and Bittensor versions, and how to run the application.

### Feature Development

Explains how to add scenario packs, protocol adapters, metrics, reports, dashboard features, and integrations without creating tightly coupled code.

### Authentication & Security

Documents identity, API keys, workspace access, secrets handling, wallet boundaries, threat modeling, audit logging, and secure defaults.

### MCP Connection

Documents how NeuronGuard can connect to MCP-compatible tools or services, what data may cross the connection, and how permissions are restricted.

### Integrations

Documents GitHub Actions, repositories, Bittensor testnet, observability systems, issue trackers, and future hosted-runner integrations.

### Testing & QA

Defines unit, integration, simulation, regression, security, accessibility, and end-to-end testing requirements.

### Debugging

Provides troubleshooting procedures, diagnostic commands, log formats, failure reproduction steps, and support information to include in bug reports.

## Project Status

NeuronGuard is being developed as a focused hackathon MVP for the Bittensor Developer Tools & Infrastructure track.

The first release prioritizes a convincing end-to-end workflow over broad platform coverage:

1. Run a local subnet simulation.
2. Inject a known failure.
3. Detect the reward-validity problem.
4. Generate an evidence report.
5. Block the same failure in CI.

A narrow, reliable workflow is more valuable than a large dashboard with shallow integrations.

## License and Contribution

The project license and contribution process will be defined in the repository root as implementation begins.

Contributions should preserve the project principles above. In particular, new features should make subnet behavior more testable, more explainable, or safer to operate.
