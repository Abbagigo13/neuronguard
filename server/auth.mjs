import crypto from 'node:crypto'
import { databaseMode, memory, query } from './db.mjs'

const COOKIE = 'neuronguard_session'
const OAUTH_STATE_COOKIE = 'neuronguard_oauth_state'
const stateCookies = new Map()
const EPHEMERAL_DEV_SECRET = crypto.randomBytes(32).toString('hex')
const sessionSecret = () => {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET
  if (process.env.NODE_ENV === 'production') throw new Error('SESSION_SECRET is required in production')
  return EPHEMERAL_DEV_SECRET
}
const pruneStateCookies = () => {
  const now = Date.now()
  for (const [key, expiresAt] of stateCookies.entries()) {
    if (expiresAt < now) stateCookies.delete(key)
  }
}
const base64url = (value) => Buffer.from(value).toString('base64url')
const parseCookie = (header = '') => Object.fromEntries(header.split(';').map((part) => part.trim().split('=').map(decodeURIComponent)).filter(([key, value]) => key && value))
const productionCookie = () => process.env.NODE_ENV === 'production' ? '; Secure' : ''
const setStateCookie = (res, nonce) => res.setHeader('Set-Cookie', `${OAUTH_STATE_COOKIE}=${encodeURIComponent(nonce)}; Max-Age=600; Path=/; HttpOnly; SameSite=Lax${productionCookie()}`)

function sign(payload) {
  const header = base64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const body = base64url(JSON.stringify(payload))
  const signature = crypto.createHmac('sha256', sessionSecret()).update(`${header}.${body}`).digest('base64url')
  return `${header}.${body}.${signature}`
}
function verify(token) {
  const [header, body, signature] = String(token || '').split('.')
  if (!header || !body || !signature) return null
  const expected = crypto.createHmac('sha256', sessionSecret()).update(`${header}.${body}`).digest()
  const actual = Buffer.from(signature, 'base64url')
  if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) return null
  try { const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')); return payload.exp && payload.exp < Math.floor(Date.now() / 1000) ? null : payload } catch { return null }
}
function setCookie(res, token, maxAge = 86400 * 30) { res.setHeader('Set-Cookie', `${COOKIE}=${encodeURIComponent(token)}; Max-Age=${maxAge}; Path=/; HttpOnly; SameSite=None${productionCookie()}`) }
function backendOrigin(req) { return process.env.BACKEND_ORIGIN || process.env.APP_ORIGIN || `${req.headers['x-forwarded-proto'] || req.protocol}://${req.headers['x-forwarded-host'] || req.get('host')}` }
function frontendRedirect(path = '/app') { const origin = process.env.FRONTEND_ORIGIN || process.env.APP_ORIGIN; return origin ? `${origin.replace(/\/$/, '')}${path}` : path }

export async function workspaceForUser(user) {
  if (databaseMode() !== 'mysql') return 'demo-workspace'
  const [rows] = await query('SELECT w.id FROM ng_workspaces w JOIN ng_workspace_members m ON m.workspace_id = w.id WHERE m.user_id = ? ORDER BY w.created_at LIMIT 1', [user.id])
  if (rows[0]) return rows[0].id
  const workspaceId = crypto.randomUUID()
  await query('INSERT INTO ng_workspaces (id, owner_user_id, name) VALUES (?, ?, ?)', [workspaceId, user.id, `${user.name || 'NeuronGuard'} workspace`])
  await query('INSERT INTO ng_workspace_members (workspace_id, user_id, role) VALUES (?, ?, ?)', [workspaceId, user.id, 'owner'])
  return workspaceId
}
export async function assertWorkspaceAccess(user, workspaceId) { if (databaseMode() !== 'mysql') return workspaceId === 'demo-workspace'; const [rows] = await query('SELECT workspace_id FROM ng_workspace_members WHERE workspace_id = ? AND user_id = ?', [workspaceId, user.id]); return Boolean(rows[0]) }

async function upsertUser(identity) {
  const id = String(identity.id)
  const user = { id, openId: id, email: identity.email || null, name: identity.name || identity.login || identity.email || 'NeuronGuard user' }
  if (databaseMode() !== 'mysql') { if (!memory.users.has(id)) memory.users.set(id, user); return memory.users.get(id) }
  await query('INSERT INTO ng_users (id, open_id, email, name) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE email=VALUES(email), name=VALUES(name)', [user.id, user.openId, user.email, user.name])
  const [rows] = await query('SELECT id, open_id AS openId, email, name FROM ng_users WHERE id = ?', [id])
  const storedUser = rows[0]
  await workspaceForUser(storedUser)
  return storedUser
}
export async function currentUser(req) { const cookies = parseCookie(req.headers.cookie); const token = cookies[COOKIE] || req.headers.authorization?.replace(/^Bearer\s+/i, ''); const payload = verify(token); if (!payload) return null; return upsertUser({ id: payload.userId, email: payload.email, name: payload.name }) }
export function requireUser(handler) { return async (req, res, next) => { try { const user = await currentUser(req); if (!user) return res.status(401).json({ error: 'authentication_required', loginUrl: '/api/auth/login' }); req.user = user; return handler(req, res, next) } catch (error) { return next(error) } } }

async function githubToken(code, redirectUri) {
  const response = await fetch('https://github.com/login/oauth/access_token', { method: 'POST', headers: { accept: 'application/json', 'content-type': 'application/json' }, body: JSON.stringify({ client_id: process.env.GITHUB_CLIENT_ID, client_secret: process.env.GITHUB_CLIENT_SECRET, code, redirect_uri: redirectUri }) })
  if (!response.ok) throw new Error('github_token_exchange_failed')
  const payload = await response.json()
  if (!payload.access_token) throw new Error(payload.error_description || 'github_token_missing')
  return payload.access_token
}
async function githubIdentity(accessToken) {
  const headers = { accept: 'application/vnd.github+json', authorization: `Bearer ${accessToken}`, 'X-GitHub-Api-Version': '2022-11-28' }
  const response = await fetch('https://api.github.com/user', { headers })
  if (!response.ok) throw new Error('github_identity_lookup_failed')
  const user = await response.json()
  if (!user.email) {
    const emailsResponse = await fetch('https://api.github.com/user/emails', { headers })
    if (emailsResponse.ok) { const emails = await emailsResponse.json(); user.email = emails.find((email) => email.primary && email.verified)?.email || emails.find((email) => email.verified)?.email || null }
  }
  return { id: `github:${user.id}`, email: user.email, name: user.name || user.login, login: user.login }
}

export function authRoutes(app) {
  app.get('/api/auth/login', (req, res) => {
    if (!process.env.GITHUB_CLIENT_ID || !process.env.GITHUB_CLIENT_SECRET) return res.status(503).json({ error: 'github_oauth_not_configured' })
    pruneStateCookies()
    const nonce = crypto.randomBytes(24).toString('hex')
    const redirectUri = `${backendOrigin(req)}/api/oauth/callback`
    stateCookies.set(nonce, Date.now() + 10 * 60 * 1000)
    setStateCookie(res, nonce)
    const params = new URLSearchParams({ client_id: process.env.GITHUB_CLIENT_ID, redirect_uri: redirectUri, scope: 'read:user user:email', state: nonce })
    res.redirect(`https://github.com/login/oauth/authorize?${params}`)
  })
  app.get('/api/oauth/callback', async (req, res, next) => {
    try {
      const cookies = parseCookie(req.headers.cookie)
      const nonce = String(req.query.state || '')
      if (!nonce || !stateCookies.has(nonce) || stateCookies.get(nonce) < Date.now() || cookies[OAUTH_STATE_COOKIE] !== nonce) return res.status(400).send('Invalid or expired OAuth state.')
      stateCookies.delete(nonce)
      const redirectUri = `${backendOrigin(req)}/api/oauth/callback`
      const accessToken = await githubToken(String(req.query.code || ''), redirectUri)
      const identity = await githubIdentity(accessToken)
      const user = await upsertUser(identity)
      const appToken = sign({ userId: user.id, email: user.email, name: user.name, iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 86400 * 30 })
      setCookie(res, appToken)
      res.redirect(frontendRedirect())
    } catch (error) { next(error) }
  })
  app.get('/api/auth/me', async (req, res, next) => { try { const user = await currentUser(req); res.json({ authenticated: Boolean(user), user }) } catch (error) { next(error) } })
  app.post('/api/auth/logout', (req, res) => { res.setHeader('Set-Cookie', `${COOKIE}=; Max-Age=0; Path=/; HttpOnly; SameSite=None${productionCookie()}`); res.json({ ok: true }) })
}
