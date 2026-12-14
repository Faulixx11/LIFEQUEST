import test from 'node:test'
import assert from 'node:assert/strict'
import {score,scoreTheme,scoreMood} from '../src/score.js'

class Events {
 listeners=new Map()
 addEventListener(name,fn){if(!this.listeners.has(name))this.listeners.set(name,new Set());this.listeners.get(name).add(fn)}
 removeEventListener(name,fn){this.listeners.get(name)?.delete(fn)}
 emit(name){for(const fn of this.listeners.get(name)||[])fn()}
}
class Param {
 value=0
 cancelScheduledValues(){}
 setTargetAtTime(value){this.value=value}
 setValueAtTime(value){this.value=value}
 linearRampToValueAtTime(value){this.value=value}
 exponentialRampToValueAtTime(value){this.value=value}
}
class AudioNode {
 gain=new Param()
 frequency=new Param()
 outputs=[]
 disconnected=false
 started=false
 stops=[]
 connect(node){this.outputs.push(node);return node}
 disconnect(){this.disconnected=true;this.outputs=[]}
 start(){this.started=true}
 stop(when){this.stops.push(when)}
}
function harness(state={zone:'green',music:50,ambience:40},initial='running'){
 const ctx=new Events(),visibility=new Events()
 visibility.hidden=false
 Object.assign(ctx,{state:initial,currentTime:0,sampleRate:8,destination:new AudioNode(),gains:[],oscillators:[],sources:[]})
 ctx.createGain=()=>{const n=new AudioNode();ctx.gains.push(n);return n}
 ctx.createOscillator=()=>{const n=new AudioNode();ctx.oscillators.push(n);return n}
 ctx.createBufferSource=()=>{const n=new AudioNode();ctx.sources.push(n);return n}
 ctx.createBiquadFilter=()=>new AudioNode()
 ctx.createBuffer=(_,length)=>({getChannelData:()=>new Float32Array(length)})
 const timers=new Map();let id=0
 const clock={setInterval(fn){timers.set(++id,fn);return id},clearInterval(i){timers.delete(i)}}
 const tick=()=>{ctx.currentTime+=.82;for(const fn of [...timers.values()])fn()}
 const options={visibility,clock,random:()=>.5}
 return {ctx,visibility,state,timers,tick,options}
}
test('regional score uses known biome or zone, never inherited object properties',()=>{
 assert.equal(scoreTheme({zone:'green',wilds:{currentName:'Crystal Valley'}}),'Crystal Valley')
 assert.equal(scoreTheme({zone:'coast',wilds:{currentName:'Crystal Valley'}}),'coast')
 assert.equal(scoreTheme({zone:'eldoria'}),'eldoria')
 assert.equal(scoreTheme({zone:'constructor'}),'green')
 assert.equal(scoreTheme({zone:'green',wilds:{currentName:'__proto__'}}),'green')
})
test('suspended context waits for caller resume and has one scheduler',()=>{
 const h=harness(undefined,'suspended')
 const a=score(h.ctx,h.state,h.options)
 assert.equal(h.timers.size,0);assert.equal(h.ctx.oscillators.length,0);assert.equal(h.ctx.sources.length,0)
 h.ctx.state='running';h.ctx.emit('statechange')
 assert.equal(h.timers.size,1);assert.equal(h.ctx.oscillators.length,2)
 h.ctx.emit('statechange')
 assert.equal(h.ctx.oscillators.length,2)
 assert.equal(score(h.ctx,h.state,h.options),a);assert.equal(h.timers.size,1)
 a.dispose()
})
test('independent volume buses, mute, invalid values and ambience restart',()=>{
 const h=harness()
 const a=score(h.ctx,h.state,h.options)
 assert.equal(h.ctx.gains[0].gain.value,.5)
 assert.equal(h.ctx.gains[1].gain.value,.06)
 h.state.music=0;h.state.ambience=NaN
 const count=h.ctx.oscillators.length
 h.tick()
 assert.equal(h.ctx.gains[0].gain.value,0);assert.equal(h.ctx.gains[1].gain.value,0)
 assert.equal(h.ctx.oscillators.length,count)
 assert.equal(h.ctx.sources[0].disconnected,true)
 h.state.music=130;h.state.ambience=100;h.tick()
 assert.equal(h.ctx.gains[0].gain.value,1);assert.equal(h.ctx.gains[1].gain.value,.15)
 assert.equal(h.ctx.sources.length,2)
 a.dispose()
})
test('scene transition starts new motif and allows previous voices to decay',()=>{
 const h=harness()
 const a=score(h.ctx,h.state,h.options)
 const first=h.ctx.oscillators[0]
 assert.equal(first.frequency.value,440*2**((62-69)/12))
 h.state.zone='coast';h.tick()
 assert.equal(h.ctx.oscillators[2].frequency.value,440*2**((65-69)/12))
 assert.equal(first.stops.length,1)
 a.dispose()
})
test('hidden tab stops scheduling and releases sound; visible tab restarts once',()=>{
 const h=harness()
 const a=score(h.ctx,h.state,h.options)
 h.visibility.hidden=true;h.visibility.emit('visibilitychange')
 assert.equal(h.timers.size,0);assert.equal(h.ctx.sources[0].disconnected,true)
 assert.equal(h.ctx.gains[0].gain.value,0);assert.equal(h.ctx.gains[1].gain.value,0)
 const count=h.ctx.oscillators.length
 h.tick();assert.equal(h.ctx.oscillators.length,count)
 h.visibility.hidden=false;h.visibility.emit('visibilitychange');h.visibility.emit('visibilitychange')
 assert.equal(h.timers.size,1);assert.equal(h.ctx.sources.length,2)
 a.dispose()
})
test('dispose disconnects voices and buses, removes listeners and permits restart',()=>{
 const h=harness()
 const a=score(h.ctx,h.state,h.options)
 h.ctx.oscillators[0].onended()
 assert.equal(h.ctx.oscillators[0].disconnected,true)
 a.dispose();a.dispose()
 assert.equal(h.timers.size,0)
 assert.equal(h.visibility.listeners.get('visibilitychange').size,0)
 assert.equal(h.ctx.listeners.get('statechange').size,0)
 assert.ok(h.ctx.gains.every(g=>g.disconnected))
 assert.ok(h.ctx.oscillators.every(o=>o.disconnected))
 assert.notEqual(score(h.ctx,h.state,h.options),a)
 score(h.ctx,h.state,h.options).dispose()
})

test('all atlas biome IDs and display names select distinct regional motifs',()=>{
 const pairs=[['green','Greenhaven'],['emerald','Emerald Highlands'],['crystal','Crystal Valley'],['frost','Frostlands'],['shadow','Shadowwood'],['moon','Moonlight Forest'],['sun','Sunreach'],['plains','Golden Plains'],['ruins','Eternal Ruins'],['dragon','Dragon Isles'],['astral','Astral Realm'],['coast','Silver Coast'],['peak','Stormpeak'],['redwood','Copperwood'],['marsh','Mistfen'],['dunes','Amber Dunes'],['basalt','Obsidian Reach'],['lavender','Violet Heath'],['karst','Ivory Karst'],['autumn','Ember Grove'],['glacier','Glass Glacier'],['blossom','Petalvale'],['steppe','Windsteppe']]
 const h=harness(),a=score(h.ctx,h.state,h.options)
 const names=new Set()
 for(const [id,name] of pairs){
  const key=scoreTheme(h.state,id)
  assert.equal(scoreTheme(h.state,name),key)
  names.add(key)
 }
 assert.equal(names.size,23)
 a.dispose()
})
test('automatic mood follows game time and weather; explicit mood wins',()=>{
 assert.equal(scoreMood({time:'Auto'},null,22),'quiet')
 assert.equal(scoreMood({time:'Auto'},null,12),'travel')
 assert.equal(scoreMood({time:'Tag',weather:'Regen'}),'shelter')
 assert.equal(scoreMood({time:'Nacht',weather:'Schnee'}),'quiet')
 assert.equal(scoreMood({time:'Nacht'},'wonder'),'wonder')
 assert.equal(scoreMood({time:'Tag'},'constructor'),'travel')
})
test('scene contract selects real atlas ID and balances spatial wind without save changes',()=>{
 const h=harness()
 const a=score(h.ctx,h.state,h.options)
 const before=JSON.stringify(h.state)
 a.setScene({region:'glacier',mood:'wonder',spatialAmbience:true});h.tick()
 assert.equal(h.ctx.oscillators[2].frequency.value,440*2**((69-69)/12))
 assert.equal(h.ctx.oscillators[2].type,'triangle')
 assert.ok(Math.abs(h.ctx.gains[1].gain.value-.016)<1e-10)
 assert.equal(JSON.stringify(h.state),before)
 h.state.zone='temple';h.tick()
 assert.equal(h.ctx.oscillators[4].frequency.value,440*2**((57-69)/12))
 assert.equal(h.ctx.gains[1].gain.value,.06)
 a.dispose()
})
test('night mood changes the audible register, and leaves room for silence',()=>{
 const h=harness({zone:'green',music:50,ambience:40,time:'Nacht'})
 const a=score(h.ctx,h.state,h.options)
 assert.equal(h.ctx.oscillators[0].frequency.value,440*2**((50-69)/12))
 const count=h.ctx.oscillators.length;h.tick()
 assert.equal(h.ctx.oscillators.length,count)
 a.dispose()
})
