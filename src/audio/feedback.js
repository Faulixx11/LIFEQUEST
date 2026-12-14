// Original, short offline game cues. No context creation, resume, rewards or state mutation.
// Existing callers can retain tap/step/reward. Specific semantic events should be
// emitted only after the relevant virtual action succeeds.
const cues = Object.freeze({
  menu: {duration:.105, cooldown:.065, tones:[[0,.09,520,460,.55]], noise:[.045,850,.14]},
  step: {duration:.095, cooldown:.095, tones:[], noise:[.095,280,.75]},
  discovery: {duration:.42, cooldown:.16, tones:[[0,.19,523,523,.38],[.09,.21,659,659,.28],[.19,.23,784,784,.25]]},
  gather: {duration:.19, cooldown:.10, tones:[[0,.13,880,640,.4],[.045,.14,1175,980,.19]], noise:[.045,1800,.13]},
  craft: {duration:.31, cooldown:.17, tones:[[0,.10,330,260,.32],[.09,.12,440,440,.30],[.17,.14,554,554,.26]], noise:[.065,1300,.3]},
  companion: {duration:.38, cooldown:.19, tones:[[0,.19,392,440,.34],[.12,.25,587,523,.31]]},
  reward: {duration:.29, cooldown:.18, tones:[[0,.17,440,440,.29],[.105,.18,587,587,.26]]},
  error: {duration:.17, cooldown:.18, tones:[[0,.15,260,190,.34]]}
})
export const feedbackEvents = Object.freeze(Object.keys(cues))
const own = (o,k) => typeof k === 'string' && Object.hasOwn(o,k)
const canonical = type => type === 'tap' ? 'menu' : own(cues,type) ? type : null
const unit = value => Number.isFinite(value) ? Math.min(1,Math.max(0,value)) : 0
const tau = Math.PI * 2

// Each cue has a bounded amplitude, attack/release envelope and deterministic
// filtered noise. Pure synthesis can be verified without a browser or speakers.
export function synthesizeFeedback(type, sampleRate) {
  const key = canonical(type)
  if (!key || !Number.isInteger(sampleRate) || sampleRate < 8000 || sampleRate > 192000) return null
  const spec = cues[key], frames = Math.ceil(spec.duration * sampleRate)
  const pcm = new Float32Array(frames)
  for (const [start,length,from,to,amplitude] of spec.tones) {
    const first = Math.round(start * sampleRate), count = Math.ceil(length * sampleRate)
    let phase = 0
    for (let i=0;i<count && first+i<frames;i++) {
      const t = i/sampleRate, p = t/length
      phase += tau * (from + (to-from)*p)/sampleRate
      const envelope = Math.min(1,t/.008) * Math.max(0,1-p)**2
      pcm[first+i] += amplitude * envelope * (.84*Math.sin(phase)+.16*Math.sin(phase*2))
    }
  }
  if (spec.noise) {
    const [length,cutoff,amplitude] = spec.noise
    let seed = 0x85ebca6b ^ (feedbackEvents.indexOf(key)+1), filtered = 0
    const a = 1-Math.exp(-tau*cutoff/sampleRate)
    for (let i=0;i<Math.min(frames,Math.ceil(length*sampleRate));i++) {
      seed ^= seed<<13;seed ^= seed>>>17;seed ^= seed<<5
      filtered += a*((seed>>>0)/2147483648-1-filtered)
      const t=i/sampleRate
      pcm[i] += filtered * amplitude * Math.min(1,t/.003) * Math.max(0,1-t/length)**2
    }
  }
  // Fade both boundaries, including truncation after rounding at any sample rate.
  const fade = Math.max(1,Math.ceil(.004*sampleRate))
  for(let i=0;i<frames;i++) {
    pcm[i] *= Math.min(1,i/fade,(frames-1-i)/fade)
    pcm[i] = Math.max(-.8,Math.min(.8,pcm[i]))
  }
  return pcm
}

const instances = new WeakMap()

// One bounded controller per caller-owned context. All cues are cached lazily.
// getVolume reads the current 0–100 s.volume setting, independent of music/ambience.
// syncVolume() should also be called when settings change, so mute stops old cues.
export function createFeedback(ctx,{getVolume=()=>100,destination=ctx.destination,visibility=globalThis.document}={}) {
  instances.get(ctx)?.dispose()
  const buffers = new Map(), voices = new Set(), last = new Map()
  const bus = ctx.createGain()
  bus.gain.value = 0
  bus.connect(destination)
  let disposed = false
  const detach = n => {try{n.disconnect()}catch{}}
  function release(voice,stop) {
    if(!voices.delete(voice))return
    voice.onended = null
    if(stop)try{voice.stop()}catch{}
    detach(voice)
  }
  function silence() {
    for(const voice of voices)release(voice,true)
    last.clear()
  }
  function level() {
    return unit(getVolume()/100)
  }
  function syncVolume() {
    if(disposed)return false
    const allowed = !visibility?.hidden && ctx.state==='running'
    const volume = allowed ? level() : 0
    // At most six voices with individually bounded PCM; leave headroom for score.
    bus.gain.cancelScheduledValues(ctx.currentTime)
    bus.gain.setTargetAtTime(volume*.14,ctx.currentTime,.012)
    if(!volume)silence()
    return volume>0
  }
  const stateChanged = () => syncVolume()
  visibility?.addEventListener('visibilitychange',stateChanged)
  ctx.addEventListener?.('statechange',stateChanged)
  const controller = Object.freeze({
    play(type='tap') {
      const key = canonical(type)
      if(!key || !syncVolume())return false
      const now = ctx.currentTime
      if(now-(last.get(key)??-Infinity)<cues[key].cooldown || voices.size>=6)return false
      if(!buffers.has(key)){
        const pcm=synthesizeFeedback(key,ctx.sampleRate)
        if(!pcm)return false
        const buffer=ctx.createBuffer(1,pcm.length,ctx.sampleRate)
        buffer.getChannelData(0).set(pcm)
        buffers.set(key,buffer)
      }
      const source=ctx.createBufferSource()
      source.buffer=buffers.get(key)
      source.connect(bus)
      voices.add(source)
      source.onended=()=>release(source,false)
      try{source.start()}catch{release(source,false);return false}
      last.set(key,now)
      return true
    },
    syncVolume,
    pause: silence,
    dispose(){
      if(disposed)return
      disposed=true
      silence();buffers.clear();detach(bus)
      visibility?.removeEventListener('visibilitychange',stateChanged)
      ctx.removeEventListener?.('statechange',stateChanged)
      if(instances.get(ctx)===controller)instances.delete(ctx)
    }
  })
  instances.set(ctx,controller)
  return controller
}
