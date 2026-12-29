import { ArrowRight, Beaker, Check, ChevronRight, GitBranch, LockKeyhole, Network, Play, ShieldCheck, Sparkles, Terminal } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { SiteFooter } from '../components/SiteFooter'

const features = [
  { icon: Beaker, title: 'Deterministic simulations', copy: 'Replay the same workload across controlled miners, validators, and scenario packs.' },
  { icon: ShieldCheck, title: 'Reward-validity analysis', copy: 'See whether the work that deserves reward is actually receiving it.' },
  { icon: GitBranch, title: 'Release gates in CI', copy: 'Block risky scoring changes before they reach testnet or mainnet.' },
]

export function LandingPage() {
  const navigate = useNavigate()
  return (
    <div className="marketing-page">
      <header className="marketing-nav">
        <a href="/" className="marketing-brand"><span className="brand-mark"><ShieldCheck size={17} /></span><span>NeuronGuard</span></a>
        <nav className="marketing-links" aria-label="Marketing navigation">
          <a href="#product">Product</a><a href="#workflow">How it works</a><a href="#architecture">Architecture</a><a href="#security">Security</a><button className="text-button" onClick={() => navigate('/docs')}>Docs</button>
        </nav>
        <div className="marketing-actions"><button className="text-button" onClick={() => navigate('/app')}>Open app</button><button className="button button-primary button-small" onClick={() => navigate('/app/runs/new')}>Run a simulation <ArrowRight size={15} /></button></div>
      </header>

      <main>
        <section className="hero-section">
          <div className="hero-copy">
            <div className="section-kicker"><span className="pulse-dot" /> Release confidence for Bittensor teams</div>
            <h1>Test the incentives <em>before the network does.</em></h1>
            <p className="hero-lede">NeuronGuard simulates miners, validators, failures, and adversarial behavior—locally or against pinned live Bittensor testnet metagraph snapshots—so subnet teams verify useful work receives the reward.</p>
            <div className="hero-actions"><button className="button button-primary" onClick={() => navigate('/demo')}><Play size={16} fill="currentColor" /> Launch live demo</button><a className="button button-quiet" href="#workflow">See how it works <ChevronRight size={16} /></a></div>
            <div className="hero-meta"><span><Check size={15} /> Local-first</span><span><Check size={15} /> Deterministic seed</span><span><Check size={15} /> Zero wallet custody</span></div>
          </div>
          <div className="hero-visual" aria-label="Illustration of workload flowing through miners and validators into a release decision">
            <div className="visual-header"><span className="mono-label">SHARED ENGINE / SEED 42</span><span className="status-badge status-passed"><Check size={13} /> Verified</span></div>
            <div className="experiment-flow">
              <div className="flow-stage"><span className="flow-icon flow-blue"><Terminal size={17} /></span><span><strong>Metagraph / Seed</strong><small>live UIDs or local PRNG</small></span></div>
              <div className="flow-line"><span /></div>
              <div className="flow-stage"><span className="flow-icon flow-violet"><Network size={17} /></span><span><strong>Adversarial Pack</strong><small>7 fault &amp; gaming modes</small></span></div>
              <div className="flow-line"><span /></div>
              <div className="flow-stage"><span className="flow-icon flow-mint"><ShieldCheck size={17} /></span><span><strong>CI Release Gate</strong><small>Yuma-style consensus</small></span></div>
            </div>
            <div className="visual-divider" />
            <div className="visual-result"><div><span className="eyebrow">Reward validity</span><strong>0.91<span> r</span></strong></div><div className="mini-sparkline"><i style={{ height: '32%' }} /><i style={{ height: '44%' }} /><i style={{ height: '39%' }} /><i style={{ height: '63%' }} /><i style={{ height: '58%' }} /><i style={{ height: '77%' }} /><i style={{ height: '90%' }} /></div></div>
            <div className="visual-foot"><span><span className="online-dot" /> Real math · shared/simulator.mjs</span><span className="mono-label">exit 0 / 1</span></div>
          </div>
        </section>

        <section className="signal-strip"><span>Built for teams shipping</span><strong>subnets</strong><i /> <strong>validators</strong><i /> <strong>digital commodities</strong><i /> <strong>incentive mechanisms</strong></section>

        <section className="problem-section section-container" id="product"><div className="section-intro"><div><span className="eyebrow">The problem</span><h2>A subnet can be online—and still reward the wrong thing.</h2></div><p>Healthy servers do not guarantee healthy incentives. NeuronGuard turns economic failure modes into repeatable engineering tests.</p></div><div className="problem-grid"><div className="problem-card"><span className="problem-number">01</span><h3>Reward drift</h3><p>High-emission miners are not necessarily producing the most useful work.</p></div><div className="problem-card"><span className="problem-number">02</span><h3>Adversarial behavior</h3><p>Copying, duplicate output, outages, and collusion can distort scoring.</p></div><div className="problem-card"><span className="problem-number">03</span><h3>Release uncertainty</h3><p>Local changes are difficult to validate before they reach testnet.</p></div></div></section>

        <section className="workflow-section section-container" id="workflow"><div className="section-intro"><div><span className="eyebrow">How it works</span><h2>From code change to evidence.</h2></div><p>One workflow for testing the mechanism, explaining the result, and deciding whether to ship.</p></div><div className="workflow-steps"><div className="workflow-step"><span>01</span><Beaker size={20} /><h3>Configure</h3><p>Choose a scenario pack, scoring penalties, and seed or live metagraph.</p></div><div className="workflow-connector" /><div className="workflow-step"><span>02</span><Network size={20} /><h3>Simulate</h3><p>Run Yuma-style consensus under outages, duplicates, and collusion.</p></div><div className="workflow-connector" /><div className="workflow-step"><span>03</span><Sparkles size={20} /><h3>Inspect</h3><p>Measure Spearman reward validity, inversions, and agreement.</p></div><div className="workflow-connector" /><div className="workflow-step"><span>04</span><LockKeyhole size={20} /><h3>Decide</h3><p>Pass the PR or block it with exit code 1 and a Markdown summary.</p></div></div></section>

        <section className="features-section section-container"><div className="section-intro"><div><span className="eyebrow">The platform</span><h2>Built for the parts that are hard to fake.</h2></div><p>Neurons are only as useful as the mechanism that scores them. Test the mechanism directly.</p></div><div className="feature-grid">{features.map(({ icon: Icon, title, copy }) => <article className="feature-card" key={title}><span className="feature-icon"><Icon size={19} /></span><h3>{title}</h3><p>{copy}</p><button className="quiet-link" onClick={() => navigate('/docs')}>Read docs <ArrowRight size={14} /></button></article>)}</div></section>

        <section className="architecture-section" id="architecture"><div className="section-container architecture-inner"><div className="architecture-copy"><span className="eyebrow eyebrow-light">Architecture</span><h2>Evidence stays close to the code.</h2><p>One zero-dependency simulation engine powers the CLI, GitHub Actions CI gate, Express API, and browser workbench. Connect to Bittensor testnet only for read-only metagraph snapshots.</p><div className="architecture-list"><span><Check size={15} /> Real <code>node:test</code> verification suite</span><span><Check size={15} /> JSON evidence reports &amp; PR summaries</span><span><Check size={15} /> No custody of TAO or wallet keys</span></div></div><div className="architecture-code"><div className="code-top"><span><i /><i /><i /></span><span className="mono-label">.github/workflows/neuronguard.yml</span></div><pre><code>{`<span class="code-line"></span>` && <>
<span className="code-line"><span className="code-muted">01</span> - <span className="code-purple">name</span>: Run unit and simulator tests</span>
<span className="code-line"><span className="code-muted">02</span>   <span className="code-blue">run</span>: npm test</span>
<span className="code-line"><span className="code-muted">03</span> </span>
<span className="code-line"><span className="code-muted">04</span> - <span className="code-purple">name</span>: Generate deterministic report</span>
<span className="code-line"><span className="code-muted">05</span>   <span className="code-blue">run</span>: npm run neuronguard:sim -- --seed <span className="code-mint">42</span></span>
<span className="code-line"><span className="code-muted">06</span> </span>
<span className="code-line"><span className="code-muted">07</span> - <span className="code-purple">name</span>: Enforce release gate</span>
<span className="code-line"><span className="code-muted">08</span>   <span className="code-blue">run</span>: npm run neuronguard:check -- --report ./artifacts/neuronguard/report.json</span>
</>}</code></pre></div></div></section>

        <section className="section-container" id="security" style={{ paddingTop: '4rem', paddingBottom: '4rem' }}>
          <div className="section-intro">
            <div><span className="eyebrow">Security &amp; trust</span><h2>Read the network before you write to it.</h2></div>
            <p>NeuronGuard stays strictly non-custodial. It never handles coldkeys, hotkeys, seed phrases, or automatic on-chain weight submissions.</p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '1.5rem' }}>
            <button className="button button-primary" onClick={() => navigate('/demo')}><Play size={15} fill="currentColor" /> Launch live demo</button>
            <button className="button button-secondary" onClick={() => navigate('/app/subnets')}><Network size={15} /> Inspect testnet metagraph</button>
            <button className="button button-secondary" onClick={() => navigate('/docs')}>Read documentation <ArrowRight size={15} /></button>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
