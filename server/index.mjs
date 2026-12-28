import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer as createViteServer } from 'vite'
import { authRoutes, requireUser, workspaceForUser } from './auth.mjs'
import { billingRoutes, stripeWebhookRoute } from './billing.mjs'
import { databaseMode, initDatabase, isDatabaseReady, query } from './db.mjs'
import { observeTestnet } from './bittensor.mjs'
import { walletRoutes } from './wallet.mjs'
import { runSimulation, SCENARIO_CATALOG } from '../shared/simulator.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const app = express()
const isDev = process.env.NODE_ENV !== 'production'
const frontendOrigin = process.env.FRONTEND_ORIGIN || process.env.APP_ORIGIN || ''

app.use((req, res, next) => {
  const origin = req.headers.origin
  if (frontendOrigin && origin === frontendOrigin) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Access-Control-Allow-Credentials', 'true')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
    res.setHeader('Vary', 'Origin')
  }
  if (req.method === 'OPTIONS') return res.sendStatus(frontendOrigin && origin === frontendOrigin ? 204 : 403)
  next()
})

app.get('/healthz', (req, res) => res.json({ ok: true, service: 'neuronguard', database: databaseMode(), databaseReady: isDatabaseReady(), time: new Date().toISOString() }))
stripeWebhookRoute(app)
app.use(express.json({ limit: '1mb' }))
authRoutes(app)
billingRoutes(app, requireUser)
walletRoutes(app, requireUser)
app.get('/api/scenarios', (_req, res) => res.json({ scenarios: SCENARIO_CATALOG }))
app.get('/api/network/observe-public', async (req, res) => {
  const netuid = Number(req.query.netuid || 1)
  const forceRefresh = req.query.refresh === '1'
  const observation = await observeTestnet(netuid, { forceRefresh })
  res.json({ observation })
})
app.post('/api/simulations/run', async (req, res) => {
  try {
    const body = req.body || {}
    let metagraph = body.metagraph || null
    let observation = null
    if (!metagraph && body.useLiveMetagraph && body.netuid) {
      observation = await observeTestnet(Number(body.netuid))
      if (observation.status === 'live' && observation.metagraph) {
        metagraph = observation.metagraph
      }
    }
    const result = runSimulation({ ...body, metagraph })
    res.json({ result, observation })
  } catch (error) {
    res.status(400).json({ error: 'simulation_failed', message: error.message })
  }
})
app.get('/api/network/observations', requireUser(async (req, res) => { const netuid = Number(req.query.netuid || 1); const observation = await observeTestnet(netuid); if (databaseMode() === 'mysql') { const workspaceId = await workspaceForUser(req.user); await query('INSERT INTO ng_observations (id, workspace_id, network, netuid, block_number, status, payload) VALUES (UUID(), ?, ?, ?, ?, ?, ?)', [workspaceId, observation.network, observation.netuid, observation.blockNumber, observation.status === 'live' ? 'live' : 'unavailable', JSON.stringify(observation)]) } res.json({ observation }) }))
app.get('/api/workspaces', requireUser(async (req, res) => { if (databaseMode() !== 'mysql') return res.json({ workspaces: [{ id: 'demo-workspace', name: 'NeuronGuard workspace', role: 'owner' }] }); const [rows] = await query('SELECT w.id, w.name, m.role FROM ng_workspaces w JOIN ng_workspace_members m ON m.workspace_id = w.id WHERE m.user_id = ?', [req.user.id]); res.json({ workspaces: rows }) }))

if (isDev) { const vite = await createViteServer({ root, server: { middlewareMode: true, host: '0.0.0.0' }, appType: 'spa' }); app.use(vite.middlewares); app.use(async (req, res, next) => { try { const url = req.originalUrl; const fs = await import('node:fs/promises'); const html = await vite.transformIndexHtml(url, await fs.readFile(path.join(root, 'index.html'), 'utf8')); res.status(200).set({ 'Content-Type': 'text/html' }).end(html) } catch (error) { vite.ssrFixStacktrace(error); next(error) } }) } else { app.use(express.static(path.join(root, 'dist'))); app.use((req, res) => res.sendFile(path.join(root, 'dist/index.html'))) }

try { await initDatabase() } catch (error) { console.error('Database initialization failed; continuing without persistence:', error.message) }
const port = Number(process.env.PORT || 3000)
app.listen(port, '0.0.0.0', () => console.log(`NeuronGuard server listening on ${port} (${isDev ? 'development' : 'production'})`))
