// Original offline soundscapes. No audio files, networking or AudioContext ownership.
// WORLD supplies nearby emitters in the same X/Z coordinate space as the listener.
const profiles = Object.freeze({
  water: Object.freeze({ radius: 32, peak: .12, filter: 'lowpass', hz: 1050, q: .7, pulse: 3, depth: .23 }),
  forest: Object.freeze({ radius: 24, peak: .075, filter: 'bandpass', hz: 2400, q: .8, pulse: 7, depth: .55 }),
  wind: Object.freeze({ radius: 48, peak: .085, filter: 'lowpass', hz: 420, q: .7, pulse: 2, depth: .4 }),
  settlement: Object.freeze({ radius: 30, peak: .065, filter: 'bandpass', hz: 680, q: 1.1, pulse: 5, depth: .48 })
})
export const soundscapeKinds = Object.freeze(Object.keys(profiles))
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))
const unit = n => Number.isFinite(n) ? clamp(n, 0, 1) : 0
const validPoint = p => p && Number.isFinite(p.x) && Number.isFinite(p.z)

// Listener yaw is radians clockwise from +Z towards +X; yaw 0 has +X to the right.
// Emitters: {kind, x, z, strength?: 0..1, radius?: metres}. The loudest source
// per kind sets its gain; weighted stereo positions avoid jumps between equal sources.
export function mixSoundscape(listener, emitters, volume = 100) {
  const result = Object.fromEntries(soundscapeKinds.map(kind => [kind, {gain: 0, pan: 0}]))
  if (!validPoint(listener) || !Array.isArray(emitters)) return result
  const master = Number.isFinite(volume) ? unit(volume / 100) : 0
  if (!master) return result
  const yaw = Number.isFinite(listener.yaw) ? listener.yaw : 0
  const rx = Math.cos(yaw), rz = -Math.sin(yaw)
  const sums = Object.fromEntries(soundscapeKinds.map(kind => [kind, {weight: 0, pan: 0, max: 0}]))
  for (const e of emitters) {
    if (!validPoint(e) || typeof e.kind !== 'string' || !Object.hasOwn(profiles, e.kind)) continue
    const p = profiles[e.kind]
    const radius = e.radius === undefined ? p.radius : e.radius
    if (!Number.isFinite(radius) || radius <= 0) continue
    const dx = e.x - listener.x, dz = e.z - listener.z
    const distance = Math.hypot(dx, dz)
    if (distance >= radius) continue
    const t = 1 - distance / radius
    const weight = t * t * (3 - 2 * t) * (e.strength === undefined ? 1 : unit(e.strength))
    if (!weight) continue
    const pan = clamp((dx * rx + dz * rz) / Math.max(distance, 1), -1, 1)
    const sum = sums[e.kind]
    sum.weight += weight
    sum.pan += weight * pan
    sum.max = Math.max(sum.max, weight)
  }
  for (const kind of soundscapeKinds) {
    const sum = sums[kind]
    if (sum.weight) result[kind] = {
      gain: profiles[kind].peak * master * sum.max,
      pan: clamp(sum.pan / sum.weight, -1, 1)
    }
  }
  return result
}

// Four bounded, reusable noise textures with distinct filters and cyclic envelopes.
// Seeded synthesis keeps texture consistent between visits without external assets.
function makeTexture(ctx, kind) {
  const seconds = 4
  const size = Math.max(1, Math.floor(ctx.sampleRate * seconds))
  const buffer = ctx.createBuffer(1, size, ctx.sampleRate)
  const data = buffer.getChannelData(0), p = profiles[kind]
  let seed = 0x9e3779b9 ^ (soundscapeKinds.indexOf(kind) + 1)
  for (let i = 0; i < size; i++) {
    seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5
    const noise = (seed >>> 0) / 2147483648 - 1
    const phase = i / size * Math.PI * 2
    const envelope = 1 - p.depth * (.5 + .5 * Math.cos(phase * p.pulse))
    data[i] = noise * envelope
  }
  return buffer
}

// Call update with nearby active-world emitters (not the whole atlas), preferably
// at 5–10 Hz. Volume uses the existing 0–100 ambience setting. The owner calls
// dispose on world teardown; resume remains the existing user-gesture flow.
// When hidden/suspended, loops stop immediately; the next valid update restarts them.
export function createSoundscape(ctx, {destination = ctx.destination, visibility = globalThis.document} = {}) {
  const textures = new Map(), layers = new Map()
  let disposed = false
  const disconnect = node => { if (node) try { node.disconnect() } catch {} }
  const silence = () => {
    for (const layer of layers.values()) {
      try { layer.source.stop() } catch {}
      disconnect(layer.source); disconnect(layer.filter); disconnect(layer.pan); disconnect(layer.gain)
    }
    layers.clear()
  }
  const onState = () => { if (visibility?.hidden || ctx.state !== 'running') silence() }
  visibility?.addEventListener('visibilitychange', onState)
  ctx.addEventListener?.('statechange', onState)
  const canPlay = () => !disposed && !visibility?.hidden && ctx.state === 'running'
  function getLayer(kind) {
    if (layers.has(kind)) return layers.get(kind)
    if (!textures.has(kind)) textures.set(kind, makeTexture(ctx, kind))
    const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain()
    const pan = typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null
    source.buffer = textures.get(kind)
    source.loop = true
    filter.type = profiles[kind].filter
    filter.frequency.value = Math.min(profiles[kind].hz, ctx.sampleRate * .45)
    filter.Q.value = profiles[kind].q
    gain.gain.value = 0
    source.connect(filter)
    filter.connect(gain)
    if (pan) { gain.connect(pan); pan.connect(destination) } else gain.connect(destination)
    try { source.start() } catch (error) {
      disconnect(source); disconnect(filter); disconnect(gain); disconnect(pan)
      throw error
    }
    const layer = {source, filter, gain, pan}
    layers.set(kind, layer)
    return layer
  }
  function target(param, value, now) {
    param.cancelScheduledValues(now)
    param.setTargetAtTime(value, now, .15)
  }
  return Object.freeze({
    update(listener, emitters, volume = 100) {
      if (!canPlay() || !Number.isFinite(volume) || volume <= 0) { silence(); return }
      const mix = mixSoundscape(listener, emitters, volume), now = ctx.currentTime
      for (const kind of soundscapeKinds) {
        const {gain, pan} = mix[kind]
        if (!gain && !layers.has(kind)) continue
        const layer = getLayer(kind)
        target(layer.gain.gain, gain, now)
        if (layer.pan) target(layer.pan.pan, pan, now)
      }
    },
    pause: silence,
    dispose() {
      if (disposed) return
      disposed = true
      silence(); textures.clear()
      visibility?.removeEventListener('visibilitychange', onState)
      ctx.removeEventListener?.('statechange', onState)
    }
  })
}
