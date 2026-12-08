export interface AuthUser { id: string; openId: string; email?: string | null; name?: string | null }
export interface AuthState { authenticated: boolean; user: AuthUser | null }

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(path, { credentials: 'include', ...options, headers: { 'content-type': 'application/json', ...(options.headers || {}) } })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(payload.message || payload.error || `Request failed: ${response.status}`)
  return payload as T
}

export const api = {
  auth: { me: () => request<AuthState>('/api/auth/me'), logout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }) },
  billing: { status: () => request<{ configured: boolean; plan: string; status: string }>('/api/billing/status'), checkout: (workspaceId: string) => request<{ url: string }>('/api/billing/checkout', { method: 'POST', body: JSON.stringify({ workspaceId }) }) },
  network: { observe: (netuid: number) => request<{ observation: Record<string, unknown> }>(`/api/network/observations?netuid=${encodeURIComponent(netuid)}`) },
  wallet: { connect: (network: string, address: string) => request<{ wallet: Record<string, unknown> }>('/api/wallet/address', { method: 'POST', body: JSON.stringify({ network, address }) }), createIntent: (input: Record<string, unknown>) => request<{ intent: Record<string, unknown> }>('/api/wallet/intents', { method: 'POST', body: JSON.stringify(input) }), requestSignature: (intentId: string) => request<{ intent: Record<string, unknown>; broadcast: string; message: string }>(`/api/wallet/intents/${encodeURIComponent(intentId)}/request-signature`, { method: 'POST' }) },
}
