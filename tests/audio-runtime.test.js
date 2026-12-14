import test from 'node:test'
import assert from 'node:assert/strict'
import {createAudioRuntime} from '../src/audio/runtime.js'
function harness(initial='running'){
 const ctx=new EventTarget(),visibility=new EventTarget()
 visibility.hidden=false
 const nodes=[],sources=[],oscillators=[],timers=new Map()
 const param=()=>({value:0,cancelScheduledValues(){},setTargetAtTime(v){this.value=v},setValueAtTime(v){this.value=v},linearRampToValueAtTime(v){this.value=v},exponentialRampToValueAtTime(v){this.value=v}})
 const node=(kind)=>{const n={kind,gain:param(),frequency:param(),Q:param(),pan:param(),outputs:[],connect(next){this.outputs.push(next);return next},disconnect(){this.outputs=[];this.disconnected=true},start(){this.started=true},stop(){this.stopped=true}};nodes.push(n);return n}
 Object.assign(ctx,{state:initial,currentTime:0,sampleRate:8000,destination:{},resumeCalls:0,
  createGain:()=>node('gain'),createBiquadFilter:()=>node('filter'),createStereoPanner:()=>node('pan'),
  createOscillator(){const n=node('osc');oscillators.push(n);return n},
  createBufferSource(){const n=node('source');sources.push(n);return n},
  createBuffer(_,frames){const pcm=new Float32Array(frames);return {getChannelData:()=>pcm}},
  async resume(){this.resumeCalls++;this.state='running';this.dispatchEvent(new Event('statechange'))}
 })
 let id=0
 const clock={setInterval(fn){timers.set(++id,fn);return id},clearInterval(i){timers.delete(i)}}
 const state={zone:'green',music:65,ambience:60,volume:40,time:'Tag'}
 const options={visibility,clock,random:()=>.4}
 const runtime=createAudioRuntime(ctx,state,options)
 const emitters=[{kind:'water',x:3,z:0},{kind:'forest',x:-3,z:0}]
 const listener={x:0,z:0,yaw:0}
 const tick=()=>{ctx.currentTime+=.82;for(const f of [...timers.values()])f()}
 return {ctx,visibility,nodes,sources,oscillators,timers,state,options,runtime,emitters,listener,tick}
}
test('three modules use one context; settings and active nodes remain separate',()=>{
 const h=harness(),a=h.runtime
 assert.equal(createAudioRuntime(h.ctx,h.state,h.options),a)
 assert.equal(h.timers.size,1)
 a.setScene({region:'glacier',mood:'wonder'})
 assert.equal(a.updateWorld(h.listener,h.emitters),true)
 assert.equal(a.updateWorld(h.listener,h.emitters),false)
 assert.equal(a.play('discovery'),true)
 assert.equal(h.sources.length,4) // wind, water, forest, cue
 h.tick()
 assert.equal(h.oscillators[2].frequency.value,440)
 h.state.volume=0;a.syncSettings()
 assert.equal(h.sources[3].disconnected,true)
 assert.equal(a.play('craft'),false)
 assert.equal(h.sources[1].disconnected,undefined)
 h.state.ambience=0;a.syncSettings();h.tick()
 assert.ok(h.sources.every(n=>n.disconnected))
 assert.equal(h.timers.size,1)
 a.dispose();assert.equal(h.timers.size,0)
 assert.ok(h.nodes.every(n=>n.disconnected))
})
test('suspended start does not queue feedback; rejected gesture is harmless',async()=>{
 const h=harness('suspended'),a=h.runtime
 assert.equal(h.sources.length,0);assert.equal(h.oscillators.length,0)
 assert.equal(a.play('reward'),false)
 assert.equal(a.updateWorld(h.listener,h.emitters),false)
 const resume=h.ctx.resume
 h.ctx.resume=async()=>{throw Error('blocked')}
 assert.equal(await a.unlockFromGesture(),false)
 h.ctx.resume=resume
 assert.equal(await a.unlockFromGesture(),true)
 assert.equal(h.ctx.resumeCalls,1)
 assert.equal(h.sources.length,1) // wind only; no replay
 assert.equal(a.play('gather'),true)
 a.dispose()
})
test('hide/show and scene transition release spatial loops and feedback',()=>{
 const h=harness(),a=h.runtime
 a.updateWorld(h.listener,h.emitters);a.play('companion')
 h.visibility.hidden=true;h.visibility.dispatchEvent(new Event('visibilitychange'))
 assert.equal(h.timers.size,0);assert.ok(h.sources.every(n=>n.disconnected))
 assert.equal(a.play('tap'),false)
 h.visibility.hidden=false;h.visibility.dispatchEvent(new Event('visibilitychange'))
 assert.equal(h.timers.size,1)
 h.ctx.currentTime+=.2;assert.equal(a.updateWorld(h.listener,h.emitters),true)
 const loops=h.sources.slice(-2)
 h.state.zone='temple';a.setScene()
 assert.ok(loops.every(n=>n.disconnected))
 assert.equal(a.updateWorld(null,[]),false)
 a.dispose();assert.equal(a.play('tap'),false)
 assert.ok(h.nodes.every(n=>n.disconnected))
})
