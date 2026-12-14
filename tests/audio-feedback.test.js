import test from 'node:test'
import assert from 'node:assert/strict'
import {feedbackEvents,synthesizeFeedback,createFeedback} from '../src/audio/feedback.js'

test('all original cues are short, deterministic, distinct and bounded',()=>{
 const all=feedbackEvents.map(key=>synthesizeFeedback(key,44100))
 assert.equal(all.length,8)
 for(let i=0;i<all.length;i++){
  const pcm=all[i]
  assert.ok(pcm.length>0&&pcm.length<44100*.5)
  assert.equal(pcm[0],0);assert.ok(Math.abs(pcm.at(-1))===0)
  assert.ok(pcm.some(x=>Math.abs(x)>.01))
  assert.ok(pcm.every(x=>Number.isFinite(x)&&Math.abs(x)<=.81))
  assert.deepEqual(pcm,synthesizeFeedback(feedbackEvents[i],44100))
  for(let j=0;j<i;j++)assert.notDeepEqual(pcm,all[j])
 }
 assert.deepEqual(synthesizeFeedback('tap',44100),synthesizeFeedback('menu',44100))
})

test('different standard sample rates preserve cue duration and unsupported inputs are rejected',()=>{
 for(const rate of [8000,22050,44100,48000,96000,192000]){
  const pcm=synthesizeFeedback('discovery',rate)
  assert.ok(Math.abs(pcm.length/rate-.42)<1/rate)
  assert.ok(pcm.every(Number.isFinite))
 }
 for(const rate of [0,NaN,Infinity,-1,400000,44100.5])assert.equal(synthesizeFeedback('step',rate),null)
 for(const type of ['__proto__','constructor','unknown',null,{}])assert.equal(synthesizeFeedback(type,44100),null)
})

class Events{
 listeners=new Map()
 addEventListener(type,fn){this.listeners.set(type,fn)}
 removeEventListener(type,fn){if(this.listeners.get(type)===fn)this.listeners.delete(type)}
 fire(type){this.listeners.get(type)?.()}
}
function fake(){
 const ctx=new Events(),visibility=new Events(),sources=[],buffers=[],buses=[]
 const node=()=>({disconnected:false,connect(to){this.to=to;return to},disconnect(){this.disconnected=true}})
 Object.assign(ctx,{
  state:'running',currentTime:1,sampleRate:8000,destination:{},
  createGain(){const n=Object.assign(node(),{gain:{value:0,targets:[],cancelScheduledValues(){},setTargetAtTime(v){this.targets.push(v)}}});buses.push(n);return n},
  createBuffer(c,n){const data=new Float32Array(n);buffers.push(data);return{getChannelData:()=>data}},
  createBufferSource(){const n=Object.assign(node(),{started:0,stopped:0,start(){this.started++},stop(){this.stopped++}});sources.push(n);return n},
  resume(){throw Error('must remain caller-owned')}
 })
 visibility.hidden=false
 return {ctx,visibility,sources,buffers,buses}
}

test('legacy keys, live volume, lazy caching and cooldown work together',()=>{
 const {ctx,visibility,sources,buffers,buses}=fake()
 let volume=50
 const fx=createFeedback(ctx,{visibility,getVolume:()=>volume})
 assert.equal(buffers.length,0)
 assert.equal(fx.play('tap'),true)
 assert.equal(fx.play('menu'),false)
 assert.equal(buses[0].gain.targets.at(-1),.07)
 ctx.currentTime+=.1
 assert.equal(fx.play('menu'),true)
 assert.equal(buffers.length,1)
 sources[0].onended();assert.equal(sources[0].disconnected,true)
 volume=0;assert.equal(fx.syncVolume(),false)
 assert.equal(sources[1].stopped,1)
 assert.equal(fx.play('reward'),false)
 volume=100;assert.equal(fx.play('reward'),true)
 assert.equal(buffers.length,2)
 fx.dispose()
})

test('six concurrent voices maximum; ending frees a slot; unknown events do not allocate',()=>{
 const {ctx,visibility,sources,buffers}=fake()
 const fx=createFeedback(ctx,{visibility})
 assert.equal(fx.play('__proto__'),false)
 assert.equal(buffers.length,0)
 for(const key of feedbackEvents.slice(0,6))assert.equal(fx.play(key),true)
 assert.equal(fx.play('reward'),false)
 assert.equal(sources.length,6)
 sources[0].onended()
 assert.equal(fx.play('reward'),true)
 assert.equal(sources.length,7)
 fx.dispose()
})

test('suspended/hidden contexts stop voices and do not replay missed cues',()=>{
 const {ctx,visibility,sources,buses}=fake()
 ctx.state='suspended'
 const fx=createFeedback(ctx,{visibility})
 assert.equal(fx.play('discovery'),false)
 ctx.state='running';ctx.fire('statechange')
 assert.equal(sources.length,0)
 assert.equal(fx.play('discovery'),true)
 visibility.hidden=true;visibility.fire('visibilitychange')
 assert.equal(sources[0].stopped,1)
 assert.equal(fx.play('craft'),false)
 visibility.hidden=false;visibility.fire('visibilitychange')
 assert.equal(sources.length,1)
 assert.equal(fx.play('craft'),true)
 ctx.state='suspended';ctx.fire('statechange')
 assert.equal(sources[1].stopped,1)
 fx.dispose();fx.dispose()
 assert.equal(visibility.listeners.size,0);assert.equal(ctx.listeners.size,0)
 assert.ok(buses[0].disconnected)
 assert.equal(fx.play('step'),false)
})

test('controller replacement disposes old graph and preserves caller ownership',()=>{
 const {ctx,visibility,sources,buses}=fake()
 const first=createFeedback(ctx,{visibility})
 first.play('companion')
 const second=createFeedback(ctx,{visibility})
 assert.equal(sources[0].stopped,1);assert.equal(buses[0].disconnected,true)
 assert.equal(first.play('menu'),false);assert.equal(second.play('menu'),true)
 second.dispose()
 assert.equal(visibility.listeners.size,0);assert.equal(ctx.listeners.size,0)
})
