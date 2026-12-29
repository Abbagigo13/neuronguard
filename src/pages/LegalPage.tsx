import { ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { SiteFooter } from '../components/SiteFooter'

export function LegalPage({ kind }: { kind: 'privacy' | 'terms' }) {
  const navigate = useNavigate()
  const isPrivacy = kind === 'privacy'

  return (
    <div className="marketing-page legal-page">
      <header className="marketing-nav">
        <button className="marketing-brand" onClick={() => navigate('/')} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
          <span className="brand-mark"><ShieldCheck size={17} /></span>
          <span>NeuronGuard</span>
        </button>
        <nav className="marketing-links" aria-label="Legal navigation">
          <button className="text-button" onClick={() => navigate('/')}>Home</button>
          <button className="text-button" onClick={() => navigate('/demo')}>Live Demo</button>
          <button className="text-button" onClick={() => navigate('/docs')}>Docs</button>
        </nav>
        <div className="marketing-actions">
          <button className="button button-primary button-small" onClick={() => navigate('/app')}>
            Open app <ArrowRight size={15} />
          </button>
        </div>
      </header>

      <main className="section-container legal-main">
        <button className="back-link" onClick={() => navigate('/')} style={{ marginBottom: '1.25rem' }}>
          <ArrowLeft size={15} /> Back to home
        </button>

        <article className="panel legal-card">
          <span className="eyebrow">{isPrivacy ? 'Privacy Policy' : 'Terms of Use'} · Last updated December 28, 2026</span>
          <h1>{isPrivacy ? 'Privacy Policy' : 'Terms of Use'}</h1>

          {isPrivacy ? (
            <>
              <p>NeuronGuard is designed to be local-first and non-custodial. This policy explains what data the application handles when you run it locally or visit a hosted deployment.</p>
              <h2>1. Information Stored in Your Browser</h2>
              <p>When you run simulations in local sandbox mode, run configurations, computed results, and optional pinned metagraph snapshots are stored only in your browser&apos;s <code>localStorage</code>. You can clear them anytime from the Runs page.</p>
              <h2>2. Keys, Wallets &amp; Credentials</h2>
              <p>NeuronGuard never asks for, transmits, or stores seed phrases, coldkeys, hotkeys, or private keys. Read-only Bittensor testnet observation uses public RPC endpoints without signing credentials.</p>
              <h2>3. Optional Hosted Services</h2>
              <p>If an operator enables optional GitHub OAuth, MySQL persistence, or Stripe billing in a hosted deployment, only the minimum account identifiers required for authentication and workspace access are processed. Local and hackathon demo modes operate without login or billing.</p>
              <h2>4. Public Network Requests</h2>
              <p>When you click to refresh a Bittensor testnet observation, the backend sends a read-only request to the configured Subtensor RPC endpoint (default: <code>wss://test.finney.opentensor.ai:443</code>). No private keys or personal identifiers are attached.</p>
              <h2>5. Contact &amp; Source</h2>
              <p>NeuronGuard is open-source under the MIT License. Questions or privacy reports can be submitted via the <a href="https://github.com/Abbagigo13/neuronguard/issues" target="_blank" rel="noreferrer">GitHub repository issue tracker</a>.</p>
            </>
          ) : (
            <>
              <p>By accessing or using NeuronGuard (the web application, CLI tools, or source code), you agree to these terms.</p>
              <h2>1. Open-Source License</h2>
              <p>NeuronGuard is provided under the MIT License. You may inspect, modify, and redistribute the software in accordance with the repository&apos;s <code>LICENSE</code> file.</p>
              <h2>2. Simulation &amp; No Warranty</h2>
              <p>Simulation outputs, reward-validity scores, and CI gate results are produced by a simplified deterministic model for pre-deployment testing and engineering review. NeuronGuard is provided &quot;as is&quot; without warranties of any kind and does not guarantee subnet safety, economic performance, or immunity from exploits.</p>
              <h2>3. Not Financial or Security Advice</h2>
              <p>Nothing in NeuronGuard constitutes financial, investment, legal, or formal security audit advice. You remain solely responsible for code changes, validator operations, and on-chain transactions you choose to execute outside NeuronGuard.</p>
              <h2>4. Non-Custodial Scope</h2>
              <p>NeuronGuard does not hold TAO, custody wallets, or automatically broadcast on-chain weight submissions or transfers. Never paste secret keys or seed phrases into any input field.</p>
              <h2>5. Third-Party Networks</h2>
              <p>Read-only observations depend on publicly available Bittensor RPC nodes and may be delayed, stale, or unavailable. Availability is not guaranteed.</p>
            </>
          )}
        </article>
      </main>

      <SiteFooter />
    </div>
  )
}
