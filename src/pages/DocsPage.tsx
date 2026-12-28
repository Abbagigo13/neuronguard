import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, ExternalLink, GitBranch, LockKeyhole, ShieldCheck, Terminal } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

type SectionId = 'overview' | 'getting-started' | 'how-it-works' | 'architecture' | 'api' | 'security' | 'faq'

const sections: { id: SectionId; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'getting-started', label: 'Getting Started' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'api', label: 'CLI & API Reference' },
  { id: 'security', label: 'Security & Limits' },
  { id: 'faq', label: 'FAQ' },
]

export function DocsPage() {
  const navigate = useNavigate()
  const [active, setActive] = useState<SectionId>('overview')

  return (
    <div className="marketing-page" style={{ minHeight: '100vh' }}>
      <header className="marketing-nav">
        <button className="marketing-brand" onClick={() => navigate('/')} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
          <span className="brand-mark"><ShieldCheck size={17} /></span>
          <span>NeuronGuard</span>
        </button>
        <nav className="marketing-links" aria-label="Documentation navigation">
          <button className="text-button" onClick={() => navigate('/')}>Home</button>
          <button className="text-button" onClick={() => navigate('/demo')}>Live Demo</button>
          <button className="text-button" onClick={() => navigate('/app')}>Workbench</button>
        </nav>
        <div className="marketing-actions">
          <button className="button button-primary button-small" onClick={() => navigate('/app/runs/new')}>
            Run simulation <ArrowRight size={15} />
          </button>
        </div>
      </header>

      <main className="section-container" style={{ display: 'grid', gridTemplateColumns: 'minmax(180px, 230px) 1fr', gap: '2.5rem', paddingTop: '2.5rem', paddingBottom: '4rem', alignItems: 'start' }}>
        <aside style={{ position: 'sticky', top: '5.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <span className="eyebrow" style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <BookOpen size={13} /> Documentation
          </span>
          {sections.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActive(s.id)}
              style={{
                textAlign: 'left',
                padding: '0.55rem 0.8rem',
                borderRadius: '8px',
                border: '1px solid transparent',
                background: active === s.id ? '#FFFFFF' : 'transparent',
                borderColor: active === s.id ? '#DDE4E1' : 'transparent',
                color: active === s.id ? '#2563EB' : '#101820',
                fontWeight: active === s.id ? 600 : 500,
                cursor: 'pointer',
              }}
            >
              {s.label}
            </button>
          ))}
          <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid #DDE4E1', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <span className="eyebrow">Official References</span>
            <a href="https://docs.bittensor.com/" target="_blank" rel="noreferrer" className="quiet-link" style={{ fontSize: '0.85rem' }}>
              Bittensor Docs <ExternalLink size={12} />
            </a>
            <a href="https://github.com/opentensor/bittensor" target="_blank" rel="noreferrer" className="quiet-link" style={{ fontSize: '0.85rem' }}>
              opentensor/bittensor <ExternalLink size={12} />
            </a>
          </div>
        </aside>

        <article className="panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {active === 'overview' && (
            <>
              <span className="eyebrow">Track 2 · Developer Tools &amp; Infrastructure</span>
              <h1 style={{ margin: 0, fontSize: '2rem' }}>NeuronGuard Documentation</h1>
              <p>NeuronGuard is a deterministic incentive-mechanism stress tester and CI release gate for Bittensor subnets. It helps subnet owners and validator operators verify that rewards stay aligned with useful work before shipping changes to testnet or mainnet.</p>
              <div className="problem-grid" style={{ marginTop: '0.5rem' }}>
                <div className="problem-card"><span className="problem-number">01</span><h3>Shared Engine</h3><p>One zero-dependency module (<code>shared/simulator.mjs</code>) powers the CLI, CI gate, API, and browser UI.</p></div>
                <div className="problem-card"><span className="problem-number">02</span><h3>Live Topology</h3><p>Read-only <code>@polkadot/api</code> snapshots from Bittensor testnet feed real UIDs and validator stakes into simulations.</p></div>
                <div className="problem-card"><span className="problem-number">03</span><h3>Zero Custody</h3><p>No coldkeys, hotkeys, seed phrases, or auto-broadcast writes are ever requested or stored.</p></div>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                <button className="button button-primary" onClick={() => navigate('/demo')}>Try interactive demo <ArrowRight size={15} /></button>
                <button className="button button-secondary" onClick={() => setActive('getting-started')}>Getting Started</button>
              </div>
            </>
          )}

          {active === 'getting-started' && (
            <>
              <span className="eyebrow">Setup · Node.js 20+</span>
              <h2 style={{ margin: 0 }}>Getting Started</h2>
              <p>No database, Stripe key, or GitHub OAuth account is required to run simulations, tests, CI gates, or read-only testnet observations.</p>
              <pre style={{ background: '#101820', color: '#F6F8F7', padding: '1rem', borderRadius: '10px', overflowX: 'auto' }}><code>{`npm ci
npm test           # Runs 8 node:test unit & CLI integration tests
npm run build      # TypeScript check + Vite production bundle
npm run dev        # Starts Express API + Vite UI on http://localhost:3000`}</code></pre>
              <h3>Run the CLI simulation &amp; release gate</h3>
              <pre style={{ background: '#101820', color: '#F6F8F7', padding: '1rem', borderRadius: '10px', overflowX: 'auto' }}><code>{`# Vulnerable run -> blocked (exit 1)
npm run neuronguard:sim -- --scenario duplicate-outputs --seed 42 --out ./artifacts/neuronguard/vuln.json
npm run neuronguard:check -- --report ./artifacts/neuronguard/vuln.json --config ./neuronguard.config.json

# Hardened run -> passed (exit 0)
npm run neuronguard:sim -- --scenario baseline-quality --seed 42 --hardened --out ./artifacts/neuronguard/pass.json
npm run neuronguard:check -- --report ./artifacts/neuronguard/pass.json --config ./neuronguard.config.json`}</code></pre>
            </>
          )}

          {active === 'how-it-works' && (
            <>
              <span className="eyebrow">Methodology</span>
              <h2 style={{ margin: 0 }}>How It Works</h2>
              <ol style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', paddingLeft: '1.25rem' }}>
                <li><strong>Deterministic Population:</strong> Generates miners and validators via seeded PRNG (<code>mulberry32</code>), or ingests a pinned Bittensor testnet metagraph snapshot (<code>UIDs</code>, <code>validatorPermit</code>, <code>totalStake</code>).</li>
                <li><strong>Adversarial Injection:</strong> Applies selected scenarios (<code>duplicate-outputs</code>, <code>latency-spike</code>, <code>miner-outage</code>, <code>validator-copying</code>, <code>validator-collusion</code>, <code>distribution-shift</code>).</li>
                <li><strong>Simplified Yuma Consensus:</strong> Normalizes each validator&apos;s weight vector, computes stake-weighted quantile clipping at <code>1 - kappa</code>, clips outliers, and normalizes final emissions.</li>
                <li><strong>Reward-Validity Metrics:</strong> Computes Spearman rank correlation between true quality and emission, pairwise rank inversions, pairwise validator cosine similarity, duplicate emission capture %, and median latency.</li>
                <li><strong>Release Gate Decision:</strong> Evaluates observed metrics against <code>neuronguard.config.json</code> thresholds to return <strong>Pass</strong>, <strong>Warning</strong>, or <strong>Block</strong>.</li>
              </ol>
            </>
          )}

          {active === 'architecture' && (
            <>
              <span className="eyebrow">System Design</span>
              <h2 style={{ margin: 0 }}>Architecture</h2>
              <pre style={{ background: '#101820', color: '#F6F8F7', padding: '1rem', borderRadius: '10px', overflowX: 'auto' }}><code>{`shared/simulator.mjs          Zero-dependency deterministic engine (browser + Node)
shared/simulator.d.mts        TypeScript declarations for src/
scripts/neuronguard-sim.mjs   CLI runner outputting JSON reports
scripts/neuronguard-check.mjs CI gate -> exit 0 (Pass), 1 (Block), 2 (Error) + PR summary
tests/simulator.test.mjs      node:test verification suite (8 tests)
server/index.mjs              Express 5 API + Vite dev / static prod serving
server/bittensor.mjs          Read-only @polkadot/api getMetagraph adapter (20s TTL cache)
src/pages/DemoPage.tsx        Live interactive simulator (no hardcoded toggle)
src/pages/SimulationPage.tsx  Full workbench + live-metagraph snapshot handoff
src/pages/RunDetailPage.tsx   Computed miner bars, findings, events, JSON export
src/pages/RunsPage.tsx        Filterable archive of local runs + sample baselines
src/pages/SubnetsPage.tsx     Public testnet shadow observer`}</code></pre>
            </>
          )}

          {active === 'api' && (
            <>
              <span className="eyebrow">Interfaces</span>
              <h2 style={{ margin: 0 }}>CLI &amp; API Reference</h2>
              <h3>Public HTTP Endpoints</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                <div><code>GET /healthz</code> — Service and database readiness status.</div>
                <div><code>GET /api/scenarios</code> — Returns the 7 scenario descriptors from <code>shared/simulator.mjs</code>.</div>
                <div><code>GET /api/network/observe-public?netuid=1&amp;refresh=1</code> — Read-only Subtensor testnet metagraph read (20s TTL cache; returns <code>status: &quot;unavailable&quot;</code> cleanly if RPC is unreachable).</div>
                <div><code>POST /api/simulations/run</code> — Executes <code>runSimulation(body)</code> server-side. Accepts optional <code>useLiveMetagraph: true, netuid</code> to attach a live snapshot.</div>
              </div>
              <h3>CLI Flags (<code>neuronguard:sim</code>)</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                <div><code>--scenario &lt;id[,id]&gt;</code> — One or more scenario IDs.</div>
                <div><code>--seed &lt;number&gt;</code> — Deterministic PRNG seed (default <code>42</code>).</div>
                <div><code>--duplicate-penalty &lt;0..1&gt;</code> · <code>--speed-bonus &lt;0..1&gt;</code> · <code>--latency-penalty &lt;0..1&gt;</code> · <code>--kappa &lt;0.1..0.9&gt;</code></div>
                <div><code>--commit-reveal</code> / <code>--hardened</code> — Applies hardened scoring defaults.</div>
                <div><code>--metagraph &lt;file.json&gt;</code> — Stress-test a saved Subtensor metagraph JSON snapshot.</div>
                <div><code>--strict</code> — Exit code <code>1</code> directly if the run decision is <code>Block</code>.</div>
              </div>
            </>
          )}

          {active === 'security' && (
            <>
              <span className="eyebrow">Trust Boundary &amp; Honest Scope</span>
              <h2 style={{ margin: 0 }}>Security &amp; Limitations</h2>
              <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
                <LockKeyhole size={18} style={{ flexShrink: 0, marginTop: '0.15rem' }} />
                <span><strong>Non-custodial by design:</strong> No seed phrases, coldkeys, hotkeys, or private keys ever enter NeuronGuard. Wallet address validation uses real SS58 checksum decoding via <code>@polkadot/util-crypto</code>.</span>
              </div>
              <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
                <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: '0.15rem' }} />
                <span><strong>Hardened server defaults:</strong> Production requires an explicit <code>SESSION_SECRET</code> (no hardcoded fallback); development uses an ephemeral random secret.</span>
              </div>
              <h3>Known Limitations</h3>
              <ul style={{ paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <li><code>computeYumaConsensus</code> is a simplified regression model for pre-deployment testing, not a bit-exact replacement for Subtensor&apos;s Rust pallet.</li>
                <li>Miner outputs/latencies are generated deterministically from seed + scenario rules rather than calling live Python axons over HTTP.</li>
                <li>Hosted SaaS features (MySQL run persistence, Stripe billing, GitHub OAuth workspaces, wallet broadcast) are intentionally frozen for hackathon scope.</li>
                <li>Ships as a Node.js/TypeScript CLI &amp; web app (no Python <code>pip</code> package yet).</li>
              </ul>
            </>
          )}

          {active === 'faq' && (
            <>
              <span className="eyebrow">Common Questions</span>
              <h2 style={{ margin: 0 }}>FAQ</h2>
              <h3>Do I need a wallet or TAO to use NeuronGuard?</h3>
              <p>No. Simulations run completely locally with zero wallet custody, and testnet observation uses a public read-only RPC endpoint.</p>
              <h3>Are the numbers on /demo hardcoded?</h3>
              <p>No. Every metric, bar, finding, and Pass/Block decision on <code>/demo</code> and <code>/app/runs/new</code> is computed live by <code>shared/simulator.mjs</code>.</p>
              <h3>Does it work in GitHub Actions?</h3>
              <p>Yes. See <code>.github/workflows/neuronguard.yml</code>—it runs <code>npm test</code>, builds the app, runs a hardened passing simulation, and verifies that a vulnerable <code>duplicate-outputs</code> simulation is blocked (exit code <code>1</code>).</p>
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button className="button button-secondary" onClick={() => navigate('/')}><ArrowLeft size={15} /> Back to home</button>
                <button className="button button-primary" onClick={() => navigate('/app/runs/new')}><Terminal size={15} /> Open simulator <GitBranch size={14} /></button>
              </div>
            </>
          )}
        </article>
      </main>
    </div>
  )
}
