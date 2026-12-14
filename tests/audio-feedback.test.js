import test from 'node:test'
import assert from 'node:assert/strict'
import {createFeedback,feedbackCue,feedbackKinds} from '../src/audio/feedback.js'
class Events extends EventTarget{}
function harness(){
 const ctx=new Events(),visibility=new Events(),nodes=[],oscs=[]
 visibility.hidden=false
 const param=()=>({value:0,cancelScheduledValues(){},setValueAtTime(v){this.value=v},setTargetAtTime(v){this.value=v},exponentialRampToValueAtTime(v){this.value=v}})
 const node=()=>{const n={gain:param(),frequency:param(),connect(dest){return dest},disconnect(){this.closed=true},start(t){this.startTime=t},stop(t){this.stopTime=t}};nodes.push(n);return n}
 Object.assign(ctx,{state:'running',currentTime:0,destination:{},createGain:node,createOscillator(){const n=node();oscs.push(n);return n}})
 return {ctx,visibility,nodes,oscs,fx:createFeedback(ctx,{visibility})}
}
test('distinct bounded original cues and defensive copies',()=>{
 const keys=['tap','step','reward','discovery','craft','companion','unavailable']
 assert.deepEqual(feedbackKinds,keys)
 assert.equal(new Set(keys.map(k=>JSON.stringify(feedbackCue(k)))).size,keys.length)
 for(const k of keys)for(const n of feedbackCue(k)){assert.ok(n.gain>0&&n.gain<=1);assert.ok(n.offset+n.duration<1)}
 feedbackCue('tap')[0].midi=1;assert.equal(feedbackCue('tap')[0].midi,72)
 assert.equal(feedbackCue('__proto__'),null)
})
test('volume, mute, invalid volume and no unknown cue',()=>{
 const {fx,nodes,oscs}=harness()
 assert.equal(fx.play('discovery',50),true)
 assert.equal(nodes[0].gain.value,.08);assert.equal(oscs.length,3)
 fx.setVolume(0);assert.equal(nodes[0].gain.value,0);assert.ok(oscs.every(o=>o.closed))
 assert.equal(fx.play('craft',NaN),false);assert.equal(fx.play('unknown',100),false)
 assert.equal(fx.play('craft',200),true);assert.equal(nodes[0].gain.value,.16)
 fx.dispose()
})
test('rapid repeated events throttled and completed voices released',()=>{
 const {fx,ctx,oscs}=harness()
 assert.equal(fx.play('tap',100),true);assert.equal(fx.play('tap',100),false)
 oscs[0].onended();assert.equal(oscs[0].closed,true)
 ctx.currentTime=.1;assert.equal(fx.play('tap',100),true)
 fx.dispose()
})
test('active voices capped even if audio callbacks stall',()=>{
 const {fx,ctx,oscs}=harness()
 for(let i=0;i<30;i++){ctx.currentTime=i;fx.play('reward',100)}
 assert.equal(oscs.length,24)
 oscs[0].onended();oscs[1].onended();oscs[2].onended()
 ctx.currentTime=31;assert.equal(fx.play('reward',100),true)
 fx.dispose()
})
test('hidden and suspended states cancel scheduled notes without replay',()=>{
 const {fx,ctx,visibility,oscs}=harness()
 fx.play('companion',80);visibility.hidden=true;visibility.dispatchEvent(new Event('visibilitychange'))
 assert.ok(oscs.every(o=>o.closed));assert.equal(fx.play('reward',80),false)
 visibility.hidden=false;ctx.state='suspended';ctx.dispatchEvent(new Event('statechange'))
 assert.equal(fx.play('reward',80),false)
 ctx.state='running';ctx.dispatchEvent(new Event('statechange'));assert.equal(oscs.length,3)
 assert.equal(fx.play('reward',80),true);fx.pause();assert.ok(oscs.every(o=>o.closed))
 fx.dispose();fx.dispose();assert.equal(fx.play('tap',80),false)
})
