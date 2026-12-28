import { ApiPromise, WsProvider } from '@polkadot/api'

const DEFAULT_TESTNET = 'wss://test.finney.opentensor.ai:443'
const toNumber = (value) => { const number = Number(value?.toString?.() ?? value ?? 0); return Number.isFinite(number) ? number : 0 }
const decodeText = (value) => { if (typeof value === 'string') return value; if (!Array.isArray(value)) return ''; return Buffer.from(value.map((item) => toNumber(item))).toString('utf8') }
const safeArray = (value) => Array.isArray(value) ? value : []

function summarizeMetagraph(raw, endpoint) {
  const hotkeys = safeArray(raw.hotkeys)
  const active = safeArray(raw.active)
  const permits = safeArray(raw.validatorPermit)
  const emissions = safeArray(raw.emission)
  const dividends = safeArray(raw.dividends)
  const incentives = safeArray(raw.incentives)
  const consensus = safeArray(raw.consensus)
  const alphaStake = safeArray(raw.alphaStake)
  const taoStake = safeArray(raw.taoStake)
  const totalStake = safeArray(raw.totalStake)
  const count = Math.max(toNumber(raw.numUids), hotkeys.length)
  const neurons = Array.from({ length: count }, (_, uid) => ({
    uid,
    hotkey: hotkeys[uid] || null,
    active: Boolean(active[uid]),
    validatorPermit: Boolean(permits[uid]),
    emission: toNumber(emissions[uid]),
    dividends: toNumber(dividends[uid]),
    incentive: toNumber(incentives[uid]),
    consensus: toNumber(consensus[uid]),
    alphaStake: toNumber(alphaStake[uid]),
    taoStake: toNumber(taoStake[uid]),
    totalStake: toNumber(totalStake[uid]),
  }))
  const activeNeurons = neurons.filter((neuron) => neuron.active)
  const validators = neurons.filter((neuron) => neuron.validatorPermit)
  const topEmission = [...neurons].sort((a, b) => b.emission - a.emission).slice(0, 8)
  return {
    netuid: toNumber(raw.netuid), name: decodeText(raw.name), symbol: decodeText(raw.symbol), snapshotBlock: toNumber(raw.block), tempo: toNumber(raw.tempo), lastStep: toNumber(raw.lastStep), blocksSinceLastStep: toNumber(raw.blocksSinceLastStep), numUids: count, activeMiners: activeNeurons.length, validators: validators.length, subnetEmission: toNumber(raw.subnetEmission), totalStake: neurons.reduce((sum, neuron) => sum + neuron.totalStake, 0), endpoint, topEmission, neurons,
  }
}

const CACHE_TTL_MS = 20_000
const observationCache = new Map()

export async function observeTestnet(netuid = 1, { forceRefresh = false } = {}) {
  const id = Number(netuid) || 1
  const cached = observationCache.get(id)
  if (!forceRefresh && cached && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
    const ageSeconds = Math.max(0, Math.round((Date.now() - cached.cachedAt) / 1000))
    return { ...cached.observation, freshnessSeconds: ageSeconds, cached: true }
  }
  const endpoint = process.env.BITTENSOR_RPC_URL || DEFAULT_TESTNET
  const observedAt = new Date().toISOString()
  let api
  try {
    api = await ApiPromise.create({ provider: new WsProvider(endpoint, 2, {}, 10000), noInitWarn: true })
    const chain = (await api.rpc.system.chain()).toString()
    const header = await api.rpc.chain.getHeader()
    const snapshotApi = await api.at(header.hash)
    const raw = (await snapshotApi.call.subnetInfoRuntimeApi.getMetagraph(id)).toJSON()
    const metagraph = summarizeMetagraph(raw, endpoint)
    const observation = { network: 'Bittensor testnet', netuid: id, endpoint, adapter: 'Subtensor SubnetInfoRuntimeApi / getMetagraph', status: 'live', blockNumber: toNumber(header.number), blockHash: header.hash.toHex(), chain, observedAt, freshnessSeconds: 0, dataCompleteness: 'typed-metagraph', metagraph }
    observationCache.set(id, { cachedAt: Date.now(), observation })
    return observation
  } catch (error) {
    return { network: 'Bittensor testnet', netuid: id, endpoint, adapter: 'Subtensor SubnetInfoRuntimeApi / getMetagraph', status: 'unavailable', blockNumber: null, blockHash: null, chain: null, observedAt, freshnessSeconds: null, dataCompleteness: 'none', error: error.message }
  } finally {
    if (api) await api.disconnect().catch(() => undefined)
  }
}
