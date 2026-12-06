# NeuronGuard Design System and Build Phases

## 1. Design Objective

NeuronGuard should feel like a serious developer infrastructure product for testing decentralized systems.

The design must communicate that the product is:

- Precise rather than promotional.
- Evidence-driven rather than speculative.
- Technical but approachable.
- Operationally reliable.
- Designed for repeated daily use by engineering teams.

NeuronGuard must not look like a generic AI application, crypto trading terminal, or decorative analytics dashboard. The interface should make it easy to understand what was tested, what failed, why it failed, and whether a release should be blocked.

The primary product action is:

> **Run a simulation**

Every major page should help the user start, inspect, compare, or export a simulation.

## 2. Product Design Direction

### Observability lab

The visual direction combines three established patterns:

1. **Developer tooling:** clear hierarchy, compact information density, code-friendly typography, keyboard support, and predictable navigation.
2. **Mission control:** visible system status, timelines, alerts, health signals, and operational priorities.
3. **Scientific experimentation:** reproducible runs, controlled variables, scenario configuration, and evidence-based conclusions.

This combination is appropriate because NeuronGuard is not only showing system data. It is helping users conduct controlled experiments against an incentive mechanism.

### Brand personality

NeuronGuard should feel calm, precise, protective, transparent, and technically confident.

The product should use direct language:

- “Release blocked: duplicate miners captured 64% of reward.”
- “Quality-to-reward correlation passed the configured threshold.”
- “Validator agreement degraded after the latency spike.”
- “Rerun the scenario after changing the scoring function.”

Avoid vague language such as “Something went wrong,” “AI-powered insights,” or “Unlock intelligent infrastructure.”

## 3. Visual Identity

### Color system

The interface uses a restrained palette. Color communicates status and interaction; it is not used as decoration.

| Token | Value | Use |
|---|---|---|
| Ink | `#101820` | Primary text, dark surfaces, navigation |
| Canvas | `#F6F8F7` | Main application background |
| Panel | `#FFFFFF` | Cards, tables, forms, elevated surfaces |
| Signal blue | `#2563EB` | Primary actions, links, selected states |
| Mint | `#16A394` | Passed, healthy, verified |
| Amber | `#D99118` | Warning, degraded, review needed |
| Coral | `#D94F4F` | Failed, blocked, unsafe |
| Violet | `#7357C9` | Simulation-specific or experimental accents |
| Grid gray | `#DDE4E1` | Borders, dividers, chart grids |
| Muted text | `#66736F` | Supporting text and metadata |

Status colors must always be paired with text, an icon, or a pattern. A user must never need to distinguish red from green alone.

### Surface and elevation

Use mostly flat surfaces with subtle borders. Avoid heavy shadows and excessive glass effects.

- Application background: Canvas.
- Primary cards: Panel with a 1px Grid gray border.
- Elevated modal or command surface: Panel with a soft shadow.
- Dark technical panels: Ink with muted text and syntax highlighting.

Cards should group related evidence, not act as decoration.

### Typography

Use a clean sans-serif for product UI and a monospace font for technical values.

- UI font: Inter, Geist, or IBM Plex Sans.
- Technical font: IBM Plex Mono or JetBrains Mono.
- Page title: 32–40px, semibold.
- Section title: 20–24px, semibold.
- Body text: 14–16px.
- Supporting text: 12–14px.
- Technical values: 12–14px monospace.

Use typography to establish hierarchy rather than relying on color or oversized headings.

### Iconography

Use a consistent line-icon set with approximately 1.75px stroke weight.

Recommended semantic icons:

- Shield: release safety.
- Beaker: experiment or simulation.
- Network nodes: miners and validators.
- Pulse: health and latency.
- Scales: reward fairness.
- Git branch: code and CI.
- Lock: signed or immutable report.
- Warning triangle: degraded condition.
- Circle check: passed condition.
- Bug: reproducible failure.

Icons should reinforce labels, not replace them.

### Illustration style

Use technical diagrams instead of AI robots, glowing brains, coins, or abstract “future” imagery.

Good illustration subjects include:

- A workload moving through miners and validators.
- Scores becoming reward distributions.
- A failure injected into a test scenario.
- A release moving through a pass or block gate.

Illustrations should be sparse, geometric, and explain a mechanism.

## 4. Information Architecture

### Public website

The public website should have the following top-level navigation:

- Product
- How It Works
- Features
- Architecture
- Documentation
- API Reference
- Sign in
- **Run a simulation**

### Authenticated application

The application navigation should include:

- Overview
- Runs
- Scenarios
- Subnets
- Reports
- Integrations
- Settings

The top bar should display the active workspace and environment:

```text
Acme Labs / Testnet / NeuronGuard
```

The active environment must be obvious because simulation results are only meaningful when users know whether they are viewing local, staging, or testnet data.

## 5. Landing Page UX

### Hero

Headline:

> **Test the incentives before the network does.**

Supporting text:

> NeuronGuard simulates miners, validators, failures, and adversarial behavior so Bittensor teams can verify that useful work—not gaming—receives the reward.

Primary action: `Run a sample simulation`.

Secondary action: `Read the architecture`.

The hero visual should show a simplified experiment flow:

```text
Workload → Miner responses → Validator scoring → Reward distribution
```

The visual should include one visible failure and one corrected result. This makes the value proposition concrete immediately.

### Problem section

Show three problems:

- **Reward drift:** high-emission miners are not necessarily producing the most useful work.
- **Adversarial behavior:** copying, duplicate output, outages, and collusion can distort scoring.
- **Release uncertainty:** local changes are difficult to validate before testnet deployment.

### Workflow section

Explain the product in five steps:

1. Connect a subnet repository or protocol.
2. Select a scenario pack.
3. Run deterministic simulations.
4. Inspect reward validity and failure evidence.
5. Block or approve the release.

### Feature section

Feature cards should describe outcomes rather than implementation details:

- Test incentive mechanisms.
- Simulate adversarial miners.
- Measure validator agreement.
- Stress latency and availability.
- Compare reward quality across releases.
- Enforce GitHub Actions release gates.
- Export signed HTML and JSON evidence.
- Run controlled testnet shadow checks.

### Trust section

Communicate the operational boundaries clearly:

- Local-first execution.
- Reproducible runs.
- Versioned scenario packs.
- No custody of TAO or wallet keys.
- Open report format.

## 6. Application UX

### Overview

The Overview page must answer four questions quickly:

1. Is the project healthy?
2. What failed recently?
3. Which code release is being tested?
4. What should the user do next?

Top metrics:

- Release safety: Passed, Warning, or Blocked.
- Reward validity score.
- Active runs.
- Latest testnet shadow result.

Main content:

- Recent simulation runs.
- Quality rank versus emission rank.
- Scenario failure summary.
- Recommended next action.

### Runs

The Runs page is the operational history of the product.

Each row should contain:

- Status.
- Run name.
- Git commit.
- Scenario pack.
- Reward-validity score.
- Duration.
- Environment.
- Created time.

Filters should include status, branch, environment, scenario, and date range.

### Run detail

The run detail page should be the most important screen in the application.

Desktop layout:

- Left column: run metadata, scenario list, and release decision.
- Center column: charts, timeline, and system behavior.
- Right column: failures, evidence, and recommended fixes.

Primary visualizations:

- Quality rank versus emission rank.
- Miner latency distribution.
- Validator score agreement matrix.
- Reward distribution flow.
- Failure injection and recovery timeline.

Every visualization must support a decision. If a chart does not explain a pass, failure, comparison, or recommended action, it should not be in the MVP.

### Scenarios

Scenario cards should contain:

- Scenario name.
- Threat or failure type.
- What is being tested.
- Expected signal.
- Last result.
- `Run scenario` action.

Initial scenarios:

- Baseline quality.
- Latency spike.
- Miner outage.
- Duplicate outputs.
- Validator copying.
- Validator collusion.
- Distribution shift.

### Reports

Reports must be exportable as HTML and JSON.

Each report should contain:

- Immutable run ID.
- Code commit.
- Scenario versions.
- Environment details.
- Pass or fail decision.
- Evidence for each failure.
- Comparison with the previous run.

## 7. Interaction Design

### Action hierarchy

Each screen must have one dominant action:

- Overview: `Run simulation`.
- Runs: `Create run`.
- Scenario detail: `Run this scenario`.
- Report: `Export report`.
- Failed run: `View failure evidence` or `Rerun after fix`.

### Status behavior

Status changes should use a subtle 200ms transition. Do not use constant motion or animated dashboards.

A long-running simulation should show staged progress:

```text
Preparing workload
Starting miners
Evaluating validators
Computing reward validity
Generating report
```

### Hover and selection behavior

When a user hovers over a miner in one chart, the corresponding miner should highlight in related charts and tables. Selecting a failure should open the exact event in the timeline.

### Keyboard behavior

Power users should be able to operate the application without a mouse:

- `/`: focus global search.
- `R`: rerun the selected scenario.
- `E`: export the current report.
- `Esc`: close drawers and modals.
- Arrow keys: move through tables and scenario lists.

## 8. Component Architecture

The component system should use reusable primitives and domain components.

### Foundation components

- Button.
- Link.
- Input.
- Select.
- Checkbox.
- Radio group.
- Tabs.
- Tooltip.
- Modal.
- Drawer.
- Toast.
- Dropdown.
- Pagination.

### Status components

- Status badge.
- Health indicator.
- Release decision banner.
- Progress stepper.
- Alert callout.
- Severity marker.

### Data components

- Metric card.
- Data table.
- Filter bar.
- Chart card.
- Timeline.
- Comparison view.
- Evidence panel.
- Code block.
- JSON viewer.

### Domain components

- Run card.
- Scenario card.
- Miner row.
- Validator row.
- Reward-validity chart.
- Failure event.
- Environment selector.
- Git commit label.
- Report export panel.
- Release gate panel.

Domain components should compose foundation components rather than implement their own unrelated visual language.

### Component states

Every interactive component must define:

- Default.
- Hover.
- Focus.
- Active.
- Disabled.
- Loading.
- Error.
- Empty, when applicable.

Interactive controls must have visible focus states and minimum touch targets suitable for mobile use.

## 9. Loading, Empty, Error, and Success States

### Loading

Use skeletons that preserve the final layout. Avoid replacing the entire screen with a spinner.

For simulations, expose stage-level progress and the current run ID.

### Empty

Empty states should explain what is missing and provide the next action.

Example:

> No simulations yet. Run the sample scenario to create your first evidence report.

Action: `Run sample scenario`.

### Error

Every error should explain:

- What failed.
- Whether retrying is safe.
- A technical error ID.
- A diagnostic command or log link when available.

Example:

> Validator simulation stopped because the protocol adapter returned an invalid response. No release decision was created. Fix the adapter and rerun the scenario.

### Success

Success should include evidence, not only a green icon.

Example:

> Passed. Quality-to-reward correlation: 0.91. No duplicate-output exploit detected. Report ready.

## 10. Responsive and Mobile Design

Mobile is primarily for monitoring, triage, and sharing results. Complex scenario configuration remains optimized for desktop.

### Mobile navigation

Use bottom navigation:

- Overview.
- Runs.
- Reports.
- More.

Keep `Run simulation` accessible from the Overview screen.

### Mobile content behavior

- Metric cards become a horizontal scroll row.
- Tables become stacked run cards.
- Filters open in a full-screen sheet.
- Charts show one focused metric with a selector.
- Run details become a vertical sequence: summary, failures, charts, evidence.
- Long technical values wrap or expose a copy action.

Do not simply compress the desktop layout. Preserve the task order and show the most important failure first.

## 11. Accessibility

NeuronGuard should target WCAG 2.2 AA for the primary web interface.

Requirements:

- Keyboard navigation for all controls.
- Visible focus indicators.
- Semantic headings and landmarks.
- Accessible chart summaries or data views.
- Status conveyed through text and icons in addition to color.
- Sufficient contrast for body text and status indicators.
- Reduced-motion behavior for users who request it.
- Screen-reader labels for interactive chart controls.
- Touch targets large enough for mobile use.

## 12. Build Phases

### Phase 0: Product foundation

**Goal:** establish the visual and technical baseline before building many screens.

Build:

- Finalize brand name, color tokens, typography, spacing, and icon set.
- Create the application shell and public-site shell.
- Define routing and page-level layout rules.
- Set up the component folder structure.
- Add light and dark technical surfaces only where needed.
- Define mock data contracts for runs, scenarios, metrics, and reports.

**Exit condition:** the team can build new screens using shared tokens and components without inventing new styles.

### Phase 1: Marketing landing page

**Goal:** explain the product clearly to a judge or potential user within one minute.

Build:

- Hero section.
- Problem section.
- How-it-works workflow.
- Feature grid.
- Architecture preview.
- Trust and security section.
- Documentation and CTA sections.
- Responsive mobile layout.

**Exit condition:** a new visitor understands what NeuronGuard does, who it is for, and why it matters without a live explanation.

### Phase 2: Application shell and Overview

**Goal:** establish the authenticated product experience.

Build:

- Sidebar and top navigation.
- Workspace and environment selector.
- Overview metric cards.
- Recent runs list.
- Release safety banner.
- Reward-validity summary chart.
- Responsive mobile navigation.

**Exit condition:** a user can open the application and understand current project health in under ten seconds.

### Phase 3: Simulation workflow

**Goal:** make the primary product action functional.

Build:

- Create-run flow.
- Scenario selection.
- Configuration form.
- Environment selection.
- Run progress states.
- Run cancellation and retry behavior.
- Empty, error, and success states.

**Exit condition:** a user can configure and start a simulation, see progress, and receive a result without manually inspecting logs.

### Phase 4: Run detail and evidence

**Goal:** make simulation results useful for engineering decisions.

Build:

- Run detail layout.
- Quality versus reward chart.
- Latency distribution chart.
- Validator agreement matrix.
- Event timeline.
- Failure evidence panel.
- Recommended next action.
- Previous-run comparison.

**Exit condition:** a failed run explains what happened, why it matters, and what change should be tested next.

### Phase 5: Scenario library

**Goal:** expose the product’s testing depth.

Build:

- Scenario library.
- Scenario cards.
- Scenario detail pages.
- Baseline quality scenario.
- Latency spike scenario.
- Miner outage scenario.
- Duplicate-output scenario.
- Validator copying scenario.
- Validator collusion scenario.
- Distribution-shift scenario.

**Exit condition:** users can run individual scenarios and understand the threat or failure each scenario represents.

### Phase 6: Reports and export

**Goal:** make results shareable and useful outside the dashboard.

Build:

- Report summary page.
- HTML report export.
- JSON report export.
- Immutable run metadata.
- Code commit and environment metadata.
- Report comparison.
- Copyable report link or artifact path.

**Exit condition:** a team can attach a report to a pull request or share it with a technical reviewer.

### Phase 7: CI/CD integration

**Goal:** turn NeuronGuard from a dashboard into a release gate.

Build:

- GitHub Actions integration.
- CLI exit codes.
- Configurable quality thresholds.
- Pull-request summary output.
- Failed-check diagnostics.
- Scenario selection in workflow configuration.
- Example repository workflow.

**Exit condition:** a deliberately flawed change fails CI, while a corrected change passes.

### Phase 8: Testnet shadow mode

**Goal:** connect the product to realistic Bittensor behavior without compromising security.

Build:

- Testnet environment configuration.
- Read-only network inspection where possible.
- Controlled workload execution.
- Simulation-versus-testnet comparison.
- Testnet run reports.
- Explicit wallet and credential boundaries.

**Exit condition:** the demo can show that a local result and a controlled testnet observation can be compared in one report.

### Phase 9: Mobile and accessibility hardening

**Goal:** make the product usable beyond the desktop happy path.

Build:

- Mobile Overview.
- Mobile run triage.
- Responsive run detail.
- Keyboard navigation.
- Screen-reader labels.
- Reduced-motion support.
- Contrast and focus testing.
- Touch-target review.

**Exit condition:** users can monitor runs, inspect failures, and access reports from a mobile device without a broken layout.

### Phase 10: Hackathon polish and demo readiness

**Goal:** create a coherent end-to-end story for judging.

Build:

- Seeded demo workspace.
- One intentionally flawed incentive mechanism.
- One corrected version.
- Clean sample reports.
- Loading and failure-state polish.
- Demo script and screenshots.
- README and documentation links.
- Performance and reliability pass.

**Exit condition:** a judge can clone the repository, run the sample, see a failure, apply the fix, rerun the test, and understand the startup opportunity.

## 13. Design Quality Bar

The first release should be narrow but complete.

A polished small workflow is better than a broad interface with simulated buttons. The minimum credible experience is:

1. Configure a local simulation.
2. Run a known failure scenario.
3. Detect the reward-validity problem.
4. Show evidence in the run detail view.
5. Generate a report.
6. Block the same issue in CI.

Every new design feature should make one of those steps clearer, faster, safer, or more reproducible.
