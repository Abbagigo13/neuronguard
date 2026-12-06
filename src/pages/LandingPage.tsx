import { ArrowRight, Beaker, Check, ChevronRight, GitBranch, LockKeyhole, Network, Play, ShieldCheck, Sparkles, Terminal } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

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
          <a href="#product">Product</a><a href="#workflow">How it works</a><a href="#architecture">Architecture</a><a href="/docs/README.md">Docs</a>
        </nav>
        <div className="marketing-actions"><button className="text-button" onClick={() => navigate('/app')}>Sign in</button><button className="button button-primary button-small" onClick={() => navigate('/app/runs/new')}>Run a simulation <ArrowRight size={15} /></button></div>
      </header>

      <main>
        <section className="hero-section">
          <div className="hero-copy">
            <div className="section-kicker"><span className="pulse-dot" /> Release confidence for Bittensor teams</div>
            <h1>Test the incentives <em>before the network does.</em></h1>
            <p className="hero-lede">NeuronGuard simulates miners, validators, failures, and adversarial behavior so subnet teams can verify that useful work—not gaming—receives the reward.</p>
            <div className="hero-actions"><button className="button button-primary" onClick={() => navigate('/app/runs/new')}><Play size={16} fill="currentColor" /> Run a sample simulation</button><a className="button button-quiet" href="#workflow">See how it works <ChevronRight size={16} /></a></div>
            <div className="hero-meta"><span><Check size={15} /> Local-first</span><span><Check size={15} /> Reproducible</span><span><Check size={15} /> No wallet custody</span></div>
          </div>
          <div className="hero-visual" aria-label="Illustration of workload flowing through miners and validators into a release decision">
            <div className="visual-header"><span className="mono-label">EXPERIMENT / RUN_8F29C1</span><span className="status-badge status-passed"><Check size={13} /> Passed</span></div>
            <div className="experiment-flow">
              <div className="flow-stage"><span className="flow-icon flow-blue"><Terminal size={17} /></span><span><strong>Workload</strong><small>42 prompts / 3 variants</small></span></div>
              <div className="flow-line"><span /></div>
              <div className="flow-stage"><span className="flow-icon flow-violet"><Network size={17} /></span><span><strong>Miners</strong><small>06 simulated nodes</small></span></div>
              <div className="flow-line"><span /></div>
              <div className="flow-stage"><span className="flow-icon flow-mint"><ShieldCheck size={17} /></span><span><strong>Validators</strong><small>03 scoring passes</small></span></div>
            </div>
            <div className="visual-divider" />
            <div className="visual-result"><div><span className="eyebrow">Reward validity</span><strong>91<span>/100</span></strong></div><div className="mini-sparkline"><i style={{ height: '32%' }} /><i style={{ height: '44%' }} /><i style={{ height: '39%' }} /><i style={{ height: '63%' }} /><i style={{ height: '58%' }} /><i style={{ height: '77%' }} /><i style={{ height: '90%' }} /></div></div>
            <div className="visual-foot"><span><span className="online-dot" /> No critical anomalies</span><span className="mono-label">02m 14s</span></div>
          </div>
        </section>

        <section className="signal-strip"><span>Built for teams shipping</span><strong>subnets</strong><i /> <strong>validators</strong><i /> <strong>digital commodities</strong><i /> <strong>incentive mechanisms</strong></section>

        <section className="problem-section section-container" id="product"><div className="section-intro"><div><span className="eyebrow">The problem</span><h2>A subnet can be online—and still reward the wrong thing.</h2></div><p>Healthy servers do not guarantee healthy incentives. NeuronGuard turns economic failure modes into repeatable engineering tests.</p></div><div className="problem-grid"><div className="problem-card"><span className="problem-number">01</span><h3>Reward drift</h3><p>High-emission miners are not necessarily producing the most useful work.</p></div><div className="problem-card"><span className="problem-number">02</span><h3>Adversarial behavior</h3><p>Copying, duplicate output, outages, and collusion can distort scoring.</p></div><div className="problem-card"><span className="problem-number">03</span><h3>Release uncertainty</h3><p>Local changes are difficult to validate before they reach testnet.</p></div></div></section>

        <section className="workflow-section section-container" id="workflow"><div className="section-intro"><div><span className="eyebrow">How it works</span><h2>From code change to evidence.</h2></div><p>One workflow for testing the mechanism, explaining the result, and deciding whether to ship.</p></div><div className="workflow-steps"><div className="workflow-step"><span>01</span><Beaker size={20} /><h3>Configure</h3><p>Choose a protocol, scenario pack, and environment.</p></div><div className="workflow-connector" /><div className="workflow-step"><span>02</span><Network size={20} /><h3>Simulate</h3><p>Run miners, validators, failures, and adversarial actors.</p></div><div className="workflow-connector" /><div className="workflow-step"><span>03</span><Sparkles size={20} /><h3>Inspect</h3><p>Measure quality, latency, scoring, and reward validity.</p></div><div className="workflow-connector" /><div className="workflow-step"><span>04</span><LockKeyhole size={20} /><h3>Decide</h3><p>Pass the release or block it with evidence.</p></div></div></section>

        <section className="features-section section-container"><div className="section-intro"><div><span className="eyebrow">The platform</span><h2>Built for the parts that are hard to fake.</h2></div><p>Neurons are only as useful as the mechanism that scores them. Test the mechanism directly.</p></div><div className="feature-grid">{features.map(({ icon: Icon, title, copy }) => <article className="feature-card" key={title}><span className="feature-icon"><Icon size={19} /></span><h3>{title}</h3><p>{copy}</p><a href="#architecture">Learn more <ArrowRight size={14} /></a></article>)}</div></section>

        <section className="architecture-section" id="architecture"><div className="section-container architecture-inner"><div className="architecture-copy"><span className="eyebrow eyebrow-light">Architecture</span><h2>Evidence stays close to the code.</h2><p>Run the core workflow locally and in CI. Connect to testnet only when you are ready to compare simulated expectations with real network behavior.</p><div className="architecture-list"><span><Check size={15} /> Versioned scenario packs</span><span><Check size={15} /> Human-readable reports</span><span><Check size={15} /> No custody of TAO or wallet keys</span></div></div><div className="architecture-code"><div className="code-top"><span><i /><i /><i /></span><span className="mono-label">neuronguard.yml</span></div><pre><code><span className="code-muted">01</span> <span className="code-purple">release_gate</span>:
<span className="code-muted">02</span>   <span className="code-blue">scenario</span>: all
<span className="code-muted">03</span>   <span className="code-blue">environment</span>: local
<span className="code-muted">04</span>   <span className="code-blue">quality_correlation</span>: <span className="code-mint">0.80</span>
<span className="code-muted">05</span>   <span className="code-blue">on_failure</span>: block
<span className="code-muted">06</span>
<span className="code-muted">07</span> <span className="code-purple">report</span>:
<span className="code-muted">08</span>   <span className="code-blue">format</span>: html,json
<span className="code-muted">09</span>   <span className="code-blue">evidence</span>: required</code></pre></div></div></section>
      </main>

      <footer className="marketing-footer"><div className="marketing-brand"><span className="brand-mark"><ShieldCheck size={17} /></span><span>NeuronGuard</span></div><span>Release testing for decentralized intelligence.</span><span className="mono-label">v0.1 / developer preview</span></footer>
    </div>
  )
}
