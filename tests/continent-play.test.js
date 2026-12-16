import test,{afterEach} from 'node:test'
import assert from 'node:assert/strict'
import {field,checkForestKey} from '../src/field.js'
import {initRpg,grant} from '../src/reality.js'
import {initEconomy} from '../src/economy.js'
import {initFauna} from '../src/fauna.js'
import {initWilds,chapterHubs,biomes} from '../src/wilds.js'
import {initJourney,chapters,journeyPage,completeChapter,canEnter} from '../src/journey.js'
import {normalizeContinent,currentPlace} from '../src/continent.js'
import {navigation} from '../src/continent-map.js'
import {initTrials,trials,takeCache,lock,roadBonus} from '../src/trials.js'

const noop=()=>{}
const savedGlobals=new Map(['document','innerWidth','innerHeight','devicePixelRatio'].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]))
afterEach(()=>{
 for(const [k,d] of savedGlobals){
  if(d)Object.defineProperty(globalThis,k,d)
  else delete globalThis[k]
 }
})
function state(){
 const s={style:{skin:'#edb384',hair:'#653421',shirt:'#234956',pants:'#42657f',shoes:'#85492b',cut:0,hat:0},
  zone:'green',quality:'Low',history:[],seals:[],visits:[],xp:0,coins:0,met:true,weather:'Sonne',version:5}
 initRpg(s);initWilds(s);initEconomy(s);initFauna(s);initJourney(s);initTrials(s);normalizeContinent(s)
 return s
}
function game(s){
 const ctx=new Proxy({},{get:()=>()=>ctx})
 Object.assign(globalThis,{innerWidth:670,innerHeight:650,devicePixelRatio:1,
  document:{createElement:()=>({getContext:()=>ctx})}})
 const scenes=new Set(),opened=[]
 const r={shadowMap:{},setSize:noop,setPixelRatio:noop,render:scene=>scenes.add(scene)}
 const f=field(r,{},s,{busy:()=>false,page:noop,go:(page,arg)=>opened.push([page,arg]),overlay:noop,save:noop,sound:noop,toast:noop})
 f.start('green',s.campPosition?.x,s.campPosition?.z)
 return {f,scenes,opened}
}
test('legacy exterior saves migrate once. No new items, no crossing the locked east gate',()=>{
 assert.ok(biomes.length>=20)
 for(const h of chapterHubs){
  const s=state()
  s.boss=true;s.version=4;s.zone=h.id;s.campPosition={x:-3,z:8}
  normalizeContinent(s)
  assert.deepEqual(s.campPosition,{x:h.x-3,z:h.z+8})
  assert.equal(s.zone,'green');assert.equal(s.version,5)
  assert.equal(currentPlace(s),h.id);assert.equal(s.wilds.open,true)
  const before=JSON.stringify(s)
  normalizeContinent(s)
  assert.equal(JSON.stringify(s),before)
 }
 const s=state()
 s.campPosition={x:384,z:10};normalizeContinent(s)
 assert.equal(s.campPosition,undefined)
 assert.equal(s.wilds.open,false)
 assert.throws(()=>initTrials({trials:{won:['wrong']}}))
})
test('real-life breaks and cooking grant supplies. Forest key also obtainable with no log',()=>{
 const s=state(),before={...s.pack}
 grant(s,{id:'routine-rest',cat:'Erholung'})
 grant(s,{id:'routine-cook',cat:'Kochen'})
 assert.equal(s.pack.water,before.water+1);assert.equal(s.pack.food,before.food+1)
 const alt=state()
 alt.visits=[1,2,0]
 assert.equal(checkForestKey(alt),false)
 alt.wilds.fragment=true
 assert.equal(checkForestKey(alt),true)
 assert.equal(alt.rpg.experiences,0)
})
test('walk Greenhaven → coast → peak → Eldoria without exterior changes, visit NPCs and cross portals',()=>{
 const s=state()
 s.boss=s.wilds.open=s.wilds.fragment=s.rpg.key=true
 s.rpg.armorBonus=45
 const {f,scenes,opened}=game(s)
 assert.equal(f.start('coast'),false)
 const p=f.position()
 function walk(h){
  const before=scenes.size
  s.destination=h.id
  f.key({code:'ShiftLeft'})
  for(let n=0;n<3600&&s.destination;n++){
   const route=navigation(s,p,f.valid)
   assert.ok(route,'No route '+h.id+' '+p.toArray())
   const dx=route[1]-p.x,dz=route[2]-p.z,d=Math.hypot(dx,dz)
   f.joy(dx/d,dz/d);f.tick(.055)
  }
  f.joy(0,0)
  assert.ok(Math.hypot(p.x-h.x,p.z-h.z)<1,p.toArray().join(','))
  assert.equal(s.destination,null)
  assert.equal(currentPlace(s),h.id)
  assert.ok(s.hubs.includes(h.id))
  assert.equal(scenes.size,before+1)
 }
 assert.equal(f.start('storm'),false)
 const callbacks={}
 const api={s,nav:noop,row:noop,panel:noop,toast:noop,save:noop,card:noop,close:noop,btn:(label,fn)=>{callbacks[label]=fn;return ''}}
 const action=()=>{f.interact();const [page,arg]=opened.pop();assert.ok(journeyPage(page,arg,api,f.start),page);return page}
 for(const h of chapterHubs){
  walk(h)
  const c=chapters.find(v=>v.id===h.id),j=s.journey[h.id]
  f.warp(h.x,h.z+7)
  assert.equal(currentPlace(s),h.id)
  assert.equal(journeyPage('chapterPortal',null,api,f.start),false)
  assert.equal(action(),'chapterNPC');callbacks['Auftrag annehmen']()
  for(const [x,z] of c.landmarks){
   assert.ok(f.warp(h.x+x,h.z+z+1.4));assert.equal(action(),'landmark')
  }
  assert.equal(canEnter(s,c),true)
  f.warp(h.x,h.z-16);assert.equal(action(),'chapterPortal')
  callbacks[c.hall+' betreten']()
  assert.equal(s.zone,c.dungeon)
  assert.equal(completeChapter(s,c),false)
  j.solved=[...c.order]
  assert.equal(completeChapter(s,c),true)
  assert.equal(completeChapter(s,c),false)
  f.start(h.id,0,-15)
  assert.equal(currentPlace(s),h.id)
  assert.equal(s.zone,'green')
  assert.deepEqual(s.campPosition,{x:h.x,z:h.z-15})
 }
 assert.ok(s.rpg.owned.includes('mirrorcompass'))
 assert.deepEqual(s.hubs,['coast','peak','eldoria'])
 const saved=JSON.parse(JSON.stringify(s))
 normalizeContinent(saved)
 const restored=game(saved)
 assert.deepEqual(restored.f.position().toArray().filter((_,i)=>i!==1),[p.x,p.z])
 restored.f.stop()
 f.stop()
})
test('actual challenge actors, pair, retreat reset, one-time treasure choices and postgame lock',()=>{
 const s=state()
 s.wilds.open=true
 // High damage test fixture shortens enemy HP checks. Hits still go through battle.update.
 s.rpg.power=900;s.rpg.armorBonus=40
 const {f,opened}=game(s)
 assert.equal(f.challenge('amber'),false)
 assert.equal(f.warp(-96,10),false);assert.equal(f.challenge('amber'),false)
 s.boss=true
 assert.equal(f.warp(-96,10),false)
 for(const j of Object.values(s.journey))j.won=true
 assert.ok(f.warp(-96,10))
 assert.equal(f.challenge('amber'),true)
 assert.equal(f.challenge('amber'),false)
 f.warp(0,12)
 assert.deepEqual(s.trials.won,[])
 assert.ok(lock(s,trials[3]))
 for(const t of trials){
  f.warp(t.x,t.z)
  if(t.id==='astra'){
   s.journey.eldoria.won=false
   assert.equal(f.challenge(t.id),false)
   s.journey.eldoria.won=true
  }
  assert.equal(f.challenge(t.id),true)
  for(let n=0;n<220&&!s.trials.won.includes(t.id);n++){
   f.cast(0);f.tick(.05)
  }
  assert.deepEqual(opened.pop(),['trials',t.id])
  assert.ok(s.trials.won.includes(t.id))
  assert.equal(takeCache(s,t.id,'doubled'),false)
  assert.equal(takeCache(s,t.id,'gold'),true)
  initTrials(s)
  assert.equal(takeCache(s,t.id,'essence'),false)
 }
 assert.equal(s.coins,320)
 assert.equal(roadBonus(s),1.5)
 f.stop()
})

import {beacons} from '../src/skyways.js'
import {keepers,circuit,catchPattern,caughtBeat,initWildheart} from '../src/wildheart.js'

test('Wildherz · two beats, no duplicate bond ticket, no unearned battle rewards',()=>{
 const s=state(),{f,opened}=game(s)
 const pattern=catchPattern(1,false)
 assert.ok(!caughtBeat(pattern,0,20))
 assert.ok(caughtBeat(pattern,1,.31*pattern.duration))
 for(let i=0;i<100;i++)f.tick(.05)
 f.startCatch()
 const [page,ticket]=opened.pop()
 assert.equal(page,'wildBond')
 assert.equal(ticket.id,'seedhog')
 assert.equal(ticket.finish(true),true)
 assert.equal(ticket.finish(true),false)
 assert.deepEqual(s.bestiary,[])
 assert.equal(s.xp,0)
 f.stop()
})
test('Wildherz · all 12 relays and 8 distant beacons in a live field, portals and persistence',()=>{
 const s=state()
 s.wilds.open=s.boss=true
 for(const j of Object.values(s.journey))j.won=true
 s.rpg.power=900;s.rpg.armorBonus=40
 const {f,opened}=game(s)
 const resolve=page=>{
  for(let n=0;n<250&&!opened.length;n++){f.cast(0);f.tick(.05)}
  assert.equal(opened.pop()?.[0],page)
 }
 for(let rank=0;rank<3;rank++)for(const k of keepers){
  assert.ok(f.warp(k.x,k.z+1.35))
  assert.equal(circuit(s,k).rank,rank)
  assert.ok(f.compete(k.id),k.id)
  assert.equal(f.compete(k.id),false)
  resolve('ribbon')
  assert.equal(s.wildheart.medals[k.id],rank+1)
 }
 for(const b of beacons){
  assert.equal(f.fly(b.id),false)
  assert.ok(f.warp(b.x,b.z))
  f.tick(.05)
  assert.equal(f.challenge(b.id),false)
  s.fauna.observed.push(b.sign)
  assert.ok(f.challenge(b.id),b.id)
  resolve('skyways')
  assert.ok(f.fly(b.id))
 }
 const restored=structuredClone(s)
 initWildheart(restored)
 assert.deepEqual(restored.wildheart.beacons,beacons.map(b=>b.id))
 assert.deepEqual(restored.wildheart.medals,{lea:3,rio:3,skye:3,noor:3})
 f.stop()
})
test('Empty travel supplies affect walking only, respawn cost is capped and pauses are safe',()=>{
 const s=state()
 s.coins=1000;s.survival.water=0
 const {f}=game(s)
 for(let n=0;n<80;n++)f.tick(.05)
 assert.equal(s.wildheart.life,108)
 s.wildheart.life=1
 f.stop()
 const {f:g}=game(s)
 g.joy(1,0);for(let n=0;n<12&&!s.wildheart.falls;n++)g.tick(.055)
 assert.equal(s.wildheart.falls,1)
 assert.equal(s.coins,975)
 assert.equal(s.survival.water,55)
 assert.equal(s.wildheart.life,108)
 g.stop()
})
