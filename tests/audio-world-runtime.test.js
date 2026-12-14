import test from 'node:test'
import assert from 'node:assert/strict'
import {createAudioRuntime} from '../src/audio/runtime.js'
import {createWorldAudioBridge} from '../src/audio/world-emitters.js'
import {landscape,generateChunk,biomeAt} from '../src/wilds.js'
import {chapterHubs} from '../src/world-hubs.js'

// Uses the actual score, feedback, soundscape, bridge and atlas algorithms.
// Web Audio nodes and the clock are simulated; this is not a listening test.
function harness(initial='running'){
 const ctx=new EventTarget(),visibility=new EventTarget()
 visibility.hidden=false
 const nodes=[],sources=[],oscillators=[],timers=new Map()
 const param=()=>({value:0,cancelScheduledValues(){},setTargetAtTime(v){this.value=v},setValueAtTime(v){this.value=v},linearRampToValueAtTime(v){this.value=v},exponentialRampToValueAtTime(v){this.value=v}})
 const node=(kind)=>{const n={kind,gain:param(),frequency:param(),Q:param(),pan:param(),outputs:[],connect(next){this.outputs.push(next);return next},disconnect(){this.outputs=[];this.disconnected=true},start(){this.started=true},stop(){this.stopped=true}};nodes.push(n);return n}
 Object.assign(ctx,{state:initial,currentTime:0,sampleRate:8000,destination:{},
  createGain:()=>node('gain'),createBiquadFilter:()=>node('filter'),createStereoPanner:()=>node('pan'),
  createOscillator(){const n=node('osc');oscillators.push(n);return n},
  createBufferSource(){const n=node('source');sources.push(n);return n},
  createBuffer(_,frames){const pcm=new Float32Array(frames);return {getChannelData:()=>pcm}},
  async resume(){this.state='running';this.dispatchEvent(new Event('statechange'))}
 })
 let id=0
 const clock={setInterval(fn){timers.set(++id,fn);return id},clearInterval(i){timers.delete(i)}}
 const state={zone:'green',music:65,ambience:60,volume:40,time:'Tag',weather:'Sonne'}
 const runtime=createAudioRuntime(ctx,state,{visibility,clock,random:()=>.4})
 const bridge=createWorldAudioBridge(runtime)
 const seed=86603,height=landscape({height:(x,z)=>Math.abs(z+5)<1?-.8:2},seed)
 const map={height,sites:[],stream(){}}
 const activeLoops=()=>sources.filter(n=>n.loop&&!n.disconnected)
 const frame=(elapsed,player={x:0,z:0},m=map)=>{
  ctx.currentTime=elapsed
  return bridge.frame({map:m,zone:state.zone,player,seed,biomeAt,elapsed,weather:state.weather,ambience:state.ambience})
 }
 const musicTick=()=>{for(const f of [...timers.values()])f()}
 return {ctx,visibility,nodes,sources,oscillators,timers,state,runtime,bridge,map,activeLoops,frame,musicTick}
}
test('real world adapter and audio runtime jointly handle gesture, travel, visibility, settings and teardown',async()=>{
 const h=harness('suspended')
 assert.equal(h.frame(0),false)
 assert.equal(h.activeLoops().length,0)
 assert.equal(h.runtime.play('discovery'),false)
 assert.equal(await h.runtime.unlockFromGesture(),true)
 assert.equal(h.activeLoops().length,1)
 assert.equal(h.frame(.2),true)
 assert.equal(h.activeLoops().length,5,'score wind plus four environmental layers')
 assert.equal(h.runtime.play('gather'),true)
 const sourceCount=h.sources.length
 for(let n=13;n<120;n++)h.frame(n/60,{x:.1*Math.sin(n/60),z:0})
 assert.equal(h.sources.length,sourceCount,'no allocation per frame in a stable scene')
 h.visibility.hidden=true;h.visibility.dispatchEvent(new Event('visibilitychange'))
 assert.equal(h.activeLoops().length,0)
 assert.equal(h.timers.size,0)
 assert.equal(h.runtime.play('craft'),false)
 h.visibility.hidden=false;h.visibility.dispatchEvent(new Event('visibilitychange'))
 assert.equal(h.frame(2.2),true)
 assert.equal(h.activeLoops().length,5)
 h.state.ambience=0;h.runtime.syncSettings();h.frame(2.4);h.musicTick()
 assert.equal(h.activeLoops().length,0)
 assert.equal(h.runtime.play('companion'),true,'SFX is independent of ambience')
 h.state.ambience=60
 h.state.zone='temple'
 h.frame(2.6,{x:0,z:0},{height:()=>0})
 h.musicTick()
 assert.equal(h.activeLoops().length,1,'no outdoor emitters in dungeon')
 h.bridge.pause();h.runtime.dispose()
 assert.equal(h.timers.size,0)
 assert.equal(h.activeLoops().length,0)
 assert.ok(h.nodes.every(n=>n.disconnected))
})

test('Eldoria hub chooses its own score in seamless atlas and switches back on leaving',()=>{
 const h=harness()
 const hub=chapterHubs.find(x=>x.id==='eldoria')
 h.map.sites=generateChunk(Math.round(hub.x/32),Math.round(hub.z/32),86603).sites
 const midi=n=>440*2**((n-69)/12)
 h.frame(.1,hub)
 h.ctx.currentTime=.82;h.musicTick()
 assert.equal(h.oscillators.at(-2).frequency.value,midi(60),'Eldoria theme first note')
 // Force a real non-hub location in the underlying ruins region.
 const p={x:hub.x+40,z:hub.z}
 assert.equal(biomeAt(p.x,p.z,86603).id,'ruins')
 h.frame(1,p)
 h.ctx.currentTime=1.64;h.musicTick()
 assert.equal(h.oscillators.at(-2).frequency.value,midi(55),'Eternal Ruins theme first note')
 assert.equal(h.state.zone,'green','audio never changes progression zone')
 h.bridge.pause();h.runtime.dispose()
 assert.ok(h.nodes.every(n=>n.disconnected))
})
