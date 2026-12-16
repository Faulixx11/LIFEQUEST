import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {biomes,biomeAt,generateChunk,chunkCollision,landscape,initWilds,wilds,regionAnchors} from '../src/wilds.js'
import {roadDistance,pondDistance,waterLevel,chunkOrder} from '../src/world-atlas.js'
import {frontier} from '../src/frontier.js'
import {chapters,eldoriaChapter} from '../src/journey.js'
import {field} from '../src/field.js'
import {initRpg} from '../src/reality.js'
import {initEconomy,goods} from '../src/economy.js'
import {initFauna} from '../src/fauna.js'

const village={height:()=>2,inside:()=>true,update(){}}
const blocked=(walls,x,z)=>walls.some(p=>Math.abs(p.x-x)<p.r+.22&&Math.abs(p.z-z)<p.r+.22)
const seed=86603

test('23 biomes, fixed geographic hubs, water and continuous road network',()=>{
 assert.equal(biomes.length,23)
 assert.equal(new Set(biomes.map(b=>b.id)).size,23)
 for(const b of biomes)assert.ok(goods[b.loot],b.id)
 const h=landscape(village,seed)
 const seen=new Set()
 for(let i=-15;i<=15;i++)for(let j=-15;j<=15;j++)seen.add(biomeAt(i*96,j*96,seed).id)
 seen.add(biomeAt(118,10,seed).id)
 assert.equal(seen.size,23)
 for(const [id,p] of Object.entries(regionAnchors)){
  assert.equal(biomeAt(p.x,p.z,seed).id,id==='eldoria'?'ruins':id)
  assert.ok(h(p.x,p.z)>waterLevel+.35)
  assert.ok(generateChunk(Math.round(p.x/32),Math.round(p.z/32),seed).landmarks.some(l=>l.kind==='settlement'),id)
 }
 assert.ok(h(-315,214)<waterLevel,'continental lake')
 assert.ok(h(474,92)<waterLevel,'coastal bay')
 assert.ok(h(0,-374)>h(0,200)+8,'mountain pass')
 // Sample every metre along two continuous routes through the outer world.
 for(let t=-520;t<=520;t++){
  for(const [x,z] of [[0,t],[t,10]]){
   assert.ok(roadDistance(x,z)<=1.01)
   assert.ok(h(x,z)>waterLevel+.15,'road underwater: '+x+','+z)
  }
 }
 for(let z=-510;z<=510;z+=7)for(let i=-15;i<=15;i++){
  const seam=i*32+16
  assert.ok(Math.abs(h(seam-.0001,z)-h(seam+.0001,z))<.01)
 }
})

test('outer sites, foes and landmarks are seeded, dry, unobstructed and save-compatible',()=>{
 const kinds=new Set(),ids=new Set()
 for(const worldSeed of [seed,713]){
  const h=landscape(village,worldSeed)
  for(let i=-12;i<=12;i++)for(let j=-12;j<=12;j++){
   if(Math.max(Math.abs(i),Math.abs(j))<6)continue
   const c=generateChunk(i,j,worldSeed)
   const rain=generateChunk(i,j,worldSeed,'Regen')
   assert.deepEqual(c.sites,rain.sites)
   assert.deepEqual(c.landmarks,rain.landmarks)
   const walls=chunkCollision(i,j,worldSeed)
   assert.deepEqual(walls,chunkCollision(i,j,worldSeed,'Schnee'))
   for(const p of c.landmarks)kinds.add(p.kind)
   for(const p of [...c.sites,...c.foes]){
    assert.ok(h(p.x,p.z)>waterLevel+.35)
    assert.ok(pondDistance(p.x,p.z)>6.35)
    assert.ok(!blocked(walls,p.x,p.z),JSON.stringify(p))
    assert.ok(Math.abs(p.x-c.cx)<=12&&Math.abs(p.z-c.cz)<=12)
   }
   for(const p of c.sites){
    assert.ok(p.loot==='camp'||p.loot==='chest'||goods[p.loot])
    const key=worldSeed+':'+p.id
    assert.ok(!ids.has(key),key)
    ids.add(key)
   }
   // Roads cannot be obstructed by a structure or terrain.
   for(let dx=-15;dx<=15;dx+=3)for(let dz=-15;dz<=15;dz+=3){
    const x=c.cx+dx,z=c.cz+dz
    if(roadDistance(x,z)<1.1)assert.ok(h(x,z)>waterLevel+.15&&!blocked(walls,x,z))
   }
  }
 }
 assert.deepEqual([...kinds].sort(),['grotto','ruin','settlement','vista'])
 const saved={wilds:{seed:713,collected:['herb','chest','-8,9','atlas:v1:7,-6:resource:0'],visited:['green','crystal'],fragment:true,open:true}}
 const original=JSON.parse(JSON.stringify(saved.wilds))
 initWilds(saved);assert.deepEqual(saved.wilds,original)
 const fixed=[[1,0,'herb',32,10],[2,1,'chest',52,17],[3,0,'gate',95,10],[4,0,'portal',118,10]]
 for(const [i,j,id,x,z] of fixed){
  const site=generateChunk(i,j,713).sites.find(p=>p.id===id)
  assert.deepEqual([site.x,site.z],[x,z])
 }
 assert.deepEqual(generateChunk(2,0,713).foes.find(p=>p.type==='mini'),{x:72,z:10,type:'mini',scale:1})
})

test('low/high streaming budgets, negative seams and collision before loading',()=>{
 for(const low of [true,false]){
  const scene=new T.Scene(),s={wilds:{seed,open:true,collected:[]}}
  const map=wilds({scene,village,s,low,weather:'Sonne'})
  const start={x:-256,z:10},radius=low?2:3,budget=low?2:3
  const order=chunkOrder(-8,0,radius)
  assert.equal(order.length,(radius*2+1)**2)
  assert.equal(new Set(order.map(p=>p.id)).size,order.length)
  assert.ok(order.slice(0,9).every(p=>p.d<=1))
  assert.equal(map.inside(-315,214),false)
  const safe=map.safeSpawn(-315,214)
  assert.ok(safe&&map.inside(safe.x,safe.z))
  assert.equal(map.safeSpawn(NaN,0),null)
  const c=generateChunk(-8,0,seed)
  const checks=[...c.sites,...chunkCollision(-8,0,seed)].map(p=>[p.x,p.z,map.inside(p.x,p.z)])
  assert.equal(map.stream(start),true)
  assert.equal(map.streaming.active,9+budget)
  assert.ok(map.streaming.pending>0)
  const foes=map.foes.slice()
  while(map.streaming.pending){
   assert.equal(map.stream(start),true)
   assert.ok(map.streaming.lastLoaded<=budget)
   assert.ok(map.streaming.active<=(radius*2+1)**2)
   assert.equal(map.foes.length,foes.length)
   map.foes.forEach((p,i)=>assert.equal(p,foes[i]))
  }
  assert.equal(map.streaming.active,(radius*2+1)**2)
  assert.equal(map.stream(start),false)
  assert.ok(Number.isFinite(map.streaming.maxChunkMs))
  for(const [x,z,valid] of checks)assert.equal(map.inside(x,z),valid)
  const far={x:384,z:10}
  assert.equal(map.stream(far),true)
  assert.equal(map.streaming.active,9+budget)
  assert.ok(map.streaming.collisionCache<=24)
  assert.ok(map.inside(far.x,far.z))
  s.wilds.open=false
  assert.equal(map.inside(far.x,far.z),false)
  assert.ok(map.safeSpawn(far.x,far.z).x<97.6)
  scene.clear()
 }
})

test('original frontier chapter hubs retain accessible waypoints',()=>{
 for(const chapter of [...chapters.filter(c=>c.id!=='eldoria'),eldoriaChapter]){
  const walls=[]
  const map=frontier({scene:new T.Scene(),block:(x,z,w,d=w)=>walls.push({x,z,w,d}),low:true,chapter})
  assert.equal(map.worldAnchor,regionAnchors[chapter.id])
  for(const [x,z] of [[0,12],[-2,7],[0,-18],[12,4],[-12,-8],...chapter.landmarks.map(([x,z])=>[x,z]),...chapter.foes.map(([,x,z])=>[x,z])]){
   assert.ok(map.inside(x,z),chapter.id+':'+x+','+z)
   assert.ok(!walls.some(p=>Math.abs(x-p.x)<p.w+.24&&Math.abs(z-p.z)<p.d+.24),chapter.id+':'+x+','+z)
  }
 }
})

test('a new ore deposit is collected through the existing field and persisted once',()=>{
 const noop=()=>{},ctx=new Proxy({},{get:()=>()=>ctx})
 Object.assign(globalThis,{innerWidth:700,innerHeight:600,devicePixelRatio:1,
  document:{createElement:()=>({getContext:()=>ctx})}})
 const r={shadowMap:{},setSize:noop,setPixelRatio:noop,render:noop}
 const s={style:{skin:'#edb384',hair:'#653421',shirt:'#234956',pants:'#42657f',shoes:'#85492b',cut:0,hat:0},
  zone:'green',quality:'Low',history:[],seals:[],visits:[],xp:0,coins:0,wood:0,stone:0,met:true,weather:'Sonne'}
 initRpg(s);initWilds(s);initEconomy(s);initFauna(s)
 s.boss=true;s.wilds.open=true;s.wilds.fragment=true
 let target
 for(let i=6;i<=12&&!target;i++)for(let j=-6;j<=6&&!target;j++)
  target=generateChunk(i,j,s.wilds.seed).sites.find(p=>p.id.startsWith('atlas:v1:')&&p.loot==='ore')
 assert.ok(target)
 const trip=field(r,{},s,{busy:()=>false,page:noop,go:noop,overlay:noop,save:noop,sound:noop,toast:noop})
 const before=s.rpg.materials.ore
 trip.start('green',target.x,target.z)
 assert.ok(Math.hypot(trip.position().x-target.x,trip.position().z-target.z)<.2)
 trip.interact();trip.interact()
 assert.equal(s.rpg.materials.ore,before+1)
 assert.equal(s.wilds.collected.filter(id=>id===target.id).length,1)
 trip.stop()
 const reload=JSON.parse(JSON.stringify(s));initWilds(reload)
 assert.ok(reload.wilds.collected.includes(target.id))
})
