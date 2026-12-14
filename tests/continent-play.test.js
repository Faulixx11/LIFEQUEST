import test from 'node:test'
import assert from 'node:assert/strict'
import {field,checkForestKey} from '../src/field.js'
import {initRpg,grant} from '../src/reality.js'
import {initEconomy} from '../src/economy.js'
import {initFauna} from '../src/fauna.js'
import {initWilds,chapterHubs,biomes} from '../src/wilds.js'
import {initJourney,chapters,journeyPage,completeChapter,canEnter} from '../src/journey.js'
import {normalizeContinent,currentPlace} from '../src/continent.js'
import {navigation} from '../src/continent-map.js'
import {initTrials,trials,takeCache,lock} from '../src/trials.js'

const noop=()=>{}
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
test('walk from Greenhaven to Nami in a single scene, then discover and enter all three districts',()=>{
 const s=state()
 s.boss=s.wilds.open=s.wilds.fragment=s.rpg.key=true
 s.rpg.armorBonus=45
 const {f,scenes,opened}=game(s)
 assert.equal(f.start('coast'),false)
 s.destination='coast'
 f.key({code:'ShiftLeft'})
 const p=f.position()
 for(let n=0;n<1500&&Math.hypot(p.x-384,p.z-10)>1;n++){
  const route=navigation(s,p,f.valid)
  assert.ok(route,'No route '+p.toArray())
  const dx=route[1]-p.x,dz=route[2]-p.z,d=Math.hypot(dx,dz)
  f.joy(dx/d,dz/d);f.tick(.055)
 }
 f.joy(0,0)
 assert.ok(Math.hypot(p.x-384,p.z-10)<1,p.toArray().join(','))
 assert.deepEqual(s.hubs,['coast']);assert.equal(scenes.size,1)
 assert.equal(f.start('storm'),false)
 const callbacks={}
 const api={s,nav:noop,row:noop,panel:noop,toast:noop,save:noop,card:noop,close:noop,btn:(label,fn)=>{callbacks[label]=fn;return ''}}
 const action=()=>{f.interact();const [page,arg]=opened.pop();assert.ok(journeyPage(page,arg,api,f.start),page);return page}
 for(const h of chapterHubs){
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
 f.stop()
})
test('actual challenge actors, pair, retreat reset, one-time treasure choices and postgame lock',()=>{
 const s=state()
 s.wilds.open=true
 // High damage test fixture shortens enemy HP checks. Hits still go through battle.update.
 s.rpg.power=900;s.rpg.armorBonus=40
 const {f,opened}=game(s)
 assert.equal(f.challenge('amber'),false)
 f.warp(-96,10);assert.equal(f.challenge('amber'),false)
 s.boss=true
 assert.equal(f.challenge('amber'),true)
 assert.equal(f.challenge('amber'),false)
 f.warp(0,12)
 assert.deepEqual(s.trials.won,[])
 assert.ok(lock(s,trials[3]))
 for(const t of trials){
  f.warp(t.x,t.z)
  if(t.id==='astra'){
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
 f.stop()
})
