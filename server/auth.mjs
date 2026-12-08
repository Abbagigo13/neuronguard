import crypto from 'node:crypto'
import { databaseMode, memory, query } from './db.mjs'

const COOKIE = 'webdev_app_session'
const stateCookies = new Map()
const base64url = (value) => Buffer.from(value).toString('base64url')
const parseCookie = (header = '') => Object.fromEntries(header.split(';').map((part) => part.trim().split('=').map(decodeURIComponent)).filter(([key, value]) => key && value))

function sign(payload) {
  const header = base64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const body = base64url(JSON.stringify(payload))
  const signature = crypto.createHmac('sha256', process.env.MANUS_JWT_SECRET || 'development-only-secret').update(`${header}.${body}`).digest('base64url')
  return `${header}.${body}.${signature}`
}
function verify(token) {
  const [header, body, signature] = String(token || '').split('.')
  if (!header || !body || !signature) return null
  const expected = crypto.createHmac('sha256', process.env.MANUS_JWT_SECRET || 'development-only-secret').update(`${header}.${body}`).digest()
  const actual = Buffer.from(signature, 'base64url')
  if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) return null
  try { const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')); if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return null; if (process.env.MANUS_PROJECT_ID && payload.appId && payload.appId !== process.env.MANUS_PROJECT_ID) return null; return payload } catch { return null }
}
function setCookie(res, token, maxAge = 86400 * 30) { res.setHeader('Set-Cookie', `${COOKIE}=${encodeURIComponent(token)}; Max-Age=${maxAge}; Path=/; HttpOnly; SameSite=None${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`) }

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
  const id = String(identity.openId || identity.open_id || identity.email)
  const user = { id, openId: id, email: identity.email || null, name: identity.name || identity.email || 'NeuronGuard user' }
  if (databaseMode() !== 'mysql') { if (!memory.users.has(id)) memory.users.set(id, user); return memory.users.get(id) }
  await query('INSERT INTO ng_users (id, open_id, email, name) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE email=VALUES(email), name=VALUES(name)', [user.id, user.openId, user.email, user.name])
  const [rows] = await query('SELECT id, open_id AS openId, email, name FROM ng_users WHERE id = ?', [id])
  const storedUser = rows[0]
  await workspaceForUser(storedUser)
  return storedUser
}
export async function currentUser(req) { const cookies = parseCookie(req.headers.cookie); const token = cookies[COOKIE] || req.headers.authorization?.replace(/^Bearer\s+/i, ''); const payload = verify(token); if (!payload) return null; return upsertUser({ openId: payload.openId || payload.sub, email: payload.email, name: payload.name }) }
export function requireUser(handler) { return async (req, res, next) => { try { const user = await currentUser(req); if (!user) return res.status(401).json({ error: 'authentication_required', loginUrl: '/api/auth/login' }); req.user = user; return handler(req, res, next) } catch (error) { return next(error) } } }
function browserOrigin(req) { return process.env.BACKEND_ORIGIN || process.env.APP_ORIGIN || `${req.headers['x-forwarded-proto'] || req.protocol}://${req.headers['x-forwarded-host'] || req.get('host')}` }
function frontendRedirect(path = '/app') { const origin = process.env.FRONTEND_ORIGIN || process.env.APP_ORIGIN; return origin ? `${origin.replace(/\/$/, '')}${path}` : path }
export function authRoutes(app) {
  app.get('/api/auth/login', (req, res) => { const nonce = crypto.randomBytes(18).toString('hex'); const redirectUri = `${browserOrigin(req)}/api/oauth/callback`; stateCookies.set(nonce, Date.now() + 10 * 60 * 1000); const state = Buffer.from(JSON.stringify({ redirectUri, nonce })).toString('base64url'); res.setHeader('Set-Cookie', `ng_oauth_state=${nonce}; Max-Age=600; Path=/; HttpOnly; SameSite=None${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`); const portal = process.env.MANUS_OAUTH_PORTAL_URL; if (!portal) return res.status(503).json({ error: 'oauth_not_configured' }); res.redirect(`${portal}/app-auth?appId=${encodeURIComponent(process.env.MANUS_PROJECT_ID)}&redirectUri=${encodeURIComponent(redirectUri)}&state=${encodeURIComponent(state)}&responseType=code`) })
  app.get('/api/oauth/callback', async (req, res, next) => { try { const cookies = parseCookie(req.headers.cookie); const state = JSON.parse(Buffer.from(String(req.query.state || ''), 'base64url').toString('utf8')); if (!stateCookies.has(state.nonce) || stateCookies.get(state.nonce) < Date.now() || cookies.ng_oauth_state !== state.nonce) return res.status(400).send('Invalid or expired OAuth state.'); stateCookies.delete(state.nonce); const exchangeUrl = `${process.env.MANUS_OAUTH_API_URL}/webdev.v1.WebDevAuthPublicService/ExchangeToken`; const exchange = await fetch(exchangeUrl, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ clientId: process.env.MANUS_PROJECT_ID, grantType: 'authorization_code', code: req.query.code, redirectUri: state.redirectUri }) }); if (!exchange.ok) return res.status(502).send('OAuth exchange failed.'); const token = await exchange.json(); const infoResponse = await fetch(`${process.env.MANUS_OAUTH_API_URL}/webdev.v1.WebDevAuthPublicService/GetUserInfo`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ accessToken: token.accessToken }) }); if (!infoResponse.ok) return res.status(502).send('Identity lookup failed.'); const info = await infoResponse.json(); const identity = info.user || info; const appToken = sign({ appId: process.env.MANUS_PROJECT_ID, openId: identity.openId, email: identity.email, name: identity.name, iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 86400 * 30 }); await upsertUser(identity); setCookie(res, appToken); res.redirect(frontendRedirect()) } catch (error) { next(error) } })
  app.get('/api/auth/me', async (req, res, next) => { try { const user = await currentUser(req); res.json({ authenticated: Boolean(user), user }) } catch (error) { next(error) } })
  app.post('/api/auth/logout', (req, res) => { res.setHeader('Set-Cookie', `${COOKIE}=; Max-Age=0; Path=/; HttpOnly; SameSite=None${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`); res.json({ ok: true }) })
}
