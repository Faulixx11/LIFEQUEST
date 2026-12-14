// Original synthesized, short feedback cues; no recordings or network resources.
const cues=Object.freeze({
 tap:[[0,72,.075,.22,'sine']],
 step:[[0,45,.085,.12,'triangle']],
 reward:[[0,72,.18,.35,'sine'],[.09,76,.18,.3,'sine'],[.18,79,.32,.28,'triangle']],
 discovery:[[0,67,.23,.3,'sine'],[.12,74,.28,.3,'sine'],[.24,81,.38,.24,'sine']],
 craft:[[0,55,.09,.26,'triangle'],[.095,55,.09,.26,'triangle'],[.2,67,.26,.3,'sine']],
 companion:[[0,76,.16,.28,'sine'],[.11,79,.16,.25,'sine'],[.24,74,.28,.25,'sine']],
 unavailable:[[0,62,.13,.2,'sine'],[.12,57,.2,.2,'sine']]
})
export const feedbackKinds=Object.freeze(Object.keys(cues))
const level=v=>Number.isFinite(v)?Math.max(0,Math.min(1,v/100)):0
export function feedbackCue(kind){
 return Object.hasOwn(cues,kind)?cues[kind].map(([offset,midi,duration,gain,wave])=>({offset,midi,duration,gain,wave})):null
}
// Caller owns AudioContext, gesture/resume and persisted s.volume.
// One instance per context. No queues during suspend or background.
export function createFeedback(ctx,{visibility=globalThis.document}={}){
 const bus=ctx.createGain(),voices=new Set(),last=new Map()
 bus.gain.value=0;bus.connect(ctx.destination)
 let disposed=false
 const disconnect=n=>{try{n.disconnect()}catch{}}
 function remove(v,stop=false){
  if(!voices.delete(v))return
  v.osc.onended=null
  if(stop)try{v.osc.stop(ctx.currentTime)}catch{}
  disconnect(v.osc);disconnect(v.env)
 }
 function silence(){
  bus.gain.cancelScheduledValues(ctx.currentTime)
  bus.gain.setValueAtTime(0,ctx.currentTime)
  for(const v of voices)remove(v,true)
  last.clear()
 }
 function onState(){if(visibility?.hidden||ctx.state!=='running')silence()}
 visibility?.addEventListener('visibilitychange',onState)
 ctx.addEventListener?.('statechange',onState)
 return {
  setVolume(volume){
   if(disposed)return
   if(!level(volume)){silence();return}
   bus.gain.cancelScheduledValues(ctx.currentTime)
   bus.gain.setTargetAtTime(level(volume)*.16,ctx.currentTime,.015)
  },
  play(kind,volume){
   if(disposed||visibility?.hidden||ctx.state!=='running')return false
   if(!level(volume)){silence();return false}
   const notes=feedbackCue(kind)
   if(!notes)return false
   const now=ctx.currentTime
   // Prevent repeated menu/footstep events from stacking indefinitely.
   const interval=kind==='step'?.12:kind==='tap'?.065:.3
   if(now-(last.get(kind)??-Infinity)<interval||voices.size+notes.length>24)return false
   last.set(kind,now);this.setVolume(volume)
   for(const n of notes){
    const t=now+n.offset,osc=ctx.createOscillator(),env=ctx.createGain()
    osc.type=n.wave;osc.frequency.value=440*2**((n.midi-69)/12)
    env.gain.setValueAtTime(.00001,t)
    env.gain.exponentialRampToValueAtTime(n.gain,t+.012)
    env.gain.exponentialRampToValueAtTime(.00001,t+n.duration)
    osc.connect(env).connect(bus)
    const v={osc,env};voices.add(v);osc.onended=()=>remove(v)
    osc.start(t);osc.stop(t+n.duration+.02)
   }
   return true
  },
  pause(){if(!disposed)silence()},
  dispose(){
   if(disposed)return
   silence();disposed=true;disconnect(bus)
   visibility?.removeEventListener('visibilitychange',onState)
   ctx.removeEventListener?.('statechange',onState)
  }
 }
}
