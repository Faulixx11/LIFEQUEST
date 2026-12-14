import test from 'node:test'
import assert from 'node:assert/strict'
import {initRpg} from '../src/reality.js'
import {transact,travel,economyPage,regionalPrice} from '../src/economy.js'
import {surveys,surveyed} from '../src/rpg-surveys.js'
import {progress} from '../src/archive.js'
function fresh(){const s={history:[],xp:0,coins:75,wood:4,stone:2,skills:{},receipts:{},zone:'green',wilds:{visited:[],collected:[]},journey:{}};initRpg(s);return s}
test('regional survey requires genuine virtual discovery, awards once, persists and never consumes stock',()=>{
 const s=fresh()
 for(const [id,e] of Object.entries(surveys)){
  const before=structuredClone(s)
  assert.equal(transact(s,'survey',id),false,id);assert.deepEqual(s,before)
  if(id==='green')s.wilds.collected=['herb','chest']
  else if(['coast','peak','eldoria'].includes(id))s.journey[id]={sites:[0,1]}
  else s.wilds.visited.push(id)
  assert.ok(surveyed(s,id));const {xp,coins}=s,t=s.rpg.treasure,ess=s.rpg.essence,stock=s.pack[e.material]
  assert.ok(transact(s,'survey',id));assert.equal(s.xp,xp+e.xp);assert.equal(s.coins,coins+e.coins);assert.equal(s.rpg.treasure,t+e.treasure);assert.equal(s.rpg.essence,ess+e.essence);assert.equal(s.pack[e.material],stock+2)
  const copy=JSON.parse(JSON.stringify(s));initRpg(copy);assert.equal(transact(copy,'survey',id),false);assert.deepEqual(copy,s)
 }
 assert.equal(s.rpg.experiences,0);assert.ok(progress(s.xp).level>=20);assert.ok(s.rpg.treasure>=250)
})
test('survey overflow and inaccessible regional requests fail atomically',()=>{
 const s=fresh();s.wilds.fragment=true;s.xp=Number.MAX_SAFE_INTEGER
 const copy=structuredClone(s);assert.equal(transact(s,'survey','green'),false);assert.deepEqual(s,copy)
 assert.equal(regionalPrice(s,'herb','astral'),null)
 assert.equal(transact(s,'localBuy','herb','astral'),false);assert.deepEqual(s,copy)
})
test('regional armour and virtual travel bonuses work without offline consumption',()=>{
 const s=fresh()
 for(const [armor,region,vital,meters] of [['aeth_frost_armor','frost','food',160],['aeth_peak_armor','peak','food',160],['aeth_sun_armor','sun','water',120],['aeth_dragon_armor','dragon','water',120]]){
  s.rpg.owned.push(armor);s.rpg.armor=armor;s.survival.food=s.survival.water=100
  travel(s,meters,region);assert.equal(s.survival[vital],90)
  const copy=structuredClone(s);travel(s,0,region);assert.deepEqual(s,copy)
 }
})
test('existing economy panels expose actual survey and commission actions',()=>{
 const s=fresh();s.wilds.fragment=true;let html='';const buttons=[]
 const api={s,nav:label=>label,btn:(label,fn)=>{buttons.push([label,fn]);return label},row:(...a)=>a.join(''),card:a=>a,panel:(_,x)=>html=x,save(){},go(){},toast(){}}
 assert.ok(economyPage('chronicle',null,api));assert.match(html,/Regionale Feldberichte/);buttons.find(([label])=>label==='Feldbericht abgeben')[1]();assert.equal(s.rpg.treasure,12)
 assert.ok(economyPage('camp',null,api));assert.match(html,/Regionale Schmuckwerkstatt/);assert.match(html,/Siegel herstellen/)
})
