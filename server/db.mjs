import fs from 'node:fs/promises'
import path from 'node:path'
import mysql from 'mysql2/promise'

let pool = null
let ready = false
const memory = { users: new Map(), workspaces: new Map(), observations: [], wallets: new Map(), intents: [], events: [] }

export async function initDatabase() {
  if (!process.env.DATABASE_URL) return { mode: 'memory', ready: true }
  pool = mysql.createPool({ uri: process.env.DATABASE_URL, waitForConnections: true, connectionLimit: 5, maxIdle: 3, idleTimeout: 240000, enableKeepAlive: true })
  const sql = await fs.readFile(path.join(process.cwd(), 'server/migrations/001_initial.sql'), 'utf8')
  for (const statement of sql.split(';').map((item) => item.trim()).filter(Boolean)) await pool.query(statement)
  ready = true
  return { mode: 'mysql', ready: true }
}

export function databaseMode() { return pool ? 'mysql' : 'memory' }
export function isDatabaseReady() { return ready }
export async function query(sql, params = []) { if (!pool) return { rows: [], fields: [] }; return pool.query(sql, params) }
export async function withTransaction(fn) { if (!pool) return fn(null); const connection = await pool.getConnection(); try { await connection.beginTransaction(); const result = await fn(connection); await connection.commit(); return result } catch (error) { await connection.rollback(); throw error } finally { connection.release() } }
export { memory }
