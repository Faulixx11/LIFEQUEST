import test from 'node:test'
import assert from 'node:assert/strict'
import {biomeAt,biomes,generateChunk,initWilds,gateNeeds,landscape} from '../src/wilds.js'
import {field} from '../src/field.js'
import {initRpg,grant} from '../src/reality.js'
import {initEconomy} from '../src/economy.js'
import {initFauna} from '../src/fauna.js'

test('world seed controls terrain and sites independent of travel order and weather',()=>{
 const cell=generateChunk(-6,13,70)
 generateChunk(24,18,70)
 assert.deepEqual(cell,generateChunk(-6,13,70))
 assert.deepEqual(cell.sites,generateChunk(-6,13,70,'Regen').sites)
 assert.notDeepEqual(cell,generateChunk(-6,13,71))
 const seen=new Set()
 for(let x=-15;x<=15;x++)for(let z=-15;z<=15;z++)seen.add(biomeAt(x*96,z*96).id)
 seen.add(biomeAt(118,10).id)
 assert.equal(seen.size,biomes.length)
 const h=landscape({height:()=>2},123)
 for(let z=-240;z<240;z+=.5){
  assert.ok(Math.abs(h(48.001,z)-h(47.999,z))<.01)
  assert.ok(Math.abs(h(112.001,z)-h(111.999,z))<.01)
 }
})

test('east road loot, Sylvar encounter, gate activation and load recovery',()=>{
 // Exercise the real 3D scene, collision, combat and F interactions without a GPU.
 const noop=()=>{}
 const ctx=new Proxy({},{get:()=>()=>ctx})
 Object.assign(globalThis,{innerWidth:700,innerHeight:600,devicePixelRatio:1,
   document:{createElement:()=>({getContext:()=>ctx})}})
 const r={shadowMap:{},setSize:noop,setPixelRatio:noop,render:noop}
 const s={style:{skin:'#edb384',hair:'#653421',shirt:'#234956',pants:'#42657f',shoes:'#85492b',cut:0,hat:0},
  zone:'green',quality:'Low',history:[],seals:[],visits:[],xp:0,coins:0,met:true,weather:'Sonne'}
 initRpg(s);initWilds(s);initEconomy(s);initFauna(s)
 const opened=[]
 const trip=field(r,{},s,{busy:()=>false,page:noop,go:id=>opened.push(id),overlay:noop,save:noop,sound:noop,toast:noop})
 trip.start('green')
 trip.key({code:'KeyH'});trip.up({code:'KeyH'})
 assert.equal(opened.pop(),'book')
 function walkTo(axis,to){
  const pos=trip.position(),dir=Math.sign(to-pos[axis])
  trip.joy(axis==='x'?dir:0,axis==='z'?dir:0)
  for(let i=0;i<160&&dir*(to-pos[axis])>.15;i++)trip.tick(.05)
  trip.joy(0,0)
  assert.ok(Math.abs(to-pos[axis])<.3,pos.toArray().join())
 }
 walkTo('x',32)
 trip.interact()
 assert.equal(s.rpg.materials.herb,1)
 walkTo('x',52)
 walkTo('z',17)
 trip.interact();trip.interact()
 assert.equal(s.coins,12)
 assert.equal(s.rpg.materials.crystal,1)
 walkTo('z',10)
 walkTo('x',72)
 assert.equal(gateNeeds(s).length,2)
 for(let i=0;i<370&&!s.wilds.fragment;i++){
  trip.cast(0);trip.cast(1);trip.cast(2);trip.tick(.05)
 }
 assert.equal(s.wilds.fragment,true)
 assert.equal(s.artifacts.fragment,true)
 assert.ok(s.bestiary.includes('mini'))
 walkTo('x',95)
 trip.joy(1,0)
 for(let i=0;i<30;i++)trip.tick(.05)
 trip.joy(0,0)
 assert.ok(trip.position().x<98)
 trip.interact()
 assert.equal(opened.pop(),'trail')
 for(const cat of ['Natur','Erholung','Kreativität'])grant(s,{cat})
 assert.equal(s.rpg.key,true)
 trip.interact()
 assert.equal(s.wilds.open,true)
 walkTo('x',118);trip.interact()
 assert.equal(opened.pop(),'portal')
 assert.ok(s.wilds.visited.includes('crystal'))
 trip.stop()
 const reload=JSON.parse(JSON.stringify(s))
 initWilds(reload)
 assert.deepEqual(gateNeeds(reload),[])
 assert.deepEqual(reload.wilds.collected,['herb','chest'])
})
