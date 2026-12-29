import { ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'

export function SiteFooter() {
  return (
    <footer className="marketing-footer site-footer">
      <div className="marketing-brand">
        <span className="brand-mark"><ShieldCheck size={17} /></span>
        <span>NeuronGuard</span>
      </div>
      <nav className="footer-links" aria-label="Footer links">
        <Link to="/docs">Docs</Link>
        <Link to="/privacy">Privacy Policy</Link>
        <Link to="/terms">Terms of Use</Link>
        <a href="https://github.com/Abbagigo13/neuronguard" target="_blank" rel="noreferrer">GitHub</a>
      </nav>
      <span className="mono-label footer-copy">© {new Date().getFullYear()} NeuronGuard · MIT License</span>
    </footer>
  )
}
