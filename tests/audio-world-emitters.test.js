import test from 'node:test'
import assert from 'node:assert/strict'
import {createWorldEmitterResolver,fieldAudioListener} from '../src/audio/world-emitters.js'
import {chapterHubs} from '../src/world-hubs.js'
import {landscape,generateChunk,biomeAt} from '../src/wilds.js'
import {waterLevel} from '../src/world-atlas.js'

const forest=()=>({shape:'oak',relief:8})
const plains=()=>({shape:'heath',relief:4})
const atlas=(height=()=>4)=>({height,stream(){},sites:[]})
const player=(x,z)=>({x,z})
const kinds=(points,kind)=>points.filter(p=>p.kind===kind)

test('field camera right convention and invalid coordinates are preserved',()=>{
 assert.deepEqual(fieldAudioListener({x:4,y:9,z:7},Math.PI/2),{x:4,z:7,yaw:Math.PI/2})
 assert.deepEqual(fieldAudioListener({x:0,z:0},NaN),{x:0,z:0,yaw:0})
 assert.equal(fieldAudioListener({x:Infinity,z:0}),null)
})

test('real terrain height, not resource labels, determines water and dry areas',()=>{
 const resolver=createWorldEmitterResolver()
 const map=atlas((x,z)=>Math.abs(z+5)<1?-.8:4)
 const input={map,zone:'green',listener:player(0,0),biomeAt:forest}
 let out=resolver.resolve(input)
 assert.ok(kinds(out,'water').some(p=>p.z===-5))
 assert.ok(kinds(out,'forest').length>0)
 assert.ok(kinds(out,'settlement').length>0)
 map.sites=[{x:0,z:0,id:'atlas:v1:0,0:resource:1',loot:'water'}]
 out=resolver.resolve({...input,map:atlas(()=>4),listener:player(112,0)})
 assert.equal(kinds(out,'water').length,0)
 const sea=atlas((x,z)=>z>=80?.8:5)
 out=resolver.resolve({...input,map:sea,listener:player(100,72)})
 assert.ok(kinds(out,'water').length>0)
 assert.ok(kinds(out,'water').every(p=>p.z>=80))
})

test('authored hub structures use world coordinates; legacy scenes use local coordinates',()=>{
 const resolver=createWorldEmitterResolver(),map=atlas()
 for(const hub of chapterHubs){
  const out=resolver.resolve({map,zone:'green',listener:hub,biomeAt:plains})
  const houses=kinds(out,'settlement')
  assert.ok(houses.length>0)
  assert.ok(houses.every(p=>Math.hypot(p.x-hub.x,p.z-hub.z)<30))
 }
 const out=resolver.resolve({map:{height:()=>2},zone:'eldoria',listener:player(0,0)})
 assert.ok(kinds(out,'settlement').some(p=>p.x===-8&&p.z===11))
 assert.ok(out.every(p=>Math.hypot(p.x,p.z)<50))
 assert.equal(kinds(out,'water').length,0)
})

test('streamed landmarks refresh even when terrain cache is reused; ordinary camps do not leak',()=>{
 let calls=0
 const map=atlas(()=>{calls++;return 4})
 const resolver=createWorldEmitterResolver()
 const input={map,zone:'green',listener:player(800,800),biomeAt:plains}
 assert.equal(kinds(resolver.resolve(input),'settlement').length,0)
 const first=calls
 map.sites=[{x:805,z:800,id:'atlas:v1:25,25:landmark',loot:'camp'},
  {x:801,z:800,id:'25,25',loot:'camp'},
  {x:802,z:800,id:'atlas:v1:25,26:landmark',loot:'chest'}]
 const out=resolver.resolve(input)
 assert.equal(calls,first)
 assert.deepEqual(kinds(out,'settlement').map(p=>p.x),[805])
 map.sites=[]
 assert.equal(kinds(resolver.resolve(input),'settlement').length,0)
})

test('cache refreshes at grid, scene, seed and reset boundaries; no unbounded sampling',()=>{
 let calls=0
 const map=atlas(()=>{calls++;return 4}),resolver=createWorldEmitterResolver()
 const input={map,zone:'green',listener:player(800,800),biomeAt:forest}
 resolver.resolve(input);assert.equal(calls,121)
 resolver.resolve({...input,listener:player(801,802)});assert.equal(calls,121)
 resolver.resolve({...input,listener:player(808,800)});assert.equal(calls,242)
 resolver.resolve({...input,listener:player(808,800),seed:1});assert.equal(calls,363)
 resolver.reset();resolver.resolve(input);assert.equal(calls,484)
 resolver.resolve({...input,map:atlas()});assert.equal(calls,484)
})

test('wind reacts to weather, dense sources are bounded and order is deterministic',()=>{
 const resolver=createWorldEmitterResolver()
 const map=atlas(()=>4)
 map.sites=Array.from({length:100},(_,i)=>({x:800+i%10,z:800+Math.floor(i/10),id:'atlas:v1:'+i+',0:landmark',loot:'camp'}))
 const input={map,zone:'green',listener:player(800,800),biomeAt:forest}
 const sun=resolver.resolve(input)
 const rain=resolver.resolve({...input,weather:'Regen'})
 assert.ok(kinds(rain,'wind')[0].strength>kinds(sun,'wind')[0].strength)
 for(const kind of ['water','forest','wind','settlement'])assert.ok(kinds(sun,kind).length<=6)
 map.sites.reverse();assert.deepEqual(resolver.resolve(input),sun)
 assert.ok(sun.every(p=>p.strength>=0&&p.strength<=1&&Math.hypot(p.x-800,p.z-800)<p.radius))
})

test('dungeons, bad listeners and unsupported scenes remain silent; coastal/peak fallback works',()=>{
 const resolver=createWorldEmitterResolver()
 const map=atlas()
 for(const zone of ['temple','tide','storm','mirror'])assert.deepEqual(resolver.resolve({map,zone,listener:player(0,0)}),[])
 assert.deepEqual(resolver.resolve({map,zone:'green',listener:player(NaN,0)}),[])
 assert.deepEqual(resolver.resolve({map:{height:()=>0},zone:'unknown',listener:player(0,0)}),[])
 const coast=resolver.resolve({map:{height:(x,z)=>Math.abs(x)>15?-1:2},zone:'coast',listener:player(13,0)})
 assert.ok(kinds(coast,'water').length>0)
 const peak=resolver.resolve({map:{height:()=>8},zone:'peak',listener:player(0,0)})
 assert.ok(kinds(peak,'wind').length>0)
 assert.equal(kinds(peak,'water').length,0)
})

test('existing generated atlas terrain and settlement data feed the resolver directly',()=>{
 const seed=86603,resolver=createWorldEmitterResolver()
 const height=landscape({height:()=>2},seed)
 const coast=chapterHubs.find(h=>h.id==='coast')
 const sites=generateChunk(Math.round(coast.x/32),Math.round(coast.z/32),seed).sites
 const map={height,sites,stream(){}}
 const nearHub=resolver.resolve({map,zone:'green',listener:coast,seed,biomeAt})
 assert.ok(kinds(nearHub,'settlement').some(p=>p.x===coast.x&&p.z===coast.z))
 const bay=resolver.resolve({map,zone:'green',listener:player(384,106),seed,biomeAt})
 assert.ok(kinds(bay,'water').length>0,'Silver Coast bay samples')
 assert.ok(kinds(bay,'water').every(p=>height(p.x,p.z)<waterLevel-.03))
 const inland=resolver.resolve({map,zone:'green',listener:player(0,0),seed,biomeAt})
 assert.equal(kinds(inland,'water').length,0,'flat dry test village')
 const legacy=resolver.resolve({map:{height:()=>4},zone:'peak',listener:player(0,0)})
 assert.deepEqual(kinds(legacy,'settlement').map(p=>[p.x,p.z]).sort(),[[-8,11],[7,10],[11,2],[-10,-2]].sort())
})
