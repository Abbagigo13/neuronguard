export interface AuthUser { id: string; openId: string; email?: string | null; name?: string | null }
export interface AuthState { authenticated: boolean; user: AuthUser | null }
export interface MetagraphNeuron { uid: number; hotkey: string | null; active: boolean; validatorPermit: boolean; emission: number; dividends: number; incentive: number; consensus: number; alphaStake: number; taoStake: number; totalStake: number }
export interface TypedMetagraph { netuid: number; name: string; symbol: string; snapshotBlock: number; tempo: number; lastStep: number; blocksSinceLastStep: number; numUids: number; activeMiners: number; validators: number; subnetEmission: number; totalStake: number; topEmission: MetagraphNeuron[]; neurons: MetagraphNeuron[]; endpoint: string }
export interface NetworkObservation { network: string; netuid: number; endpoint: string; adapter: string; status: 'live' | 'unavailable' | string; blockNumber: number | null; blockHash: string | null; chain: string | null; observedAt: string; freshnessSeconds: number | null; dataCompleteness: 'typed-metagraph' | 'none' | string; metagraph?: TypedMetagraph; error?: string }

export const API_BASE_URL = String(import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, { credentials: 'include', ...options, headers: { 'content-type': 'application/json', ...(options.headers || {}) } })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(payload.message || payload.error || `Request failed: ${response.status}`)
  return payload as T
}

export const api = {
  auth: { me: () => request<AuthState>('/api/auth/me'), logout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }) },
  billing: { status: () => request<{ configured: boolean; plan: string; status: string }>('/api/billing/status'), checkout: (workspaceId: string) => request<{ url: string }>('/api/billing/checkout', { method: 'POST', body: JSON.stringify({ workspaceId }) }) },
  network: {
    observe: (netuid: number) => request<{ observation: NetworkObservation }>(`/api/network/observations?netuid=${encodeURIComponent(netuid)}`),
    observePublic: (netuid: number, forceRefresh = false) => request<{ observation: NetworkObservation }>(`/api/network/observe-public?netuid=${encodeURIComponent(netuid)}${forceRefresh ? '&refresh=1' : ''}`),
  },
  simulations: {
    run: (input: Record<string, unknown>) => request<{ result: unknown; observation: NetworkObservation | null }>('/api/simulations/run', { method: 'POST', body: JSON.stringify(input) }),
  },
  wallet: { connect: (network: string, address: string) => request<{ wallet: Record<string, unknown> }>('/api/wallet/address', { method: 'POST', body: JSON.stringify({ network, address }) }), createIntent: (input: Record<string, unknown>) => request<{ intent: Record<string, unknown> }>('/api/wallet/intents', { method: 'POST', body: JSON.stringify(input) }), requestSignature: (intentId: string) => request<{ intent: Record<string, unknown>; broadcast: string; message: string }>(`/api/wallet/intents/${encodeURIComponent(intentId)}/request-signature`, { method: 'POST' }) },
}
