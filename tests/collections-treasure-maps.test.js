import test from 'node:test'
import assert from 'node:assert/strict'
import {treasureMaps,initTreasureMaps,treasureMapAction,treasureMapView,treasureMapList,treasureMapCompleted} from '../src/collections/treasure-maps.js'
import {chapters,eldoriaChapter,journeyPage} from '../src/journey.js'
import {generateChunk} from '../src/wilds.js'
const fresh=()=>({zone:'green',boss:false,secret:false,wilds:{collected:[],fragment:false},journey:{coast:{sites:[]},peak:{sites:[]}},xp:17,rpg:{treasure:3,materials:{crystal:0},experiences:0}})
const map=region=>'map:'+region
const solve=(s,region)=>{
 const id=map(region)
 for(const key of treasureMaps[id].order)assert.equal(treasureMapAction(s,id,'place',key),true)
 assert.equal(treasureMapAction(s,id,'verify'),true)
}
const unlockGreen=s=>{s.wilds.collected=['herb','chest'];s.wilds.fragment=true}
test('every fragment has a stable unique ID and anchors match existing authored sites',()=>{
 const ids=Object.values(treasureMaps).flatMap(m=>m.fragments.map(f=>f.id))
 assert.equal(ids.length,12);assert.equal(new Set(ids).size,12)
 for(const f of treasureMaps[map('green')].fragments){
  const {x,z}=f.location,c=generateChunk(Math.round(x/32),Math.round(z/32))
  if(f.id.endsWith(':sylvar'))assert.ok(c.foes.some(p=>p.x===x&&p.z===z&&p.type==='mini'))
  else assert.ok(c.sites.some(p=>p.x===x&&p.z===z&&p.id===f.id.split(':').at(-1)))
 }
 for(const c of [...chapters,eldoriaChapter]){
  const m=treasureMaps[map(c.id)]
  assert.equal(m.target.zone,c.dungeon)
  for(const [i,[x,z,title]] of c.landmarks.entries()){
   const f=m.fragments.find(f=>f.id.endsWith(i===0?':west':':east'))
   assert.deepEqual(f.location,{zone:c.id,x,z,space:'chapter-local'})
   assert.equal(f.title,title)
  }
 }
})
test('unfound fragments cannot be placed, wrong arrangements cost nothing',()=>{
 const s=fresh(),id=map('green'),m=treasureMaps[id],before=structuredClone(s)
 assert.equal(treasureMapAction(s,id,'place',m.order[0]),false)
 assert.deepEqual(s,before)
 unlockGreen(s)
 for(const f of m.fragments)assert.ok(treasureMapAction(s,id,'place',f.id))
 const wrong=structuredClone(s)
 assert.equal(treasureMapAction(s,id,'verify'),false)
 assert.deepEqual(s,wrong)
 assert.ok(treasureMapAction(s,id,'undo'))
 assert.ok(treasureMapAction(s,id,'reset'))
 solve(s,'green')
 assert.equal(s.xp,17);assert.equal(s.rpg.treasure,3)
})
test('partial assembly survives reload, duplicate placement and unknown actions are atomic',()=>{
 let s=fresh();unlockGreen(s)
 const id=map('green'),[a,b,c]=treasureMaps[id].order
 assert.ok(treasureMapAction(s,id,'place',a))
 s=JSON.parse(JSON.stringify(s));initTreasureMaps(s)
 assert.deepEqual(treasureMapView(s,id).placed,[a])
 const before=structuredClone(s)
 for(const [action,key] of [['place',a],['place','other'],['verify'],['bad']]){
  assert.equal(treasureMapAction(s,id,action,key),false)
  assert.deepEqual(s,before)
 }
 for(const key of [b,c])assert.ok(treasureMapAction(s,id,'place',key))
 assert.ok(treasureMapAction(s,id,'verify'))
 assert.equal(treasureMapView(s,id).verified,true)
 assert.equal(treasureMapAction(s,id,'reset'),false)
 assert.equal(treasureMapAction(s,id,'verify'),false)
})
test('hint levels only disclose extra data and never change state',()=>{
 const s=fresh(),id=map('green'),before=structuredClone(s)
 const a=treasureMapView(s,id),b=treasureMapView(s,id,1),c=treasureMapView(s,id,2)
 assert.equal(a.clue,null);assert.ok(b.clue);assert.equal(a.target,null)
 assert.ok(a.fragments.every(f=>!f.inscription&&!f.location))
 assert.ok(b.fragments.every(f=>!f.location))
 assert.ok(c.fragments.every(f=>f.location))
 assert.deepEqual(s,before)
 assert.throws(()=>treasureMapView(s,id,3))
 assert.equal(treasureMapView(s,'constructor'),null)
})
test('locked regions do not leak maps; Eldoria needs real chapter registration',()=>{
 const s=fresh();assert.deepEqual(treasureMapList(s).map(m=>m.region),['green'])
 s.journey.peak.won=true
 assert.equal(treasureMapView(s,map('peak')),null)
 s.boss=true
 assert.deepEqual(treasureMapList(s).map(m=>m.region),['green','coast'])
 s.journey.coast.won=true
 assert.deepEqual(treasureMapList(s).map(m=>m.region),['green','coast','peak'])
 s.journey.eldoria={met:true,sites:[0,1]}
 assert.equal(treasureMapList(s).at(-1).region,'eldoria')
})
test('real chapter landmark interactions yield fragments and archive loot remains owned by campaign',()=>{
 const s=fresh();s.boss=true;s.zone='coast'
 s.journey.coast={met:false,sites:[],key:true,won:false,secret:false,solved:[]}
 const controls=[]
 const api={s,panel(){},card:x=>x,btn:(label,fn)=>{controls.push({label,fn});return ''},nav:()=>'',row:()=>'',save(){},close(){},toast(){}}
 assert.ok(journeyPage('chapterNPC',null,api,()=>{}))
 controls.find(c=>c.label==='Auftrag annehmen').fn()
 assert.ok(journeyPage('landmark',0,api,()=>{}));assert.ok(journeyPage('landmark',1,api,()=>{}))
 assert.equal(treasureMapView(s,map('coast')).fragmentCount,3)
 solve(s,'coast')
 assert.equal(treasureMapCompleted(s,map('coast')),false)
 assert.equal(treasureMapView(s,map('coast')).target.interaction,'chapterSecret')
 s.zone='tide';assert.ok(journeyPage('chapterSecret',null,api,()=>{}))
 assert.equal(treasureMapCompleted(s,map('coast')),true)
 assert.equal(s.rpg.materials.crystal,3)
 const loaded=JSON.parse(JSON.stringify(s));initTreasureMaps(loaded)
 assert.equal(treasureMapCompleted(loaded,map('coast')),true)
 assert.equal(treasureMapAction(loaded,map('coast'),'verify'),false)
 assert.equal(loaded.rpg.materials.crystal,3)
})
test('earlier treasure discovery is respected and no repeat rewards are generated',()=>{
 const s=fresh();unlockGreen(s);s.secret=true
 assert.equal(treasureMapCompleted(s,map('green')),false)
 solve(s,'green');assert.equal(treasureMapCompleted(s,map('green')),true)
 assert.equal(treasureMapView(s,map('green')).target.zone,'temple')
 assert.equal(s.xp,17);assert.equal(s.rpg.treasure,3)
})
test('invalid saved order or duplicate/foreign IDs are rejected without mutation',()=>{
 const id=map('green'),m=treasureMaps[id]
 for(const collectionMaps of [null,[],{unknown:{placed:[],verified:false}},
  {[id]:{placed:[m.order[0],m.order[0]],verified:false}},
  {[id]:{placed:[m.order[0]],verified:true}},
  {[id]:{placed:[...m.order].reverse(),verified:true}},
  {[id]:{placed:['map:peak:guide'],verified:false}}]){
  const s={...fresh(),collectionMaps},before=structuredClone(s)
  assert.throws(()=>initTreasureMaps(s),/Ungültig/)
  assert.deepEqual(s,before)
 }
})
