import test from 'node:test'
import assert from 'node:assert/strict'
import {mixSoundscape, createSoundscape, soundscapeKinds} from '../src/audio/soundscape.js'

const origin = {x: 0, z: 0, yaw: 0}
const water = {kind: 'water', x: 0, z: 0}

test('distance falloff is monotonic, smooth and silent at the radius', () => {
  const gains = [0, 8, 16, 24, 32, 40].map(x => mixSoundscape(origin, [{...water, x}]).water.gain)
  assert.equal(gains[0], .12)
  assert.ok(gains.slice(0, 4).every((g, i) => g > gains[i+1]))
  assert.deepEqual(gains.slice(-2), [0, 0])
  assert.equal(mixSoundscape(origin, [water], 50).water.gain, .06)
  assert.equal(mixSoundscape(origin, [water], 1000).water.gain, .12)
})

test('orientation rotates stereo and symmetric sources center the sound', () => {
  const east = {...water, x: 10}, west = {...water, x: -10}
  assert.equal(mixSoundscape(origin, [east]).water.pan, 1)
  assert.equal(mixSoundscape(origin, [west]).water.pan, -1)
  assert.ok(Math.abs(mixSoundscape({...origin, yaw: Math.PI / 2}, [east]).water.pan) < 1e-10)
  assert.equal(mixSoundscape(origin, [east, west]).water.pan, 0)
  assert.equal(mixSoundscape(origin, [water]).water.pan, 0)
})

test('duplicates cannot inflate gain; all four classes have bounded independent layers', () => {
  assert.deepEqual(mixSoundscape(origin, Array(100).fill(water)), mixSoundscape(origin, [water]))
  const mix = mixSoundscape(origin, soundscapeKinds.map(kind => ({kind, x: 0, z: 0})))
  assert.equal(Object.keys(mix).length, 4)
  assert.ok(Object.values(mix).every(v => v.gain > 0))
  assert.ok(Object.values(mix).reduce((n, v) => n + v.gain, 0) < .35)
})

test('invalid inputs, unknown kinds, disabled settings and invalid radii are silent', () => {
  const empty = mixSoundscape(origin, [])
  assert.deepEqual(mixSoundscape(null, [water]), empty)
  assert.deepEqual(mixSoundscape(origin, [water], NaN), empty)
  assert.deepEqual(mixSoundscape(origin, [water], -1), empty)
  assert.deepEqual(mixSoundscape(origin, [null, {kind: '__proto__', x: 0, z: 0}, {...water, x: Infinity}, {...water, radius: 0}, {...water, strength: NaN}]), empty)
  assert.equal(mixSoundscape(origin, [{...water, radius: 8, x: 8}]).water.gain, 0)
  assert.equal(mixSoundscape(origin, [{...water, strength: .5}]).water.gain, .06)
})

class Events {
  listeners = new Map()
  addEventListener(type, cb) { this.listeners.set(type, cb) }
  removeEventListener(type, cb) { if (this.listeners.get(type) === cb) this.listeners.delete(type) }
  fire(type) { this.listeners.get(type)?.() }
}
const param = () => ({value: 0, calls: [], cancelScheduledValues() {}, setTargetAtTime(...args) { this.calls.push(args) }})
function fake(stereo = true) {
  const ctx = new Events(), visibility = new Events(), nodes = [], sources = [], buffers = []
  const node = () => {
    const n = {connections: [], disconnected: false, connect(to) { this.connections.push(to); return to }, disconnect() { this.disconnected = true }}
    nodes.push(n); return n
  }
  Object.assign(ctx, {
    state: 'running', currentTime: 3, sampleRate: 800, destination: {},
    createBuffer(channels, size) { const data = new Float32Array(size); buffers.push(data); return {getChannelData: () => data} },
    createBufferSource() { const n = Object.assign(node(), {starts: 0, stops: 0, start() { this.starts++ }, stop() { this.stops++ }}); sources.push(n); return n },
    createBiquadFilter() { return Object.assign(node(), {frequency: param(), Q: param()}) },
    createGain() { return Object.assign(node(), {gain: param()}) },
    resume() { throw Error('autoplay must remain caller-owned') }
  })
  if (stereo) ctx.createStereoPanner = () => Object.assign(node(), {pan: param()})
  visibility.hidden = false
  return {ctx, visibility, nodes, sources, buffers}
}

test('audio graph is lazy, reuses loops and textures, fades distant layers, and releases on mute', () => {
  const {ctx, visibility, sources, nodes, buffers} = fake()
  const engine = createSoundscape(ctx, {visibility})
  assert.equal(sources.length, 0)
  engine.update(origin, soundscapeKinds.map(kind => ({kind, x: 0, z: 0})))
  assert.equal(sources.length, 4)
  assert.equal(buffers.length, 4)
  assert.ok(buffers.every(b => b.some(n => n !== 0)))
  assert.notDeepEqual(buffers[0], buffers[1])
  engine.update(origin, [water], 25)
  assert.equal(sources.length, 4)
  const gains = nodes.filter(n => n.gain)
  assert.equal(gains[0].gain.calls.at(-1)[0], .03)
  assert.ok(gains.slice(1).every(n => n.gain.calls.at(-1)[0] === 0))
  engine.update(origin, [water], 0)
  assert.ok(sources.every(n => n.stops === 1 && n.disconnected))
  assert.ok(nodes.every(n => n.disconnected))
  engine.update(origin, [water])
  assert.equal(sources.length, 5)
  assert.equal(buffers.length, 4)
  engine.dispose()
})

test('hidden and suspended states stop loops immediately; disposal removes listeners', () => {
  const {ctx, visibility, sources, nodes} = fake(false)
  const engine = createSoundscape(ctx, {visibility})
  engine.update(origin, [water])
  assert.equal(sources.length, 1)
  visibility.hidden = true; visibility.fire('visibilitychange')
  assert.equal(sources[0].stops, 1)
  engine.update(origin, [water]); assert.equal(sources.length, 1)
  visibility.hidden = false; visibility.fire('visibilitychange')
  engine.update(origin, [water]); assert.equal(sources.length, 2)
  ctx.state = 'suspended'; ctx.fire('statechange')
  assert.equal(sources[1].stops, 1)
  engine.update(origin, [water]); assert.equal(sources.length, 2)
  ctx.state = 'running'; engine.update(origin, [water])
  engine.dispose(); engine.dispose()
  assert.equal(sources[2].stops, 1)
  assert.ok(nodes.every(n => n.disconnected))
  assert.equal(visibility.listeners.size, 0)
  assert.equal(ctx.listeners.size, 0)
  engine.update(origin, [water]); assert.equal(sources.length, 3)
})
