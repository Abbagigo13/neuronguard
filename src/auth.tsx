import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { API_BASE_URL, api, type AuthUser } from './api'

interface AuthContextValue { loading: boolean; user: AuthUser | null; refresh: () => Promise<void>; logout: () => Promise<void> }
const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<AuthUser | null>(null)
  const refresh = async () => { try { const result = await api.auth.me(); setUser(result.authenticated ? result.user : null) } catch { setUser(null) } finally { setLoading(false) } }
  useEffect(() => { void refresh() }, [])
  const value = useMemo(() => ({ loading, user, refresh, logout: async () => { await api.auth.logout(); setUser(null) } }), [loading, user])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() { const value = useContext(AuthContext); if (!value) throw new Error('useAuth must be used within AuthProvider'); return value }

export function AuthGate({ children }: { children: ReactNode }) {
  const { loading, user } = useAuth()
  if (loading) return <div className="auth-state"><span className="pulse-dot" /><strong>Checking workspace session</strong><small>Verifying your NeuronGuard account.</small></div>
  if (!user) return <LoginPage />
  return <>{children}</>
}

function LoginPage() { return <main className="auth-page"><div className="auth-card"><span className="brand-mark">NG</span><span className="eyebrow">NeuronGuard workspace</span><h1>Sign in to your release lab.</h1><p>Hosted runs, reports, live observations, and wallet intents belong to an authenticated workspace. The public demo remains available without an account.</p><a className="button button-primary button-full" href={`${API_BASE_URL}/api/auth/login`}>Continue with GitHub</a><a className="quiet-link" href="/demo">Return to public demo</a></div></main> }
